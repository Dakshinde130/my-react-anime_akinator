import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  // The app is served from https://<user>.github.io/my-react-anime_akinator/,
  // so assets need that prefix in the production build. `npm run dev` and
  // `npm run preview` still serve from '/'.
  base: process.env.GITHUB_PAGES ? '/my-react-anime_akinator/' : '/',
  plugins: [react()],
})
