/**
 * Application Controller
 * Handles candidate application HTTP requests
 */

const applicationService = require('../services/applicationService');
const { successResponse, paginatedResponse } = require('../utils/response');
const { Candidate } = require('../models');
const AppError = require('../utils/AppError');

/**
 * Get candidate ID for current user
 */
const getCandidateId = async (userId) => {
    const candidate = await Candidate.findOne({ where: { user_id: userId } });
    if (!candidate) {
        throw AppError.notFound('Candidate profile not found. Please complete your profile.');
    }
    return candidate.id;
};

/**
 * Create a new application
 * POST /api/applications
 */
const createApplication = async (req, res, next) => {
    try {
        const candidateId = await getCandidateId(req.user.id);
        const application = await applicationService.createApplication(candidateId, req.body);

        successResponse(res, 'Application submitted successfully', application, 201);
    } catch (error) {
        next(error);
    }
};

/**
 * Upload documents for an application
 * POST /api/applications/:id/upload
 */
const uploadDocuments = async (req, res, next) => {
    try {
        const candidateId = await getCandidateId(req.user.id);
        const files = req.files || (req.file ? [req.file] : []);

        if (files.length === 0) {
            throw AppError.badRequest('No files uploaded');
        }

        const fileType = req.body.file_type || 'cv';

        const result = await applicationService.uploadDocuments(
            req.params.id,
            candidateId,
            files,
            fileType
        );

        successResponse(res, 'Documents uploaded and screening completed', result);
    } catch (error) {
        next(error);
    }
};

/**
 * Get my applications (Candidate)
 * GET /api/applications/my
 */
const getMyApplications = async (req, res, next) => {
    try {
        const candidateId = await getCandidateId(req.user.id);
        const options = {
            page: req.query.page,
            limit: req.query.limit,
            status: req.query.status
        };

        const result = await applicationService.getCandidateApplications(candidateId, options);

        paginatedResponse(res, 'Applications retrieved', result.applications, result.pagination);
    } catch (error) {
        next(error);
    }
};

/**
 * Get application by ID
 * GET /api/applications/:id
 */
const getApplicationById = async (req, res, next) => {
    try {
        const application = await applicationService.getApplicationById(req.params.id);

        successResponse(res, 'Application retrieved', application);
    } catch (error) {
        next(error);
    }
};

/**
 * Withdraw application (Candidate)
 * PUT /api/applications/:id/withdraw
 */
const withdrawApplication = async (req, res, next) => {
    try {
        const candidateId = await getCandidateId(req.user.id);
        const application = await applicationService.withdrawApplication(req.params.id, candidateId);

        successResponse(res, 'Application withdrawn successfully', application);
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createApplication,
    uploadDocuments,
    getMyApplications,
    getApplicationById,
    withdrawApplication
};
