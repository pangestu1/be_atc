-- =====================================================
-- Applicant Tracking System (ATS) Database Schema
-- MySQL Database
-- =====================================================

-- Create database (run this manually if needed)
-- CREATE DATABASE IF NOT EXISTS ats_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
-- USE ats_db;

-- =====================================================
-- Table: roles
-- Stores user role types for RBAC
-- =====================================================
CREATE TABLE IF NOT EXISTS roles (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name ENUM('admin', 'hrd', 'candidate') NOT NULL UNIQUE,
    description VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- Table: users
-- Stores all user accounts (Admin, HRD, Candidate)
-- =====================================================
CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role_id INT NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- Table: jobs
-- Stores job vacancies created by HRD
-- =====================================================
CREATE TABLE IF NOT EXISTS jobs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    hrd_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    department VARCHAR(100),
    location VARCHAR(100),
    employment_type ENUM('full_time', 'part_time', 'contract', 'internship') DEFAULT 'full_time',
    salary_min DECIMAL(15, 2),
    salary_max DECIMAL(15, 2),
    status ENUM('draft', 'active', 'closed') DEFAULT 'draft',
    application_deadline DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (hrd_id) REFERENCES users(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- Table: job_criteria
-- Stores screening criteria for each job
-- =====================================================
CREATE TABLE IF NOT EXISTS job_criteria (
    id INT PRIMARY KEY AUTO_INCREMENT,
    job_id INT NOT NULL UNIQUE,
    required_skills TEXT,                -- JSON array: ["JavaScript", "Node.js"]
    min_experience_years INT DEFAULT 0,
    min_education ENUM('high_school', 'diploma', 'bachelor', 'master', 'doctorate') DEFAULT 'high_school',
    required_documents TEXT,             -- JSON array: ["cv", "certificate", "portfolio"]
    weight_skills INT DEFAULT 40,        -- Scoring weight percentage
    weight_experience INT DEFAULT 30,
    weight_education INT DEFAULT 30,
    additional_requirements TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- Table: candidates
-- Stores candidate profile information
-- =====================================================
CREATE TABLE IF NOT EXISTS candidates (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL UNIQUE,
    phone VARCHAR(20),
    address TEXT,
    city VARCHAR(100),
    date_of_birth DATE,
    gender ENUM('male', 'female', 'other'),
    linkedin_url VARCHAR(255),
    portfolio_url VARCHAR(255),
    summary TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- Table: applications
-- Stores job applications from candidates
-- =====================================================
CREATE TABLE IF NOT EXISTS applications (
    id INT PRIMARY KEY AUTO_INCREMENT,
    job_id INT NOT NULL,
    candidate_id INT NOT NULL,
    cover_letter TEXT,
    expected_salary DECIMAL(15, 2),
    available_start_date DATE,
    status ENUM('pending', 'screening', 'passed', 'considered', 'rejected', 'interview', 'offered', 'hired', 'withdrawn') DEFAULT 'pending',
    hrd_notes TEXT,
    applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY unique_application (job_id, candidate_id),
    FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
    FOREIGN KEY (candidate_id) REFERENCES candidates(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- Table: application_files
-- Stores uploaded documents for applications
-- =====================================================
CREATE TABLE IF NOT EXISTS application_files (
    id INT PRIMARY KEY AUTO_INCREMENT,
    application_id INT NOT NULL,
    file_type VARCHAR(50),               -- 'cv', 'certificate', 'portfolio', 'other'
    file_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    mime_type VARCHAR(100),
    file_size INT,
    extracted_text LONGTEXT,             -- Text extracted from document for screening
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (application_id) REFERENCES applications(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- Table: screening_results
-- Stores automatic screening results and scores
-- =====================================================
CREATE TABLE IF NOT EXISTS screening_results (
    id INT PRIMARY KEY AUTO_INCREMENT,
    application_id INT NOT NULL UNIQUE,
    skill_score DECIMAL(5, 2) DEFAULT 0,
    experience_score DECIMAL(5, 2) DEFAULT 0,
    education_score DECIMAL(5, 2) DEFAULT 0,
    total_score DECIMAL(5, 2) DEFAULT 0,
    matched_skills TEXT,                 -- JSON array of matched skills
    detected_experience_years DECIMAL(3, 1),
    detected_education VARCHAR(50),
    screening_status ENUM('passed', 'considered', 'rejected'),
    notes TEXT,
    screened_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (application_id) REFERENCES applications(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- Indexes for better query performance
-- =====================================================
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role_id);
CREATE INDEX idx_jobs_status ON jobs(status);
CREATE INDEX idx_jobs_hrd ON jobs(hrd_id);
CREATE INDEX idx_applications_status ON applications(status);
CREATE INDEX idx_applications_job ON applications(job_id);
CREATE INDEX idx_applications_candidate ON applications(candidate_id);
CREATE INDEX idx_screening_status ON screening_results(screening_status);
CREATE INDEX idx_screening_score ON screening_results(total_score DESC);

-- =====================================================
-- Seed initial data
-- =====================================================
INSERT INTO roles (name, description) VALUES 
    ('admin', 'System administrator with full access'),
    ('hrd', 'HR Department staff who manages job vacancies and applicants'),
    ('candidate', 'Job seeker who applies for positions');
