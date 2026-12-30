import { randomUUID } from 'node:crypto';
import { GameError } from './character-control.mjs';
import { reusableStatement } from './database.mjs';
import { getEquipmentDefinition, ITEM_RARITIES, STARTER_WEAPON_IDS } from '../shared/equipment-catalog.mjs';
import { STARTER_KITS } from '../shared/starter-kits.mjs';

const CARD_MS = 8000;
const read = reusableStatement('SELECT phase,card_started_at FROM game_character_onboarding WHERE character_id=?');

export function onboardingView(row) {
  if (!row?.phase) return null;
  return {phase:row.phase, cardStartedAt:row.card_started_at, cardEndsAt:row.card_started_at === null ? null : row.card_started_at + CARD_MS};
}
export function onboarding(db,id) {
  return onboardingView(read(db).get(id));
}

// Both character creation entry points call this once inside their creation transaction.
export function giveStarterKit(db, hero, choice, time) {
  const kit = STARTER_KITS.find(value => value.id === (choice === undefined ? 'gear' : choice));
  if (!kit) throw new GameError('Choose one available starter kit.',400,'INVALID_STARTER_KIT');
  if (choice !== undefined) db.prepare("INSERT INTO game_character_onboarding(character_id,starter_kit,phase) VALUES(?,?,'intro')").run(hero.id,kit.id);
  const worn = ['worn-clothes', STARTER_WEAPON_IDS[hero.hero_class]].filter(Boolean);
  const issue = db.prepare(`INSERT INTO game_owned_equipment(id,character_id,grant_key,hero_class,slot,definition_json,equipped,acquired_at)
    VALUES(?,?,?,?,?,?,?,?)`);
  for (const id of [...worn,...(kit.equipment || [])]) {
    const item = getEquipmentDefinition(id);
    const definition = { id, name:item.name, slot:item.slot, level:1, rarity:item.rarity,
      effect:{id, name:item.name, flat:item.flatStats} };
    issue.run(randomUUID(),hero.id,'starter:'+id,hero.hero_class,item.slot,JSON.stringify(definition),Number(worn.includes(id)),time);
  }
  for (const [material,quantity] of Object.entries(kit.materials || {})) {
    db.prepare('INSERT INTO game_materials(character_id,material_id,quantity) VALUES(?,?,?)').run(hero.id,material,quantity);
  }
}

export function advanceOnboarding(db,state,input,time) {
  if (!state.hero || state.visiting || input.characterId !== state.hero.id) {
    throw new GameError('Select this hero before continuing.',409,'STALE_CONTEXT');
  }
  const phase = input.phase;
  if (phase !== 'card' && phase !== 'completed') throw new GameError('Choose a valid introduction stage.',400,'INVALID_ONBOARDING');
  const saved = onboarding(db,state.hero.id);
  if (!saved) throw new GameError('This character has no pending introduction.',409,'ONBOARDING_UNAVAILABLE');
  if (phase === saved.phase || saved.phase === 'completed') return;
  if (phase === 'card') {
    db.prepare("UPDATE game_character_onboarding SET phase='card',card_started_at=? WHERE character_id=?").run(time,state.hero.id);
  } else {
    if (saved.phase !== 'card' || time < saved.cardEndsAt) throw new GameError('The advice card is still showing.',409,'ONBOARDING_WAIT');
    db.prepare("UPDATE game_character_onboarding SET phase='completed' WHERE character_id=?").run(state.hero.id);
  }
}

export function ownedGearDefinition(item) {
  const d = JSON.parse(item.definition_json);
  const level = d.itemLevel ?? d.level;
  return { name:d.name, level:Number.isSafeInteger(level) && level > 0 ? level : 1,
    rarity:ITEM_RARITIES.includes(d.rarity) ? d.rarity : null, slot:item.slot };
}

// Level first. Equal levels use Unique > Legendary > Rare > Uncommon > Common > ungraded.
// Equal ranks keep the oldest acquisition, then its durable ID.
export function starterShowcase(db,userId) {
  let best = null;
  const items = db.prepare(`SELECT i.slot,i.definition_json,i.acquired_at AS acquired_at,i.id AS item_id FROM game_owned_equipment i
    JOIN game_characters c ON c.id=i.character_id WHERE c.user_id=?
    UNION ALL SELECT coalesce(i.slot,json_extract(v.adapter,'$.slot')),v.adapter,i.acquired_at,i.id FROM game_item_instances i
    JOIN game_characters c ON c.id=i.hero_id JOIN game_item_definitions d ON d.id=i.definition_id AND d.kind='equipment'
    JOIN game_item_versions v ON v.definition_id=i.definition_id AND v.version=i.definition_version
    WHERE c.user_id=? ORDER BY acquired_at,item_id`).iterate(userId,userId);
  for (const item of items) {
    const candidate = ownedGearDefinition(item);
    if (typeof candidate.name !== 'string' || !candidate.name.trim()) continue;
    if (!best || candidate.level > best.level || (candidate.level === best.level &&
      ITEM_RARITIES.indexOf(candidate.rarity) > ITEM_RARITIES.indexOf(best.rarity))) best=candidate;
  }
  return best;
}
