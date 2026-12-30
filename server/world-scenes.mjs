import { randomUUID } from 'node:crypto';
import { sameWalkingArea } from '../shared/frontier-catalog.mjs';
import { DEFAULT_REGION_ID, REGIONS } from '../shared/world-catalog.mjs';
import { RESOURCE_NODES } from '../shared/skill-catalog.mjs';
import { authoredAdmission } from './authored-engine.mjs';
import { eligibleExpeditionActor } from './expedition-routes.mjs';
import { GameError } from './character-control.mjs';
import { reusableStatement, transaction } from './database.mjs';

const REALM = 'mossvale';
const roadKind = kind => kind === 'legacy' || kind === 'outdoor';
const sceneFields = 'id,realm_id,kind,party_id,region_id,run_id,stage,event_id,revision';
const unavailable = () => new GameError('That saved adventure is unavailable.',409,'PARTY_PRIVATE');

export function roadScene(db, partyId, regionId, realmId = REALM, instanceId) {
  if (!partyId && !instanceId) throw unavailable();
  const sql = partyId ? "kind='legacy' AND party_id=?" : "kind='outdoor' AND instance_id=?";
  return db.prepare('SELECT ' + sceneFields + ' FROM game_scenes WHERE realm_id=? AND region_id=? AND ' + sql)
    .get(realmId,regionId,partyId || instanceId) || null;
}

function insertRoad(db, partyId, regionId, enemies, effects, revision) {
  const id = randomUUID();
  db.prepare('INSERT INTO game_scenes(id,realm_id,kind,party_id,region_id,enemies_json,effects_json,revision) VALUES(?,?,?,?,?,?,?,?)')
    .run(id,REALM,partyId ? 'legacy' : 'outdoor',partyId,regionId,enemies,JSON.stringify(effects),revision);
  return id;
}

export function initialRoadEnemies(region) {
  return region.enemies.map(enemy => ({ ...enemy, hp: 42, respawnAt: 0, spawnId: randomUUID() }));
}

export function createPartyRoads(db, partyId) {
  for (const region of Object.values(REGIONS)) {
    const enemies = initialRoadEnemies(region);
    insertRoad(db,partyId,region.id,JSON.stringify(enemies),[],0);
  }
}

const actorKey = actor => actor.is_admin ? ['game_visitor_locations','visitor_id'] : ['game_character_locations','character_id'];

export function actorLocation(db, actor) {
  const [table,key] = actorKey(actor);
  return db.prepare('SELECT l.*,s.kind AS road_kind,s.party_id AS road_party FROM ' + table +
    ' l LEFT JOIN game_scenes s ON s.id=l.road_id WHERE l.' + key + '=?').get(actor.id);
}

function hasRoadSelection(db,actor,originalParty) {
  return Boolean(db.prepare('SELECT 1 FROM game_shared_road_returns WHERE character_id=? AND social_party_id=? AND legacy_party_id=?')
    .get(actor.id,actor.party_id,originalParty));
}

export function mayResumeLegacy(db, userId, heroId, partyId) {
  const result = db.prepare(`SELECT p.owner_user_id=? AS owner,
    EXISTS(SELECT 1 FROM game_party_memberships WHERE user_id=? AND party_id=p.id AND left_at IS NULL) AS accepted,
    EXISTS(SELECT 1 FROM game_legacy_bookmarks WHERE character_id=? AND party_id=p.id) AS saved,
    EXISTS(SELECT 1 FROM game_party_memberships WHERE user_id=? AND party_id!=p.id AND left_at IS NULL) AS conflicting
    FROM game_parties p WHERE p.id=?`).get(userId,userId,heroId ?? null,userId,partyId);
  return Boolean(result && (result.owner || result.accepted || result.saved && !result.conflicting));
}

