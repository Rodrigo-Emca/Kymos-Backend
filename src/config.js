import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const backendRoot = resolve(__dirname, '..');

function readPackageVersion() {
  try {
    const raw = readFileSync(resolve(backendRoot, 'package.json'), 'utf8');
    const pkg = JSON.parse(raw);
    return typeof pkg.version === 'string' && pkg.version.trim() ? pkg.version.trim() : '0.1.0';
  } catch {
    return '0.1.0';
  }
}

/**
 * Carga variables de un archivo .env sin sobrescribir las ya definidas en process.env.
 */
export function parseEnvFile(filePath = resolve(backendRoot, '.env')) {
  if (!existsSync(filePath)) {
    return {};
  }

  const parsed = {};
  const lines = readFileSync(filePath, 'utf8').split(/\r?\n/);

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;

    const eqIndex = line.indexOf('=');
    if (eqIndex <= 0) continue;

    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    parsed[key] = value;
  }

  return parsed;
}

export function loadConfig(env = process.env, { loadDotEnv = true } = {}) {
  const fileEnv = loadDotEnv ? parseEnvFile() : {};
  const merged = { ...fileEnv, ...env };

  const parsedPort = Number.parseInt(merged.PORT ?? '3001', 10);
  const port = Number.isInteger(parsedPort) && parsedPort >= 0 && parsedPort <= 65535 ? parsedPort : 3001;

  const supabaseUrl = merged.SUPABASE_URL?.trim() || '';
  const supabasePublishableKey = merged.SUPABASE_PUBLISHABLE_KEY?.trim() || '';
  const supabaseSecretKey = merged.SUPABASE_SECRET_KEY?.trim() || '';
  const databaseUrl = merged.DATABASE_URL?.trim() || '';
  const dbSchema = merged.DB_SCHEMA?.trim() || 'public';

  return {
    nodeEnv: merged.NODE_ENV?.trim() || 'development',
    serviceName: 'kymos-backend',
    version: readPackageVersion(),
    host: merged.HOST?.trim() || '127.0.0.1',
    port,
    corsOrigin: merged.CORS_ORIGIN?.trim() || '*',
    supabase: {
      url: supabaseUrl,
      publishableKey: supabasePublishableKey,
      secretKey: supabaseSecretKey,
      configured: Boolean(supabaseUrl && supabaseSecretKey),
    },
    database: {
      url: databaseUrl,
      schema: dbSchema,
      configured: Boolean(databaseUrl),
    },
  };
}
