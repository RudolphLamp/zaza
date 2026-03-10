**MPB Prototype - Monorepo Overview**

This repository contains a small prototype with a Node/Express backend and a Next.js frontend. The project is organized to make local development and OpenAPI-driven type generation straightforward.

For a full clean bootstrap guide, see `SETUP_FROM_ZERO.md`.

- **Root**: project orchestration and global notes
- **mpb_backend/**: Express + TypeScript backend, serves OpenAPI JSON at `/openapi.json` and Swagger UI at `/api-docs`
- **mpb_frontend/**: Next.js (App Router) frontend, Tailwind + DaisyUI styles, consumes backend APIs

Monorepo helper commands
------------------------

Run these from the repository root:

- `yarn repo:update` - install/update dependencies in root + backend + frontend
- `yarn repo:clean` - remove generated folders (`node_modules`, backend `dist`, Prisma generated client, frontend `.next`)
- `yarn repo:db:up` - start both current database containers (`postgres`, `postgres_user`)
- `yarn repo:db:reset` - reset Prisma DB and regenerate Prisma client
- `yarn --cwd mpb_backend db:seed` - run Prisma seed data (roles, permissions, demo users)
- `yarn repo:containers:up` - start both DB containers and both backend containers (`backend_main`, `backend_users`)
- `yarn repo:rebuild` - full clean + reinstall + DB reset

Migrations in version control
-----------------------------

Yes - Prisma migrations should be committed to the repo. They are the canonical history needed for reproducible environments and safe deploys.

Quick start
-----------

1. Start the backend

```bash
cd mpb_backend
yarn install
yarn dev
# backend runs on http://localhost:3001 by default
```

2. Start the frontend (in a separate terminal)

```bash
cd mpb_frontend
yarn install
yarn dev
# frontend runs on http://localhost:3000 by default
```

3. Open the app and API docs

- Frontend: http://localhost:3000
- Backend Swagger UI: http://localhost:3001/api-docs
- Raw OpenAPI JSON (used by the frontend type generator): http://localhost:3001/openapi.json

Generating TypeScript types from OpenAPI
--------------------------------------

The frontend contains a helper script that uses `openapi-typescript` to generate types from the backend OpenAPI JSON. From `mpb_frontend` run:

```bash
# install openapi-typescript (if not installed globally)
yarn add -D openapi-typescript

# generate types (expects backend running and serving /openapi.json)
yarn generate:api
```

This writes `src/lib/api/schema.d.ts` in the frontend (used by the `users` typed helper).

Environment
-----------

- See `.env.example` at the repo root for env var names used by the backend or frontend.
- Common vars: BACKEND_URL (used by frontend helpers when present)

Testing
-----------

```bash
yarn test
# Will run test defined in mpb_backend/tests/
```

