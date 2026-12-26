# Backend Template

The starting point for every back-end project: a NestJS API on PostgreSQL that pairs with
[ocean-FRONTEND](https://github.com/amoree-code/ocean-FRONTEND) and follows the same workflow. It is deliberately neutral:
no authentication, roles, WebSocket or tests, because every project needs something different there.

NestJS 12 · Prisma 7 + PostgreSQL · Zod · TypeScript (strict, ES modules) · Biome · Changesets

## Philosophy

1. **SOLID, without ceremony.** A feature is one flat folder, and each file has one job. The service depends on a repository contract, not on Prisma,
   so changing the storage is one new class and one line in the module.
2. **One schema per shape.** Zod checks the environment and every request, gives the types, and writes the API docs. Nothing is declared twice.
3. **A feature owns its code.** It lives in one folder of `src/modules/`. Code moves to `shared/` only when two real features need it.
4. **Add what you need, when you need it.** [AGENTS.md](AGENTS.md) says where auth, roles, queues and the rest go.
5. **Closed by default.** No origin may call from a browser until it is listed, the API docs exist only in development, and a missing variable stops the start.
6. **Verified, not assumed.** CI checks the types and the lint, and starts the app on a real database.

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
| `pnpm run ci`                                | types, lint and build, in order                                      |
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
  C[example.controller.ts<br/>HTTP, zod shapes] --> S[example.service.ts<br/>the rules]
  S --> R[example.repository.ts<br/>the contract]
  P[example.prisma.repository.ts<br/>the queries] -.->|implements| R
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

Every project starts as its own repository, made from this one. With the [GitHub CLI](https://cli.github.com), change the first line and run the rest as it is:

```bash
NAME=my-app-backend
gh repo create "$NAME" --private --template amoree-code/ocean-BACKEND --clone
cd "$NAME"
git switch -c development                    # all work starts here; a copy has only main
npm pkg set name="$NAME" version=0.0.0       # the first release will be 0.1.0
rm CHANGELOG.md                              # Changesets writes the project's own
cp .env.example .env
pnpm install
```

Without the CLI, choose **Use this template** on GitHub and clone the copy.

Then, once per project:

1. **Features.** Build the first one by copying the shape of `src/modules/example/`, and add its module to `src/app.module.ts`.
2. **Example.** To remove it, delete `src/modules/example/`, its import and name in `src/app.module.ts`, and `Example` and `ExampleStatus` in `prisma/schema.prisma`.
   In a project with no migration of its own yet, delete `prisma/migrations/20261225220734_init/` too; otherwise `pnpm db:migrate` writes the one that drops the table.
3. **Database.** `pnpm db:up`, then `pnpm db:migrate`. Every project uses port 5432, so stop the other project's database first (`pnpm db:down` there).
4. **Frontend.** Its template is [ocean-FRONTEND](https://github.com/amoree-code/ocean-FRONTEND): see "Connect the frontend template".
5. **License.** The copy carries this template's MIT license. For a project that is not open source, delete `LICENSE` and run `npm pkg delete license`.
6. **First changeset.** Run `pnpm changeset`, choose **minor**, and describe the first version. Then commit and `git push -u origin development`.
7. **GitHub settings,** which a copy does not inherit. Allow the `Release` workflow to open its pull request (or Settings → Actions → General):

   ```bash
   gh api -X PUT "repos/{owner}/{repo}/actions/permissions/workflow" \
     -f default_workflow_permissions=read -F can_approve_pull_request_reviews=true
   ```

   In a public repository, also turn on secret scanning and push protection (Settings → Advanced Security).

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
| `release.yml`         | pushes to `main`                                       | Version Packages, then the tag, the GitHub release and the merge back                                 |

GitHub does not start the checks of the Version Packages pull request by itself: open it and choose **Approve workflows to run**.
Hosting is the project's choice; its deploy job goes in `release.yml` after `release`, and runs `pnpm db:deploy` before the new version starts.
The workflow needs one GitHub setting: "Start a new project from this template", step 7.

## License

[MIT](LICENSE) © Ameer Abdulkareem Jabbar Lami
