// Removes the example feature: `pnpm template:remove example`. It deletes the module, its line in
// app.module.ts, its table and its migration. Undo it with git.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

const MODULE = 'src/modules/example';
const MIGRATION = '20261225220734_init';

const run = (command, args) => execFileSync(command, args, { stdio: 'inherit' });
const fail = (message) => {
  console.error(message);
  process.exit(1);
};

/** Fails when the text is gone, so a changed file is noticed instead of half cleaned. */
function cut(file, ...patterns) {
  let source = readFileSync(file, 'utf8');
  for (const pattern of patterns) {
    if (!pattern.test(source)) fail(`${file}: nothing matches ${pattern}`);
    source = source.replace(pattern, '');
  }
  writeFileSync(file, source);
}

if (process.argv[2] !== 'example') fail('Usage: pnpm template:remove example');
if (!existsSync(MODULE)) {
  console.log('example: already removed');
  process.exit(0);
}
// Files are deleted for good, so whatever is not committed yet would be lost.
if (execFileSync('git', ['status', '--porcelain'], { encoding: 'utf8' }).trim()) {
  fail('Commit or stash your changes first, so this can be undone with git.');
}
const migrations = readdirSync('prisma/migrations', { withFileTypes: true });
if (migrations.some((entry) => entry.isDirectory() && entry.name !== MIGRATION)) {
  fail(
    'The project has its own migrations by now. Delete the module and its model by hand, then run\n' +
      '`pnpm db:migrate`: it writes a migration that drops the table.',
  );
}

rmSync(MODULE, { recursive: true });
rmSync(`prisma/migrations/${MIGRATION}`, { recursive: true });
cut('src/app.module.ts', /^import .*example\.module\.js';\n/m, /, ExampleModule/);
cut('prisma/schema.prisma', /\nmodel Example \{[^}]*\n\}\n/, /\nenum ExampleStatus \{[^}]*\n\}\n/);

run('pnpm', ['exec', 'biome', 'check', '--write', 'src']);
run('pnpm', ['typecheck']);
console.log('example: removed. Reset a local database that had it: pnpm exec prisma migrate reset');
