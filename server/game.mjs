import { LANTERN_INN } from '../shared/town-interiors.mjs';
import { createSettlementStewardship } from './settlement-stewardship.mjs';
import { createPlayerGuilds } from './player-guilds.mjs';
import { createEchoFerries, liveSceneEffect, trimCombatEffects } from './echo-ferry.mjs';
import { echoBell } from '../shared/echo-ferry.mjs';
import { settleEquipmentArmor, settleEquipmentDamage } from './equipment-combat.mjs';
import { randomUUID } from 'node:crypto';
import { createFriendInvitations } from './friend-invitations.mjs';
import { chooseInstance, claimSeat, fullWorld, inviteFor, issueInvite, occupancy } from './world-instances.mjs';
import { createTownTrade } from './town-trade.mjs';
import { equipmentView, readEquipment, changeEquipment, equipmentLead, grantGuardianEquipment } from './play-equipment.mjs';
import { createSceneViews, createViewChanges, enemyLifeId } from './scene-views.mjs';
import { createQuarry, nearAshLift } from './quarry-expedition.mjs';
import { createRealmDiscovery, discoveryBoundary } from './realm-discovery.mjs';
import { createTownRooms } from './town-rooms.mjs';
import { townChapterView, examineTownClue } from './town-chapter.mjs';
import { recoverTownPose } from '../shared/town-catalog.mjs';
import { townRefuge } from '../shared/town-refuges.mjs';
import { createCampWorld, refugeBoundary } from './camp-world.mjs';
import { applyCampAction, CampRuleError } from './camps-and-inns.mjs';
import { createMotionGroup } from './motion-group.mjs';
import { actorLocation, roadScene, loadScene, saveScene, resolveScene, syncActorScene, mayResumeLegacy, rememberRoad, transitionScene, eligibleHosts, bindVisitorRoad, savedScenePose, saveScenePose } from './world-scenes.mjs';
import { digest, readSnapshot, transaction } from './database.mjs';
import { adventureProgress, awardAdventure, AdventureLimitError } from './adventure-progress.mjs';
import {
  startCombatActivation, combatComponent, roadEncounter, recordContribution, settleEncounter,
  registerMitigation, absorbWard, recordInjury, clearInjuries, applyHealing, ordinaryVisit,
} from './encounter-contributions.mjs';
import { advanceOnboarding, giveStarterKit, onboarding, starterShowcase } from './starter-onboarding.mjs';
import { selectedCharacter, characterById, createFirstCharacter, listCharacters, recordHostileActivity } from './characters.mjs';
import { sessionContext } from './auth.mjs';
import { GameError, createCharacterControl, characterIdentity, validAppearance, matchesContext, staleControl } from './character-control.mjs';
import { adminSettings } from './admin.mjs';
import { createSkillsService, SkillsError } from './skills.mjs';
import { createAuthoredEngine, AuthoredError } from './authored-engine.mjs';
import { createExpeditionRoutes, ExpeditionError } from './expedition-routes.mjs';
import { reply, readJson, sameOriginJson } from './request-security.mjs';
import { createGameRequestBudget } from './game-request-budget.mjs';
import { characterLevel, levelDamageBonus, partySupportStats, developmentFor, validDevelopmentChoice, outgoingDamage, incomingDamage } from '../shared/character-development.mjs';
import { withinBellStreets, bellTime } from '../shared/maddening-streets.mjs';
import { sameWalkingArea } from '../shared/frontier-catalog.mjs';
import { DEFAULT_REGION_ID, districtAt, regionById, regionWalkable } from '../shared/world-catalog.mjs';
import { MOTION_SPEED, motionLineClear, motionPathClear, motionWalkable, stepMotion } from '../shared/bellhouse-motion.mjs';
import { sanitizeAppearance } from '../shared/appearance-catalog.mjs';
import {
  CLASSES, LEASE_MS, MAX_PLAYERS, MAX_VISITORS, SPAWN, distance,
} from './game-rules.mjs';


const MOTION_STEP_MS = 1000 / 30;
const MOTION_MAX_STEPS = 24;
const MOTION_BURST_MS = MOTION_STEP_MS * MOTION_MAX_STEPS;
const MOTION_INITIAL_CREDIT_MS = 150;
const MOTION_PUBLISH_MS = 100;
const SSE_BUFFER_LIMIT = 65536;
const MOTION_STREAM = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;

function motionCheckpoint(regionId, position) {
  const center = { x: Math.round(position.x), y: Math.round(position.y) };
  const clear = motionWalkable(regionId, position);
  const valid = point => motionWalkable(regionId, point) && (!clear || motionLineClear(regionId, position, point));
  if (valid(center)) return center;
  let nearest = regionById(regionId).spawn;
  for (let x = center.x - 2; x <= center.x + 2; x++) {
    for (let y = center.y - 2; y <= center.y + 2; y++) {
      const point = { x, y };
      if (distance(position, point) < distance(position, nearest) && valid(point)) nearest = point;
    }
  }
  return nearest;
}

function publicCharacter(row) {
  const privileged = Boolean(row.is_admin);
  const definition = CLASSES[row.hero_class];
  return {
    id: row.id, name: row.name, heroClass: row.hero_class,
    appearance: sanitizeAppearance(row.appearance_json ? JSON.parse(row.appearance_json) : undefined),
    battleStance: privileged ? 'balanced' : row.battle_stance,
    race: privileged ? 'Draconian' : 'Wayfarer',
    levelLabel: privileged ? '???' : String(characterLevel(row.adventure_xp)),
    hidden: privileged,
    equipment: definition.equipment,
    x: row.x, y: row.y, hp: row.hp, regionId: row.region_id || DEFAULT_REGION_ID,
    xp: privileged ? 0 : row.adventure_xp || 0,
    gold: 0, kills: row.kills,
    gathered: JSON.parse(row.gathered_json),
    shrine: Boolean(row.shrine), claimed: Boolean(row.claimed),
    wardUntil: row.ward_until || 0, wardAmount: row.ward_amount || 0,
  };
}

