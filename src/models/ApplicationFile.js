/**
 * ApplicationFile Model
 * Stores uploaded documents for applications
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const ApplicationFile = sequelize.define('ApplicationFile', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    application_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'applications',
            key: 'id'
        }
    },
    file_type: {
        type: DataTypes.STRING(50),
        allowNull: true,
        comment: 'cv, certificate, portfolio, other'
    },
    file_name: {
        type: DataTypes.STRING(255),
        allowNull: false
    },
    file_path: {
        type: DataTypes.STRING(500),
        allowNull: false
    },
    mime_type: {
        type: DataTypes.STRING(100),
        allowNull: true
    },
    file_size: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    extracted_text: {
        type: DataTypes.TEXT('long'),
        allowNull: true,
        comment: 'Text extracted from document for screening'
    },
    uploaded_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    }
}, {
    tableName: 'application_files',
    timestamps: false
});

module.exports = ApplicationFile;
