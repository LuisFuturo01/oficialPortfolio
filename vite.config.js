import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
  registerType: 'autoUpdate',
  workbox: {
    // La versión nueva toma el control apenas se instala (evita servir una app vieja sin rutas nuevas)
    skipWaiting: true,
    clientsClaim: true,
    cleanupOutdatedCaches: true,
    // Las demos de /demos son páginas aparte: ni se precargan ni se reemplazan por la app
    globIgnores: ['demos/**'],
    navigateFallbackDenylist: [/^\/demos(\/|$)/],
    // Capturas, miniaturas y certificados: se guardan al verlos y la próxima visita carga al instante
    runtimeCaching: [
      {
        urlPattern: ({ url }) => /^\/(thumbs|projects|certificates)\/.*\.webp$/.test(url.pathname) || url.pathname === '/profile.webp',
        handler: 'CacheFirst',
        options: { cacheName: 'imagenes', expiration: { maxEntries: 600, maxAgeSeconds: 60 * 60 * 24 * 30 } },
      },
      {
        urlPattern: ({ url }) => url.origin === 'https://fonts.gstatic.com' || url.origin === 'https://fonts.googleapis.com',
        handler: 'StaleWhileRevalidate',
        options: { cacheName: 'fuentes' },
      },
    ],
  },
  includeAssets: ['favicon.ico', 'robots.txt', 'profile.webp'],
  manifest: {
    name: 'Portafolio Luis Zeballos',
    short_name: 'Luis Zeballos',
    start_url: '/',
    display: 'standalone',
    background_color: '#00381cff',
    icons: [
      {
        src: '/assets/image/profile.jpeg',
        sizes: '192x192',
        type: 'image/jpeg',
      },
      {
        src: '/assets/image/profile.jpeg',
        sizes: '512x512',
        type: 'image/jpeg',
      }
    ]
  }
})

  ]
})
