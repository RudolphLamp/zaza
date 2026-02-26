# Entity and Attribute Documentation — User Identity System

---

## 1. User

**Purpose:** Acts as the "Digital Passport" for everyone in the system. It stores the identity of residents, workers, and artisans.

**Key Attributes:**

| Attribute | Description |
|---|---|
| `South_African_ID` | The primary identifier. Used to link the digital profile to a real-world citizen. |
| `Password_hash` | A secured, encrypted version of the password. We never store the actual text for security reasons. |
| `Status` | Tracks if the account is `Active`, `Suspended`, or `Pending OTP`. This is our main security switch. |
| `Email / Phone` | Used for communication and sending OTPs. |

---

## 2. Roles

**Purpose:** Defines a group of users. Instead of giving 1,000 residents permissions one by one, we give the permission to the "Resident" Role, and everyone in that role gets it automatically.

**Key Attributes:**

| Attribute | Description |
|---|---|
| `Name` | The label for the role (e.g., Resident, Artisan, Admin). |
| `Description` | A summary of what this role is allowed to do. |

---

## 3. Permissions

**Purpose:** The most detailed level of security. These are specific actions a user can perform.

**Key Attributes:**

| Attribute | Description |
|---|---|
| `Permission_Name` | A unique code the backend checks (e.g., `view_statements`, `update_fault_status`). |
| `Description` | Explains exactly what "door" this key opens. |

---

## 4. Session

**Purpose:** Keeps track of who is currently logged in and on what device.

**Key Attributes:**

| Attribute | Description |
|---|---|
| `Refresh_token` | A long-lasting code used by our JWT system. It lets users stay logged in without typing their password every 15 minutes. |
| `Expires_at` | The "Self-Destruct" timer for the login session. |
| `IP_address` | Tracks where the login came from to detect hackers. |

---

## 5. AccountLinks

**Purpose:** This is the "Keychain." It links one User Profile to one or more physical property accounts (houses).

**Key Attributes:**

| Attribute | Description |
|---|---|
| `Municipal_account_id` | The ID provided by the Accounts Team. It tells us which house this user is allowed to see. |
| `Is_active` | Shows if the link is currently valid (e.g., if a tenant moves out, we set this to `false`). |

---

## 6. AuthOTPs

**Purpose:** Manages "One-Time Passwords" for Two-Factor Authentication (2FA).

**Key Attributes:**

| Attribute | Description |
|---|---|
| `Otp_hash` | The secured version of the 6-digit pin sent to the phone. |
| `Purpose` | Why was it sent? (e.g., `Verify Registration` or `Reset Password`). |
| `Expires_at` | Ensures the code is only valid for a few minutes. |

---

## 7. Audit_Logs

**Purpose:** A permanent, unchangeable diary of everything that happens to user data. This is crucial for POPIA compliance and grading.

**Key Attributes:**

| Attribute | Description |
|---|---|
| `Action` | What happened? (e.g., `Changed Password` or `Linked Account`). |
| `Details` | A specific description of the change. |
| `Timestamp` | Exactly when the change occurred. |

---

## 8. Placeholder Municipal Accounts

**Purpose:** Represents the data owned by the "Accounts Team." We don't store their data, but we need this ID to make our links work.

**Key Attributes:**

| Attribute | Description |
|---|---|
| `Municipal_account_id` | The "Hook" we use to pull billing data from the other team's database. |