function privateScene(db, actor, time, report) {
  if (actor.is_admin) return null;
  const admission = authoredAdmission(db);
  const event = report && admission.activeEvent(actor.id);
  if (event && report) {
    const later = db.prepare("SELECT event_id FROM game_authored_members WHERE character_id=? AND state!='recovered' AND event_id!=?")
      .all(actor.id,event.id);
    for (const row of later) report('game_authored_members',[row.event_id,actor.id],'earlier unresolved event');
  }
  const eventId=!report && admission.scope(actor.id,time);
  let authored = eventId ? db.prepare('SELECT id,kind FROM game_scenes WHERE event_id=?').get(eventId) : null;
  if (event && event.member_state !== 'pending') {
    if (admission.hero(actor.id,time) && admission.canAccessEvent(actor,event,admission.memberRules(event))) {
      authored = db.prepare('SELECT id,kind FROM game_scenes WHERE event_id=?').get(event.id);
    } else report?.('game_authored_members',[event.id,actor.id],'unavailable authored checkpoint');
  }
  const run = db.prepare(`SELECT r.id,r.party_id,m.stage,s.id AS scene_id FROM game_route_members m
    JOIN game_route_runs r ON r.id=m.run_id LEFT JOIN game_scenes s ON s.run_id=r.id AND s.stage=m.stage
    WHERE m.character_id=? AND m.state!='returned'`).get(actor.id);
  if (!run) return authored;
  if (!run.scene_id || run.party_id !== actor.party_id || !eligibleExpeditionActor(db,actor.id,time)) {
    report?.('game_route_members',[run.id,actor.id,run.stage],run.scene_id ? 'unavailable route checkpoint' : 'missing member stage');
    return authored;
  }
  return authored || {id:run.scene_id,kind:'dungeon'};
}

export function eligibleHosts(db, partyId, visitorUserId, time, historical = false) {
  const seated = historical ? '' : ` AND EXISTS(SELECT 1 FROM game_world_seats seat
    WHERE seat.character_id=c.id AND seat.user_id=c.user_id AND seat.expires_at>?)`;
  const rows = db.prepare(`SELECT c.* FROM game_selected_characters c JOIN account_users u ON u.id=c.user_id
    WHERE c.party_id=? AND c.user_id!=? AND c.active_until>? AND u.email_verified_at IS NOT NULL AND u.disabled_at IS NULL
    AND NOT EXISTS(SELECT 1 FROM game_character_control k WHERE k.user_id=c.user_id AND (k.requires_join=1 OR
      (k.session_hash IS NOT NULL AND (k.expires_at<=? OR NOT EXISTS(SELECT 1 FROM account_sessions sess WHERE sess.user_id=c.user_id
        AND sess.token_hash=k.session_hash AND sess.revoked_at IS NULL AND sess.expires_at>?)))))
    AND NOT EXISTS(SELECT 1 FROM game_party_memberships m WHERE m.user_id=c.user_id AND m.left_at IS NULL AND m.party_id!=c.party_id)
    AND NOT EXISTS(SELECT 1 FROM game_admin_characters v WHERE v.user_id=c.user_id AND v.active_until>?)
    AND NOT EXISTS(SELECT 1 FROM game_authored_members m WHERE m.character_id=c.id AND m.state!='recovered')
    AND NOT EXISTS(SELECT 1 FROM game_route_members m WHERE m.character_id=c.id AND m.state!='returned')
    ${seated} ORDER BY c.created_at,c.id`).all(partyId,visitorUserId,time,time,new Date(time).toISOString(),time,...(historical ? [] : [time]));
  return rows.flatMap(row => {
    const road = resolveScene(db,row,time);
    return road && roadKind(road.kind) ? [{...row,sceneId:road.sceneId,instanceId:road.instanceId,roadKind:road.kind}] : [];
  });
}

function visitorRoad(db, actor, saved, time, historical) {
  const session = db.prepare(`SELECT 1 FROM game_admin_characters v JOIN account_users u ON u.id=v.user_id
    JOIN account_sessions a ON a.token_hash=v.session_hash AND a.user_id=u.id WHERE v.id=? AND v.active_until>?
    AND u.role='admin' AND u.disabled_at IS NULL AND u.email_verified_at IS NOT NULL AND a.revoked_at IS NULL AND a.expires_at>?`)
    .get(actor.id,time,new Date(time).toISOString());
  if (!session) return null;
  const host = eligibleHosts(db,actor.party_id,actor.user_id,time,historical).find(row => row.region_id === actor.region_id && sameWalkingArea(actor.region_id,actor,row) &&
    (!saved.instance_id || row.instanceId === saved.instance_id) && (!saved.road_id || row.sceneId === saved.road_id));
  return host && db.prepare('SELECT id,kind FROM game_scenes WHERE id=?').get(host.sceneId);
}

