# MPB: From Zero to Running

## 1) Prerequisites
- Docker + Docker Compose
- Node.js LTS
- Yarn Classic (`1.x`)

## 2) Clone and enter repo
```bash
git clone <repo-url>
cd MPB
```

## 3) Install dependencies in all packages
```bash
yarn repo:update
```

## 4) Start infrastructure
```bash
yarn repo:db:up
```

This starts both database containers currently used:
- `postgres` on port `5432`
- `postgres_user` on port `5433`

## 5) Apply Prisma migrations, generate client, and seed demo users
```bash
yarn --cwd mpb_backend db:deploy
yarn --cwd mpb_backend db:generate
yarn --cwd mpb_backend db:seed
```

## 6) Start application services

### Option A: Local processes
```bash
yarn dev
```
- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:3001`

### Option B: Docker backend containers (temporary split routing)
```bash
yarn repo:containers:up
```
- `backend_main` receives API traffic on `:3001`
- `backend_users` runs on `:3002`
- `/api/users` requests are forwarded from `backend_main` to `backend_users`

## Clean rebuild workflow
```bash
yarn repo:rebuild
```

What this does:
1. Deletes generated artifacts and `node_modules`
2. Reinstalls dependencies
3. Resets DB schema with Prisma migrations
4. Regenerates Prisma client

## Useful commands
- `yarn repo:clean`
- `yarn repo:db:down`
- `yarn repo:containers:down`

## Migration policy
Prisma migrations should be committed to the repository. They are required for consistent setup and deployment across environments.
