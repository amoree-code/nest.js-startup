import { existsSync } from 'node:fs';
import { z } from 'zod';

if (existsSync('.env')) process.loadEnvFile();

// Every variable the app reads, with its default. Set them in .env (see .env.example).
const envSchema = z.object({
  // Production unless said otherwise: forgetting it must not open the API docs to the public.
  NODE_ENV: z.enum(['development', 'production']).default('production'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  /** Comma-separated origins a browser may call from. Empty: none. */
  CORS_ORIGINS: z
    .string()
    .default('')
    .transform((value) =>
      value
        .split(',')
        .map((origin) => origin.trim())
        .filter(Boolean),
    ),
});

const result = envSchema.safeParse(process.env);

// Names and reasons only: a value may be a secret.
if (!result.success) {
  const lines = result.error.issues.map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`);
  console.error(`Invalid environment variables:\n${lines.join('\n')}\nSet them in .env.`);
  process.exit(1);
}

export const env = result.data;
