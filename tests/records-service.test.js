import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { compareWinRecords, RecordsService, validateWinRecordInput } from '../src/records-service.js';

describe('validateWinRecordInput', () => {
  it('acepta y normaliza un récord válido', () => {
    const res = validateWinRecordInput({
      score: 210,
      timeSeconds: 45.678,
      playerName: '  Pipo  ',
      characterId: 'penguin',
      completedAt: '2026-12-03T18:00:00.000Z',
    });

    assert.equal(res.ok, true);
    assert.deepEqual(res.value, {
      score: 210,
      timeSeconds: 45.68,
      playerName: 'Pipo',
      characterId: 'penguin',
      completedAt: '2026-12-03T18:00:00.000Z',
    });
  });

  it('rechaza valores inválidos o negativos', () => {
    assert.equal(validateWinRecordInput({ score: -5, timeSeconds: 10 }).ok, false);
    assert.equal(validateWinRecordInput({ score: 200, timeSeconds: Number.NaN }).ok, false);
    assert.equal(validateWinRecordInput(null).ok, false);
  });
});

describe('RecordsService', () => {
  it('ordena el Top 5 por menor tiempo y desempata por mayor puntaje', () => {
    const service = new RecordsService();

    service.recordVictory({ score: 200, timeSeconds: 50, completedAt: '2026-12-03T10:00:00.000Z' });
    service.recordVictory({ score: 225, timeSeconds: 40, completedAt: '2026-12-03T10:01:00.000Z' });
    service.recordVictory({ score: 200, timeSeconds: 40, completedAt: '2026-12-03T10:02:00.000Z' });
    service.recordVictory({ score: 210, timeSeconds: 30, completedAt: '2026-12-03T10:03:00.000Z' });
    service.recordVictory({ score: 200, timeSeconds: 60, completedAt: '2026-12-03T10:04:00.000Z' });
    service.recordVictory({ score: 205, timeSeconds: 35, completedAt: '2026-12-03T10:05:00.000Z' });

    const summary = service.getSummary();
    assert.equal(summary.bestTimeSeconds, 30);
    assert.equal(summary.topRecords.length, 5);
    assert.deepEqual(
      summary.topRecords.map((r) => [r.timeSeconds, r.score]),
      [
        [30, 210],
        [35, 205],
        [40, 225],
        [40, 200],
        [50, 200],
      ]
    );
  });

  it('compareWinRecords desempata por fecha más antigua cuando tiempo y puntaje coinciden', () => {
    const older = { score: 200, timeSeconds: 42, completedAt: '2026-12-03T10:00:00.000Z' };
    const newer = { score: 200, timeSeconds: 42, completedAt: '2026-12-03T11:00:00.000Z' };
    assert.ok(compareWinRecords(older, newer) < 0);
  });
});
