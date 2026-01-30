/**
 * Admin Controller
 * Handles admin-only operations
 */

const { User, Role, Candidate } = require('../models');
const { successResponse, paginatedResponse } = require('../utils/response');
const AppError = require('../utils/AppError');
const { Op } = require('sequelize');

/**
 * Get all users
 * GET /api/admin/users
 */
const getAllUsers = async (req, res, next) => {
    try {
        const { page = 1, limit = 10, role, search, is_active } = req.query;
        const offset = (page - 1) * limit;

        const where = {};

        if (role) {
            const roleRecord = await Role.findOne({ where: { name: role } });
            if (roleRecord) {
                where.role_id = roleRecord.id;
            }
        }

        if (is_active !== undefined) {
            where.is_active = is_active === 'true';
        }

        if (search) {
            where[Op.or] = [
                { email: { [Op.like]: `%${search}%` } },
                { full_name: { [Op.like]: `%${search}%` } }
            ];
        }

        const { count, rows } = await User.findAndCountAll({
            where,
            include: [{ model: Role, as: 'role' }],
            attributes: { exclude: ['password'] },
            order: [['created_at', 'DESC']],
            limit: parseInt(limit),
            offset: parseInt(offset)
        });

        paginatedResponse(res, 'Users retrieved', rows, {
            page: parseInt(page),
            limit: parseInt(limit),
            total: count,
            totalPages: Math.ceil(count / limit)
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get user by ID
 * GET /api/admin/users/:id
 */
const getUserById = async (req, res, next) => {
    try {
        const user = await User.findByPk(req.params.id, {
            include: [
                { model: Role, as: 'role' },
                { model: Candidate, as: 'candidate' }
            ],
            attributes: { exclude: ['password'] }
        });

        if (!user) {
            throw AppError.notFound('User not found');
        }

        successResponse(res, 'User retrieved', user);
    } catch (error) {
        next(error);
    }
};

/**
 * Update user (activate/deactivate)
 * PUT /api/admin/users/:id
 */
const updateUser = async (req, res, next) => {
    try {
        const { is_active, role } = req.body;

        const user = await User.findByPk(req.params.id);

        if (!user) {
            throw AppError.notFound('User not found');
        }

        // Prevent self-deactivation
        if (req.user.id === user.id && is_active === false) {
            throw AppError.badRequest('Cannot deactivate your own account');
        }

        const updateData = {};

        if (is_active !== undefined) {
            updateData.is_active = is_active;
        }

        if (role) {
            const roleRecord = await Role.findOne({ where: { name: role } });
            if (!roleRecord) {
                throw AppError.badRequest('Invalid role');
            }
            updateData.role_id = roleRecord.id;
        }

        await user.update(updateData);

        const updatedUser = await User.findByPk(user.id, {
            include: [{ model: Role, as: 'role' }],
            attributes: { exclude: ['password'] }
        });

        successResponse(res, 'User updated successfully', updatedUser);
    } catch (error) {
        next(error);
    }
};

/**
 * Delete user
 * DELETE /api/admin/users/:id
 */
const deleteUser = async (req, res, next) => {
    try {
        const user = await User.findByPk(req.params.id);

        if (!user) {
            throw AppError.notFound('User not found');
        }

        // Prevent self-deletion
        if (req.user.id === user.id) {
            throw AppError.badRequest('Cannot delete your own account');
        }

        await user.destroy();

        successResponse(res, 'User deleted successfully');
    } catch (error) {
        next(error);
    }
};

/**
 * Get system statistics
 * GET /api/admin/stats
 */
const getStats = async (req, res, next) => {
    try {
        const { Job, Application, ScreeningResult } = require('../models');

        const [
            totalUsers,
            totalJobs,
            totalApplications,
            passedCount,
            consideredCount,
            rejectedCount
        ] = await Promise.all([
            User.count(),
            Job.count(),
            Application.count(),
            ScreeningResult.count({ where: { screening_status: 'passed' } }),
            ScreeningResult.count({ where: { screening_status: 'considered' } }),
            ScreeningResult.count({ where: { screening_status: 'rejected' } })
        ]);

        const stats = {
            total_users: totalUsers,
            total_jobs: totalJobs,
            total_applications: totalApplications,
            screening_summary: {
                passed: passedCount,
                considered: consideredCount,
                rejected: rejectedCount
            }
        };

        successResponse(res, 'Statistics retrieved', stats);
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getAllUsers,
    getUserById,
    updateUser,
    deleteUser,
    getStats
};
