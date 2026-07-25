import { existsSync } from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { startServer } from './serve.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const buildScript = path.join(root, 'scripts', 'build.mjs');
const tailwindCli = path.join(root, 'node_modules', '@tailwindcss', 'cli', 'dist', 'index.mjs');

if (!existsSync(tailwindCli)) {
  console.error('Tailwind CLI is not installed. Run "npm install" once, then run "npm run dev" again.');
  process.exit(1);
}

const generated = spawnSync(process.execPath, [buildScript], {
  cwd: root,
  stdio: 'inherit'
});
if (generated.status !== 0) process.exit(generated.status || 1);

const compiled = spawnSync(process.execPath, [
  tailwindCli,
  '-i', 'src/css/input.css',
  '-o', 'public/assets/css/site.css'
], {
  cwd: root,
  stdio: 'inherit'
});
if (compiled.status !== 0) process.exit(compiled.status || 1);

const tailwind = spawn(process.execPath, [
  tailwindCli,
  '-i', 'src/css/input.css',
  '-o', 'public/assets/css/site.css',
  '--watch'
], {
  cwd: root,
  stdio: 'inherit'
});

const server = startServer();

function shutdown(exitCode = 0) {
  if (!tailwind.killed) tailwind.kill();
  server.close(() => process.exit(exitCode));
  setTimeout(() => process.exit(exitCode), 500).unref();
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));
tailwind.on('error', (error) => {
  console.error('Could not start Tailwind watch mode:', error.message);
  shutdown(1);
});
tailwind.on('exit', (code, signal) => {
  if (!signal && code) shutdown(code);
});
