import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { nodePolyfills } from 'vite-plugin-node-polyfills'
import { dotenvMockPlugin } from './vite-plugins/dotenv-mock'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    // Must be before nodePolyfills to intercept dotenv imports
    dotenvMockPlugin(),
    nodePolyfills({
      // Whether to polyfill `node:` protocol imports.
      protocolImports: true,
      // Include specific polyfills needed for Story Protocol SDK
      include: ['buffer', 'stream', 'crypto', 'util', 'process'],
      // Include process polyfills
      globals: {
        Buffer: true,
        global: true,
        process: true,
      },
    }),
  ],
  define: {
    'process.env': {},
    global: 'globalThis',
    // Mock dotenv for browser - it's a Node.js module and shouldn't be used in browser
    'require("dotenv")': '{}',
    'require("dotenv/config")': '{}',
  },
  resolve: {
    alias: {
      // Polyfill for 'path' module
      path: 'path-browserify',
      // Ensure buffer is resolved correctly
      buffer: 'buffer',
      // Mock dotenv - it's a Node.js module and shouldn't be used in browser
      dotenv: './src/lib/dotenv-mock.ts',
    },
  },
  optimizeDeps: {
    esbuildOptions: {
      define: {
        global: 'globalThis',
      },
    },
    include: ['buffer', 'stream-browserify'],
    // Allow Story Protocol SDK to be optimized, but dotenv will be replaced by our plugin
  },
  build: {
    rollupOptions: {
      external: (id) => {
        // Externalize dotenv and fs-related modules that shouldn't be bundled
        if (id === 'dotenv' || id.startsWith('dotenv/')) {
          return true;
        }
        return false;
      },
    },
    commonjsOptions: {
      // Transform dotenv imports to no-ops in browser
      transformMixedEsModules: true,
    },
  },
})
