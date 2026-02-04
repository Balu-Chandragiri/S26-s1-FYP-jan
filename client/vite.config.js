import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Enable React Automatic JSX Runtime globally so individual files
// do not need `import React` for JSX
export default defineConfig({
  plugins: [
    react({ jsxRuntime: 'automatic' })
  ],
  esbuild: {
    jsx: 'automatic'
  },
  server: {
    host: '0.0.0.0',  // Expose to local network
    port: 5176,
  }
})
