/**
 * Models Index
 * Loads all Sequelize models and defines associations
 */

const { sequelize } = require('../config/database');

// Import all models
const Role = require('./Role');
const User = require('./User');
const Job = require('./Job');
const JobCriteria = require('./JobCriteria');
const Candidate = require('./Candidate');
const Application = require('./Application');
const ApplicationFile = require('./ApplicationFile');
const ScreeningResult = require('./ScreeningResult');

// =====================================================
// Define Associations
// =====================================================

// Role - User (One-to-Many)
Role.hasMany(User, { foreignKey: 'role_id', as: 'users' });
User.belongsTo(Role, { foreignKey: 'role_id', as: 'role' });

// User - Job (One-to-Many: HRD creates jobs)
User.hasMany(Job, { foreignKey: 'hrd_id', as: 'jobs' });
Job.belongsTo(User, { foreignKey: 'hrd_id', as: 'hrd' });

// Job - JobCriteria (One-to-One)
Job.hasOne(JobCriteria, { foreignKey: 'job_id', as: 'criteria' });
JobCriteria.belongsTo(Job, { foreignKey: 'job_id', as: 'job' });

// User - Candidate (One-to-One)
User.hasOne(Candidate, { foreignKey: 'user_id', as: 'candidate' });
Candidate.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// Job - Application (One-to-Many)
Job.hasMany(Application, { foreignKey: 'job_id', as: 'applications' });
Application.belongsTo(Job, { foreignKey: 'job_id', as: 'job' });

// Candidate - Application (One-to-Many)
Candidate.hasMany(Application, { foreignKey: 'candidate_id', as: 'applications' });
Application.belongsTo(Candidate, { foreignKey: 'candidate_id', as: 'candidate' });

// Application - ApplicationFile (One-to-Many)
Application.hasMany(ApplicationFile, { foreignKey: 'application_id', as: 'files' });
ApplicationFile.belongsTo(Application, { foreignKey: 'application_id', as: 'application' });

// Application - ScreeningResult (One-to-One)
Application.hasOne(ScreeningResult, { foreignKey: 'application_id', as: 'screeningResult' });
ScreeningResult.belongsTo(Application, { foreignKey: 'application_id', as: 'application' });

// =====================================================
// Export all models
// =====================================================
module.exports = {
    sequelize,
    Role,
    User,
    Job,
    JobCriteria,
    Candidate,
    Application,
    ApplicationFile,
    ScreeningResult
};
