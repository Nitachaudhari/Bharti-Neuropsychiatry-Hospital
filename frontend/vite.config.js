import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: false,
    host: true
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('react') || id.includes('react-dom') || id.includes('react-router-dom')) {
              return 'vendor-react';
            }
            if (id.includes('lucide-react')) {
              return 'vendor-icons';
            }
            return 'vendor-libs';
          }
          if (id.includes('/modules/maps/')) {
            return 'module-maps';
          }
          if (id.includes('/modules/kiei/')) {
            return 'module-kiei';
          }
          if (id.includes('/pages/admin/') || id.includes('/components/admin/')) {
            return 'module-admin';
          }
        }
      }
    },
    chunkSizeWarningLimit: 600
  }
});
