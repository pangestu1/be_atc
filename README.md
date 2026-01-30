# ATS Backend - Applicant Tracking System

A production-ready backend REST API for HRD recruitment system with automatic candidate screening.

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MySQL
- **ORM**: Sequelize
- **Authentication**: JWT + bcrypt
- **File Upload**: Multer
- **Document Parsing**: pdf-parse, mammoth

## Features

- ✅ User authentication with JWT (Admin, HRD, Candidate roles)
- ✅ Role-based access control (RBAC)
- ✅ Job vacancy management
- ✅ Candidate application with document upload
- ✅ **Automatic screening** with keyword-based matching
- ✅ Score calculation (Skills, Experience, Education)
- ✅ Screening status assignment (Passed/Considered/Rejected)

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Setup Database

1. Create MySQL database:
```sql
CREATE DATABASE ats_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE ats_db;
```

2. Import schema:
```bash
mysql -u root -p ats_db < database/schema.sql
```

3. Configure `.env` file:
```env
DB_HOST=localhost
DB_PORT=3306
DB_NAME=ats_db
DB_USER=root
DB_PASSWORD=your_password
JWT_SECRET=your_secret_key
```

### 3. Seed Initial Data

```bash
npm run seed
```

This creates test users:
- **Admin**: admin@ats.com / admin123
- **HRD**: hrd@ats.com / hrd123
- **Candidate**: candidate@ats.com / candidate123

### 4. Run Server

```bash
# Development
npm run dev

# Production
npm start
```

Server runs at: `http://localhost:3000`

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new candidate |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/profile` | Get profile |

### Jobs (HRD)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/jobs` | Create job |
| GET | `/api/jobs` | List jobs |
| GET | `/api/jobs/:id` | Get job |
| PUT | `/api/jobs/:id` | Update job |
| GET | `/api/jobs/:id/applicants` | Get applicants |

### Jobs (Candidate)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/jobs/active` | List active jobs |

### Applications (Candidate)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/applications` | Apply to job |
| POST | `/api/applications/:id/upload` | Upload documents |
| GET | `/api/applications/my` | My applications |

### Screening (HRD)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/screening/:id` | Get screening result |
| PUT | `/api/screening/:id/status` | Update status |

## Screening Algorithm

The system uses **rule-based keyword matching**:

1. **Skill Score (40%)**: Matches required skills against CV text
2. **Experience Score (30%)**: Detects years of experience using regex patterns
3. **Education Score (30%)**: Detects education level keywords

**Status Assignment**:
- Score ≥ 70: **Passed**
- Score ≥ 50: **Considered**
- Score < 50: **Rejected**

## Project Structure

```
src/
├── config/          # Database configuration
├── controllers/     # HTTP request handlers
├── middlewares/     # Auth, RBAC, error handling
├── models/          # Sequelize models
├── routes/          # API routes
├── services/        # Business logic
├── utils/           # Helpers and validators
├── uploads/         # File storage
└── app.js           # Entry point
```

## License

ISC