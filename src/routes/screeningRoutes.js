/**
 * Screening Routes
 * Screening and evaluation endpoints
 */

const express = require('express');
const router = express.Router();
const screeningController = require('../controllers/screeningController');
const { authenticate, isAdminOrHRD } = require('../middlewares');
const { validate } = require('../middlewares/validate');
const { applicationIdParamValidator, updateApplicationStatusValidator } = require('../utils/validators');

/**
 * @route   GET /api/screening/:applicationId
 * @desc    Get screening details for an application
 * @access  Private (HRD, Admin)
 */
router.get('/:applicationId', authenticate, isAdminOrHRD, applicationIdParamValidator, validate, screeningController.getScreeningDetails);

/**
 * @route   POST /api/screening/:applicationId/rescreen
 * @desc    Re-run screening for an application
 * @access  Private (HRD, Admin)
 */
router.post('/:applicationId/rescreen', authenticate, isAdminOrHRD, applicationIdParamValidator, validate, screeningController.rescreenApplication);

/**
 * @route   PUT /api/screening/:applicationId/status
 * @desc    Update application status (HRD decision)
 * @access  Private (HRD, Admin)
 */
router.put('/:applicationId/status', authenticate, isAdminOrHRD, updateApplicationStatusValidator, validate, screeningController.updateApplicationStatus);

module.exports = router;
