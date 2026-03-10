# FieldOps -  Municipal Integrated Service Portal (MISP)

A field worker management system for streamlining municipality and citizen interactions, encouraging transparency, accountability, community engagement and clear communication.

---

##  Table of Contents

- [Project Information](#project-infromation)
- [Requirements Specification (SRS)](#requirements-specification)
- [Design Specification](#design-specification)
- [GitHub Repository Setup](#github-repository-setup)
- [Meet the Team](#meet-the-team)
- [Project Resources](#project-resources)

---

##  Project Infromation

### FieldOps-MPB-

The **Municipal Integrated Service Portal (MISP)** aims to provide a user-friendly, safe, and secure hub for municipality and citizen interactions. The project has been broken down into five main sections:

| Section | Responsibility |
|---|---|
| **User** | Manages types of users - citizens and municipal workers - and their respective permissions |
| **Accounts** | Deals with payments and payment histories of user accounts |
| **Services** | Manages faults logged by citizens in the community |
| **Dispatch** | Creates and manages work orders based on fault logs |
| **FieldOps** *(us)* | Manages field workers dispatched to resolve faults |

These processes are streamlined to improve the running of the municipal area and ultimately citizen satisfaction.

---

##  Requirements Specification

 >- [View Functional and Non-Functional Requirements](./functional_and_nonfunctional_requirements.md)
 >- [View Use Cases](./use_cases.md)


---

##  Design Specification


| Artefact | Link |
|---|---|
| FieldOps Mockups | [View](./fieldOps-diagrams/mockup.pdf) |
| Partial ER Diagram | [View](./fieldOps-diagrams/fieldOps_er_diagram.drawio.pdf) |
| Activity Diagram | [View](./fieldOps-diagrams/ActivityDiagramV1.drawio) |

---

##  GitHub Repository Setup

>### [View GitHub Project Board](https://github.com/orgs/COS301-SE-2026/projects/24)

### Repository Structure

A **mono-repo** was used. All 5 teams - Users, Accounts, Services, Dispatch, and FieldOps - have their projects within the MPB repository.

### Branching Strategy - Git Flow

```
main
└── dev
    └── fieldOps-main
        └── fieldOps/dev
            └── fieldOps/feature/*
```

- **`main`** - Production-ready code only. No bugs permitted.
- **`dev`** - Main integration branch shared across all 5 teams.
- **`fieldOps-main`** - FieldOps team's stable branch.
- **`fieldOps/dev`** - FieldOps integration branch.
- **`fieldOps/feature/*`** - Individual feature branches for team members.

Integration follows a **hierarchical flow**: team members work in feature branches → merge to `fieldOps/dev` → Team Lead merges to `fieldOps-main` → then into the shared `dev` and `main` when ready.

> **Only the 5 team leads can merge into `main`.**

### Roles & Permissions

> Due to not owning the repository, branch protection, role-based access, and permissions were outside of our control.

### Organisation & Management

| Practice | Description |
|---|---|
| **Team Management** | Each of the 5 teams has a team lead who manages their respective team and branches. |
| **Workflow Enforcement** | Every pull request requires at least one peer review. No one may merge their own PR. |
| **Project Tracking** | A Kanban GitHub Project Board is used to manage and track task progress. |
| **Issue Tracking** | Issues are created for every feature, use case, or functional requirement. All FieldOps issues are prefixed with `fieldOps`. Issues are assigned by the team lead and tracked on the Project Board. |

### CI/CD

>  **How CI gates change?** *(To be documented)*

**Code quality badges (optional):**


---

##  Meet the Team

| Member | Profile | Role(s) | Links |
|:---:|---|---|:---:|
| Gabriela Berimbau (u24711013) | I’m a third year computer science student who enjoys constantly learning new things. A special interest of mine is data science. | Team Lead | [GitHub](https://github.com/GabrielaBerimbau) · [LinkedIn](https://www.linkedin.com/in/gabriela-berimbau-b19866254?utm_source=share&utm_campaign=share_via&utm_content=profile&utm_medium=ios_app) |
| Franky Liu (u24673898) | Third-year Information and knowledge system student at the University of Pretoria, currently serving as Tester on the FieldOps team | Testing | [GitHub](https://github.com/24673898) · [LinkedIn](https://www.linkedin.com/in/franky-liu-83a2a8289/ ) |
| Josua Louw (u24569772) |I am a computer science student who enjoys software development. I am also interested in applied mathematics and dynamic process modelling. | Backend / Integration | [GitHub](https://github.com/Josua-Louw) · [LinkedIn](https://www.linkedin.com/in/josua-perold-louw-bb8344398/) |
| Warona Moleboge (u23770912) | I’m a third year computer science student, with a special interest in macros and latest trends | Backend | [GitHub](https://github.com/u23770912) · [LinkedIn](www.linkedin.com/in/warona-moleboge-6855161b8) |
| Kudakwashe Mujuru (u20620111) | profile | Backend | [GitHub](https://github.com/Kuda21) · [LinkedIn](https://www.linkedin.com/in/kudakwashe-mujuru-09880228a/) |
| Retshepile Nkwana (u23580578) | Final-year Computer Science student focused on building usable, practical solutions. | Backend | [GitHub](https://github.com/RNkwana) · [LinkedIn](https://www.linkedin.com/in/retshepile-nkwana-817297292/) |
| Abhay Rooplall (uu24568792) | I am a third year computer science student at the University of Pretoria. I am passionate about problem solving and am particularly interested in artificial intelligence. | Backend | [GitHub](https://github.com/AbhayR1) · [LinkedIn](https://www.linkedin.com/in/abhay-rooplall-912b52335/) |
| Nico Theron (u23565722) | profile | Fontend | [GitHub](https://github.com/Nico-Theron)|
| Mahadio Tlaka (u23545098) | Hi I’m Mahadio a motivated and responsible computer science student who strives for excellence. I’m creative and driven with a passion for software modelling, front-end development and design! | Fontend | [GitHub](https://github.com/diditlaka) · [LinkedIn](https://www.linkedin.com/in/mahadio-tlaka-419a12393/) |
| Antony van Straten (u24590739) | profile | Fontend | [GitHub](https://github.com/antonyvs05) · [LinkedIn](https://www.linkedin.com/in/antony-van-straten) |
---

##  Quick Resources

| Resource | Link |
|---|:---:|
| Project Board (GitHub) | [View](https://github.com/orgs/COS301-SE-2026/projects/24) |
| Functional & Non-Functional Requirements| [View](./functional_and_nonfunctional_requirements.md) |
| Use Cases | [View](./use_cases.md) |
| Use Case Diagram | [View](./fieldOps-diagrams/use_case_diagram.pdf) |
| Activity Diagram | [View](./fieldOps-diagrams/ActivityDiagramV1.drawio) |
| Partial ER Diagram | [View](./fieldOps-diagrams/fieldOps_er_diagram.drawio.pdf) |

---

<p align="center"> FieldOps Team</p>
