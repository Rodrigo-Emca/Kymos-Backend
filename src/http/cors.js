export function buildCorsHeaders(corsOrigin) {
  return {
    'Access-Control-Allow-Origin': corsOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  };
}

export function sendPreflight(res, corsOrigin) {
  res.writeHead(204, buildCorsHeaders(corsOrigin));
  res.end();
}
