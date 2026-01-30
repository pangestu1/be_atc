/**
 * Validation Middleware
 * Handles express-validator result checking
 */

const { validationResult } = require('express-validator');
const AppError = require('../utils/AppError');

/**
 * Check validation result and throw error if invalid
 */
const validate = (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        const formattedErrors = errors.array().map(err => ({
            field: err.path || err.param,
            message: err.msg
        }));

        return next(new AppError('Validation failed', 400, formattedErrors));
    }

    next();
};

module.exports = { validate };
