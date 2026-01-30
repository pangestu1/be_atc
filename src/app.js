/**
 * ATS Backend Application
 * Main Express application entry point
 */

require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');

const { sequelize, testConnection } = require('./config/database');
const routes = require('./routes');
const { errorHandler, notFoundHandler } = require('./middlewares');

// Create Express app
const app = express();

// =====================================================
// Middleware Configuration
// =====================================================

// Enable CORS
app.use(cors({
    origin: process.env.CORS_ORIGIN || '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

// Parse JSON bodies
app.use(express.json({ limit: '10mb' }));

// Parse URL-encoded bodies
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve static files (for uploaded documents - if needed)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// =====================================================
// API Routes
// =====================================================

// Mount API routes under /api prefix
app.use('/api', routes);

// Root endpoint
app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'Applicant Tracking System (ATS) API',
        version: '1.0.0',
        documentation: '/api/health'
    });
});

// =====================================================
// Error Handling
// =====================================================

// Handle 404 - Route not found
app.use(notFoundHandler);

// Global error handler
app.use(errorHandler);

// =====================================================
// Server Startup
// =====================================================

const PORT = process.env.PORT || 3000;

const startServer = async () => {
    try {
        // Test database connection
        const isConnected = await testConnection();

        if (!isConnected) {
            console.error('❌ Failed to connect to database. Please check your configuration.');
            console.log('📝 Make sure to:');
            console.log('   1. Create MySQL database: CREATE DATABASE ats_db;');
            console.log('   2. Import schema: source database/schema.sql;');
            console.log('   3. Update .env file with correct credentials');
            process.exit(1);
        }

        // Sync models (in development only)
        if (process.env.NODE_ENV === 'development') {
            // Use { alter: true } to update tables without dropping
            // Use { force: true } to drop and recreate (CAUTION: data loss)
            // await sequelize.sync({ alter: true });
            console.log('📋 Database models synced');
        }

        // Start server
        app.listen(PORT, () => {
            console.log('═══════════════════════════════════════════════════');
            console.log('   🚀 ATS Backend Server Started Successfully');
            console.log('═══════════════════════════════════════════════════');
            console.log(`   📍 Server:      http://localhost:${PORT}`);
            console.log(`   📍 API Base:    http://localhost:${PORT}/api`);
            console.log(`   📍 Health:      http://localhost:${PORT}/api/health`);
            console.log(`   📍 Environment: ${process.env.NODE_ENV || 'development'}`);
            console.log('═══════════════════════════════════════════════════');
        });
    } catch (error) {
        console.error('❌ Failed to start server:', error.message);
        process.exit(1);
    }
};

// Start the server
startServer();

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
    console.error('❌ Unhandled Rejection:', err.message);
    process.exit(1);
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
    console.error('❌ Uncaught Exception:', err.message);
    process.exit(1);
});

module.exports = app;
