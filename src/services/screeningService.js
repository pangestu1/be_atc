/**
 * Screening Service
 * Core automatic candidate screening logic
 * Uses rule-based keyword matching (no external AI)
 */

const { Application, ApplicationFile, Job, JobCriteria, ScreeningResult, Candidate, User } = require('../models');
const { normalizeText } = require('./documentService');
const AppError = require('../utils/AppError');

// =====================================================
// Education Level Mapping (for scoring)
// =====================================================
const EDUCATION_LEVELS = {
    'high_school': 1,
    'diploma': 2,
    'bachelor': 3,
    'master': 4,
    'doctorate': 5
};

// Keywords to detect education levels in document text
const EDUCATION_KEYWORDS = {
    'high_school': ['sma', 'smk', 'high school', 'smu', 'slta'],
    'diploma': ['diploma', 'd3', 'd1', 'd2', 'd4', 'associate degree', 'ahli madya'],
    'bachelor': ['s1', 'bachelor', 'sarjana', 'undergraduate', 'strata 1', 'b.sc', 'b.a', 's.kom', 's.t', 's.e'],
    'master': ['s2', 'master', 'magister', 'postgraduate', 'strata 2', 'm.sc', 'm.a', 'mba', 'm.kom', 'm.t'],
    'doctorate': ['s3', 'phd', 'doctor', 'doktor', 'doctorate', 'strata 3', 'ph.d']
};

// Patterns to detect experience years
const EXPERIENCE_PATTERNS = [
    /(\d+)\+?\s*(years?|tahun)\s*(of)?\s*(experience|pengalaman)?/gi,
    /(pengalaman|experience)\s*:?\s*(\d+)\s*(years?|tahun)/gi,
    /(\d+)\s*(years?|tahun)\s*(kerja|work)/gi,
    /bekerja\s*selama\s*(\d+)\s*(tahun|years?)/gi
];

/**
 * Screen an application and calculate scores
 * @param {number} applicationId - Application ID to screen
 * @returns {Promise<Object>} - Screening result
 */
