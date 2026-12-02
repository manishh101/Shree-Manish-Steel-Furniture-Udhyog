import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

function service(fetch) {
  const source = readFileSync(new URL('../services/authService.ts', import.meta.url), 'utf8');
  const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } });
  const storage = new Map([['manish_steel_auth_token', 'session-token']]);
  const context = { exports: {}, process: { env: {} }, fetch, window: { location: { href: '/admin/products' } }, localStorage: { getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value), removeItem: key => storage.delete(key) }, setInterval: () => 1, clearInterval() {} };
  vm.runInNewContext(outputText, context);
  return { auth: context.exports.default, context };
}

test('login and user lookup use the existing same-origin auth route', async () => {
  const requests = [];
  const user = { id: '1', name: 'Admin', role: 'admin', email: 'admin@example.test' };
  const { auth } = service(async (url, options) => {
    requests.push({ url, options });
    return { ok: true, json: async () => options.method === 'POST' ? { success: true, data: { token: 'new-token', user } } : user };
  });
  assert.equal((await auth.login('admin@example.test', 'test-password')).success, true);
  assert.equal((await auth.getCurrentUser()).data.id, '1');
  assert(requests.every(request => request.url === '/api/auth'));
  assert.equal(requests[1].options.cache, 'no-store');
});

test('network failures and server errors preserve the session and draft', async () => {
  for (const fetch of [async () => { throw new TypeError('Failed to fetch'); }, async () => ({ status: 503 })]) {
    const { auth, context } = service(fetch);
    await auth.validateToken();
    assert.equal(auth.getToken(), 'session-token');
    assert.equal(context.window.location.href, '/admin/products');
  }
});

test('a rejected session signs out but a stale request cannot clear a new login', async () => {
  const { auth, context } = service(async () => ({ status: 401 }));
  await auth.validateToken();
  assert.equal(auth.getToken(), null);
  assert.equal(context.window.location.href, '/login');
  let release;
  const next = service(() => new Promise(resolve => { release = resolve; }));
  const pending = next.auth.validateToken();
  next.auth.setToken('replacement-token');
  release({ status: 401 });
  await pending;
  assert.equal(next.auth.getToken(), 'replacement-token');
});
