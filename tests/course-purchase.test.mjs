import test from 'node:test';
import assert from 'node:assert/strict';
import handler from '../api/course-purchase.mjs';

test('checkout binds payment and download to the stored order and buyer', async t => {
  const site = 'https://taha.example';
  const db = 'https://storage.example';
  for (const [key, value] of Object.entries({ COURSE_SITE_URL: site, VITE_SUPABASE_URL: db,
    SUPABASE_SERVICE_ROLE_KEY: 'test', ZARINPAL_MERCHANT_ID: 'test', COURSE_CHECKOUT_ENABLED: 'true' })) {
    const previous = process.env[key];
    process.env[key] = value;
    t.after(() => { if (previous === undefined) delete process.env[key]; else process.env[key] = previous; });
  }
  let row, verified = 0, paid = false, missing = true;
  const authority = 'A00000000000000000000000000000000000';
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    const parsed = new URL(url);
    const body = init.body ? JSON.parse(init.body) : null;
    const path = parsed.pathname;
    if (path.includes('/object/sign/')) return missing ? new Response(null, { status: 404 })
      : Response.json({ signedURL: '/object/sign/course-downloads/customer-objections/guide-v5.pdf?token=test' });
    if (path.endsWith('/request.json')) {
      assert.equal(body.amount, 20000000);
      assert.equal(new URL(body.callback_url).origin, site);
      assert.equal(new URL(body.callback_url).pathname, '/api/course-purchase/');
      return Response.json({ data: { code: 100, authority } });
    }
    if (path.endsWith('/verify.json')) {
      verified++;
      assert.equal(body.amount, row.amount_rial);
      assert.equal(body.authority, authority);
      return Response.json({ data: { code: paid ? 101 : -50, ref_id: 9 } });
    }
    if (path.endsWith('/course_orders')) {
      if (init.method === 'POST') row = { ...body };
      if (init.method === 'PATCH') Object.assign(row, body);
      return Response.json(row ? [row] : []);
    }
    throw new Error('unexpected request');
  });

  async function handle(url, method = 'GET', headers = {}) {
    const out = { headers: {}, code: 0 };
    const res = { setHeader(k, v) { out.headers[k] = v; }, status(v) { out.code = v; return this; },
      json(data) { out.data = data; }, end() {} };
    await handler({ url: '/api/course-purchase?' + url, method, headers }, res);
    return out;
  }
  assert.equal((await handle('action=start', 'POST', { origin: 'https://other.example' })).code, 403);
  assert.equal((await handle('action=start', 'POST', { origin: site })).code, 503);
  assert.equal(row, undefined);
  missing = false;
  const start = await handle('action=start', 'POST', { origin: site });
  assert.equal(start.code, 200);
  const order = '&order=' + start.data.order;
  const cookie = start.headers['Set-Cookie'].split(';')[0];
  assert.equal((await handle('action=download' + order)).code, 404);
  assert.equal((await handle('action=download' + order, 'GET', { cookie })).code, 409);
  assert.equal((await handle('action=callback' + order + '&Status=OK&Authority=wrong')).code, 404);
  assert.equal(verified, 0);
  const callback = 'action=callback' + order + '&Authority=' + authority;
  assert.match((await handle(callback + '&Status=NOK')).headers.Location, /pending$/);
  assert.match((await handle(callback + '&Status=OK')).headers.Location, /pending$/);
  assert.equal(verified, 1);
  paid = true;
  assert.equal((await handle('action=recover' + order, 'POST', { cookie, origin: site })).data.paid, true);
  assert.match((await handle(callback + '&Status=OK')).headers.Location, /paid$/);
  assert.equal(verified, 2);
  assert.equal((await handle('action=download' + order)).code, 404);
  const file = await handle('action=download' + order, 'GET', { cookie: 'preferences=on;' + cookie });
  assert.equal(file.code, 303);
  assert.match(file.headers.Location, /download=customer-objections.pdf$/);
});

