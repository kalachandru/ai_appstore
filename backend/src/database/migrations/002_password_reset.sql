-- Migration 002: Add password reset columns to users table
-- Run: psql postgresql://postgres:postgres@localhost:5432/ai_platform < src/database/migrations/002_password_reset.sql

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS reset_token_hash VARCHAR(255),
  ADD COLUMN IF NOT EXISTS reset_token_expires_at TIMESTAMPTZ;