export function bindVisitorRoad(db, actor, host, point = savedScenePose(db,host) || host, lastMoveAt = actor.last_move_at) {
  const saved = actorLocation(db,actor);
  setLocation(db,actor,saved,host.sceneId,host.sceneId);
  db.prepare('UPDATE game_admin_characters SET region_id=?,x=?,y=?,last_move_at=? WHERE id=?')
    .run(host.region_id,Math.round(point.x),Math.round(point.y),lastMoveAt,actor.id);
  saveScenePose(db,actor,point);
}

// This positive lookup is only for an ordinary actor already on a shared road.
// A pending/private membership, inconsistent location or other scene kind always
// goes through the complete historical/private entitlement resolver below.
const sharedRoadReads = new WeakMap();
export function canonicalOutdoorRoad(db, actor) {
  let read = sharedRoadReads.get(db);
  if (!read) {
    read = db.prepare(`SELECT s.id AS sceneId,l.realm_id AS realmId,s.region_id AS regionId,
      s.kind,l.*,l.road_id AS roadId FROM game_character_locations l
      JOIN game_scenes s ON s.id=l.scene_id AND s.realm_id=l.realm_id AND s.id=l.road_id
      WHERE l.character_id=? AND s.kind='outdoor' AND s.party_id IS NULL AND s.region_id=?
      AND NOT EXISTS(SELECT 1 FROM game_authored_members m WHERE m.character_id=l.character_id AND m.state!='recovered')
      AND NOT EXISTS(SELECT 1 FROM game_route_members m WHERE m.character_id=l.character_id AND m.state!='returned')`);
    sharedRoadReads.set(db, read);
  }
  const road = read.get(actor.id, actor.region_id);
  // Only this positive lookup proves the current saved scene, canonical road
  // and absence of either private membership together.
  return road && {
    sceneId: road.sceneId, realmId: road.realmId, instanceId: road.instance_id, regionId: road.regionId,
    kind: road.kind, generation: road.generation, roadId: road.roadId, canonical: true,
  };
}

const hasQuarrySchema = new WeakSet();
const findQuarryScene = reusableStatement(`SELECT s.id AS sceneId,l.realm_id AS realmId,
  l.instance_id AS instanceId,l.road_id AS roadId,l.generation,s.kind
  FROM game_quarry_heroes h JOIN game_quarry_parties q ON q.run_id=h.run_id
  JOIN game_character_locations l ON l.character_id=h.character_id AND l.instance_id=q.instance_id
  JOIN game_scenes s ON s.run_id=h.run_id AND s.stage=CASE h.scene WHEN 'market' THEN 1 WHEN 'gate' THEN 2 WHEN 'deep' THEN 3 END
  WHERE h.character_id=? AND q.party_id=? AND s.realm_id=l.realm_id`);
function quarryScene(db, actor) {
  // Older schema migrations resolve their historical actors before schema 24 exists.
  if (!hasQuarrySchema.has(db)) {
    if (!db.prepare("SELECT 1 FROM sqlite_master WHERE name='game_quarry_heroes' AND type='table'").get()) return null;
    hasQuarrySchema.add(db);
  }
  const place=findQuarryScene(db).get(actor.id,actor.party_id);
  return place && { ...place, regionId:actor.region_id };
}

