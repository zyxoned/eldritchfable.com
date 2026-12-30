// Server-internal repository. Callers authorize the current session, controller, real
// ordinary actor, scene and event inside the enclosing write transaction on every call,
// including replays. Registration, legacy import and finite commands are trusted only.
// Registering a public definition never schedules issuance or qualifies a hero for loot.
import { createHash, randomUUID } from 'node:crypto';
import { EQUIPMENT_CATALOG, GEM_CATALOG, ITEM_RARITIES } from '../shared/equipment-catalog.mjs';
import { PLAYER_CLASS_IDS } from '../shared/class-catalog.mjs';
import { deriveCombatStats, normalizeEquipmentSlot, validateLoadout } from '../shared/equipment-rules.mjs';

function string(value, label) {
  if (typeof value !== 'string' || !value.trim() || value !== value.trim()) throw new Error('Invalid ' + label);
  return value;
}
function integer(value, min, label) {
  if (!Number.isSafeInteger(value) || value < min) throw new Error('Invalid ' + label);
  return value;
}
// Canonical JSON makes object-key ordering irrelevant to registration and request hashes.
// Reject data JSON would silently discard or coerce (including nonfinite stat values).
function sorted(value) {
  if (Array.isArray(value)) return Array.from(value, sorted);
  if (value && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(Object.keys(value).sort().map(key => [key, sorted(value[key])]));
  }
  if (value === null || typeof value === 'string' || typeof value === 'boolean' || Number.isFinite(value)) return value;
  throw new Error('Expected JSON data');
}
function json(value) { return JSON.stringify(sorted(value)); }
function nameKey(name) { return name.normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]/gu, ''); }

let scope = 0;
function transaction(db, work, write = true) {
  if (!db.prepare('PRAGMA foreign_keys').get().foreign_keys) throw new Error('Item storage requires foreign_keys');
  const nested = db.isTransaction;
  const savepoint = 'item_repository_' + (++scope);
  db.exec(nested ? 'SAVEPOINT ' + savepoint : write ? 'BEGIN IMMEDIATE' : 'BEGIN');
  try {
    const result = work();
    db.exec(nested ? 'RELEASE ' + savepoint : 'COMMIT');
    return result;
  } catch (error) {
    if (db.isTransaction) {
      if (nested) db.exec('ROLLBACK TO ' + savepoint + '; RELEASE ' + savepoint);
      else db.exec('ROLLBACK');
    }
    throw error;
  }
}
const allCatalog = [...EQUIPMENT_CATALOG, ...GEM_CATALOG];
function catalogIdentity(id, name, kind, rarity) {
  const keys = new Set([nameKey(id), nameKey(name)]);
  return allCatalog.every(item => {
    if (!keys.has(nameKey(item.id)) && !keys.has(nameKey(item.name))) return true;
    return item.id === id && item.name === name && item.kind === kind && item.rarity === rarity;
  });
}
function enableRegistration(db) {
  db.function('game_item_key', { deterministic: true }, nameKey);
  db.function('game_item_catalog_identity', { deterministic: true },
    (id, name, kind, rarity) => Number(catalogIdentity(id, name, kind, rarity)));
}
function validateAdapter(adapter) {
  const { id, name, kind, rarity, classIds } = adapter;
  string(id, 'definition ID');
  string(name, 'definition name');
  if (!nameKey(id) || !nameKey(name) || !ITEM_RARITIES.includes(rarity) || !['gem','equipment'].includes(kind)) {
    throw new Error('Invalid definition');
  }
  if (!catalogIdentity(id, name, kind, rarity)) {
    throw new Error('Conflicting public definition identity');
  }
  if (classIds !== undefined && (!Array.isArray(classIds) || !classIds.length ||
      !classIds.every(classId => PLAYER_CLASS_IDS.includes(classId)))) throw new Error('Invalid class restrictions');
  const classId = classIds?.[0] ?? PLAYER_CLASS_IDS[0];
  const gem = kind === 'gem';
  // Use the reviewed loadout validator for both kinds, including its gem bonus bounds.
  const host = gem ? {
    id: 'validation-host', name: 'Validation host', kind: 'equipment', rarity: 'Common',
    slot: 'armor', socketCount: 1, flatStats: {},
  } : adapter;
  const slot = host.slot === 'ring' ? 'ring1' : normalizeEquipmentSlot(host.slot);
  if (!gem && host.slot !== 'ring' && host.slot !== slot) throw new Error('Expected canonical definition slot');
  validateLoadout(classId, [{
    slot, instanceId: 'equipment', definitionId: host.id,
    sockets: gem ? [{ socketIndex: 0, gem: { instanceId: 'gem', definitionId: id } }] : [],
  }], { resolveEquipment: () => host, resolveGem: () => adapter });
}

