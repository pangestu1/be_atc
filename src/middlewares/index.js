/**
 * Middlewares Index
 * Export all middlewares
 */

const { authenticate, optionalAuth } = require('./auth');
const { authorize, isAdmin, isHRD, isCandidate, isAdminOrHRD, ownerOrAdmin } = require('./rbac');
const { errorHandler, notFoundHandler } = require('./errorHandler');
const { uploadSingle, uploadMultiple, uploadFields, upload } = require('./upload');
const { validate } = require('./validate');

module.exports = {
    // Authentication
    authenticate,
    optionalAuth,

    // Authorization (RBAC)
    authorize,
    isAdmin,
    isHRD,
    isCandidate,
    isAdminOrHRD,
    ownerOrAdmin,

    // Error Handling
    errorHandler,
    notFoundHandler,

    // File Upload
    uploadSingle,
    uploadMultiple,
    uploadFields,
    upload,

    // Validation
    validate
};
