## Functional Requirements

<details>
<summary><strong>R1: Authentication</strong></summary>

**R1.1 User Login**
- `R1.1.1` The system shall allow field workers to securely log in using their email and password.
- `R1.1.2` The system shall redirect the authenticated worker to the home dashboard upon successful login.

</details>

<details>
<summary><strong>R2: Work Order Viewing</strong></summary>

**R2.1 Assigned Work Orders List**
- `R2.1.1` The system shall display all work orders currently assigned to the authenticated field worker with a status of *"Pending."*
- `R2.1.2` Each work order list item shall display the work order ID, status, priority, fault description, location, and category.

**R2.2 Completed Work Order History**
- `R2.2.1` The system shall maintain a history of all completed work orders for the authenticated worker.
- `R2.2.2` The system shall allow workers to view the details of previously completed work orders, including date assigned, date completed, priority, equipment and vehicles used, uploaded evidence, and notes.

</details>

<details>
<summary><strong>R3: Work Order Details Management</strong></summary>

**R3.1 Group Sites and Team Roles**
- `R3.1.1` The Dispatch team shall assign a work group to each work order and designate a team lead for each on-site work order.
- `R3.1.2.1` The system shall restrict equipment and vehicle assignment actions on a group site to the designated team lead.
- `R3.1.2.2` The system shall restrict evidence upload on a group site to the designated team lead.

**R3.2 Equipment and Vehicles Management**
- `R3.2.1` The Team Lead shall assign all vehicles and equipment needed to complete the work order.
- `R3.2.2` The system shall indicate whether the required equipment and vehicles have been assigned before the worker begins the job.
- `R3.2.3` The system shall allow the worker to view the current status of any vehicle or equipment assigned to their work order.

**R3.3 Starting a Work Order**
- `R3.3.1` The system shall provide a *"Ready"* button on the work order details screen for orders with a status of *"Pending."*
- `R3.3.2` Upon tapping *"Ready,"* the system shall update the work order status to *"In Progress."*
- `R3.3.3` Only a team lead may tap the *"Ready"* button after equipment and vehicles have been assigned.
- `R3.3.4` The system shall allow the team lead to conduct role calls on-site every morning, updating the status of workers on the job.

**R3.4 Evidence of Completion**
- `R3.4.1` The system shall provide an evidence upload screen accessible from the *"In Progress"* work order.
- `R3.4.2` The system shall require at least one photograph, text notes, and a location before submission.
- `R3.4.3` Upon evidence submission, the system shall update the work order status to *"Quality Check"* and notify the Dispatch team for approval.
- `R3.4.4` The system shall only update the work order status to *"Completed"* once the Dispatch team has approved the submitted evidence.

</details>

<details>
<summary><strong>R4: Offline Capability</strong></summary>

**R4.1 Offline Evidence Capture**
- `R4.1.1` The system shall allow the team lead to capture and attach photographs without an active network connection.
- `R4.1.2` The system shall store captured evidence locally on the device when offline.
- `R4.1.3` The system shall automatically upload locally stored evidence to the server upon reconnection.

**R4.2 Offline Job Status Updates**
- `R4.2.1` The system shall allow for offline job status, worker availability updates, and vehicle/equipment changes.
- `R4.2.2` The system shall resync all offline updates when a connection is restored.

</details>

<details>
<summary><strong>R5: Worker Availability</strong></summary>

**R5.1 Availability Status Management**
- `R5.1.1` The system shall allow field workers to manually set their availability status from the Availability screen.
- `R5.1.2` The system shall automatically set a worker's status to *"Unavailable"* when the team lead starts a work order.
- `R5.1.3` The system shall show each worker's availability status to the Dispatch team for work order assignment purposes.

</details>

<details>
<summary><strong>R6: Team View</strong></summary>

**R6.1 Team Member Display**
- `R6.1.1` The system shall display a team screen showing all members assigned to the worker's current work order team.
- `R6.1.2` Each team member shall be represented with a profile avatar.

</details>

<details>
<summary><strong>R7: Notifications</strong></summary>

**R7.1 Work Order Notifications**
- `R7.1.1` The system shall notify a worker via push notification, SMS, or email when a new work order is assigned to them.
- `R7.1.2` The system shall notify a worker when their submitted evidence has been approved or rejected by the Dispatch team.

</details>

## Non-Functional Requirements

| ID | Requirement |
|---|---|
| **NFR1** | **Mobile Responsiveness** — The system shall provide a fully mobile-responsive interface optimised for use on smartphones and tablets in the field. |
