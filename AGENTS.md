# Rules for AI agents

These rules apply to every AI coding agent working in this template or in a project created from it
(Claude Code, Codex, Cursor, Copilot...). Read [README.md](README.md) for the philosophy, commands and recipes;
this file is the rules. If a rule blocks the task, or the user asks for something that breaks a rule, stop and ask; do not work around it silently.

Stack: NestJS 12 (Express), Prisma 7 + PostgreSQL, zod 4, TypeScript 6 strict with ES modules, Biome, Changesets, pnpm.

## Workflow for every task

1. **Understand.** Read only the files the task touches. Use this file to know where things live.
2. **Branch.** Start from `development` (`feat/…`, `fix/…`, `chore/…`). Never work on `main`.
3. **Plan.** For anything larger than a one-line fix, state a one-line plan first.
4. **Change.** Make the smallest change that solves it, in the place this file says it belongs.
5. **Verify.** Run the Definition of done, and call the endpoint you changed.
6. **Record.** Add a changeset (`pnpm changeset`, or `pnpm changeset --empty` when nothing user-facing changed).
7. **Report.** List what you verified and what you assumed, separately, including the checks you did not run.
8. **Hand off.** Open a pull request, into `development`, only when asked. Never push, merge, force-push or rewrite history without explicit approval.

## Folder structure (do not deviate)

```text
prisma/
├── schema.prisma                 # the tables
└── migrations/                   # written by `pnpm db:migrate`
src/
├── main.ts                       # entry: prefix, security headers, CORS, validation, docs
├── app.module.ts                 # lists the modules
├── env.ts                        # env variables and their defaults (zod-validated)
├── generated/                    # the Prisma client: generated, not committed
├── lib/prisma/                   # PrismaService, the one database client (global)
├── shared/                       # app-wide, feature-agnostic
│   ├── errors/                   # DomainError and its kinds, the filter that maps them to HTTP
│   └── pagination/               # baseQuery, Paginated<T>, paginated(), pageOf()
└── modules/
    ├── health/                   # GET /api/health
    └── <feature>/                # `example/` is the reference (removable)
        ├── domain/               # the entity, and the repository as an abstract class
        ├── application/          # one use case per file: create-example.ts
        ├── infrastructure/       # prisma-example.repository.ts
        ├── http/                 # example.controller.ts, example.schema.ts
        └── example.module.ts     # wires the contract to its implementation
```

| Need                                         | Place                                                                                                       |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| New feature                                  | `src/modules/<feature>/`, plus its module in `app.module.ts`                                                |
| New operation                                | a use case in `application/`, a method in the controller                                                    |
| A query                                      | a method on the feature's repository: contract in `domain/`, code in `infrastructure/`                      |
| A new table or column                        | `prisma/schema.prisma`, then `pnpm db:migrate`                                                              |
| A request or response shape                  | that feature's `http/<feature>.schema.ts`                                                                   |
| A business failure                           | throw a `DomainError` from the use case; a new kind goes in `shared/errors/`, with its status in the filter |
| An outside service (mail, storage, payments) | a contract in the feature's `domain/`, the client in its `infrastructure/`                                  |
| An env variable                              | `src/env.ts` and `.env.example`                                                                             |

Forbidden: other top-level folders under `src/`; `utils/`, `common/` or `helpers/` folders; feature code in `shared/`.
Keep this tree in sync when you add a folder (and tell the user).

## Architecture rules

- **Imports point inward.** `http/` → `application/` → `domain/` ← `infrastructure/`. `domain/` imports no framework (only shared types), and
  `application/` imports nothing from Nest but `@Injectable`. Neither knows Prisma, Express or HTTP.
- **Only `infrastructure/` injects `PrismaService`** (the health check is the one exception). Prisma types never leave it.
- **A contract is an `abstract class`**, not an interface: Nest needs a value to inject by. The module binds it with `{ provide, useClass }`.
- **One use case, one class, one `execute()`.** It holds the rules. A controller only translates: read the input, call one use case, shape the answer.
- **Features never import each other's folders.** When one needs another, export a use case from its module.
- **Several writes that must succeed together** are one repository method with `prisma.$transaction`.
- **Classes that Nest injects are imported as values**, never with `import type`: the type-only form compiles and then fails at start.
- **Relative imports end in `.js`**: these are ES modules.
- **TypeScript** is strict, with unchecked index access on: no `any`, no `@ts-ignore`, no `!` to silence a possible `undefined`. Derive types with `z.infer`.
- **File names** are `kebab-case`, with the kind as a suffix where Nest has one: `.module`, `.controller`, `.service`, `.repository`, `.filter`. Named exports only (config files excepted).
- **Comments** say why, not what. Keep them short, and update them with the code they describe.

