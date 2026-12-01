import { createHash, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';
import product from '../src/customer-objections.json' with { type: 'json' };
import video from '../src/customer-segmentation.json' with { type: 'json' };

const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;
const hexToken = /^[a-f0-9]{64}$/;
const authorityPattern = /^[A-Za-z0-9]{20,80}$/;
const pdfObject = 'course-downloads/customer-objections/guide-v5.pdf';
const apiRoot = 'https://api.zarinpal.com/pg/v4/payment/';
const apiPath = '/api/course-purchase/';
const productPath = '/courses/' + product.slug + '/';
const resultUrl = (id, result) => productPath + '?order=' + id + '&result=' + result;
const videoReturn = '/courses/' + video.slug + '/return/';
const pdfReturn = productPath + 'return/';
const unavailable = { error: 'unavailable' };
const orderNotFound = { error: 'order' };
const checkoutMethods = new Map([
  ['start', 'POST'], ['callback', 'GET'], ['status', 'GET'],
  ['recover', 'POST'], ['download', 'GET'],
]);

const hash = token => createHash('sha256').update(token).digest();
const cookieName = id => '__Host-taha-order-' + id;
const send = (res, status, data) => res.status(status).json(data);

function redirect(res, url) {
  res.setHeader('Location', url);
  return res.status(303).end();
}

function httpsUrl(value) {
  try {
    const url = new URL(value ?? '');
    return url.protocol === 'https:' && !url.username && !url.password ? url : null;
  } catch {
    return null;
  }
}

function httpsOrigin(value) {
  const url = httpsUrl(value);
  return url && url.pathname === '/' && !url.search && !url.hash ? url.origin : null;
}

async function request(url, init) {
  const response = await fetch(url, { ...init, redirect: 'error', signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw Object.assign(new Error('UPSTREAM'), { status: response.status });
  return response.json();
}

function storageConfig() {
  const origin = httpsOrigin(process.env.VITE_SUPABASE_URL);
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!origin || !key) return null;
  const headers = { apikey: key, 'Content-Type': 'application/json' };
  if (!key.startsWith('sb_secret_')) headers.Authorization = 'Bearer ' + key;
  return { origin, headers };
}

async function signPdf({ origin, headers }) {
  const { signedURL } = await request(origin + '/storage/v1/object/sign/' + pdfObject, {
    method: 'POST', headers, body: JSON.stringify({ expiresIn: 120 }),
  });
  const expectedPath = '/object/sign/' + pdfObject;
  const url = typeof signedURL === 'string' && signedURL.startsWith(expectedPath + '?')
    ? new URL(origin + '/storage/v1' + signedURL) : null;
  if (!url?.searchParams.get('token') || url.hash) throw new Error('SIGNING');
  url.searchParams.set('download', 'customer-objections.pdf');
  return url.href;
}

function downloadVideo(req, res, quality) {
  if (req.method !== 'GET' || !httpsUrl(process.env.VITE_SEGMENTATION_PAYMENT_LINK)) {
    return send(res, 404, unavailable);
  }
  if (quality !== '480p' && quality !== '720p') return send(res, 400, { error: 'quality' });

  const destination = httpsUrl(quality === '480p'
    ? process.env.SEGMENTATION_DOWNLOAD_480P_URL
    : process.env.SEGMENTATION_DOWNLOAD_720P_URL);
  return redirect(res, destination?.href ?? videoReturn + '?download=unavailable');
}

async function downloadHostedPdf(req, res) {
  if (req.method !== 'GET' || process.env.COURSE_EXTERNAL_DOWNLOAD_ENABLED !== 'true') {
    return send(res, 404, unavailable);
  }

  // This hosted-link mode intentionally allows sharing the download page.
  try {
    const storage = storageConfig();
    if (!storage) throw new Error('MISSING_STORAGE_CONFIG');
    return redirect(res, await signPdf(storage));
  } catch (error) {
    const reason = error.message === 'MISSING_STORAGE_CONFIG' ? 'missing-storage-config'
      : error.message === 'SIGNING' ? 'invalid-signing-response' : 'storage-request';
    console.warn('[course-download]', { reason, status: error.status });
    return redirect(res, pdfReturn + '?download=unavailable');
  }
}

function buyerToken(cookie, id) {
  if (typeof cookie !== 'string') return null;
  const prefix = cookieName(id) + '=';
  const token = cookie.split(';').map(pair => pair.trim()).find(pair => pair.startsWith(prefix))?.slice(prefix.length);
  return typeof token === 'string' && hexToken.test(token) ? token : null;
}

function matchesBuyer(token, order) {
  const saved = order.buyer_token_hash;
  return typeof saved === 'string' && hexToken.test(saved)
    && timingSafeEqual(hash(token), Buffer.from(saved, 'hex'));
}

async function startCheckout(res, { storage, origin, tables, dbCall, gateway }) {
  // Do not start a paid order if the private deliverable is missing.
  await signPdf(storage);
  const id = randomUUID();
  const token = randomBytes(32).toString('hex');
  const amount = product.priceToman * 10;
  await dbCall(tables, 'POST', {
    id, product_slug: product.slug, buyer_token_hash: hash(token).toString('hex'), amount_rial: amount,
  });

  const callback = new URL(apiPath, origin);
  callback.searchParams.set('action', 'callback');
  callback.searchParams.set('order', id);
  const { data } = await gateway('request', { amount, callback_url: callback.href, description: product.title });
  if (data?.code !== 100 || typeof data.authority !== 'string' || !authorityPattern.test(data.authority)) throw new Error('REQUEST');

  const saved = await dbCall(tables + '?id=eq.' + id, 'PATCH', { authority: data.authority });
  if (saved.length !== 1) throw new Error('ORDER');
  res.setHeader('Set-Cookie', cookieName(id) + '=' + token + '; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=31536000');
  return send(res, 200, { order: id, gateway: 'https://www.zarinpal.com/pg/StartPay/' + data.authority });
}

async function confirmPayment({ dbCall, gateway }, orderUrl, order) {
  if (order.paid_at) return true;
  if (!order.authority) return false;

  const { data } = await gateway('verify', { amount: order.amount_rial, authority: order.authority });
  if (data?.code !== 100 && data?.code !== 101) return false;

  const updated = await dbCall(orderUrl + '&paid_at=is.null', 'PATCH', {
    paid_at: new Date().toISOString(), payment_ref: data.ref_id == null ? null : String(data.ref_id),
  });
  if (!updated.length) {
    const [again] = await dbCall(orderUrl, 'GET');
    if (!again?.paid_at) throw new Error('VERIFY_PERSIST');
  }
  return true;
}

async function checkout(req, res, route, action) {
  const method = checkoutMethods.get(action);
  if (!method) return send(res, 404, unavailable);
  if (req.method !== method) {
    res.setHeader('Allow', method);
    return send(res, 405, { error: 'method' });
  }

  const id = route.get('order') ?? '';
  if (action !== 'start' && !uuid.test(id)) return send(res, 404, orderNotFound);

  const storage = storageConfig();
  const origin = httpsOrigin(process.env.COURSE_SITE_URL);
  const merchant = process.env.ZARINPAL_MERCHANT_ID?.trim();
  if (!storage || !origin || !merchant) return send(res, 503, unavailable);
  if (method === 'POST' && req.headers.origin !== origin) return send(res, 403, { error: 'origin' });
  if (action === 'start' && process.env.COURSE_CHECKOUT_ENABLED !== 'true') return send(res, 503, unavailable);

  const tables = storage.origin + '/rest/v1/course_orders';
  const dbCall = (url, method, body) => request(url, {
    method, headers: { ...storage.headers, Prefer: 'return=representation' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const gateway = (name, params) => request(apiRoot + name + '.json', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ merchant_id: merchant, ...params }),
  });

  try {
    if (action === 'start') return await startCheckout(res, { storage, origin, tables, dbCall, gateway });

    const authority = route.get('Authority');
    const token = action === 'callback' ? null : buyerToken(req.headers.cookie, id);
    if (action === 'callback' ? !authority || !authorityPattern.test(authority) : !token) {
      return send(res, 404, orderNotFound);
    }
    const orderUrl = tables + '?id=eq.' + id + '&product_slug=eq.' + product.slug;
    const [order] = await dbCall(orderUrl, 'GET');
    if (!order) return send(res, 404, orderNotFound);

    if (action === 'callback') {
      if (authority !== order.authority) return send(res, 404, orderNotFound);
      const paid = route.get('Status') === 'OK'
        ? await confirmPayment({ dbCall, gateway }, orderUrl, order) : Boolean(order.paid_at);
      return redirect(res, resultUrl(id, paid ? 'paid' : 'pending'));
    }

    if (!matchesBuyer(token, order)) return send(res, 404, orderNotFound);
    if (action === 'download') {
      if (!order.paid_at) return send(res, 409, { error: 'unpaid' });
      return redirect(res, await signPdf(storage));
    }
    const paid = action === 'recover' ? await confirmPayment({ dbCall, gateway }, orderUrl, order) : Boolean(order.paid_at);
    return send(res, 200, { paid });
  } catch {
    return action === 'callback' ? redirect(res, resultUrl(id, 'pending')) : send(res, 503, unavailable);
  }
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('Referrer-Policy', 'no-referrer');
  const route = new URL(req.url, 'https://internal.invalid').searchParams;
  const action = route.get('action');
  if (action === 'external-video-download') return downloadVideo(req, res, route.get('quality'));
  if (action === 'external-download') return downloadHostedPdf(req, res);
  return checkout(req, res, route, action);
}
