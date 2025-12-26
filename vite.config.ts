import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    // Keep 'lucide-react' in 'exclude' if you want to prevent pre-bundling
    exclude: ['lucide-react'], 
    
    // ✅ Include these packages to force Vite to correctly process and bundle them
    // This resolves the "does not provide an export" errors for tsparticles
    include: [
      'react-tsparticles',
      '@tsparticles/all'
    ],
  },
});