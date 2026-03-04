-- Municipal Integrated Service Portal (MISP)
-- Domain: User Team (Identity & Access Management)
-- Strictly mapped to latest ERD screenshot

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-------------------------------------------------------------------------------
-- 1. CORE ENTITIES
-------------------------------------------------------------------------------

-- User Entity
CREATE TABLE users (
    south_african_id VARCHAR(13) PRIMARY KEY,
    password_hash TEXT NOT NULL,
    first_name VARCHAR(255) NOT NULL,
    last_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    home_address TEXT,
    phone_number VARCHAR(20),
    refresh_token TEXT,
    status VARCHAR(50) DEFAULT 'active',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Roles Entity
CREATE TABLE roles (
    role_id SERIAL PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Permissions Entity
CREATE TABLE permissions (
    permission_id SERIAL PRIMARY KEY,
    permission_name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Place Holder Municipal Accounts Entity
CREATE TABLE place_holder_municipal_accounts (
    municipal_account_id SERIAL PRIMARY KEY,
    home_address TEXT
);

-------------------------------------------------------------------------------
-- 2. RELATIONSHIPS & ASSOCIATIVE ENTITIES
-------------------------------------------------------------------------------

-- Relationship: User <Has> Roles (M:N)
CREATE TABLE user_roles (
    south_african_id VARCHAR(13) REFERENCES users(south_african_id) ON DELETE CASCADE,
    role_id INTEGER REFERENCES roles(role_id) ON DELETE CASCADE,
    PRIMARY KEY (south_african_id, role_id)
);

-- Relationship: Roles <Contains> Permissions (M:N)
CREATE TABLE role_permissions (
    role_id INTEGER REFERENCES roles(role_id) ON DELETE CASCADE,
    permission_id INTEGER REFERENCES permissions(permission_id) ON DELETE CASCADE,
    PRIMARY KEY (role_id, permission_id)
);

-- Associative Entity: AccountLinks (M:N between User and Place Holder)
CREATE TABLE account_links (
    id SERIAL PRIMARY KEY,
    south_african_id VARCHAR(13) REFERENCES users(south_african_id) ON DELETE CASCADE,
    municipal_account_id INTEGER REFERENCES place_holder_municipal_accounts(municipal_account_id) ON DELETE CASCADE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Relationship: User <Requests> AuthOTPs (1:M)
CREATE TABLE auth_otps (
    auth_id SERIAL PRIMARY KEY,
    south_african_id VARCHAR(13) REFERENCES users(south_african_id) ON DELETE CASCADE,
    otp_hash TEXT NOT NULL,
    purpose VARCHAR(50) NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    is_used BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Relationship: User <Has> Audit_logs (1:M)
CREATE TABLE audit_logs (
    audit_id SERIAL PRIMARY KEY,
    south_african_id VARCHAR(13) REFERENCES users(south_african_id) ON DELETE SET NULL,
    action VARCHAR(100) NOT NULL,
    details JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-------------------------------------------------------------------------------
-- 3. AUTOMATION (Triggers)
-------------------------------------------------------------------------------

-- Auto-update updated_at for users
CREATE OR REPLACE FUNCTION update_users_modtime()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_users_modtime
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE PROCEDURE update_users_modtime();

-- Logic to invalidate old OTPs when a new one is requested for the same purpose
CREATE OR REPLACE FUNCTION expire_previous_otps()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE auth_otps 
    SET is_used = TRUE 
    WHERE south_african_id = NEW.south_african_id 
      AND purpose = NEW.purpose 
      AND is_used = FALSE;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_expire_old_otps
    BEFORE INSERT ON auth_otps
    FOR EACH ROW
    EXECUTE PROCEDURE expire_previous_otps();

-- ========================================
-- BETTER AUTH TABLES (DO NOT MODIFY DOMAIN)
-- ========================================

CREATE TABLE auth_users (
    id TEXT PRIMARY KEY,
    name TEXT,
    email TEXT UNIQUE,
    email_verified TIMESTAMPTZ,
    image TEXT,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE auth_accounts (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES auth_users(id) ON DELETE CASCADE,
    provider TEXT NOT NULL,
    provider_account_id TEXT NOT NULL,
    refresh_token TEXT,
    access_token TEXT,
    expires_at INTEGER,
    token_type TEXT,
    scope TEXT,
    id_token TEXT,
    session_state TEXT,
    password TEXT,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE auth_sessions (
    id TEXT PRIMARY KEY,
    session_token TEXT UNIQUE NOT NULL,
    user_id TEXT NOT NULL REFERENCES auth_users(id) ON DELETE CASCADE,
    expires TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE auth_verification_tokens (
    identifier TEXT NOT NULL,
    token TEXT NOT NULL,
    expires TIMESTAMPTZ NOT NULL,
    PRIMARY KEY (identifier, token)
);
