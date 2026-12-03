import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { createAppServer } from '../src/server.js';
import { loadConfig } from '../src/config.js';
import { RecordsService } from '../src/records-service.js';

describe('API HTTP de Kymos-Backend', () => {
  let server;
  let baseUrl;

  before(async () => {
    const config = { ...loadConfig(), host: '127.0.0.1', port: 0 };
    server = createAppServer({ config, recordsService: new RecordsService() });
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const address = server.address();
    baseUrl = `http://127.0.0.1:${address.port}`;
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  it('GET /api/health responde 200 con versión y estado ok', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.status, 'ok');
    assert.equal(data.service, 'kymos-backend');
    assert.equal(data.version, '0.1.0');
  });

  it('POST /api/records registra una victoria y GET /api/records la devuelve en el Top 5', async () => {
    const postRes = await fetch(`${baseUrl}/api/records`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ score: 215, timeSeconds: 48.2, playerName: 'Zuri', characterId: 'fox' }),
    });
    assert.equal(postRes.status, 201);
    const created = await postRes.json();
    assert.equal(created.isNewBestTime, true);
    assert.equal(created.bestTimeSeconds, 48.2);

    const getRes = await fetch(`${baseUrl}/api/records`);
    assert.equal(getRes.status, 200);
    const summary = await getRes.json();
    assert.equal(summary.topRecords.length, 1);
    assert.equal(summary.topRecords[0].playerName, 'Zuri');
  });

  it('POST /api/records devuelve 400 ante payload inválido', async () => {
    const res = await fetch(`${baseUrl}/api/records`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ score: -10, timeSeconds: 10 }),
    });
    assert.equal(res.status, 400);
  });

  it('devuelve 404 en rutas desconocidas', async () => {
    const res = await fetch(`${baseUrl}/api/no-existe`);
    assert.equal(res.status, 404);
  });
});
