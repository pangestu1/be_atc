/**
 * Auth Routes
 * Authentication endpoints
 */

const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticate, isAdmin } = require('../middlewares');
const { validate } = require('../middlewares/validate');
const { registerValidator, loginValidator } = require('../utils/validators');

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user (candidate only)
 * @access  Public
 */
router.post('/register', registerValidator, validate, authController.register);

/**
 * @route   POST /api/auth/login
 * @desc    Login user
 * @access  Public
 */
router.post('/login', loginValidator, validate, authController.login);

/**
 * @route   GET /api/auth/profile
 * @desc    Get current user profile
 * @access  Private
 */
router.get('/profile', authenticate, authController.getProfile);

/**
 * @route   POST /api/auth/register-staff
 * @desc    Register HRD or Admin user (Admin only)
 * @access  Private (Admin)
 */
router.post('/register-staff', authenticate, isAdmin, registerValidator, validate, authController.registerStaff);

module.exports = router;
