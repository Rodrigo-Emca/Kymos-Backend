import { createServer } from 'node:http';
import { loadConfig } from './config.js';
import { RecordsService, validateWinRecordInput } from './records-service.js';

const MAX_BODY_BYTES = 16 * 1024;

function sendJson(res, statusCode, payload, corsOrigin) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Access-Control-Allow-Origin': corsOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let totalBytes = 0;

    req.on('data', (chunk) => {
      totalBytes += chunk.length;
      if (totalBytes > MAX_BODY_BYTES) {
        reject(Object.assign(new Error('El cuerpo excede el tamaño máximo permitido.'), { statusCode: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) {
        reject(Object.assign(new Error('El cuerpo JSON no puede estar vacío.'), { statusCode: 400 }));
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(Object.assign(new Error('JSON inválido en el cuerpo de la petición.'), { statusCode: 400 }));
      }
    });

    req.on('error', reject);
  });
}

export function createAppServer({ config = loadConfig(), recordsService = new RecordsService() } = {}) {
  return createServer(async (req, res) => {
    const method = req.method ?? 'GET';
    const url = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`);

    if (method === 'OPTIONS') {
      res.writeHead(204, {
        'Access-Control-Allow-Origin': config.corsOrigin,
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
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
          timestamp: new Date().toISOString(),
        },
        config.corsOrigin
      );
      return;
    }

    if (method === 'GET' && url.pathname === '/api/records') {
      sendJson(res, 200, recordsService.getSummary(), config.corsOrigin);
      return;
    }

    if (method === 'POST' && url.pathname === '/api/records') {
      try {
        const body = await readJsonBody(req);
        const validation = validateWinRecordInput(body);
        if (!validation.ok) {
          sendJson(res, 400, { error: validation.error }, config.corsOrigin);
          return;
        }
        const result = recordsService.recordVictory(validation.value);
        sendJson(res, 201, result, config.corsOrigin);
      } catch (error) {
        const statusCode = typeof error?.statusCode === 'number' ? error.statusCode : 500;
        sendJson(res, statusCode, { error: error?.message ?? 'Error interno del servidor.' }, config.corsOrigin);
      }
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
