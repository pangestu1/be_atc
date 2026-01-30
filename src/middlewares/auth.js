/**
 * Authentication Middleware
 * JWT token verification
 */

const jwt = require('jsonwebtoken');
const AppError = require('../utils/AppError');
const { User, Role } = require('../models');

/**
 * Verify JWT token and attach user to request
 */
const authenticate = async (req, res, next) => {
    try {
        // Get token from header
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            throw AppError.unauthorized('No token provided. Please login.');
        }

        const token = authHeader.split(' ')[1];

        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Find user with role
        const user = await User.findByPk(decoded.id, {
            include: [{
                model: Role,
                as: 'role'
            }]
        });

        if (!user) {
            throw AppError.unauthorized('User not found. Token is invalid.');
        }

        if (!user.is_active) {
            throw AppError.forbidden('Your account has been deactivated.');
        }

        // Attach user to request
        req.user = user;
        next();
    } catch (error) {
        if (error.name === 'JsonWebTokenError') {
            return next(AppError.unauthorized('Invalid token.'));
        }
        if (error.name === 'TokenExpiredError') {
            return next(AppError.unauthorized('Token expired. Please login again.'));
        }
        next(error);
    }
};

/**
 * Optional authentication - doesn't fail if no token
 */
const optionalAuth = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return next();
        }

        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await User.findByPk(decoded.id, {
            include: [{
                model: Role,
                as: 'role'
            }]
        });

        if (user && user.is_active) {
            req.user = user;
        }
        next();
    } catch (error) {
        // Ignore token errors in optional auth
        next();
    }
};

module.exports = {
    authenticate,
    optionalAuth
};
