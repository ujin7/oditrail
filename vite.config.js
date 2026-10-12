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
        description: '경주 역사문화 관광 코스 추천 서비스',
        theme_color: '#1a1a2e',
        background_color: '#ffffff',
        display: 'standalone',
        start_url: '/',
        icons: [
          { src: '/pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/pwa-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: [
          'index.html',
          'favicon-32.png',
          'apple-touch-icon.png',
          'pwa-192.png',
          'pwa-512.png',
          'manifest.webmanifest',
          'registerSW.js',
          'assets/index-*.css',
          'assets/index-*.js',
        ],
        runtimeCaching: [
          {
            urlPattern: ({ sameOrigin, request, url }) =>
              sameOrigin &&
              request.destination === 'script' &&
              url.pathname.startsWith('/assets/'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'oditrail-route-chunks',
              expiration: {
                maxEntries: 60,
                maxAgeSeconds: 60 * 60 * 24 * 30,
              },
            },
          },
          {
            urlPattern: ({ sameOrigin, request, url }) =>
              sameOrigin &&
              request.destination === 'image' &&
              url.pathname.startsWith('/assets/'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'oditrail-images',
              expiration: {
                maxEntries: 40,
                maxAgeSeconds: 60 * 60 * 24 * 30,
              },
            },
          },
        ],
      },
    }),
  ],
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
