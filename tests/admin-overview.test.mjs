import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

function overview(overrides = {}) {
  const calls = [];
  const data = {
    productAPI: { getAdminPage: async () => ({ totalProducts: 83 }) },
    categoryAPI: { getAll: async () => [{}, {}, {}] },
    inquiryAPI: { getAll: async (...args) => { calls.push(['inquiries', ...args]); return { totalInquiries: 7, inquiries: [{ _id: 'inquiry-1', status: 'new' }] }; } },
    customOrderAPI: { getAll: async (...args) => { calls.push(['orders', ...args]); return { totalOrders: 21, totalPages: 3, orders: Array.from({ length: 10 }, (_, index) => ({ _id: String(index) })) }; } },
    ...overrides,
  };
  const source = readFileSync(new URL('../lib/admin/overview.ts', import.meta.url), 'utf8');
  const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } });
  const context = { exports: {}, require: () => data };
  vm.runInNewContext(outputText, context);
  return { load: context.exports.loadAdminOverview, calls };
}

test('overview shows real catalog totals and new customer work, rather than counts from only one page', async () => {
  const { load, calls } = overview();
  const result = await load();
  assert.equal(result.products, 83);
  assert.equal(result.categories, 3);
  assert.equal(result.newInquiries, 7);
  assert.equal(result.newOrders, 21);
  assert.equal(result.recentOrders.length, 4);
  assert.equal(result.errors.length, 0);
  assert.deepEqual(calls, [['inquiries', 1, 5, 'new'], ['orders', 1, 'new']]);
});

test('one unavailable data source does not hide successful sections or appear as an empty inbox', async () => {
  const { load } = overview({ inquiryAPI: { getAll: async () => { throw new Error('Unavailable'); } } });
  const result = await load();
  assert.equal(result.products, 83);
  assert.equal(result.newOrders, 21);
  assert.equal(result.newInquiries, null);
  assert.equal(result.recentInquiries, null);
  assert.deepEqual(Array.from(result.errors), ['inquiries']);
});

test('legacy order responses never misrepresent a partial page as a total', async () => {
  const multiple = await overview({ customOrderAPI: { getAll: async () => ({ totalPages: 4, orders: [{}, {}] }) } }).load();
  assert.equal(multiple.newOrders, null);
  const single = await overview({ customOrderAPI: { getAll: async () => ({ totalPages: 1, orders: [{}, {}] }) } }).load();
  assert.equal(single.newOrders, 2);
});

test('all data failures return unavailable states and the names of sections that can be retried', async () => {
  const fail = async () => { throw new Error('Unavailable'); };
  const result = await overview({ productAPI: { getAdminPage: fail }, categoryAPI: { getAll: fail }, inquiryAPI: { getAll: fail }, customOrderAPI: { getAll: fail } }).load();
  assert.equal(result.products, null);
  assert.equal(result.categories, null);
  assert.equal(result.newInquiries, null);
  assert.equal(result.newOrders, null);
  assert.equal(result.errors.length, 4);
});
