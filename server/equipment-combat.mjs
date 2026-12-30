import { randomInt } from 'node:crypto';
import { deriveEquipmentModifiers, normalizeEquipmentSlot } from '../shared/equipment-rules.mjs';
import { reusableStatement } from './database.mjs';
import { unequipItem } from './item-instances.mjs';

// Load only worn slots and the gems in those slots. The versioned adapters are
// the ones the hero actually owns, even when a catalog definition has changed.
const wornRows = reusableStatement(`SELECT h.id,h.slot,h.definition_id,v.adapter,c.hero_class,
  g.id AS gem_id,g.definition_id AS gem_definition,g.socket_index,gv.adapter AS gem_adapter
  FROM game_item_instances h JOIN game_characters c ON c.id=h.hero_id
  JOIN game_item_versions v ON v.definition_id=h.definition_id AND v.version=h.definition_version
  LEFT JOIN game_item_instances g ON g.host_id=h.id AND g.location='socket'
  LEFT JOIN game_item_versions gv ON gv.definition_id=g.definition_id AND gv.version=g.definition_version
  WHERE h.hero_id=? AND h.location='equipped' ORDER BY h.slot,g.socket_index`);

export function wornEquipment(db,heroId) {
  const rows = wornRows(db).all(heroId);
  if (!rows.length) return null;
  const equipment = new Map(), definitions = new Map(), slots = new Set();
  for (const row of rows) {
    if (!equipment.has(row.id)) {
      equipment.set(row.id,{instanceId:row.id,definitionId:row.definition_id,slot:row.slot,sockets:[]});
      definitions.set(row.id,JSON.parse(row.adapter));
      slots.add(row.slot);
    }
    if (row.gem_id) {
      equipment.get(row.id).sockets.push({socketIndex:row.socket_index,gem:{instanceId:row.gem_id,definitionId:row.gem_definition}});
      definitions.set(row.gem_id,JSON.parse(row.gem_adapter));
    }
  }
  const resolve = (_,instanceId) => definitions.get(instanceId);
  return {...deriveEquipmentModifiers(rows[0].hero_class,[...equipment.values()],{
    resolveEquipment:resolve,resolveGem:resolve,
  }),slots};
}

export function loadoutEffect(worn) {
  // Physical damage and armor percentages settle only when a hit lands.
  const scale = Object.fromEntries(Object.entries(worn.gemBonusBasisPoints)
    .filter(([stat]) => stat !== 'damage' && stat !== 'armor')
    .map(([stat,points]) => [stat,1+points/10000]));
  return {id:'equipped-instance-loadout',name:'Equipped gear',flat:worn.flatStats,scale};
}

export function settleEquipmentDamage(db,heroId,damage,room) {
  if (!(damage>0 && room>damage)) return damage;
  const rate = wornEquipment(db,heroId)?.gemBonusBasisPoints.damage;
  if (!rate) return damage;
  if (!db.isTransaction) throw Error('Damage settlement requires a transaction');
  const old = db.prepare('SELECT remainder FROM game_quartz_damage WHERE character_id=?').get(heroId);
  const points = Math.floor(damage)*rate + (old?.remainder ?? 0);
  const extra = Math.min(Math.floor(room-damage),Math.floor(points/10000));
  db.prepare(`INSERT INTO game_quartz_damage(character_id,remainder) VALUES(?,?)
    ON CONFLICT(character_id) DO UPDATE SET remainder=excluded.remainder`).run(heroId,points%10000);
  return damage+extra;
}

// Two percent of two armor blocks an extra point on four percent of incoming
// hits. Avoid flattening small bonuses to zero on low-level equipment.
export function roundArmorBonus(armor,rate,roll) {
  const points = armor*rate;
  return Math.floor(points/10000)+(roll < points%10000 ? 1 : 0);
}
export function settleEquipmentArmor(db,heroId,armor,incoming) {
  if (armor<=0 || armor>=incoming) return armor;
  const rate = wornEquipment(db,heroId)?.gemBonusBasisPoints.armor;
  return rate ? armor+roundArmorBonus(armor,rate,randomInt(10000)) : armor;
}

export function stowPhysicalSlot(db,heroId,legacySlot,requestId) {
  const slot = normalizeEquipmentSlot(legacySlot);
  if (!slot) return;
  const item = db.prepare(`SELECT id,realm_id,version FROM game_item_instances
    WHERE hero_id=? AND location='equipped' AND slot=?`).get(heroId,slot);
  if (!item) return;
  unequipItem(db,{heroId,realmId:item.realm_id},{key:requestId,instanceId:item.id,version:item.version});
  db.prepare('DELETE FROM game_quartz_damage WHERE character_id=?').run(heroId);
}