const screenApplication = async (applicationId) => {
    // Get application with related data
    const application = await Application.findByPk(applicationId, {
        include: [
            {
                model: ApplicationFile,
                as: 'files'
            },
            {
                model: Job,
                as: 'job',
                include: [{
                    model: JobCriteria,
                    as: 'criteria'
                }]
            },
            {
                model: Candidate,
                as: 'candidate',
                include: [{
                    model: User,
                    as: 'user',
                    attributes: ['id', 'email', 'full_name']
                }]
            }
        ]
    });

    if (!application) {
        throw AppError.notFound('Application not found');
    }

    if (!application.job) {
        throw AppError.notFound('Job not found for this application');
    }

    // Get job criteria
    const criteria = application.job.criteria;
    if (!criteria) {
        throw AppError.badRequest('Job criteria not defined. Cannot perform screening.');
    }

    // Combine all extracted text from uploaded files
    const combinedText = application.files
        .map(file => file.extracted_text || '')
        .join(' ');

    const normalizedText = normalizeText(combinedText);

    // Calculate scores
    const skillResult = calculateSkillScore(normalizedText, criteria.required_skills || []);
    const experienceResult = calculateExperienceScore(normalizedText, criteria.min_experience_years || 0);
    const educationResult = calculateEducationScore(normalizedText, criteria.min_education || 'high_school');

    // Apply weights
    const weightSkills = criteria.weight_skills || 40;
    const weightExperience = criteria.weight_experience || 30;
    const weightEducation = criteria.weight_education || 30;

    const weightedSkillScore = (skillResult.score / 100) * weightSkills;
    const weightedExperienceScore = (experienceResult.score / 100) * weightExperience;
    const weightedEducationScore = (educationResult.score / 100) * weightEducation;

    const totalScore = weightedSkillScore + weightedExperienceScore + weightedEducationScore;

    // Determine screening status
    const screeningStatus = determineStatus(totalScore);

    // Create or update screening result
    const [screeningResult, created] = await ScreeningResult.findOrCreate({
        where: { application_id: applicationId },
        defaults: {
            skill_score: skillResult.score,
            experience_score: experienceResult.score,
            education_score: educationResult.score,
            total_score: totalScore,
            matched_skills: skillResult.matchedSkills,
            detected_experience_years: experienceResult.detectedYears,
            detected_education: educationResult.detectedLevel,
            screening_status: screeningStatus,
            notes: generateScreeningNotes(skillResult, experienceResult, educationResult, criteria)
        }
    });

    if (!created) {
        await screeningResult.update({
            skill_score: skillResult.score,
            experience_score: experienceResult.score,
            education_score: educationResult.score,
            total_score: totalScore,
            matched_skills: skillResult.matchedSkills,
            detected_experience_years: experienceResult.detectedYears,
            detected_education: educationResult.detectedLevel,
            screening_status: screeningStatus,
            notes: generateScreeningNotes(skillResult, experienceResult, educationResult, criteria)
        });
    }

    // Update application status to reflect screening
    await application.update({ status: screeningStatus });

    return {
        application_id: applicationId,
        candidate: {
            id: application.candidate.id,
            name: application.candidate.user.full_name,
            email: application.candidate.user.email
        },
        scores: {
            skill_score: parseFloat(skillResult.score.toFixed(2)),
            experience_score: parseFloat(experienceResult.score.toFixed(2)),
            education_score: parseFloat(educationResult.score.toFixed(2)),
            total_score: parseFloat(totalScore.toFixed(2))
        },
        weights: {
            skills: weightSkills,
            experience: weightExperience,
            education: weightEducation
        },
        details: {
            matched_skills: skillResult.matchedSkills,
            required_skills: criteria.required_skills || [],
            detected_experience_years: experienceResult.detectedYears,
            required_experience_years: criteria.min_experience_years,
            detected_education: educationResult.detectedLevel,
            required_education: criteria.min_education
        },
        screening_status: screeningStatus,
        notes: screeningResult.notes
    };
};

/**
 * Calculate skill matching score
 * @param {string} text - Normalized document text
 * @param {Array} requiredSkills - Required skills array
 * @returns {Object} - Score and matched skills
 */
const calculateSkillScore = (text, requiredSkills) => {
    if (!requiredSkills || requiredSkills.length === 0) {
        return { score: 100, matchedSkills: [] };
    }

    const matchedSkills = [];

    requiredSkills.forEach(skill => {
        const normalizedSkill = skill.toLowerCase().trim();

        // Check for exact or partial match
        if (text.includes(normalizedSkill)) {
            matchedSkills.push(skill);
        } else {
            // Try matching individual words for multi-word skills
            const skillWords = normalizedSkill.split(' ');
            if (skillWords.length > 1) {
                const matchCount = skillWords.filter(word =>
                    word.length > 2 && text.includes(word)
                ).length;
                if (matchCount >= skillWords.length * 0.5) {
                    matchedSkills.push(skill);
                }
            }
        }
    });

    const score = (matchedSkills.length / requiredSkills.length) * 100;

    return {
        score: score,
        matchedSkills: matchedSkills
    };
};

/**
 * Calculate experience score based on years detected
 * @param {string} text - Normalized document text
 * @param {number} minYears - Minimum required years
 * @returns {Object} - Score and detected years
 */
const calculateExperienceScore = (text, minYears) => {
    if (minYears === 0) {
        return { score: 100, detectedYears: 0 };
    }

    let maxYearsFound = 0;

    // Try all patterns to find experience years
    EXPERIENCE_PATTERNS.forEach(pattern => {
        let match;
        const regex = new RegExp(pattern.source, pattern.flags);

        while ((match = regex.exec(text)) !== null) {
            // Find the numeric value in the match
            const numbers = match[0].match(/\d+/);
            if (numbers) {
                const years = parseInt(numbers[0], 10);
                if (years > maxYearsFound && years <= 50) { // Sanity check
                    maxYearsFound = years;
                }
            }
        }
    });

    // Calculate score
    let score = 0;
    if (maxYearsFound >= minYears) {
        score = 100;
    } else if (maxYearsFound > 0) {
        score = (maxYearsFound / minYears) * 100;
    }

    return {
        score: Math.min(score, 100),
        detectedYears: maxYearsFound
    };
};

