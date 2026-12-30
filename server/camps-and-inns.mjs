import { randomUUID } from 'node:crypto';
import { transaction } from './database.mjs';
import { CAMP_RULES as rules, CAMP_RECIPES, CAMP_MATERIALS, structureCells } from '../shared/camp-catalog.mjs';
import { MAX_MATERIAL_QUANTITY, GATHER_COOLDOWN_MS } from '../shared/skill-catalog.mjs';

const contextFields = ['userId', 'heroId', 'partyId', 'realmId', 'sceneId', 'sceneGeneration', 'controlRevision'];
const contextOf = actor => Object.fromEntries(contextFields.map(key => [key, actor[key]]));
const matches = (a, b) => !!a && !!b && contextFields.every(key => a[key] === b[key]);
const timestamp = n => Number.isSafeInteger(n) && n >= 0;
const identifier = s => typeof s === 'string' && s.length > 0 && s.length <= 256;
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const parcel = CAMP_MATERIALS.find(material => material.id === 'cooked-trout-parcel');
export class CampRuleError extends Error {}
function requireThat(value, message) {
  if (!value) throw new CampRuleError(message);
}
const fields = {
  fire: ['x','y'], tent: ['sourceId','x','y'], join: ['sourceId'], leave: ['sourceId'],
  'pack-fire': ['sourceId'], 'pack-tent': ['sourceId'], cook: ['sourceId'],
  rest: ['sourceId'], drink: ['sourceId'], water: [], 'use-parcel': [],
};
function normalize(input) {
  requireThat(input && typeof input.action === 'string' && Object.hasOwn(fields,input.action), 'Unknown camp action');
  const required = fields[input.action];
  requireThat(Object.keys(input).every(k => k === 'action' || required.includes(k)), 'Unexpected camp input');
  for (const k of required) {
    requireThat(k === 'sourceId' ? identifier(input[k]) : Number.isSafeInteger(input[k]), 'Invalid camp input');
  }
  return {action: input.action, ...Object.fromEntries(required.map(k => [k,input[k]]))};
}

