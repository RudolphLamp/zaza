-- Municipal Integrated Service Portal (MISP)
-- Seed Data (Demo 1) - Integrated DB friendly
-- Notes:
-- - Removes place_holder_municipal_accounts inserts (table not in integrated schema)
-- - Uses pgcrypto crypt() + gen_salt('bf') to create bcrypt-compatible password_hash
-- - Safe to rerun via ON CONFLICT DO NOTHING / conflict guards

BEGIN;

-- Needed for bcrypt hashes via crypt()
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-------------------------------------------------------------------------------
-- 1) Permissions
-------------------------------------------------------------------------------
INSERT INTO permissions (permission_name, description)
VALUES
  ('view_profile', 'Ability to view own profile information'),
  ('edit_profile', 'Ability to update own profile information'),
  ('link_account', 'Ability to link a municipal account to a user profile'),
  ('report_fault', 'Ability to report a municipal fault (leak, outage, etc.)'),
  ('view_assigned_tasks', 'Ability to view assigned work orders/tasks'),
  ('update_task_status', 'Ability to update progress on a work order'),
  ('dispatch_artisan', 'Ability to create/assign/dispatch work orders to field staff'),
  ('manage_users', 'System-wide user and role management')
ON CONFLICT (permission_name) DO NOTHING;

-------------------------------------------------------------------------------
-- 2) Roles
-------------------------------------------------------------------------------
INSERT INTO roles (name, description)
VALUES
  ('Resident', 'Citizen portal user: manages profile, links accounts, reports faults'),
  ('Worker',   'FieldOps user: views assigned tasks and updates task status'),
  ('Artisan',  'Dispatcher user: dispatches/assigns tasks and manages workflow'),
  ('Admin',    'System administrator: manages users and roles')
ON CONFLICT (name) DO NOTHING;

-------------------------------------------------------------------------------
-- 3) Role-Permission Mapping
-------------------------------------------------------------------------------
-- Resident
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.role_id, p.permission_id
FROM roles r, permissions p
WHERE r.name = 'Resident'
  AND p.permission_name IN ('view_profile', 'edit_profile', 'link_account', 'report_fault')
ON CONFLICT DO NOTHING;

-- Worker
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.role_id, p.permission_id
FROM roles r, permissions p
WHERE r.name = 'Worker'
  AND p.permission_name IN ('view_profile', 'view_assigned_tasks', 'update_task_status')
ON CONFLICT DO NOTHING;

-- Artisan
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.role_id, p.permission_id
FROM roles r, permissions p
WHERE r.name = 'Artisan'
  AND p.permission_name IN ('view_profile', 'dispatch_artisan', 'report_fault')
ON CONFLICT DO NOTHING;

-- Admin
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.role_id, p.permission_id
FROM roles r, permissions p
WHERE r.name = 'Admin'
  AND p.permission_name IN ('manage_users', 'view_profile')
ON CONFLICT DO NOTHING;

-------------------------------------------------------------------------------
-- 4) Users (bcrypt-compatible password hashes)
-- Password for ALL users below: StrongP@ss1
-------------------------------------------------------------------------------
INSERT INTO users (
  south_african_id,
  password_hash,
  first_name,
  last_name,
  email,
  home_address,
  phone_number,
  status
)
VALUES
  (
    '9001015001081',
    crypt('StrongP@ss1', gen_salt('bf')),
    'Sarah',
    'Mbeki',
    'sarah.m@email.co.za',
    '123 Silver Lakes, Pretoria',
    '0821234567',
    'active'
  ),
  (
    '8505205123085',
    crypt('StrongP@ss1', gen_salt('bf')),
    'Thabo',
    'Dlamini',
    'thabo.d@pretoria.gov.za',
    '45 Burnett St, Hatfield',
    '0712345678',
    'active'
  ),
  (
    '7811125001089',
    crypt('StrongP@ss1', gen_salt('bf')),
    'John',
    'Smith',
    'jsmith@pretoria.gov.za',
    '12 Dispatch Ave, Arcadia',
    '0823456789',
    'active'
  ),
  (
    '9503155001084',
    crypt('StrongP@ss1', gen_salt('bf')),
    'Admin',
    'User',
    'admin@misp.co.za',
    '1 Municipal Plaza, Pretoria',
    '0121111111',
    'active'
  )
ON CONFLICT (south_african_id) DO NOTHING;

-------------------------------------------------------------------------------
-- 5) User-Role Assignment
-------------------------------------------------------------------------------
INSERT INTO user_roles (south_african_id, role_id)
SELECT '9001015001081', role_id FROM roles WHERE name = 'Resident'
ON CONFLICT DO NOTHING;

INSERT INTO user_roles (south_african_id, role_id)
SELECT '8505205123085', role_id FROM roles WHERE name = 'Worker'
ON CONFLICT DO NOTHING;

INSERT INTO user_roles (south_african_id, role_id)
SELECT '7811125001089', role_id FROM roles WHERE name = 'Artisan'
ON CONFLICT DO NOTHING;

INSERT INTO user_roles (south_african_id, role_id)
SELECT '9503155001084', role_id FROM roles WHERE name = 'Admin'
ON CONFLICT DO NOTHING;

-------------------------------------------------------------------------------
-- 6) Account Links (no placeholder municipal accounts needed)
-- These just store an integer municipal_account_id (owned by Accounts team)
-------------------------------------------------------------------------------
INSERT INTO account_links (south_african_id, municipal_account_id, is_active)
VALUES
  ('9001015001081', 1, TRUE),
  ('9001015001081', 2, TRUE)
ON CONFLICT DO NOTHING;

-------------------------------------------------------------------------------
-- 7) Audit Logs (optional demo trail)
-------------------------------------------------------------------------------
INSERT INTO audit_logs (south_african_id, action, details)
VALUES
  ('9001015001081', 'USER_SEEDED', '{"note":"Seeded demo resident"}'),
  ('8505205123085', 'USER_SEEDED', '{"note":"Seeded demo worker"}'),
  ('7811125001089', 'USER_SEEDED', '{"note":"Seeded demo artisan"}'),
  ('9503155001084', 'USER_SEEDED', '{"note":"Seeded demo admin"}')
ON CONFLICT DO NOTHING;

COMMIT;