/**
 * Auth Controller
 * Handles authentication HTTP requests
 */

const authService = require('../services/authService');
const { successResponse } = require('../utils/response');

/**
 * Register a new user
 * POST /api/auth/register
 */
const register = async (req, res, next) => {
    try {
        const result = await authService.register(req.body);

        successResponse(res, 'Registration successful', result, 201);
    } catch (error) {
        next(error);
    }
};

/**
 * Login user
 * POST /api/auth/login
 */
const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        const result = await authService.login(email, password);

        successResponse(res, 'Login successful', result);
    } catch (error) {
        next(error);
    }
};

/**
 * Get current user profile
 * GET /api/auth/profile
 */
const getProfile = async (req, res, next) => {
    try {
        const result = await authService.getProfile(req.user.id);

        successResponse(res, 'Profile retrieved', result);
    } catch (error) {
        next(error);
    }
};

/**
 * Register staff (Admin only)
 * POST /api/auth/register-staff
 */
const registerStaff = async (req, res, next) => {
    try {
        const result = await authService.registerStaff(req.body);

        successResponse(res, 'Staff user created', result, 201);
    } catch (error) {
        next(error);
    }
};

module.exports = {
    register,
    login,
    getProfile,
    registerStaff
};
