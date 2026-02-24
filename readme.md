**MPB Prototype — Monorepo Overview**

This repository contains a small prototype with a Node/Express backend and a Next.js frontend. The project is organized to make local development and OpenAPI-driven type generation straightforward.

- **Root**: project orchestration and global notes
- **mpb_backend/**: Express + TypeScript backend, serves OpenAPI JSON at `/openapi.json` and Swagger UI at `/api-docs`
- **mpb_frontend/**: Next.js (App Router) frontend, Tailwind + DaisyUI styles, consumes backend APIs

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

Notes and next steps
--------------------

- The repo purpose is to demonstrate an Express backend with OpenAPI and a Next.js frontend that can consume typed API definitions. If you want CI to regenerate types automatically, I can add a make/npm script and CI step.

If you want more detail in any README (per-service environment variables, Docker, or CI), tell me which area to expand.