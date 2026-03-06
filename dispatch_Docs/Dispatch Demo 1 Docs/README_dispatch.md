# MPB Dispatch – Work Order Management System

## Project Introduction

- **Team Name**: MPB Dispatch
- **Background**: Focused on improving municipal management of work orders.
    - Converting work orders into actionable tasks
    - Assigning field operation teams
    - Reviews and audit trails for completed work orders
## Scope

The scope of this project focuses on the **Dispatch Team** module for work order and operational coordination.

- **Core Features**: Integration with external fault services, creation and assignment of work orders, and departmental filtering.
- **Workflow Management**: Implementation of a full work order lifecycle (Pending, In Progress, Quality Check, Resolved) using the State Design Pattern.
- **Accountability**: Real-time evidence uploading (images and text) and a comprehensive audit trail for all system occurrences.
---
## Team Members and Roles


| Name                          |Sprint one Role              | Image                                      | LinkedIn                                                                 | Profile Summary                                                                 |
|-------------------------------|-------------------|--------------------------------------------|--------------------------------------------------------------------------|--------------------------------------------------------------------------------|
| **Wilmar Smit (u24584216)**   | Team Lead         | <img src="images/Wilmar.png" width="120"/> | [Wilmar Smit](https://www.linkedin.com/in/wilmar-smit-3b11842a3/)        | Passionate about planning, architecture, and system design. Focused on clean, reliable solutions and collaborative teamwork. |
| **Edwin Küsel (u24670058)**   | Services Engineer | <img src="images/Edwin.jpeg" width="120"/> | [Edwin Küsel](https://www.linkedin.com/in/edwin-k%C3%BCsel-642b762a2/)   | Loves building software, thrives on collaboration, and values growth and good code. |
| **Aidan Dawson (u24593542)**  | Tester            | <img src="images/aiden.jpeg" width="120"/> | [Aidan Dawson](https://www.linkedin.com/in/aidan-dawson-3514692ba)       | Passionate about practical software, efficient solutions, and collaborative problem‑solving. |
| **Nomzi Phosa**               | Frontend Engineer | <img src="images/Nomzi.png" width="120"/>  | [Nomzi Phosa](http://www.linkedin.com/in/nomzi-phosa-361200372)          | Interested in software development, system architecture, and technical education. Aspires to be a Software Engineer and educator. |
| **Cleopatra Kwenda**          | Services Engineer | <img src="images/Cleo.png" width="120"/>   | [Cleopatra Kwenda](https://www.linkedin.com/in/cleopatra-kwenda/)        | Focused on backend services and reliable system integration. |
| **Ryan Matthew Lynn (u23541912)** | UI Designer    |                                            | [Ryan Lynn](https://www.linkedin.com/in/ryan-lynn-152319286/)            | Exploring full‑stack development and networking servers. Interested in collaborative engineering challenges. |
| **Fabio Berrino**             | Integration Eng.  |                                            |                                                                          | Works on system integration and ensuring smooth communication between modules. |
| **Sabira Karie**              | Database Engineer |                                            |                                                                          | Responsible for database design, schema management, and data reliability. |
| **Lesedi Padi**               | Services Engineer |                                            |                                                                          | Focused on backend services and operational workflows. |
| **Mbali Thobejane**           | Frontend Engineer |                                            |                                                                          | Works on frontend implementation and user interface clarity. |

---

## Demo 1 Links

- **Recorded Demo Video Docs Presentation**:
- **Recorded Demo Video Section presentation**: 
- **GitHub Project Board**: [Project Board](https://github.com/orgs/COS301-SE-2026/projects/12)
- **Requirement Specification (SRS)**: [structural Requirements](SRS.md)
- **Design specification** :[Design specification](DesignSpecification.md)
---

# Project Plan

### Methodology: Agile (Scrum)

**Rationale**:

- **Iterative Development**: Agile allows the team to deliver a functional Beta version while refining the Requirement Specification as the project evolves.
- **Rapid Feedback**: The iterative approach ensures feedback from Demo 1 can be integrated before final delivery.
- **CI/CD Alignment**: Supports continuous integration and deployment (linting, building, testing, deploying) as code is pushed in small increments.
- **Role Management**: Scrum framework aligns with defined team roles, such as the Project Manager leading the demo.

---
Here’s the updated **Branching Strategy** section with the naming convention included:

## Architecture Diagram

The following diagram illustrates the high-level architecture of the Dispatch Team module, showing interactions between the frontend, backend, database, and external services.

![Architecture Diagram|600](images/Architecture.drawio.png)

## Branching Strategy
We follow the **GitFlow branching strategy**, which provides a clear and structured workflow for collaborative development.  

- **Main Branch**: Contains production-ready code.  
- **Develop Branch**: Serves as the integration branch for features before merging into main.  
- **Feature Branches**: Created for new features or tasks, merged back into develop after completion.  
- **Release Branches**: Used to prepare code for deployment, allowing final testing and fixes.  
- **Hotfix Branches**: Allow urgent fixes to be applied directly to production.  

**Naming Convention**:  
Branches follow the format:  

`<group>/<type-of-branch>/<feature-name>`

Examples:  
- `dispatch/feature/work-order-conversion`  
- `services/hotfix/fault-deletion`  
- `frontend/release/ui-update`  

This strategy meets our needs by:  
- Supporting **continuous integration and deployment (CI/CD)** with automated builds and tests.  
- Enforcing **pull request reviews** before merging, ensuring code quality and accountability.  
- Allowing **easy progress tracking** through GitHub Actions and project board integration. 

---
## Implementation (Progress)

- **Feature Implementation**: Features are run through the team lead, who has architectural oversight, ensuring smooth integration without conflicts or mismanagement.
- **Task Tracking**: All sprint tasks are managed via the GitHub Project Board using cards to represent the roadmap.
- **Quality Gates**: Every pull request requires successful Jest test execution and linting in the CI/CD pipeline before merging into the main branch (once backend is functional).

---

## Testing

- Planned tests include:
    - Mock unit tests for work order conversion
    - Mock integration tests for team assignment workflows
    - Skeletons runnable in CI/CD pipeline

---

## CI/CD

- **Pipeline**:
    - GitHub Actions for linting, building, testing, deploying
    - Only the main branch runs CI/CD
    - Pull requests gated by Jest + lint checks
- **Deployment Plan**:
    - Continuous deployment to a test environment
    - Production deployment planned after Demo 2
