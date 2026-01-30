/**
 * Application Service
 * Handles candidate application business logic
 */

const { Application, ApplicationFile, Job, JobCriteria, Candidate, User, ScreeningResult } = require('../models');
const { extractTextFromDocument } = require('./documentService');
const { screenApplication } = require('./screeningService');
const AppError = require('../utils/AppError');
const path = require('path');

/**
 * Create a new application
 * @param {number} candidateId - Candidate ID
 * @param {Object} applicationData - Application data
 * @returns {Promise<Object>}
 */
const createApplication = async (candidateId, applicationData) => {
    const { job_id, cover_letter, expected_salary, available_start_date } = applicationData;

    // Check if job exists and is active
    const job = await Job.findByPk(job_id);
    if (!job) {
        throw AppError.notFound('Job not found');
    }

    if (job.status !== 'active') {
        throw AppError.badRequest('This job is not accepting applications');
    }

    // Check deadline
    if (job.application_deadline && new Date(job.application_deadline) < new Date()) {
        throw AppError.badRequest('Application deadline has passed');
    }

    // Check if already applied
    const existingApplication = await Application.findOne({
        where: { job_id, candidate_id: candidateId }
    });

    if (existingApplication) {
        throw AppError.conflict('You have already applied for this job');
    }

    // Create application
    const application = await Application.create({
        job_id,
        candidate_id: candidateId,
        cover_letter,
        expected_salary,
        available_start_date,
        status: 'pending'
    });

    // Fetch with related data
    const createdApplication = await Application.findByPk(application.id, {
        include: [
            { model: Job, as: 'job', attributes: ['id', 'title', 'department'] }
        ]
    });

    return createdApplication;
};

/**
 * Upload documents for an application
 * @param {number} applicationId - Application ID
 * @param {number} candidateId - Candidate ID (for authorization)
 * @param {Array} files - Uploaded files from multer
 * @param {string} fileType - Type of file (cv, certificate, portfolio)
 * @returns {Promise<Object>}
 */
const uploadDocuments = async (applicationId, candidateId, files, fileType = 'cv') => {
    // Get application
    const application = await Application.findByPk(applicationId, {
        include: [{ model: Candidate, as: 'candidate' }]
    });

    if (!application) {
        throw AppError.notFound('Application not found');
    }

    // Verify ownership
    if (application.candidate_id !== candidateId) {
        throw AppError.forbidden('You can only upload documents to your own application');
    }

    // Check if application allows uploads (pending or screening)
    if (!['pending', 'screening'].includes(application.status)) {
        throw AppError.badRequest('Cannot upload documents at this stage');
    }

    const uploadedFiles = [];

    // Process each file
    for (const file of files) {
        // Extract text from document
        const extractedText = await extractTextFromDocument(
            file.path,
            file.mimetype
        );

        // Create file record
        const fileRecord = await ApplicationFile.create({
            application_id: applicationId,
            file_type: fileType,
            file_name: file.originalname,
            file_path: file.path,
            mime_type: file.mimetype,
            file_size: file.size,
            extracted_text: extractedText
        });

        uploadedFiles.push({
            id: fileRecord.id,
            file_name: fileRecord.file_name,
            file_type: fileRecord.file_type,
            file_size: fileRecord.file_size,
            uploaded_at: fileRecord.uploaded_at
        });
    }

    // Update application status to screening and perform screening
    await application.update({ status: 'screening' });

    // Perform automatic screening
    let screeningResult = null;
    try {
        screeningResult = await screenApplication(applicationId);
    } catch (error) {
        console.error('Screening failed:', error.message);
        // Continue without failing - screening can be retried
    }

    return {
        application_id: applicationId,
        uploaded_files: uploadedFiles,
        screening: screeningResult
    };
};

/**
 * Get applications for a candidate
 * @param {number} candidateId - Candidate ID
 * @param {Object} options - Query options
 * @returns {Promise<Object>}
 */
const getCandidateApplications = async (candidateId, options = {}) => {
    const { page = 1, limit = 10, status } = options;
    const offset = (page - 1) * limit;

    const where = { candidate_id: candidateId };
    if (status) {
        where.status = status;
    }

    const { count, rows } = await Application.findAndCountAll({
        where,
        include: [
            {
                model: Job,
                as: 'job',
                attributes: ['id', 'title', 'department', 'location', 'status']
            },
            {
                model: ApplicationFile,
                as: 'files',
                attributes: ['id', 'file_name', 'file_type', 'uploaded_at']
            },
            {
                model: ScreeningResult,
                as: 'screeningResult',
                attributes: ['total_score', 'screening_status']
            }
        ],
        order: [['applied_at', 'DESC']],
        limit: parseInt(limit),
        offset: parseInt(offset)
    });

    return {
        applications: rows,
        pagination: {
            page: parseInt(page),
            limit: parseInt(limit),
            total: count,
            totalPages: Math.ceil(count / limit)
        }
    };
};

/**
 * Get application by ID
 * @param {number} applicationId - Application ID
 * @returns {Promise<Object>}
 */
const getApplicationById = async (applicationId) => {
    const application = await Application.findByPk(applicationId, {
        include: [
            {
                model: Job,
                as: 'job',
                include: [{ model: JobCriteria, as: 'criteria' }]
            },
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
                model: ApplicationFile,
                as: 'files'
            },
            {
                model: ScreeningResult,
                as: 'screeningResult'
            }
        ]
    });

    if (!application) {
        throw AppError.notFound('Application not found');
    }

    return application;
};

/**
 * Update application status (HRD only)
 * @param {number} applicationId - Application ID
 * @param {Object} updateData - Status and notes
 * @returns {Promise<Object>}
 */
const updateApplicationStatus = async (applicationId, updateData) => {
    const { status, hrd_notes } = updateData;

    const application = await Application.findByPk(applicationId);

    if (!application) {
        throw AppError.notFound('Application not found');
    }

    await application.update({
        status,
        hrd_notes
    });

    return getApplicationById(applicationId);
};

/**
 * Withdraw application (Candidate only)
 * @param {number} applicationId - Application ID
 * @param {number} candidateId - Candidate ID (for authorization)
 * @returns {Promise<Object>}
 */
const withdrawApplication = async (applicationId, candidateId) => {
    const application = await Application.findByPk(applicationId);

    if (!application) {
        throw AppError.notFound('Application not found');
    }

    if (application.candidate_id !== candidateId) {
        throw AppError.forbidden('You can only withdraw your own application');
    }

    // Can only withdraw if not already hired or withdrawn
    if (['hired', 'withdrawn'].includes(application.status)) {
        throw AppError.badRequest(`Cannot withdraw application with status: ${application.status}`);
    }

    await application.update({ status: 'withdrawn' });

    return getApplicationById(applicationId);
};

module.exports = {
    createApplication,
    uploadDocuments,
    getCandidateApplications,
    getApplicationById,
    updateApplicationStatus,
    withdrawApplication
};
