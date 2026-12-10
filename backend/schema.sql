-- HireMind AI database schema
-- Run this once against your PostgreSQL database:
--   psql -U postgres -d hiremind -f schema.sql

CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS jobs (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    skills TEXT NOT NULL,
    description TEXT
);

CREATE TABLE IF NOT EXISTS candidates (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    resume_filename VARCHAR(255),
    resume_text TEXT
);

-- Sample user for testing (email: admin@hiremind.com / password: admin123)
INSERT INTO users (email, password)
VALUES ('admin@hiremind.com', 'admin123')
ON CONFLICT (email) DO NOTHING;
