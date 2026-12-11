import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

test('username change sends only the new username', async () => {
  const source = readFileSync(new URL('../src/lib/authService.ts', import.meta.url), 'utf8');
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText.replaceAll('import.meta.env', '{}');
  let request;
  const api = { patch: async (url, body) => { request = { url, body }; } };
  const exports = {};
  vm.runInNewContext(compiled, {
    exports,
    require: name => name === '@/lib/api' ? { default: api } : {},
  });
  await exports.authService.changeUsername('old-name', 'new-name');
  assert.equal(request.url, '/user/old-name/change-username');
  assert.equal(JSON.stringify(request.body), JSON.stringify({ username: 'new-name' }));
});
