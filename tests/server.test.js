import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { createAppServer } from '../src/app.js';
import { loadConfig } from '../src/config/index.js';

describe('API HTTP modular de Kymos-Backend', () => {
  let server;
  let baseUrl;

  before(async () => {
    const config = { ...loadConfig({}, { loadDotEnv: false }), host: '127.0.0.1', port: 0 };
    server = createAppServer({ config });
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const address = server.address();
    baseUrl = `http://127.0.0.1:${address.port}`;
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  it('GET /api/health responde 200 con versión, servicio, schema y estado ok', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.status, 'ok');
    assert.equal(data.service, 'kymos-backend');
    assert.equal(data.version, '0.1.0');
    assert.equal(data.schema, 'dev');
  });

  it('devuelve 404 en rutas desconocidas', async () => {
    const res = await fetch(`${baseUrl}/api/no-existe`);
    assert.equal(res.status, 404);
  });
});
