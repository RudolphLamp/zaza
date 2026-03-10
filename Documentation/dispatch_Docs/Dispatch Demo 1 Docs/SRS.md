## Background

- This project is undertaken to provide a structured digital platform for transforming reported faults into actionable tasks.
- It is relevant because it replaces manual or uncoordinated processes with a centralised system for dispatching teams and managing operational workflows.
## Scope

The scope of this project focuses on the **Dispatch Team** module for work order and operational coordination.

- **Core Features**: Integration with external fault services, creation and assignment of work orders, and departmental filtering.
- **Workflow Management**: Implementation of a full work order lifecycle (Pending, In Progress, Quality Check, Resolved) using the State Design Pattern.
- **Accountability**: Real-time evidence uploading (images and text) and a comprehensive audit trail for all system occurrences.

---

## Functional Requirements

### R1: Conversion of faults into work orders

- **R1.1**: Integration with external services API to retrieve logged fault information.
- **R1.2**: Table to list logged faults for swift creation of work orders.
    - **R1.2.1**: Filtering options (location, type).
    - **R1.2.2**: Sorting options (urgency, time of creation).
    - **R1.2.3**: Simple UI balancing maximum information with usability.
    - **R1.2.4**: Transition between logged fault and work order, including status updates to fault logger and navigation to work order management page.

---

### R2: Work order management

- **R2.1**: Dashboard for administrators to view assigned work orders.
    - **R2.1.1**: Assignment of work orders to field teams.
        - Adding workers to a work order.
        - Assigning a team lead for on-site management.
        - Creating new groups or reusing groups from previous operations.
    - **R2.1.2**: Status transitions (Pending → In Progress → Quality Check → Resolved).
        - Enforce State Design Pattern to restrict functionality based on current state.
    - **R2.1.3**: Evidence uploading.
        - **R2.1.3.1**: Image uploading and storage.
        - **R2.1.3.2**: Text description uploading and storage.
- **R2.2**: Statistical dashboard for administrators to track all assigned work orders.

---

### R3: Audit trail of assignments and updates
- **R3.1**: Track record of all occurrences related to a work order.
    - **R3.1.1**: Tracking members past and present assigned to a work order.
    - **R3.1.2**: Tracking uploads (text and files) with user attribution.
- **R3.2**: Review and commenting on work order reports.
    - **R3.2.1**: Administrators may leave comments on specific points of reports.
    - **R3.2.2**: Work orders can only be closed upon administrator confirmation.
- **R3.3**: Management and reassignment of workers in field ops teams.
    - Managers can reassign group leaders and view past reports.

---
## Non-Functional Requirements (NFR)

### NF1: Code Organization

- **NF1.1**: Code must be sectioned into well-defined modules to reduce merge conflicts across large teams.
- **NF1.2**: Repository must follow a mono-repo structure with a clear branching strategy to support collaborative development.

---

### NF2: Testing & Quality Assurance

- **NF2.1**: Automated unit and integration tests must be maintained to prevent broken builds.
- **NF2.2**: CI/CD pipeline must enforce linting, testing, and build checks before merging, ensuring consistent quality.

---

### NF3: Performance & Reliability

- **NF3.1**: The system must sustain concurrent work order assignments without performance degradation.
- **NF3.2**: Evidence uploads (images/text) must be reliably stored and retrievable in real-time to support operational workflows.

---

### NF4: Security & Access Control

- **NF4.1**: Role-based access must be enforced (administrators, team leads, field workers) to ensure proper permissions.
- **NF4.2**: Audit trails must remain immutable to guarantee accountability and prevent tampering.

---

### NF5: Maintainability & Usability

- **NF5.1**: Documentation must accompany all major features to support onboarding and long-term sustainability.
- **NF5.2**: Code must follow consistent style guidelines to ensure readability and maintainability.
- **NF5.3**: UI design must prioritize clarity and usability, balancing information density with user experience.

## Use Cases & Diagram
- **UC1** – Administrator can view faults
- **UC2** – Administrator can convert faults into work orders
- **UC3** – Administrator can delete faults
- **UC4** – Team Lead can fill in work orders
- **UC5** – Administrator/Team Lead can view work orders
- **UC6** – Administrator/Team Lead can progress work orders
- **UC7** – Administrator/Team Lead can revert work order progress
- **UC8** – Administrator can delete work orders
- **UC9** – Administrator can review work orders

![Use Case Diagram|600](images/useCase.png)
