import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
// import basicSsl from '@vitejs/plugin-basic-ssl'

// https://vitejs.dev/config/
export default defineConfig({
    plugins: [react()], // Removed basicSsl() for mobile device access
    server: {
        port: 3000,
        proxy: {
            '/api': {
                target: 'http://localhost:5000',
                changeOrigin: true,
            }
        }
    },
    build: {
        minify: 'esbuild', // Use esbuild for minification (default in Vite 7.x)
    },
    esbuild: {
        drop: ['console', 'debugger'], // Remove console.* and debugger in production
    },
})
