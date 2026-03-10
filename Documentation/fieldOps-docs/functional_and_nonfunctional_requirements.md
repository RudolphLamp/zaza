# Functional Requirements

<details>
<summary><strong>R1: Authentication</strong></summary>

**R1.1 User Login**
- `R1.1.1` The system shall allow field workers to securely login using their email and password.

**R1.2 User Logout**
- `R1.2.1` The system shall allow field workers to logout of their active session.

</details>

<details>
<summary><strong>R2: Work Order Viewing</strong></summary>

**R2.1 Assigned Work Orders Viewing**
- `R2.1.1` The system shall allow a field worker to view a list of all work orders currently assigned to them.
- `R2.1.2` The system shall allow a field worker to view the details associated with each assigned work order such as the description of the fault and its location.

**R2.2 Work Order History**
- `R2.2.1` The system shall allow a field worker to view a history of their previously completed work orders.
- `R2.2.2` The system shall allow workers to view the full details of a previously completed work order, including but not limited to the date on which the job was assigned and completed, the equipment and vehicles used, and the associated evidence of completion.

</details>

<details>
<summary><strong>R3: Work Order Details Management</strong></summary>

**R3.1 Team Roles and Permissions**
- `R3.1.1` The system shall allow a field worker to view their assigned role on a work order.

**R3.2 Resource Assignment**
- `R3.2.1` The system shall allow only the designated Team Lead to assign vehicles and equipment to a work order.
- `R3.2.2` The system shall allow a field worker to view all equipment and vehicles assigned to their work order.

**R3.3 Starting a Work Order**
- `R3.3.1` The system shall allow a Team Lead to initiate a work order once all the required resources have been assigned.
- `R3.3.2` The system shall allow a Team Lead to record the attendance of workers present on site before a work order is started.

**R3.4 Team View**
- `R3.4.1` The system shall allow a Team Lead (and/or field worker) to view all workers assigned to their current work order.

**R3.5 Evidence of Completion**
- `R3.5.1` The system shall allow a Team Lead to upload a photograph, written notes and a location as evidence of completion for an ongoing work order.
- `R3.5.2` The system shall allow a Team Lead to submit the evidence of completion for Dispatch review.
- `R3.5.3` The system shall allow a Team Lead to resubmit evidence of completion following a rejection by the Dispatch Team.

</details>

<details>
<summary><strong>R4: Worker Availability</strong></summary>

**R4.1 Availability Status Management**
- `R4.1.1` The system shall allow a field worker to manually update their availability status.
- `R4.1.2` The system shall allow a field worker to view their current availability status.
- `R4.1.3` The system shall allow a Team Lead to view the availability status of all field workers.

</details>

<details>
<summary><strong>R5: Offline Capability</strong></summary>

**R5.1 Offline Work Order Access**
- `R5.1.1` The system shall allow a field worker to view the details of their assigned work orders without an active network connection.

**R5.2 Offline Evidence Capture**
- `R5.2.1` The system shall allow a Team Lead to capture and attach photographs to an evidence submission without an active network connection.

**R5.3 Offline Job Status Updates**
- `R5.3.1` The system shall allow updates to job status, worker availability, and resource assignments to be made offline and synchronised automatically once connectivity is restored.

</details>

<details>
<summary><strong>R6: Notifications</strong></summary>

**R6.1 Work Order Notifications**
- `R6.1.1` The system shall allow a field worker to receive a notification when a new work order is assigned to them.
- `R6.1.2` The system shall allow a field worker to receive a notification when their submitted evidence has been approved or rejected by the Dispatch team.

</details>

---

# Non-Functional Requirements

| ID | Requirement |
|---|---|
| **NFR1** | **Mobile Responsiveness** - The system shall provide a fully mobile-responsive and operable interface optimised for use on smartphones and tablets in the field. |
| **NFR2** | **Performance** - The system shall process standard user actions, load work order lists and details within a reasonable and acceptable (within 3 seconds) timeframe under normal network conditions. |
| **NFR3** | **Scalability** - The system shall be able to support growth in the number of field workers and daily work orders without response times exceeding the threshold defined in NFR2. |
| **NFR4** | **Integratability** - The system shall be designed to allow seamless data exchange between different parts of the broader overall system, and its interconnected subsystems, such as the Dispatch subsystem. |
| **NFR5** | **Maintainability** - The system's codebase and structure must be well documented to ensure that future development teams can add new features or troubleshoot issues successfully. |
| **NFR6** | **Compliance and Legal** - The system shall comply with the Protection of Personal Information Act (POPIA) in the collection, storage, and transmission of all field worker personal data, including location data captured during evidence submission. |
| **NFR7** | **Security** - The system shall ensure that all sensitive data, including user credentials and location information, is protected using industry-standard encryption both in transit and at rest. |
| **NFR8** | **Reliability** - The system shall maintain a very high level of availability (high uptime of at least 99%), ensuring field workers can rely on the system to perform their daily duties without frequent interruptions. |
| **NFR9** | **Offline Resilience** - The system shall queue and preserve all offline actions, including but not limited to evidence captures, status updates, and resource assignments in local device storage without data loss, regardless of network availability. |