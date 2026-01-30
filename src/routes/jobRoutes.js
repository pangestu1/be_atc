/**
 * Job Routes
 * Job vacancy management endpoints
 */

const express = require('express');
const router = express.Router();
const jobController = require('../controllers/jobController');
const { authenticate, isHRD, isAdminOrHRD } = require('../middlewares');
const { validate } = require('../middlewares/validate');
const { createJobValidator, updateJobValidator, idParamValidator, paginationValidator } = require('../utils/validators');

/**
 * @route   GET /api/jobs/active
 * @desc    Get active jobs (for candidates)
 * @access  Public
 */
router.get('/active', paginationValidator, validate, jobController.getActiveJobs);

/**
 * @route   POST /api/jobs
 * @desc    Create a new job vacancy
 * @access  Private (HRD)
 */
router.post('/', authenticate, isHRD, createJobValidator, validate, jobController.createJob);

/**
 * @route   GET /api/jobs
 * @desc    Get all jobs
 * @access  Private (HRD, Admin)
 */
router.get('/', authenticate, isAdminOrHRD, paginationValidator, validate, jobController.getAllJobs);

/**
 * @route   GET /api/jobs/:id
 * @desc    Get job by ID
 * @access  Private (HRD, Admin)
 */
router.get('/:id', authenticate, isAdminOrHRD, idParamValidator, validate, jobController.getJobById);

/**
 * @route   PUT /api/jobs/:id
 * @desc    Update job
 * @access  Private (HRD)
 */
router.put('/:id', authenticate, isHRD, updateJobValidator, validate, jobController.updateJob);

/**
 * @route   DELETE /api/jobs/:id
 * @desc    Delete job
 * @access  Private (HRD)
 */
router.delete('/:id', authenticate, isHRD, idParamValidator, validate, jobController.deleteJob);

/**
 * @route   GET /api/jobs/:id/applicants
 * @desc    Get applicants for a job with screening results
 * @access  Private (HRD, Admin)
 */
router.get('/:id/applicants', authenticate, isAdminOrHRD, idParamValidator, paginationValidator, validate, jobController.getJobApplicants);

module.exports = router;
