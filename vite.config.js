import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  server: { port: 3000, proxy: { '/api': `http://localhost:${process.env.PORT || 5000}` } },
  test: {
    projects: [
      { extends: true, test: { name: 'api', include: ['tests/api.test.js'], environment: 'node', globalSetup: './tests/preparar-bd.js' } },
      { extends: true, test: { name: 'web', include: ['tests/*.test.jsx'], environment: 'jsdom', setupFiles: './tests/preparar-dom.js', testTimeout: 20_000 } },
    ],
  },
});
