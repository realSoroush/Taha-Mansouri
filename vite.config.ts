import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: { host: '0.0.0.0', port: 4173, allowedHosts: ['terminal.local'] },
  build: {
    rollupOptions: {
      input: {
        home: 'index.html',
        courses: 'courses/index.html',
        customerObjections: 'courses/customer-objections/index.html',
        courseReturn: 'courses/customer-objections/return/index.html',
        customerSegmentation: 'courses/customer-segmentation/index.html',
        segmentationReturn: 'courses/customer-segmentation/return/index.html',
      },
    },
  },
});
