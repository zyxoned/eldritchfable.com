import { regionRefuges } from '../shared/town-refuges.mjs';
import { frontierDistrictAt } from '../shared/frontier-catalog.mjs';
import { createHash } from 'node:crypto';
import { adminSettings } from './admin.mjs';
import { characterLevel } from '../shared/character-development.mjs';
import { sanitizeAppearance } from '../shared/appearance-catalog.mjs';
import { ordinarySeatCustody, ordinaryFrom, visitorFrom, eligibleSeat, bindings } from './seat-eligibility.mjs';

const ordinaryFields = `c.*,COALESCE(xp.xp,0) AS adventure_xp,a.public_id,l.scene_id,l.realm_id,
  (EXISTS(SELECT 1 FROM game_owned_equipment gear WHERE gear.character_id=c.id AND gear.equipped=1 AND lower(gear.slot)='armor') OR
   EXISTS(SELECT 1 FROM game_item_instances gear WHERE gear.hero_id=c.id AND gear.location='equipped' AND gear.slot='armor')) AS wears_armor,
  (EXISTS(SELECT 1 FROM game_owned_equipment gear WHERE gear.character_id=c.id AND gear.equipped=1 AND lower(gear.slot)='weapon') OR
   EXISTS(SELECT 1 FROM game_item_instances gear WHERE gear.hero_id=c.id AND gear.location='equipped' AND gear.slot='weapon')) AS wears_weapon`;

// A public life marker identifies only this scene's visible enemy incarnation.
// Old rows without a proven spawn stay visible but cannot be selected by life.
export function enemyLifeId(sceneId,enemy) {
  return typeof enemy.spawnId==='string' && enemy.spawnId.length
    ? createHash('sha256').update(JSON.stringify([sceneId,enemy.id,enemy.spawnId])).digest('base64url') : null;
}

export function activeWorldCounts(db, time) {
  const { regulars, parties } = db.prepare('SELECT count(DISTINCT c.user_id) AS regulars,count(DISTINCT c.party_id) AS parties ' +
    ordinaryFrom).get(bindings(time));
  const { visitors } = db.prepare('SELECT count(*) AS visitors ' + visitorFrom).get(bindings(time));
  return { regulars, parties, visitors };
}

