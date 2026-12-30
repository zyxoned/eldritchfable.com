import { getEquipmentDefinition, getGemDefinition } from '../shared/equipment-catalog.mjs';
import { grantItem, registerDefinition } from './item-instances.mjs';

// The previously qualified socket migration also granted existing Guardian completions.
export function migrateDistrictGear(db) {
  const definitions = [getEquipmentDefinition('journeyer-coat'), getGemDefinition('red-quartz')];
  for (const definition of definitions) registerDefinition(db, definition, 1);
  const heroes = db.prepare(`SELECT c.id AS heroId,l.realm_id AS realmId FROM game_characters c
    JOIN game_character_locations l ON l.character_id=c.id WHERE c.claimed=1`).all();
  for (const hero of heroes) for (const definition of definitions) {
    grantItem(db, hero, { key: 'guardian-of-the-glade:' + definition.id, definitionId: definition.id, definitionVersion: 1 });
  }
}
