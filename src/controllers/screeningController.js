/**
 * Screening Controller
 * Handles screening-related HTTP requests
 */

const { screenApplication, getScreeningResult } = require('../services/screeningService');
const applicationService = require('../services/applicationService');
const { successResponse } = require('../utils/response');
const AppError = require('../utils/AppError');

/**
 * Get screening result for an application
 * GET /api/screening/:applicationId
 */
const getScreeningDetails = async (req, res, next) => {
    try {
        const { applicationId } = req.params;

        const result = await getScreeningResult(applicationId);

        if (!result) {
            throw AppError.notFound('Screening result not found for this application');
        }

        // Format response
        const response = {
            application_id: result.application_id,
            candidate: {
                id: result.application.candidate.id,
                name: result.application.candidate.user.full_name,
                email: result.application.candidate.user.email
            },
            job: {
                id: result.application.job.id,
                title: result.application.job.title
            },
            scores: {
                skill_score: parseFloat(result.skill_score),
                experience_score: parseFloat(result.experience_score),
                education_score: parseFloat(result.education_score),
                total_score: parseFloat(result.total_score)
            },
            details: {
                matched_skills: result.matched_skills,
                detected_experience_years: parseFloat(result.detected_experience_years) || 0,
                detected_education: result.detected_education,
                required_skills: result.application.job.criteria?.required_skills || [],
                required_experience_years: result.application.job.criteria?.min_experience_years || 0,
                required_education: result.application.job.criteria?.min_education || 'high_school'
            },
            screening_status: result.screening_status,
            notes: result.notes,
            screened_at: result.screened_at
        };

        successResponse(res, 'Screening details retrieved', response);
    } catch (error) {
        next(error);
    }
};

/**
 * Re-run screening for an application
 * POST /api/screening/:applicationId/rescreen
 */
const rescreenApplication = async (req, res, next) => {
    try {
        const { applicationId } = req.params;

        const result = await screenApplication(applicationId);

        successResponse(res, 'Screening completed', result);
    } catch (error) {
        next(error);
    }
};

/**
 * Update application status (HRD decision)
 * PUT /api/screening/:applicationId/status
 */
const updateApplicationStatus = async (req, res, next) => {
    try {
        const { applicationId } = req.params;
        const { status, hrd_notes } = req.body;

        const application = await applicationService.updateApplicationStatus(applicationId, {
            status,
            hrd_notes
        });

        successResponse(res, 'Application status updated', application);
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getScreeningDetails,
    rescreenApplication,
    updateApplicationStatus
};
