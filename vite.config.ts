import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Voice clips stay files, never inlined into the JavaScript.
  build: { assetsInlineLimit: (file) => (/\.(mp3|m4a|aac|wav)$/.test(file) ? false : undefined) },
})
