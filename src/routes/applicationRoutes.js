/**
 * Application Routes
 * Candidate application endpoints
 */

const express = require('express');
const router = express.Router();
const applicationController = require('../controllers/applicationController');
const { authenticate, isCandidate, isAdminOrHRD } = require('../middlewares');
const { uploadMultiple } = require('../middlewares/upload');
const { validate } = require('../middlewares/validate');
const { createApplicationValidator, idParamValidator, paginationValidator } = require('../utils/validators');

/**
 * @route   POST /api/applications
 * @desc    Submit a new application
 * @access  Private (Candidate)
 */
router.post('/', authenticate, isCandidate, createApplicationValidator, validate, applicationController.createApplication);

/**
 * @route   POST /api/applications/:id/upload
 * @desc    Upload documents for an application
 * @access  Private (Candidate)
 */
router.post('/:id/upload', authenticate, isCandidate, idParamValidator, validate, uploadMultiple, applicationController.uploadDocuments);

/**
 * @route   GET /api/applications/my
 * @desc    Get my applications
 * @access  Private (Candidate)
 */
router.get('/my', authenticate, isCandidate, paginationValidator, validate, applicationController.getMyApplications);

/**
 * @route   GET /api/applications/:id
 * @desc    Get application by ID
 * @access  Private (Candidate - own, HRD/Admin - any)
 */
router.get('/:id', authenticate, idParamValidator, validate, applicationController.getApplicationById);

/**
 * @route   PUT /api/applications/:id/withdraw
 * @desc    Withdraw application
 * @access  Private (Candidate)
 */
router.put('/:id/withdraw', authenticate, isCandidate, idParamValidator, validate, applicationController.withdrawApplication);

module.exports = router;
