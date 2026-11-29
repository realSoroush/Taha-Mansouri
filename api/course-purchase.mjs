import { createHash, randomBytes, randomUUID } from 'node:crypto';
import product from '../src/customer-objections.json' with { type: 'json' };

const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;
const authorityPattern = /^[A-Za-z0-9]{20,80}$/;
const pdfObject = 'course-downloads/customer-objections/guide-v5.pdf';
const videoObjects = new Map(['480p', '720p'].map(quality => [quality, 'course-videos/customer-segmentation/Customer_Segmentation_Course_' + quality + '.mp4']));
const apiRoot = 'https://api.zarinpal.com/pg/v4/payment/';
const hash = token => createHash('sha256').update(token).digest('hex');
const cookieName = id => '__Host-taha-order-' + id;
const resultUrl = (id, result) => '/courses/' + product.slug + '/?order=' + id + '&result=' + result;

async function request(url, init) {
  const response = await fetch(url, { ...init, redirect: 'error', signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw Object.assign(new Error('UPSTREAM'), { status: response.status });
  return response.json();
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('Referrer-Policy', 'no-referrer');
  const send = (status, data) => res.status(status).json(data);
  const redirect = url => { res.setHeader('Location', url); res.status(303).end(); };
  const route = new URL(req.url, 'https://internal.invalid').searchParams;
  const action = route.get('action');
  const id = route.get('order') ?? '';
  const rawOrigin = process.env.COURSE_SITE_URL?.trim();
  const db = process.env.VITE_SUPABASE_URL?.trim().replace(/\/+$/, '');
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  const merchant = process.env.ZARINPAL_MERCHANT_ID?.trim();
  const enabled = process.env.COURSE_CHECKOUT_ENABLED === 'true';
  const temporaryDownload = action === 'external-download';
  const hostedVideo = action === 'external-video';
  const videoObject = hostedVideo ? videoObjects.get(route.get('quality') ?? '480p') : undefined;
  if (hostedVideo) {
    if (!videoObject) return send(400, { error: 'quality' });
    // Same hosted-link model as the PDF: a return visit is not proof of payment.
    // Use the same environment variable for the public purchase link and delivery.
    let link;
    try { link = new URL(process.env.VITE_SEGMENTATION_PAYMENT_LINK ?? ''); } catch { /* Disabled. */ }
    if (req.method !== 'GET' || link?.protocol !== 'https:' || link.username || link.password) {
      return send(404, { error: 'unavailable' });
    }
  }
  if (temporaryDownload && (req.method !== 'GET' || process.env.COURSE_EXTERNAL_DOWNLOAD_ENABLED !== 'true')) {
    return send(404, { error: 'unavailable' });
  }
  const downloadUnavailable = (reason, status) => {
    console.warn('[course-download]', { reason, status });
    return redirect('/courses/' + product.slug + '/return/?download=unavailable');
  };
  if (temporaryDownload && (!db || !key)) return downloadUnavailable('missing-storage-config');
  if (!db || !key || (!temporaryDownload && !hostedVideo && (!merchant || !rawOrigin))) return send(503, { error: 'unavailable' });
  try {
    const tables = db + '/rest/v1/course_orders';
    const common = { apikey: key, ...(key.startsWith('sb_secret_') ? {} : { Authorization: 'Bearer ' + key }), 'Content-Type': 'application/json' };
    const dbCall = (url, method, body) => request(url, {
      method, headers: { ...common, Prefer: 'return=representation' },
      body: body ? JSON.stringify(body) : undefined,
    });
    const gateway = (name, params) => request(apiRoot + name + '.json', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ merchant_id: merchant, ...params }),
    });
    async function signAsset() {
      const object = hostedVideo ? videoObject : pdfObject;
      const path = await request(db + '/storage/v1/object/sign/' + object, {
        method: 'POST', headers: common, body: JSON.stringify({ expiresIn: hostedVideo ? 3600 : 120 }),
      });
      if (typeof path.signedURL !== 'string' || !path.signedURL.startsWith('/object/sign/' + object + '?')) throw new Error('SIGNING');
      return db + '/storage/v1' + path.signedURL + (hostedVideo ? '' : '&download=customer-objections.pdf');
    }

    // Explicitly public in temporary hosted-link mode; never accepts a path from the browser.
    if (temporaryDownload) return redirect(await signAsset());
    if (hostedVideo) return send(200, { url: await signAsset() });

    const origin = new URL(rawOrigin);
    if (origin.protocol !== 'https:' || origin.username || origin.password) throw new Error('CONFIG');

    if (action === 'start' && req.method === 'POST') {
      if (req.headers.origin !== origin.origin) return send(403, { error: 'origin' });
      if (!enabled) return send(503, { error: 'unavailable' });
      // Do not start a paid order if the private deliverable is missing.
      await signAsset();
      const orderId = randomUUID();
      const token = randomBytes(32).toString('hex');
      const amount = product.priceToman * 10;
      await dbCall(tables, 'POST', {
        id: orderId, product_slug: product.slug, buyer_token_hash: hash(token), amount_rial: amount,
      });
      const callback = new URL('/api/course-purchase', origin);
      callback.searchParams.set('action', 'callback');
      callback.searchParams.set('order', orderId);
      const { data } = await gateway('request', { amount, callback_url: callback.href, description: product.title });
      if (data?.code !== 100 || typeof data.authority !== 'string' || !authorityPattern.test(data.authority)) throw new Error('REQUEST');
      const saved = await dbCall(tables + '?id=eq.' + orderId, 'PATCH', { authority: data.authority });
      if (saved.length !== 1) throw new Error('ORDER');
      res.setHeader('Set-Cookie', cookieName(orderId) + '=' + token + '; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=31536000');
      return send(200, { order: orderId, gateway: 'https://www.zarinpal.com/pg/StartPay/' + data.authority });
    }

    if (!uuid.test(id)) return send(404, { error: 'order' });
    if (!((req.method === 'GET' && ['callback', 'status', 'download'].includes(action)) ||
      (req.method === 'POST' && action === 'recover'))) return send(405, { error: 'method' });
    if (action === 'recover' && req.headers.origin !== origin.origin) return send(403, { error: 'origin' });
    const orderUrl = tables + '?id=eq.' + id + '&product_slug=eq.' + product.slug;
    const [order] = await dbCall(orderUrl, 'GET');
    if (!order) return send(404, { error: 'order' });
    if (action === 'callback') {
      if (!order.authority || route.get('Authority') !== order.authority) return send(404, { error: 'order' });
      if (route.get('Status') !== 'OK') return redirect(resultUrl(id, order.paid_at ? 'paid' : 'pending'));
    } else {
      const token = (req.headers.cookie ?? '').split('; ').find(pair => pair.startsWith(cookieName(id) + '='))?.split('=')[1];
      if (!token || !/^[a-f0-9]{64}$/.test(token) || hash(token) !== order.buyer_token_hash) return send(404, { error: 'order' });
    }

    if ((action === 'callback' || action === 'recover') && !order.paid_at && order.authority) {
      const { data } = await gateway('verify', { amount: order.amount_rial, authority: order.authority });
      if (data?.code === 100 || data?.code === 101) {
        const updated = await dbCall(orderUrl + '&paid_at=is.null', 'PATCH', {
          paid_at: new Date().toISOString(), payment_ref: data.ref_id == null ? null : String(data.ref_id),
        });
        if (!updated.length) {
          const [again] = await dbCall(orderUrl, 'GET');
          if (!again?.paid_at) throw new Error('VERIFY_PERSIST');
        }
        order.paid_at = true;
      }
    }

    if (action === 'callback') return redirect(resultUrl(id, order.paid_at ? 'paid' : 'pending'));
    if (action === 'download') {
      if (!order.paid_at) return send(409, { error: 'unpaid' });
      return redirect(await signAsset());
    }
    return send(200, { paid: Boolean(order.paid_at) });
  } catch (error) {
    if (hostedVideo) {
      console.warn('[course-video]', { reason: 'storage-signing', status: error.status });
      return send(503, { error: 'unavailable' });
    }
    if (temporaryDownload) return downloadUnavailable(error.message === 'SIGNING' ? 'invalid-signing-response' : 'storage-request', error.status);
    if (req.method === 'GET' && action === 'callback' && uuid.test(id)) return redirect(resultUrl(id, 'pending'));
    return send(503, { error: 'unavailable' });
  }
}
