import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

function compile(file, require = () => ({})) {
  const source = readFileSync(new URL(file, import.meta.url), 'utf8');
  const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } });
  const context = { exports: {}, require, URL };
  vm.runInNewContext(outputText, context);
  return context.exports;
}
const { validateProductImage, resolveProductImages } = compile('../lib/admin/product-images.ts');

test('image selection rejects unsupported, empty, and oversized files', () => {
  assert.match(validateProductImage({ type: 'image/svg+xml', size: 20 }), /JPG/);
  assert.match(validateProductImage({ type: 'image/jpeg', size: 0 }), /empty/);
  assert.match(validateProductImage({ type: 'image/png', size: 6 * 1024 * 1024 }), /5 MB/);
  assert.equal(validateProductImage({ type: 'image/webp', size: 1024 }), null);
});

test('image uploads preserve existing gallery slots while replacing selected files', () => {
  const result = resolveProductImages('blob:main', ['/existing.jpg', 'blob:new', ''], true, [false, true, false], ['https://images.test/main.jpg', 'https://images.test/detail.jpg']);
  assert.equal(result.image, 'https://images.test/main.jpg');
  assert.equal(result.images.join(','), '/existing.jpg,https://images.test/detail.jpg');
});

test('partial uploads and temporary preview URLs cannot be saved', () => {
  assert.throws(() => resolveProductImages('blob:main', [], true, [], []), /did not upload/);
  assert.throws(() => resolveProductImages('blob:main', [], false, [], []), /temporary preview/);
  assert.throws(() => resolveProductImages('', [], false, [], []), /main product image/);
});

test('creating a product preserves FAQs and custom search fields', async () => {
  let saved;
  const payload = { name: 'Storage cabinet', description: 'Durable steel storage cabinet', categoryId: 'c1', image: 'https://images.test/main.jpg', faqs: [{ question: 'Delivery?', answer: 'Local delivery.' }], slug: 'storage-cabinet', metaTitle: 'Cabinet in Biratnagar', metaDescription: 'Made for everyday storage.', focusKeywords: ['cabinet'], dualKeywords: [{ formal: 'cabinet', colloquial: 'daraz' }] };
  class Product { constructor(data) { saved = data; this._id = 'p1'; this.slug = data.slug; } async save() {} }
  const mocks = {
    'next/server': { NextResponse: { json: (body, options) => ({ body, status: options?.status || 200 }) } },
    'next/cache': { revalidatePath() {}, revalidateTag() {} },
    '@/lib/db': { connectDB: async () => {} },
    '@/models/Product': { default: Product },
    '@/lib/auth': { getUserFromRequest: () => ({ role: 'admin' }) },
    '@/lib/logger': { logger: { debug() {}, info() {}, error() {}, warn() {}, sanitize: value => value } },
  };
  const route = compile('../app/api/products/route.ts', name => mocks[name] || {});
  const response = await route.POST({ json: async () => payload });
  assert.equal(response.status, 201);
  for (const key of ['faqs', 'slug', 'metaTitle', 'metaDescription', 'focusKeywords', 'dualKeywords']) assert.deepEqual(saved[key], payload[key]);
});

test('an explicitly entered product URL survives the model save hook', async () => {
  let beforeSave;
  class Schema {
    static Types = { ObjectId: class {} };
    index() {}
    pre(_event, callback) { beforeSave = callback; }
  }
  compile('../models/Product.ts', name => name === 'mongoose' ? { Schema, default: { models: { Product: {} } } } : {});
  const product = { name: 'Storage cabinet', slug: 'my-custom-cabinet', isModified: key => ['name', 'slug'].includes(key) };
  await beforeSave.call(product);
  assert.equal(product.slug, 'my-custom-cabinet');
});

test('removing a subcategory also clears its previously stored display name', async () => {
  let beforeSave;
  class Schema {
    static Types = { ObjectId: class {} };
    index() {}
    pre(_event, callback) { beforeSave = callback; }
  }
  compile('../models/Product.ts', name => name === 'mongoose' ? { Schema, default: { models: { Product: {} } } } : {});
  const product = { slug: 'existing-product', subcategoryId: null, subcategory: 'Old category', isModified: key => key === 'subcategoryId' };
  await beforeSave.call(product);
  assert.equal(product.subcategory, undefined);
});
