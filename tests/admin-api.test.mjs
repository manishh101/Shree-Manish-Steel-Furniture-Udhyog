import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

function createAPI(fetch) {
  const source = readFileSync(new URL('../services/api.ts', import.meta.url), 'utf8');
  const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } });
  const context = { exports: {}, fetch, process: { env: {} }, URLSearchParams };
  vm.runInNewContext(outputText, context);
  return context.exports;
}

test('bulk admin tools include records beyond the API page cap', async () => {
  const pages = [];
  const api = createAPI(async url => {
    const page = Number(new URL(url, 'https://test.local').searchParams.get('page'));
    pages.push(page);
    return { ok: true, json: async () => ({ products: [{ _id: String(page) }], totalProducts: 201, totalPages: 3, currentPage: page }) };
  });
  const result = await api.productAPI.getAllForAdmin();
  assert.deepEqual(pages, [1, 2, 3]);
  assert.equal(result.products.map(product => product._id).join(','), '1,2,3');
});

test('bulk admin tools stop rather than silently accepting a failed page', async () => {
  const api = createAPI(async url => new URL(url, 'https://test.local').searchParams.get('page') === '1'
    ? { ok: true, json: async () => ({ products: [], totalPages: 2 }) }
    : { ok: false, status: 500, json: async () => ({ error: 'Catalog unavailable' }) });
  await assert.rejects(api.productAPI.getAllForAdmin(), /Catalog unavailable/);
});

test('inquiry filters and pagination reach the server together', async () => {
  let requested;
  const api = createAPI(async url => { requested = new URL(url, 'https://test.local'); return { ok: true, json: async () => ({ inquiries: [] }) }; });
  await api.inquiryAPI.getAll(2, 10, 'new', 'steel & chairs', 'product');
  assert.equal(requested.searchParams.get('category'), 'product');
  assert.equal(requested.searchParams.get('search'), 'steel & chairs');
  assert.equal(requested.searchParams.get('page'), '2');
});

test('article pagination and search reach the server without caching drafts', async () => {
  let requested;
  let options;
  const api = createAPI(async (url, init) => { requested = new URL(url, 'https://test.local'); options = init; return { ok: true, json: async () => ({ success: true, blogs: [], pagination: { page: 3, limit: 20, total: 45, pages: 3 } }) }; });
  await api.blogsAPI.getAll({ status: 'all', page: 3, limit: 20, search: 'steel & storage' });
  assert.equal(requested.searchParams.get('page'), '3');
  assert.equal(requested.searchParams.get('limit'), '20');
  assert.equal(requested.searchParams.get('search'), 'steel & storage');
  assert.equal(options.cache, 'no-store');
});