export function createSceneViews(db, { position, maxHp, nodes, sceneFor, camps }) {
  const currentInviter = db.prepare('SELECT c.id ' + ordinaryFrom +
    ' AND c.id=$host AND c.party_id=$party AND l.instance_id=$instance');
  const sceneRows = db.prepare('SELECT ' + ordinaryFields + ' ' + ordinaryFrom + ' AND l.scene_id=$id ORDER BY c.created_at,c.id');
  const healingRows = db.prepare('SELECT c.*,COALESCE(xp.xp,0) AS adventure_xp,l.realm_id,l.scene_id,l.generation '
    + ordinaryFrom + ` AND l.scene_id=$id AND ctl.session_hash IS NOT NULL
    AND EXISTS(SELECT 1 FROM game_party_memberships m WHERE m.user_id=c.user_id AND m.party_id=c.party_id AND m.left_at IS NULL)
    ORDER BY c.created_at,c.id`);
  const dungeonRows = db.prepare('SELECT '+ordinaryFields+' '+ordinaryFrom+`
    AND l.scene_id=$id AND EXISTS(SELECT 1 FROM game_scenes dungeon JOIN game_route_runs r ON r.id=dungeon.run_id
      JOIN game_route_members m ON m.run_id=r.id AND m.stage=dungeon.stage AND m.character_id=c.id
      JOIN game_party_memberships membership ON membership.party_id=r.party_id AND membership.user_id=c.user_id
      WHERE dungeon.id=l.scene_id AND r.party_id=c.party_id AND membership.left_at IS NULL AND m.state!='returned')
    ORDER BY c.created_at,c.id`);
  const partyRows = db.prepare('SELECT ' + ordinaryFields + ' ' + ordinaryFrom + ' AND c.party_id=$id ORDER BY c.created_at,c.id');
  const staleHeroes = db.prepare(`SELECT h.* FROM game_selected_characters h JOIN account_users u ON u.id=h.user_id
    JOIN game_character_control ctl ON ctl.user_id=h.user_id WHERE h.active_until>0 AND
    (h.active_until<=$now OR u.disabled_at IS NOT NULL OR u.email_verified_at IS NULL OR ctl.requires_join!=0 OR
      (ctl.session_hash IS NOT NULL AND (ctl.expires_at<=$now OR NOT EXISTS(SELECT 1 FROM account_sessions sess
        WHERE sess.token_hash=ctl.session_hash AND sess.user_id=h.user_id AND sess.revoked_at IS NULL AND sess.expires_at>$stamp))))`);
  const reclaimOrphanSeats = db.prepare(`DELETE FROM game_world_seats AS seat WHERE NOT (${eligibleSeat})`);
  const staleVisitors = db.prepare(`SELECT guardian.id,guardian.party_id FROM game_admin_characters guardian
    WHERE guardian.active_until>0 AND NOT EXISTS(SELECT 1 ${visitorFrom} AND v.id=guardian.id)`);
  const motionCustody = db.prepare(`SELECT 1 FROM game_character_control ctl
    JOIN game_characters c ON c.id=ctl.selected_character_id AND c.user_id=ctl.user_id
    JOIN game_world_seats seat ON seat.character_id=c.id AND seat.user_id=c.user_id
    WHERE c.id=? AND c.user_id=? AND c.party_id=? AND ${ordinarySeatCustody}`);
  const visibleVisitor = db.prepare('SELECT 1 '+visitorFrom+' AND v.id=$id');
  const visitorRows = db.prepare('SELECT v.*,l.scene_id,a.public_id ' + visitorFrom + ' AND v.party_id=$id ORDER BY v.created_at,v.id');
  const sceneGuardians = db.prepare('SELECT v.*,l.scene_id,l.pose_x,l.pose_y,a.public_id,1 AS is_admin ' +
    visitorFrom + ' AND l.scene_id=$id ORDER BY v.created_at,v.id');
  const ordinaryAlias = db.prepare('SELECT public_id FROM game_public_actors WHERE character_id=?');
  const visitorAlias = db.prepare('SELECT public_id FROM game_public_actors WHERE visitor_id=?');
  const params = (id, time) => ({ ...bindings(time), id });
  const publicId = (id,visitor=false) => (id && (visitor ? visitorAlias : ordinaryAlias).get(id)?.public_id) || null;
  const members = (partyId,time) => partyId ? partyRows.all(params(partyId,time)) : [];
  const visitors = (partyId,time) => partyId ? visitorRows.all(params(partyId,time)) : [];

  function roadHealingTargets(scene,time) {
    if (scene?.kind !== 'outdoor' && scene?.kind !== 'legacy') return [];
    return healingRows.all(params(scene.id,time)).filter(row => sceneFor(row,time) === scene.id);
  }

  function presentation(row, time, visitor = false) {
    const pose = position(row,time);
    return { id: row.public_id, name: visitor ? adminSettings(db,row.user_id).visitorName : row.name,
      heroClass: row.hero_class, appearance: sanitizeAppearance(JSON.parse(row.appearance_json || '{}')),
      levelLabel: visitor ? '???' : String(characterLevel(row.adventure_xp)), race: visitor ? 'Draconian' : 'Wayfarer',
      wornStyle: { armor:Boolean(row.wears_armor), weapon:Boolean(row.wears_weapon) },
      hidden: visitor, x: pose?.checkpoint?.x ?? row.x, y: pose?.checkpoint?.y ?? row.y, hp: row.hp, maxHp: visitor ? 100 : maxHp(row), regionId: row.region_id,
      ...(pose ? { motionX: pose.x, motionY: pose.y } : {}),
      ...(row.ward_amount > 0 && row.ward_until > time ? { wardUntil: row.ward_until } : {}) };
  }

  function partyView(party,time,reservations,realmId) {
    const roster = members(party?.id,time).map(row => ({
      id: row.public_id, name: row.name, heroClass: row.hero_class, regionId: row.region_id,
      districtId: frontierDistrictAt(row.region_id,row.x,row.y)?.id,
      appearance: sanitizeAppearance(JSON.parse(row.appearance_json || '{}')), levelLabel: String(characterLevel(row.adventure_xp)),
    }));
    const guardians = visitors(party?.id,time).map(row => ({ id: row.public_id,
      name: adminSettings(db,row.user_id).visitorName, heroClass: row.hero_class, regionId: row.region_id,
      districtId: frontierDistrictAt(row.region_id,row.x,row.y)?.id }));
    return { partyCamp:party ? camps?.partyCamp(realmId,party.id)??null : null, partyId: party?.id || null, partyMode: party?.mode || null, maxPlayers: 8, maxVisitors: 2,
      partyPlayers: roster, partyVisitors: guardians, reservedPlayers: reservations,
      messages: party?.messages || [], revision: party?.revision || 0 };
  }

  function visibleEffects(scene,time,visible,visitor=false) {
    return (scene?.effects || []).filter(e=>{
      if (e.at+1600<=time || !visible.has(e.actorId)) return false;
      if (e.actorKind) return e.actorKind===(visitor ? 'visitor' : 'ordinary');
      // Old effects carry a raw ID only. Suppress ambiguous historical refs.
      return visitor ? !ordinaryAlias.get(e.actorId) : !visitorAlias.get(e.actorId);
    }).slice(-24).map(e=>({
      id:e.id, type:e.type, x:e.x, y:e.y, regionId:scene.region_id, color:e.color, at:e.at, radius:e.radius,
      actorId:visible.get(e.actorId), attackStyle:e.attackStyle, originX:e.originX, originY:e.originY, ...(visitor ? {} : {skillId:e.skillId}),
    }));
  }

  function publicScene(scene,time) {
    const road = scene && ['outdoor','legacy'].includes(scene.kind);
    const candidates = road ? sceneRows.all(params(scene.id,time))
      : scene?.kind==='dungeon' ? dungeonRows.all(params(scene.id,time)) : [];
    const rows=candidates.filter(row=>sceneFor(row,time)===scene.id);
    const visible = new Map(rows.map(row => [row.id,row.public_id]));
    const effects = road ? visibleEffects(scene,time,visible) : [];
    return { sceneId:scene?.id ?? null, realmId:scene?.realm_id ?? null, sceneKind:scene?.kind ?? null,
      sceneRevision:scene?.revision || 0, livingWorld:Boolean(road),
      players:rows.map(row => presentation(row,time)), effects,
      enemies:(road ? scene.enemies : []).map(enemy => {
        const {id,x,y,hp,respawnAt,regionId}=enemy;
        return {id,x,y,hp,respawnAt,regionId,lifeId:enemyLifeId(scene.id,enemy)};
      }),
      campStructures:scene?.kind==='outdoor' ? camps?.structures(scene.id,scene.region_id)??[] : [],
      refuges:scene?.kind==='outdoor' ? regionRefuges(scene.region_id) : [],
      resourceNodes:road ? nodes(scene.id,scene.region_id) : [] };
  }

  const onSharedRoad = `EXISTS(SELECT 1 FROM game_scenes s WHERE s.id=l.scene_id AND s.id=l.road_id AND s.realm_id=l.realm_id
      AND s.kind='outdoor' AND s.party_id IS NULL AND s.region_id=c.region_id)
    AND NOT EXISTS(SELECT 1 FROM game_authored_members m WHERE m.character_id=c.id AND m.state!='recovered')
    AND NOT EXISTS(SELECT 1 FROM game_route_members m WHERE m.character_id=c.id AND m.state!='returned')`;
  const poseRows = db.prepare(`SELECT c.id,c.user_id,c.x,c.y,c.active_until,c.last_move_at,c.region_id,c.party_id,a.public_id,
    l.pose_x,l.pose_y,l.generation,l.realm_id,l.instance_id,ctl.session_hash,ctl.revision AS controlRevision,
    (SELECT revision FROM game_scenes WHERE id=l.scene_id) AS sceneRevision,
    (SELECT revision FROM game_parties WHERE id=c.party_id) AS partyVersion,
    COALESCE((SELECT version FROM game_owner_versions WHERE user_id=c.user_id),0) AS ownerVersion,
    ${onSharedRoad} AS shared_road ` +
    ordinaryFrom + ' AND l.scene_id=$id ORDER BY c.created_at,c.id');
  // An existing ordinary movement stream may share a commit only when the
  // exact session, hero, reservation, seat, canonical road and source revision
  // all still agree. The caller repeats this query inside the write transaction.
  const sharedMover = db.prepare(`SELECT c.id,c.user_id,c.party_id,c.region_id,c.x,c.y,c.hp,c.hero_class,
    c.active_until,c.last_move_at,l.scene_id AS sceneId
    FROM game_character_control ctl
    JOIN game_characters c ON c.id=ctl.selected_character_id AND c.user_id=ctl.user_id
    JOIN game_character_locations l ON l.character_id=c.id
    JOIN game_world_seats seat ON seat.user_id=c.user_id AND seat.character_id=c.id AND seat.instance_id=l.instance_id
    JOIN account_users u ON u.id=c.user_id
    JOIN account_sessions sess ON sess.token_hash=ctl.session_hash AND sess.user_id=c.user_id
    WHERE ctl.user_id=$user AND c.id=$actor AND c.party_id=$party AND c.region_id=$region
    AND ctl.session_hash=$token AND ctl.revision=$revision AND ctl.expires_at>$now
    AND c.active_until>$now AND seat.expires_at>$now AND sess.expires_at>$stamp AND sess.revoked_at IS NULL
    AND u.email_verified_at IS NOT NULL AND u.disabled_at IS NULL AND ${ordinarySeatCustody}
    AND l.scene_id=$scene AND l.realm_id=$realm AND l.instance_id=$instance AND l.generation=$generation
    AND NOT EXISTS(SELECT 1 FROM game_admin_characters v WHERE v.user_id=c.user_id AND v.active_until>$now)
    AND ${onSharedRoad}`);
  function confirmedSharedMover(c,token,time) {
    return sharedMover.get({...bindings(time),token,revision:c.controlRevision,actor:c.actorId,user:c.accountId,
      party:c.partyId,region:c.regionId,scene:c.sceneId,realm:c.realmId,instance:c.instanceId,generation:c.transitionGeneration});
  }
  function motionPublication(id,time) {
    const poses = [], controllers = new Map();
    for (const row of poseRows.all(params(id,time))) {
      if (!row.shared_road && sceneFor(row,time)!==id) continue;
      const point = position(row,time,{sceneId:id,generation:row.generation});
      poses.push({ id:row.public_id,x:point?.checkpoint?.x ?? row.x,y:point?.checkpoint?.y ?? row.y, motionX:point?.x,motionY:point?.y });
      if (row.shared_road && row.session_hash) controllers.set(row.user_id,row);
    }
    return { poses,controllers };
  }
  return {
    members, visitors, publicId, presentation, partyView, publicScene, visibleEffects, motionPublication, confirmedSharedMover, roadHealingTargets,
    sceneGuardians: (id,time) => sceneGuardians.all(params(id,time)),
    currentInviter: (host, party, instance, time) => currentInviter.get({ ...bindings(time), host, party, instance }),
    reconcileSeats: time => reclaimOrphanSeats.run(bindings(time)),
    expiredHeroes: time=>staleHeroes.all(bindings(time)),
    expiredVisitors: time=>staleVisitors.all(bindings(time)),
    permitsOrdinaryMotion: (actor,user,party)=>Boolean(motionCustody.get(actor,user,party)),
    permitsVisitor: (id,time)=>Boolean(visibleVisitor.get(params(id,time))),
  };
}

