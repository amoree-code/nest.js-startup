# backend-template

## 1.0.1

### Patch Changes

- 975e1bb: The template has an MIT license, and the README has the commands that start a new project from it. A project made from the template no longer publishes the template's version as its own first release.

## 1.0.0

### Major Changes

- 9e5db02: The Nest starter is now a backend template that pairs with the frontend one: NestJS 12, Prisma 7 with PostgreSQL, and Zod for the environment, the requests and the API docs. Every feature is one flat folder with a controller, a service, a repository contract, its Prisma repository and the request shapes, and the example shows the pattern. It ships a health check, one error shape, paging, security headers, CORS from the environment, and API docs in development. pnpm and Biome replace npm, bun, ESLint and Prettier. Work goes through a `development` branch, and merging the version pull request publishes a GitHub release.
