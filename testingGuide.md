# Testing Guide

This guide reflects the current MPB monorepo setup (`yarn`, Docker Postgres, Prisma, Jest, Cypress).

## Test Stack

- **Backend unit/integration:** Jest + Supertest
- **Frontend unit/component:** Jest + Testing Library
- **End-to-end (E2E):** Cypress

---

## 1) One-time setup

From repo root:

```bash
yarn setup:from-scratch
```

If you need a full fallback reset (clear local history + DB volumes):

```bash
yarn setup:fresh-reset
```

---

## 2) Backend tests

From repo root:

```bash
yarn --cwd mpb_backend test
```

Watch mode:

```bash
yarn --cwd mpb_backend test:watch
```

Coverage:

```bash
yarn --cwd mpb_backend test:coverage
```

---

## 3) Frontend tests

From repo root:

```bash
yarn --cwd mpb_frontend test
```

Watch mode:

```bash
yarn --cwd mpb_frontend test:watch
```

---

## 4) E2E tests (Cypress)

### Interactive mode

Terminal 1 (start app services):

```bash
yarn dev
```

Terminal 2 (open Cypress):

```bash
yarn --cwd mpb_frontend cypress:open
```

### Headless mode

```bash
yarn --cwd mpb_frontend cypress:run
```

---

## 5) Useful commands

Start DB only:

```bash
yarn repo:db:up
```

View DB logs:

```bash
yarn repo:db:logs
```

Open Prisma Studio:

```bash
yarn db:studio
```

---

## Config files in use

- `mpb_backend/jest.config.js`
- `mpb_frontend/jest.config.js`
- `mpb_frontend/jest.setup.ts`
- `mpb_frontend/cypress.config.ts`

---

## Common issues

- **`P1001: Can't reach database server`**
  - Run `yarn repo:db:up` first and retry.
- **Fresh setup, but tables not visible**
  - Ensure migrations exist and run `yarn setup:from-scratch`.
- **Need full local reset**
  - Run `yarn setup:fresh-reset`.
