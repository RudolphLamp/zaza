# MPB / MISP User Use Cases (Demo 1)

This document describes the core Use Cases for the  User **Municipal Integrated Service Portal (MISP)** mini-project.  
Scope focuses on **Demo 1**: identity/authentication + role-based navigation integration points.

---

## 1. Actors

- **Resident (Citizen)**  
  Uses the portal to manage profile, link municipal accounts, and report faults.

- **Worker (FieldOps)**  
  Views assigned tasks and updates task/work order status.

- **Artisan (Dispatcher)**  
  Dispatches/assigns work orders to field staff and manages basic workflow.

- **Admin**  
  Manages users and roles (Demo 1 limited; full “see everything” targeted for Demo 2).

- **External Services (Email/OTP Provider)**  
  Sends OTP emails for verification (Postmark).

---

## 2. Assumptions and Notes (Demo 1)

- Users authenticate via **email + password**, with **OTP verification** during registration (and optionally for login if required).
- Backend returns user info + **role(s)**; frontend uses this to route to the correct dashboard.
- RBAC is implemented via `roles`, `permissions`, and mapping tables.  

---

## 3. Use Case List

| ID | Use Case | Primary Actor |
|---|---|---|
| UC-01 | Register Account | Resident / Worker / Artisan / Admin |
| UC-02 | Verify OTP | Any User |
| UC-03 | Log In | Any User |
| UC-04 | Log Out | Any User |
| UC-05 | View Profile | Resident / Worker / Artisan / Admin |
| UC-06 | Edit Profile | Resident |
| UC-07 | Link Municipal Account | Resident |
| UC-08 | Manage Users and Roles | Admin |

---

# 4. Use Case Specifications

## UC-01 - Register Account

**Primary Actor:** Any User (typically Resident)  
**Goal:** Create a new user account with secure password storage and OTP verification.  
**Preconditions:** User is not already registered (unique SA ID + email).  
**Postconditions (Success):**
- User record created (`users`)
- Default role assigned (Demo 1 default: Resident unless manually assigned)
- OTP created (`auth_otps`)
- Audit event logged (`audit_logs`)
- OTP delivery attempted via email provider

---

## UC-02 - Verify OTP

**Primary Actor:** Any User  
**Goal:** Activate the account by verifying the OTP.  
**Preconditions:** User exists and has a valid unused OTP.  
**Postconditions (Success):**
- OTP marked used
- User status becomes `active`
- Audit logged

---

## UC-03 - Log In

**Primary Actor:** Any User  
**Goal:** Authenticate and receive tokens + role(s) for frontend routing.  
**Preconditions:** User exists.  
**Postconditions (Success):**
- Access token issued (JWT)
- Refresh token issued and stored
- Role list returned
- Audit logged

---

## UC-04 - Log Out

**Primary Actor:** Any User  
**Goal:** Invalidate refresh token and end the session.  
**Preconditions:** User is logged in (has refresh token).  
**Postconditions (Success):**
- Refresh token removed from DB
- Audit logged

---

## UC-05 - View Profile

**Primary Actor:** Any User  
**Goal:** View personal details and linked accounts (where applicable).  
**Preconditions:** User is authenticated (Demo 1 may not enforce middleware yet).  
**Postconditions:** Profile data displayed.

---

## UC-06 - Edit Profile

**Primary Actor:** Resident  
**Goal:** Update profile details like address/phone.  
**Preconditions:** Resident is authenticated.  
**Postconditions:** Profile updated; audit may be logged.

---

## UC-07 - Link Municipal Account

**Primary Actor:** Resident  
**Goal:** Link one or more municipal accounts to user profile.  
**Preconditions:** Resident is authenticated; municipal account exists (or placeholder exists for Demo 1).  
**Postconditions:** Link record created in `account_links`; audit logged.

---

## UC-08 - Manage Users and Roles

**Primary Actor:** Admin  
**Goal:** Assign/modify user roles for system administration.  
**Preconditions:** Admin authenticated.  
**Postconditions:** Role mappings updated in `user_roles`; audit logged.

