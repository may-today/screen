import { reactRouter } from '@react-router/dev/vite'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  envPrefix: 'PUBLIC_',
  // 曲库接口的 CORS 只放行 localhost:3000 和正式域名
  server: { port: 3000 },
  preview: { port: 3000 },
  resolve: { tsconfigPaths: true },
  plugins: [tailwindcss(), reactRouter()],
})
