# Relationship Documentation — User Identity System

---

## 1. User ↔ Roles
**Relationship: Many-to-Many**

**Logic:** A User can have multiple roles (e.g., a "Worker" who is also a "Resident"). A single Role (e.g., "Admin") is assigned to many different Users.

**Implementation:** In the database, this uses a **junction table** to link User IDs to Role IDs.

---

## 2. Roles ↔ Permissions
**Relationship: Many-to-Many**

**Logic:** This is the heart of our access control. A Role (like `Artisan`) is basically just a container for multiple Permissions (like `view_jobs` and `upload_photo`).

**Inheritance:** This setup allows an Admin role to "inherit" Resident permissions by simply linking the Admin Role ID to the Resident Permission IDs in this bridge table.

---

## 3. User ↔ Session
**Relationship: One-to-Many**

**Logic:** One User can be logged in on multiple devices at the same time (e.g., their mobile phone and their work laptop).

**Constraint:** Each session is unique to a device, but they all point back to one single User ID.

---

## 4. User ↔ AccountLinks
**Relationship: One-to-Many**

**Logic:** A single person (User) might own a house, a business, and a rental property. This relationship allows one Profile to "hold" multiple Property Account IDs.

**Ownership:** Every link in this table must point to a valid User ID in our system.

---

## 5. AccountLinks ↔ Municipal Accounts
**Relationship: Many-to-One**

**Logic:** Multiple people might be linked to the same property (e.g., a husband and wife both tracking the bill for one house).

**Boundary:** The "Municipal Account" side is a placeholder for the Accounts Team. We only store the ID to make the connection.

---

## 6. User ↔ Audit_Logs
**Relationship: One-to-Many**

**Logic:** For every 1 User, there can be thousands of log entries over time.

**Accountability:** This link ensures that every action (like changing a phone number) is pinned to the specific person who did it.

---

## 7. User ↔ AuthOTPs
**Relationship: One-to-Many**

**Logic:** A user will request a new OTP every time they log in from a new device or reset their password.

**Security:** We keep a history of these requests to prevent "spamming" of our SMS/Email gateway.
