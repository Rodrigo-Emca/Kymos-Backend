import { createServer } from 'node:http';
import { loadConfig } from './config/index.js';
import { sendPreflight } from './http/cors.js';
import { sendError } from './http/responses.js';
import { Router } from './http/router.js';
import { registerHealthRoutes } from './modules/health/health.routes.js';

export function buildRouter(config) {
  const router = new Router();
  registerHealthRoutes(router, config);
  return router;
}

export function createRequestHandler({ config = loadConfig(), router = buildRouter(config) } = {}) {
  return async (req, res) => {
    const method = req.method ?? 'GET';
    const url = new URL(req.url ?? '/', `http://${req.headers?.host ?? 'localhost'}`);

    if (method === 'OPTIONS') {
      sendPreflight(res, config.corsOrigin);
      return;
    }

    const match = router.match(method, url.pathname);
    if (!match) {
      sendError(res, 404, 'Ruta no encontrada.', config.corsOrigin, { path: url.pathname });
      return;
    }

    try {
      await match.handler(req, res, { url, config });
    } catch (error) {
      const statusCode = typeof error?.statusCode === 'number' ? error.statusCode : 500;
      sendError(res, statusCode, error?.message ?? 'Error interno del servidor.', config.corsOrigin);
    }
  };
}

export function createAppServer({ config = loadConfig(), router = buildRouter(config) } = {}) {
  return createServer(createRequestHandler({ config, router }));
}
