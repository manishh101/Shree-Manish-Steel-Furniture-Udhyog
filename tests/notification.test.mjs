import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import * as zod from 'zod';

function load(path, imports = {}, globals = {}) {
  const source = readFileSync(new URL(path, import.meta.url), 'utf8');
  const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } });
  const context = { exports: {}, require(name) { if (!(name in imports)) throw new Error(`Unexpected import: ${name}`); return imports[name]; }, ...globals };
  vm.runInNewContext(outputText, context);
  return context.exports;
}
const payload = { id: 'saved-inquiry-123', name: 'Example Customer', phone: '+9779800000000', email: 'customer@example.com', message: 'Please send dimensions.', category: 'product' };
function service(fetch, env = { TELEGRAM_BOT_TOKEN: '123:test-private-token', TELEGRAM_CHAT_ID: '456' }) {
  const logs = [], delays = [];
  const api = load('../services/notification.ts', {}, {
    process: { env }, fetch, AbortSignal,
    setTimeout(fn, delay) { delays.push(delay); return setTimeout(fn, 0); },
    console: { warn: (...args) => logs.push(args.join(' ')), error: (...args) => logs.push(args.join(' ')) },
  });
  return { ...api, logs, delays };
}

test('alerts post privately to Telegram with plain customer text and no paid options', async () => {
  let sent;
  const api = service(async (url, options) => { sent = { url, options, body: JSON.parse(options.body) }; return { ok: true, json: async () => ({ ok: true }) }; });
  assert.equal(await api.sendInquiryAlert({ ...payload, message: '<b>customer text</b> _unchanged_' }), true);
  assert.equal(sent.url, 'https://api.telegram.org/bot123:test-private-token/sendMessage');
  assert.equal(sent.options.method, 'POST');
  assert.equal(sent.options.cache, 'no-store');
  assert.ok(sent.options.signal instanceof AbortSignal);
  assert.equal(sent.body.chat_id, '456');
  assert.ok(sent.body.text.includes('<b>customer text</b> _unchanged_'));
  assert.ok(sent.body.text.includes(payload.id));
  assert.equal(sent.body.parse_mode, undefined);
  assert.equal(sent.body.allow_paid_broadcast, undefined);
  assert.equal(sent.body.protect_content, true);
  assert.equal(sent.body.link_preview_options.is_disabled, true);
});

test('dealer and custom order messages identify their type and preserve useful details within Telegram limits', () => {
  const api = service();
  assert.match(api.formatInquiryAlert({ ...payload, category: 'business', message: 'DEALERSHIP ENQUIRY\nBusiness: Example Shop' }), /New dealer application/);
  const text = api.formatInquiryAlert({ ...payload, kind: 'custom-order', details: { Address: 'Example Road', Colour: 'blue' }, message: '😀'.repeat(6000) });
  assert.match(text, /New custom order/);
  assert.match(text, /Address: Example Road/);
  assert.match(text, /Colour: blue/);
  assert.ok(text.includes(payload.phone));
  assert.ok(Array.from(text).length <= 4096);
  assert.match(text, /Full details are saved/);
});

test('missing configuration does not call any provider or throw', async () => {
  let calls = 0;
  const api = service(() => { calls++; }, {});
  assert.equal(await api.sendInquiryAlert(payload), false);
  assert.equal(calls, 0);
});

test('Telegram ok:false is a failure even with HTTP 200 and permanent errors are not retried', async () => {
  let calls = 0;
  const api = service(async () => { calls++; return { ok: true, status: 200, json: async () => ({ ok: false, error_code: 403 }) }; });
  assert.equal(await api.sendInquiryAlert(payload), false);
  assert.equal(calls, 1);
});

test('transient errors retry once and short rate limits respect retry_after', async () => {
  for (const first of [{ error_code: 500 }, { error_code: 429, parameters: { retry_after: 2 } }]) {
    let calls = 0;
    const api = service(async () => ({ ok: ++calls > 1, status: calls > 1 ? 200 : first.error_code, json: async () => calls > 1 ? { ok: true } : { ok: false, ...first } }));
    assert.equal(await api.sendInquiryAlert(payload), true);
    assert.equal(calls, 2);
    assert.equal(api.delays[0], first.error_code === 429 ? 2000 : 1000);
  }
});

test('timeouts and network failures remain bounded and never log credentials or customer data', async () => {
  let calls = 0;
  const api = service(async () => { calls++; throw new Error(`https://api.telegram.org/bot123:test-private-token ${payload.email}`); });
  assert.equal(await api.sendInquiryAlert(payload), false);
  assert.equal(calls, 2);
  assert.equal(api.delays.length, 1);
  assert.doesNotMatch(api.logs.join(' '), /test-private-token|customer@example.com/);
});

