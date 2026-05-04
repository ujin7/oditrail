// 개발 환경 설정
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'OdiTrail',
        short_name: 'OdiTrail',
        description: '경북 역사문화 관광 코스 추천 서비스',
        theme_color: '#1a1a2e',
        background_color: '#ffffff',
        display: 'standalone',
        start_url: '/',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
        ],
      },
    }),
  ],
  // API 프록시 설정
  server: {
    proxy: {
      '/api': {
        target: 'http://apis.data.go.kr',
        changeOrigin: true,
        rewrite: path => path.replace(/^\/api/, '/B551011'),
      },
    },
  },
})