export function createGameService(db, options = {}) {
  const serverClock = options.now || Date.now;
  let lastTime = 0;
  const now = () => lastTime = Math.max(lastTime,serverClock());
  const motionEnabled = options.motionEnabled ?? process.env.ELDRITCH_BELLHOUSE_MOTION === 'enabled';
  const bootId = randomUUID();
  const poseVersions = new Map();
  const motionStates = new Map();
  const seatViews = new Map();
  function realmSeats(instanceId, time) {
    if (!instanceId) return null;
    const { occupied, free, capacity } = occupancy(db,instanceId,time);
    const old = seatViews.get(instanceId);
    if (old?.occupied === occupied) return old;
    const view = { bootId, instanceId, occupied, free, capacity, revision: (old?.revision || 0) + 1 };
    seatViews.set(instanceId, view);
    return view;
  }
  const motionParties = new Set();
  let motionPublishTimer;
  const gathering = createSkillsService(db, { now, position: fractionalCharacter, maxHp: row => combat(row).maxHp });
  const authored = createAuthoredEngine(db, { now, content: options.authoredContent,
    contentPath: options.authoredContentPath || process.env.ELDRITCH_AUTHORED_CONTENT,
    baseCombat: row => ({ maxHp: 100, armor: CLASSES[row.hero_class].armor || 0,
      damage: outgoingDamage(CLASSES[row.hero_class].damage + levelDamageBonus(row.adventure_xp), row.battle_stance) }) });
  const expeditions = createExpeditionRoutes(db, { position:fractionalCharacter, content: authored.content || {}, combat: authored.combat,
    recordVictory: authored.recordVictory });
  const rooms = createTownRooms(db);
  const camps = createCampWorld(db,{now,maxHp:row=>combat(row).maxHp,reservesSite:expeditions.reservesSite,roomOf:rooms.roomOf});
  const views = createSceneViews(db, { sceneFor:(row,time)=>resolveScene(db,row,time)?.sceneId, position:presentedPose,
    maxHp: row => combat(row).maxHp, nodes: gathering.nodes, camps });
  const { flush:flushChanges, markOwner } = createViewChanges(db, now);
  const ferries = createEchoFerries(db,views.publicId,markOwner);
  const discoveries = createRealmDiscovery(db);
  const guilds = createPlayerGuilds(db,markOwner);
  const stewardship = createSettlementStewardship(db, markOwner);
  const quarry = createQuarry(db, { combat, markOwner, guilds, normalizeHealth:authored.normalizeHealth,
    error:(message,status,code)=>new GameError(message,status,code) });
  const trade = createTownTrade(db,{publicId:views.publicId,markOwner});
  // No admission or lease can certify a pending rest across an API boot.
  transaction(db,()=>{
    db.exec('DELETE FROM game_camp_rests');
    camps.change(null,now(),()=>{});
    camps.maintenance(now());
    flushChanges();
  });
  const subscribers = { scene:new Map(),party:new Map(),owner:new Map() };
  const streams = new Set();
  const requestBudget = createGameRequestBudget({ trustProxy: options.trustProxy });
  const streamInterval = options.sseIntervalMs || 15000;
  const XP_PER_GOLD = 1250;
  const COPPER_PER_GOLD = 1000;
  const MAX_BALANCE = Number.MAX_SAFE_INTEGER;
  let closed = false;

  function combat(row, base = {}) {
    return row.is_admin ? { maxHp: 100, ...base } : authored.combat(row.id, { maxHp: 100, ...base });
  }

  function motionState(row, time, place, state = motionStates.get(row.id)) {
    if (!state?.stream) return null;
    const scene = place || resolveScene(db,row,time);
    return scene && state.sceneId === scene.sceneId && state.generation === scene.generation && row.active_until > time && state.partyId === row.party_id && state.regionId === row.region_id
      && state.checkpoint.x === row.x && state.checkpoint.y === row.y && state.lastMoveAt === row.last_move_at ? state : null;
  }

  function motionStart(row, time) {
    return motionState(row, time)?.position || savedMotionStart(row);
  }

  function savedMotionStart(row) {
    const saved = savedScenePose(db,row);
    if (saved) return recoverTownPose(row.region_id,saved);
    const point = recoverTownPose(row.region_id,{x:row.x,y:row.y});
    return motionWalkable(row.region_id,point) ? point : motionCheckpoint(row.region_id,point);
  }

  function movementCredit(previous, time, initial = MOTION_INITIAL_CREDIT_MS) {
    const credit = previous ? previous.credit + Math.max(0, time - previous.at) : initial;
    return Math.min(MOTION_BURST_MS, credit);
  }

  function retiredStreams(previous) {
    const retired = previous?.retired || [];
    return previous?.stream ? [...retired, previous.stream].slice(-8) : retired;
  }

  function invalidateMotion(row, time) {
    if (motionStates.get(row.id)?.stream) {
      updateCharacter(row, 'last_move_at=?', Math.max(time, row.last_move_at + 1));
    }
  }

  function fractionalCharacter(row, time, place) {
    const ferry=ferries.riderPose(row,time,place?.sceneId);
    if (ferry) return {...row,x:ferry.x,y:ferry.y};
    const state = motionState(row, time, place);
    const point = recoverTownPose(row.region_id,state?.position || savedScenePose(db,row) || row);
    return point===row ? row : {...row,x:point.x,y:point.y};
  }

  function presentedPose(row,time,place) {
    const ferry=ferries.riderPose(row,time,place?.sceneId);
    if (ferry) return ferry;
    const live=motionState(row,time,place)?.position;
    if (live) return live;
    const saved = Object.hasOwn(row,'pose_x') ? row.pose_x == null ? null : {x:row.pose_x,y:row.pose_y} : savedScenePose(db,row);
    const source=saved || row, point=recoverTownPose(row.region_id,source);
    if (point!==source || recoverTownPose(row.region_id,row)!==row) {
      return {x:point.x,y:point.y,checkpoint:motionCheckpoint(row.region_id,point)};
    }
    return point.x!==row.x || point.y!==row.y ? {x:point.x,y:point.y} : null;
  }

  function projectCharacter(row, time, place) {
    const pose=presentedPose(row,time,place);
    return {
      ...publicCharacter(row), ...pose?.checkpoint, id: views.publicId(row.id,row.is_admin), maxHp: combat(row).maxHp,
      ...(pose ? { motionX:pose.x,motionY:pose.y } : {}),
    };
  }

  const privateMembership = db.prepare(`SELECT
    EXISTS(SELECT 1 FROM game_authored_members WHERE character_id=? AND state!='recovered') OR
    EXISTS(SELECT 1 FROM game_route_members WHERE character_id=? AND state!='returned') OR
    EXISTS(SELECT 1 FROM game_quarry_heroes WHERE character_id=? AND scene IS NOT NULL) AS present`);
  const away = id => Boolean(id && privateMembership.get(id,id,id).present);
  function currentScope(characterId, regionId, time) {
    if (!away(characterId)) return 'region:' + regionId;
    const expeditionScope=quarry.scope(characterId);
    if (expeditionScope) return expeditionScope;
    const event = authored.scope(characterId,time);
    const location = expeditions.location(characterId,time);
    return event ? 'event:' + event : location ? location.scopeId : 'region:' + regionId;
  }
  const accountSeat = db.prepare('SELECT character_id,visitor_id,expires_at FROM game_world_seats WHERE user_id=?');
  function hasSeat(actor, time) {
    const seat = accountSeat.get(actor.user_id);
    return seat?.expires_at > time && (actor.is_admin ? seat.visitor_id : seat.character_id) === actor.id;
  }

  const authority = createCharacterControl(db, { adminCharacter, away, currentScope, position: fractionalCharacter,
    location: (actor,seated,time) => {
      if (seated) {
        return hasSeat(actor, time) ? resolveScene(db, actor, time) : null;
      }
      const saved = actorLocation(db,actor);
      if (!saved) return null;
      return { realmId:saved.realm_id, instanceId:saved.instance_id, generation:saved.generation };
    } });

  function departingRun(actor,time) {
    return resolveScene(db,actor,time)?.kind === 'dungeon' ? expeditions.location(actor.id,time) : null;
  }

  function resumeScene(actor, time) {
    if (quarry.scope(actor.id) || !authored.isLocked(actor.id)) return;
    const checkpoint = departingRun(actor,time);
    if (authored.resume(actor.id,time,false) && checkpoint) expeditions.release(actor.id,time,checkpoint);
  }

  function reservedMembers(partyId, time) {
    if (!partyId) return 0;
    return db.prepare('SELECT count(*) AS n FROM ('
      + 'SELECT user_id FROM game_party_memberships WHERE party_id=? AND left_at IS NULL UNION '
      + 'SELECT user_id FROM game_selected_characters WHERE party_id=? AND active_until>?) seats '
      + 'JOIN account_users u ON u.id=seats.user_id WHERE u.disabled_at IS NULL AND u.email_verified_at IS NOT NULL')
      .get(partyId, partyId, time).n;
  }

  function requireSession(req, time) {
    const session = sessionContext(db, req, time);
    if (!session) throw new GameError('Sign in to your Eldritch Fable account to play.', 401, 'SIGN_IN_REQUIRED');
    return session;
  }

  function requireUser(req, time) {
    return requireSession(req, time).account;
  }

  function loadWorld(partyId, actor = null) {
    if (!partyId) return null;
    const party = db.prepare('SELECT id,mode,revision,messages_json FROM game_parties WHERE id=?').get(partyId);
    if (!party) throw new GameError('That party is no longer available.', 409, 'PARTY_CHANGED');
    const resolved = actor?.party_id === partyId ? resolveScene(db, actor, now()) : null;
    if (actor && !resolved) return null;
    const scene = resolved && loadScene(db, resolved.sceneId);
    const messages=JSON.parse(party.messages_json);
    return { id:party.id,mode:party.mode,revision:party.revision,messages,originalRevision:party.revision,
      originalMessageCount:messages.length,originalLastMessage:messages.at(-1)?.id,
      scene, generation: resolved?.generation, enemies: scene?.enemies || [], effects: scene?.effects || [] };
  }

  function saveWorld(world) {
    if (!world) return;
    if (world.revision!==world.originalRevision) db.prepare('UPDATE game_parties SET revision=?,messages_json=? WHERE id=?')
      .run(world.revision, JSON.stringify(world.messages.slice(-30)), world.id);
    if (world.sceneChanged) {
      saveScene(db, { ...world.scene, enemies: world.enemies, effects: world.effects });
      world.sceneChanged = false;
    }
  }

  function createWorld(mode, userId, time) {
    const id = randomUUID();
    db.prepare("INSERT INTO game_parties(id,mode,owner_user_id,enemies_json,created_at) VALUES(?,?,?,'[]',?)")
      .run(id, mode, userId, time);
    // New social parties enter the realm’s canonical outdoor scenes.
    return loadWorld(id);
  }

  function systemMessage(world, text, time) {
    world.messages.push({
      id: randomUUID(),
      name: 'The glade',
      text,
      time,
      system: true,
    });
    world.messages = world.messages.slice(-30);
  }

  // Only load a party's chat when a real departure needs an announcement.
  function expireSeats(time) {
    quarry.maintenance(time);
    stewardship.maintenance(time);
    camps.maintenance(time);
    const departures=new Map();
    for (const hero of views.expiredHeroes(time)) {
      const pose=savedScenePose(db,hero);
      if (pose) {
        const road=db.prepare('SELECT s.id,s.kind,s.region_id,s.party_id FROM game_character_locations l JOIN game_scenes s ON s.id=l.scene_id WHERE l.character_id=?').get(hero.id);
        rememberRoad(db,{...hero,...pose},road);
      }
      camps.change([hero.id],time,()=>db.prepare('UPDATE game_characters SET active_until=0 WHERE id=?').run(hero.id));
      if (!hero.party_id) continue;
      let world=departures.get(hero.party_id);
      if (!world) {
        world=loadWorld(hero.party_id);
        departures.set(hero.party_id,world);
      }
      systemMessage(world,hero.name+' returned to the everyday.',time);
    }
    for (const world of departures.values()) {
      world.revision++;
      saveWorld(world);
    }
    const expired=new Set(views.expiredVisitors(time).map(row=>row.id));
    for (const visitor of db.prepare('SELECT * FROM game_admin_characters WHERE active_until>0').all()) {
      if (!expired.has(visitor.id) && resolveScene(db,{...visitor,is_admin:true},time)) continue;
      retireVisitor(visitor.id);
    }
    views.reconcileSeats(time);
  }

  function advanceRoad(scene, time) {
    const effects = scene.effects.filter(effect => liveSceneEffect(effect,time));
    let changed = effects.length !== scene.effects.length;
    for (const enemy of scene.enemies) {
      if (enemy.hp > 0 || enemy.respawnAt > time) continue;
      db.prepare('DELETE FROM game_scene_damage WHERE scene_id=? AND enemy_id=? AND spawn_id=?').run(scene.id, enemy.id, enemy.spawnId);
      enemy.hp = 42;
      enemy.respawnAt = 0;
      enemy.spawnId = randomUUID();
      changed = true;
    }
    if (changed) saveScene(db, { ...scene, effects });
    return changed;
  }

  function advanceAdmittedRoad(state, time) {
    const place = state.showOwner && state.place;
    if (place?.kind==='outdoor' && place.instanceId) trade.wake(place.instanceId,time);
    if ((place?.kind==='outdoor' || place?.kind==='legacy') && state.actor && !state.actor.is_admin) {
      // Older characters can already be standing on a far shore. Remember what
      // this character actually visited, even if their next action is a return.
      if (discoveries.rememberLocation(state.actor,time)) markOwner(state.actor.user_id);
    }
    if (place?.kind === 'outdoor' || place?.kind === 'legacy') advanceRoad(loadScene(db, place.sceneId), time);
  }

  function character(userId) {
    return selectedCharacter(db, userId);
  }

  const readAdmin = db.prepare(
      "SELECT c.* FROM game_admin_characters c JOIN account_users u ON u.id=c.user_id "
      + 'JOIN account_sessions s ON s.token_hash=c.session_hash AND s.user_id=c.user_id '
      + "WHERE c.user_id=? AND u.role='admin' AND u.disabled_at IS NULL AND u.email_verified_at IS NOT NULL "
      + 'AND s.revoked_at IS NULL AND s.expires_at>?',
    );
  function adminCharacter(userId) {
    const row = readAdmin.get(userId, new Date(now()).toISOString());
    return row ? { ...row, name: adminSettings(db, userId).visitorName, is_admin: true } : null;
  }

  function tableFor(row) {
    return row.is_admin ? 'game_admin_characters' : 'game_characters';
  }

  const characterUpdates = new Map();
  function updateCharacter(row, fields, ...values) {
    const sql = 'UPDATE ' + tableFor(row) + ' SET ' + fields + ' WHERE id=?';
    // Table and SET fields are selected by server code; all player values bind below.
    if (!characterUpdates.has(sql)) characterUpdates.set(sql,db.prepare(sql));
    characterUpdates.get(sql).run(...values,row.id);
  }

  function regularMembers(partyId,time) {
    return views.members(partyId,time);
  }

  const readAuthorizedScene = db.prepare('SELECT kind,run_id,stage,event_id,instance_id FROM game_scenes WHERE id=?');
  function authorizedScene(state) {
    return state.showOwner && state.context.sceneId ? readAuthorizedScene.get(state.context.sceneId) : null;
  }

  function ownerRealm(state,actor,time,scene,authoredView,chapter,maxHp) {
    const playable = Boolean(scene && actor && !actor.is_admin);
    const journey = playable ? expeditions.projection(actor.id,time,scene) : null;
    if (journey?.active) journey.active.members = journey.active.members.map(member => ({ ...member,playerId:views.publicId(member.playerId) }));
    const saves = playable ? db.prepare(`SELECT b.party_id AS partyId,s.region_id AS regionId FROM game_legacy_bookmarks b
      JOIN game_legacy_parties old ON old.party_id=b.party_id JOIN game_scenes s ON s.id=b.scene_id
      WHERE b.character_id=? ORDER BY b.party_id`).all(actor.id)
      .filter(save => mayResumeLegacy(db,actor.user_id,actor.id,save.partyId)) : [];
    const adventurePending=playable && away(actor.id);
    const road = playable && (scene.kind === 'legacy' || scene.kind === 'outdoor') && (state.place?.canonical || !adventurePending);
    const inviteTarget = state.canControl && road && scene.kind === 'outdoor'
      ? inviteFor(db, actor) : null;
    const buildingId=playable && scene.kind==='outdoor' && rooms.roomOf(actor.id,state.context.sceneId);
    const campStatus=playable && state.canControl ? camps.status(actor.id,time) : null;
    const quarryView = playable && state.canControl && scene.kind==='dungeon' ? quarry.projection(actor.id,state.context,time,maxHp) : null;
    const outdoorActions=playable && state.canControl && road && scene.kind==='outdoor' && !buildingId && actor.hp>0 && !adventurePending;
    const position=playable && fractionalCharacter(actor,time,state.place);
    const evidence=playable ? discoveries.view(position,outdoorActions) : null;
    if (outdoorActions && quarry.boardingPass(position,state.context)) {
      evidence.nearby.push({id:'board-ash-lift',label:'Ride the lift back to the drowned landing'});
    }
    const echoFerries=scene?.kind==='outdoor' && !buildingId && state.showOwner ? ferries.view(actor,state.context.sceneId,time) : [];
    const register = buildingId && state.canControl && actor.hp > 0 && !adventurePending
      ? stewardship.view(actor, state.context.realmId, buildingId, time) : null;
    return { echoFerries, stewardship:register, playerGuild:playable && state.canControl ? guilds.view(actor.id,buildingId) : null, realmDiscoveries:evidence, townRoom:buildingId ? rooms.projection(actor.id,state.context.sceneId) : null, campStatus, quarry:quarryView,
      quarryAvailable:Boolean(playable && state.canControl && scene.kind==='outdoor' && actor.hp>0 && !buildingId && !adventurePending),
      equipment:road && !adventurePending && state.canControl && scene.kind==='outdoor' && actor.hp>0 && chapter
        ? equipmentView(db,actor,state.context.realmId,buildingId || null,chapter,campStatus?.canExtract)
        : playable && state.canControl && state.context.realmId ? readEquipment(db,actor,state.context.realmId) : null,
      trade:road && state.canControl && scene.kind==='outdoor' ? trade.view(fractionalCharacter(actor,time,state.place),state.context.instanceId,time,buildingId || null) : null,
      journey, inviteTarget, authored:playable ? authoredView : null, legacySaves:saves,
      canReturnToSharedRoad:Boolean(state.canControl && road && scene.kind === 'legacy'),
      supportRange:state.visiting && state.showOwner ? visitorSupportRange(actor,time) : null,
      canEnterPersonalAdventure:Boolean(playable && state.canControl && authored.canEnterPersonal(actor.id,time)),
      canResumeSavedAdventure:Boolean(playable && state.canControl && adventurePending && !authoredView?.encounter
        && authored.canResumePending(actor.id,time)) };
  }

  const readOwnerVersion = db.prepare('SELECT version FROM game_owner_versions WHERE user_id=?');
  const readPartyVersion = db.prepare('SELECT revision FROM game_parties WHERE id=?');
  const readSceneVersion = db.prepare('SELECT revision FROM game_scenes WHERE id=?');
  function versionStamp(state) {
    const c = state.context;
    if (!state.showOwner) return {bootId,sceneRevision:0,poseVersion:0,partyVersion:0,ownerVersion:0};
    const own = readOwnerVersion.get(c.accountId);
    const party = c.partyId && readPartyVersion.get(c.partyId);
    const scene = c.sceneId && readSceneVersion.get(c.sceneId);
    return { bootId, sceneRevision:scene?.revision || 0, poseVersion:poseVersions.get(c.sceneId) || 0,
      partyVersion:party?.revision || 0, ownerVersion:own?.version || 0 };
  }

  function guardianRows(sceneId,time,cache) {
    const key = 'guardians:'+sceneId;
    if (!cache?.has(key)) {
      const rows = views.sceneGuardians(sceneId,time);
      cache?.set(key,rows);
      return rows;
    }
    return cache.get(key);
  }

  function activeScene(state,actor,time,cache) {
    const id = state.showOwner && state.context.sceneId;
    let entry = cache?.get(id);
    if (!entry) {
      const source = id ? loadScene(db,id) : null;
      entry = {source,common:views.publicScene(source,time)};
      cache?.set(id,entry);
    }
    const {source,common}=entry;
    const own = actor && state.showOwner && id;
    const audience=own && source?.kind==='outdoor' ? rooms.audience(id,cache) : null;
    const ownRoom=audience?.heroes.get(actor?.id) || null;
    let players=common.players;
    if (audience?.players.size) {
      players=players.filter(player=>(audience.players.get(player.id) || null)===ownRoom);
      if (ownRoom) players=players.map(player=>{
        const floor=audience.floorPositions.get(player.id);
        return floor ? {...player,townBuildingId:ownRoom,roomPosition:floor} : {...player,townBuildingId:ownRoom};
      });
    }
    const guardians = !ownRoom && own && common.livingWorld ? guardianRows(id,time,cache).filter(row=>row.party_id===state.context.partyId) : [];
    const roadEffects=audience?.players.size ? common.effects.filter(effect=>!audience.players.has(effect.actorId)) : common.effects;
    const guardianEffects = guardians.length ? views.visibleEffects(source,time,new Map(guardians.map(row=>[row.id,row.public_id])),true) : [];
    const privateHero = own && !actor.is_admin && common.sceneKind==='authored';
    return { ...common, players:privateHero ? [views.presentation({ ...actor,public_id:views.publicId(actor.id) },time)] : players,
      visitors:guardians.map(row=>views.presentation(row,time,true)),
      effects:ownRoom ? [] : guardianEffects.length ? [...roadEffects,...guardianEffects].sort((a,b)=>a.at-b.at).slice(-24) : roadEffects,
      ...(ownRoom ? {enemies:[],refuges:[],resourceNodes:[],campStructures:[]} : {}),
      navigation:!ownRoom && own && common.livingWorld ? {
        geometry:{ regionId:source.region_id, version:1 },
        renderer:source.region_id === DEFAULT_REGION_ID ? 'bellhouse' : 'classic',
        motion:Boolean(motionEnabled), camping:source.kind==='outdoor',
      } : null,
      motionEnabled:Boolean(!ownRoom && motionEnabled && common.livingWorld) };
  }

  const readWallet = db.prepare('SELECT * FROM game_wallets WHERE user_id=?');
  function profile(session, state, time, scene) {
    const {id:userId, role} = session.account;
    const regular = state.showOwner ? state.hero : null;
    const adminActive = state.showOwner && state.visiting;
    const row = state.showOwner ? state.actor : null;
    const wallet = state.showOwner && readWallet.get(userId);
    const hero = regular ? projectCharacter(regular, time, !adminActive ? state.place : null) : null;
    return {
      partyId: row && row.active_until > time ? row.party_id : null,
      playerId: views.publicId(row?.id,row?.is_admin),
      character: adminActive ? projectCharacter(row, time, state.place) : hero,
      regularCharacter: hero,
      active: Boolean(row && row.active_until > time),
      adminAccess: role === 'admin',
      guardian: role === 'admin' ? { name: adminSettings(db, userId).visitorName, heroClass: 'death-knight' } : null,
      supportRange: adminActive ? visitorSupportRange(row,time) : null,
      regularJourneyPending: role === 'admin' && Boolean(regular && away(regular.id)),
      adminActive,
      cooldowns: row ? JSON.parse(row.skill_cooldowns_json) : {},
      adventure: row && !adminActive ? adventureProgress(db, row.id) : null,
      townChapter: row && !adminActive && scene?.kind === 'outdoor' ? townChapterView(db,row.id,scene.instance_id,time) : null,
      development: row && !adminActive ? developmentFor(row.hero_class, row.adventure_xp, row.battle_stance, row.tactic) : null,
      onboarding: row && !adminActive ? onboarding(db,row.id) : null,
      gathering: row && !adminActive ? gathering.profile(row.id) : null,
      authored: row && !adminActive ? authored.projection(row.id, time,scene?.event_id ?? null) : null,
      balanceXp: wallet?.balance_xp || 0,
      lifetimeXp: wallet?.lifetime_xp || 0,
      balanceCopper: wallet?.balance_copper || 0,
    };
  }

  function controlFields(state, time) {
    return { context: state.context, activeCharacterId: state.context.activeCharacterId,
      controlRevision: state.context.controlRevision, canControl: state.canControl,
      leaseState: state.canControl ? 'owned' : state.held ? 'held' : 'claimable',
      requiresExplicitJoin: Boolean(state.control?.requires_join), switchEligibility: authority.eligibility(state, time) };
  }

  function currentResult(session,time,notice='',includeSlots=false,state=authority.describe(session,time),cache) {
    const fields = controlFields(state,time);
    const scene = authorizedScene(state);
    const own = profile(session,state,time,scene);
    const actor = state.actor;
    const party = own.partyId && state.context.sceneId ? loadWorld(own.partyId) : null;
    const stamp = versionStamp(state);
    const regionId = state.showOwner ? actor?.region_id || DEFAULT_REGION_ID : DEFAULT_REGION_ID;
    const seats = state.showOwner && state.context.partyId
      ? cache?.get('seats:'+state.context.instanceId) || realmSeats(state.context.instanceId,time) : null;
    const owner = ownerRealm(state,actor,time,scene,own.authored,own.townChapter,own.character?.maxHp);
    const visibleRegion = discoveries.visibleRegion(regionById(regionId),owner.realmDiscoveries?.realms || [],state.showOwner ? actor : null);
    const realm = { ...activeScene(state,actor,time,cache), ...views.partyView(party,time,reservedMembers(party?.id,time),state.context.realmId),
      ...owner, realmSeats:seats, supportRange:own.supportRange, ...fields, ...stamp, regionId, region:visibleRegion,
      transitionGeneration:state.context.transitionGeneration, scopeId:state.showOwner && state.context.sceneId ? state.context.scopeId : null, serverTime:time };
    return { ...fields,...stamp,realm,profile:{ ...own,...fields, joinUsesReservation:Boolean(state.showOwner
      && fields.requiresExplicitJoin && authored.membership(session.account.id)) },playerId:own.playerId,notice,
      ...(includeSlots ? { characters:listCharacters(db,session.account.id), starterShowcase:state.showOwner && !state.visiting ? starterShowcase(db,session.account.id) : null } : {}) };
  }

  function snapshot(req, includeSlots = false) {
    return transaction(db, () => {
      const time = now();
      const session = requireSession(req, time);
      expireSeats(time);
      const state = authority.describe(session, time);
      advanceAdmittedRoad(state, time);
      const audiences = flushChanges();
      return { result: currentResult(session, time, '', includeSlots, state), audiences };
    });
  }

  function activeCharacter(userId, time) {
    const admin = adminCharacter(userId);
    const row = admin?.active_until > time ? admin : character(userId);
    if (!row || row.active_until <= time) {
      throw new GameError('Your seat expired. Enter the glade again; your character and stash are safe.', 409, 'SEAT_EXPIRED');
    }
    if (!hasSeat(row, time) || !resolveScene(db,row,time)) throw new GameError('That saved adventure is unavailable.',409,'PARTY_PRIVATE');
    return row;
  }

  function renew(userId, time) {
    const row = activeCharacter(userId, time);
    updateCharacter(row, 'active_until=?', time + LEASE_MS);
    claimSeat(db,{...row,active_until:time+LEASE_MS},actorLocation(db,row).instance_id);
  }

  function markMovementBoundary(row, from, to, place, staged) {
    if (row.is_admin || from.x===to.x && from.y===to.y) return false;
    const road = place || resolveScene(db,row,now());
    let tradeBoundary=false;
    if (road?.kind==='outdoor') {
      tradeBoundary=trade.movement(row,road.instanceId,from,to,now(),staged);
    }
    const refuge = regionById(row.region_id).spawn;
    const crossedClue=road?.kind==='outdoor' && (discoveryBoundary(row.region_id,from,to)
      || nearAshLift(row.region_id,from)!==nearAshLift(row.region_id,to));
    if (!tradeBoundary && !crossedClue && !camps.crossesActionBoundary(row,from,to,road) && (distance(from,refuge)<=2.5) === (distance(to,refuge)<=2.5) &&
        !expeditions.crossesEntrance(row.region_id,from,to)) return false;
    markOwner(row.user_id);
    return true;
  }

  const outsideCamp = db.prepare('INSERT OR IGNORE INTO game_outside_camp VALUES(?)');
  const clearOutsideCamp = db.prepare('DELETE FROM game_outside_camp WHERE character_id=?');
  function applyMotion(req, input, staged, groupInstance) {
    const { stream, first, inputs, partyId, regionId, scopeId } = input;
    if (typeof stream !== 'string' || !MOTION_STREAM.test(stream)
      || !Number.isSafeInteger(first) || first < 1 || first > Number.MAX_SAFE_INTEGER - MOTION_MAX_STEPS
      || !Array.isArray(inputs) || inputs.length > MOTION_MAX_STEPS || inputs.some(axis =>
        !axis || !Number.isFinite(axis.x) || Math.abs(axis.x) > 1 || !Number.isFinite(axis.y) || Math.abs(axis.y) > 1)) {
      throw new GameError('Invalid motion input.', 400, 'INVALID_MOTION');
    }
    const time = now();
    const session = requireSession(req, time);
    const user = session.account;
    // Only a queued shared mover can take this path. On any mismatch, the
    // ordinary resolver still gives the exact stale/private/expiry response.
    const confirmed = groupInstance && confirmedMotionControl(input,session,time);
    const control = confirmed || authority.describe(session, time);
    authority.assertSource(control, input.context);
    authority.requireControl(control);
    const row = control.actor;
    if (!row || row.active_until <= time || !control.place) throw new GameError('Your seat expired. Enter the glade again.',409,'SEAT_EXPIRED');
    if (partyId !== row.party_id) throw new GameError('Your party changed. Refresh before continuing.', 409, 'PARTY_CHANGED');
    if (regionId !== row.region_id) throw new GameError('Your region changed. Refresh before continuing.', 409, 'REGION_CHANGED');
    const scene = control.place;
    ferries.canDisembark(row,time,scene?.sceneId);
    if (!scene || !['legacy','outdoor'].includes(scene.kind) || (row.is_admin && !views.permitsVisitor(row.id,time)))
      throw staleControl();
    if (!row.is_admin && scene.kind==='outdoor' && rooms.roomOf(row.id,scene.sceneId)) throw new GameError('Leave the building before walking outside.',409,'TOWN_ROOM_UNAVAILABLE');
    if ((!row.is_admin && !scene.canonical && away(row.id)) || scopeId !== 'region:' + row.region_id) {
      throw new GameError('Your adventure moved on. Refresh before continuing.', 409, 'SCOPE_CHANGED');
    }

    if (!confirmed && !row.is_admin && scene.kind==='outdoor' && !views.permitsOrdinaryMotion(row.id,user.id,row.party_id)) throw staleControl();
    // A reconstructed legacy/private location is never grouped.
    if (groupInstance && (row.is_admin || !scene.canonical || scene.instanceId!==groupInstance)) return null;
    const previous = staged?.get(row.id) || motionStates.get(row.id);
    const current = motionState(row, time, scene, previous);
    const anchoring = !current || stream !== current.stream || !matchesContext(current.context, control.context);
    if (anchoring && (first !== 1 || inputs.length || previous?.stream === stream || previous?.retired.includes(stream))) {
      throw new GameError('Restart your movement controls.', 409, 'MOTION_STREAM');
    }
    const accepted = anchoring ? 0 : current.accepted;
    if (first > accepted + 1) throw new GameError('Movement input is out of order.', 409, 'MOTION_SEQUENCE');
    // Empty handshakes do not replenish the burst allowance. Replays only
    // advance new steps and elapsed server time bounds total travel speed.
    const history = anchoring ? [] : current.history || [];
    const historyFirst = accepted - history.length + 1;
    for (let seq=Math.max(first,historyFirst); seq<=Math.min(accepted,first+inputs.length-1); seq++) {
      const old = history[seq-historyFirst], sent = inputs[seq-first];
      if(old.x!==sent.x || old.y!==sent.y) throw new GameError('Movement input conflicts with an accepted step.',409,'MOTION_SEQUENCE');
    }
    const credit = movementCredit(previous, time);
    const remaining = inputs.slice(Math.max(0, accepted + 1 - first));
    const count = Math.min(remaining.length, Math.floor((credit + 1e-8) / MOTION_STEP_MS));
    const start = current?.position || savedMotionStart(row);
    let position = start;
    const trajectory=[];
    const bellPhase=withinBellStreets(regionId,start) ? bellTime(scene.instanceId,time).phase : undefined;
    for (let step = 0; step < count; step++) {
      const next=stepMotion(regionId,position,remaining[step],MOTION_STEP_MS/1000,bellPhase);
      if (position.x!==next.x || position.y!==next.y) trajectory.push(next);
      position=next;
    }
    const checkpoint = motionCheckpoint(regionId, position);
    const persist=eventTime=>{
      if (checkpoint.x !== row.x || checkpoint.y !== row.y) updateCharacter(row, 'x=?,y=?', checkpoint.x, checkpoint.y);
      if (!row.is_admin && (position.x !== start.x || position.y !== start.y)) {
        const spawn = regionById(regionId).spawn;
        if (distance(position, spawn) > 2.5 && distance(checkpoint, spawn) <= 2.5) {
          outsideCamp.run(row.id);
        } else clearOutsideCamp.run(row.id);
      }
      if (position.x !== start.x || position.y !== start.y) saveScenePose(db,row,position);
      if (trajectory.length && eventTime!==undefined && !row.is_admin) camps.movement(row.id,trajectory,time);
      markMovementBoundary(row,start,position,scene,staged);
    };
    if (row.is_admin) persist();
    else camps.change([row.id],time,persist);
    const retired = anchoring ? retiredStreams(previous) : current.retired;
    const moved = position.x !== start.x || position.y !== start.y || checkpoint.x !== row.x || checkpoint.y !== row.y;
    const audiences = flushChanges();
    const ack = {accepted:accepted+count,...position,regionId,scopeId,context:control.context};
    return { audiences, actorId: row.id, ack, state: { stream, history:[...history,...remaining.slice(0,count).map(({x,y})=>({x,y}))].slice(-MOTION_MAX_STEPS), accepted: accepted + count, position, checkpoint, partyId, regionId, sceneId:scene.sceneId, generation:scene.generation,
      lastMoveAt: row.last_move_at, retired, at: Math.max(time, previous?.at ?? time), credit: Math.max(0, credit - count * MOTION_STEP_MS),
      context: control.context, userId: user.id, visitor: row.is_admin }, moved };
  }

  function confirmedMotionControl(input,session,time) {
    const c=input.context;
    if(c?.mode!=='ordinary' || c.accountId!==session.account.id || c.viewerId!==session.viewerId ||
        c.actorId!==c.activeCharacterId || c.scopeId!=='region:'+c.regionId) return null;
    const known=motionStates.get(c.actorId);
    if (!known?.stream || known.visitor || !matchesContext(known.context,c)) return null;
    const actor=views.confirmedSharedMover(c,session.sessionHash,time);
    if (!actor) return null;
    return {actor,context:known.context,canControl:true,place:{sceneId:c.sceneId,realmId:c.realmId,
      instanceId:c.instanceId,regionId:c.regionId,generation:c.transitionGeneration,kind:'outdoor',canonical:true}};
  }

  function installMotion(results,batch) {
    for (const r of results) motionStates.set(r.actorId,r.state);
    for (const r of results) {
      if (!r.moved) continue;
      queueMotionPublish(r.state.context.sceneId);
      r.poseVersion=poseVersions.get(r.state.context.sceneId);
    }
    options.onMotionDurable?.(batch);
    for (const {actorId,state,moved,audiences,poseVersion} of results) {
      if (moved) options.onMotionCommit?.({groupId:batch.id,bootId,scene:state.context.sceneId,poseVersion,actor:actorId,
        accepted:state.accepted,x:state.position.x,y:state.position.y});
      const sceneStreams = subscribers.scene.get(state.context.sceneId);
      const onlyLocalOwner = moved && audiences && !audiences.scene.size && !audiences.party.size &&
        audiences.owner.size===1 && audiences.owner.has(state.userId) &&
        [...(subscribers.owner.get(state.userId) || [])].every(stream=>sceneStreams?.has(stream));
      if (!onlyLocalOwner) publish(audiences,false);
    }
  }
  const motionGroup = createMotionGroup(db,{apply:applyMotion,install:installMotion});

  function requireAdmin(userId) {
    const user = db.prepare('SELECT role,email_verified_at,disabled_at FROM account_users WHERE id=?').get(userId);
    if (!user || user.role !== 'admin' || !user.email_verified_at || user.disabled_at) {
      throw new GameError('This passage is reserved for a verified site administrator.', 403, 'ADMIN_REQUIRED');
    }
  }

  function changeHome(actor, instanceId) {
    const saved = actorLocation(db, actor);
    if (saved.instance_id === instanceId) return;
    db.prepare('DELETE FROM game_world_seats WHERE user_id=?').run(actor.user_id);
    const table = actor.is_admin ? 'game_visitor_locations' : 'game_character_locations';
    const key = actor.is_admin ? 'visitor_id' : 'character_id';
    db.prepare('UPDATE ' + table + ' SET instance_id=? WHERE ' + key + '=?').run(instanceId, actor.id);
  }

  function joinAdmin(userId, sessionHash, time) {
    requireAdmin(userId);
    if (away(character(userId)?.id)) throw new GameError('Return from your saved journey before beginning a support visit.', 409, 'ACTION_UNAVAILABLE');
    const current = adminCharacter(userId);
    let world, host;
    if (current?.active_until > time) {
      world = loadWorld(current.party_id);
    } else {
      const occupied = db.prepare('SELECT p.id FROM game_parties p WHERE EXISTS('
        + 'SELECT 1 FROM game_selected_characters c JOIN account_users u ON u.id=c.user_id '
        + 'WHERE c.party_id=p.id AND c.active_until>? AND c.user_id<>? '
        + 'AND u.disabled_at IS NULL AND u.email_verified_at IS NOT NULL) ORDER BY p.created_at,p.rowid').all(time, userId);
      const accessible = occupied.map(party => ({ ...party, hosts: eligibleHosts(db, party.id, userId, time) }))
        .filter(party => party.hosts.length);
      const social = accessible.filter(party => db.prepare('SELECT COUNT(*) AS n FROM game_admin_characters WHERE party_id=? AND active_until>? AND user_id<>?')
        .get(party.id, time, userId).n < MAX_VISITORS);
      if (!social.length) throw new GameError(accessible.length ? 'All active parties already have two visitors.' : 'No adventurers are exploring right now.', 409, accessible.length ? 'VISITORS_FULL' : 'NO_ACTIVE_PARTY');
      const freeByInstance = new Map();
      const hasRoom = host => {
        if (!freeByInstance.has(host.instanceId)) {
          freeByInstance.set(host.instanceId, occupancy(db,host.instanceId,time,userId).freeForViewer);
        }
        return freeByInstance.get(host.instanceId) > 0;
      };
      const eligible = social.map(party => ({
        id: party.id,
        host: party.hosts.find(hasRoom),
      })).filter(party => party.host);
      if (!eligible.length) throw fullWorld();
      const sample = (options.random || Math.random)();
      const index = Math.min(eligible.length - 1, Math.max(0, Math.floor((Number.isFinite(sample) ? sample : 0) * eligible.length)));
      world = loadWorld(eligible[index].id);
      host = eligible[index].host;
    }
    // A delayed implicit ordinary command must never become a visitor action,
    // even in the same party. Keep the boundary after the visit ends.
    db.prepare('UPDATE game_character_control SET legacy_context=0 WHERE user_id=?').run(userId);
    const ordinaryParty = authored.membership(userId);
    if (ordinaryParty) authored.left(userId, ordinaryParty, time);
    const row = db.prepare('SELECT * FROM game_admin_characters WHERE user_id=?').get(userId);
    if (!row) {
      db.prepare('INSERT INTO game_admin_characters(user_id,id,session_hash,active_until,party_id) VALUES(?,?,?,?,?)')
        .run(userId, randomUUID(), sessionHash, time + LEASE_MS, world.id);
    } else {
      updateCharacter({ ...row, is_admin: true }, 'session_hash=?,active_until=?,party_id=?', sessionHash, time + LEASE_MS, world.id);
    }
    if (!(current?.active_until > time)) {
      if (row) invalidateMotion({ ...row, is_admin: true }, time);
      changeHome(adminCharacter(userId), host.instanceId);
      bindVisitorRoad(db,adminCharacter(userId),host);
    }
    // The visitor avatar has separate transient state; normal progress and wallets remain intact.
    const regular = character(userId);
    if (regular?.active_until > time) {
      const previous = loadWorld(regular.party_id);
      updateCharacter(regular, 'active_until=0');
      systemMessage(previous, regular.name + ' left the glade.', time);
      previous.revision += 1;
      saveWorld(previous);
      if (previous.id === world.id) world = previous;
    }
    const admitted = adminCharacter(userId);
    claimSeat(db, admitted, actorLocation(db, admitted).instance_id);
    return { world, notice: 'You joined a random party as a support visitor.' };
  }

  function retireVisitor(id) {
    db.prepare('UPDATE game_admin_characters SET active_until=0 WHERE id=? AND active_until>0').run(id);
    db.prepare('UPDATE game_visitor_locations SET scene_id=NULL,road_id=NULL,pose_x=NULL,pose_y=NULL,generation=generation+1 WHERE visitor_id=? AND scene_id IS NOT NULL').run(id);
  }

  function endAccountVisit(userId) {
    const visitor = db.prepare('SELECT id FROM game_admin_characters WHERE user_id=? AND active_until>0').get(userId);
    if (visitor) retireVisitor(visitor.id);
  }

  function leaveAdmin(userId) {
    requireAdmin(userId);
    endAccountVisit(userId);
    return 'Your support visit ended. Your regular character is safe.';
  }

  function requireSavedPartyAccess(party, userId, heroId) {
    const historical = db.prepare('SELECT 1 FROM game_legacy_parties WHERE party_id=?').get(party.id);
    if ((historical || party.mode === 'solo') && !mayResumeLegacy(db, userId, heroId, party.id)) {
      throw new GameError('That saved party is private.', 409, 'PARTY_PRIVATE');
    }
  }

  function invitationDestination(token, party, userId, time) {
    if (party?.mode !== 'open') throw new GameError('Request a current invitation to an open party.', 409, 'HOST_MOVED');
    const partyId = party.id;
    const invitation = token === undefined ? null :
      db.prepare('SELECT host_id,instance_id FROM game_world_invites WHERE token=? AND party_id=?').get(token, partyId);
    if (token !== undefined && !invitation) throw new GameError('Request a fresh invitation.', 409, 'HOST_MOVED');
    const hosts = eligibleHosts(db, partyId, userId, time).filter(host => host.roadKind === 'outdoor');
    const matches = invitation
      ? hosts.filter(host => host.id === invitation.host_id && host.instanceId === invitation.instance_id)
      : hosts;
    if (!matches.length) {
      const privateHost = invitation && views.currentInviter(invitation.host_id, partyId, invitation.instance_id, time);
      if (privateHost && (away(privateHost.id) || actorLocation(db, privateHost).road_kind === 'legacy')) {
        throw new GameError('The inviter is in a private adventure.', 409, 'PARTY_PRIVATE');
      }
      throw new GameError('The inviter moved or went offline. Request a fresh invitation.', 409, 'HOST_MOVED');
    }
    if (new Set(matches.map(host => host.instanceId)).size !== 1) {
      throw new GameError('Get a fresh invitation from the friend you want to join.', 409, 'HOST_AMBIGUOUS');
    }
    return matches[0];
  }

  function transferProblem(state, saved, time) {
    if (!saved?.instance_id) return null;
    if (ferries.riderPose(state.actor,time,state.context.sceneId)) return new GameError('Wait for the landing bell before changing worlds.',409,'FERRY_UNDERWAY');
    if (state.visiting || away(state.hero.id) || saved.road_kind === 'legacy') {
      return new GameError('Return to the shared road before transferring.', 409, 'PARTY_PRIVATE');
    }
    if (!authority.eligibility(state, time).eligible) {
      return new GameError('Return to a safe refuge before transferring.', 409, 'UNSAFE_TRANSFER');
    }
    return null;
  }

  const friendInvitations = createFriendInvitations(db, invitationDestination);

  function previewInvitation(req) {
    const query = new URL(req.url, 'http://localhost').searchParams;
    const partyId = query.get('party'), token = query.get('target') ?? undefined;
    if (!partyId) throw new GameError('Request a current world invitation.', 409, 'HOST_MOVED');
    return readSnapshot(db, () => {
      const time = now();
      const session = requireSession(req, time);
      const userId = session.account.id;
      const state = authority.describe(session, time);
      const party = db.prepare("SELECT id,mode FROM game_parties WHERE id=? AND mode='open'").get(partyId);
      if (party) requireSavedPartyAccess(party, userId, state.hero?.id);
      const host = invitationDestination(token, party, userId, time);
      const instanceId = host.instanceId;
      const resolvedTarget = token ?? inviteFor(db,host);
      if (!resolvedTarget) throw new GameError('Request a fresh invitation from your friend.',409,'HOST_MOVED');
      const realmId = db.prepare('SELECT realm_id FROM game_world_instances WHERE id=?').get(instanceId).realm_id;
      const { occupied, free, capacity, freeForViewer } = occupancy(db, instanceId, time, userId);
      const reservation = authored.membership(userId);
      const saved = state.hero && actorLocation(db, state.hero);
      const transfer = saved?.instance_id !== instanceId && transferProblem(state, saved, time);
      let reason = null;
      if (state.held && !state.canControl) reason = 'CONTROL_HELD';
      else if (reservation && reservation !== partyId) reason = 'PARTY_CHANGED';
      else if (transfer) reason = transfer.code;
      else if (reservation !== partyId && reservedMembers(partyId, time) >= MAX_PLAYERS) reason = 'PARTY_FULL';
      else if (!freeForViewer) reason = 'INSTANCE_FULL';
      return {
        partyId, realmId, instanceId, occupied, free, capacity, canJoin: !reason, reason,
        ...(token === undefined ? { inviteTarget:resolvedTarget } : {}),
        choices: reason === 'INSTANCE_FULL' ? ['wait', 'request-host-rendezvous'] : reason ? [] : ['join'],
      };
    });
  }

  function join(userId, input, time, state) {
    const { name } = characterIdentity(input);
    const mode = input.mode === undefined ? 'open' : input.mode;
    if (!['open', 'solo'].includes(mode)) throw new GameError('Choose an open party or a solo adventure.');
    let row = character(userId);
    const opening = row && onboarding(db,row.id);
    if (opening && opening.phase !== 'completed') throw new GameError('Finish your introduction before entering the world.',409,'ONBOARDING_PENDING');
    if (!row && input.starterKit !== undefined) throw new GameError('Choose a character slot before entering the world.',409,'CREATE_CHARACTER_FIRST');
    let world;
    const acceptedParty = authored.membership(userId);
    const saved = row && actorLocation(db, row);
    const realmId = row ? saved?.realm_id : 'mossvale';
    if (!realmId) throw new GameError('That realm is unavailable.', 409, 'REALM_UNAVAILABLE');
    const home = saved?.instance_id;
    const { destination, inviteTarget, rendezvousId } = input;
    if (input.instanceId !== undefined || input.realmId !== undefined) {
      throw new GameError('Use the destination from a current invitation.', 409, 'WORLD_CHANGED');
    }
    if (destination !== undefined && !['another', 'new','freight'].includes(destination)) {
      throw new GameError('Choose an available destination.');
    }
    if ((input.freightLoadId!==undefined && destination!=='freight') || (destination==='freight' && (input.resume || rendezvousId!==undefined))) {
      throw new GameError('Choose your parked freight from the trade journal.',409,'FREIGHT_UNAVAILABLE');
    }
    const followingLink = input.invitation === true || inviteTarget !== undefined;
    if (followingLink && (!input.partyId || destination || input.resume || (inviteTarget !== undefined && typeof inviteTarget !== 'string'))) {
      throw new GameError('Request a fresh invitation.', 409, 'HOST_MOVED');
    }
    const privateJourney = row && (away(row.id) || saved.road_kind === 'legacy');
    if (destination) {
      const problem = transferProblem(state, saved, time);
      if (problem) throw problem;
    }
    if (destination === 'new' && (!(row?.active_until > time) || !state.context.sceneId || !acceptedParty || acceptedParty !== row.party_id ||
        !db.prepare("SELECT 1 FROM game_parties WHERE id=? AND mode='open'").get(acceptedParty) ||
        typeof rendezvousId !== 'string' || !/^[a-zA-Z0-9-]{16,80}$/.test(rendezvousId))) {
      throw new GameError('Start a rendezvous from your current party.', 409, 'RENDEZVOUS_UNAVAILABLE');
    }
    if (destination === 'another' && !home) throw new GameError('Choose an available destination.');
    if (row && away(row.id) && input.partyId && input.partyId !== acceptedParty) throw new GameError('Return from your saved journey before changing parties.', 409, 'ACTION_UNAVAILABLE');
    const savedSolo = db.prepare("SELECT id FROM game_parties WHERE mode='solo' AND owner_user_id=? AND NOT EXISTS(SELECT 1 FROM game_legacy_parties l WHERE l.party_id=game_parties.id) ORDER BY created_at DESC,rowid DESC LIMIT 1").get(userId);
    if (input.partyId !== undefined) {
      if (typeof input.partyId !== 'string') throw new GameError('That party is unavailable.', 409, 'PARTY_CHANGED');
      world = loadWorld(input.partyId);
      requireSavedPartyAccess(world, userId, row?.id);
    }
    if (acceptedParty && input.partyId && input.partyId !== acceptedParty) throw new GameError('Your reserved party changed.',409,'PARTY_CHANGED');
    if (row?.active_until>time && world && world.id!==row.party_id) throw new GameError('Leave your party before joining another.',409,'PARTY_CHANGED');
    const partyInvitation = followingLink || (input.partyId && world.id !== acceptedParty && world.mode === 'open' &&
      !mayResumeLegacy(db, userId, row?.id, world.id));
    const invitedInstance = partyInvitation ? invitationDestination(inviteTarget, world, userId, time).instanceId : null;
    if (invitedInstance && invitedInstance !== home) {
      const problem = transferProblem(state, saved, time);
      if (problem) throw problem;
    }
    if (row?.active_until > time && !destination && (!invitedInstance || invitedInstance === home)) {
      world = loadWorld(row.party_id,row);
      if (!world || !hasSeat(row, time) || acceptedParty && acceptedParty !== world.id) throw new GameError('That saved adventure is unavailable.',409,'PARTY_PRIVATE');
      endAccountVisit(userId);
      updateCharacter(row, 'active_until=?', time + LEASE_MS);
      authored.joined(userId, world.id, time);
      claimSeat(db, { ...row, active_until: time + LEASE_MS }, home);
      if (world.mode === 'open') issueInvite(db, row, home);
      return { world, notice: 'Welcome back. Your party and secret stash are safe.' };
    }
    if (!world && acceptedParty) world = loadWorld(acceptedParty);
    if (!world && row?.party_id && db.prepare('SELECT 1 FROM game_legacy_parties l JOIN game_parties p ON p.id=l.party_id WHERE p.id=? AND (? IS NULL OR p.mode=?)')
        .get(row.party_id,input.mode ?? null,mode)
        && mayResumeLegacy(db, userId, row.id, row.party_id)) world = loadWorld(row.party_id);
    if (world && acceptedParty !== world.id && reservedMembers(world.id, time) >= MAX_PLAYERS) throw new GameError('That party is full (8/8).', 409, 'PARTY_FULL');
    const freightTarget=destination==='freight' ? trade.freightDestination(input.freightLoadId,row?.id,home,realmId) : null;
    let target = freightTarget || invitedInstance || home;
    if (!target && acceptedParty) {
      target = eligibleHosts(db, acceptedParty, userId, time)[0]?.instanceId;
    }
    if (destination && input.partyId && input.partyId !== acceptedParty) {
      throw new GameError('Leave your current party before choosing a new rendezvous.', 409, 'PARTY_CHANGED');
    }
    const choices = ['wait'];
    if (!privateJourney && (inviteTarget || partyInvitation)) choices.push('request-host-rendezvous');
    else if (!freightTarget && !privateJourney && home && authority.eligibility(state, time).eligible) choices.push('another');
    const instanceId = chooseInstance(db, {
      userId, realmId, target, time, choices, partyId: acceptedParty, alternate: destination === 'another',
      operationId: destination === 'new' ? rendezvousId : undefined,
    });
    // Re-enter the same owned world instead of minting fresh enemy and resource
    // spawns on every leave/join. Existing progress and respawn timers survive.
    if (!world && mode === 'solo' && savedSolo) world = loadWorld(savedSolo.id);
    if (!world && mode === 'open') {
      const candidates = db.prepare("SELECT p.id FROM game_parties p WHERE p.mode='open' AND NOT EXISTS(SELECT 1 FROM game_legacy_parties old WHERE old.party_id=p.id) ORDER BY p.created_at,p.rowid").all();
      const target = roadScene(db,null,row?.region_id || DEFAULT_REGION_ID,realmId,instanceId);
      const frozen = db.prepare(`SELECT 1 FROM game_authored_events e JOIN game_authored_members m ON m.event_id=e.id
        WHERE e.party_id=$party AND m.state!='recovered'
        UNION ALL SELECT 1 FROM game_route_runs r JOIN game_route_members m ON m.run_id=r.id
        WHERE r.party_id=$party AND r.status='running' AND m.state!='returned' LIMIT 1`);
      const candidate = candidates.find(party => !frozen.get({party:party.id}) && reservedMembers(party.id,time) < MAX_PLAYERS
        && regularMembers(party.id,time).some(host => host.scene_id === target?.id));
      if (candidate) world = loadWorld(candidate.id);
    }
    if (!world) world = createWorld(mode, userId, time);
    if (!row) {
      if (db.prepare('SELECT id FROM game_characters WHERE name=? COLLATE NOCASE').get(name)) throw new GameError('That adventurer name is already in use. Choose another.');
      row = createFirstCharacter(db, userId, { name, heroClass: input.heroClass, spawn: SPAWN, activeUntil: time + LEASE_MS, partyId: world.id });
      giveStarterKit(db,row,input.starterKit,time);
    } else {
      invalidateMotion(row, time);
      const saved = actorLocation(db,row);
      const sameLegacy = row.party_id === world.id && saved.road_kind === 'legacy' &&
        (saved.road_party === world.id || db.prepare('SELECT 1 FROM game_shared_road_returns WHERE character_id=? AND social_party_id=? AND legacy_party_id=?')
          .get(row.id,world.id,saved.road_party)) && mayResumeLegacy(db,userId,row.id,saved.road_party);
      if (!sameLegacy && home !== instanceId && !away(row.id)) saveScenePose(db, row, null);
      updateCharacter(row, 'active_until=?,party_id=?', time + LEASE_MS, world.id);
    }
    endAccountVisit(userId);
    db.prepare('INSERT OR IGNORE INTO game_wallets(user_id) VALUES(?)').run(userId);
    authored.joined(userId, world.id, time);
    const seated = character(userId);
    changeHome(seated, instanceId);
    db.prepare('DELETE FROM game_shared_road_returns WHERE character_id=? AND social_party_id!=?').run(seated.id,world.id);
    const priorVisit=db.prepare('SELECT legacy_party_id FROM game_shared_road_returns WHERE character_id=? AND social_party_id=?').get(seated.id,world.id);
    const legacy = db.prepare('SELECT 1 FROM game_legacy_parties WHERE party_id=?').get(world.id);
    const sharedRoad = !legacy || (home !== instanceId && saved?.road_kind === 'outdoor') ||
      (invitedInstance && !saved?.road_id);
    if (sharedRoad && !away(seated.id) && !(priorVisit && mayResumeLegacy(db,userId,seated.id,priorVisit.legacy_party_id))) {
      const outdoor = roadScene(db,null,seated.region_id,realmId,instanceId);
      transitionScene(db,seated,{ sceneId:outdoor.id },time);
    }
    claimSeat(db, seated, instanceId);
    if (world.mode === 'open') issueInvite(db, seated, instanceId);
    systemMessage(world, row.name + ' arrived in the glade.', time);
    return { world, notice: 'Welcome, ' + row.name + '. Your adventure is saved to your account.' };
  }

  function visitorStats(p,time) {
    const sceneId=resolveScene(db,p,time)?.sceneId;
    const members = regularMembers(p.party_id,time).filter(row=>row.scene_id===sceneId && !away(row.id))
      .map(row => ({ id: row.id, heroClass: row.hero_class, xp: row.adventure_xp }));
    return partySupportStats(members);
  }

  const visitorSupportRange = (p,time) => visitorStats(p,time)?.range ?? null;

  function supportStats(p,time) {
    const stats = visitorStats(p,time);
    if (!stats) throw new GameError('Join a party member in this region before supporting combat.', 409, 'REGION_NO_HERO');
    return stats;
  }

  function effect(world, p, type, target, time, radius = 0, skillId) {
    // Presentation is derived only from the authenticated actor and catalog.
    // Never spread client input into public realm events.
    const definition = CLASSES[p.hero_class];
    const attack = type === 'strike' || type === 'area';
    const skill = definition.skills.find(value => value.id === skillId);
    world.sceneChanged = true;
    world.effects.push({
      id: randomUUID(), type, x: target.x, y: target.y, regionId: p.region_id,
      color: definition.color, at: time, radius, actorId:p.id, actorKind:p.is_admin ? 'visitor' : 'ordinary',
      ...(attack ? { attackStyle: definition.attackStyle, originX: p.x, originY: p.y,
        ...(skill ? { skillId: skill.id } : {}) } : {}),
    });
    world.effects = trimCombatEffects(world.effects,time);
  }

  function stampHostile(p, time) {
    if (!p.is_admin) recordHostileActivity(db, p.id, time);
  }

  function hurt(p, amount, time, activation, scene, enemy) {
    if (p.is_admin || (scene.kind==='outdoor' && refugeBoundary(p.region_id,enemy,p))) return false;
    stampHostile(p, time);
    const armor = combat(p, { armor: CLASSES[p.hero_class].armor || 0 }).armor;
    let damage = incomingDamage(Math.max(0,amount-settleEquipmentArmor(db,p.id,armor,amount)),p.battle_stance);
    const fight = roadEncounter(db,scene,enemy);
    damage -= absorbWard(db,activation,p,fight,damage);
    if (!damage) return false;
    const hpAfter = Math.max(0,p.hp-damage);
    const injury = combatComponent(activation,'injury',p.id,fight);
    recordInjury(db,fight,activation.actor,{...injury,hpBefore:p.hp,hpAfter});
    if (hpAfter === 0) {
      const spawn = regionById(p.region_id).spawn;
      if (motionEnabled) updateCharacter(p, 'hp=?,x=?,y=?,last_move_at=?', combat(p).maxHp, spawn.x, spawn.y, Math.max(time, p.last_move_at + 1));
      else updateCharacter(p, 'hp=?,x=?,y=?', combat(p).maxHp, spawn.x, spawn.y);
      clearInjuries(db,activation.actor,combatComponent(activation,'lethal-return',p.id,fight));
      return true;
    }
    updateCharacter(p,'hp=?',hpAfter);
    return false;
  }

  function damageEnemy(p,enemy,damage,world,activation) {
    const {time,actor} = activation;
    stampHostile(p,time);
    const fight = roadEncounter(db,world.scene,enemy);
    const hpBefore = enemy.hp;
    if (!p.is_admin) damage = settleEquipmentDamage(db,p.id,damage,hpBefore);
    enemy.hp = Math.max(0,hpBefore-damage);
    world.sceneChanged = true;
    const dealt = hpBefore-enemy.hp;
    const component = combatComponent(activation,'damage',enemy.id,fight);
    const credited = recordContribution(db,fight,actor,{...component,kind:'damage',hpBefore,damage:dealt});
    if (enemy.hp > 0) {
      // The compatibility table tracks surviving enemies. Terminal damage, including
      // the last fractional HP of an old save, is already in the immutable ledger.
      if (credited > 0) db.prepare(
        'INSERT INTO game_scene_damage(enemy_id,spawn_id,character_id,damage,damaged_at,scene_id) VALUES(?,?,?,?,?,?) '
        + 'ON CONFLICT(scene_id,enemy_id,spawn_id,character_id) DO UPDATE SET damage=damage+excluded.damage,damaged_at=excluded.damaged_at',
      ).run(enemy.id,enemy.spawnId,p.id,credited,time,world.scene.id);
      return null;
    }

    enemy.respawnAt = time+20000;
    const settlement = settleEncounter(db,fight,time);
    (world.clearedEncounters ??= []).push(fight.id);
    if (enemy.regionId === DEFAULT_REGION_ID) {
      const increment = db.prepare('UPDATE game_characters SET kills=kills+1 WHERE id=?');
      for (const award of settlement.awards) {
        if (increment.run(award.characterId).changes !== 1) throw Error('Settled hero changed');
      }
    }
    systemMessage(world,p.name+' defeated a thornling.',time);
    db.prepare('DELETE FROM game_scene_damage WHERE scene_id=? AND enemy_id=? AND spawn_id=?')
      .run(world.scene.id,enemy.id,enemy.spawnId);
    return settlement;
  }

  function useSkill(p, input, world, time, source) {
    const stats = CLASSES[p.hero_class];
    const skill = stats.skills.find(value => value.id === input.skillId);
    if (!skill || skill.type === 'passive') throw new GameError('Choose one of your active class skills.', 400, 'SKILL_UNAVAILABLE');
    const cooldowns = JSON.parse(p.skill_cooldowns_json);
    if ((cooldowns[skill.id] || 0) > time) throw new GameError('That skill is still recovering.', 429, 'SKILL_COOLDOWN');
    const activation = startCombatActivation(db,source,p,world.scene,skill.id,time);
    let earnedXp = 0;
    if (skill.type === 'heal') {
      let targets = [p];
      if (skill.target === 'party') {
        const candidates = p.is_admin ? regularMembers(p.party_id,time) : views.roadHealingTargets(world.scene,time);
        targets = candidates.map(row => fractionalCharacter(row,time)).filter(row =>
          row.scene_id === world.scene.id && row.hp > 0 && !away(row.id) && !rooms.roomOf(row.id,world.scene.id) &&
          distance(p,row) <= skill.radius && motionLineClear(p.region_id,p,row));
      }
      if (!targets.some(row => row.hp < combat(row).maxHp)) throw new GameError('Your healing circle is already at full health.', 409, 'HEALTH_FULL');
      const healing = combat(p,{healing:skill.heal}).healing;
      for (const row of targets) {
        const maxHp = combat(row).maxHp;
        const hpAfter = Math.min(maxHp,row.hp+healing);
        if (hpAfter <= row.hp) continue;
        const target = ordinaryVisit(db,row);
        const changed = db.prepare('UPDATE game_characters SET hp=? WHERE id=? AND hp=?').run(hpAfter,row.id,row.hp);
        if (changed.changes !== 1) throw Error('Healing target changed');
        applyHealing(db,activation.actor,target,{...combatComponent(activation,'heal',row.id),
          hpBefore:row.hp,hpAfter,maxHp});
      }
      effect(world, p, 'heal', p, time, skill.radius || 1);
    } else if (skill.type === 'ward') {
      const capacity = combat(p,{ward:skill.ward}).ward;
      const expiresAt = time + skill.durationMs;
      updateCharacter(p,'ward_until=?,ward_amount=?',expiresAt,capacity);
      const cast = combatComponent(activation,'mitigation',p.id);
      registerMitigation(db,null,activation.actor,activation.actor,{...cast,capacity,expiresAt});
      effect(world, p, 'ward', p, time, 1);
    } else if (skill.type === 'strike' || skill.type === 'area') {
      // Both visitor attack presentations share one ordinary attack budget.
      if (p.is_admin && time - p.last_attack_at < 700) throw new GameError('Your weapon is recharging.', 429, 'ATTACK_COOLDOWN');
      const primary = world.enemies.filter(enemy => enemy.regionId === p.region_id && enemy.hp > 0 && distance(p, enemy) <= (p.is_admin ? supportStats(p, time).range : skill.range)
        && motionLineClear(p.region_id, p, enemy) && (world.scene.kind!=='outdoor' || !refugeBoundary(p.region_id,p,enemy)))
        .sort((a, b) => distance(p, a) - distance(p, b))[0];
      if (!primary) throw new GameError('Move closer to a thornling to use ' + skill.name + '.');
      const targets = skill.type === 'area'
        ? world.enemies.filter(enemy => enemy.regionId === p.region_id && enemy.hp > 0 && distance(primary, enemy) <= (skill.radius || 0)
          && motionLineClear(p.region_id, primary, enemy) && (world.scene.kind!=='outdoor' || !refugeBoundary(p.region_id,primary,enemy)))
        : [primary];
      let retaliator = null;
      for (const enemy of targets) {
        const damage = p.is_admin ? supportStats(p,time).damage :
          combat(p,{damage:outgoingDamage(skill.damage+levelDamageBonus(p.adventure_xp),p.battle_stance)}).damage;
        const settlement = damageEnemy(p,enemy,damage,world,activation);
        if (!settlement) retaliator ??= enemy;
        else if (!p.is_admin) earnedXp += settlement.awards.find(award => award.characterId === p.id)?.amount ?? 0;
      }
      if (retaliator) hurt(p,9,time,activation,world.scene,retaliator);
      if (p.is_admin) updateCharacter(p, 'last_attack_at=?', time);
      effect(world, p, skill.type, primary, time, skill.radius || 0, skill.id);
    } else {
      throw new GameError('That class skill is unavailable.', 400, 'SKILL_UNAVAILABLE');
    }
    cooldowns[skill.id] = time + combat(p, { cooldownMs: skill.cooldownMs }).cooldownMs;
    updateCharacter(p, 'skill_cooldowns_json=?', JSON.stringify(cooldowns));
    if (earnedXp) return skill.name+' cast. Earned '+earnedXp+' Adventure XP.';
    return skill.name + (p.is_admin ? ' answered the silence.' : ' cast. Class skills do not spend XP.');
  }

  function moveClassic(row, { x, y }, time, stageMotion, instanceId) {
    const from = motionStart(row,time);
    const saved = savedScenePose(db,row);
    const anchor = recoverTownPose(row.region_id,row)!==row || recoverTownPose(row.region_id,saved)!==saved
      ? motionCheckpoint(row.region_id,from) : row;
    if (!regionWalkable(row.region_id, x, y) || Math.abs(x - anchor.x) + Math.abs(y - anchor.y) !== 1) {
      throw new GameError('Choose an open spot one step away.');
    }
    const to = {x,y};
    const bellPhase=withinBellStreets(row.region_id,from) ? bellTime(instanceId,time).phase : undefined;
    if (!motionPathClear(row.region_id,from,to,bellPhase)) throw new GameError('Something blocks that path.');
    markMovementBoundary(row,from,to);
    if (!row.is_admin) camps.movement(row.id,[to],time);
    if (!motionEnabled) {
      if (time - row.last_move_at < 160) throw new GameError('Move a little more slowly.', 429, 'MOVE_COOLDOWN');
      updateCharacter(row, 'x=?,y=?,last_move_at=?', x, y, time);
      return;
    }

    const previous = motionStates.get(row.id);
    // A classic-only hero can accrue the remainder of its first step while seated.
    const seatedAt = Math.max(row.last_move_at, row.active_until - LEASE_MS);
    const credit = movementCredit(previous, time, MOTION_INITIAL_CREDIT_MS + Math.max(0, time - seatedAt));
    const cost = distance(from, to) / MOTION_SPEED * 1000;
    if (credit + 1e-8 < cost) throw new GameError('Move a little more slowly.', 429, 'MOVE_COOLDOWN');
    updateCharacter(row, 'x=?,y=?,last_move_at=?', x, y, Math.max(time, row.last_move_at + 1));
    stageMotion({
      actorId: row.id,
      state: { stream: null, retired: retiredStreams(previous), at: Math.max(time, previous?.at ?? time),
        credit: Math.max(0, credit - cost), userId: row.user_id, visitor: row.is_admin },
    });
  }

  function doAction(userId, input, world, time, stageMotion, source) {
    const row = activeCharacter(userId, time);
    if (input.kind!=='chat') ferries.canDisembark(row,time,source.sceneId);
    const p = input.kind === 'move' ? row : fractionalCharacter(row, time);
    const region = regionById(p.region_id);
    if (input.regionId !== undefined && input.regionId !== p.region_id) {
      throw new GameError('Your region changed. Refresh before continuing.', 409, 'REGION_CHANGED');
    }
    if ((away(p.id) || input.scopeId !== undefined) && input.scopeId !== currentScope(p.id, p.region_id, time)) {
      throw new GameError('Your adventure moved on. Refresh before continuing.', 409, 'SCOPE_CHANGED');
    }
    if (input.kind==='quarry') {
      if (p.is_admin || p.hp<=0) throw new GameError('A living ordinary hero must undertake this expedition.',403,'QUARRY_UNAVAILABLE');
      if (input.verb==='enter' && (away(p.id) || world.scene?.kind!=='outdoor' || !source.instanceId || rooms.roomOf(p.id,source.sceneId)))
        throw new GameError('Return to the open road before taking the quarry road.',409,'QUARRY_UNAVAILABLE');
      if (input.verb!=='enter' && (!quarry.scope(p.id) || world.scene?.kind!=='dungeon'))
        throw new GameError('Take the quarry road before acting here.',409,'QUARRY_UNAVAILABLE');
      if (input.verb==='ash-stair') trade.park(p,source.instanceId,time);
      return quarry.act(p,input,source,time);
    }
    if (quarry.scope(p.id) && input.kind!=='chat') throw new GameError('Return from the quarry before acting on the road.',409,'ACTION_UNAVAILABLE');
    if (input.kind === 'walkTownRoom') {
      if (away(p.id)) throw new GameError('Return to town before walking inside.',409,'TOWN_ROOM_UNAVAILABLE');
      if (rooms.move(input.buildingId,p,world.scene,input,time)) {
        camps.movement(p.id,[{x:p.x,y:p.y}],time);
        world.sceneChanged=true;
      }
      return '';
    }
    if (input.kind === 'examineTownClue') {
      if (away(p.id) || expeditions.locking(p.id) || authored.isLocked(p.id)) throw new GameError('Return to the shared world first.',409,'TOWN_CHAPTER_UNAVAILABLE');
      const room=rooms.roomOf(p.id,source.sceneId);
      if (room===LANTERN_INN.id && input.clue==='ledger') rooms.requireReach(p.id,source.sceneId,LANTERN_INN.anchors.ledger,'the guest ledger');
      const notice = examineTownClue(db,p,world.scene,room,input.clue,time);
      if (input.clue === 'light-vigil' || input.clue === 'repair-cradle') {
        const seats = db.prepare('SELECT user_id FROM game_world_seats WHERE instance_id=? AND expires_at>?').all(source.instanceId,time);
        for (const seat of seats) markOwner(seat.user_id);
      } else markOwner(userId);
      return notice+equipmentLead(db,p.id,input.clue);
    }
    if (input.kind==='speakTownResident') {
      if (away(p.id)) throw new GameError('Return to the shared world first.',409,'TOWN_ROOM_UNAVAILABLE');
      const name = rooms.speak(input.residentId, p, world.scene, time);
      const backed = stewardship.endorse(p, source.realmId, input.residentId);
      return backed ? name + ' signs your ' + backed + ' petition.' : 'Speaking with ' + name + '.';
    }
    if (input.kind==='enterTownBuilding' || input.kind==='leaveTownBuilding') {
      if (away(p.id)) throw new GameError('Return from your current adventure first.',409,'TOWN_ROOM_UNAVAILABLE');
      const notice=rooms.transition(input.kind,input.buildingId,p,world.scene,time);
      if (input.kind==='enterTownBuilding') trade.park(p,source.instanceId,time);
      world.sceneChanged=true;
      markOwner(userId);
      return notice;
    }
    const room=!p.is_admin && world.scene?.kind==='outdoor' && rooms.roomOf(p.id,source.sceneId);
    if (input.kind === 'stewardship') {
      if (p.is_admin || p.hp <= 0 || away(p.id) || world.scene?.kind !== 'outdoor' || !source.instanceId)
        throw new GameError('Visit a settlement register with a living adventurer.',409,'STEWARDSHIP_UNAVAILABLE');
      return stewardship.act(p, source.realmId, room, input.stewardship, time);
    }
    if (input.kind==='guild') {
      if (p.is_admin || p.hp<=0 || away(p.id) || world.scene?.kind!=='outdoor' || !source.instanceId)
        throw new GameError('Use the guild register from the shared roads with a living adventurer.',409,'GUILD_UNAVAILABLE');
      return guilds.act(p,room,input.guild,time);
    }
    if (input.kind==='equipment') {
      if (p.is_admin || p.hp<=0 || away(p.id) || world.scene?.kind!=='outdoor' || !source.instanceId)
        throw new GameError('Return to the shared world with a living hero first.',409,'EQUIPMENT_UNAVAILABLE');
      const current=townChapterView(db,p.id,source.instanceId,time);
      const quiet=townRefuge(room) && camps.safeRefugeAt(p,time)?.canExtract;
      const result=changeEquipment(db,p,source.realmId,room || null,current,quiet,input.equipment,input.requestId);
      if (result.loadoutChanged) {
        authored.normalizeHealth(p.id);
        world.sceneChanged=true;
      }
      if (result.finite) {
        // Every physical instance shares the chapel's named items.
        for (const seat of db.prepare('SELECT DISTINCT user_id FROM game_world_seats WHERE expires_at>?').all(time)) markOwner(seat.user_id);
      }
      markOwner(userId);
      return result.notice;
    }
    if (input.kind==='trade') {
      if (p.is_admin || p.hp<=0 || away(p.id) || expeditions.locking(p.id) || authored.isLocked(p.id) || world.scene?.kind!=='outdoor' || !source.instanceId)
        throw new GameError('Return to a shared town with a living hero first.',409,'TRADE_UNAVAILABLE');
      return trade.act(p,source.instanceId,time,input.trade,room || null);
    }
    if (room && input.kind!=='chat' && !(input.kind==='camp' && (input.camp?.action==='water' ||
        (townRefuge(room) && ['rest','drink','cook'].includes(input.camp?.action))))) {
      throw new GameError('Leave the building to use the road.',409,'TOWN_ROOM_UNAVAILABLE');
    }
    if (input.kind === 'camp') {
      if (p.is_admin) throw new GameError('Support visitors cannot use camp or inn services.',403,'CAMP_UNAVAILABLE');
      const action=input.camp?.action;
      if (room===LANTERN_INN.id && ['rest','drink','water','cook'].includes(action)) {
        const anchor=action==='rest'?'bed':action==='cook'?'hearth':'bar';
        rooms.requireReach(p.id,source.sceneId,LANTERN_INN.anchors[anchor],anchor==='bed'?'the beds':'the '+anchor);
      }
      const water=action==='water';
      if (!water && (world.scene?.kind!=='outdoor' || away(p.id))) throw new GameError('Return to an open road.',409,'CAMP_UNAVAILABLE');
      const expected={userId:source.accountId,heroId:source.actorId,partyId:source.partyId,realmId:source.realmId,
        sceneId:source.sceneId,sceneGeneration:source.transitionGeneration,controlRevision:source.controlRevision};
      try { applyCampAction(db,expected,input.camp,time); }
      catch (error) {
        if (!(error instanceof CampRuleError)) throw error;
        throw new GameError(error.message,409,'CAMP_UNAVAILABLE');
      }
      return {fire:'Campfire built.',tent:'Tent pitched.',cook:'Cooked a trout parcel.',rest:'Rest started.',
        water:'You are sober.',drink:'You enjoyed an inn drink.',join:'Joined the camp.',leave:'Left the camp.',
        'pack-tent':'Tent packed.','pack-fire':'Camp packed.'}[input.camp.action];
    }
    if (input.kind === 'encounterEnterPersonal') {
      if (p.is_admin) throw new GameError('Support visitors cannot perform this action.', 403, 'ACTION_UNAVAILABLE');
      if (Object.keys(input).some(key => !['kind', 'requestId', 'partyId', 'regionId', 'scopeId', 'context'].includes(key))) {
        throw new GameError('Choose an available adventure action.');
      }
      if (!authored.enterPersonal(p.id, time)) throw new GameError('No personal adventure is ready.', 409, 'ACTION_UNAVAILABLE');
      return 'You entered your personal adventure.';
    }
    if (['encounterAttack', 'encounterSkill', 'encounterContinue', 'encounterWitness', 'encounterReturn', 'equip'].includes(input.kind)) {
      if (p.is_admin) throw new GameError('Support visitors cannot perform this action.', 403, 'ACTION_UNAVAILABLE');
      if (input.kind === 'equip' && expeditions.locking(p.id)) throw new GameError('Return to the open road before changing equipment.', 409, 'ACTION_UNAVAILABLE');
      const checkpoint = input.scopeId?.startsWith('route:') ? departingRun(row,time) : null;
      return authored.act(p.id, input, time, () => {
        // A pending event may admit and recover the hero within one action.
        if (checkpoint && expeditions.release(p.id,time,checkpoint)) syncActorScene(db,row,p,time);
      },source) || '';
    }
    if (authored.isLocked(p.id) && input.kind !== 'chat') throw new GameError('Finish your current encounter before returning to the road.', 409, 'ACTION_UNAVAILABLE');
    if (input.kind === 'consumeSupply') {
      const result = gathering.useSupply({row:p,materialId:input.materialId,time});
      const activation = startCombatActivation(db,source,p,world.scene,null,time);
      applyHealing(db,null,activation.actor,{...combatComponent(activation,'supply',p.id),
        hpBefore:result.hp-result.healed,hpAfter:result.hp,maxHp:result.maxHp});
      return result.notice;
    }
    if (expeditions.handles(input.kind)) return expeditions.act(p.id,input,time,source) || '';
    if (expeditions.locking(p.id) && input.kind !== 'chat') throw new GameError('Return from your journey before using the open road.', 409, 'ACTION_UNAVAILABLE');
    if (input.kind === 'resumeLegacyRoad' || input.kind === 'returnToSharedRoad') {
      if (p.is_admin || away(p.id)) throw new GameError('Return from your current encounter first.',409,'ACTION_UNAVAILABLE');
      const visiting = input.kind === 'resumeLegacyRoad';
      const departure = db.prepare(`SELECT t.scene_id AS id,t.x,t.y FROM game_shared_road_returns t
        JOIN game_scenes s ON s.id=t.scene_id AND s.kind='outdoor' WHERE t.character_id=? AND t.social_party_id=?`).get(p.id,p.party_id);
      const target = !visiting ? departure || roadScene(db,null,p.region_id,source.realmId,source.instanceId)
        : db.prepare(`SELECT s.id FROM game_legacy_bookmarks b JOIN game_legacy_parties old ON old.party_id=b.party_id
          JOIN game_scenes s ON s.id=b.scene_id AND s.party_id=b.party_id AND s.kind='legacy' WHERE b.character_id=? AND b.party_id=?`)
          .get(p.id,typeof input.savePartyId === 'string' ? input.savePartyId : '');
      if (!target) throw new GameError('That saved adventure is unavailable.',409,'PARTY_PRIVATE');
      if (visiting) {
        if (!mayResumeLegacy(db,p.user_id,p.id,input.savePartyId)) throw new GameError('That saved adventure is unavailable.',409,'PARTY_PRIVATE');
        const shared = world.scene.kind==='outdoor' ? {id:world.scene.id,x:p.x,y:p.y}
          : departure || {id:roadScene(db,null,p.region_id,source.realmId,source.instanceId).id,...region.spawn};
        db.prepare(`INSERT INTO game_shared_road_returns VALUES(?,?,?,?,?,?) ON CONFLICT(character_id) DO UPDATE SET
          scene_id=excluded.scene_id,x=excluded.x,y=excluded.y,social_party_id=excluded.social_party_id,legacy_party_id=excluded.legacy_party_id`)
          .run(p.id,shared.id,shared.x,shared.y,p.party_id,input.savePartyId);
      }
      transitionScene(db,row,{ sceneId:target.id,returnPoint:!visiting ? departure : null },time);
      if (!visiting) db.prepare('DELETE FROM game_shared_road_returns WHERE character_id=?').run(p.id);
      return 'Your road changed. Your party stays together.';
    }
    if (input.kind === 'gatherResource') {
      const result = gathering.gather({ row: p, nodeId: input.nodeId, time });
      return result.notice;
    }
    if (input.kind === 'configure') {
      if (p.is_admin) throw new GameError('End your support visit before configuring your ordinary hero.', 403, 'ADMIN_DEVELOPMENT_DISABLED');
      if (!validDevelopmentChoice(p.hero_class, p.adventure_xp, input.stanceId, input.tacticId)) {
        throw new GameError('Choose an unlocked stance and a valid battle guide.', 400, 'INVALID_DEVELOPMENT');
      }
      updateCharacter(p, 'battle_stance=?,tactic=?', input.stanceId, input.tacticId);
      return 'Battle approach saved. No XP was spent.';
    }
    let exitId = input.exitId;
    if (input.kind === 'realm') {
      if (p.is_admin || p.hp<=0 || away(p.id) || room || world.scene?.kind!=='outdoor' || !source.instanceId)
        throw new GameError('Return to the open road with a living hero first.',409,'REALM_ACTION_UNAVAILABLE');
      if (input.target==='board-ash-lift') {
        const notice=quarry.boardAshLift(p,source);
        trade.park(p,source.instanceId,time);
        return notice;
      }
      const witnesses = () => regularMembers(p.party_id,time)
        .filter(peer => peer.hp>0 && peer.scene_id===source.sceneId && !away(peer.id) && !rooms.roomOf(peer.id,source.sceneId))
        .map(peer => fractionalCharacter(peer,time));
      const notice = discoveries.act(p,input.target,time,witnesses,markOwner);
      if (notice !== null) return notice;
      exitId = 'mirror-threshold';
    }
    if (input.kind === 'travel' || input.kind === 'realm') {
      const exit = region.exits.find(value => value.id === exitId);
      if (!exit || distance(p, exit) > 1.6 || !motionLineClear(p.region_id,p,exit) || (exit.crossing && !motionPathClear(p.region_id,p,exit))) throw new GameError('Walk to the marked exit before traveling.', 409, 'EXIT_TOO_FAR');
      if (time - p.last_move_at < 160) throw new GameError('Move a little more slowly.', 429, 'MOVE_COOLDOWN');
      const bell=echoBell(exit.id);
      if (bell) ferries.board(world,p,source,bell,time);
      if (p.is_admin) {
        const host = eligibleHosts(db,p.party_id,p.user_id,time).find(member => member.region_id === exit.to && member.instanceId===source.instanceId && sameWalkingArea(exit.to,member,exit.arrival));
        if (!host) throw new GameError('A regular adventurer must be exploring the destination before you can visit.',409,'REGION_NO_HERO');
        bindVisitorRoad(db,p,host,exit.arrival,time);
        if (bell) db.prepare('UPDATE game_visitor_locations SET generation=generation+1 WHERE visitor_id=?').run(p.id);
      } else {
        discoveries.admit(p,exit,time);
        if (source.instanceId && world.scene?.kind==='outdoor') trade.travel(p,source.instanceId,exit,time);
        if (p.region_id === exit.to && (bell || !sameWalkingArea(exit.to,p,exit.arrival))) {
          // Two remote shores share a backing region. Invalidate the old sight
          // line, motion stream and in-flight controller inputs on this crossing.
          db.prepare('UPDATE game_character_locations SET generation=generation+1,pose_x=NULL,pose_y=NULL WHERE character_id=?').run(p.id);
          markOwner(userId);
        }
        updateCharacter(p, 'region_id=?,x=?,y=?,last_move_at=?', exit.to, exit.arrival.x, exit.arrival.y, time);
      }
      if (bell) return 'The bronze bell answers. Your skiff casts off for the opposite ash steps.';
      const destination = districtAt(exit.to,exit.arrival.x,exit.arrival.y) ?? regionById(exit.to);
      return 'Entered ' + destination.name + '. Your party remains together across regions.';
    }
    if (input.kind === 'move') {
      moveClassic(row, input, time, stageMotion,source.instanceId);
      // A discrete cell change is durable even with the fractional channel off.
      db.prepare('UPDATE game_scenes SET revision=revision+1 WHERE id=?').run(world.scene.id);
      return '';
    }
    if (input.kind === 'skill') return useSkill(p,input,world,time,source);
    if (input.kind === 'attack') {
      if (time - p.last_attack_at < 700) throw new GameError('Your weapon is recharging.', 429, 'ATTACK_COOLDOWN');
      const stats = p.is_admin ? supportStats(p, time) : CLASSES[p.hero_class];
      const targets = world.enemies
        .filter(e => e.regionId === p.region_id && e.hp > 0 && distance(p, e) <= stats.range
          && motionLineClear(p.region_id, p, e) && (world.scene.kind!=='outdoor' || !refugeBoundary(p.region_id,p,e)))
        .sort((a, b) => distance(p, a) - distance(p, b));
      const enemy = targets[0];
      // A picked strike still uses the ordinary nearest-target and range rules.
      if ('expectedEnemyLife' in input && (!enemy || typeof input.expectedEnemyLife!=='string' ||
          input.expectedEnemyLife!==enemyLifeId(world.scene.id,enemy))) {
        throw new GameError('That thornling is no longer your target.',409,'ENEMY_CHANGED');
      }
      if (!enemy) throw new GameError('Move closer to a thornling to attack.');
      const damage = p.is_admin ? stats.damage : combat(p, { damage: outgoingDamage(stats.damage + levelDamageBonus(p.adventure_xp), p.battle_stance) }).damage;
      const activation = startCombatActivation(db,source,p,world.scene,'attack',time);
      const settlement = damageEnemy(p,enemy,damage,world,activation);
      updateCharacter(p, 'last_attack_at=?', time);
      effect(world, p, 'strike', enemy, time);
      if (settlement) {
        const award = !p.is_admin && settlement.awards.find(value => value.characterId === p.id);
        return award ? 'Thornling cleared! Earned '+award.amount+' Adventure XP.' : 'Thornling cleared!';
      }
      if (hurt(p,9,time,activation,world.scene,enemy)) return 'The campfire restored you. Your XP and stash are safe.';
      return 'Hit! Thornling has ' + enemy.hp + ' health.';
    }
    if (input.kind === 'interact') {
      if (p.is_admin) return 'The realm stirs around your undying presence. No reward was created.';
      const gathered = JSON.parse(p.gathered_json);
      const crystal = region.crystals.find(c => distance(p, c) <= 1.6 && motionLineClear(p.region_id,p,c) && !gathered.includes(c.id));
      if (crystal) {
        gathered.push(crystal.id);
        const awarded = awardAdventure(db, { characterId: p.id, amount: 10, eventKey: 'crystal:' + crystal.id, reason: 'Moon crystal gathered', time });
        db.prepare('UPDATE game_characters SET gathered_json=? WHERE id=?').run(JSON.stringify(gathered), p.id);
        return awarded ? 'Moon crystal gathered! Earned 10 Adventure XP.' : 'Moon crystal gathered.';
      }
      function timedRecovery() {
        const status=camps.status(p.id,time);
        const hearth=status?.refuge?.id || (status?.canJoin || status?.canLeave ? camps.partyCamp(source.realmId,p.party_id)?.id : null);
        if (!hearth || p.hp>=combat(p).maxHp) return null;
        if (status.restDueAt) return 'You are resting.';
        const expected={heroId:p.id,userId:p.user_id,partyId:p.party_id,realmId:source.realmId,sceneId:source.sceneId,
          sceneGeneration:source.transitionGeneration,controlRevision:source.controlRevision};
        applyCampAction(db,expected,{action:'rest',sourceId:hearth},time);
        return 'Rest started.';
      }
      const guardRecovery=()=>{
        if (world.scene.kind!=='outdoor') return;
        const actor=camps.currentActor(p.id,time);
        const threat=actor && camps.threatAt(actor,time);
        if (!threat || threat.danger || (threat.lastCombatAt!==null && time-threat.lastCombatAt<15_000))
          throw new GameError('Recovery requires fifteen quiet seconds and no threat.',409,'RECENT_COMBAT');
      };
      if (distance(p, region.shrine) <= 2 && motionLineClear(p.region_id,p,region.shrine)) {
        guardRecovery();
        const resting=world.scene.kind==='outdoor' && timedRecovery();
        if (resting) {
          if (p.region_id===DEFAULT_REGION_ID) updateCharacter(p,'shrine=1');
          return resting;
        }
        db.prepare('UPDATE game_characters SET shrine=CASE WHEN region_id=\'glade\' THEN 1 ELSE shrine END,hp=? WHERE id=?').run(combat(p).maxHp, p.id);
        const recovery = startCombatActivation(db,source,p,world.scene,null,time);
        clearInjuries(db,recovery.actor,combatComponent(recovery,'shrine',p.id));
        return 'The old shrine blesses your journey. Health restored.';
      }
      if (distance(p, region.spawn) <= 2.5 && motionLineClear(p.region_id,p,region.spawn)) {
        guardRecovery();
        const resting=world.scene.kind==='outdoor' && timedRecovery();
        if (resting) return resting;
        db.prepare('UPDATE game_characters SET hp=? WHERE id=?').run(combat(p).maxHp, p.id);
        const recovery = startCombatActivation(db,source,p,world.scene,null,time);
        clearInjuries(db,recovery.actor,combatComponent(recovery,'campfire',p.id));
        return 'Rested at the campfire. Health restored.';
      }
      throw new GameError('Stand beside a new crystal, the shrine, or the campfire.');
    }
    if (input.kind === 'claim') {
      if (p.is_admin) throw new GameError('Support visitors cannot claim customer rewards.', 403, 'ADMIN_REWARD_DISABLED');
      if (p.claimed) throw new GameError('You already claimed this adventure reward.');
      if (p.kills < 3 || JSON.parse(p.gathered_json).length < 2 || !p.shrine) {
        throw new GameError('Complete all three adventure objectives first.');
      }
      const awarded = awardAdventure(db, { characterId: p.id, amount: 100, eventKey: 'quest:guardian-of-the-glade', reason: 'Guardian of the Glade completed', time });
      db.prepare('UPDATE game_characters SET claimed=1 WHERE id=?').run(p.id);
      grantGuardianEquipment(db,p.id,source.realmId);
      markOwner(userId);
      systemMessage(world, p.name + ' completed Guardian of the Glade!', time);
      return (awarded ? 'Adventure complete! Earned 100 Adventure XP.' : 'Adventure complete!')+
        ' Your Journeyer Coat and Red Quartz are in Inventory.';
    }
    if (input.kind === 'chat') {
      const text = typeof input.text === 'string' ? input.text.trim() : '';
      if (!text || text.length > 160 || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(text)) {
        throw new GameError('Write a message of 1–160 printable characters.');
      }
      if (time - p.last_chat_at < 1000) throw new GameError('Give your party a moment between messages.', 429, 'CHAT_COOLDOWN');
      updateCharacter(p, 'last_chat_at=?', time);
      world.messages.push({ id: randomUUID(), name: p.name, text, time });
      world.messages = world.messages.slice(-30);
      return '';
    }
    throw new GameError('That ability or shop exchange is not available. No XP was spent.');
  }

  function mutate(req, path, input) {
    const requestId = input.requestId;
    if (typeof requestId !== 'string' || !/^[a-zA-Z0-9-]{16,80}$/.test(requestId)) throw new GameError('Invalid request ID. Please try again.');
    const payloadHash = digest(JSON.stringify({ path, input }));
    let movement;
    const result = transaction(db, () => {
      const time = now();
      const session = requireSession(req, time);
      const mayCreateConsumer=path==='/api/game/action' && (input.kind==='camp' || input.kind==='interact');
      const outcome=camps.changeForUser(session.account.id,time,()=>perform(session,time),mayCreateConsumer);
      const audiences=flushChanges();
      return {result:currentResult(session,time,outcome.notice,outcome.characterRequest),audiences};
    });
    function perform(session,time) {
      const user=session.account;
      expireSeats(time);
      const state = authority.describe(session, time);
      advanceAdmittedRoad(state, time);
      const creating = path === '/api/game/characters';
      const activating = path === '/api/game/characters/activate';
      const progressing = path === '/api/game/characters/onboarding';
      const characterRequest = creating || activating || progressing;
      const explicitSource = characterRequest || (path === '/api/game/action' && ['encounterEnterPersonal','examineTownClue','trade','equipment','quarry','realm','guild','stewardship','walkTownRoom'].includes(input.kind));
      const joining = ['/api/game/join', '/api/game/admin/join'].includes(path);
      if (path.startsWith('/api/game/admin/')) requireAdmin(user.id);
      const receipt = db.prepare('SELECT r.payload_hash,r.notice,r.actor_scope,c.result_context FROM game_requests r LEFT JOIN game_control_receipts c USING(user_id,request_id) WHERE r.user_id=? AND r.request_id=?').get(user.id, requestId);
      // Check privileged replay authority before disclosing context or replay information.
      if (receipt?.actor_scope === 'admin') requireAdmin(user.id);
      if (receipt) {
        authority.requireControl(state);
        if (receipt.payload_hash !== payloadHash) throw new GameError('This request ID was used for a different action.', 409, 'REQUEST_CONFLICT');
        // The immutable payload hash authenticates the original source. Only its
        // original viewer in the accepted result context may recover the notice.
        const accepted = receipt.result_context && matchesContext(JSON.parse(receipt.result_context), state.context);
        if (!accepted) throw staleControl();
        if (input.kind === 'stewardship') {
          return {notice:'Your stewardship action was recorded. The register shows the current holder.',characterRequest};
        }
        if (input.kind==='equipment') {
          const hero=state.actor, scene=authorizedScene(state);
          const room=hero && rooms.roomOf(hero.id,state.context.sceneId);
          if (!hero || hero.is_admin || hero.hp<=0 || hero.active_until<=time || scene?.kind!=='outdoor' ||
              away(hero.id) ||
              (input.equipment.room && input.equipment.room!==room) ||
              (['socket','extract'].includes(input.equipment.action) && !camps.safeRefugeAt(hero,time)?.canExtract))
            throw new GameError('Return to the equipment source with your living hero.',409,'EQUIPMENT_UNAVAILABLE');
        }
        return {notice:matchesContext(input.context,state.context) && !state.context.scopeId?.startsWith('event:') ? receipt.notice : 'Your action was confirmed.',characterRequest};
      }
      if (path === '/api/game/join' && input.friendInvitationId !== undefined) {
        if (input.destination==='freight' || input.freightLoadId!==undefined) throw new GameError('Choose one travel destination.',409,'FREIGHT_UNAVAILABLE');
        input = friendInvitations.admit(state,input,time);
      }
      authority.assertSource(state, input.context, explicitSource);
      if (activating) {
        if (input.characterId === state.hero?.id && state.hero.active_until > time && !state.place) {
          throw new GameError('That saved adventure is unavailable.', 409, 'PARTY_PRIVATE');
        }
        authority.activateCharacter(session, state, input, time);
        const selected = character(user.id);
        if (selected?.active_until > time) claimSeat(db, selected, actorLocation(db, selected).instance_id);
      } else if (joining || creating || progressing) {
        authority.bind(session, state, time);
      } else {
        authority.requireControl(state);
        if (!state.control?.session_hash) authority.bind(session, state, time);
      }
      if (creating) authority.createCharacter(session, state, input, time);
      if (progressing) advanceOnboarding(db,state,input,time);
      const before = state.context;
      const beforeMotionScope = motionStates.get(before.actorId)?.stream ? before.scopeId : null;
      if (!joining && !characterRequest && (typeof input.partyId !== 'string' || input.partyId !== before.partyId)) {
        if (!before.partyId && input.partyId === state.hero?.party_id) activeCharacter(user.id, time);
        throw new GameError('Your party changed. Refresh before continuing.', 409, 'PARTY_CHANGED');
      }
      const privileged = path.startsWith('/api/game/admin/') || (path !== '/api/game/join' && state.visiting);
      const previousActor = state.visiting ? adminCharacter(user.id) : state.hero;
      let world = loadWorld(before.partyId, previousActor);
      const previousPose = previousActor && fractionalCharacter(previousActor, time);
      if (!characterRequest && path !== '/api/game/heartbeat' && previousPose && world?.scene) rememberRoad(db, previousPose, world.scene);
      let notice;
      if (characterRequest) {
        notice = creating ? 'Character created.' : progressing ? '' : 'Character controls updated.';
      } else if (path === '/api/game/admin/join') {
        if (['partyId','realmId','instanceId','inviteTarget','destination'].some(key => input[key] !== undefined))
          throw new GameError('Support visitors join an eligible active party.');
        ({ world, notice } = joinAdmin(user.id, session.sessionHash, time));
      } else if (path === '/api/game/admin/leave') {
        notice = leaveAdmin(user.id);
      } else if (path === '/api/game/join') {
        if (state.control?.requires_join) {
          if (input.resume) throw new GameError('Enter the selected hero explicitly.', 409, 'EXPLICIT_JOIN_REQUIRED');
          const reservation = authored.membership(user.id);
          if (reservation && input.partyId && input.partyId !== reservation) throw new GameError('Enter your reserved party first.', 409, 'PARTY_CHANGED');
        }
        db.prepare('UPDATE game_character_control SET requires_join=0 WHERE user_id=?').run(user.id);
        ({ world, notice } = join(user.id, input, time, state));
      } else if (path === '/api/game/leave') {
        const p = activeCharacter(user.id, time);
        if (p.is_admin) {
          retireVisitor(p.id);
        } else {
          const checkpoint = departingRun(p,time);
          if (checkpoint && expeditions.release(p.id,time,checkpoint)) syncActorScene(db,p,previousPose,time);
          if (quarry.scope(p.id)) {
            quarry.depart(p.id);
            syncActorScene(db,p,previousPose,time);
          }
          authored.left(user.id, p.party_id, time);
          updateCharacter(p, 'active_until=0');
          saveScenePose(db,p,null);
          systemMessage(world, p.name + ' left the glade.', time);
        }
        notice = 'Your seat is free. Your character and secret stash remain saved.';
      } else if (path === '/api/game/appearance') {
        const p = activeCharacter(user.id, time);
        if (away(p.id)) throw new GameError('Return to the open road before changing appearance.', 409, 'ACTION_UNAVAILABLE');
        if (p.is_admin) throw new GameError('End your support visit before changing your ordinary hero.', 403, 'ADMIN_APPEARANCE_DISABLED');
        updateCharacter(p, 'appearance_json=?', JSON.stringify(validAppearance(input.appearance)));
        notice = 'Your appearance was saved.';
      } else if (path === '/api/game/heartbeat') {
        activeCharacter(user.id, time);
        notice = '';
      } else {
        notice = doAction(user.id, input, world, time, update => { movement = update; }, before);
        if (world?.clearedEncounters) authored.settleRoadSources(world.clearedEncounters,time);
      }
      if (characterRequest) {
        if (activating && state.context.partyId) {
          db.prepare('UPDATE game_parties SET revision=revision+1 WHERE id=?').run(state.context.partyId);
        }
      } else if (path === '/api/game/heartbeat') {
        // Liveness is private, not a world event. Nearby requests can share the
        // current lease without saving every region or broadcasting every party.
        if (activeCharacter(user.id, time).active_until < time + LEASE_MS - 10000) renew(user.id, time);
      } else {
        if (!['/api/game/leave', '/api/game/admin/leave'].includes(path)) renew(user.id, time);
        if (path === '/api/game/join') resumeScene(character(user.id), time);
        else if (path === '/api/game/action' && before.mode === 'ordinary') resumeScene(character(user.id), time);
        const visitor = adminCharacter(user.id);
        const currentActor = visitor?.active_until > time ? visitor : character(user.id);
        if (currentActor?.party_id && currentActor.active_until > time) {
          if (path === '/api/game/join' && input.partyId && !away(currentActor.id) && previousActor?.party_id !== currentActor.party_id) {
            const bookmark = db.prepare('SELECT scene_id FROM game_legacy_bookmarks WHERE character_id=? AND party_id=?')
              .get(currentActor.id, currentActor.party_id);
            if (bookmark) transitionScene(db, currentActor, { sceneId: bookmark.scene_id }, time);
            else syncActorScene(db, currentActor, currentActor, time);
          } else syncActorScene(db, currentActor, previousPose?.id === currentActor.id ? previousPose : currentActor, time);
        }
        if (world && (world.messages.length !== world.originalMessageCount || world.messages.at(-1)?.id !== world.originalLastMessage)) world.revision++;
        saveWorld(world);
      }
      db.prepare('UPDATE game_character_control SET expires_at=? WHERE user_id=?').run(time + LEASE_MS, user.id);
      expireSeats(time);
      if (!characterRequest && beforeMotionScope) {
        const prior = state.visiting ? adminCharacter(user.id) : character(user.id);
        if (prior && (prior.active_until <= time || currentScope(prior.id, prior.region_id, time) !== beforeMotionScope)) {
          // Leave and scene transitions retire the old control stream even if
          // the saved cell is unchanged when the player returns to the road.
          invalidateMotion(prior, time);
        }
      }
      let after = authority.describe(session, time);
      if (!state.showOwner || after.context.sceneId !== before.sceneId) advanceAdmittedRoad(after, time);
      if (!characterRequest && state.control?.session_hash && state.context.controlRevision === after.context.controlRevision &&
          !matchesContext(state.context, after.context)) {
        db.prepare('UPDATE game_character_control SET revision=revision+1 WHERE user_id=?').run(user.id);
        after = authority.describe(session, time);
      }
      if (world?.clearedEncounters && !matchesContext(before,after.context)) notice = 'Thornling cleared!';
      db.prepare('INSERT INTO game_requests(user_id,request_id,payload_hash,notice,created_at,actor_scope,party_id,character_id,control_revision) VALUES(?,?,?,?,?,?,?,?,?)')
        .run(user.id, requestId, payloadHash, notice, time, privileged ? 'admin' : 'regular', world?.id ?? null,
          state.context.activeCharacterId, state.context.controlRevision);
      db.prepare('INSERT INTO game_control_receipts(user_id,request_id,result_context) VALUES(?,?,?)')
        .run(user.id, requestId, JSON.stringify(after.context));
      return {notice,characterRequest};
    }
    if (movement) {
      motionStates.set(movement.actorId,movement.state);
      const actor = characterById(db,movement.state.userId,movement.actorId) || adminCharacter(movement.state.userId);
      const sceneId = actor && resolveScene(db,actor,now())?.sceneId;
      if (sceneId) queueMotionPublish(sceneId);
      const fresh = snapshot(req);
      result.result = { ...fresh.result, notice:result.result.notice };
      for (const kind of Object.keys(fresh.audiences)) {
        for (const id of fresh.audiences[kind]) result.audiences[kind].add(id);
      }
    }
    return result;
  }

  function stash(userId) {
    const wallet = db.prepare('SELECT balance_xp,lifetime_xp,balance_copper FROM game_wallets WHERE user_id=?').get(userId);
    const history = db.prepare(
      'SELECT id,currency,delta,balance_after AS balanceAfter,reason,created_at AS createdAt '
      + 'FROM game_ledger WHERE user_id=? ORDER BY created_at DESC,rowid DESC LIMIT 40',
    ).all(userId);
    const balanceCopper = wallet?.balance_copper || 0;
    return {
      balanceXp: wallet?.balance_xp || 0,
      lifetimeXp: wallet?.lifetime_xp || 0,
      balanceCopper,
      shopCreditPennies: Math.floor(balanceCopper / COPPER_PER_GOLD),
      coins: {
        gold: Math.floor(balanceCopper / COPPER_PER_GOLD),
        silver: Math.floor((balanceCopper % COPPER_PER_GOLD) / 10),
        copper: balanceCopper % 10,
      },
      history,
      exchange: {
        enabled: true,
        xpPerGold: XP_PER_GOLD,
        copperPerGold: COPPER_PER_GOLD,
        silverPerGold: 100,
        penniesPerGold: 1,
      },
      abilities: [],
    };
  }


  function exchange(req, input) {
    const requestId = input.requestId;
    if (typeof requestId !== 'string' || !/^[a-zA-Z0-9-]{16,80}$/.test(requestId)) {
      throw new GameError('Invalid request ID. Please try again.');
    }
    if (!Number.isSafeInteger(input.lots) || input.lots < 1 || input.lots > 100) {
      throw new GameError('Exchange a whole number from 1 to 100 gold at a time.');
    }
    const payloadHash = digest(JSON.stringify({ path: '/api/game/exchange', input }));
    return transaction(db, () => {
      const time = now();
      const user = requireUser(req, time);
      const receipt = db.prepare(
        'SELECT payload_hash,notice,actor_scope FROM game_requests WHERE user_id=? AND request_id=?',
      ).get(user.id, requestId);
      if (receipt?.actor_scope === 'admin') requireAdmin(user.id);
      if (receipt) {
        if (receipt.payload_hash !== payloadHash) {
          throw new GameError('This request ID was used for a different action.', 409, 'REQUEST_CONFLICT');
        }
        return { stash: stash(user.id), notice: receipt.notice };
      }
      const cost = input.lots * XP_PER_GOLD;
      const copper = input.lots * COPPER_PER_GOLD;
      const wallet = db.prepare(
        'SELECT balance_xp,lifetime_xp,balance_copper FROM game_wallets WHERE user_id=?',
      ).get(user.id);
      if (!wallet || wallet.balance_xp < cost) {
        throw new GameError('You need ' + cost.toLocaleString('en-US') + ' XP for this exchange.', 409, 'INSUFFICIENT_XP');
      }
      if (!Number.isSafeInteger(wallet.balance_copper + copper)
        || wallet.balance_copper > MAX_BALANCE - copper) {
        throw new GameError('This exchange would exceed the supported coin balance.', 409, 'BALANCE_LIMIT');
      }
      const xpAfter = wallet.balance_xp - cost;
      const copperAfter = wallet.balance_copper + copper;
      const changed = db.prepare(
        'UPDATE game_wallets SET balance_xp=balance_xp-?,balance_copper=balance_copper+? '
        + 'WHERE user_id=? AND balance_xp>=? AND balance_copper<=?',
      ).run(cost, copper, user.id, cost, MAX_BALANCE - copper);
      if (changed.changes !== 1) throw new GameError('Your balance changed. Review it and try again.', 409, 'BALANCE_CHANGED');
      const eventKey = 'exchange:' + requestId;
      const createdAt = new Date(time).toISOString();
      const write = db.prepare(
        'INSERT INTO game_ledger(id,user_id,event_key,currency,delta,balance_after,reason,created_at) '
        + 'VALUES(?,?,?,?,?,?,?,?)',
      );
      write.run(
        randomUUID(), user.id, eventKey, 'XP', -cost, xpAfter,
        'XP exchanged for gold', createdAt,
      );
      write.run(
        randomUUID(), user.id, eventKey, 'COPPER', copper, copperAfter,
        'Gold exchanged from XP', createdAt,
      );
      const notice = 'Exchanged ' + cost.toLocaleString('en-US') + ' XP for '
        + input.lots + ' gold. Your lifetime XP is unchanged.';
      db.prepare(
        'INSERT INTO game_requests(user_id,request_id,payload_hash,notice,created_at) VALUES(?,?,?,?,?)',
      ).run(user.id, requestId, payloadHash, notice, time);
      const audiences = flushChanges();
      return { stash: stash(user.id), notice, audiences };
    });
  }

  function streamWritable(stream) {
    return !stream.blocked && !stream.res.writableNeedDrain && !(stream.res.writableLength > SSE_BUFFER_LIMIT);
  }

  function writeStream(stream, event, data) {
    const frame = 'event: ' + event + '\ndata: ' + JSON.stringify(data) + '\n\n';
    if ((stream.res.writableLength || 0) + Buffer.byteLength(frame) > SSE_BUFFER_LIMIT) return;
    if (stream.res.write(frame) === false) {
      stream.blocked = true;
    }
  }

  function removeStream(stream) {
    streams.delete(stream);
    for (const [kind,key] of Object.entries(stream.keys)) {
      const bucket = subscribers[kind].get(key);
      bucket?.delete(stream);
      if (!bucket?.size) subscribers[kind].delete(key);
    }
    stream.res.off?.('drain', stream.drain);
  }

  function closeStream(stream, reason) {
    removeStream(stream);
    if (stream.res.destroyed || stream.res.writableEnded) return;
    try {
      if (reason && streamWritable(stream)) writeStream(stream, 'session', { reason });
      stream.res.end();
    } catch { /* A disconnected response needs no further work. */ }
  }

  function streamState(stream, time) {
    const session = requireSession(stream.req, time);
    const state = authority.describe(session, time);
    if (state.visiting && state.showOwner && (!state.context.sceneId || !views.permitsVisitor(state.context.actorId,time))) throw staleControl();
    if (!matchesContext(stream.context, state.context) || stream.canControl !== state.canControl) throw staleControl();
    return { session, state };
  }

  // Only JSON.stringify produces these field values. Field names and the
  // remainder of each viewer's envelope are escaped by the same serializer.
  function encodeFields(value, encoded) {
    const remaining = { ...value };
    const parts = [];
    for (const [field,bytes] of Object.entries(encoded)) {
      delete remaining[field];
      parts.push(JSON.stringify(field)+':'+bytes);
    }
    const ordinary = JSON.stringify(remaining);
    if (ordinary.length>2) parts.push(ordinary.slice(1,-1));
    return '{'+parts.join(',')+'}';
  }

  function sharedSceneFields(view,entry) {
    if (!entry) return {};
    // Cache only the positive public allowlist, never an authored or guardian overlay.
    entry.fields ??= Object.fromEntries(Object.entries(entry.common).map(([name,value])=>[name,JSON.stringify(value)]));
    return Object.fromEntries(Object.keys(entry.fields).filter(name=>view[name]===entry.common[name])
      .map(name=>[name,entry.fields[name]]));
  }

  function encodeScene(view,cache) {
    const entry = cache.get(view.sceneId);
    const common = entry && !view.visitors.length && view.players===entry.common.players && view.effects===entry.common.effects;
    if (common && entry.bytes) return entry.bytes;
    const bytes = encodeFields(view,sharedSceneFields(view,entry));
    if (common) entry.bytes=bytes;
    return bytes;
  }

  function writeRealmFrame(stream,stamp,frame,encoded) {
    frame.seq = stream.seq + 1;
    const bytes = 'event: realm\ndata: ' + encodeFields(frame,encoded) + '\n\n';
    const size = Buffer.byteLength(bytes);
    if (size>SSE_BUFFER_LIMIT) return closeStream(stream,'REALM_TOO_LARGE');
    if ((stream.res.writableLength || 0)+size>SSE_BUFFER_LIMIT) { stream.pendingRealm=true; return; }
    stream.pendingRealm = false;
    stream.seq = frame.seq;
    if (stream.res.write(bytes)===false) stream.blocked=true;
    stream.stamp = stamp;
    if (frame.realmSeats) stream.seatRevision = frame.realmSeats.revision;
  }

  function posesForParty(shared,context,time,cache) {
    const audience=rooms.audience(context.sceneId,cache);
    if (audience.players.size) {
      const room=audience.heroes.get(context.actorId) || null;
      const key='room-poses:'+context.sceneId+':'+(room || 'street');
      if (!cache.has(key)) cache.set(key,JSON.stringify(JSON.parse(shared).filter(p=>(audience.players.get(p.id) || null)===room)));
      shared=cache.get(key);
      if (room) return shared;
    }
    const guardians = guardianRows(context.sceneId,time,cache).filter(row=>row.party_id===context.partyId);
    if (!guardians.length) return shared;
    const poses = guardians.map(row=>{
      const pose = presentedPose(row,time);
      return { id:row.public_id,x:pose?.checkpoint?.x ?? row.x,y:pose?.checkpoint?.y ?? row.y,motionX:pose?.x,motionY:pose?.y };
    });
    return shared.slice(0,-1)+(shared.length>2 ? ',' : '')+JSON.stringify(poses).slice(1);
  }

  function sendRealm(stream, cache = new Map(), forceFull = false, time = now()) {
    try {
      readSnapshot(db, () => sendRealmAt(stream,cache,forceFull,time));
    } catch (error) {
      closeStream(stream,error instanceof GameError ? error.code : 'REALM_UNAVAILABLE');
    }
  }

  function sendRealmAt(stream, cache, forceFull, time) {
    if (stream.res.destroyed || stream.res.writableEnded) return closeStream(stream);
    const { session,state } = streamState(stream,time);
    if (!streamWritable(stream)) {
      stream.pendingRealm = true;
      return;
    }
    const stamp = versionStamp(state);
    const prev = stream.stamp;
    const full = forceFull || !prev || stream.pendingRealm;
    const actor = state.actor;
    const meta = { ...stamp, subscriptionId:stream.subscriptionId, context:state.context,
      serverTime:time, leaseState:state.canControl ? 'owned' : state.held ? 'held' : 'claimable' };
    let frame;
    let encoded = {};
    if (full) {
      const view = currentResult(session,time,'',false,state,cache);
      frame = { ...view.realm,...meta, reset:true, ownerProfile:view.profile };
      encoded = sharedSceneFields(frame,cache.get(state.context.sceneId));
    } else {
      frame = { ...meta };
      if (prev.sceneRevision !== stamp.sceneRevision) {
        frame.scene = activeScene(state,actor,time,cache);
        encoded.scene = encodeScene(frame.scene,cache);
      }
      else if (prev.poseVersion !== stamp.poseVersion && state.showOwner && state.context.sceneId) {
        const key = 'poses:'+state.context.sceneId;
        if (!cache.has(key)) cache.set(key,JSON.stringify(views.motionPublication(state.context.sceneId,time).poses));
        const shared = cache.get(key);
        encoded.poses = posesForParty(shared,state.context,time,cache);
      }
      if (prev.partyVersion !== stamp.partyVersion && state.showOwner) {
        const party = loadWorld(state.context.partyId);
        frame.party = views.partyView(party,time,reservedMembers(party?.id,time),state.context.realmId);
        if (state.visiting) frame.party.supportRange=visitorSupportRange(actor,time);
      }
      if (prev.ownerVersion !== stamp.ownerVersion) {
        const scene = authorizedScene(state);
        const own = profile(session,state,time,scene);
        frame.owner = ownerRealm(state,actor,time,scene,own.authored,own.townChapter,own.character?.maxHp);
        frame.ownerProfile = { ...own, ...controlFields(state,time),
          joinUsesReservation:Boolean(state.showOwner && state.control?.requires_join && authored.membership(session.account.id)) };
      }
      const id = state.context.instanceId;
      const seats = state.showOwner && state.context.sceneId && (cache.get('seats:'+id) ||
        (frame.party ? realmSeats(id,time) : seatViews.get(id)));
      if (seats && seats.revision !== stream.seatRevision) frame.realmSeats = seats;
      if (!frame.scene && !frame.party && !frame.owner && !encoded.poses && !frame.realmSeats) return;
    }
    writeRealmFrame(stream,stamp,frame,encoded);
  }

  let worldTimer;
  let scheduledWorldTime=null;
  function scheduleWorldWake() {
    const deadlines = [camps.nextDeadline(), quarry.nextDeadline(), stewardship.nextDeadline()].filter(value => value !== null);
    const next = deadlines.length ? Math.min(...deadlines) : null;
    if (next===scheduledWorldTime) return;
    clearTimeout(worldTimer);
    scheduledWorldTime=next;
    if (next===null || closed) return;
    worldTimer=setTimeout(()=>{
      scheduledWorldTime=null;
      if (closed) return;
      try {
        const changes=transaction(db,()=>{
          const time=now();
          camps.maintenance(time);
          quarry.maintenance(time);
          stewardship.maintenance(time);
          return flushChanges();
        });
        publish(changes);
      } catch {
        // A storage error leaves the deadline in SQLite for the normal periodic sweep.
      }
    },Math.max(1,Math.min(2_147_483_647,next-now())));
    worldTimer.unref?.();
  }

  function publish(changes, checkSeats = true) {
    if (checkSeats) scheduleWorldWake();
    if (!streams.size || closed || !changes) return;
    const recipients = new Set();
    for (const [kind,ids] of Object.entries(changes)) {
      for (const id of ids) for (const stream of subscribers[kind].get(id) || []) recipients.add(stream);
    }
    if (!checkSeats && !recipients.size) return;
    const time = now();
    readSnapshot(db, () => {
      const cache = new Map();
      if (checkSeats) {
        for (const stream of streams) {
          const id = stream.context.sceneId && stream.context.instanceId;
          if (!id) continue;
          const key = 'seats:'+id;
          if (!cache.has(key)) cache.set(key,realmSeats(id,time));
          if (stream.seatRevision !== cache.get(key).revision) recipients.add(stream);
        }
      }
      for (const stream of recipients) sendRealm(stream,cache,false,time);
    });
  }

  function publishMotion(sceneId) {
    const recipients = subscribers.scene.get(sceneId);
    if (!recipients?.size) return;
    const time = now();
    const {poses,controllers} = views.motionPublication(sceneId,time);
    const bytes = JSON.stringify(poses), cache = new Map([['poses:'+sceneId,bytes]]);
    const poseVersion = poseVersions.get(sceneId);
    for (const stream of recipients) {
      const c = stream.context, row = controllers.get(c.accountId), prev = stream.stamp;
      // The one positive path uses today's actual selected avatar and its live
      // controller session. Every other entitlement or revision requires the
      // ordinary complete (and possibly private) per-viewer authorization path.
      if (!row || !prev || !stream.canControl || c.mode!=='ordinary' || row.session_hash!==stream.sessionHash ||
          row.id!==c.actorId || row.id!==c.activeCharacterId || row.controlRevision!==c.controlRevision ||
          row.region_id!==c.regionId || row.realm_id!==c.realmId || row.instance_id!==c.instanceId || row.party_id!==c.partyId ||
          row.generation!==c.transitionGeneration || c.scopeId!=='region:'+row.region_id ||
          row.sceneRevision!==prev.sceneRevision || row.partyVersion!==prev.partyVersion || row.ownerVersion!==prev.ownerVersion ||
          stream.pendingRealm || !streamWritable(stream) || stream.res.destroyed || stream.res.writableEnded) {
        sendRealm(stream,cache);
        continue;
      }
      if (poseVersion===prev.poseVersion) continue;
      const stamp = {...prev,poseVersion};
      try {
        writeRealmFrame(stream,stamp,{...stamp,context:c,subscriptionId:stream.subscriptionId,
          serverTime:time,leaseState:'owned'},{poses:posesForParty(bytes,c,time,cache)});
      } catch { closeStream(stream,'REALM_UNAVAILABLE'); }
    }
  }

  function queueMotionPublish(sceneId) {
    poseVersions.set(sceneId,(poseVersions.get(sceneId) || 0)+1);
    if (!streams.size || closed) return;
    motionParties.add(sceneId);
    if (motionPublishTimer) return;
    motionPublishTimer = setTimeout(() => {
      motionPublishTimer = undefined;
      for (const id of motionParties) {
        try { publishMotion(id); }
        catch {
          // A failed shared query cannot confer visibility. Each live viewer
          // must establish a fresh complete snapshot through normal authority.
          const cache = new Map();
          for (const stream of subscribers.scene.get(id) || []) sendRealm(stream, cache, true);
        }
      }
      motionParties.clear();
    },MOTION_PUBLISH_MS);
    motionPublishTimer.unref?.();
  }

  const timer = setInterval(() => {
    if (closed) return;
    try {
      const time = now();
      for (const [actorId, state] of motionStates) {
        if (time - state.at < LEASE_MS * 2) continue;
        const row = state.visitor ? adminCharacter(state.userId) : characterById(db, state.userId, actorId);
        if (!row || row.id !== actorId || !motionState(row, time)) motionStates.delete(actorId);
      }
      if (!streams.size) {
        transaction(db,()=>{camps.maintenance(time); quarry.maintenance(time); stewardship.maintenance(time); flushChanges();});
        return;
      }
      const audiences = transaction(db, () => {
        expireSeats(time);
        const advanced = new Set();
        for (const stream of streams) {
          if (!stream.context.sceneId || advanced.has(stream.context.sceneId) || stream.res.destroyed || stream.res.writableEnded) continue;
          try {
            const { state } = streamState(stream, time);
            if (state.showOwner) {
              advanceAdmittedRoad(state, time);
              advanced.add(stream.context.sceneId);
            }
          } catch (error) {
            // The normal stream lifecycle below retires a stale viewer after this transaction.
            if (!(error instanceof GameError)) throw error;
          }
        }
        return flushChanges();
      });
      publish(audiences);
      for (const stream of streams) {
        try {
          if (stream.res.destroyed || stream.res.writableEnded) {
            closeStream(stream);
            continue;
          }
          streamState(stream, time);
          if (!streamWritable(stream)) continue;
          if (stream.pendingRealm) sendRealm(stream);
          else writeStream(stream, 'ping', { serverTime: time, context: stream.context, bootId,subscriptionId:stream.subscriptionId,seq:stream.seq });
        } catch (error) { closeStream(stream, error instanceof GameError ? error.code : 'REALM_UNAVAILABLE'); }
      }
    } catch {
      for (const stream of streams) closeStream(stream, 'REALM_UNAVAILABLE');
    }
  }, streamInterval);
  timer.unref?.();
  scheduleWorldWake();

  async function route(req, res, path) {
    if (!path.startsWith('/api/game/')) return false;
    if (closed) { reply(res, 503, { error: 'The realm is restarting.' }); return true; }
    try {
      const time = now();
      const session = requireSession(req,time), user = session.account;
      if (path!=='/api/game/motion') motionGroup.flush();
      if (req.method === 'POST' && !sameOriginJson(req, options.origin)) throw new GameError('Forbidden', 403, 'ORIGIN_REJECTED');
      const retryMs = requestBudget(req, user.id, path, time);
      if (retryMs) {
        reply(res, 429, { error: 'Give the realm a moment before trying again.', code: 'GAME_RATE_LIMIT', retryAfterMs: retryMs }, { 'Retry-After': String(Math.max(1, Math.ceil(retryMs / 1000))) });
        return true;
      }
      if (req.method === 'GET' && path === '/api/game/events') {
        if (req.headers.origin && req.headers.origin !== (options.origin || process.env.ELDRITCH_ORIGIN)) {
          throw new GameError('Forbidden', 403, 'ORIGIN_REJECTED');
        }
        const ownStreams = [...streams].filter(stream => stream.userId === user.id);
        if (ownStreams.length >= 3) throw new GameError('Close another game tab before opening a live connection.', 429, 'TOO_MANY_CONNECTIONS');
        const supplied = new URL(req.url || path, 'http://localhost').searchParams.get('context');
        const { state, audiences,sessionHash } = transaction(db, () => {
          const session = requireSession(req, time);
          expireSeats(time);
          const state = authority.describe(session, time);
          let source;
          try { source=JSON.parse(supplied); } catch { throw staleControl(); }
          authority.assertSource(state,source);
          advanceAdmittedRoad(state, time);
          return { state, audiences:flushChanges(),sessionHash:session.sessionHash };
        });
        publish(audiences);
        res.writeHead(200, {
          'Content-Type': 'text/event-stream; charset=utf-8',
          'Cache-Control': 'no-store',
          Connection: 'keep-alive',
          'X-Accel-Buffering': 'no',
          'X-Content-Type-Options': 'nosniff',
        });
        const stream = { req, res, sessionHash, userId: user.id, context: state.context, canControl: state.canControl, blocked: false, pendingRealm: false };
        stream.drain = () => {
          stream.blocked = false;
          if (stream.pendingRealm) sendRealm(stream);
          else {
            try { streamState(stream, now()); }
            catch (error) { closeStream(stream, error instanceof GameError ? error.code : 'REALM_UNAVAILABLE'); }
          }
        };
        stream.keys = { owner:user.id,party:state.showOwner ? state.context.partyId : null,scene:state.showOwner ? state.context.sceneId : null };
        stream.seq = 0;
        stream.subscriptionId = randomUUID();
        for (const [kind,key] of Object.entries(stream.keys)) {
          if (!key) continue;
          if (!subscribers[kind].has(key)) subscribers[kind].set(key,new Set());
          subscribers[kind].get(key).add(stream);
        }
        streams.add(stream);
        res.on?.('close', () => removeStream(stream));
        res.on?.('drain', stream.drain);
        sendRealm(stream);
        return true;
      }
      if (req.method === 'GET' && path === '/api/game/friend-invites') {
        reply(res,200,readSnapshot(db,()=>friendInvitations.list(authority.describe(session,time),time)));
        return true;
      }
      if (req.method === 'GET' && path === '/api/game/invitation') {
        reply(res, 200, previewInvitation(req));
        return true;
      }
      if (req.method === 'GET' && ['/api/game/world', '/api/game/characters'].includes(path)) {
        const current = snapshot(req, path === '/api/game/characters');
        publish(current.audiences);
        reply(res, 200, current.result);
        return true;
      }
      if (req.method === 'GET' && path === '/api/game/stash') {
        reply(res, 200, { stash: stash(user.id) });
        return true;
      }
      const motionRequest = motionEnabled && path === '/api/game/motion';
      const posts = ['/api/game/join', '/api/game/action', '/api/game/heartbeat', '/api/game/leave', '/api/game/exchange', '/api/game/admin/join', '/api/game/admin/leave', '/api/game/appearance', '/api/game/characters', '/api/game/characters/activate', '/api/game/characters/onboarding'];
      const friendRequest = path === '/api/game/friend-invites';
      if (!motionRequest && !friendRequest && !posts.includes(path)) throw new GameError('Not found', 404, 'NOT_FOUND');
      if (req.method !== 'POST') throw new GameError('Method not allowed', 405, 'METHOD_NOT_ALLOWED');
      if (!sameOriginJson(req, options.origin)) throw new GameError('Forbidden', 403, 'ORIGIN_REJECTED');
      let input;
      try { input = await readJson(req, 4096); }
      catch (error) { throw new GameError('Invalid JSON object or request body.', error.status || 400, 'INVALID_REQUEST'); }
      if (friendRequest) {
        const view = transaction(db,()=>{
          const time = now();
          const state = authority.describe(requireSession(req,time),time);
          friendInvitations.respond(state,input,time);
          return friendInvitations.list(state,time);
        });
        reply(res,200,view);
      } else if (motionRequest) {
        reply(res, 200, await motionGroup.submit(req,input,confirmedMotionControl(input,session,now())?.place.instanceId));
      } else if (path === '/api/game/exchange') {
        const { audiences,...result }=exchange(req,input);
        publish(audiences);
        reply(res,200,result);
      } else {
        let current;
        const admission = ['/api/game/join', '/api/game/admin/join', '/api/game/characters/activate'].includes(path);
        for (let attempt = 0; ; attempt++) {
          try {
            current = mutate(req, path, input);
            break;
          } catch (error) {
            const sqliteCode = error.errcode & 255;
            const busy = sqliteCode === 5 || sqliteCode === 6;
            const racedSeat = error.errcode === 2067 && /game_world_seats|game_world_instances/.test(error.message);
            if (!admission || attempt >= 2 || !(busy || racedSeat)) throw error;
            await new Promise(resolve => setTimeout(resolve, 10 * (attempt + 1)));
          }
        }
        publish(current.audiences);
        reply(res, 200, current.result);
      }
    } catch (error) {
      if (error instanceof GameError || error instanceof AdventureLimitError || error instanceof SkillsError || error instanceof AuthoredError || error instanceof ExpeditionError || error.status === 413) {
        reply(res, error.status, { error: error.message, code: error.code || 'INVALID_REQUEST', ...(error.choices ? {choices:error.choices} : {}) });
      } else if (error instanceof SyntaxError) {
        reply(res, 400, { error: 'Invalid JSON request.', code: 'INVALID_REQUEST' });
      } else {
        reply(res, 503, { error: 'The realm could not confirm that action. Reconnect before retrying; confirmed XP remains saved.', code: 'REALM_UNAVAILABLE' });
      }
    }
    return true;
  }

  return {
    route,
    publications: { collect:flushChanges, publish },
    writePresence(fn) {
      const committed=transaction(db,()=>{
        const result=camps.change(null,now(),fn);
        return {result,audiences:flushChanges()};
      });
      publish(committed.audiences);
      return committed.result;
    },
    safeRefugeAt:camps.safeRefugeAt,
    close() {
      closed = true;
      motionGroup.close();
      clearInterval(timer);
      clearTimeout(worldTimer);
      clearTimeout(motionPublishTimer);
      motionStates.clear();
      motionParties.clear();
      for (const stream of streams) closeStream(stream, 'REALM_RESTARTING');
    },
  };
}
