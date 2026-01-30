/**
 * Database Seed Script
 * Creates initial users for testing
 * Run with: npm run seed
 */

require('dotenv').config();
const bcrypt = require('bcryptjs');
const { sequelize } = require('../config/database');
const { Role, User, Candidate } = require('../models');

const seedData = async () => {
    console.log('🌱 Starting database seeding...\n');

    try {
        // Check connection
        await sequelize.authenticate();
        console.log('✅ Database connected\n');

        // Check if roles exist
        let roles = await Role.findAll();
        if (roles.length === 0) {
            console.log('📋 Creating roles...');
            await Role.bulkCreate([
                { name: 'admin', description: 'System administrator with full access' },
                { name: 'hrd', description: 'HR Department staff who manages job vacancies' },
                { name: 'candidate', description: 'Job seeker who applies for positions' }
            ]);
            roles = await Role.findAll();
            console.log('✅ Roles created\n');
        } else {
            console.log('ℹ️  Roles already exist\n');
        }

        // Create admin user
        const adminRole = roles.find(r => r.name === 'admin');
        const hrdRole = roles.find(r => r.name === 'hrd');
        const candidateRole = roles.find(r => r.name === 'candidate');

        // Check if admin exists
        let adminUser = await User.findOne({ where: { email: 'admin@ats.com' } });
        if (!adminUser) {
            console.log('👤 Creating admin user...');
            adminUser = await User.create({
                email: 'admin@ats.com',
                password: 'admin123',
                full_name: 'System Administrator',
                role_id: adminRole.id
            });
            console.log('✅ Admin user created');
            console.log('   Email: admin@ats.com');
            console.log('   Password: admin123\n');
        } else {
            console.log('ℹ️  Admin user already exists\n');
        }

        // Check if HRD exists
        let hrdUser = await User.findOne({ where: { email: 'hrd@ats.com' } });
        if (!hrdUser) {
            console.log('👤 Creating HRD user...');
            hrdUser = await User.create({
                email: 'hrd@ats.com',
                password: 'hrd123',
                full_name: 'HRD Manager',
                role_id: hrdRole.id
            });
            console.log('✅ HRD user created');
            console.log('   Email: hrd@ats.com');
            console.log('   Password: hrd123\n');
        } else {
            console.log('ℹ️  HRD user already exists\n');
        }

        // Check if candidate exists
        let candidateUser = await User.findOne({ where: { email: 'candidate@ats.com' } });
        if (!candidateUser) {
            console.log('👤 Creating candidate user...');
            candidateUser = await User.create({
                email: 'candidate@ats.com',
                password: 'candidate123',
                full_name: 'John Doe',
                role_id: candidateRole.id
            });

            // Create candidate profile
            await Candidate.create({
                user_id: candidateUser.id,
                phone: '081234567890',
                city: 'Jakarta'
            });

            console.log('✅ Candidate user created');
            console.log('   Email: candidate@ats.com');
            console.log('   Password: candidate123\n');
        } else {
            console.log('ℹ️  Candidate user already exists\n');
        }

        console.log('═══════════════════════════════════════════════════');
        console.log('   ✅ Database seeding completed successfully!');
        console.log('═══════════════════════════════════════════════════');
        console.log('\n📝 Test Credentials:');
        console.log('   Admin:     admin@ats.com / admin123');
        console.log('   HRD:       hrd@ats.com / hrd123');
        console.log('   Candidate: candidate@ats.com / candidate123');
        console.log('═══════════════════════════════════════════════════\n');

    } catch (error) {
        console.error('❌ Seeding failed:', error.message);
        console.error(error);
    } finally {
        await sequelize.close();
        process.exit(0);
    }
};

seedData();
