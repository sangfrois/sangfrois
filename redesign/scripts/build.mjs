import fs from 'node:fs/promises';
import { execFileSync } from 'node:child_process';

await fs.rm('dist', { recursive: true, force: true });
await fs.cp('public', 'dist', { recursive: true });
execFileSync(process.execPath, ['scripts/check.mjs', 'dist'], { stdio: 'inherit' });
console.log('Built dist/ — self-hosted assets, no runtime dependencies.');
