/**
 * Job Model
 * Stores job vacancies created by HRD
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Job = sequelize.define('Job', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    hrd_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'users',
            key: 'id'
        }
    },
    title: {
        type: DataTypes.STRING(255),
        allowNull: false
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    department: {
        type: DataTypes.STRING(100),
        allowNull: true
    },
    location: {
        type: DataTypes.STRING(100),
        allowNull: true
    },
    employment_type: {
        type: DataTypes.ENUM('full_time', 'part_time', 'contract', 'internship'),
        defaultValue: 'full_time'
    },
    salary_min: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: true
    },
    salary_max: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: true
    },
    status: {
        type: DataTypes.ENUM('draft', 'active', 'closed'),
        defaultValue: 'draft'
    },
    application_deadline: {
        type: DataTypes.DATEONLY,
        allowNull: true
    }
}, {
    tableName: 'jobs',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
});

module.exports = Job;
