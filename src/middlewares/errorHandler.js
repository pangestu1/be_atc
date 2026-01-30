/**
 * Centralized Error Handler Middleware
 * Catches all errors and returns consistent response
 */

const AppError = require('../utils/AppError');
const { errorResponse } = require('../utils/response');

/**
 * Handle validation errors from express-validator
 */
const handleValidationError = (err) => {
    const errors = err.errors.map(e => ({
        field: e.path || e.param,
        message: e.msg
    }));
    return new AppError('Validation failed', 400, errors);
};

/**
 * Handle Sequelize validation errors
 */
const handleSequelizeValidationError = (err) => {
    const errors = err.errors.map(e => ({
        field: e.path,
        message: e.message
    }));
    return new AppError('Database validation failed', 400, errors);
};

/**
 * Handle Sequelize unique constraint errors
 */
const handleSequelizeUniqueError = (err) => {
    const field = err.errors[0]?.path || 'field';
    return new AppError(`${field} already exists`, 409);
};

/**
 * Handle Sequelize foreign key errors
 */
const handleSequelizeForeignKeyError = (err) => {
    return new AppError('Referenced resource not found', 400);
};

/**
 * Main error handler
 */
const errorHandler = (err, req, res, next) => {
    // Log error in development
    if (process.env.NODE_ENV === 'development') {
        console.error('Error:', err);
    }

    // Default error
    let error = err;

    // Handle express-validator errors
    if (err.array && typeof err.array === 'function') {
        error = handleValidationError({ errors: err.array() });
    }

    // Handle Sequelize errors
    if (err.name === 'SequelizeValidationError') {
        error = handleSequelizeValidationError(err);
    }
    if (err.name === 'SequelizeUniqueConstraintError') {
        error = handleSequelizeUniqueError(err);
    }
    if (err.name === 'SequelizeForeignKeyConstraintError') {
        error = handleSequelizeForeignKeyError(err);
    }

    // Handle JWT errors
    if (err.name === 'JsonWebTokenError') {
        error = AppError.unauthorized('Invalid token');
    }
    if (err.name === 'TokenExpiredError') {
        error = AppError.unauthorized('Token expired');
    }

    // Handle multer errors
    if (err.code === 'LIMIT_FILE_SIZE') {
        error = AppError.badRequest('File size too large');
    }
    if (err.code === 'LIMIT_UNEXPECTED_FILE') {
        error = AppError.badRequest('Unexpected file field');
    }

    // Get status code and message
    const statusCode = error.statusCode || 500;
    const message = error.isOperational
        ? error.message
        : 'An unexpected error occurred';

    // Send error response
    return errorResponse(
        res,
        message,
        statusCode,
        error.errors || null
    );
};

/**
 * Handle 404 - Route not found
 */
const notFoundHandler = (req, res, next) => {
    next(AppError.notFound(`Route ${req.originalUrl} not found`));
};

module.exports = {
    errorHandler,
    notFoundHandler
};