## API rules

- Every route is under `/api`. Paths are lowercase nouns, the same ones the frontend calls.
- **Every `@Body`, `@Query` and `@Param` gets a zod schema**: `@Body({ schema: exampleBody })`. The TypeScript type alone checks nothing at runtime.
  Text is trimmed and has a maximum length.
- **Lists** extend `baseQuery` and answer `Paginated<T>`, sorted by something unique at the end (the id). Never return an unbounded list.
- **Responses** are built field by field in a `toResponse`, and declared with `@ApiOkResponse({ standardSchema })`. Never return a database row as it is. Dates are ISO strings.
- **Statuses:** 200, 201 created, 204 deleted, 400 invalid input, 401, 403, 404, 409 conflict, 422 a business rule refused, 503 the database is down.
- **Errors** are `{ statusCode, message, error }`. The frontend shows its own text by status, so a message is for developers: no internals, no personal data.
- The list envelope and the statuses are a contract with the frontend template. Changing one is a breaking change (major).

## Database rules

- Tables and columns are `snake_case` (`@@map`, `@map`), models and fields are not. Ids are `uuid(7)` in a `@db.Uuid` column; times are `@db.Timestamptz(3)`.
- Index what a list filters or sorts by, and every foreign key.
- A migration that was merged is never edited: write a new one. Read the SQL that `pnpm db:migrate` writes before you commit it.
- Never run `prisma migrate reset`, `prisma db push` or a data-losing migration on a database that is not the local one, and ask first even there.
- No raw SQL built from strings: `$queryRaw` with a template only.

## Security

- Secrets live in the environment, never in a file or a log. `.env` is not committed; report its key names, never its values.
- `NODE_ENV` defaults to `production`, `CORS_ORIGINS` to none. Do not loosen a default; set the variable.
- The template has no sign-in: **every route is public** until the project adds one. Say so when you add a route that should not be.

## Adding what the template leaves out

| Need               | Place                                                                                                  |
| ------------------ | ------------------------------------------------------------------------------------------------------ |
| Sign-in, session   | `modules/auth/`, with a guard registered globally so that a route is closed unless it is marked public |
| Roles, permissions | one map in `modules/auth/`, read by a guard                                                            |
| Rate limits        | `@nestjs/throttler` in `app.module.ts`, at the latest together with sign-in                            |
| WebSocket          | a gateway in the feature's `http/` folder, calling the same use cases                                  |
| Background jobs    | a contract in the feature's `domain/`, the queue in its `infrastructure/`                              |
| Hosting            | a `Dockerfile`, and a deploy job in `release.yml`                                                      |

## Generated or protected files

Never edit by hand: `src/generated/`, `pnpm-lock.yaml`, `CHANGELOG.md` (written by Changesets).
`scripts/template-remove.mjs` knows the example's module, model and migration: change them together. CI removes the example and builds the rest.

## Branches, changesets and releases

- **`development`** holds all the work; **`main`** holds released code. Feature branches open their pull request into `development`,
  and `development` opens one into `main` to release. The README has the picture.
- Commits follow the branch words: `feat: add the invoices endpoint`, one purpose per commit.
- Bump guide: **patch** = fix, **minor** = new endpoint or feature, **major** = breaking change to the API, the structure or the rules.
- Do not bump `package.json` versions or edit `CHANGELOG.md` yourself: the `Release` workflow does.

## Definition of done

```bash
pnpm typecheck && pnpm lint && pnpm build
```

Then start the app on the local database and call what you changed: the normal case, invalid input, and a missing record. Report each result, including what you did **not** run.

**Tests are temporary**, as in the frontend template: write a script or spec to verify a change, run it, and delete it before you commit. A project that wants lasting tests adds them and changes this rule.
When you touch the example, also run `pnpm template:remove example` in a scratch clone.

## Working rules

- Do not add a dependency, abstraction layer or file without a concrete need in the current task; say why when you do.
- Do not "fix" unrelated code while changing something. Mention it instead.
- Ask before deleting files or folders, adding a dependency, or changing a rule in this file.
- A change that makes a line in this file or in README.md wrong updates that line in the same commit.
- Never weaken or remove a check or a hook to make a change pass.
