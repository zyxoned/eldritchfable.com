import { characterLevel, characterRank } from '../shared/character-development.mjs';

export class AdventureLimitError extends Error {
  constructor() {
    super('Your hero has reached the Adventure XP limit.');
    this.status = 409;
    this.code = 'ADVENTURE_XP_LIMIT';
  }
}

export function adventureProgress(db, characterId) {
  const select = db.prepare('SELECT xp FROM game_adventure_progress WHERE character_id=?');
  let row = select.get(characterId);
  if (!row) {
    // The FK admits only regular heroes. Runtime initialization never imports wallet values.
    db.prepare('INSERT INTO game_adventure_progress(character_id) VALUES(?) ON CONFLICT DO NOTHING').run(characterId);
    row = select.get(characterId);
  }
  const rank = characterRank(row.xp);
  const combatLevel = characterLevel(row.xp);
  return { xp: row.xp, rank, combatLevel, prestige: rank - combatLevel };
}

export function awardAdventure(db, { characterId, amount, eventKey, reason, time }) {
  if (!Number.isSafeInteger(amount) || amount <= 0) throw RangeError('Invalid Adventure XP amount');
  if (typeof eventKey !== 'string' || !eventKey || typeof reason !== 'string' || !reason) throw TypeError('Invalid adventure receipt');
  const createdAt = new Date(time).toISOString();
  db.exec('SAVEPOINT award_adventure');
  try {
    // Acquire the writer lock before looking for a replay, including for standalone awards.
    db.prepare('INSERT INTO game_adventure_progress(character_id) VALUES(?) ON CONFLICT DO NOTHING').run(characterId);
    const duplicate = db.prepare('SELECT 1 FROM game_adventure_receipts WHERE character_id=? AND event_key=?').get(characterId, eventKey);
    if (!duplicate) {
      const updated = db.prepare('UPDATE game_adventure_progress SET xp=xp+? WHERE character_id=? AND xp<=?')
        .run(amount, characterId, Number.MAX_SAFE_INTEGER - amount);
      if (updated.changes !== 1) throw new AdventureLimitError();
      db.prepare('INSERT INTO game_adventure_receipts(character_id,event_key,amount,reason,created_at) VALUES(?,?,?,?,?)')
        .run(characterId, eventKey, amount, reason, createdAt);
    }
    db.exec('RELEASE award_adventure');
    return !duplicate;
  } catch (error) {
    db.exec('ROLLBACK TO award_adventure');
    db.exec('RELEASE award_adventure');
    throw error;
  }
}