test('temporary download is opt-in, GET-only, and signs only the course PDF without a merchant', async t => {
  const env = { VITE_SUPABASE_URL: 'https://storage.example', SUPABASE_SERVICE_ROLE_KEY: 'sb_secret_test',
    ZARINPAL_MERCHANT_ID: undefined, COURSE_EXTERNAL_DOWNLOAD_ENABLED: undefined };
  for (const [key, value] of Object.entries(env)) {
    const previous = process.env[key];
    if (value === undefined) delete process.env[key]; else process.env[key] = value;
    t.after(() => { if (previous === undefined) delete process.env[key]; else process.env[key] = previous; });
  }
  const path = '/object/sign/course-downloads/customer-objections/guide-v5.pdf';
  let signingResult = path + '?token=test';
  const mock = t.mock.method(globalThis, 'fetch', async (url, init) => {
    assert.equal(url, 'https://storage.example/storage/v1' + path);
    assert.equal(JSON.parse(init.body).expiresIn, 120);
    assert.equal(init.headers.apikey, 'sb_secret_test');
    assert.equal(init.headers.Authorization, undefined);
    if (!signingResult) return new Response(null, { status: 404 });
    return Response.json({ signedURL: signingResult });
  });
  async function download(method) {
    const out = { headers: {} };
    const res = { setHeader(k, v) { out.headers[k] = v; }, status(v) { out.code = v; return this; }, json() {}, end() {} };
    await handler({ url: '/api/course-purchase?action=external-download&path=ignored', method, headers: {} }, res);
    return out;
  }
  assert.equal((await download('GET')).code, 404);
  process.env.COURSE_EXTERNAL_DOWNLOAD_ENABLED = 'true';
  assert.equal((await download('POST')).code, 404);
  assert.equal(mock.mock.callCount(), 0);
  const response = await download('GET');
  assert.equal(response.code, 303);
  assert.equal(response.headers.Location, 'https://storage.example/storage/v1' + path + '?token=test&download=customer-objections.pdf');
  assert.equal(response.headers['Cache-Control'], 'private, no-store');
  assert.equal(mock.mock.callCount(), 1);
  const fallback = '/courses/customer-objections/return/?download=unavailable';
  signingResult = path + '?token=';
  assert.equal((await download('GET')).headers.Location, fallback);
  signingResult = undefined;
  assert.equal((await download('GET')).headers.Location, fallback);
});

test('video downloads redirect only to configured HTTPS files and do not need Supabase', async t => {
  const env = {
    VITE_SEGMENTATION_PAYMENT_LINK: 'https://pay.example/course',
    SEGMENTATION_DOWNLOAD_480P_URL: 'https://files.example/480.mp4',
    SEGMENTATION_DOWNLOAD_720P_URL: 'https://files.example/720.mp4',
    VITE_SUPABASE_URL: undefined,
    SUPABASE_SERVICE_ROLE_KEY: undefined,
  };
  for (const [key, value] of Object.entries(env)) {
    const previous = process.env[key];
    if (value === undefined) delete process.env[key]; else process.env[key] = value;
    t.after(() => { if (previous === undefined) delete process.env[key]; else process.env[key] = previous; });
  }
  const fetchMock = t.mock.method(globalThis, 'fetch', () => { throw new Error('Unexpected fetch'); });
  async function call(quality, method = 'GET') {
    const out = { headers: {} };
    const res = { setHeader(k, v) { out.headers[k] = v; }, status(v) { out.code = v; return this; }, json() {}, end() {} };
    await handler({ url: '/api/course-purchase?action=external-video-download&quality=' + quality + '&url=https://other.example', method, headers: {} }, res);
    return out;
  }
  assert.equal((await call('480p')).code, 303);
  assert.equal((await call('480p')).headers.Location, env.SEGMENTATION_DOWNLOAD_480P_URL);
  assert.equal((await call('720p')).headers.Location, env.SEGMENTATION_DOWNLOAD_720P_URL);
  assert.equal((await call('1080p')).code, 400);
  assert.equal((await call('480p', 'POST')).code, 404);
  process.env.SEGMENTATION_DOWNLOAD_720P_URL = 'http://files.example/720.mp4';
  assert.equal((await call('720p')).headers.Location, '/courses/customer-segmentation/return/?download=unavailable');
  delete process.env.VITE_SEGMENTATION_PAYMENT_LINK;
  assert.equal((await call('480p')).code, 404);
  assert.equal(fetchMock.mock.callCount(), 0);
});