/** Collect visibility changes on this SQLite connection. A rollback also rolls back the
 * dirty rows. One flush per write transaction coalesces multi-target changes. */
export function createViewChanges(db, now) {
  db.function('game_view_time', now);
  db.exec(`CREATE TEMP TABLE IF NOT EXISTS game_dirty_views(kind TEXT, key TEXT, before INTEGER,
    PRIMARY KEY(kind,key)) WITHOUT ROWID`);
  // An outer UPSERT can override a trigger's INSERT conflict policy. Skip
  // already-recorded keys before inserting so the first revision stays intact.
  const record = (kind,key,version,table,where) =>
    `INSERT INTO game_dirty_views SELECT '${kind}',v.${key},${version} FROM ${table} v WHERE ${where}
      AND NOT EXISTS(SELECT 1 FROM game_dirty_views d WHERE d.kind='${kind}' AND d.key=v.${key});`;
  const scene = key => record('scene','id','v.revision','game_scenes',`v.id=(${key})`);
  const party = key => record('party','id','v.revision','game_parties',`v.id=(${key})`);
  const owner = key => record('owner','id','0','account_users',`v.id=(${key})`);
  const privatePeers = sceneKey => record('owner','id','0','account_users',
    `v.id IN (SELECT c.user_id FROM game_character_locations l JOIN game_scenes s ON s.id=l.scene_id
      JOIN game_selected_characters c ON c.id=l.character_id WHERE s.kind IN ('authored','dungeon') AND l.scene_id=(${sceneKey}))`);
  const visitorOwners = partyKey => record('owner','id','0','account_users',
    `v.id IN (SELECT user_id FROM game_admin_characters WHERE party_id=(${partyKey}) AND active_until>0)`);
  function trigger(name,on,when,body) {
    db.exec(`CREATE TEMP TRIGGER IF NOT EXISTS view_${name} AFTER ${on} ${when ? 'WHEN '+when : ''} BEGIN ${body} END`);
  }
  trigger('canonical','UPDATE OF revision ON game_scenes','NEW.revision != OLD.revision',
    record('scene','id','OLD.revision','game_scenes','v.id=NEW.id'));
  // Enemy health totals are public. Only a changed threat (life, reach or respawn)
  // requires an owner frame for stationary ordinary controllers in the same scene.
  db.function('camp_population', {deterministic:true}, json=>JSON.stringify(JSON.parse(json).map(e=>[
    e.id,e.spawnId,e.x,e.y,e.hp>0,e.respawnAt??0,
  ])));
  trigger('camp_scene_threat','UPDATE OF enemies_json ON game_scenes',
    "NEW.kind='outdoor' AND NEW.enemies_json!=OLD.enemies_json AND camp_population(NEW.enemies_json)!=camp_population(OLD.enemies_json)",
    record('owner','id','0','account_users',`v.id IN (SELECT c.user_id FROM game_character_locations l JOIN game_selected_characters c
      ON c.id=l.character_id WHERE l.scene_id=NEW.id AND c.active_until>game_view_time())`));
  trigger('chat','UPDATE OF revision ON game_parties','NEW.revision != OLD.revision',
    record('party','id','OLD.revision','game_parties','v.id=NEW.id'));
  for (const [table,key,locations] of [['game_characters','character_id','game_character_locations'],
    ['game_admin_characters','visitor_id','game_visitor_locations']]) {
    const actorScene = 'SELECT scene_id FROM '+locations+' WHERE '+key+'=NEW.id';
    trigger(table+'_presence','UPDATE OF active_until,party_id,region_id ON '+table,
      '(NEW.active_until=0)!=(OLD.active_until=0) OR NEW.party_id IS NOT OLD.party_id OR NEW.region_id!=OLD.region_id',
      scene(actorScene)+privatePeers(actorScene)+party('OLD.party_id')+party('NEW.party_id')+owner('NEW.user_id'));
    trigger(locations,'UPDATE OF scene_id ON '+locations,'NEW.scene_id IS NOT OLD.scene_id',
      scene('OLD.scene_id')+scene('NEW.scene_id')+privatePeers('OLD.scene_id')+privatePeers('NEW.scene_id')+owner('SELECT user_id FROM '+table+' WHERE id=NEW.'+key)
        +(table==='game_characters' ? visitorOwners('SELECT party_id FROM game_characters WHERE id=NEW.'+key) : ''));
    const healthUpdate = 'UPDATE OF hp,ward_until,ward_amount ON ' + table;
    const shieldDeadline = ref => `CASE WHEN ${ref}.ward_amount>0 AND ${ref}.ward_until>game_view_time() THEN ${ref}.ward_until ELSE 0 END`;
    trigger(table+'_health', healthUpdate, 'NEW.hp!=OLD.hp OR '+shieldDeadline('NEW')+'!='+shieldDeadline('OLD'),
      scene(actorScene)+privatePeers(actorScene));
    trigger(table+'_owner_health', healthUpdate,
      'NEW.hp!=OLD.hp OR NEW.ward_until!=OLD.ward_until OR NEW.ward_amount!=OLD.ward_amount', owner('NEW.user_id'));
  }
  trigger('visitor_admission','INSERT ON game_admin_characters','NEW.active_until>0',
    party('NEW.party_id')+owner('NEW.user_id'));
  const visitorParty = 'SELECT party_id FROM game_admin_characters WHERE user_id=NEW.user_id AND active_until>game_view_time()';
  const visitorScene = 'SELECT l.scene_id FROM game_admin_characters v JOIN game_visitor_locations l ON l.visitor_id=v.id WHERE v.user_id=NEW.user_id AND v.active_until>game_view_time()';
  for (const operation of ['INSERT','UPDATE OF visitor_name']) {
    trigger('visitor_name_'+operation.split(' ')[0],operation+' ON admin_account_settings',
      operation==='INSERT' ? '' : 'NEW.visitor_name!=OLD.visitor_name',
      party(visitorParty)+scene(visitorScene)+owner('NEW.user_id'));
  }
  trigger('visitor_cooldown','UPDATE OF last_attack_at,skill_cooldowns_json ON game_admin_characters',
    'NEW.last_attack_at!=OLD.last_attack_at OR NEW.skill_cooldowns_json!=OLD.skill_cooldowns_json',owner('NEW.user_id'));
  trigger('hero_public','UPDATE OF appearance_json ON game_characters','NEW.appearance_json!=OLD.appearance_json',
    scene('SELECT scene_id FROM game_character_locations WHERE character_id=NEW.id')+party('NEW.party_id')+owner('NEW.user_id'));
  trigger('hero_private','UPDATE OF kills,gathered_json,shrine,claimed,last_attack_at,skill_cooldowns_json,battle_stance,tactic ON game_characters','',
    owner('NEW.user_id'));
  trigger('selected','UPDATE OF revision ON game_character_control','NEW.revision!=OLD.revision',owner('NEW.user_id'));
  for (const table of ['game_adventure_progress','game_skills','game_materials','game_gathering_state','game_character_onboarding',
    'game_authored_members','game_authored_witnesses','game_owned_equipment','game_route_members','game_route_discoveries','game_source_acquisitions','game_benefit_entitlements','game_combat_effects']) {
    for (const operation of ['INSERT','UPDATE','DELETE']) {
      const row = operation==='DELETE' ? 'OLD' : 'NEW';
      const id = row+'.character_id';
      trigger(table+operation,operation+' ON '+table,'',owner('SELECT user_id FROM game_characters WHERE id='+id));
      if (table==='game_route_members' || table==='game_authored_members' || table==='game_authored_witnesses') {
        const location = 'SELECT scene_id FROM game_character_locations WHERE character_id='+id;
        trigger(table+operation+'_peers',operation+' ON '+table,'',privatePeers(location));
      }
      if (table==='game_adventure_progress') {
        const level = ref=>`MIN(30,1+${ref}.xp/100)`;
        const before = operation==='INSERT' ? '1' : level('OLD');
        const after = operation==='DELETE' ? '1' : level('NEW');
        const partyId = 'SELECT party_id FROM game_characters WHERE id='+id;
        trigger(table+operation+'_level',operation+' ON '+table,before+'!='+after,
          scene('SELECT scene_id FROM game_character_locations WHERE character_id='+id)+party(partyId)+visitorOwners(partyId));
      }
      if (table==='game_owned_equipment') {
        const visible = operation==='UPDATE' ? 'NEW.equipped!=OLD.equipped OR (NEW.equipped=1 AND NEW.slot!=OLD.slot)' : row+'.equipped=1';
        trigger(table+operation+'_appearance',operation+' ON '+table,visible,
          scene('SELECT scene_id FROM game_character_locations WHERE character_id='+id));
      }
      if (table==='game_combat_effects') {
        // Derived maximum health is part of a visible actor's presentation.
        trigger(table+operation+'_health',operation+' ON '+table,'',
          scene('SELECT scene_id FROM game_character_locations WHERE character_id='+id));
      }
    }
  }
  // Other players see worn silhouettes and derived max health, never inventories.
  trigger('physical_loadout','UPDATE OF location ON game_item_instances',
    "NEW.location!=OLD.location AND (NEW.location='equipped' OR OLD.location='equipped')",
    scene('SELECT scene_id FROM game_character_locations WHERE character_id=coalesce(NEW.hero_id,OLD.hero_id)'));
  for (const table of ['game_authored_events','game_route_stages']) {
    const members = table==='game_authored_events'
      ? 'game_authored_members m WHERE m.event_id=NEW.id AND m.state!=\'recovered\''
      : 'game_route_members m WHERE m.run_id=NEW.run_id AND m.stage=NEW.stage AND m.state!=\'returned\'';
    trigger(table+'owners','UPDATE ON '+table,'',
      record('owner','id','0','account_users',`v.id IN (SELECT c.user_id FROM game_characters c WHERE c.id IN (SELECT m.character_id FROM ${members}))`));
  }
  for (const op of ['INSERT','UPDATE']) {
    trigger('reservation'+op,op+' ON game_party_memberships',op==='INSERT' ? '' : 'NEW.left_at IS NOT OLD.left_at OR NEW.party_id!=OLD.party_id',
      party('NEW.party_id')+owner('NEW.user_id'));
    trigger('wallet'+op,op+' ON game_wallets','',owner('NEW.user_id'));
  }
  const campPartyOwners=key=>record('owner','id','0','account_users',
    'v.id IN (SELECT user_id FROM game_selected_characters WHERE party_id=('+key+'))');
  for (const op of ['INSERT','DELETE']) {
    const row=op==='INSERT'?'NEW':'OLD';
    trigger('camp_prop_'+op,op+' ON game_camp_structures','',scene(row+'.scene_id')+owner('SELECT user_id FROM game_characters WHERE id='+row+'.owner_id'));
    trigger('camp_'+op,op+' ON game_camps','',party(row+'.party_id')+campPartyOwners(row+'.party_id'));
    for (const table of ['game_camp_rests','game_camp_occupants','game_inn_drinks','game_camp_quiet_deadlines']) {
      trigger(table+op,op+' ON '+table,'',owner('SELECT user_id FROM game_characters WHERE id='+row+'.character_id'));
    }
  }
  trigger('camp_quiet_change','UPDATE OF due_at ON game_camp_quiet_deadlines','NEW.due_at!=OLD.due_at',owner('SELECT user_id FROM game_characters WHERE id=NEW.character_id'));
  for (const op of ['INSERT','UPDATE OF x,y','DELETE']) {
    const row=op==='DELETE'?'OLD':'NEW';
    const within=ref=>'(abs('+ref+'.x-cell.x)<=0.5 AND abs('+ref+'.y-cell.y)<=0.5)';
    const enteredTent=`EXISTS(SELECT 1 FROM game_camp_structures s JOIN game_camp_cells cell ON cell.structure_id=s.id
      WHERE s.camp_id=NEW.camp_id AND s.kind='tent' AND ${within('NEW')}!=${within('OLD')})`;
    trigger('camp_presence_'+op.split(' ')[0],op+' ON game_camp_occupants',op.startsWith('UPDATE')?enteredTent:'',
      campPartyOwners('SELECT party_id FROM game_camps WHERE id='+row+'.camp_id')+
      record('owner','id','0','account_users','v.id IN (SELECT c.user_id FROM game_camp_structures s JOIN game_characters c ON c.id=s.owner_id WHERE s.camp_id='+row+'.camp_id)'));
  }
  trigger('camp_empty','UPDATE OF vacant_since ON game_camps','NEW.vacant_since IS NOT OLD.vacant_since',party('NEW.party_id'));
  trigger('drink_extend','UPDATE OF expires_at ON game_inn_drinks','NEW.expires_at!=OLD.expires_at',owner('SELECT user_id FROM game_characters WHERE id=NEW.character_id'));
  // A lease expiry, defeat or scene transition can release a driver without a trade action.
  const freightOwner=row=>owner('SELECT user_id FROM game_characters WHERE id='+row+'.owner_id');
  trigger('freight_recalled','DELETE ON game_trade_loads','',freightOwner('OLD'));
  trigger('freight_quantity','UPDATE OF quantity ON game_trade_loads','NEW.driver_id IS NULL AND NEW.quantity!=OLD.quantity',freightOwner('NEW'));
  trigger('freight_driver','UPDATE OF driver_id ON game_trade_loads','NEW.driver_id IS NOT OLD.driver_id',
    freightOwner('NEW')+record('owner','id','0','account_users',`v.id IN (SELECT user_id FROM game_world_seats
      WHERE instance_id=NEW.instance_id AND expires_at>game_view_time())`));
  const bumpOwner = db.prepare('INSERT INTO game_owner_versions VALUES(?,1) ON CONFLICT(user_id) DO UPDATE SET version=version+1');
  const bumpScene = db.prepare('UPDATE game_scenes SET revision=?+1 WHERE id=? AND revision=?');
  const bumpParty = db.prepare('UPDATE game_parties SET revision=?+1 WHERE id=? AND revision=?');
  const touchOwner = db.prepare("INSERT OR IGNORE INTO game_dirty_views VALUES('owner',?,0)");
  const dirtyViews = db.prepare('SELECT * FROM game_dirty_views');
  function flush() {
    const changes = { scene:new Set(),party:new Set(),owner:new Set() };
    for (const row of dirtyViews.all()) {
      changes[row.kind].add(row.key);
      if (row.kind==='owner') bumpOwner.run(row.key);
      else (row.kind==='scene' ? bumpScene : bumpParty).run(row.before,row.key,row.before);
    }
    db.exec('DELETE FROM game_dirty_views');
    return changes;
  }
  return { flush, markOwner: userId => touchOwner.run(userId) };
}
