import { sendJson } from '../../http/responses.js';

export function registerHealthRoutes(router, config) {
  router.get('/api/health', (_req, res) => {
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
  });
}
