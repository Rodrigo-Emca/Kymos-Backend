const MAX_STORED_RECORDS = 50;
const MAX_TOP_RECORDS = 5;

/**
 * Compara dos victorias para el ranking: menor tiempo primero;
 * ante empate en tiempo, mayor puntaje primero; luego más antiguo primero.
 */
export function compareWinRecords(a, b) {
  if (a.timeSeconds !== b.timeSeconds) {
    return a.timeSeconds - b.timeSeconds;
  }
  if (a.score !== b.score) {
    return b.score - a.score;
  }
  return a.completedAt.localeCompare(b.completedAt);
}

/**
 * Valida y normaliza los datos de entrada de un récord de victoria.
 */
export function validateWinRecordInput(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { ok: false, error: 'El cuerpo de la petición debe ser un objeto JSON.' };
  }

  const { score, timeSeconds, playerName, characterId, completedAt } = payload;

  if (typeof score !== 'number' || !Number.isFinite(score) || score < 0) {
    return { ok: false, error: 'El campo "score" debe ser un número finito mayor o igual a 0.' };
  }

  if (typeof timeSeconds !== 'number' || !Number.isFinite(timeSeconds) || timeSeconds < 0) {
    return { ok: false, error: 'El campo "timeSeconds" debe ser un número finito mayor o igual a 0.' };
  }

  const normalizedTime = Math.round(timeSeconds * 100) / 100;
  const normalizedName =
    typeof playerName === 'string' && playerName.trim().length > 0
      ? playerName.trim().slice(0, 32)
      : 'Jugador';

  const normalizedCharacter =
    typeof characterId === 'string' && characterId.trim().length > 0
      ? characterId.trim().slice(0, 24)
      : undefined;

  const normalizedDate =
    typeof completedAt === 'string' && !Number.isNaN(Date.parse(completedAt))
      ? new Date(completedAt).toISOString()
      : new Date().toISOString();

  const record = {
    score,
    timeSeconds: normalizedTime,
    playerName: normalizedName,
    completedAt: normalizedDate,
  };

  if (normalizedCharacter) {
    record.characterId = normalizedCharacter;
  }

  return { ok: true, value: record };
}

function buildTopRecords(candidates, limit = MAX_TOP_RECORDS) {
  const seen = new Set();
  const unique = [];

  for (const item of candidates) {
    const key = `${item.completedAt}|${item.timeSeconds}|${item.score}|${item.playerName ?? ''}`;
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(item);
    }
  }

  return unique.sort(compareWinRecords).slice(0, limit);
}

/**
 * Servicio en memoria de récords y ranking (base desacoplada lista para conectar a BD).
 */
export class RecordsService {
  constructor(initialRecords = []) {
    this.records = [];
    this.topRecords = [];
    this.bestTimeSeconds = null;

    for (const item of initialRecords) {
      const checked = validateWinRecordInput(item);
      if (checked.ok) {
        this.recordVictory(checked.value);
      }
    }
  }

  recordVictory(input) {
    const validation = validateWinRecordInput(input);
    if (!validation.ok) {
      throw new Error(validation.error);
    }

    const record = validation.value;
    const isNewBestTime = this.bestTimeSeconds === null || record.timeSeconds < this.bestTimeSeconds;
    if (isNewBestTime) {
      this.bestTimeSeconds = record.timeSeconds;
    }

    this.records = [record, ...this.records].slice(0, MAX_STORED_RECORDS);
    this.topRecords = buildTopRecords([...this.topRecords, record], MAX_TOP_RECORDS);

    return {
      record,
      isNewBestTime,
      bestTimeSeconds: this.bestTimeSeconds,
      records: [...this.records],
      topRecords: [...this.topRecords],
    };
  }

  getSummary() {
    return {
      bestTimeSeconds: this.bestTimeSeconds,
      records: [...this.records],
      topRecords: [...this.topRecords],
    };
  }
}
