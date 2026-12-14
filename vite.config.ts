import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Preview hostnames are supplied at runtime so they never land in the repo.
// Comma-separated: only these exact hosts are allowed.
const previewHosts = (process.env.PREVIEW_HOST ?? '')
  .split(',')
  .map((h) => h.trim())
  .filter(Boolean);

// GitHub Pages serves a project site under /<repo>/, so a built page needs that
// prefix in its asset paths. The dev server and the tests keep the plain root.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/salvage-union-play-table/' : '/',
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    // Only the exact preview hostname is allowed; no blanket allowance.
    allowedHosts: previewHosts.length ? previewHosts : undefined,
  },
}));
