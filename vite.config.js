import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// On GitHub Pages the app is served from /<repo>/, so assets need that base
// path. The Actions workflow sets GITHUB_PAGES=true at build time. Anywhere
// else (local dev, Vercel) the base stays at root.
const base = process.env.GITHUB_PAGES ? '/clinical-trials-dashboard/' : '/';

export default defineConfig({
  base,
  plugins: [react()],
});
