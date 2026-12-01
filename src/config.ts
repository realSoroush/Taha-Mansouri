/// <reference types="vite/client" />

function parseHttpsUrl(value: string | undefined) {
  try {
    const url = new URL(value ?? '');
    return url.protocol === 'https:' && !url.username && !url.password ? url : null;
  } catch {
    return null;
  }
}

export function httpsHref(value: string | undefined) {
  return parseHttpsUrl(value)?.href ?? '';
}

const rawUrl = (import.meta.env.VITE_SUPABASE_URL ?? '').trim();
const base = rawUrl.includes('YOUR_') ? null : parseHttpsUrl(rawUrl);
const url = base && base.pathname === '/' && !base.search && !base.hash ? base.origin : '';
const key = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? '').trim();

export const supabaseConfig = { url, key };
export const formConfigured = Boolean(url && key && key !== 'YOUR_PUBLISHABLE_KEY');

// Public bucket and object path are intentionally stable. No signed URL expires.
export function heroVideoUrl(bucket: string, objectPath: string) {
  if (!url) return '';
  return `${url}/storage/v1/object/public/${encodeURIComponent(bucket)}/${objectPath.split('/').map(encodeURIComponent).join('/')}`;
}
