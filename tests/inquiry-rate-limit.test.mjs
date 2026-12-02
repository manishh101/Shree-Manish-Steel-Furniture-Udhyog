import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

function loadMiddleware() {
  const source = readFileSync(new URL('../middleware.ts', import.meta.url), 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  });
  let now = 0;
  const context = {
    exports: {},
    URL,
    Date: { now: () => now },
    require: name => {
      assert.equal(name, 'next/server');
      return { NextResponse: {
        next: () => new Response(null),
        json: (body, options) => Response.json(body, options),
      } };
    },
  };
  vm.runInNewContext(outputText, context);
  return {
    request: (method, path = '/api/inquiries') => {
      const url = new URL(path, 'http://localhost:3000');
      return context.exports.middleware({
        method, url: url.href, nextUrl: url,
        headers: new Headers({ 'x-forwarded-for': '192.0.2.10', host: url.host, origin: url.origin }),
      });
    },
    advance: milliseconds => { now += milliseconds; },
  };
}

test('inbox browsing and status updates never consume the public submission quota', async () => {
  const { request } = loadMiddleware();
  for (let index = 0; index < 20; index++) {
    assert.equal((await request('GET', `/api/inquiries?page=${index + 1}&status=new&search=steel`)).status, 200);
    assert.equal((await request('GET', '/api/inquiries/inquiry-id')).status, 200);
    assert.equal((await request('PUT', '/api/inquiries/inquiry-id')).status, 200);
    assert.equal((await request('DELETE', '/api/inquiries/inquiry-id')).status, 200);
  }
  for (let index = 0; index < 5; index++) assert.equal((await request('POST')).status, 200);
  assert.equal((await request('POST')).status, 429);
});

test('a blocked contact form cannot block admin inbox requests and the quota resets', async () => {
  const { request, advance } = loadMiddleware();
  for (let index = 0; index < 5; index++) await request('POST');
  const blocked = await request('POST');
  assert.equal(blocked.status, 429);
  assert.equal(blocked.headers.get('Retry-After'), '900');
  assert.equal((await request('GET', '/api/inquiries?status=new')).status, 200);
  assert.equal((await request('GET', '/api/inquiries/inquiry-id')).status, 200);
  assert.equal((await request('PUT', '/api/inquiries/inquiry-id')).status, 200);
  advance(15 * 60 * 1000 + 1);
  assert.equal((await request('POST')).status, 200);
});

test('similarly named routes do not consume the inquiry submission quota', async () => {
  const { request } = loadMiddleware();
  for (let index = 0; index < 8; index++) assert.equal((await request('POST', '/api/inquiries-preview')).status, 200);
  assert.equal((await request('POST')).status, 200);
});
