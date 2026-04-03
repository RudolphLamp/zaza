# MPB Frontend

This folder contains a Next.js app (App Router) that consumes the backend APIs. Tailwind CSS and DaisyUI are included for styling.

Quick start - run locally
-------------------------

1) Install Node (use `nvm` as recommended in the backend README)

2) Install dependencies and run

```bash
cd mpb_frontend
yarn install
yarn dev
# opens at http://localhost:3000 by default
```

Generating TypeScript types from backend OpenAPI
------------------------------------------------

This frontend uses generated OpenAPI types for some helpers (see `src/lib/api/schema.d.ts`). To regenerate types:

```bash
cd mpb_frontend
# install the generator if needed
yarn add -D openapi-typescript

# backend must be running to serve /openapi.json
yarn generate:api
```

Environment
-----------

- The frontend can read an optional `BACKEND_URL` env var to target a non-default backend. Set it in `.env.local` if needed.

Notes
-----

- The repo includes a typed helper at `app/users/api/api.ts` that uses the generated `schema.d.ts` types. If you change backend routes or schemas, re-run `yarn generate:api`.
- If you prefer `npm` instead of `yarn`, replace `yarn` commands with `npm` equivalents.

Cypress user-flow tests
-----------------------

- Run all user-flow Cypress specs:

```bash
cd mpb_frontend
yarn cypress:run
```

- The suite now only runs `cypress/e2e/*.e2e.cy.ts` specs (project user-flow tests), not Cypress scaffold examples.
- `cypress.env.json` is optional. If you need to override admin credentials locally, add:

```json
{
  "ADMIN_PASSWORD": "your-admin-password"
}
```

- Login Cypress tests stub reCAPTCHA in test code; production login behavior is unchanged and still requires reCAPTCHA when a site key is configured.
