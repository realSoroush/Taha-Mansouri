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
  const file = await handle('action=download' + order, 'GET', { cookie });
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
  let fail = false;
  const mock = t.mock.method(globalThis, 'fetch', async (url, init) => {
    assert.equal(url, 'https://storage.example/storage/v1' + path);
    assert.equal(JSON.parse(init.body).expiresIn, 120);
    assert.equal(init.headers.apikey, 'sb_secret_test');
    assert.equal(init.headers.Authorization, undefined);
    if (fail) return new Response(null, { status: 404 });
    return Response.json({ signedURL: path + '?token=test' });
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
  fail = true;
  assert.equal((await download('GET')).headers.Location, '/courses/customer-objections/return/?download=unavailable');
});

test('hosted video uses only its own payment URL, signs the fixed MP4, and needs no merchant or order', async t => {
  const env = {
    VITE_SUPABASE_URL: 'https://storage.example',
    SUPABASE_SERVICE_ROLE_KEY: 'sb_secret_test',
    VITE_SEGMENTATION_PAYMENT_LINK: undefined,
    ZARINPAL_MERCHANT_ID: undefined,
    COURSE_SITE_URL: undefined,
    COURSE_EXTERNAL_DOWNLOAD_ENABLED: undefined,
  };
  for (const [key, value] of Object.entries(env)) {
    const previous = process.env[key];
    if (value === undefined) delete process.env[key]; else process.env[key] = value;
    t.after(() => { if (previous === undefined) delete process.env[key]; else process.env[key] = previous; });
  }

  const path = '/object/sign/course-videos/customer-segmentation/Customer_Segmentation_Course_';
  let quality = '480p';
  let fail = false;
  const storage = t.mock.method(globalThis, 'fetch', async (url, init) => {
    assert.equal(url, 'https://storage.example/storage/v1' + path + quality + '.mp4');
    assert.equal(JSON.parse(init.body).expiresIn, 3600);
    assert.equal(init.headers.apikey, 'sb_secret_test');
    return fail ? new Response(null, { status: 404 }) : Response.json({ signedURL: path + quality + '.mp4?token=temporary' });
  });
  async function call(method = 'GET', suffix = '') {
    const out = { headers: {} };
    const res = { setHeader(k, v) { out.headers[k] = v; }, status(v) { out.code = v; return this; },
      json(data) { out.data = data; } };
    await handler({ url: '/api/course-purchase?action=external-video&path=ignored' + suffix, method, headers: {} }, res);
    return out;
  }
  assert.equal((await call()).code, 404);
  process.env.VITE_SEGMENTATION_PAYMENT_LINK = 'http://pay.example/video';
  assert.equal((await call()).code, 404);
  process.env.VITE_SEGMENTATION_PAYMENT_LINK = 'https://pay.example/video';
  assert.equal((await call('POST')).code, 404);
  assert.equal(storage.mock.callCount(), 0);
  const video = await call();
  assert.equal(video.code, 200);
  assert.equal(video.headers['Cache-Control'], 'private, no-store');
  assert.equal(video.data.url, 'https://storage.example/storage/v1' + path + '480p.mp4?token=temporary');
  assert.equal((await call('GET', '&quality=1080p')).code, 400);
  quality = '720p';
  assert.equal((await call('GET', '&quality=720p')).data.url, 'https://storage.example/storage/v1' + path + '720p.mp4?token=temporary');
  fail = true;
  assert.deepEqual((await call('GET', '&quality=720p')).data, { error: 'unavailable' });
});
