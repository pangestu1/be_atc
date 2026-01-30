/**
 * Input Validation Schemas
 * Using express-validator for request validation
 */

const { body, param, query } = require('express-validator');

// =====================================================
// Auth Validators
// =====================================================

const registerValidator = [
    body('email')
        .isEmail()
        .withMessage('Please provide a valid email')
        .normalizeEmail(),
    body('password')
        .isLength({ min: 6 })
        .withMessage('Password must be at least 6 characters'),
    body('full_name')
        .trim()
        .notEmpty()
        .withMessage('Full name is required')
        .isLength({ max: 255 })
        .withMessage('Full name cannot exceed 255 characters'),
    body('role')
        .optional()
        .isIn(['candidate'])
        .withMessage('Invalid role. Only candidate registration is allowed')
];

const loginValidator = [
    body('email')
        .isEmail()
        .withMessage('Please provide a valid email')
        .normalizeEmail(),
    body('password')
        .notEmpty()
        .withMessage('Password is required')
];

// =====================================================
// Job Validators
// =====================================================

const createJobValidator = [
    body('title')
        .trim()
        .notEmpty()
        .withMessage('Job title is required')
        .isLength({ max: 255 })
        .withMessage('Title cannot exceed 255 characters'),
    body('description')
        .optional()
        .trim(),
    body('department')
        .optional()
        .trim()
        .isLength({ max: 100 }),
    body('location')
        .optional()
        .trim()
        .isLength({ max: 100 }),
    body('employment_type')
        .optional()
        .isIn(['full_time', 'part_time', 'contract', 'internship'])
        .withMessage('Invalid employment type'),
    body('status')
        .optional()
        .isIn(['draft', 'active', 'closed'])
        .withMessage('Invalid status'),
    body('application_deadline')
        .optional()
        .isISO8601()
        .withMessage('Invalid date format'),
    // Job Criteria
    body('criteria.required_skills')
        .optional()
        .isArray()
        .withMessage('Required skills must be an array'),
    body('criteria.min_experience_years')
        .optional()
        .isInt({ min: 0 })
        .withMessage('Experience years must be a non-negative integer'),
    body('criteria.min_education')
        .optional()
        .isIn(['high_school', 'diploma', 'bachelor', 'master', 'doctorate'])
        .withMessage('Invalid education level'),
    body('criteria.required_documents')
        .optional()
        .isArray()
        .withMessage('Required documents must be an array'),
    body('criteria.weight_skills')
        .optional()
        .isInt({ min: 0, max: 100 })
        .withMessage('Weight must be between 0 and 100'),
    body('criteria.weight_experience')
        .optional()
        .isInt({ min: 0, max: 100 })
        .withMessage('Weight must be between 0 and 100'),
    body('criteria.weight_education')
        .optional()
        .isInt({ min: 0, max: 100 })
        .withMessage('Weight must be between 0 and 100')
];

const updateJobValidator = [
    param('id')
        .isInt()
        .withMessage('Invalid job ID'),
    ...createJobValidator.map(validator => validator.optional())
];

// =====================================================
// Application Validators
// =====================================================

const createApplicationValidator = [
    body('job_id')
        .isInt()
        .withMessage('Valid job ID is required'),
    body('cover_letter')
        .optional()
        .trim(),
    body('expected_salary')
        .optional()
        .isFloat({ min: 0 })
        .withMessage('Expected salary must be a positive number'),
    body('available_start_date')
        .optional()
        .isISO8601()
        .withMessage('Invalid date format')
];

const updateApplicationStatusValidator = [
    param('applicationId')
        .isInt()
        .withMessage('Invalid application ID'),
    body('status')
        .isIn(['pending', 'screening', 'passed', 'considered', 'rejected', 'interview', 'offered', 'hired', 'withdrawn'])
        .withMessage('Invalid status'),
    body('hrd_notes')
        .optional()
        .trim()
];

// =====================================================
// ID Parameter Validator
// =====================================================

const idParamValidator = [
    param('id')
        .isInt()
        .withMessage('Invalid ID parameter')
];

const applicationIdParamValidator = [
    param('applicationId')
        .isInt()
        .withMessage('Invalid application ID')
];

// =====================================================
// Pagination Query Validators
// =====================================================

const paginationValidator = [
    query('page')
        .optional()
        .isInt({ min: 1 })
        .withMessage('Page must be a positive integer'),
    query('limit')
        .optional()
        .isInt({ min: 1, max: 100 })
        .withMessage('Limit must be between 1 and 100')
];

module.exports = {
    registerValidator,
    loginValidator,
    createJobValidator,
    updateJobValidator,
    createApplicationValidator,
    updateApplicationStatusValidator,
    idParamValidator,
    applicationIdParamValidator,
    paginationValidator
};
