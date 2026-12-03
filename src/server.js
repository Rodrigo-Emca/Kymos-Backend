import { createServer } from 'node:http';
import { loadConfig } from './config.js';

function sendJson(res, statusCode, payload, corsOrigin) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Access-Control-Allow-Origin': corsOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  });
  res.end(body);
}

export function createAppServer({ config = loadConfig() } = {}) {
  return createServer((req, res) => {
    const method = req.method ?? 'GET';
    const url = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`);

    if (method === 'OPTIONS') {
      res.writeHead(204, {
        'Access-Control-Allow-Origin': config.corsOrigin,
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      });
      res.end();
      return;
    }

    if (method === 'GET' && url.pathname === '/api/health') {
      sendJson(
        res,
        200,
        {
          status: 'ok',
          service: config.serviceName,
          version: config.version,
          schema: config.database.schema,
          timestamp: new Date().toISOString(),
        },
        config.corsOrigin
      );
      return;
    }

    sendJson(
      res,
      404,
      {
        error: 'Ruta no encontrada.',
        path: url.pathname,
      },
      config.corsOrigin
    );
  });
}
