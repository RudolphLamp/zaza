# MPB Services – Fault Logging and Tracking System

## Project Introduction

- **Team Name**: MPB Services
- **Goal**:  Focused on enabling efficient fault reporting and tracking for municipal services.
    - Digital fault logging with automated reference generation
    - GPS-based location tagging and image uploads
    - Real-time fault tracking and status updates
    - Integration with Dispatch for work order conversion

---

## Documentation Links

- **Github Project Board**: [Services Project Board](https://github.com/orgs/COS301-SE-2026/projects/21)
- **Requirements Specification (SRS)**: [View Functional and NF Requirements](./Functional%20+%20NonFunctional%20requirements.pdf), [View Use Case Diagram](./use_case_diagram.png)
- **Design Specification**: [View Wireframes](./Wireframes%20-%20MP.fig), [View Mockups](./Mockups.md)

---

## Team Members and Roles

| Name | Role | GitHub | LinkedIn | Profile Summary |
|------|------|--------|----------|-----------------|
| **Brayden Butler** | Team Lead | [GitHub](https://github.com/Brayden-ux) | [LinkedIn](https://za.linkedin.com/in/brayden-butler-b96591328) | Responsible for integration, task delegation, and coordination with other teams. |
| **Rene Reddy** | Designer | [GitHub](https://github.com/REDD-debug) | [LinkedIn](#) | Focused on UI/UX design for fault logging interface and tracking dashboard. |
| **Kundai Ndemera** | UI Engineer | [GitHub](https://github.com/kundaindemera) | [LinkedIn](#) | Implements frontend components for fault submission and tracking. |
| **Flippie Venter** | UI Engineer | [GitHub](https://github.com/FlipVenter) | [LinkedIn](#) | Works on mobile-responsive interfaces and map integration. |
| **Bandile Mnyandu** | Services Engineer | [GitHub](https://github.com/bandilem-git) | [LinkedIn](#) | Develops backend APIs for fault CRUD operations and status management. |
| **Aaron Kim** | Services Engineer | [GitHub](https://github.com/Ronny-CS) | [LinkedIn](#) | Implements reference number generation and categorization logic. |
| **Neo Bosoga** | Services Engineer | [GitHub](https://github.com/u23591732) | [LinkedIn](#) | Works on image upload handling and GPS location services. |
| **Paul Hofmeyr** | Integration Engineer | [GitHub](https://github.com/PaulHofmeyr) | [LinkedIn](#) | Ensures smooth integration between front and backend - responsible for Swagger documentation. |
| **Nosandiso Mzoneli** | Data Engineer | [GitHub](https://github.com/kikoketchup) | [LinkedIn](#) | Designs and maintains fault database schema and migrations. |
| **Ofentse Modika** | Tester | [GitHub](https://github.com/Ofentse360) | [LinkedIn](#) | Develops test cases and ensures quality through comprehensive testing. |

---

## Github Repository

We make use of a **Mono Repo** and follow the **GitFlow branching strategy** for structured collaborative development.
```
main
└── dev
    └── Services-main
        └── Services-dev
            └── feat/Services-*
```

### Workflow

1. Developers work on `feat/Services-backend` or `feat/Services-frontend`
2. Changes merge into `Services-dev` after peer review
3. Team Lead merges `Services-dev` → `Services-main` → `Developer` → `main`

---

## Project Management

- Issues are made with the correct labels and assigned to individual group members. These issues are attached to the MPB Services Project Board

![projectBoard](./Project%20board.png)

---

### CI/CD
*(To be documented)*

---

## Implementation Progress

### Sprint 1 (Demo 1)
- ✅ Database schema design and migrations
- ✅ Backend API for fault submission (POST `/api/services/faults`)
- ✅ Frontend fault logging interface with category dropdown
- ✅ GPS location capture and manual address entry
- ✅ Image upload component (drag-and-drop)
- ✅ Reference number generation algorithm
- ⏳ Fault tracking dashboard (in progress)
- ⏳ Integration with User authentication
- ⏳ Integration with Dispatch work order conversion

### API Endpoints

![endpoints](./endpoints.png)

### Testing

![testing](./testing.jpeg)

---

## Technology Stack

- **Frontend**: Next.js (App Router), TypeScript, Tailwind CSS, DaisyUI
- **Backend**: Node.js, Express, TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Maps**: Leaflet.js for interactive mapping
- **Image Handling**: (Options being explored)
- **Authentication**: JWT integration with User team
- **Testing**: Jest, 
- **CI/CD**: GitHub Actions

---

## Academic Context
Developed for:

COS 301 – Software Engineering
University of Pretoria
2026

Project Owners:
Dr. Avinash Singh, Mr. Oliver Welsh, Mr. Keith Homan

---