import { randomUUID } from 'node:crypto';
import { REGIONS } from '../shared/world-catalog.mjs';
import { reusableStatement } from './database.mjs';
import { GameError } from './character-control.mjs';
import { eligiblePlacementRows, eligibleSeat, bindings } from './seat-eligibility.mjs';
import { initialRoadEnemies, resolveScene } from './world-scenes.mjs';

export const WORLD_CAPACITY = 8;
const RENDEZVOUS_MS = 5 * 60 * 1000;

export function fullWorld(choices = ['wait']) {
  const error = new GameError('This world is full. Wait for a seat and retry.', 409, 'INSTANCE_FULL');
  error.choices = choices;
  return error;
}

// The instance/slot index bounds a targeted read to eight physical rows. Generic
// packing groups those same eligible rows in one query while the writer owns the lock.
const projection = `SELECT i.id, count(seat.character_id) AS ordinary, count(seat.visitor_id) AS visitors,
  count(seat.slot) AS occupied, count(seat.slot) FILTER (WHERE seat.user_id IS NOT $viewer) AS others
  FROM game_world_instances i LEFT JOIN game_world_seats seat ON seat.instance_id=i.id AND ${eligibleSeat}`;
const instanceSeats = reusableStatement(projection + ' WHERE i.id=$instance GROUP BY i.id');
const packedInstance = reusableStatement(projection + ` WHERE i.realm_id=$realm AND i.id IS NOT $skip GROUP BY i.id
  HAVING others<$capacity ORDER BY others DESC,i.creation_order,i.id LIMIT 1`);

export function occupancy(db, instanceId, time, viewer = null) {
  const {ordinary,visitors,occupied,others} = instanceSeats(db).get({...bindings(time), instance:instanceId, viewer});
  return { ordinary, visitors, occupied, capacity:WORLD_CAPACITY, free:WORLD_CAPACITY-occupied, freeForViewer:WORLD_CAPACITY-others };
}

function createInstance(db, realmId) {
  const id = randomUUID();
  db.prepare(`INSERT INTO game_world_instances(id,realm_id,creation_order)
    SELECT ?,?,COALESCE(MAX(creation_order),0)+1 FROM game_world_instances WHERE realm_id=?`)
    .run(id, realmId, realmId);
  const insertRoad = db.prepare(`INSERT INTO game_scenes(id,realm_id,kind,region_id,enemies_json,effects_json,instance_id)
    VALUES(?,?,'outdoor',?,?,'[]',?)`);
  for (const region of Object.values(REGIONS)) {
    insertRoad.run(randomUUID(), realmId, region.id, JSON.stringify(initialRoadEnemies(region)), id);
  }
  return id;
}

// The caller holds BEGIN IMMEDIATE through destination choice, placement and the request receipt.
export function chooseInstance(db, { userId, realmId, target, alternate, partyId, operationId, choices, time }) {
  if (operationId) {
    const rendezvous = db.prepare('SELECT instance_id,expires_at FROM game_world_rendezvous WHERE party_id=? AND operation_id=?')
      .get(partyId, operationId);
    if (!rendezvous) {
      const id = createInstance(db, realmId);
      db.prepare('INSERT INTO game_world_rendezvous VALUES(?,?,?,?)').run(partyId, operationId, id, time + RENDEZVOUS_MS);
      return id;
    }
    if (rendezvous.expires_at <= time) {
      throw new GameError('Start a new rendezvous with your party.', 409, 'RENDEZVOUS_EXPIRED');
    }
    target = rendezvous.instance_id;
  }
  if (target && !alternate) {
    if (!db.prepare('SELECT 1 FROM game_world_instances WHERE realm_id=? AND id=?').get(realmId, target)) {
      throw new GameError('This world is unavailable.', 409, 'WORLD_CHANGED');
    }
    if (!occupancy(db, target, time, userId).freeForViewer) throw fullWorld(choices);
    return target;
  }
  const packed = packedInstance(db).get({...bindings(time), realm:realmId, viewer:userId,
    skip:alternate ? target : null, capacity:WORLD_CAPACITY});
  return packed?.id || createInstance(db, realmId);
}

export function claimSeat(db, actor, instanceId) {
  const current = db.prepare('SELECT * FROM game_world_seats WHERE user_id=?').get(actor.user_id);
  const sameActor = current && (actor.is_admin ? current.visitor_id : current.character_id) === actor.id;
  if (sameActor && current.instance_id === instanceId) {
    db.prepare('UPDATE game_world_seats SET expires_at=? WHERE user_id=? AND expires_at!=?')
      .run(actor.active_until, actor.user_id, actor.active_until);
    return;
  }
  const occupied = db.prepare('SELECT slot FROM game_world_seats WHERE instance_id=? AND user_id!=? ORDER BY slot')
    .all(instanceId, actor.user_id);
  let slot = 1;
  for (const row of occupied) {
    if (row.slot !== slot) break;
    slot++;
  }
  if (slot > WORLD_CAPACITY) throw fullWorld();
  db.prepare('DELETE FROM game_world_seats WHERE user_id=?').run(actor.user_id);
  db.prepare('INSERT INTO game_world_seats(user_id,instance_id,slot,character_id,visitor_id,expires_at) VALUES(?,?,?,?,?,?)')
    .run(actor.user_id, instanceId, slot, actor.is_admin ? null : actor.id, actor.is_admin ? actor.id : null, actor.active_until);
}

export function migrateInstanceSeats(db, time) {
  for (const actor of eligiblePlacementRows(db, time)) {
    const table = actor.is_admin ? 'game_admin_characters' : 'game_characters';
    const candidate = db.prepare('SELECT * FROM ' + table + ' WHERE id=?').get(actor.id);
    if (!resolveScene(db, { ...candidate, is_admin: actor.is_admin }, time)) continue;
    if (!occupancy(db, actor.instance_id, time, actor.user_id).freeForViewer) {
      throw Error('World instance cutover deferred: more than eight eligible joined accounts. Wait for prior-version leases to drain.');
    }
    claimSeat(db, actor, actor.instance_id);
    if (!actor.is_admin && db.prepare("SELECT 1 FROM game_parties WHERE id=? AND mode='open'").get(candidate.party_id)) {
      issueInvite(db, candidate, actor.instance_id);
    }
  }
  if (db.prepare('PRAGMA foreign_key_check').get()) throw Error('World instance migration foreign key violation');
}

export function inviteFor(db, actor) {
  const invitation = db.prepare(`SELECT t.token FROM game_world_invites t JOIN game_world_seats s
    ON s.character_id=t.host_id AND s.instance_id=t.instance_id WHERE t.host_id=? AND t.party_id=?`)
    .get(actor.id, actor.party_id);
  return invitation?.token ?? null;
}

export function issueInvite(db, actor, instanceId) {
  db.prepare('INSERT INTO game_world_invites VALUES(?,?,?,?) ON CONFLICT(host_id,party_id,instance_id) DO NOTHING')
    .run(randomUUID(), actor.id, actor.party_id, instanceId);
}