export function registerDefinition(db, adapter, version) {
  validateAdapter(adapter);
  enableRegistration(db);
  integer(version, 1, 'definition version');
  const bytes = json(adapter);
  return transaction(db, () => {
    const { id, name, kind, rarity } = adapter;
    const previous = db.prepare('SELECT * FROM game_item_definitions WHERE id=?').get(id);
    if (!previous) {
      db.prepare('INSERT INTO game_item_definitions(id,id_key,name,name_key,kind,rarity) VALUES (?,?,?,?,?,?)')
        .run(id, nameKey(id), name, nameKey(name), kind, rarity);
    } else if (previous.name !== name || previous.kind !== kind || previous.rarity !== rarity) {
      throw new Error('Conflicting definition identity');
    }
    const existing = db.prepare('SELECT adapter FROM game_item_versions WHERE definition_id=? AND version=?').get(id, version);
    if (!existing) db.prepare('INSERT INTO game_item_versions VALUES (?,?,?)').run(id, version, bytes);
    else if (existing.adapter !== bytes) throw new Error('Conflicting definition version');
  });
}

function ordinaryHero(db, { heroId, realmId }) {
  const hero = db.prepare('SELECT c.id, c.hero_class FROM game_characters c JOIN game_character_locations l ON l.character_id=c.id WHERE c.id=? AND l.realm_id=?')
    .get(string(heroId, 'hero ID'), string(realmId, 'realm ID'));
  if (!hero || !PLAYER_CLASS_IDS.includes(hero.hero_class)) throw new Error('Ordinary hero required in this realm');
  return hero;
}
function ownedRows(db, { heroId, realmId }) {
  return db.prepare(`SELECT i.id, i.definition_id AS definitionId, i.definition_version AS definitionVersion,
    i.location, i.slot, i.host_id AS hostId, i.socket_index AS socketIndex, i.version,
    i.acquired_at AS acquiredAt, i.custody_start AS custodyStart, v.adapter
    FROM game_item_current i JOIN game_item_versions v
    ON v.definition_id = i.definition_id AND v.version = i.definition_version
    WHERE i.owner_id = ? AND i.realm_id = ? ORDER BY i.id`).all(heroId, realmId);
}
function projection(db, actor) {
  return ownedRows(db, actor).map(({ adapter, ...row }) => row);
}
export function inventory(db, actor) {
  return transaction(db, () => {
    ordinaryHero(db, actor);
    return projection(db, actor);
  }, false);
}
export function combatStats(db, actor, trustedBaseStats) {
  return transaction(db, () => {
    const hero = ordinaryHero(db, actor);
    const rows = ownedRows(db, actor);
    const definitions = new Map(rows.map(row => [row.id, JSON.parse(row.adapter)]));
    const equipped = new Map(rows.filter(row => row.location === 'equipped').map(row => [row.id, {
      instanceId: row.id, definitionId: row.definitionId, slot: row.slot, sockets: [],
    }]));
    for (const gem of rows.filter(row => row.location === 'socket')) {
      equipped.get(gem.hostId)?.sockets.push({
        socketIndex: gem.socketIndex, gem: { instanceId: gem.id, definitionId: gem.definitionId },
      });
    }
    const resolve = (_definition, instance) => definitions.get(instance);
    return deriveCombatStats(hero.hero_class, trustedBaseStats, [...equipped.values()], {
      resolveEquipment: resolve, resolveGem: resolve,
    });
  }, false);
}

