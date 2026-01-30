/**
 * Application Model
 * Stores job applications from candidates
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Application = sequelize.define('Application', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    job_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'jobs',
            key: 'id'
        }
    },
    candidate_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'candidates',
            key: 'id'
        }
    },
    cover_letter: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    expected_salary: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: true
    },
    available_start_date: {
        type: DataTypes.DATEONLY,
        allowNull: true
    },
    status: {
        type: DataTypes.ENUM(
            'pending',
            'screening',
            'passed',
            'considered',
            'rejected',
            'interview',
            'offered',
            'hired',
            'withdrawn'
        ),
        defaultValue: 'pending'
    },
    hrd_notes: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    applied_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    }
}, {
    tableName: 'applications',
    timestamps: true,
    createdAt: 'applied_at',
    updatedAt: 'updated_at',
    indexes: [
        {
            unique: true,
            fields: ['job_id', 'candidate_id']
        }
    ]
});

module.exports = Application;
