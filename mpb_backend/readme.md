# MPB Backend

This backend service is built with **Express.js** and **TypeScript**. It serves APIs under `/api`, exposes the OpenAPI JSON at `/openapi.json`, and provides an interactive Swagger UI at `/api-docs`.

What’s in this folder
---------------------

- Source: TypeScript Express app that mounts modular routers under `/api`.
- OpenAPI assembly: per-module swagger fragments are merged and served as JSON.

Quick start — run locally
-------------------------

1) Install Node (recommended: use `nvm`)

macOS / Linux (recommended using nvm):

```bash
curl -fsSL https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.5/install.sh | bash
source ~/.nvm/nvm.sh
nvm install --lts
```

Windows (recommended using nvm-windows):

- Install nvm-windows: https://github.com/coreybutler/nvm-windows
- Then: `nvm install lts` and `nvm use lts`

2) Install Yarn (or use npm/corepack)

macOS (Homebrew):

```bash
brew install yarn
```

Ubuntu / Debian:

```bash
sudo apt update
sudo apt install yarn
```

Arch Linux:

```bash
sudo pacman -S yarn
```

Windows:

- Use the official installer: https://classic.yarnpkg.com/en/docs/install#windows-stable

Alternative (use corepack with recent Node):

```bash
corepack enable
corepack prepare yarn@stable --activate
```

3) Install dependencies and run

```bash
cd mpb_backend
yarn install
yarn dev
# server default: http://localhost:3001
```

4) Running prisma studio

cd mpb_backend

starts DB containers (from repo root compose file): docker compose -f ../docker-compose.yml up -d postgres postgres_user
stops containers (from repo root compose file): docker compose -f ../docker-compose.yml down

docker ps (this is to check if the docker engine is running)

Database GUI:
npx prisma studio --config=src/prisma.config.ts

What you should see : http://localhost:51212/

Endpoints and documentation
---------------------------

- API base: `http://localhost:3001/api`
- Swagger UI: `http://localhost:3001/api-docs`
- OpenAPI JSON: `http://localhost:3001/openapi.json` (used by frontend type generation)

Generating frontend types from OpenAPI
------------------------------------

When the backend is running you can generate TypeScript types for the frontend by hitting the OpenAPI JSON. From the frontend folder:

```bash
cd ../mpb_frontend
yarn install
yarn add -D openapi-typescript
yarn generate:api
```

This writes `src/lib/api/schema.d.ts` in the frontend which is used by a typed `users` helper.

Environment and configuration
-----------------------------

- Copy `.env.example` (at repo root) to `.env` and set values as needed.
- Common vars: `PORT`, `NODE_ENV`, and any service-specific credentials.

Notes
-----

- If you add or remove API routes, re-run the frontend generation step to keep types in sync.
- If you want, I can add an `ENVIRONMENT.md` or a simple `Makefile`/npm script to automate type generation and running both servers.
