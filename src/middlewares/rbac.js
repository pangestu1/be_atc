/**
 * Role-Based Access Control (RBAC) Middleware
 * Restricts access based on user roles
 */

const AppError = require('../utils/AppError');

/**
 * Check if user has required role(s)
 * @param  {...string} allowedRoles - Array of allowed role names
 */
const authorize = (...allowedRoles) => {
    return (req, res, next) => {
        // User must be authenticated first
        if (!req.user) {
            return next(AppError.unauthorized('Please login first.'));
        }

        // Check if user role is in allowed roles
        const userRole = req.user.role?.name;

        if (!userRole) {
            return next(AppError.forbidden('Unable to determine user role.'));
        }

        if (!allowedRoles.includes(userRole)) {
            return next(
                AppError.forbidden(
                    `Access denied. Required role(s): ${allowedRoles.join(', ')}. Your role: ${userRole}`
                )
            );
        }

        next();
    };
};

/**
 * Check if user is admin
 */
const isAdmin = authorize('admin');

/**
 * Check if user is HRD
 */
const isHRD = authorize('hrd');

/**
 * Check if user is candidate
 */
const isCandidate = authorize('candidate');

/**
 * Check if user is admin or HRD
 */
const isAdminOrHRD = authorize('admin', 'hrd');

/**
 * Check resource ownership or admin access
 * @param {Function} getResourceUserId - Function to get resource owner ID from request
 */
const ownerOrAdmin = (getResourceUserId) => {
    return async (req, res, next) => {
        if (!req.user) {
            return next(AppError.unauthorized('Please login first.'));
        }

        // Admin has access to everything
        if (req.user.role?.name === 'admin') {
            return next();
        }

        try {
            const resourceUserId = await getResourceUserId(req);

            if (resourceUserId !== req.user.id) {
                return next(AppError.forbidden('You do not have permission to access this resource.'));
            }

            next();
        } catch (error) {
            next(error);
        }
    };
};

module.exports = {
    authorize,
    isAdmin,
    isHRD,
    isCandidate,
    isAdminOrHRD,
    ownerOrAdmin
};