// Actor is the server-loaded effective avatar, following controller/session authorization.
export function resolveScene(db, actor, time = Date.now(), report) {
  if (!actor?.party_id) return null;
  if (!actor.is_admin && !report) {
    const quarry = quarryScene(db, actor);
    if (quarry) return quarry;
    const road = canonicalOutdoorRoad(db,actor);
    if (road) return road;
  }
  const saved = actorLocation(db,actor);
  if (!saved) throw unavailable();
  const crossParty = saved.road_kind==='legacy' && saved.road_party!==actor.party_id &&
    !report && hasRoadSelection(db,actor,saved.road_party);
  const ownerParty = crossParty ? saved.road_party : actor.party_id;
  const road = actor.is_admin ? visitorRoad(db,actor,saved,time,Boolean(report))
    : roadScene(db,saved.road_kind==='outdoor' ? null : ownerParty,actor.region_id,saved.realm_id,saved.instance_id);
  const chamber = privateScene(db,actor,time,report);
  if (road?.kind==='legacy' && !actor.is_admin && db.prepare('SELECT 1 FROM game_legacy_parties WHERE party_id=?').get(road.party_id)) {
    const reservation=db.prepare('SELECT party_id FROM game_party_memberships WHERE user_id=? AND left_at IS NULL').get(actor.user_id);
    if ((reservation && reservation.party_id!==actor.party_id) || !mayResumeLegacy(db,actor.user_id,actor.id,road.party_id)) return null;
  }
  const current=chamber || road;
  return current ? {sceneId:current.id,realmId:saved.realm_id,instanceId:saved.instance_id,regionId:actor.region_id,kind:current.kind,
    generation:saved.generation,roadId:road?.id ?? null} : null;
}

export function savedScenePose(db, actor) {
  const saved = actorLocation(db,actor);
  return saved?.pose_x == null ? null : {x:saved.pose_x,y:saved.pose_y};
}

const poseWrite = (table,key) => reusableStatement('UPDATE ' + table +
  ' SET pose_x=?,pose_y=? WHERE ' + key + '=? AND (pose_x IS NOT ? OR pose_y IS NOT ?)');
const writeHeroPose = poseWrite('game_character_locations','character_id');
const writeVisitorPose = poseWrite('game_visitor_locations','visitor_id');
export function saveScenePose(db, actor, pose) {
  const write = actor.is_admin ? writeVisitorPose : writeHeroPose;
  write(db).run(pose?.x ?? null,pose?.y ?? null,actor.id,pose?.x ?? null,pose?.y ?? null);
}

export function loadScene(db, sceneId) {
  if (!sceneId) return null;
  const row = db.prepare('SELECT * FROM game_scenes WHERE id=?').get(sceneId);
  if (!row) throw unavailable();
  return {...row,enemies:row.enemies_json === null ? [] : JSON.parse(row.enemies_json).map(enemy => ({...enemy,regionId:row.region_id})),
    effects:row.effects_json === null ? [] : JSON.parse(row.effects_json)};
}

export function saveScene(db, scene) {
  if (!roadKind(scene.kind)) throw unavailable();
  const changed = db.prepare('UPDATE game_scenes SET enemies_json=?,effects_json=?,revision=revision+1 WHERE id=? AND revision=?')
    .run(JSON.stringify(scene.enemies),JSON.stringify(scene.effects),scene.id,scene.revision);
  if (!changed.changes) throw new GameError('Your scene changed. Refresh before continuing.',409,'SCENE_CHANGED');
  scene.revision++;
}

export function rememberRoad(db, actor, scene, originalSeat = false) {
  if (!actor || actor.is_admin || scene?.kind !== 'legacy' || scene.region_id !== actor.region_id) return;
  const owner = db.prepare('SELECT owner_user_id FROM game_parties WHERE id=?').get(scene.party_id)?.owner_user_id;
  const provenance = owner === actor.user_id ? 'owner' : originalSeat ? 'saved-seat' : 'accepted';
  // Only migration-time saved seats or real party rights can establish a bookmark.
  if (!originalSeat && provenance === 'accepted' && !mayResumeLegacy(db,actor.user_id,actor.id,scene.party_id)) return;
  db.prepare(`INSERT INTO game_legacy_bookmarks(character_id,party_id,scene_id,x,y,origin) VALUES(?,?,?,?,?,?)
    ON CONFLICT(character_id,party_id) DO UPDATE SET scene_id=excluded.scene_id,x=excluded.x,y=excluded.y
    WHERE scene_id!=excluded.scene_id OR x!=excluded.x OR y!=excluded.y`)
    .run(actor.id,scene.party_id,scene.id,actor.x,actor.y,provenance);
}

