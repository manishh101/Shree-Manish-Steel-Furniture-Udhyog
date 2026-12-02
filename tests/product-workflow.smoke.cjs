// Every API call is intercepted. These workflows never write to the real catalog.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const puppeteer = require('puppeteer-core');
const fixtures = require('./fixtures/admin.cjs');
const out = '/tmp/admin-product-workflow';
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(`${out}/image.png`, Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a/p8AAAAASUVORK5CYII=', 'base64'));
fs.writeFileSync(`${out}/invalid.svg`, '<svg xmlns="http://www.w3.org/2000/svg"></svg>');
let browser;
(async () => {
  browser = await puppeteer.launch({ executablePath: process.env.ADMIN_BROWSER || '/snap/bin/chromium', headless: true, args: ['--no-sandbox', '--disable-gpu'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 1000 });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const calls = [];
  let created;
  let failUpload = false;
  await page.setRequestInterception(true);
  page.on('request', request => {
    const url = new URL(request.url());
    if (!url.pathname.startsWith('/api/')) return request.continue();
    calls.push({ method: request.method(), path: url.pathname, search: url.search, body: request.postData() });
    let body = fixtures[url.pathname] || {};
    let status = 200;
    if (url.pathname === '/api/products' && request.method() === 'GET') {
      body = created ? { products: [created], totalProducts: 1, totalPages: 1, currentPage: 1 } : fixtures['/api/products'];
      if (url.searchParams.get('search') === 'unmatched') body = { products: [], totalProducts: 0, totalPages: 0, currentPage: 1 };
    } else if (url.pathname === '/api/upload') {
      body = { urls: failUpload ? [] : ['/images/home-page-1.png'] };
    } else if (url.pathname === '/api/products' && request.method() === 'POST') {
      created = { _id: 'created1', category: 'Storage', ...JSON.parse(request.postData()) };
      body = created;
      status = 201;
    } else if (request.method() !== 'GET') {
      status = 409;
      body = { error: 'Unplanned mutation blocked by fixture review' };
    }
    return request.respond({ status, contentType: 'application/json', body: JSON.stringify(body) });
  });
  const pause = () => new Promise(resolve => setTimeout(resolve, 150));
  const click = async text => {
    for (const button of await page.$$('button')) {
      if (await button.evaluate((element, text) => !!element.getClientRects().length && (element.textContent.trim() === text || element.querySelector('span')?.textContent === text), text)) { await button.click(); return; }
    }
    throw new Error(`Missing button: ${text}`);
  };
  await page.goto(`${process.env.ADMIN_BASE_URL || 'http://127.0.0.1:3000'}/admin/products`, { waitUntil: 'networkidle2' });
  await page.select('select[aria-label="Filter by visibility"]', 'hidden');
  await page.waitForFunction(() => !document.querySelector('[aria-label="Product catalog"]').getAttribute('aria-busy') || document.querySelector('[aria-label="Product catalog"]').getAttribute('aria-busy') === 'false');
  assert(calls.some(call => call.search.includes('visibility=hidden')));
  await click('Clear filters');
  await click('Add Product');
  await page.waitForSelector('input[name="name"]');
  await new Promise(resolve => setTimeout(resolve, 300));
  assert(await page.$('#main-product-image'), 'Main photo must be available with the required details');
  const drawer = await page.$eval('.admin-product-drawer', panel => { const r = panel.getBoundingClientRect(); return { right: r.right, top: r.top, height: r.height, viewportWidth: innerWidth, viewportHeight: innerHeight }; });
  assert(Math.abs(drawer.right - drawer.viewportWidth) < 1, 'Drawer must attach to the right edge');
  assert.equal(drawer.top, 0);
  assert.equal(drawer.height, drawer.viewportHeight);
  await page.screenshot({ path: `${out}/drawer-desktop.png` });
  await page.type('input[name="name"]', 'An unfinished draft');
  await page.click('[aria-label="Close product form"]');
  await page.waitForFunction(() => document.querySelector('#product-dialog-title')?.textContent === 'Discard your changes?');
  await click('Keep editing');
  assert.equal(await page.$eval('input[name="name"]', input => input.value), 'An unfinished draft');
  await page.keyboard.press('Escape');
  await click('Discard changes');
  await page.waitForSelector('[role="dialog"]', { hidden: true });
  await click('Add Product');
  await page.waitForSelector('input[name="name"]');
  await page.type('input[name="name"]', 'UI workflow cabinet');
  await page.select('select[name="categoryId"]', 'c1');
  await page.type('textarea[name="description"]', 'A durable cabinet for everyday storage.');
  const chooseImage = async (name, type) => page.$eval('#main-product-image', (input, file) => {
    const bytes = Uint8Array.from(atob(file.data), character => character.charCodeAt(0));
    const transfer = new DataTransfer();
    transfer.items.add(new File([bytes], file.name, { type: file.type }));
    input.files = transfer.files;
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }, { name, type, data: fs.readFileSync(`${out}/${name}`).toString('base64') });
  await chooseImage('invalid.svg', 'image/svg+xml');
  await page.waitForFunction(() => document.querySelector('.product-editor [role="alert"]')?.textContent.includes('JPG'));
  await chooseImage('image.png', 'image/png');
  await page.waitForFunction(() => document.querySelector('img[alt="Main preview"]')?.getAttribute('src')?.startsWith('blob:'));
  await click('Specifications');
  await click('Add FAQ');
  await page.type('input[aria-label="Question"]', 'Do you deliver?');
  await page.type('textarea[aria-label="Answer"]', 'Local delivery is available.');
  await click('Search appearance');
  await page.type('input[name="slug"]', 'workflow-cabinet');
  await page.type('input[name="metaTitle"]', 'A custom search title');
  await page.type('textarea[name="metaDescription"]', 'A custom search description.');
  await page.setViewport({ width: 390, height: 844 });
  await page.screenshot({ path: `${out}/editor-mobile.png` });
  const footer = await page.$eval('button[type="submit"]', button => ({ top: button.getBoundingClientRect().top, bottom: button.getBoundingClientRect().bottom, viewport: innerHeight }));
  assert(footer.top >= 0 && footer.bottom <= footer.viewport, 'Save button must remain visible');
  // A partial upload must keep the draft and must never create a product.
  failUpload = true;
  await click('Create Product');
  await page.waitForFunction(() => document.querySelector('.product-editor [role="alert"]')?.textContent.includes('did not upload'));
  assert.equal(calls.filter(call => call.method === 'POST' && call.path === '/api/products').length, 0);
  failUpload = false;
  await click('Create Product');
  await page.waitForSelector('[role="dialog"]', { hidden: true });
  assert.equal(created.slug, 'workflow-cabinet');
  assert.equal(created.metaTitle, 'A custom search title');
  assert.equal(created.faqs[0].question, 'Do you deliver?');
  assert.equal(created.image, '/images/home-page-1.png');
  assert.equal(calls.filter(call => call.method === 'POST' && call.path === '/api/products').length, 1);
  assert.deepEqual(errors, []);
  fs.writeFileSync(`${out}/results.json`, JSON.stringify({ passed: ['visibility filtering', 'draft discard confirmation', 'keep editing preserves input', 'unsupported image rejected', 'mobile save button remains visible', 'partial upload blocks creation', 'create retains image, FAQ, slug and search fields'], runtimeErrors: errors }, null, 2));
  await browser.close();
  console.log('PASS: product workflow checks. All API operations used isolated fixtures.');
})().catch(async error => { console.error(error); if (browser) await browser.close().catch(() => {}); process.exitCode = 1; });