function command(db, action, actor, request, fields, apply) {
  const { key, ...payload } = request;
  string(key, 'operation key');
  if (Object.keys(payload).some(field => !fields.includes(field))) throw new Error('Unsupported item request field');
  const { realmId } = actor;
  const system = action === 'initialize';
  const heroId = system ? null : actor.heroId;
  const principal = system ? 'realm/' + string(realmId, 'realm ID') : 'hero/' + string(heroId, 'hero ID');
  const digest = createHash('sha256').update(json({ realmId, payload })).digest('hex');
  return transaction(db, () => {
    if (!system) ordinaryHero(db, actor);
    let op = db.prepare('SELECT * FROM game_item_operations WHERE action=? AND principal=? AND request_key=?')
      .get(action, principal, key);
    const replayed = !!op;
    if (op && op.payload_hash !== digest) throw new Error('Conflicting operation payload');
    if (!op) {
      op = { id: randomUUID(), at: Date.now() };
      db.prepare(`INSERT INTO game_item_operations(id,action,realm_id,hero_id,request_key,payload_hash,at)
        VALUES (?,?,?,?,?,?,?)`).run(op.id, action, realmId, heroId, key, digest, op.at);
      apply(op);
    }
    if (system) {
      const { instance_id: instanceId } = db.prepare('SELECT instance_id FROM game_item_history WHERE operation_id=?').get(op.id);
      return { replayed, instanceId };
    }
    return { replayed, items: projection(db, actor) };
  });
}

const definitionFields = ['definitionId','definitionVersion'];
function allocate(db, op, actor, request, { location, id = randomUUID(), slot = null, place = null,
    finite = 0, raw = null, proof = request.key, acquiredAt = op.at }) {
  const { definitionId, definitionVersion } = request;
  const def = db.prepare(`SELECT d.rarity FROM game_item_definitions d JOIN game_item_versions v
    ON d.id = v.definition_id WHERE d.id=? AND v.version=?`).get(
    string(definitionId, 'definition ID'), integer(definitionVersion, 1, 'definition version'));
  if (!def || (def.rarity === 'Unique') !== Boolean(finite)) throw new Error('Definition unavailable for this allocation');
  db.prepare(`INSERT INTO game_item_instances
    (id,realm_id,definition_id,definition_version,finite,raw_snapshot,provenance,acquired_at,
     version,operation_id,location,hero_id,slot,place)
    VALUES (?,?,?,?,?,?,?,?,1,?,?,?,?,?)`).run(id, actor.realmId, definitionId, definitionVersion, finite,
      raw, proof, acquiredAt, op.id, location, actor.heroId ?? null, slot, place);
}
export function grantItem(db, actor, request) {
  return command(db, 'grant', actor, request, definitionFields, op => allocate(db, op, actor, request, { location: 'bag' }));
}
// Caller passes the original source TEXT, grant proof and timestamp without parsing/reserializing.
export function importLegacy(db, actor, request) {
  return command(db, 'import', actor, request, [...definitionFields,'instanceId','rawSnapshot','provenance','acquiredAt','slot'], op => {
    if (typeof request.rawSnapshot !== 'string' || typeof request.provenance !== 'string') throw new Error('Missing legacy proof');
    const slot = request.slot == null ? null : requestedSlot(request.slot);
    allocate(db, op, actor, request, {
      location: slot ? 'equipped' : 'bag', id: string(request.instanceId, 'legacy ID'),
      slot, raw: request.rawSnapshot, proof: request.provenance, acquiredAt: integer(request.acquiredAt, 0, 'acquisition time'),
    });
  });
}
// Internal activation primitive. Persistent realm is the registry key across all planes.
export function initializeFinite(db, realmId, request) {
  const actor = { realmId };
  return command(db, 'initialize', actor, request, [...definitionFields,'site'], op => {
    allocate(db, op, actor, request, { location: 'world', finite: 1, place: string(request.site, 'world site') });
  });
}
function owned(db, actor, id, version) {
  const row = db.prepare('SELECT * FROM game_item_current WHERE id=? AND realm_id=? AND owner_id=?')
    .get(string(id, 'instance ID'), actor.realmId, actor.heroId);
  if (!row || row.version !== integer(version, 1, 'expected version')) throw new Error('Stale or unavailable item');
  return row;
}
function requireLocation(row, expected) {
  if (row.location !== expected) throw new Error('Unexpected source location');
}
function move(db, op, row, location, { heroId = null, slot = null, hostId = null, index = null,
    custody = row.custody_start } = {}) {
  const result = db.prepare(`UPDATE game_item_instances SET operation_id=?, version=version+1,
    location=?, hero_id=?, slot=?, host_id=?, socket_index=?, place=NULL, custody_start=?
    WHERE id=? AND version=? AND realm_id=? AND location=? AND hero_id IS ? AND host_id IS ?`)
    .run(op.id, location, heroId, slot, hostId, index, custody, row.id, row.version,
      row.realm_id, row.location, row.hero_id, row.host_id);
  if (result.changes !== 1) throw new Error('Item changed during operation');
}
// System-only handoff. A caller must independently prove a legitimate world opportunity,
// contributor/build eligibility and control. No lottery, reclaim scheduler or HTTP route.
export function claimFiniteForHero(db, actor, request) {
  return command(db, 'claim', actor, request, ['instanceId','version','site'], op => {
    const row = db.prepare(`SELECT * FROM game_item_instances WHERE id=? AND realm_id=? AND version=?
      AND location='world' AND finite=1 AND place=?`).get(string(request.instanceId, 'instance ID'), actor.realmId,
        integer(request.version, 1, 'expected version'), string(request.site, 'world site'));
    if (!row) throw new Error('Stale or unavailable world item');
    move(db, op, row, 'bag', { heroId: actor.heroId, custody: op.at });
  });
}
const itemFields = ['instanceId','version'];
function requestedSlot(value) {
  const slot = normalizeEquipmentSlot(value);
  if (!slot) throw new Error('Invalid equipment slot');
  return slot;
}
export function equipItem(db, actor, request) {
  return command(db, 'equip', actor, request, [...itemFields,'slot','displaced'], op => {
    const item = owned(db, actor, request.instanceId, request.version);
    requireLocation(item, 'bag');
    const slot = requestedSlot(request.slot);
    const current = db.prepare("SELECT id FROM game_item_instances WHERE hero_id=? AND slot=? AND location='equipped'").get(actor.heroId, slot);
    if ((current?.id ?? null) !== (request.displaced?.instanceId ?? null)) throw new Error('Equipment slot changed');
    if (current) {
      const old = owned(db, actor, current.id, request.displaced.version);
      move(db, op, old, 'bag', { heroId: actor.heroId });
    }
    move(db, op, item, 'equipped', { heroId: actor.heroId, slot });
  });
}
export function unequipItem(db, actor, request) {
  return command(db, 'unequip', actor, request, itemFields, op => {
    const item = owned(db, actor, request.instanceId, request.version);
    requireLocation(item, 'equipped');
    move(db, op, item, 'bag', { heroId: actor.heroId });
  });
}