function setLocation(db, actor, saved, sceneId, roadId) {
  const [table,key] = actorKey(actor);
  if (saved.scene_id === sceneId && saved.road_id === roadId) return;
  db.prepare('UPDATE ' + table + ' SET scene_id=?,road_id=?,pose_x=NULL,pose_y=NULL,generation=generation+(scene_id IS NOT ?) WHERE ' + key + '=?')
    .run(sceneId,roadId,sceneId,actor.id);
}

// Called in the writer transaction after the existing private engines decide admission/recovery.
export function syncActorScene(db, actor, previousPose = actor, time = Date.now(), report) {
  const destination = resolveScene(db,actor,time,report);
  if (!destination) return null;
  const saved = actorLocation(db,actor);
  if (!actor.is_admin && !roadKind(destination.kind) && !saved.return_scene_id && destination.roadId) {
    db.prepare('UPDATE game_character_locations SET return_scene_id=?,return_x=?,return_y=? WHERE character_id=?')
      .run(saved.road_id || destination.roadId,previousPose.x,previousPose.y,actor.id);
  }
  const outstanding = !actor.is_admin && roadKind(destination.kind) && saved.return_scene_id &&
    db.prepare("SELECT 1 FROM game_route_members WHERE character_id=? AND state!='returned'").get(actor.id);
  const returning = !actor.is_admin && roadKind(destination.kind) && saved.return_scene_id && !outstanding;
  if (returning) {
    const previousScene = db.prepare('SELECT kind FROM game_scenes WHERE id=?').get(saved.scene_id);
    // The authored engine applies the frozen recovery point itself. A route returns to its recorded entrance.
    const road = previousScene?.kind==='dungeon' && db.prepare(
      "SELECT id,kind,region_id,party_id FROM game_scenes WHERE id=? AND realm_id=? AND kind IN ('outdoor','legacy')"
    ).get(saved.return_scene_id,saved.realm_id);
    // A stale fallback cannot attach an old party's road to a new admission.
    // A separately authorized ongoing road visit can contain a private S run.
    if (road && (road.kind==='outdoor' || road.party_id===actor.party_id ||
        hasRoadSelection(db,actor,road.party_id) && mayResumeLegacy(db,actor.user_id,actor.id,road.party_id))) {
      db.prepare('UPDATE game_characters SET region_id=?,x=?,y=? WHERE id=?')
        .run(road.region_id,Math.round(saved.return_x),Math.round(saved.return_y),actor.id);
      actor = {...actor,region_id:road.region_id,x:saved.return_x,y:saved.return_y};
      Object.assign(destination,{roadId:road.id,sceneId:road.id,regionId:road.region_id,kind:road.kind});
    }
    db.prepare('UPDATE game_character_locations SET return_scene_id=NULL,return_x=NULL,return_y=NULL WHERE character_id=?').run(actor.id);
  }
  setLocation(db,actor,saved,destination.sceneId,destination.roadId);
  if (returning && destination.sceneId === saved.return_scene_id) {
    saveScenePose(db,actor,{x:actor.x,y:actor.y});
  }
  if (destination.kind === 'legacy') {
    const road = db.prepare('SELECT id,kind,party_id,region_id FROM game_scenes WHERE id=?').get(destination.sceneId);
    rememberRoad(db,{...actor,...savedScenePose(db,actor)},road);
  }
  return {...destination,generation:saved.generation + Number(saved.scene_id !== destination.sceneId)};
}

export function transitionScene(db, actor, destination, time) {
  const apply = () => applyTransition(db, actor, destination, time);
  return db.isTransaction ? apply() : transaction(db, apply);
}