/**
 * Calculate education score based on detected education level
 * @param {string} text - Normalized document text
 * @param {string} minEducation - Minimum required education level
 * @returns {Object} - Score and detected level
 */
const calculateEducationScore = (text, minEducation) => {
    const requiredLevel = EDUCATION_LEVELS[minEducation] || 1;
    let detectedLevel = 'high_school';
    let detectedLevelValue = 1;

    // Check for education keywords (check highest first)
    const educationOrder = ['doctorate', 'master', 'bachelor', 'diploma', 'high_school'];

    for (const level of educationOrder) {
        const keywords = EDUCATION_KEYWORDS[level];
        const found = keywords.some(keyword => text.includes(keyword.toLowerCase()));

        if (found) {
            detectedLevel = level;
            detectedLevelValue = EDUCATION_LEVELS[level];
            break;
        }
    }

    // Calculate score
    let score = 0;
    if (detectedLevelValue >= requiredLevel) {
        score = 100;
    } else {
        score = (detectedLevelValue / requiredLevel) * 100;
    }

    return {
        score: Math.min(score, 100),
        detectedLevel: detectedLevel
    };
};

/**
 * Determine screening status based on total score
 * @param {number} totalScore - Total weighted score
 * @returns {string} - Status: passed, considered, or rejected
 */
const determineStatus = (totalScore) => {
    if (totalScore >= 70) {
        return 'passed';
    } else if (totalScore >= 50) {
        return 'considered';
    } else {
        return 'rejected';
    }
};

/**
 * Generate human-readable screening notes
 */
const generateScreeningNotes = (skillResult, experienceResult, educationResult, criteria) => {
    const notes = [];

    // Skill notes
    const skillCount = skillResult.matchedSkills.length;
    const totalSkills = (criteria.required_skills || []).length;
    notes.push(`Skills: Matched ${skillCount}/${totalSkills} required skills.`);

    // Experience notes
    if (criteria.min_experience_years > 0) {
        const detected = experienceResult.detectedYears;
        const required = criteria.min_experience_years;
        if (detected >= required) {
            notes.push(`Experience: Detected ${detected} years (meets requirement of ${required} years).`);
        } else if (detected > 0) {
            notes.push(`Experience: Detected ${detected} years (below requirement of ${required} years).`);
        } else {
            notes.push(`Experience: Could not detect experience years from documents.`);
        }
    }

    // Education notes
    notes.push(`Education: Detected ${educationResult.detectedLevel} (required: ${criteria.min_education || 'high_school'}).`);

    return notes.join(' ');
};

/**
 * Get screening result for an application
 * @param {number} applicationId - Application ID
 * @returns {Promise<Object>}
 */
const getScreeningResult = async (applicationId) => {
    const result = await ScreeningResult.findOne({
        where: { application_id: applicationId },
        include: [{
            model: Application,
            as: 'application',
            include: [
                {
                    model: Candidate,
                    as: 'candidate',
                    include: [{
                        model: User,
                        as: 'user',
                        attributes: ['id', 'email', 'full_name']
                    }]
                },
                {
                    model: Job,
                    as: 'job',
                    include: [{
                        model: JobCriteria,
                        as: 'criteria'
                    }]
                }
            ]
        }]
    });

    return result;
};

module.exports = {
    screenApplication,
    calculateSkillScore,
    calculateExperienceScore,
    calculateEducationScore,
    determineStatus,
    getScreeningResult,
    EDUCATION_LEVELS,
    EDUCATION_KEYWORDS
};
