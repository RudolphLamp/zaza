-- Municipal Integrated Service Portal (MISP)
-- Seed Data for User Team Domain

-- 1. Permissions
INSERT INTO permissions (permission_name, description) VALUES 
('view_profile', 'Ability to view own profile information'),
('edit_profile', 'Ability to update own profile information'),
('link_account', 'Ability to link a municipal account to a user profile'),
('report_fault', 'Ability to report a municipal fault (leak, outage, etc.)'),
('view_assigned_tasks', 'Ability to view assigned work orders/tasks'),
('update_task_status', 'Ability to update progress on a work order'),
('dispatch_artisan', 'Ability to create/assign/dispatch work orders to field staff'),
('manage_users', 'System-wide user and role management');

-- 2. Roles (Aligned with team decisions)
-- Resident = Citizen portal
-- Worker = FieldOps (field worker)
-- Artisan = Dispatcher (dispatch role per team lead agreement)
-- Admin = Admin-only for Demo 1 (inheritance expanded in Demo 2)
INSERT INTO roles (name, description) VALUES 
('Resident', 'Citizen portal user: manages profile, links accounts, reports faults'),
('Worker', 'FieldOps user: views assigned tasks and updates task status'),
('Artisan', 'Dispatcher user: dispatches/assigns tasks and manages workflow'),
('Admin', 'System administrator: manages users and roles');

-- 3. Role-Permission Mapping (RBAC Glue)

-- Resident: Basic portal access
INSERT INTO role_permissions (role_id, permission_id) 
SELECT r.role_id, p.permission_id FROM roles r, permissions p 
WHERE r.name = 'Resident' 
  AND p.permission_name IN ('view_profile', 'edit_profile', 'link_account', 'report_fault');

-- Worker (FieldOps): Field access
INSERT INTO role_permissions (role_id, permission_id) 
SELECT r.role_id, p.permission_id FROM roles r, permissions p 
WHERE r.name = 'Worker' 
  AND p.permission_name IN ('view_profile', 'view_assigned_tasks', 'update_task_status');

-- Artisan (Dispatcher): Dispatch / assignment access
INSERT INTO role_permissions (role_id, permission_id) 
SELECT r.role_id, p.permission_id FROM roles r, permissions p 
WHERE r.name = 'Artisan' 
  AND p.permission_name IN ('view_profile', 'dispatch_artisan', 'report_fault');

-- Admin: For Demo 1 keep it admin-focused
-- (Demo 2: expand by granting all permissions to enable inheritance)
INSERT INTO role_permissions (role_id, permission_id) 
SELECT r.role_id, p.permission_id FROM roles r, permissions p 
WHERE r.name = 'Admin'
  AND p.permission_name IN ('manage_users', 'view_profile');

-- 4. Users (South African context)
-- IDs are 13 digits: YYMMDD S SSS C A Z
INSERT INTO users (south_african_id, password_hash, first_name, last_name, email, home_address, phone_number, status) VALUES 
('9001015001081', 'hash_sarah_123', 'Sarah', 'Mbeki', 'sarah.m@email.co.za', '123 Silver Lakes, Pretoria', '0123456789', 'active'),
('8505205123085', 'hash_thabo_456', 'Thabo', 'Dlamini', 'thabo.d@pretoria.gov.za', '45 Burnett St, Hatfield', '0712345678', 'active'),
('7811125001089', 'hash_john_789', 'John', 'Smith', 'jsmith@pretoria.gov.za', '12 Dispatch Ave, Arcadia', '0823456789', 'active'),
('9503155001084', 'hash_admin_000', 'Admin', 'User', 'admin@misp.co.za', '1 Municipal Plaza, Pretoria', '0121111111', 'active');

-- 5. User-Role Assignment
INSERT INTO user_roles (south_african_id, role_id) VALUES 
('9001015001081', (SELECT role_id FROM roles WHERE name = 'Resident')),
('8505205123085', (SELECT role_id FROM roles WHERE name = 'Worker')),
('7811125001089', (SELECT role_id FROM roles WHERE name = 'Artisan')),
('9503155001084', (SELECT role_id FROM roles WHERE name = 'Admin'));

-- 6. Placeholder Municipal Accounts
INSERT INTO place_holder_municipal_accounts (home_address) VALUES 
('123 Silver Lakes, Pretoria'),
('124 Silver Lakes, Pretoria'),
('45 Burnett St, Hatfield');

-- 7. Account Links
INSERT INTO account_links (south_african_id, municipal_account_id, is_active) VALUES 
('9001015001081', 1, true), -- Sarah links her home
('9001015001081', 2, true); -- Sarah links her rental property

-- 8. Auth OTPs (Sample history)
INSERT INTO auth_otps (south_african_id, otp_hash, purpose, expires_at, is_used) VALUES 
('9001015001081', 'otp_hash_1', 'login', NOW() - INTERVAL '1 hour', true),
('9001015001081', 'otp_hash_2', 'account_link_verify', NOW() + INTERVAL '10 minutes', false);

-- 9. Audit Logs
INSERT INTO audit_logs (south_african_id, action, details) VALUES 
('9001015001081', 'USER_LOGIN', '{"ip": "192.168.1.1", "device": "Android"}'),
('9503155001084', 'ROLE_ASSIGNMENT', '{"target_user": "8505205123085", "role": "Worker"}'),
('9001015001081', 'ACCOUNT_LINKED', '{"municipal_account_id": 1}');