function applyTransition(db, actor, destination, time) {
  if (!actor?.party_id || !Number.isSafeInteger(time) || !destination?.sceneId) throw unavailable();
  const actors = actor.is_admin ? 'game_admin_characters' : 'game_selected_characters';
  const visitorScope = actor.is_admin
    ? " AND u.role='admin' AND c.session_hash=? AND EXISTS(SELECT 1 FROM account_sessions s WHERE s.token_hash=c.session_hash AND s.user_id=c.user_id AND s.revoked_at IS NULL AND s.expires_at>?)"
    : " AND NOT EXISTS(SELECT 1 FROM game_admin_characters v WHERE v.user_id=c.user_id AND v.active_until>?)";
  const seated = db.prepare('SELECT 1 FROM ' + actors + ' c JOIN account_users u ON u.id=c.user_id '
    + 'WHERE c.id=? AND c.user_id=? AND c.party_id=? AND c.active_until>? AND u.disabled_at IS NULL AND u.email_verified_at IS NOT NULL' + visitorScope)
    .get(actor.id, actor.user_id, actor.party_id, time, ...(actor.is_admin ? [actor.session_hash, new Date(time).toISOString()] : [time]));
  if (!seated) throw unavailable();
  const saved = actorLocation(db,actor);
  const target = db.prepare('SELECT ' + sceneFields + ' FROM game_scenes WHERE id=? AND realm_id=?').get(destination.sceneId,saved.realm_id);
  if (!target) throw unavailable();
  if (target.kind==='outdoor' && !db.prepare('SELECT 1 FROM game_scenes WHERE id=? AND instance_id=?').get(target.id,saved.instance_id ?? null)) throw unavailable();
  const expedition = !actor.is_admin && quarryScene(db, actor);
  if (expedition && expedition.sceneId !== target.id) throw unavailable();
  const locked = expedition ? { id: expedition.sceneId } : privateScene(db,actor,time);
  if (locked && locked.id !== target.id) throw unavailable();
  if (!roadKind(target.kind)) {
    if (locked?.id !== target.id) throw unavailable();
    return syncActorScene(db,actor,actor,time);
  }
  if (target.kind==='legacy' && !actor.is_admin && (!mayResumeLegacy(db,actor.user_id,actor.id,target.party_id) ||
      target.party_id!==actor.party_id && !hasRoadSelection(db,actor,target.party_id))) throw unavailable();
  if (actor.is_admin && !eligibleHosts(db,actor.party_id,actor.user_id,time).some(host=>host.sceneId===target.id)) throw unavailable();
  const previous = saved.scene_id && loadScene(db,saved.scene_id);
  actor = {...actor,...savedScenePose(db,actor)};
  rememberRoad(db,actor,previous);
  const bookmark = target.kind === 'legacy' && !actor.is_admin && db.prepare(
    'SELECT x,y FROM game_legacy_bookmarks WHERE character_id=? AND party_id=? AND scene_id=?').get(actor.id,target.party_id,target.id);
  const point = bookmark || destination.returnPoint || (actor.region_id === target.region_id ? actor : REGIONS[target.region_id].spawn);
  const table = actor.is_admin ? 'game_admin_characters' : 'game_characters';
  db.prepare('UPDATE ' + table + ' SET region_id=?,x=?,y=? WHERE id=?')
    .run(target.region_id,Math.round(point.x),Math.round(point.y),actor.id);
  setLocation(db,actor,saved,target.id,target.id);
  saveScenePose(db,actor,point);
  const arrived = {...actor,region_id:target.region_id,x:point.x,y:point.y};
  return syncActorScene(db,arrived,arrived,time);
}

