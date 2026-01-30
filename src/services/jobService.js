/**
 * Job Service
 * Handles job vacancy business logic
 */

const { Op } = require('sequelize');
const { Job, JobCriteria, User, Application, Candidate, ScreeningResult } = require('../models');
const AppError = require('../utils/AppError');

/**
 * Create a new job vacancy with criteria
 * @param {number} hrdId - HRD user ID
 * @param {Object} jobData - Job and criteria data
 * @returns {Promise<Object>}
 */
const createJob = async (hrdId, jobData) => {
    const { criteria, ...jobFields } = jobData;

    // Create job
    const job = await Job.create({
        ...jobFields,
        hrd_id: hrdId
    });

    // Create criteria if provided
    if (criteria) {
        await JobCriteria.create({
            ...criteria,
            job_id: job.id
        });
    }

    // Fetch job with criteria
    const createdJob = await Job.findByPk(job.id, {
        include: [
            { model: JobCriteria, as: 'criteria' },
            { model: User, as: 'hrd', attributes: ['id', 'full_name', 'email'] }
        ]
    });

    return createdJob;
};

/**
 * Get all jobs (with optional filters)
 * @param {Object} options - Query options
 * @returns {Promise<Object>}
 */
const getAllJobs = async (options = {}) => {
    const { page = 1, limit = 10, status, hrd_id, search } = options;
    const offset = (page - 1) * limit;

    const where = {};

    if (status) {
        where.status = status;
    }

    if (hrd_id) {
        where.hrd_id = hrd_id;
    }

    if (search) {
        where[Op.or] = [
            { title: { [Op.like]: `%${search}%` } },
            { department: { [Op.like]: `%${search}%` } },
            { location: { [Op.like]: `%${search}%` } }
        ];
    }

    const { count, rows } = await Job.findAndCountAll({
        where,
        include: [
            { model: JobCriteria, as: 'criteria' },
            { model: User, as: 'hrd', attributes: ['id', 'full_name', 'email'] }
        ],
        order: [['created_at', 'DESC']],
        limit: parseInt(limit),
        offset: parseInt(offset)
    });

    return {
        jobs: rows,
        pagination: {
            page: parseInt(page),
            limit: parseInt(limit),
            total: count,
            totalPages: Math.ceil(count / limit)
        }
    };
};

/**
 * Get active jobs (for candidates)
 * @param {Object} options - Query options
 * @returns {Promise<Object>}
 */
const getActiveJobs = async (options = {}) => {
    const { page = 1, limit = 10, search } = options;
    const offset = (page - 1) * limit;

    const where = {
        status: 'active',
        [Op.or]: [
            { application_deadline: null },
            { application_deadline: { [Op.gte]: new Date() } }
        ]
    };

    if (search) {
        where[Op.and] = [
            {
                [Op.or]: [
                    { title: { [Op.like]: `%${search}%` } },
                    { department: { [Op.like]: `%${search}%` } },
                    { location: { [Op.like]: `%${search}%` } }
                ]
            }
        ];
    }

    const { count, rows } = await Job.findAndCountAll({
        where,
        include: [
            { model: JobCriteria, as: 'criteria' }
        ],
        attributes: {
            exclude: ['hrd_id']
        },
        order: [['created_at', 'DESC']],
        limit: parseInt(limit),
        offset: parseInt(offset)
    });

    return {
        jobs: rows,
        pagination: {
            page: parseInt(page),
            limit: parseInt(limit),
            total: count,
            totalPages: Math.ceil(count / limit)
        }
    };
};

/**
 * Get job by ID
 * @param {number} jobId - Job ID
 * @returns {Promise<Object>}
 */
const getJobById = async (jobId) => {
    const job = await Job.findByPk(jobId, {
        include: [
            { model: JobCriteria, as: 'criteria' },
            { model: User, as: 'hrd', attributes: ['id', 'full_name', 'email'] }
        ]
    });

    if (!job) {
        throw AppError.notFound('Job not found');
    }

    return job;
};

/**
 * Update job
 * @param {number} jobId - Job ID
 * @param {Object} updateData - Update data
 * @param {number} hrdId - HRD user ID (for authorization)
 * @returns {Promise<Object>}
 */
const updateJob = async (jobId, updateData, hrdId) => {
    const job = await Job.findByPk(jobId);

    if (!job) {
        throw AppError.notFound('Job not found');
    }

    // Check ownership
    if (job.hrd_id !== hrdId) {
        throw AppError.forbidden('You can only update your own jobs');
    }

    const { criteria, ...jobFields } = updateData;

    // Update job fields
    await job.update(jobFields);

    // Update criteria if provided
    if (criteria) {
        await JobCriteria.upsert({
            ...criteria,
            job_id: jobId
        });
    }

    // Fetch updated job
    return getJobById(jobId);
};

/**
 * Delete job
 * @param {number} jobId - Job ID
 * @param {number} hrdId - HRD user ID (for authorization)
 */
const deleteJob = async (jobId, hrdId) => {
    const job = await Job.findByPk(jobId);

    if (!job) {
        throw AppError.notFound('Job not found');
    }

    // Check ownership
    if (job.hrd_id !== hrdId) {
        throw AppError.forbidden('You can only delete your own jobs');
    }

    await job.destroy();
};

/**
 * Get job applicants with screening results
 * @param {number} jobId - Job ID
 * @param {Object} options - Query options
 * @returns {Promise<Object>}
 */
const getJobApplicants = async (jobId, options = {}) => {
    const { page = 1, limit = 10, status, sortBy = 'score' } = options;
    const offset = (page - 1) * limit;

    // Verify job exists
    const job = await Job.findByPk(jobId);
    if (!job) {
        throw AppError.notFound('Job not found');
    }

    const where = { job_id: jobId };
    if (status) {
        where.status = status;
    }

    // Determine sort order
    let order = [['applied_at', 'DESC']];
    if (sortBy === 'score') {
        order = [
            [{ model: ScreeningResult, as: 'screeningResult' }, 'total_score', 'DESC']
        ];
    }

    const { count, rows } = await Application.findAndCountAll({
        where,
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
                model: ScreeningResult,
                as: 'screeningResult'
            }
        ],
        order,
        limit: parseInt(limit),
        offset: parseInt(offset)
    });

    return {
        job: {
            id: job.id,
            title: job.title,
            status: job.status
        },
        applicants: rows.map(app => ({
            application_id: app.id,
            candidate: {
                id: app.candidate.id,
                name: app.candidate.user.full_name,
                email: app.candidate.user.email,
                phone: app.candidate.phone
            },
            status: app.status,
            applied_at: app.applied_at,
            screening: app.screeningResult ? {
                total_score: parseFloat(app.screeningResult.total_score),
                screening_status: app.screeningResult.screening_status,
                skill_score: parseFloat(app.screeningResult.skill_score),
                experience_score: parseFloat(app.screeningResult.experience_score),
                education_score: parseFloat(app.screeningResult.education_score)
            } : null
        })),
        pagination: {
            page: parseInt(page),
            limit: parseInt(limit),
            total: count,
            totalPages: Math.ceil(count / limit)
        }
    };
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
