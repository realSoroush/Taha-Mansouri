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

test('video uses a separate merchant and order, and only a paid video buyer can play', async t => {
  const site = 'https://taha.example';
  const db = 'https://storage.example';
  for (const [key, value] of Object.entries({
    COURSE_SITE_URL: site, VITE_SUPABASE_URL: db, SUPABASE_SERVICE_ROLE_KEY: 'sb_secret_test',
    ZARINPAL_MERCHANT_ID: 'pdf-merchant', ZARINPAL_SEGMENTATION_MERCHANT_ID: 'video-merchant',
    SEGMENTATION_CHECKOUT_ENABLED: 'true', COURSE_EXTERNAL_DOWNLOAD_ENABLED: 'true',
  })) {
    const previous = process.env[key];
    process.env[key] = value;
    t.after(() => { if (previous === undefined) delete process.env[key]; else process.env[key] = previous; });
  }
  const authority = 'A00000000000000000000000000000000001';
  const path = '/object/sign/course-videos/customer-segmentation/course.mp4';
  let row, videoReady = false, signed = 0;
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    const { pathname, searchParams } = new URL(url);
    const body = init.body ? JSON.parse(init.body) : null;
    if (pathname.includes('/object/sign/')) {
      assert.equal(pathname, '/storage/v1' + path);
      assert.equal(body.expiresIn, 3600);
      signed++;
      return videoReady ? Response.json({ signedURL: path + '?token=temporary' }) : new Response(null, { status: 404 });
    }
    if (pathname.endsWith('/request.json')) {
      assert.equal(body.merchant_id, 'video-merchant');
      assert.equal(body.amount, 29000000);
      assert.equal(new URL(body.callback_url).searchParams.get('product'), 'customer-segmentation');
      return Response.json({ data: { code: 100, authority } });
    }
    if (pathname.endsWith('/verify.json')) {
      assert.equal(body.merchant_id, 'video-merchant');
      assert.equal(body.amount, 29000000);
      assert.equal(body.authority, authority);
      return Response.json({ data: { code: 100, ref_id: 12 } });
    }
    if (pathname.endsWith('/course_orders')) {
      if (init.method === 'POST') row = { ...body };
      if (searchParams.get('product_slug') && searchParams.get('product_slug') !== 'eq.' + row.product_slug) return Response.json([]);
      if (init.method === 'PATCH') Object.assign(row, body);
      return Response.json(row ? [row] : []);
    }
    throw new Error('unexpected request');
  });
  const product = '&product=customer-segmentation';
  async function call(query, method = 'GET', headers = {}) {
    const result = { headers: {} };
    const res = { setHeader(k, v) { result.headers[k] = v; }, status(v) { result.code = v; return this; },
      json(data) { result.data = data; }, end() {} };
    await handler({ url: '/api/course-purchase?' + query, method, headers }, res);
    return result;
  }
  assert.equal((await call('action=external-download' + product)).code, 404);
  assert.equal((await call('action=status&product=unknown')).code, 404);
  assert.equal(signed, 0);
  assert.equal((await call('action=start' + product, 'POST', { origin: site })).code, 503);
  assert.equal(row, undefined);
  videoReady = true;
  const start = await call('action=start' + product, 'POST', { origin: site });
  assert.equal(start.code, 200);
  assert.equal(row.product_slug, 'customer-segmentation');
  const order = '&order=' + start.data.order;
  const cookie = start.headers['Set-Cookie'].split(';')[0];
  const play = 'action=play' + product + order;
  assert.equal((await call(play, 'GET', { cookie })).code, 409);
  assert.equal((await call('action=download' + order, 'GET', { cookie })).code, 404);
  assert.equal(signed, 2);
  const callback = await call('action=callback' + product + order + '&Status=OK&Authority=' + authority);
  assert.equal(callback.headers.Location, '/courses/customer-segmentation/return/?order=' + start.data.order + '&result=paid');
  assert.equal((await call(play)).code, 404);
  const asset = await call(play, 'GET', { cookie });
  assert.equal(asset.code, 200);
  assert.equal(asset.headers['Cache-Control'], 'private, no-store');
  assert.equal(asset.data.url, db + '/storage/v1' + path + '?token=temporary');
  assert.equal(signed, 3);
});