// spend is trusted synchronous same-connection SQL only. It must throw on failure;
// external effects, transaction control and asynchronous callbacks are outside this API.
function socketCommand(db, action, actor, request, spend) {
  return command(db, action, actor, request, [...itemFields,'hostId','hostVersion','socketIndex'], op => {
    const host = owned(db, actor, request.hostId, request.hostVersion);
    const gem = owned(db, actor, request.instanceId, request.version);
    const index = integer(request.socketIndex, 0, 'socket index');
    if (!['equipped','bag'].includes(host.location)) throw new Error('Unavailable host');
    if (action === 'socket') {
      requireLocation(gem, 'bag');
      move(db, op, gem, 'socket', { hostId: host.id, index });
    } else {
      requireLocation(gem, 'socket');
      if (gem.host_id !== host.id || gem.socket_index !== index) throw new Error('Unexpected socket source');
      move(db, op, gem, 'bag', { heroId: actor.heroId });
    }
    if (spend !== undefined) {
      if (typeof spend !== 'function' || spend.constructor.name === 'AsyncFunction') throw new Error('Expected synchronous spend');
      if (spend(db)?.then) throw new Error('Expected synchronous spend');
    }
  });
}
export function socketGem(db, actor, request, spend) { return socketCommand(db, 'socket', actor, request, spend); }
export function extractGem(db, actor, request, spend) { return socketCommand(db, 'extract', actor, request, spend); }