function route(path, { failSave = false } = {}) {
  const events = [], callbacks = [], alerts = [];
  class Model {
    constructor(data) { Object.assign(this, data, { _id: 'saved-456' }); }
    async save() { events.push('saved'); if (failSave) throw new Error('Database unavailable'); }
  }
  const result = load(path, {
    'next/server': { NextResponse: { json: (body, options) => ({ body, status: options.status }) }, after: callback => { events.push('scheduled'); callbacks.push(callback); } },
    '@/lib/db': { connectDB: async () => {} },
    '@/models/Inquiry': { default: Model }, '@/models/CustomOrder': { default: Model },
    '@/lib/auth': {}, '@/lib/logger': { logger: { debug() {}, error() {}, warn() {} } },
    '@/lib/validation': { ValidationSchemas: { inquiry: { safeParse: data => ({ success: true, data }) } } },
    '@/services/notification': { sendInquiryAlert: async data => { alerts.push(data); return false; } },
  });
  return { ...result, events, callbacks, alerts };
}
const request = data => ({ json: async () => data, headers: { get: () => null } });

test('contact and dealer inquiries are saved before scheduling alerts, with private details absent from customer response', async () => {
  const api = route('../app/api/inquiries/route.ts');
  const response = await api.POST(request(payload));
  assert.equal(response.status, 201);
  assert.deepEqual(api.events, ['saved', 'scheduled']);
  assert.equal(api.alerts.length, 0);
  await api.callbacks[0]();
  assert.equal(api.alerts[0].id, 'saved-456');
  assert.equal(api.alerts[0].message, payload.message);
  assert.doesNotMatch(JSON.stringify(response), /TELEGRAM|chat_id|test-private-token/);
  assert.equal(response.body.success, true);
});

test('custom orders schedule alerts with all order details and survive delivery failure', async () => {
  const api = route('../app/api/custom-orders/route.ts');
  const response = await api.POST(request({ ...payload, requirements: 'A custom cabinet', address: 'Example Road', productType: 'steel', dimensions: { width: '48', height: '72' }, color: 'blue', budget: '20000-30000' }));
  assert.equal(response.status, 201);
  assert.deepEqual(api.events, ['saved', 'scheduled']);
  await api.callbacks[0]();
  const alert = api.alerts[0];
  assert.equal(alert.kind, 'custom-order');
  assert.equal(alert.details.Address, 'Example Road');
  assert.equal(alert.details.Dimensions, 'width: 48, height: 72');
  assert.equal(alert.details.Colour, 'blue');
  assert.equal(alert.details.Budget, '20000-30000');
  assert.equal(response.body.success, true);
});

test('failed database saves never schedule notifications', async () => {
  for (const path of ['../app/api/inquiries/route.ts', '../app/api/custom-orders/route.ts']) {
    const api = route(path, { failSave: true });
    const response = await api.POST(request({ ...payload, requirements: 'A custom cabinet' }));
    assert.equal(response.status, 500);
    assert.equal(api.callbacks.length, 0);
  }
});

const validation = load('../lib/validation.ts', { zod });
const productInquiry = load('../lib/productInquiry.ts', { '@/lib/validation': validation });

test('product enquiries preserve the selected product name and URL through the saved inquiry and Telegram alert', async () => {
  const product = { name: 'Three Door Almirah', path: '/products/three-door-almirah' };
  const contact = { name: 'Customer', email: 'buyer@example.com', phone: '+9779800000000', message: 'Please share the price and delivery details.' };
  const inquiry = productInquiry.buildProductInquiry(product, contact);
  assert.equal(inquiry.category, 'product');
  assert.match(inquiry.message, /Product: Three Door Almirah/);
  assert.match(inquiry.message, /https:\/\/manishsteel.com.np\/products\/three-door-almirah/);
  const api = route('../app/api/inquiries/route.ts');
  assert.equal((await api.POST(request(inquiry))).status, 201);
  await api.callbacks[0]();
  const alert = service().formatInquiryAlert(api.alerts[0]);
  assert.match(alert, /New product inquiry/);
  assert.ok(alert.includes(product.name));
  assert.ok(alert.includes(product.path));
  assert.ok(alert.includes(contact.message));
});

test('product enquiry text respects the server limit without dropping product context', () => {
  const product = { name: 'A'.repeat(200), path: '/products/' + 'p'.repeat(390) };
  const prefix = productInquiry.productInquiryPrefix(product);
  const contact = { name: 'Customer', email: 'buyer@example.com', phone: '+9779800000000', message: 'm'.repeat(2000 - prefix.length) };
  assert.equal(productInquiry.buildProductInquiry(product, contact).message.length, 2000);
  assert.throws(() => productInquiry.buildProductInquiry(product, { ...contact, message: contact.message + 'x' }));
  assert.throws(() => productInquiry.buildProductInquiry({ name: 'Cabinet', path: 'https://example.com/' }, contact));
});

test('every inquiry category schedules an alert after save, including service, support, and dealership submissions', async () => {
  for (const category of ['general', 'support', 'service', 'product', 'business']) {
    const api = route('../app/api/inquiries/route.ts');
    const response = await api.POST(request({ ...payload, category }));
    assert.equal(response.status, 201);
    assert.equal(api.callbacks.length, 1);
    await api.callbacks[0]();
    assert.equal(api.alerts[0].category, category);
    assert.equal(api.alerts[0].id, 'saved-456');
  }
});
