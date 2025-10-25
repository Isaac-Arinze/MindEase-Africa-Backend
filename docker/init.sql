-- Initial database setup for MindEase Africa
-- This file runs when the PostgreSQL container starts for the first time

-- Create database if it doesn't exist
-- (This is handled by docker-compose environment variables)

-- Create custom types and functions if needed
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create indexes for better performance (optional)
-- These can be added based on query patterns

-- Sample data for development (optional)
-- Uncomment the following lines if you want sample data

/*
-- Create a sample admin user (password: Admin123!)
INSERT INTO users (id, email, password, role, "isVerified", "isActive", "createdAt", "updatedAt")
VALUES (
    uuid_generate_v4(),
    'admin@mindease.africa',
    '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj', -- Admin123!
    'admin',
    true,
    true,
    NOW(),
    NOW()
) ON CONFLICT (email) DO NOTHING;

-- Create user profile for admin
INSERT INTO profiles (id, "firstName", "lastName", country, "userId", "createdAt", "updatedAt")
SELECT
    uuid_generate_v4(),
    'System',
    'Administrator',
    'Nigeria',
    u.id,
    NOW(),
    NOW()
FROM users u
WHERE u.email = 'admin@mindease.africa'
AND NOT EXISTS (
    SELECT 1 FROM profiles p WHERE p."userId" = u.id
);
*/

-- Log completion
DO $$
BEGIN
    RAISE NOTICE 'MindEase Africa database initialization completed successfully!';
END $$;
