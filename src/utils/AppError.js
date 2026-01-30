/**
 * Custom Error Class
 * Extends Error with HTTP status code for centralized error handling
 */

class AppError extends Error {
    /**
     * Create an AppError
     * @param {string} message - Error message
     * @param {number} statusCode - HTTP status code
     * @param {Array} errors - Additional error details (optional)
     */
    constructor(message, statusCode, errors = null) {
        super(message);
        this.statusCode = statusCode;
        this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
        this.isOperational = true;
        this.errors = errors;

        Error.captureStackTrace(this, this.constructor);
    }
}

// Common error factory methods
AppError.badRequest = (message, errors = null) => new AppError(message, 400, errors);
AppError.unauthorized = (message = 'Unauthorized') => new AppError(message, 401);
AppError.forbidden = (message = 'Forbidden') => new AppError(message, 403);
AppError.notFound = (message = 'Resource not found') => new AppError(message, 404);
AppError.conflict = (message) => new AppError(message, 409);
AppError.internal = (message = 'Internal server error') => new AppError(message, 500);

module.exports = AppError;
