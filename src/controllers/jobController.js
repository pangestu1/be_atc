/**
 * Job Controller
 * Handles job vacancy HTTP requests
 */

const jobService = require('../services/jobService');
const { successResponse, paginatedResponse } = require('../utils/response');

/**
 * Create a new job vacancy
 * POST /api/jobs
 */
const createJob = async (req, res, next) => {
    try {
        const job = await jobService.createJob(req.user.id, req.body);

        successResponse(res, 'Job created successfully', job, 201);
    } catch (error) {
        next(error);
    }
};

/**
 * Get all jobs (HRD/Admin)
 * GET /api/jobs
 */
const getAllJobs = async (req, res, next) => {
    try {
        const options = {
            page: req.query.page,
            limit: req.query.limit,
            status: req.query.status,
            search: req.query.search,
            // HRD can only see their own jobs, Admin sees all
            hrd_id: req.user.role.name === 'hrd' ? req.user.id : undefined
        };

        const result = await jobService.getAllJobs(options);

        paginatedResponse(res, 'Jobs retrieved', result.jobs, result.pagination);
    } catch (error) {
        next(error);
    }
};

/**
 * Get active jobs (Public/Candidate)
 * GET /api/jobs/active
 */
const getActiveJobs = async (req, res, next) => {
    try {
        const options = {
            page: req.query.page,
            limit: req.query.limit,
            search: req.query.search
        };

        const result = await jobService.getActiveJobs(options);

        paginatedResponse(res, 'Active jobs retrieved', result.jobs, result.pagination);
    } catch (error) {
        next(error);
    }
};

/**
 * Get job by ID
 * GET /api/jobs/:id
 */
const getJobById = async (req, res, next) => {
    try {
        const job = await jobService.getJobById(req.params.id);

        successResponse(res, 'Job retrieved', job);
    } catch (error) {
        next(error);
    }
};

/**
 * Update job
 * PUT /api/jobs/:id
 */
const updateJob = async (req, res, next) => {
    try {
        const job = await jobService.updateJob(
            req.params.id,
            req.body,
            req.user.id
        );

        successResponse(res, 'Job updated successfully', job);
    } catch (error) {
        next(error);
    }
};

/**
 * Delete job
 * DELETE /api/jobs/:id
 */
const deleteJob = async (req, res, next) => {
    try {
        await jobService.deleteJob(req.params.id, req.user.id);

        successResponse(res, 'Job deleted successfully');
    } catch (error) {
        next(error);
    }
};

/**
 * Get job applicants with screening results
 * GET /api/jobs/:id/applicants
 */
const getJobApplicants = async (req, res, next) => {
    try {
        const options = {
            page: req.query.page,
            limit: req.query.limit,
            status: req.query.status,
            sortBy: req.query.sortBy
        };

        const result = await jobService.getJobApplicants(req.params.id, options);

        res.json({
            success: true,
            message: 'Applicants retrieved',
            ...result
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createJob,
    getAllJobs,
    getActiveJobs,
    getJobById,
    updateJob,
    deleteJob,
    getJobApplicants
};
