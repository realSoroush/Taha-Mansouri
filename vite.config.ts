import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

function isPublicSupabaseKey(key: string) {
  if (!key || key === 'YOUR_PUBLISHABLE_KEY' || key.startsWith('sb_publishable_')) return true;
  const parts = key.split('.');
  if (parts.length !== 3 || parts.some(part => !/^[\w-]+$/.test(part))) return false;
  try {
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
    return payload?.role === 'anon';
  } catch {
    return false;
  }
}

export default defineConfig(({ mode }) => {
  const { VITE_SUPABASE_PUBLISHABLE_KEY } = loadEnv(mode, '.', 'VITE_');
  if (!isPublicSupabaseKey(VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ?? '')) {
    throw new Error('VITE_SUPABASE_PUBLISHABLE_KEY must be a Supabase publishable key or legacy anon key. Server keys must not use a VITE_ variable.');
  }

  return {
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
  };
});
