import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // AI-assisted - see AI-USAGE.md #1
  server: {
    port: 5173,
    // In development, /api requests are forwarded to the Express server.
    proxy: {
      '/api': 'http://localhost:3001',
    },
  },
  // Vitest settings for the frontend tests (npm test).
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.js',
  },
})
