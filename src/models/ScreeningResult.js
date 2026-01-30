/**
 * ScreeningResult Model
 * Stores automatic screening results and scores
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const ScreeningResult = sequelize.define('ScreeningResult', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    application_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        unique: true,
        references: {
            model: 'applications',
            key: 'id'
        }
    },
    skill_score: {
        type: DataTypes.DECIMAL(5, 2),
        defaultValue: 0
    },
    experience_score: {
        type: DataTypes.DECIMAL(5, 2),
        defaultValue: 0
    },
    education_score: {
        type: DataTypes.DECIMAL(5, 2),
        defaultValue: 0
    },
    total_score: {
        type: DataTypes.DECIMAL(5, 2),
        defaultValue: 0
    },
    matched_skills: {
        type: DataTypes.TEXT,
        allowNull: true,
        get() {
            const value = this.getDataValue('matched_skills');
            return value ? JSON.parse(value) : [];
        },
        set(value) {
            this.setDataValue('matched_skills', JSON.stringify(value));
        }
    },
    detected_experience_years: {
        type: DataTypes.DECIMAL(3, 1),
        allowNull: true
    },
    detected_education: {
        type: DataTypes.STRING(50),
        allowNull: true
    },
    screening_status: {
        type: DataTypes.ENUM('passed', 'considered', 'rejected'),
        allowNull: true
    },
    notes: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    screened_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    }
}, {
    tableName: 'screening_results',
    timestamps: true,
    createdAt: 'screened_at',
    updatedAt: 'updated_at'
});

module.exports = ScreeningResult;
