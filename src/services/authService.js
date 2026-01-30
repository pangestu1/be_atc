/**
 * Auth Service
 * Handles authentication business logic
 */

const jwt = require('jsonwebtoken');
const { User, Role, Candidate } = require('../models');
const AppError = require('../utils/AppError');

/**
 * Register a new user
 * @param {Object} userData - User registration data
 * @returns {Promise<Object>} - Created user and token
 */
const register = async (userData) => {
    const { email, password, full_name, role = 'candidate' } = userData;

    // Check if email already exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
        throw AppError.conflict('Email already registered');
    }

    // Get role ID
    const roleRecord = await Role.findOne({ where: { name: role } });
    if (!roleRecord) {
        throw AppError.badRequest('Invalid role specified');
    }

    // Create user
    const user = await User.create({
        email,
        password,
        full_name,
        role_id: roleRecord.id
    });

    // If candidate role, create candidate profile
    if (role === 'candidate') {
        await Candidate.create({
            user_id: user.id
        });
    }

    // Generate JWT token
    const token = generateToken(user.id);

    // Get user with role
    const userWithRole = await User.findByPk(user.id, {
        include: [{ model: Role, as: 'role' }]
    });

    return {
        user: userWithRole.toSafeJSON(),
        token
    };
};

/**
 * Login user
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns {Promise<Object>} - User and token
 */
const login = async (email, password) => {
    // Find user with role
    const user = await User.findOne({
        where: { email },
        include: [{ model: Role, as: 'role' }]
    });

    if (!user) {
        throw AppError.unauthorized('Invalid email or password');
    }

    // Check if user is active
    if (!user.is_active) {
        throw AppError.forbidden('Your account has been deactivated');
    }

    // Verify password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
        throw AppError.unauthorized('Invalid email or password');
    }

    // Generate token
    const token = generateToken(user.id);

    return {
        user: user.toSafeJSON(),
        token
    };
};

/**
 * Get user profile
 * @param {number} userId - User ID
 * @returns {Promise<Object>}
 */
const getProfile = async (userId) => {
    const user = await User.findByPk(userId, {
        include: [
            { model: Role, as: 'role' },
            { model: Candidate, as: 'candidate' }
        ]
    });

    if (!user) {
        throw AppError.notFound('User not found');
    }

    return user.toSafeJSON();
};

/**
 * Generate JWT token
 * @param {number} userId - User ID
 * @returns {string} - JWT token
 */
const generateToken = (userId) => {
    return jwt.sign(
        { id: userId },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );
};

/**
 * Register an HRD or Admin user (Admin only)
 * @param {Object} userData - User data with role
 * @returns {Promise<Object>}
 */
const registerStaff = async (userData) => {
    const { email, password, full_name, role } = userData;

    // Validate role
    if (!['admin', 'hrd'].includes(role)) {
        throw AppError.badRequest('Invalid role for staff registration');
    }

    // Check if email already exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
        throw AppError.conflict('Email already registered');
    }

    // Get role ID
    const roleRecord = await Role.findOne({ where: { name: role } });
    if (!roleRecord) {
        throw AppError.badRequest('Invalid role specified');
    }

    // Create user
    const user = await User.create({
        email,
        password,
        full_name,
        role_id: roleRecord.id
    });

    // Get user with role
    const userWithRole = await User.findByPk(user.id, {
        include: [{ model: Role, as: 'role' }]
    });

    return userWithRole.toSafeJSON();
};

module.exports = {
    register,
    login,
    getProfile,
    generateToken,
    registerStaff
};
