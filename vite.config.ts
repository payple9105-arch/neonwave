import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  base: process.env.BASE_PATH || '/',
  build: { rollupOptions: { output: { manualChunks: (id: string) => (id.includes('@supabase') ? 'supabase' : id.includes('node_modules/react') ? 'react' : undefined) } } },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'NeonWave', short_name: 'NeonWave', description: 'Crea música con IA',
        theme_color: '#07060f', background_color: '#07060f', display: 'standalone', start_url: '.',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
        ],
      },
    }),
  ],
})
