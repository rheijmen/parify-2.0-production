import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { vercelToolbar } from '@vercel/toolbar/plugins/vite'
import { fileURLToPath } from 'node:url'

export default defineConfig({
  plugins: [vue(), vercelToolbar()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  // Expose env vars to browser via envPrefix
  envDir: '/vercel/share',
  envPrefix: ['VITE_', 'NEXT_PUBLIC_'],
  define: {
    // Injected at build time — shows exact deploy moment on the Demo page.
    __BUILD_TIME__: JSON.stringify(new Date().toISOString()),
  },
})
