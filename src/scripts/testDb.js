/**
 * Database Connection Test Script
 * Run with: npm run test:db
 */

require('dotenv').config();
const { testConnection, sequelize } = require('../config/database');

const testDatabase = async () => {
    console.log('🔍 Testing database connection...\n');

    try {
        const isConnected = await testConnection();

        if (isConnected) {
            // Test query
            const [results] = await sequelize.query('SELECT 1 + 1 AS result');
            console.log('✅ Query test passed:', results[0]);

            // Check tables
            const [tables] = await sequelize.query('SHOW TABLES');
            console.log('\n📋 Database tables:');
            tables.forEach(table => {
                const tableName = Object.values(table)[0];
                console.log(`   - ${tableName}`);
            });

            console.log('\n✅ Database connection test completed successfully!');
        }
    } catch (error) {
        console.error('❌ Database test failed:', error.message);
    } finally {
        await sequelize.close();
        process.exit(0);
    }
};

testDatabase();
