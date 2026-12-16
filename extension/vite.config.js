import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: './', // relative asset paths so the built page works inside the extension
  server:{
    port: 5150,
    proxy: {
      '/users': 'http://127.0.0.1:8000',
    },
  },
})
