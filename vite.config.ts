import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  base: '/orbit-sync/',
  plugins: [react()],
})
