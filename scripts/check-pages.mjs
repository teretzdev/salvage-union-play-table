// Fail when the built page in docs/ does not match the build from the source.
// Run after `npm run build:pages`. Pages serves docs/, so a stale copy ships
// old code.
import { execFileSync } from 'node:child_process';

const run = (args) =>
  execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });

const changed = run(['status', '--porcelain', '--', 'docs']).trim();

if (changed) {
  console.error('docs/ is out of date. Commit the rebuild:');
  console.error(changed);
  process.exit(1);
}

console.log('docs/ matches the source.');