export function createCampInnService(db, policy) {
  for (const key of ['now','currentActor','presence','siteAllowed','reachable','refugeAt','threatAt','maxHp']) {
    requireThat(typeof policy?.[key] === 'function', 'Missing camp policy: ' + key);
  }
  requireThat(db.prepare('PRAGMA foreign_keys').get().foreign_keys === 1, 'Enable foreign keys for camps');
  const projectSite = policy.projectSite ?? (site=>site);
  // A party camp can be on another road. Pull its own region in the same indexed read.
  const campFields = 'c.*, (SELECT region_id FROM game_scenes WHERE id=c.scene_id) AS region_id';
  const one = (sql,...params) => db.prepare(sql).get(...params);
  const all = (sql,...params) => db.prepare(sql).all(...params);
  const run = (sql,...params) => db.prepare(sql).run(...params);
  function atomic(fn) {
    if (!db.isTransaction) return transaction(db, fn);
    db.exec('SAVEPOINT camp_action');
    try {
      const result = fn();
      db.exec('RELEASE camp_action');
      return result;
    } catch (e) {
      db.exec('ROLLBACK TO camp_action');
      db.exec('RELEASE camp_action');
      throw e;
    }
  }
  function clock() {
    const time = policy.now();
    requireThat(timestamp(time), 'Invalid camp clock');
    return time;
  }
  function controlledCharacter(a, time) {
    if (!a || !contextFields.slice(0,5).every(k => identifier(a[k])) || !timestamp(a.controlRevision)
        || !timestamp(a.sceneGeneration) || !timestamp(a.motionRevision) || a.role !== 'ordinary'
        || a.connected !== true || !timestamp(a.leaseUntil) || a.leaseUntil <= time
        || !Number.isFinite(a.x) || !Number.isFinite(a.y)) return null;
    return one(`SELECT c.hp FROM game_selected_characters c JOIN account_users u ON u.id=c.user_id
      JOIN game_scenes s ON s.id=? AND s.realm_id=?
      WHERE c.id=? AND c.user_id=? AND c.party_id=?
        AND u.disabled_at IS NULL AND u.email_verified_at IS NOT NULL`,a.sceneId,a.realmId,a.heroId,a.userId,a.partyId);
  }
  function authorize(principal, expected, time, allowDowned=false) {
    const a = policy.currentActor(principal,time);
    const hero = controlledCharacter(a,time);
    requireThat(hero && matches(a,expected) && (hero.hp>0 || allowDowned),
      'Current ordinary controller and scene required');
    return {...a,living:hero.hp>0};
  }
  function reachable(a, p, range) {
    return distance(a,p) <= range && policy.reachable(a,p) === true;
  }
  function partyCamp(a) {
    return projectSite(one(`SELECT ${campFields} FROM game_camps c WHERE realm_id=? AND party_id=?`,a.realmId,a.partyId));
  }
  function nearCamp(a,c) {
    return !a.townBuildingId && !!c && a.sceneId === c.scene_id && a.realmId === c.realm_id && a.partyId === c.party_id
      && reachable(a,c,rules.campRange);
  }
  function refuge(a,time) {
    const p = policy.refugeAt(a,time);
    if (p === null) return null;
    requireThat(p && identifier(p.id) && identifier(p.name) && p.sceneId === a.sceneId
      && reachable(a,p,rules.placementRange), 'Invalid refuge evidence');
    return {id:p.id,name:p.name,x:p.x,y:p.y};
  }
  function safety(a,time) {
    const t = policy.threatAt(a,time);
    requireThat(typeof t?.danger === 'boolean' &&
      ['lastCombatAt','lastDangerAt'].every(k => t[k] === null || (timestamp(t[k]) && t[k] <= time)),
      'Missing threat history');
    return { quiet: !t.danger && (t.lastCombatAt === null || time - t.lastCombatAt >= rules.quietMs),
      lastInterruption:Math.max(t.lastCombatAt ?? -1,t.lastDangerAt ?? -1) };
  }
  function maximum(a) {
    const value = policy.maxHp(a);
    requireThat(Number.isSafeInteger(value) && value > 0 && value <= 1_000_000, 'Invalid maximum HP');
    return value;
  }
  // Presence is a historical continuity query for this original admission, not a current-avatar lookup.
  function inspectPresence(row, target, time) {
    const ctx = JSON.parse(row.context_json);
    const since = row.joined_at ?? row.started_at;
    const p = policy.presence({...ctx,since,leaseUntil:row.lease_until,target},time);
    if (p?.state === 'expired') {
      const at = p.at ?? row.lease_until;
      requireThat(timestamp(at) && at >= row.lease_until && at <= time, 'Missing expired lease evidence');
      return {exit:at};
    }
    if (p?.state === 'departed') {
      requireThat(timestamp(p.at) && p.at >= since && p.at <= time, 'Missing actual departure time');
      return {exit:p.at};
    }
    requireThat(p?.state === 'present' && timestamp(p.continuousSince) && p.continuousSince <= since
      && matches(p.actor,ctx) && controlledCharacter(p.actor,time)?.hp>0,
      'Missing continuous presence evidence');
    return {actor:p.actor};
  }
  function exitCamp(campId, heroId, at) {
    run('DELETE FROM game_camp_occupants WHERE character_id=? AND camp_id=?',heroId,campId);
    run(`UPDATE game_camps SET last_exit=max(coalesce(last_exit,?),?),
      vacant_since=CASE WHEN NOT EXISTS(SELECT 1 FROM game_camp_occupants WHERE camp_id=?)
        THEN max(coalesce(last_exit,?),?) END WHERE id=?`,at,at,campId,at,at,campId);
  }
  function reconcile(site,time) {
    const c=projectSite(site);
    for (const row of all('SELECT * FROM game_camp_occupants WHERE camp_id=?',c.id)) {
      const {exit,actor} = inspectPresence(row,{kind:'camp',id:c.id,x:c.x,y:c.y},time);
      if (exit !== undefined) exitCamp(c.id,row.character_id,exit);
      else {
        requireThat(nearCamp(actor,c), 'Camp boundary exit requires departure evidence');
        if (row.x!==actor.x || row.y!==actor.y || row.lease_until!==actor.leaseUntil)
          run('UPDATE game_camp_occupants SET x=?,y=?,lease_until=? WHERE character_id=?',
            actor.x,actor.y,actor.leaseUntil,actor.heroId);
      }
    }
    run('DELETE FROM game_camps WHERE id=? AND vacant_since<=?',c.id,time-rules.vacancyMs);
  }
  // Cover expired party slots, public neighboring props, and a travelling owner's previous tent/camp.
  function reconcileFor(a,time) {
    const range = rules.visibilityRange;
    const camps = all(`SELECT ${campFields} FROM game_camps c WHERE (realm_id=? AND party_id=?)
      OR id IN (SELECT camp_id FROM game_camp_structures WHERE realm_id=? AND scene_id=?
        AND x BETWEEN ? AND ? AND y BETWEEN ? AND ?)
      OR id IN (SELECT camp_id FROM game_camp_structures WHERE owner_id=? AND kind='tent')
      OR id IN (SELECT camp_id FROM game_camp_occupants WHERE character_id=?)`,
      a.realmId,a.partyId,a.realmId,a.sceneId,a.x-range,a.x+range,a.y-range,a.y+range,a.heroId,a.heroId);
    for (const c of camps) reconcile(c,time);
  }
  function admit(a,c,time) {
    const existing = one('SELECT camp_id FROM game_camp_occupants WHERE character_id=?',a.heroId);
    if (existing?.camp_id === c.id) return;
    requireThat(!existing && nearCamp(a,c), 'Join your nearby party camp');
    run(`INSERT INTO game_camp_occupants(character_id,camp_id,context_json,joined_at,lease_until,x,y)
      VALUES(?,?,?,?,?,?,?)`,a.heroId,c.id,JSON.stringify(contextOf(a)),time,a.leaseUntil,a.x,a.y);
    run('UPDATE game_camps SET vacant_since=NULL WHERE id=?',c.id);
  }
  function spend(a,recipe) {
    for (const [id,n] of Object.entries(recipe)) {
      requireThat(run(`UPDATE game_materials SET quantity=quantity-?
        WHERE character_id=? AND material_id=? AND quantity>=?`,n,a.heroId,id,n).changes === 1,
        'Insufficient materials');
    }
  }
  function place(a,input,time) {
    const {action:kind,x,y} = input;
    const cells = structureCells(kind,x,y);
    const neighbors = all(`SELECT x,y FROM game_camp_cells WHERE realm_id=? AND scene_id=?
      AND x BETWEEN ? AND ? AND y BETWEEN ? AND ?`,a.realmId,a.sceneId,x-4,x+4,y-4,y+4);
    requireThat(cells.every(p => Number.isSafeInteger(p.x) && reachable(a,p,rules.placementRange)) &&
      policy.siteAllowed(a,kind,cells,time,neighbors) === true, 'Unsuitable site');
    for (const p of cells) {
      requireThat(!one('SELECT 1 FROM game_camp_cells WHERE realm_id=? AND scene_id=? AND x=? AND y=?',
        a.realmId,a.sceneId,p.x,p.y), 'Unsuitable site');
    }
    let c = partyCamp(a);
    if (kind === 'fire') {
      requireThat(!c, 'Party already has a camp');
      run('INSERT INTO game_camps(id,realm_id,party_id,scene_id,x,y) VALUES(?,?,?,?,?,?)',
        randomUUID(),a.realmId,a.partyId,a.sceneId,x,y);
      c = partyCamp(a);
    } else {
      requireThat(c?.id === input.sourceId && nearCamp(a,c) && cells.every(p => distance(c,p)<=rules.campRange),
        'Place a tent near your party fire');
      requireThat(!one("SELECT 1 FROM game_camp_structures WHERE owner_id=? AND kind='tent'",a.heroId),
        'Pack your existing tent first');
    }
    spend(a,CAMP_RECIPES[kind]);
    const id = kind === 'fire' ? c.id : randomUUID();
    run('INSERT INTO game_camp_structures VALUES(?,?,?,?,?,?,?,?)',id,c.id,a.sceneId,a.realmId,kind,a.heroId,x,y);
    for (const p of cells) run('INSERT INTO game_camp_cells VALUES(?,?,?,?,?)',id,a.sceneId,a.realmId,p.x,p.y);
    admit(a,c,time);
  }
  function hearth(a,source,time) {
    const c = partyCamp(a);
    if (c && c.id === source && nearCamp(a,c)) return {camp:c};
    const r = refuge(a,time);
    requireThat(r && r.id === source, 'Use a reachable party fire or refuge');
    return {refuge:r};
  }
  function stopRest(id) {
    run('DELETE FROM game_camp_rests WHERE character_id=?',id);
  }
  function settleRest(row,through,complete=true) {
    if (!row) return;
    // Ask for continuous authority only through the deadline, using the pre-event SQL state.
    const time = Math.min(through,row.due_at);
    const target = row.camp_id ? {kind:'camp',id:row.camp_id} : {kind:'refuge',id:row.refuge_id};
    const {actor:a} = inspectPresence(row,target,time);
    if (!a || row.motion_revision !== a.motionRevision) return stopRest(row.character_id);
    const guard = safety(a,time);
    if (!guard.quiet || guard.lastInterruption >= row.started_at) return stopRest(a.heroId);
    const camp = row.camp_id && partyCamp(a);
    const locationValid = row.camp_id ? camp?.id === row.camp_id && nearCamp(a,camp)
      : refuge(a,time)?.id === row.refuge_id;
    if (!locationValid) return stopRest(a.heroId);
    if (time < row.due_at || !complete) {
      if (a.leaseUntil!==row.lease_until) run('UPDATE game_camp_rests SET lease_until=? WHERE character_id=?',a.leaseUntil,a.heroId);
      return;
    }
    const max = maximum(a);
    const amount = row.camp_id ? Math.max(1,Math.floor(max/4)) : max;
    const before=one('SELECT hp FROM game_characters WHERE id=?',a.heroId).hp;
    const after=Math.min(max,before+amount);
    if (before<after) {
      run('UPDATE game_characters SET hp=? WHERE id=?',after,a.heroId);
      policy.healed?.(a,before,after,max,row);
    }
    stopRest(a.heroId);
  }
  const restOf = a => one('SELECT * FROM game_camp_rests WHERE character_id=?',a.heroId);
  function startRest(a,input,time) {
    const place = hearth(a,input.sourceId,time);
    requireThat(!restOf(a) && safety(a,time).quiet, 'Rest requires fifteen quiet seconds and no active rest');
    if (place.camp) admit(a,place.camp,time);
    run(`INSERT INTO game_camp_rests(character_id,camp_id,refuge_id,context_json,motion_revision,started_at,due_at,lease_until,hazard_at)
      VALUES(?,?,?,?,?,?,?,?,?)`,a.heroId,place.camp?.id??null,place.refuge?.id??null,
      JSON.stringify(contextOf(a)),a.motionRevision,time,time+rules.restMs,a.leaseUntil,policy.nextThreatAt?.(a,time)??null);
  }
  function pack(a,input) {
    const structure = projectSite(one('SELECT * FROM game_camp_structures WHERE id=? AND scene_id=?',input.sourceId,a.sceneId),a.region_id);
    requireThat(structure && structure.realm_id === a.realmId && structure.scene_id === a.sceneId
      && structure.kind === input.action.slice(5) && reachable(a,structure,rules.placementRange),
      'Approach your party structure to pack it');
    const people = all('SELECT x,y FROM game_camp_occupants WHERE camp_id=?',structure.camp_id);
    if (structure.kind === 'fire') {
      requireThat(partyCamp(a)?.id === structure.camp_id,'Only the camp party can pack its fire');
      requireThat(!people.length,'Camp is occupied');
      run('DELETE FROM game_camps WHERE id=?',structure.camp_id);
    } else {
      const cells = structureCells('tent',structure.x,structure.y);
      requireThat(structure.owner_id === a.heroId, 'Only the tent owner can pack it');
      requireThat(!people.some(p => cells.some(cell => Math.abs(p.x-cell.x)<=0.5 && Math.abs(p.y-cell.y)<=0.5)),
        'Tent is occupied');
      run('DELETE FROM game_camp_structures WHERE id=?',structure.id);
    }
  }
  function apply(a,input,time) {
    switch (input.action) {
      case 'fire': case 'tent': return place(a,input,time);
      case 'pack-fire': case 'pack-tent': return pack(a,input);
      case 'join': case 'leave': {
        const c = partyCamp(a);
        requireThat(c?.id === input.sourceId && nearCamp(a,c), 'Approach your party camp');
        if (input.action === 'join') return admit(a,c,time);
        requireThat(one('SELECT 1 FROM game_camp_occupants WHERE character_id=? AND camp_id=?',a.heroId,c.id),
          'Already outside camp');
        run('DELETE FROM game_camp_rests WHERE character_id=? AND camp_id=?',a.heroId,c.id);
        return exitCamp(c.id,a.heroId,time);
      }
      case 'cook': {
        const place = hearth(a,input.sourceId,time);
        if (place.camp) admit(a,place.camp,time);
        spend(a,CAMP_RECIPES.cook);
        requireThat(run(`INSERT INTO game_materials VALUES(?,?,1) ON CONFLICT(character_id,material_id)
          DO UPDATE SET quantity=quantity+1 WHERE quantity<?`,a.heroId,parcel.id,MAX_MATERIAL_QUANTITY).changes === 1,
          'Meal inventory is full');
        return;
      }
      case 'use-parcel': {
        const max = maximum(a);
        const state = one('SELECT last_gather_at FROM game_gathering_state WHERE character_id=?',a.heroId);
        requireThat(!state || time >= state.last_gather_at+GATHER_COOLDOWN_MS, 'Supply cooldown');
        requireThat(run('UPDATE game_characters SET hp=min(?,hp+?) WHERE id=? AND hp>0 AND hp<?',
          max,parcel.healHp,a.heroId,max).changes === 1, 'No missing health');
        spend(a,{[parcel.id]:1});
        run(`INSERT INTO game_gathering_state VALUES(?,?) ON CONFLICT(character_id)
          DO UPDATE SET last_gather_at=excluded.last_gather_at`,a.heroId,time);
        return;
      }
      case 'rest': return startRest(a,input,time);
      case 'drink': {
        const r = refuge(a,time);
        requireThat(r && r.id === input.sourceId, 'Use a reachable refuge');
        const prior = one('SELECT * FROM game_inn_drinks WHERE character_id=? AND expires_at>?',a.heroId,time);
        const first = prior?.first_at ?? time;
        const until = Math.min(first+rules.drinkLimitMs,(prior?.expires_at ?? time)+rules.drinkMs);
        run(`INSERT INTO game_inn_drinks VALUES(?,?,?) ON CONFLICT(character_id)
          DO UPDATE SET first_at=excluded.first_at,expires_at=excluded.expires_at`,a.heroId,first,until);
        return;
      }
      case 'water':
        run('DELETE FROM game_inn_drinks WHERE character_id=?',a.heroId);
        return;
    }
  }
  function project(a,time,includeNearby=true) {
    const drink = one('SELECT expires_at FROM game_inn_drinks WHERE character_id=? AND expires_at>?',a.heroId,time);
    const status = {drinkUntil:drink?.expires_at??null,canSoberUp:!!drink};
    if (!a.living) return {nearby:[],partyCamp:null,refuge:null,affordable:{},restDueAt:null,
      canRest:false,canDrink:false,canExtract:false,canRespec:false,canCook:false,canJoin:false,canLeave:false,canPlaceFire:false,canPlaceTent:false,packable:[],...status};
    const c = partyCamp(a);
    const nearby = !includeNearby || a.townBuildingId ? [] : all(`SELECT scene_id,id,kind,x,y FROM game_camp_structures WHERE realm_id=? AND scene_id=?
      AND x BETWEEN ? AND ? AND y BETWEEN ? AND ? ORDER BY id`,a.realmId,a.sceneId,
      a.x-rules.visibilityRange,a.x+rules.visibilityRange,a.y-rules.visibilityRange,a.y+rules.visibilityRange)
      .map(site=>projectSite(site,a.region_id)).filter(s => distance(a,s)<=rules.visibilityRange)
      .map(({id,kind,x,y}) => ({id,kind,x,y,name:kind === 'fire'?'Campfire':'Tent',blocking:false}));
    const inventory = new Map(all('SELECT material_id,quantity FROM game_materials WHERE character_id=?',a.heroId)
      .map(m=>[m.material_id,m.quantity]));
    const affordable = Object.fromEntries(Object.entries(CAMP_RECIPES).map(([key,recipe]) =>
      [key,Object.entries(recipe).every(([id,n])=>(inventory.get(id)??0)>=n)]));
    const rest = restOf(a);
    const inn = refuge(a,time);
    const local=nearCamp(a,c);
    const eligible=!!(local || inn) && safety(a,time).quiet;
    const inCamp=!!one('SELECT 1 FROM game_camp_occupants WHERE character_id=?',a.heroId);
    const packable=a.townBuildingId ? [] : all(`SELECT s.* FROM game_camp_structures s WHERE s.scene_id=? AND
      ((s.kind='tent' AND s.owner_id=?) OR (s.kind='fire' AND s.camp_id=?))`,a.sceneId,a.heroId,c?.id??null)
      .map(site=>projectSite(site,a.region_id)).filter(s=>reachable(a,s,rules.placementRange) && !all('SELECT x,y FROM game_camp_occupants WHERE camp_id=?',s.camp_id)
        .some(p=>s.kind==='fire' || structureCells('tent',s.x,s.y).some(cell=>Math.abs(cell.x-p.x)<=0.5 && Math.abs(cell.y-p.y)<=0.5)))
      .map(s=>s.id);
    return { nearby, partyCamp:c ? { id:c.id,name:'Party camp',sceneId:c.scene_id,x:c.x,y:c.y,vacantSince:c.vacant_since } : null,
      refuge:inn, affordable, restDueAt:rest?.due_at??null, ...status,
      canRest:eligible && !rest, canDrink:!!inn,canExtract:!!inn && eligible,canRespec:!!inn && eligible,
      canJoin:local && !inCamp,canLeave:local && inCamp,canCook:!!(local || inn) && affordable.cook &&
        (inventory.get(parcel.id)??0)<MAX_MATERIAL_QUANTITY,
      canPlaceFire:!a.townBuildingId && a.sceneKind==='outdoor' && !c && affordable.fire,
      canPlaceTent:!a.townBuildingId && a.sceneKind==='outdoor' && local && affordable.tent &&
        !one("SELECT 1 FROM game_camp_structures WHERE owner_id=? AND kind='tent'",a.heroId),packable };
  }
  function campActions(principal,expected) {
    return atomic(() => {
      const time = clock(), a = authorize(principal,expected,time,true);
      if (a.living) {
        reconcileFor(a,time);
        settleRest(restOf(a),time,restOf(a)?.due_at<time);
      } else stopRest(a.heroId);
      return project(a,time);
    });
  }
  function applyCampAction(principal,expected,requestId,input) {
    return atomic(() => {
      const time = clock(), a = authorize(principal,expected,time,input?.action==='water');
      requireThat(identifier(requestId),'Invalid camp request ID');
      const op = normalize(input), payload = JSON.stringify(op), ctx = JSON.stringify(contextOf(a));
      const receipt = one('SELECT * FROM game_camp_receipts WHERE user_id=? AND request_id=?',a.userId,requestId);
      if (receipt) requireThat(receipt.context_json === ctx && receipt.input_json === payload,'Camp request conflict');
      if (a.living) {
        reconcileFor(a,time);
        const rest = restOf(a);
        // A new leave interrupts at the deadline. An earlier deadline has already been earned.
        if (!receipt && op.action==='leave' && rest?.camp_id===op.sourceId && time<=rest.due_at) stopRest(a.heroId);
        else settleRest(rest,time,rest?.due_at<time);
      } else stopRest(a.heroId);
      if (!receipt) {
        apply(a,op,time);
        run('INSERT INTO game_camp_receipts VALUES(?,?,?,?,?,?)',a.userId,requestId,a.heroId,ctx,payload,time);
      }
      return project(a,time);
    });
  }
  function safeRefugeAt(principal,expected) {
    return atomic(() => {
      const time = clock(), a = authorize(principal,expected,time);
      settleRest(restOf(a),time,restOf(a)?.due_at<time);
      const r = refuge(a,time);
      if (!r) return null;
      const quiet = safety(a,time).quiet;
      return {...r,canRest:quiet && !restOf(a),canRespec:quiet,canExtract:quiet,canDrink:true};
    });
  }
  // Schedule paged scans after all same-timestamp hazard and presence events. Each page commits separately.
  function reconcileCampOccupancy({after='',limit=64}={}) {
    requireThat(typeof after==='string' && Number.isInteger(limit) && limit>=1 && limit<=256,'Invalid sweep page');
    return atomic(() => {
      const time=clock(), rows=all(`SELECT ${campFields} FROM game_camps c WHERE id>? ORDER BY id LIMIT ?`,after,limit);
      for (const c of rows) reconcile(c,time);
      return rows.length === limit ? rows.at(-1).id : null;
    });
  }
  function reconcileRests({after='',limit=64}={}) {
    requireThat(typeof after==='string' && Number.isInteger(limit) && limit>=1 && limit<=256,'Invalid rest page');
    return atomic(() => {
      const time=clock(), rows=all('SELECT * FROM game_camp_rests WHERE character_id>? ORDER BY character_id LIMIT ?',after,limit);
      for (const row of rows) settleRest(row,time,row.due_at<time);
      return rows.length === limit ? rows.at(-1).character_id : null;
    });
  }
  // Wrap a synchronous authoritative world mutation, before it changes HP, motion, safety or admission.
  // The gateway drains events in event-time order for every affected hero before serving reads/ticks.
  function reconcileCharacterPresence(affected,eventAt,applyChanges) {
    const ids = [...new Set(Array.isArray(affected) ? affected : [affected])];
    requireThat(ids.length && ids.every(identifier) && typeof applyChanges==='function','Invalid camp world event');
    return atomic(() => {
      requireThat(timestamp(eventAt) && eventAt<=clock(),'Invalid world event time');
      const pending = id => one('SELECT * FROM game_camp_rests WHERE character_id=?',id);
      for (const id of ids) {
        const rest = pending(id);
        if (rest) settleRest(rest,eventAt,rest.due_at<eventAt);
      }
      const result = applyChanges(eventAt);
      requireThat(typeof result?.then!=='function','Camp world events must be synchronous');
      for (const id of ids) {
        const camp = one(`SELECT ${campFields} FROM game_camps c JOIN game_camp_occupants o ON o.camp_id=c.id
          WHERE o.character_id=?`,id);
        if (camp) reconcile(camp,eventAt);
        // Cancel interruptions immediately. Hold a positive tie for remaining events at the same time.
        settleRest(pending(id),eventAt,false);
      }
      return result;
    });
  }
  // The authenticated HTTP gateway already owns its immutable request receipt and enclosing transaction.
  function applyAcceptedAction(hero,expected,input,time) {
    requireThat(db.isTransaction,'Camp actions require a game transaction');
    const op=normalize(input);
    requireThat(op.action!=='use-parcel','Use the ordinary supply action');
    const a=authorize(hero,expected,time,op.action==='water');
    reconcileFor(a,time);
    apply(a,op,time);
  }
  function movement(hero,points,time) {
    if (!points.length) return;
    stopRest(hero);
    const camp=one(`SELECT ${campFields} FROM game_camp_occupants o JOIN game_camps c ON c.id=o.camp_id
      WHERE o.character_id=?`,hero);
    const projected=projectSite(camp);
    if (camp && points.some(p=>distance(p,projected)>rules.campRange)) exitCamp(camp.id,hero,time);
  }
  function settleConsumers(time) {
    for (const row of all('SELECT * FROM game_camp_rests WHERE due_at<? OR lease_until<=? OR hazard_at<=? ORDER BY due_at LIMIT 64',time,time,time)) {
      settleRest(row,time,row.due_at<time);
      if (row.hazard_at!==null && row.hazard_at<=time)
        run('UPDATE game_camp_rests SET hazard_at=NULL WHERE character_id=?',row.character_id);
    }
    for (const c of all(`SELECT DISTINCT ${campFields} FROM game_camps c JOIN game_camp_occupants o ON o.camp_id=c.id
      WHERE o.lease_until<=? ORDER BY o.lease_until LIMIT 64`,time)) reconcile(c,time);
  }
  return {campActions,safeRefugeAt,applyCampAction,reconcileCampOccupancy,reconcileRests,reconcileCharacterPresence,
    project,applyAcceptedAction,movement,settleConsumers};
}

// Consumers run on the game connection, inside its authenticated admission or action transaction.
const services = new WeakMap();
export function bindCampWorld(db,service) { services.set(db,service); }
export function safeRefugeAt(db,actor,now) {
  const service=services.get(db);
  if (!service || !actor || actor.is_admin) return null;
  return service.readAt(actor,now,()=>service.safeRefugeAt(actor,now));
}
export function campActions(db,actor,now) {
  if (!actor || actor.is_admin) return null;
  const service=services.get(db);
  const live=service?.currentActor(actor.id,now);
  return live && actor.user_id===live.userId ? service.readAt(actor,now,()=>service.status(actor.id,now)) : null;
}
export function applyCampAction(db,actor,input,now) {
  const service=services.get(db);
  if (!service || !db.isTransaction) throw Error('Camp action requires an admitted game transaction');
  return service.apply(actor.heroId,actor,input,now);
}
export function reconcileCampOccupancy(db,now) {
  if (!db.isTransaction) throw Error('Camp occupancy requires the game writer');
  return services.get(db)?.maintenance(now);
}