export function migrateWorldScenes(db) {
  const issue = db.prepare('INSERT INTO game_world_discrepancies VALUES(?,?,?)');
  const report = (table,key,reason) => issue.run(table,JSON.stringify(key),reason);
  const time = Date.now();
  createPartyRoads(db,null);
  const matches = new Map();
  for (const party of db.prepare('SELECT * FROM game_parties').all()) {
    const effects = new Map(Object.keys(REGIONS).map(id => [id,[]]));
    const values = JSON.parse(party.effects_json);
    if (!Array.isArray(values)) report('game_parties',[party.id,'effects_json'],'expected array');
    else values.forEach((effect,index) => {
      const region = effect && typeof effect === 'object' && !Array.isArray(effect)
        ? (Object.hasOwn(effect,'regionId') ? effect.regionId : DEFAULT_REGION_ID) : null;
      if (effects.has(region) && Number.isFinite(effect.at)) effects.get(region).push(effect);
      else report('game_parties',[party.id,'effects_json',index],'unknown effect region or shape');
    });
    for (const region of Object.values(REGIONS)) {
      const glade = region.id === DEFAULT_REGION_ID;
      const origin = glade ? party : db.prepare('SELECT enemies_json FROM game_region_worlds WHERE party_id=? AND region_id=?').get(party.id,region.id);
      const table = glade ? 'game_parties' : 'game_region_worlds';
      let raw = origin?.enemies_json ?? '[]';
      const array = JSON.parse(raw);
      if (!origin || !Array.isArray(array)) {
        report(table,[party.id,region.id],origin ? 'expected enemy array' : 'missing saved region'); raw='[]';
      }
      const valid = [];
      const candidates = [];
      if (Array.isArray(array)) array.forEach((enemy,index) => {
        const identifiable = typeof enemy?.id === 'string' && typeof enemy.spawnId === 'string' && enemy.spawnId;
        const playable = identifiable && (!Object.hasOwn(enemy,'regionId') || enemy.regionId === region.id)
          && [enemy.hp,enemy.x,enemy.y].every(Number.isFinite)
          && (Number.isFinite(enemy.respawnAt) || enemy.hp > 0 && !Object.hasOwn(enemy,'respawnAt'));
        if (identifiable) candidates.push({key:JSON.stringify([party.id,enemy.id,enemy.spawnId]),playable});
        if (playable) valid.push(enemy);
        else report(table,[party.id,region.id,index],'unmapped enemy shape or region');
      });
      if (Array.isArray(array) && valid.length !== array.length) raw = JSON.stringify(valid);
      const id = insertRoad(db,party.id,region.id,raw,effects.get(region.id),party.revision);
      for (const {key,playable} of candidates) {
        const group = matches.get(key) || []; group.push(playable ? id : null); matches.set(key,group);
      }
    }
  }
  const nodes = new Map(RESOURCE_NODES.map(node=>[node.id,node]));
  for (const row of db.prepare('SELECT * FROM game_resource_nodes').all()) {
    const node = nodes.get(row.node_id);
    const road = node && roadScene(db,row.party_id,node.regionId);
    if (!road) report('game_resource_nodes',[row.party_id,row.node_id],'unknown catalog node');
    else db.prepare('INSERT INTO game_scene_nodes VALUES(?,?,?)').run(road.id,row.node_id,row.available_at);
  }
  for (const row of db.prepare('SELECT * FROM game_damage').all()) {
    const group = matches.get(JSON.stringify([row.party_id,row.enemy_id,row.spawn_id])) || [];
    if (group.length !== 1 || !group[0]) report('game_damage',[row.enemy_id,row.spawn_id,row.character_id],
      group.length > 1 ? 'ambiguous spawn' : group.length ? 'unusable spawn' : 'missing spawn');
    else db.prepare('INSERT INTO game_scene_damage VALUES(?,?,?,?,?,?)').run(group[0],row.enemy_id,row.spawn_id,row.character_id,row.damage,row.damaged_at);
  }
  for (const actor of db.prepare('SELECT * FROM game_characters').all()) {
    if (!actor.party_id) continue;
    const road = roadScene(db,actor.party_id,actor.region_id);
    rememberRoad(db,actor,road,true);
    const privateCount = db.prepare(`SELECT
      (SELECT COUNT(*) FROM game_authored_members WHERE character_id=? AND state NOT IN ('pending','recovered')) +
      (SELECT COUNT(*) FROM game_route_members WHERE character_id=? AND state!='returned') AS n`).get(actor.id,actor.id).n;
    if (privateCount > 1) report('game_characters',[actor.id],'overlapping private admissions');
    syncActorScene(db,actor,actor,time,report);
  }
  for (const actor of db.prepare('SELECT * FROM game_admin_characters WHERE party_id IS NOT NULL').all()) syncActorScene(db,{...actor,is_admin:true},actor,time,report);
  const count = table => db.prepare('SELECT COUNT(*) AS n FROM ' + table).get().n;
  for (const [original,converted] of [['game_damage','game_scene_damage'],['game_resource_nodes','game_scene_nodes']]) {
    const exceptions = db.prepare('SELECT COUNT(*) AS n FROM game_world_discrepancies WHERE source_table=?').get(original).n;
    if (count(original) !== count(converted) + exceptions) throw Error('Incomplete world migration of ' + original);
  }
  if (db.prepare('PRAGMA foreign_key_check').get()) throw Error('World migration foreign key violation');
}
