import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import inject from '@rollup/plugin-inject'
import vitePluginWasm from 'vite-plugin-wasm'
import stdLibBrowser from 'node-stdlib-browser'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    vitePluginWasm(),
    inject({
      global: 'globalThis',
      process: 'process',
      Buffer: ['buffer', 'Buffer'],
    }),
  ],
  resolve: {
    alias: {
      ...stdLibBrowser,
      'symbol-crypto-wasm-node': 'symbol-crypto-wasm-web',
      // Fix globalThis polyfill issue
      'globalThis': 'globalThis',
    },
  },
  optimizeDeps: {
    esbuildOptions: {
      target: 'esnext',
      define: {
        global: 'globalThis'
      }
    },
    include: ['buffer', 'process'],
  },
  build: {
    target: 'esnext',
    rollupOptions: {
      output: {
        manualChunks: {
          'symbol-sdk': ['symbol-sdk'],
        },
      },
    },
  },
  define: {
    global: 'globalThis',
  },
})