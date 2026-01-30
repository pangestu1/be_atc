/**
 * File Upload Middleware
 * Multer configuration for handling file uploads
 */

const multer = require('multer');
const path = require('path');
const fs = require('fs');
const AppError = require('../utils/AppError');

// Ensure upload directory exists
const uploadDir = process.env.UPLOAD_PATH || './src/uploads';
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        // Create subdirectory for applications
        const applicationDir = path.join(uploadDir, 'applications');
        if (!fs.existsSync(applicationDir)) {
            fs.mkdirSync(applicationDir, { recursive: true });
        }
        cb(null, applicationDir);
    },
    filename: (req, file, cb) => {
        // Generate unique filename: timestamp_originalname
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        const baseName = path.basename(file.originalname, ext)
            .replace(/[^a-zA-Z0-9]/g, '_')
            .substring(0, 50);
        cb(null, `${uniqueSuffix}_${baseName}${ext}`);
    }
});

// File filter - allow only PDF and DOCX
const fileFilter = (req, file, cb) => {
    const allowedMimeTypes = [
        'application/pdf',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
        'application/msword' // .doc
    ];

    if (allowedMimeTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new AppError('Invalid file type. Only PDF and DOC/DOCX files are allowed.', 400), false);
    }
};

// Configure multer
const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024, // 10MB default
        files: 5 // Maximum 5 files per upload
    }
});

// Export upload configurations
module.exports = {
    // Single file upload
    uploadSingle: upload.single('file'),

    // Multiple files upload
    uploadMultiple: upload.array('files', 5),

    // Fields upload (for specific document types)
    uploadFields: upload.fields([
        { name: 'cv', maxCount: 1 },
        { name: 'certificate', maxCount: 3 },
        { name: 'portfolio', maxCount: 1 }
    ]),

    // Raw multer instance for custom use
    upload
};
