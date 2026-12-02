import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import ts from 'typescript';

const require = createRequire(import.meta.url);
function loadModule(path, imports = {}, globals = {}) {
  const source = readFileSync(new URL(path, import.meta.url), 'utf8');
  const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } });
  const context = { exports: {}, require: name => imports[name] || require(name), ...globals };
  vm.runInNewContext(outputText, context);
  return context.exports;
}
const validation = loadModule('../lib/validation.ts');
const { buildDealerInquiry, dealerApplicationSchema } = loadModule('../lib/dealer.ts', { '@/lib/validation': validation });
const application = {
  name: '  Test Dealer  ', businessName: 'Test Furniture', email: 'dealer@example.com',
  phone: '+977 9800000000', city: 'Biratnagar', district: 'Morang',
  businessType: 'Furniture retailer / showroom', message: 'Interested in almirahs and office furniture.',
};

test('dealer enquiries preserve contact, business and location details in the existing admin category', async () => {
  const inquiry = buildDealerInquiry(application);
  assert.equal(inquiry.name, 'Test Dealer');
  assert.equal(inquiry.category, 'business');
  for (const detail of [application.businessName, application.businessType, application.city, application.district, application.message]) {
    assert.ok(inquiry.message.includes(detail));
  }
  let posted;
  const { inquiryAPI } = loadModule('../services/api.ts', {}, {
    process: { env: {} }, URLSearchParams,
    fetch: async (url, options) => {
      posted = { url, options, body: JSON.parse(options.body) };
      return { ok: true, json: async () => ({ success: true }) };
    },
  });
  await inquiryAPI.create(inquiry);
  assert.equal(posted.url, '/api/inquiries');
  assert.equal(posted.options.method, 'POST');
  assert.deepEqual(posted.body, JSON.parse(JSON.stringify(inquiry)));
});

test('invalid or missing dealer contact information is rejected before submission', () => {
  for (const invalid of [{ email: 'not-an-email' }, { phone: 'abcdefghij' }, { businessName: '  ' }, { city: '' }, { district: '' }, { businessType: '' }]) {
    assert.equal(dealerApplicationSchema.safeParse({ ...application, ...invalid }).success, false);
  }
});

test('maximum-length dealer details fit the server inquiry limit, including an optional message', () => {
  const inquiry = buildDealerInquiry({ ...application, businessName: 'a'.repeat(120), city: 'b'.repeat(80), district: 'c'.repeat(80), message: 'd'.repeat(1200) });
  assert.ok(inquiry.message.length <= 2000);
  assert.equal(validation.ValidationSchemas.inquiry.safeParse(inquiry).success, true);
  assert.match(buildDealerInquiry({ ...application, message: '' }).message, /Please contact me/);
  assert.throws(() => buildDealerInquiry({ ...application, message: 'a'.repeat(1201) }));
});
