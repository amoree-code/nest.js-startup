import { existsSync } from 'node:fs';
import { defineConfig } from 'prisma/config';

if (existsSync('.env')) process.loadEnvFile();

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  // Empty is fine for `prisma generate` (a build has no database); the db commands then fail with a clear message.
  datasource: { url: process.env.DATABASE_URL ?? '' },
});
