/**
 * JobCriteria Model
 * Stores screening criteria for each job
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const JobCriteria = sequelize.define('JobCriteria', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    job_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        unique: true,
        references: {
            model: 'jobs',
            key: 'id'
        }
    },
    required_skills: {
        type: DataTypes.TEXT,
        allowNull: true,
        get() {
            const value = this.getDataValue('required_skills');
            return value ? JSON.parse(value) : [];
        },
        set(value) {
            this.setDataValue('required_skills', JSON.stringify(value));
        }
    },
    min_experience_years: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    },
    min_education: {
        type: DataTypes.ENUM('high_school', 'diploma', 'bachelor', 'master', 'doctorate'),
        defaultValue: 'high_school'
    },
    required_documents: {
        type: DataTypes.TEXT,
        allowNull: true,
        get() {
            const value = this.getDataValue('required_documents');
            return value ? JSON.parse(value) : [];
        },
        set(value) {
            this.setDataValue('required_documents', JSON.stringify(value));
        }
    },
    weight_skills: {
        type: DataTypes.INTEGER,
        defaultValue: 40,
        validate: {
            min: 0,
            max: 100
        }
    },
    weight_experience: {
        type: DataTypes.INTEGER,
        defaultValue: 30,
        validate: {
            min: 0,
            max: 100
        }
    },
    weight_education: {
        type: DataTypes.INTEGER,
        defaultValue: 30,
        validate: {
            min: 0,
            max: 100
        }
    },
    additional_requirements: {
        type: DataTypes.TEXT,
        allowNull: true
    }
}, {
    tableName: 'job_criteria',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
});

module.exports = JobCriteria;
