import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
      '@app/sdk': path.resolve(__dirname, './shims/app-sdk.ts'),
      '@app/blobs': path.resolve(__dirname, './shims/app-blobs.ts'),
    },
  },
  server: { port: 5000, host: '0.0.0.0' },
})
