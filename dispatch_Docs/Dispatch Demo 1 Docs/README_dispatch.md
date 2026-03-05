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

- **Wilmar Smit (u24584216)** – Team Lead  
     - _Profile_: I’m passionate about software engineering, with a strong focus on planning, architecture, and system design. I take pride in building solutions that are clean, well‑structured, and thoughtfully organised. Collaboration with like‑minded teammates inspires me, and I enjoy working together to create software that is both elegant and reliable.  
       ![Wilmar|200](images/wilmar.png)  
      - [LinkedIn – Wilmar Smit](https://www.linkedin.com/in/wilmar-smit-3b11842a3/)

- **Edwin Küsel (u24670058)** – Sprint 1 Services Engineer  
      - _Profile_: I love building software and am always chasing the next thing to learn. For me, coding is a team sport, and I thrive on collaborating to solve problems together. I’m all about growth, good code, and working with great people.  
      ![Edwin|200](images/Edwin.jpeg)  
      - [LinkedIn – Edwin Küsel](https://www.linkedin.com/in/edwin-k%C3%BCsel-642b762a2/)

- **Aidan Dawson (u24593542)** – Sprint 1 Testing  
      - _Profile_: My passion lies in building practical software that solves real-world problems. I enjoy learning new technologies and applying them to create efficient, reliable solutions. I thrive in collaborative teams where ideas and skills come together to tackle complex challenges.  
      ![Aidan|200](images/aiden.jpeg)  
      [LinkedIn – Aidan Dawson](https://www.linkedin.com/in/aidan-dawson-3514692ba)

- **Nomzi Phosa** – Frontend Engineer  
     - _Profile_: I am currently a third-year BSc. Computer Science student from the University of Pretoria. I am an open-minded individual with a practical approach to problem solving. I aspire to be a Software Engineer and an educator in the technology industry. I am interested in software development, system architecture, technical education and the entire product lifecycle, as well as in technical writing and mentorship to help bridge the gap between complex technology and its users.  
      ![Nomzi|200](images/nomzi.png)  
     - [LinkedIn – Nomzi Phosa](http://www.linkedin.com/in/nomzi-phosa-361200372)

- **Cleopatra Kwenda** – Services Engineer  
      ![Cleopatra|200](images/cleo.png)  
     - [LinkedIn – Cleopatra Kwenda](https://www.linkedin.com/in/cleopatra-kwenda/)

- **Ryan Matthew Lynn (u23541912)** – Sprint 1 UI Designer  
     - _Profile_: I'm a Computer Science student currently exploring everything from full-stack web development to building custom networking servers. I'm always looking to learn new programming paradigms, tackle collaborative engineering challenges, and build reliable software.  
      - [LinkedIn – Ryan Lynn](https://www.linkedin.com/in/ryan-lynn-152319286/)

- **Fabio Berrino** – Integration Engineer  
  
- **Sabira Karie** – Database Engineer  

- **Lesedi Padi** – Services Engineer  

- **Mbali Thobejane** – Frontend Engineer  

---

## Demo 1 Links

- **Recorded Demo Video Docs Presentation**:
- **Recorded Demo Video Section presentation**: 
- **GitHub Project Board**: [Project Board](https://github.com/orgs/COS301-SE-2026/projects/12)
- **Requirement Specification (SRS)**: [structural Requirements](SRS.md)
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

![Architecture Diagram|600](images/architecture.drawio.png)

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
