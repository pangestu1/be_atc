/**
 * Admin Routes
 * Admin-only management endpoints
 */

const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authenticate, isAdmin } = require('../middlewares');
const { validate } = require('../middlewares/validate');
const { idParamValidator, paginationValidator } = require('../utils/validators');

/**
 * @route   GET /api/admin/users
 * @desc    Get all users
 * @access  Private (Admin)
 */
router.get('/users', authenticate, isAdmin, paginationValidator, validate, adminController.getAllUsers);

/**
 * @route   GET /api/admin/users/:id
 * @desc    Get user by ID
 * @access  Private (Admin)
 */
router.get('/users/:id', authenticate, isAdmin, idParamValidator, validate, adminController.getUserById);

/**
 * @route   PUT /api/admin/users/:id
 * @desc    Update user (activate/deactivate, change role)
 * @access  Private (Admin)
 */
router.put('/users/:id', authenticate, isAdmin, idParamValidator, validate, adminController.updateUser);

/**
 * @route   DELETE /api/admin/users/:id
 * @desc    Delete user
 * @access  Private (Admin)
 */
router.delete('/users/:id', authenticate, isAdmin, idParamValidator, validate, adminController.deleteUser);

/**
 * @route   GET /api/admin/stats
 * @desc    Get system statistics
 * @access  Private (Admin)
 */
router.get('/stats', authenticate, isAdmin, adminController.getStats);

module.exports = router;
