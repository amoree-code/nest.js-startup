# Backend Template

The starting point for every back-end project: a NestJS API on PostgreSQL that pairs with
[ocean-frontend](https://github.com/amoree-code/ocean-frontend) and follows the same workflow. It is deliberately neutral:
no authentication, roles, WebSocket or tests, because every project needs something different there.

NestJS 12 · Prisma 7 + PostgreSQL · Zod · TypeScript (strict, ES modules) · Biome · Changesets

## Philosophy

1. **The business logic does not know its tools.** Use cases depend on a repository they describe themselves; Prisma is one
   implementation of it. Changing the storage is a new class in `infrastructure/` and one line in the module.
2. **One schema per shape.** Zod checks the environment and every request, gives the types, and writes the API docs. Nothing is declared twice.
3. **A feature owns its code.** It lives in one folder of `src/modules/`. Code moves to `shared/` only when two real features need it.
4. **Add what you need, when you need it.** [AGENTS.md](AGENTS.md) says where auth, roles, queues and the rest go.
5. **Closed by default.** No origin may call from a browser until it is listed, the API docs exist only in development, and a missing variable stops the start.
6. **Verified, not assumed.** CI checks the types and the lint, starts the app on a real database, and proves the example can be removed.

## Quick start

Needs Node 22+, pnpm and Docker (or any PostgreSQL).

```bash
pnpm install
cp .env.example .env
pnpm db:up          # PostgreSQL in Docker
pnpm db:migrate     # create the tables
pnpm dev
```

The API answers on `http://localhost:3000/api`, its docs on `http://localhost:3000/api/docs`.

| Command                                  | Purpose                                                              |
| ---------------------------------------- | -------------------------------------------------------------------- |
| `pnpm dev` · `pnpm build` · `pnpm start` | develop · production build · run the build                           |
| `pnpm typecheck` · `pnpm lint`           | read-only checks (`pnpm lint:fix` writes)                            |
| `pnpm db:up` · `pnpm db:down`            | start · stop the local database (its data stays)                     |
| `pnpm db:migrate`                        | write and apply a migration after a change to `prisma/schema.prisma` |
| `pnpm db:deploy`                         | apply the waiting migrations (production)                            |
| `pnpm db:check`                          | fail when the database and the schema differ                         |
| `pnpm db:studio`                         | browse the data                                                      |
| `pnpm ci`                                | types, lint and build, in order                                      |
| `pnpm template:remove example`           | delete the example feature, its table and its migration              |
| `pnpm changeset`                         | record a change (required on every pull request)                     |

| Variable       | Meaning                                                                                            |
| -------------- | -------------------------------------------------------------------------------------------------- |
| `DATABASE_URL` | required, a `postgresql://` URL                                                                    |
| `NODE_ENV`     | `development` opens the API docs and prints readable logs; the default is `production` (JSON logs) |
| `PORT`         | default `3000`                                                                                     |
| `CORS_ORIGINS` | comma-separated origins a browser may call from; none by default                                   |

## How a request travels

```mermaid
flowchart LR
  C[http/<br/>controller + zod schemas] --> U[application/<br/>use case]
  U --> R[domain/<br/>repository contract]
  P[infrastructure/<br/>Prisma repository] -.->|implements| R
  P --> D[(PostgreSQL)]
```

## Connect the frontend template

In its `.env`, keep `VITE_API_URL=http://localhost:5173/api` and set `VITE_API_PROXY_TARGET=http://localhost:3000`.
Then swap the bodies of its `example` services for the axios calls written in their comments. The paths, the list envelope and the error statuses already match:

| Endpoint                                    | Answers                                            |
| ------------------------------------------- | -------------------------------------------------- |
| `GET /api/example?page&perPage&name&status` | `{ items, page, perPage, totalPages, totalItems }` |
| `POST /api/example` `{ name }`              | 201 and the new item                               |
| `PUT /api/example/:id` `{ name }`           | the changed item                                   |
| `DELETE /api/example/:id`                   | 204                                                |
| `GET /api/health`                           | 200, or 503 when the database is not reachable     |

An error is always `{ statusCode, message, error }` (an unexpected one has no `error`, and its cause is only in the log).

## Start a new project from this template

1. Create the repository, then its `development` branch: all work starts there.
2. Rename `name` in `package.json`, set `version` to `0.1.0`, and reset `CHANGELOG.md`.
3. Build the first feature by copying the shape of `src/modules/example/`, and add its module to `src/app.module.ts`.
4. Before the first migration of your own, commit and run `pnpm template:remove example`.

## Changes and releases

Every pull request includes a changeset: run `pnpm changeset`, or `pnpm changeset --empty` when nothing user-facing changed.

```mermaid
flowchart LR
  F["feature branch<br/>+ changeset"] -->|pull request, CI| D[development]
  D -->|pull request, CI| M[main]
  M -->|changesets waiting| V["Version Packages<br/>pull request"]
  V -->|merge| R["tag + GitHub release"]
  R -.->|merged back| D
```

| Workflow              | Runs on                                                | Does                                                                                                  |
| --------------------- | ------------------------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| `ci.yml`              | every pull request, pushes to `development` and `main` | types, lint, build, migrations, a real start; a pull request into `main` must come from `development` |
| `changeset-check.yml` | every pull request                                     | fails without a changeset                                                                             |
| `template-remove.yml` | the template repository only                           | the example comes out cleanly                                                                         |
| `release.yml`         | pushes to `main`                                       | Version Packages, then the tag, the GitHub release and the merge back                                 |

GitHub does not start the checks of the Version Packages pull request by itself: open it and choose **Approve workflows to run**.
Hosting is the project's choice; its deploy job goes in `release.yml` after `release`, and runs `pnpm db:deploy` before the new version starts.
One-time setup per repository: Settings → Actions → General → "Allow GitHub Actions to create and approve pull requests".
