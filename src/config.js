import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

function readPackageVersion() {
  try {
    const raw = readFileSync(resolve(__dirname, '..', 'package.json'), 'utf8');
    const pkg = JSON.parse(raw);
    return typeof pkg.version === 'string' && pkg.version.trim() ? pkg.version.trim() : '0.1.0';
  } catch {
    return '0.1.0';
  }
}

export function loadConfig(env = process.env) {
  const parsedPort = Number.parseInt(env.PORT ?? '3001', 10);
  const port = Number.isInteger(parsedPort) && parsedPort >= 0 && parsedPort <= 65535 ? parsedPort : 3001;

  return {
    serviceName: 'kymos-backend',
    version: readPackageVersion(),
    host: env.HOST?.trim() || '127.0.0.1',
    port,
    corsOrigin: env.CORS_ORIGIN?.trim() || '*',
  };
}
