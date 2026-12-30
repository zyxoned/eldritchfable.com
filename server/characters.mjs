import { onboardingView } from './starter-onboarding.mjs';
import { reusableStatement } from './database.mjs';
import { randomUUID } from 'node:crypto';
import { characterLevel } from '../shared/character-development.mjs';
import { sanitizeAppearance } from '../shared/appearance-catalog.mjs';

export function recordHostileActivity(db, characterId, time) {
  db.prepare('INSERT INTO game_hostile_activity VALUES(?,?) ON CONFLICT(character_id) DO UPDATE SET hostile_at=MAX(hostile_at,excluded.hostile_at)').run(characterId, time);
}

const readSelectedCharacter = reusableStatement('SELECT c.*,COALESCE(a.xp,0) AS adventure_xp FROM game_selected_characters c LEFT JOIN game_adventure_progress a ON a.character_id=c.id WHERE c.user_id=?');

export function selectedCharacter(db, userId) {
  return readSelectedCharacter(db).get(userId) || null;
}

export function characterById(db, userId, characterId) {
  if (typeof userId !== 'string' || typeof characterId !== 'string') return null;
  return db.prepare('SELECT c.*,COALESCE(a.xp,0) AS adventure_xp FROM game_characters c LEFT JOIN game_adventure_progress a ON a.character_id=c.id WHERE c.id=? AND c.user_id=?').get(characterId, userId) || null;
}

export function listCharacters(db, userId) {
  return db.prepare('SELECT c.id,c.slot,c.name,c.hero_class,c.appearance_json,a.xp,o.phase,o.card_started_at FROM game_characters c LEFT JOIN game_character_onboarding o ON o.character_id=c.id LEFT JOIN game_adventure_progress a ON a.character_id=c.id WHERE c.user_id=? ORDER BY c.slot').all(userId)
    .map(row => ({ id: row.id, slot: row.slot, name: row.name, heroClass: row.hero_class, appearance: sanitizeAppearance(JSON.parse(row.appearance_json)), level: characterLevel(row.xp || 0), onboarding:onboardingView(row) }));
}

// Called by the ordinary join transaction. Slot one also initializes selection and zero XP.
export function createFirstCharacter(db, userId, { name, heroClass, spawn, activeUntil, partyId }) {
  db.prepare('INSERT INTO game_characters(id,user_id,slot,name,hero_class,x,y,active_until,party_id) VALUES(?,?,1,?,?,?,?,?,?)')
    .run(randomUUID(), userId, name, heroClass, spawn.x, spawn.y, activeUntil, partyId);
  return selectedCharacter(db, userId);
}
