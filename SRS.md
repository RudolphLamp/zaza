
## Functional Requirements & Use Cases

---

### Users

#### R1: User Registration

- **R1.1** A user shall be able to register by providing personal details (e.g. ID number, email address).
- **R1.2** The system shall validate the uniqueness of the email address and ID number before completing registration.
- **R1.3** The system shall send an OTP via email or SMS (user's choice) to verify identity during registration.
- **R1.4** A registered user shall be able to link one or more property accounts to their user profile.

---

#### R2: Authentication and Login

- **R2.1** A registered user shall be able to log in using their email address and password.
- **R2.2** The system shall enforce two-factor authentication via OTP (email or SMS) on login.
- **R2.3** After a set number of consecutive failed login attempts, the system shall temporarily block the user from retrying.
- **R2.4** A "Forgot Password" flow shall be available, secured with OTP-based two-factor authentication.

---

#### R3: Role Management

- **R3.1** A user shall be able to select one of the following roles: Resident, Artisan, Worker, or Administrator.
- **R3.2** The Resident role shall provide baseline access; all other roles extend it with additional permissions.
- **R3.3** Role-based permissions shall be enforced on all API endpoints and UI views.
- **R3.4** Access control violations shall be logged for audit purposes.

---

#### R4: Profile Management and Account Linking

- **R4.1** Users shall be able to view and update their personal details on their profile.
- **R4.2** Users shall be able to link or unlink property accounts from their profile.
- **R4.3** Users shall be able to view and access all accounts linked to their profile.

---

#### R5: OTP Handling and Verification

- **R5.1** The system shall generate a time-limited OTP for authentication and verification purposes.
- **R5.2** If an OTP has expired, the user shall be able to request a new one.
- **R5.3** An OTP shall be invalidated immediately after successful use to prevent reuse.

---

#### R6: Session Management

- **R6.1** A secure session token (JWT) shall be issued upon successful login.
- **R6.2** The session shall automatically expire after a pre-defined period of inactivity.
- **R6.3** Logging out shall immediately invalidate the active session and remove the refresh token.

---

#### Users Use Cases

| ID | Use Case | Primary Actor |
|---|---|---|
| UC-U01 | Register Account | Resident / Worker / Artisan / Admin |
| UC-U02 | Verify OTP | Any User |
| UC-U03 | Log In | Any User |
| UC-U04 | Log Out | Any User |
| UC-U05 | View Profile | Any User |
| UC-U06 | Edit Profile | Resident |
| UC-U07 | Link Municipal Account | Resident |
| UC-U08 | Manage Users and Roles | Admin |

---

### Accounts

#### R7: Account Management

- **R7.1** Users shall be able to link multiple properties to their profile.
- **R7.2** Users shall be able to remove a property from their profile.
- **R7.3** Users shall be able to view and edit linked properties.
- **R7.4** The system shall display the following account information per property: address, account number, current balance, last payment date, and next payment due date.
- **R7.5** The system shall update account information in real-time as transactions occur.

---

#### R8: Real-Time Balance Calculation and Display

- **R8.1** A detailed balance breakdown shall be displayed per linked property, including arrears, interest, adjustments, and the dates on which changes occurred.
- **R8.2** Balances shall be recalculated from the database each time the user opens the system.
- **R8.3** After a transaction, the balance shall be automatically refreshed.

---

#### R9: Historical Statement Generation

- **R9.1** Users shall be able to view monthly statements in PDF format.
- **R9.2** Users shall be able to generate custom statements for a specified billing period.
- **R9.3** Generated PDFs shall include: user and account details, billing period, itemised charges (dated), payments received (dated), and outstanding balance.

---

#### R10: Online Payment Processing

- **R10.1** Users shall be able to make a payment for any linked property account at any time.
- **R10.2** For demonstration purposes, a Mock Payment Gateway shall be used; the system shall redirect users to the mock gateway page displaying the amount, account number, and payment methods. All data entered shall be secured.
- **R10.3** The system shall handle both successful and failed payment outcomes and take appropriate actions accordingly.

---

#### R11: Digital Receipt Generation

- **R11.1** A receipt shall be generated and displayed after each successful payment.
- **R11.2** Each receipt shall include: payment reference number, date and time, amount paid, payment method, account number, and user identification.
- **R11.3** Receipt data shall be stored in the database for future access.
- **R11.4** Users shall be able to view and download stored receipts in PDF format.

---

#### R12: Payment History Tracking

- **R12.1** The system shall list all past payments linked to a user's accounts.
- **R12.2** Payments shall be filterable by date range and linked account.
- **R12.3** Users shall be able to search for a specific payment by receipt number.
- **R12.4** Individual payments shall be inspectable and downloadable in PDF format.

---

#### R13: Billing Dispute Submission and Tracking

- **R13.1** Users shall be able to submit billing disputes for linked accounts via a form capturing: account number, billing period (month), reason for dispute (from a list), optional additional explanation, and supporting attachments.
- **R13.2** The system shall display a list of past disputes, each showing: dispute reference number, submission date, and dispute status (Submitted, Under Review, Resolved).
- **R13.3** Users shall receive notifications (email, SMS, in-app popup, or push notification) to confirm submission and to alert them of status changes.

---

#### Accounts Use Cases

> See use case diagrams:
> - ![Balances Use Case](accounts%20docs/MP_Docs/imports/Balances%20Use%20case.png)
> - ![Disputes Use Case](accounts%20docs/MP_Docs/imports/Disputes%20Use%20case.png)
> - ![Payment History Use Case](accounts%20docs/MP_Docs/imports/Payment%20History.png)

---

### Services

#### R14: Fault Logging

- **R14.1** The system shall allow a user to log a new fault including: user ID, parent category, subcategory name, title, description, priority, and address or GPS coordinates.
- **R14.2** A fault must include either an address, latitude/longitude coordinates, or an existing GPS ID.
- **R14.3** The system shall automatically generate a unique reference number upon fault submission and return it in the success response.
- **R14.4** The system shall automatically create a GPS location record when a fault is logged without an existing GPS ID, and store the resulting GPS ID on the fault.
- **R14.5** Authorised users shall be able to retrieve all faults, with each fault joined with category and location details. The list shall support filtering by: status, priority, parent category, subcategory name, and user ID; multiple filters may be combined.
- **R14.6** Authorised users shall be able to retrieve a single fault by fault ID. The system shall return "Fault not found" if the ID does not exist.
- **R14.7** Authorised users shall be able to partially update a fault by fault ID (only provided fields are changed). Updatable fields: title, description, priority, status, parent category, subcategory name. Setting status to "Resolved" shall automatically stamp `resolved_at` with the current timestamp.
- **R14.8** Authorised users shall be able to permanently delete a fault by fault ID; the response shall return the deleted fault's ID and reference number.

---

#### R15: Fault Categorisation

- **R15.1** Each category shall be uniquely identified by the composite key (parent category, subcategory name); duplicate composite keys shall be rejected.
- **R15.2** Authorised users shall be able to create a fault category, storing: description, default priority, department assigned, estimated resolution time, requires field work, and active status.
- **R15.3** Users shall be able to retrieve all active fault categories; inactive categories shall be excluded.
- **R15.4** Users shall be able to retrieve a single active category by parent category and subcategory name. The system shall return "Category not found or inactive" if missing or inactive.
- **R15.5** Authorised users shall be able to update category fields; changes to the composite key shall be prevented.
- **R15.6** Authorised users shall be able to deactivate a category (set `active = false`). Category rows shall be preserved in the database to maintain integrity for existing faults referencing them.

---

#### R16: Fault Image Upload and Management

- **R16.1** Authorised users shall be able to upload images (JPG/PNG only) linked to a fault, specifying image type as either initial report or completion evidence. The system shall return image ID, URL, upload timestamp, and ownership fields.
- **R16.2** Users shall be able to retrieve all images linked to a fault, with optional filtering by image type.
- **R16.3** Authorised users shall be able to delete an image by image ID.

---

#### R17: GPS Location Management

- **R17.1** Authorised users shall be able to attach latitude/longitude to a fault; duplicate GPS creation for the same fault shall be prevented.
- **R17.2** Users shall be able to retrieve GPS coordinates for a fault. The system shall return "GPS location not found" if none exists.
- **R17.3** Authorised users shall be able to update a fault's GPS coordinates when corrections are required.
- **R17.4** Authorised users shall be able to delete GPS coordinates linked to a fault.

---

#### Services Use Cases

> See use case diagram: [services_use_cases.drawio](services_documentation/services_use_cases.drawio)

---

### Dispatch

#### R18: Conversion of Faults into Work Orders

- **R18.1** The system shall integrate with the Services API to retrieve logged fault information.
- **R18.2** A table shall list logged faults to allow swift creation of work orders, including:
  - **R18.2.1** Filtering options (location, type).
  - **R18.2.2** Sorting options (urgency, time of creation).
  - **R18.2.3** A UI balancing maximum information with usability.
  - **R18.2.4** Transition from a logged fault to a work order, with status updates sent back to the fault logger and navigation to the work order management page.

---

#### R19: Work Order Management

- **R19.1** A dashboard shall allow administrators to view assigned work orders, including:
  - **R19.1.1** Assignment of work orders to field teams: adding workers, designating a team lead, and creating new groups or reusing existing ones.
  - **R19.1.2** Status transitions: Pending → In Progress → Quality Check → Resolved. The State Design Pattern shall restrict available actions based on the current status.
  - **R19.1.3** Evidence uploading:
    - Image uploading and storage.
    - Text description uploading and storage.
- **R19.2** A statistical dashboard shall allow administrators to track all assigned work orders.

---

#### R20: Audit Trail of Assignments and Updates

- **R20.1** A complete record shall be maintained for all occurrences related to a work order, including:
  - **R20.1.1** Past and present members assigned to the work order.
  - **R20.1.2** All uploads (text and files) with user attribution.
- **R20.2** Administrators may review and comment on work order reports:
  - **R20.2.1** Administrators may leave comments on specific points of a report.
  - **R20.2.2** Work orders may only be closed upon administrator confirmation.
- **R20.3** Managers shall be able to reassign group leaders and view past reports.

---

#### Dispatch Use Cases

- **UC-D01** – Administrator can view faults
- **UC-D02** – Administrator can convert faults into work orders
- **UC-D03** – Administrator can delete faults
- **UC-D04** – Team Lead can fill in work orders
- **UC-D05** – Administrator / Team Lead can view work orders
- **UC-D06** – Administrator / Team Lead can progress work orders
- **UC-D07** – Administrator / Team Lead can revert work order progress
- **UC-D08** – Administrator can delete work orders
- **UC-D09** – Administrator can review work orders

![Dispatch Use Case Diagram](dispatch_Docs/Dispatch%20Demo%201%20Docs/images/useCase.png)

---

### FieldOps

#### R21: Authentication

- **R21.1** Field workers shall be able to securely log in using their email and password.
- **R21.2** Field workers shall be able to log out of their active session.

> *Note: Full authentication logic (OTP, session tokens, role enforcement) is owned by the Users module (R1–R6). FieldOps defers to that implementation.*

---

#### R22: Work Order Viewing

- **R22.1** A field worker shall be able to view a list of all work orders currently assigned to them.
- **R22.2** A field worker shall be able to view the full details of each assigned work order, including fault description and location.
- **R22.3** A field worker shall be able to view a history of previously completed work orders.
- **R22.4** A field worker shall be able to view full details of a completed work order, including: date assigned, date completed, equipment and vehicles used, and associated evidence.

---

#### R23: Work Order Details Management

- **R23.1** A field worker shall be able to view their assigned role on a work order.
- **R23.2** Only the designated Team Lead shall be able to assign vehicles and equipment to a work order.
- **R23.3** Field workers shall be able to view all equipment and vehicles assigned to their work order.
- **R23.4** A Team Lead shall be able to initiate a work order once all required resources have been assigned.
- **R23.5** A Team Lead shall be able to record the attendance of workers present on site before a work order is started.
- **R23.6** A Team Lead (and/or field worker) shall be able to view all workers assigned to their current work order.

---

#### R24: Evidence of Completion

- **R24.1** A Team Lead shall be able to upload a photograph, written notes, and a location as evidence of completion for an ongoing work order.
- **R24.2** A Team Lead shall be able to submit the evidence of completion for Dispatch review.
- **R24.3** A Team Lead shall be able to resubmit evidence of completion following a rejection by the Dispatch team.

---

#### R25: Worker Availability

- **R25.1** A field worker shall be able to manually update their availability status.
- **R25.2** A field worker shall be able to view their current availability status.
- **R25.3** A Team Lead shall be able to view the availability status of all field workers.

---

#### R26: Offline Capability

- **R26.1** A field worker shall be able to view assigned work order details without an active network connection.
- **R26.2** A Team Lead shall be able to capture and attach photographs to an evidence submission without an active network connection.
- **R26.3** Updates to job status, worker availability, and resource assignments shall be made offline and synchronised automatically once connectivity is restored.

---

#### R27: Notifications

- **R27.1** A field worker shall receive a notification when a new work order is assigned to them.
- **R27.2** A field worker shall receive a notification when their submitted evidence has been approved or rejected by the Dispatch team.

---

#### FieldOps Use Cases

> [View Use Case Diagram](fieldOps-docs/fieldOps-diagrams/use_case_diagram.pdf)

**Acronyms:**
- **TUCBW** — This use case begins with
- **TUCEW** — This use case ends with

---

**UC-F01: Login**
TUCBW the worker enters their email and password on the login page and clicks "Login."
TUCEW the worker is redirected to the FieldOps dashboard.

**UC-F02: View Work Orders**
TUCBW the worker clicks on the "Work Orders" icon on the FieldOps dashboard.
TUCEW the worker sees a list of all work orders currently assigned to them, each showing the work order ID, status, priority, fault description, location, and category.

**UC-F03: View Work Order Details**
TUCBW the worker clicks on a work order from the work orders list.
TUCEW the worker sees the full details of the selected work order, including their assigned role (Team Lead or General Worker), work order ID, status, priority, fault description, location, and category.

**UC-F04: Add Equipment**
TUCBW the team lead clicks the "Add Equipment" button on the work order details page.
TUCEW the team lead has selected the required equipment and is returned to the work order details page with the selected equipment listed.

**UC-F05: Add Vehicles**
TUCBW the team lead clicks the "Add Vehicles" button on the work order details page.
TUCEW the team lead has selected the required vehicles and is returned to the work order details page with the selected vehicles listed.

**UC-F06: Start Work Order**
TUCBW the team lead clicks the "Ready" button on the work order details page after equipment and vehicles have been assigned.
TUCEW the team lead is taken to the Roll Call page.

**UC-F07: Roll Call**
TUCBW the team lead marks off all workers present on site on the Roll Call page and clicks "Start."
TUCEW the team lead sees the Work Order In Progress page and the work order status is updated to "In Progress."

**UC-F08: Upload Evidence**
TUCBW the team lead clicks the "Upload Evidence" button on the Work Order In Progress page.
TUCEW the team lead has submitted a photograph and accompanying notes as proof of completion, and the work order status is updated to "Quality Check."

**UC-F09: View Completed Jobs**
TUCBW the worker clicks on the "Completed Jobs" icon on the FieldOps dashboard.
TUCEW the worker sees a list of all previously completed work orders and can view the details of each, including date assigned, date completed, priority, equipment and vehicles used, uploaded evidence, and notes.

**UC-F10: View Team**
TUCBW the worker clicks on the "Team" icon on the FieldOps dashboard.
TUCEW the worker sees all other workers assigned to the same work order.

**UC-F11: Manage Availability**
TUCBW the worker clicks on the "Availability" icon on the FieldOps dashboard.
TUCEW the worker has updated their availability status to either "Available" or "Unavailable" and the updated status is visible to the Dispatch team.

**UC-F12: View Notifications**
TUCBW the worker clicks on the "Notifications" icon on the FieldOps dashboard.
TUCEW the worker sees a list of all their notifications, including new work order assignments and quality check approval or rejection updates.

---

## Non-Functional Requirements

---

### NF1: Security & Access Control

- **NF1.1** Passwords shall not be stored in plaintext; a strong, salted hashing algorithm shall be used for all passwords. *(Users)*
- **NF1.2** All communication between client and server shall be encrypted; all API traffic shall use HTTPS in deployment. *(Users, Services, FieldOps)*
- **NF1.3** OTPs shall never be exposed in logs or URLs and shall only be transmitted over secure channels. *(Users)*
- **NF1.4** The system shall not be vulnerable to common attacks including brute force, session hijacking, or injection attacks. *(Users)*
- **NF1.5** Only authenticated users shall be able to create, view, update, or delete faults. *(Services)*
- **NF1.6** Residents shall only be able to access faults belonging to their own user ID, unless the requester holds a staff role. *(Services)*
- **NF1.7** Only authorised staff roles shall be able to create, update, or deactivate fault categories. *(Services)*
- **NF1.8** Role-based access shall be enforced for all Dispatch functions (administrators, team leads, field workers). *(Dispatch)*
- **NF1.9** All sensitive data, including user credentials and location information, shall be protected using industry-standard encryption both in transit and at rest. *(FieldOps)*

---

### NF2: Performance

- **NF2.1** Login and registration requests shall be processed and return a response within 2 seconds. *(Users)*
- **NF2.2** OTPs shall be delivered via email or SMS within 30 seconds. *(Users)*
- **NF2.3** `GET /api/services/faults` and `GET /api/services/faults/{fault_id}` shall respond within 2 seconds under normal load. *(Services)*
- **NF2.4** `POST /api/services/faults` shall complete within 3 seconds under normal load (excluding slow client upload conditions). *(Services)*
- **NF2.5** Fault category list retrieval shall respond within 1 second under normal load. *(Services)*
- **NF2.6** Standard FieldOps user actions and work order list/detail loads shall complete within 3 seconds under normal network conditions. *(FieldOps)*
- **NF2.7** The system shall sustain concurrent work order assignments without performance degradation. *(Dispatch)*

---

### NF3: Scalability

- **NF3.1** The system shall handle a growing number of users without requiring architectural changes. *(Users)*
- **NF3.2** The Services module shall support increased request volume and concurrent filtering without timeouts (target: 200 concurrent requests). *(Services)*
- **NF3.3** The system shall support growth in the number of field workers and daily work orders without response times exceeding the thresholds defined in NF2. *(FieldOps)*

---

### NF4: Availability & Reliability

- **NF4.1** The system shall target a minimum uptime of 99.5%. *(Users)*
- **NF4.2** The FieldOps system shall maintain at least 99% uptime to ensure field workers can rely on it for daily operations. *(FieldOps)*
- **NF4.3** Evidence uploads (images and text) shall be reliably stored and retrievable in real-time to support operational workflows. *(Dispatch)*
- **NF4.4** Reference numbers shall be unique across all faults. *(Services)*
- **NF4.5** Fault creation shall be atomic: the fault and location record shall succeed together or fail cleanly. *(Services)*
- **NF4.6** Setting a fault status to "Resolved" shall reliably stamp `resolved_at` once and shall not corrupt existing timestamps. *(Services)*
- **NF4.7** Soft-deleted categories shall remain in the database so existing faults referencing them remain valid. *(Services)*

---

### NF5: Offline Resilience

- **NF5.1** The system shall queue and preserve all offline actions — including evidence captures, status updates, and resource assignments — in local device storage without data loss, regardless of network availability. *(FieldOps)*

---

### NF6: Compliance

- **NF6.1** The storage and processing of all personal data shall comply with applicable data protection laws and regulations, including POPIA. *(Users, FieldOps)*
- **NF6.2** Users shall be kept informed of all collection and use of their personal data. *(Users)*
- **NF6.3** POPIA compliance shall specifically cover field worker personal data, including location data captured during evidence submission. *(FieldOps)*

---

### NF7: Auditability

- **NF7.1** Audit logs shall be maintained for all authentication events, including timestamps and user identifiers; these logs shall be accessible to Administrators only. *(Users)*
- **NF7.2** The system shall log fault creation, updates (including status changes), and deletions with timestamp and actor identity. *(Services)*
- **NF7.3** Category creation, update, and deactivation actions shall be logged with timestamp and actor identity. *(Services)*
- **NF7.4** Dispatch audit trails shall remain immutable to guarantee accountability and prevent tampering. *(Dispatch)*

---

### NF8: Maintainability & Documentation

- **NF8.1** Documentation shall accompany all major features to support onboarding and long-term sustainability. *(Dispatch)*
- **NF8.2** Code shall follow consistent style guidelines to ensure readability and maintainability. *(Dispatch)*
- **NF8.3** Swagger/OpenAPI documentation shall be kept updated to reflect all implemented endpoints, request bodies, and responses. *(Services)*
- **NF8.4** Consistent response formats (success/error structure) shall be used across all endpoints to simplify frontend integration. *(Services)*
- **NF8.5** The codebase shall be well documented to allow future development teams to add features or troubleshoot issues successfully. *(FieldOps)*

---

### NF9: Code Organisation & CI/CD

- **NF9.1** Code shall be sectioned into well-defined modules to reduce merge conflicts across large teams. *(Dispatch)*
- **NF9.2** The repository shall follow a mono-repo structure with a clear branching strategy to support collaborative development. *(Dispatch)*
- **NF9.3** Automated unit and integration tests shall be maintained to prevent broken builds. *(Dispatch)*
- **NF9.4** A CI/CD pipeline shall enforce linting, testing, and build checks before merging. *(Dispatch)*

---

### NF10: Input Validation

- **NF10.1** Enumerated fields (status, priority, parent category) shall be validated; invalid values shall be rejected with clear error messages. *(Services)*
- **NF10.2** `POST /faults` shall require valid location data (GPS ID, address, or coordinates). *(Services)*
- **NF10.3** GPS coordinate ranges shall be validated (latitude: −90 to 90; longitude: −180 to 180). *(Services)*
- **NF10.4** Uploaded images shall be validated to allow only JPG/PNG; invalid file types shall be rejected. *(Services)*

---

### NF11: Usability & UI

- **NF11.1** Error messages shall be clear and specific, enabling users to take corrective action without external assistance. *(Users)*
- **NF11.2** Registration and login shall be completable without external assistance on both web and mobile platforms. *(Users)*
- **NF11.3** UI design shall prioritise clarity and usability, balancing information density with user experience. *(Dispatch)*
- **NF11.4** The system shall provide a fully mobile-responsive interface optimised for use on smartphones and tablets in the field. *(FieldOps)*

---

### NF12: Integratability

- **NF12.1** The FieldOps system shall be designed to allow seamless data exchange with the broader system and its interconnected subsystems, particularly the Dispatch subsystem. *(FieldOps)*