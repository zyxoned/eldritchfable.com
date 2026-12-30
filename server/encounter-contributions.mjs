import { createHash, randomUUID } from 'node:crypto';
import { awardAdventure } from './adventure-progress.mjs';
import { actorLocation, resolveScene } from './world-scenes.mjs';

// Internal combat resolver boundary. The caller holds the writer transaction,
// authorizes the session/controller and scene, and applies the real HP/state
// change in that transaction. Never construct these inputs from a request body.
function atomic(db, operation) {
  if (!db.isTransaction) throw Error('Encounter resolution requires the caller transaction');
  db.exec('SAVEPOINT encounter_resolution');
  try {
    const result = operation();
    db.exec('RELEASE encounter_resolution');
    return result;
  } catch (error) {
    db.exec('ROLLBACK TO encounter_resolution');
    db.exec('RELEASE encounter_resolution');
    throw error;
  }
}

function id(value) {
  if (typeof value !== 'string' || !value.length || value.includes('\0')) throw TypeError('Invalid encounter identifier');
  return value;
}
function integer(value) {
  if (!Number.isSafeInteger(value) || value < 0) throw RangeError('Expected nonnegative safe integer');
  return value;
}
function flag(value) {
  if (typeof value !== 'boolean') throw TypeError('Expected resolved boolean');
  return value;
}
function sameScene(left, right) {
  if (left.realmId !== right.realmId || left.sceneId !== right.sceneId) throw Error('Encounter scene mismatch');
}

// Fresh resolution verifies the owned, typed visit. Exact internal replay checks
// the immutable fingerprint first; frozen settlement does not reselect a hero.
function currentActor(db, actor, time) {
  const { accountId, actorId, realmId, sceneId, generation, mode } = actor;
  id(accountId); id(actorId); id(realmId); id(sceneId); integer(generation);
  if (mode === 'visitor') {
    const row = db.prepare(`SELECT v.* FROM game_admin_characters v
      JOIN game_visitor_locations l ON l.visitor_id=v.id
      WHERE v.id=? AND v.user_id=? AND l.realm_id=? AND l.scene_id=? AND l.generation=?`)
      .get(actorId,accountId,realmId,sceneId,generation);
    if (!row || resolveScene(db,{...row,is_admin:true},time)?.sceneId !== sceneId) throw Error('Invalid visitor visit');
    return null;
  }
  if (mode !== 'ordinary') throw Error('Unknown effective actor mode');
  const row = db.prepare(`SELECT 1 FROM game_selected_characters c
    JOIN game_character_locations l ON l.character_id=c.id JOIN account_users u ON u.id=c.user_id
    WHERE c.id=? AND c.user_id=? AND l.realm_id=? AND l.scene_id=? AND l.generation=? AND c.active_until>?
      AND u.disabled_at IS NULL AND u.email_verified_at IS NOT NULL
      AND NOT EXISTS (SELECT 1 FROM game_admin_characters v WHERE v.user_id=c.user_id AND v.active_until>?)`)
    .get(actorId, accountId, realmId, sceneId, generation, time, time);
  if (!row) throw Error('Invalid ordinary actor ownership, mode or location');
  return actorId;
}

function generation(db, encounter) {
  const { id: encounterId, realmId, sceneId, enemyId, spawnId, rule, legacyRewardKey } = encounter;
  [encounterId, realmId, sceneId, enemyId, spawnId].forEach(id);
  if (rule !== 'road' && rule !== 'private') throw Error('Unknown encounter reward rule');
  if (legacyRewardKey !== undefined && (rule !== 'road' || legacyRewardKey !== 'kill:' + spawnId)) {
    throw Error('Invalid legacy spawn reward key');
  }
  const rewardKey = rule === 'private' ? null : legacyRewardKey ?? ('encounter:' + encounterId);
  const row = db.prepare('SELECT * FROM encounter_generations WHERE id=?').get(encounterId);
  if (row) {
    if (row.realm_id !== realmId || row.scene_id !== sceneId || row.enemy_id !== enemyId ||
        row.spawn_id !== spawnId || row.rule !== rule || row.reward_key !== rewardKey) {
      throw Error('Conflicting encounter metadata');
    }
    return row;
  }
  db.prepare('INSERT INTO encounter_generations(id,realm_id,scene_id,enemy_id,spawn_id,rule,reward_key) VALUES(?,?,?,?,?,?,?)')
    .run(encounterId, realmId, sceneId, enemyId, spawnId, rule, rewardKey);
  return { id: encounterId, rule, reward_key: rewardKey, settled_at: null };
}

function actorKey(actor) {
  return actor && [actor.accountId, actor.actorId, actor.mode, actor.realmId, actor.sceneId, actor.generation];
}

function resolved(effect) {
  id(effect.id);
  integer(effect.time);
  const inRange = flag(effect.inRange), visible = flag(effect.lineOfSight);
  return inRange && visible;
}

// Check only durable, normalized component identity on a replay. Public callers
// still authorize the current request before reaching this internal interface.
function newComponent(db, effect, kind, encounterId, source, target, values) {
  const fingerprint = JSON.stringify([kind, encounterId, actorKey(source), actorKey(target),
    effect.time, effect.inRange, effect.lineOfSight, effect.activationId ?? null, ...values]);
  const prior = db.prepare('SELECT fingerprint FROM encounter_effects WHERE id=?').get(effect.id);
  if (prior) {
    if (prior.fingerprint !== fingerprint) throw Error('Conflicting resolved effect identity');
    return null;
  }
  const scene = target ?? source;
  return { id: effect.id, time: effect.time, kind, encounterId, realmId: scene.realmId, sceneId: scene.sceneId,
    targetGeneration: target?.generation, activationId: effect.activationId ?? null,
    castId: effect.castId ?? null, fingerprint };
}

// Commit the original admissions with the receipt. The SQL projection indexes
// exactly those admitted amounts for settlement, including multi-encounter heals.
function saveComponent(db, component, {
  characterId = null, targetId = null, remaining = 0, expiresAt = null, instanceId = null, admissions = [],
} = {}) {
  db.prepare(`INSERT INTO encounter_effects
    (id,kind,encounter_id,realm_id,scene_id,character_id,target_id,target_generation,occurred_at,
      fingerprint,instance_id,expires_at,remaining,admissions,activation_id,cast_id)
    VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(component.id, component.kind, component.encounterId,
      component.realmId, component.sceneId, characterId, targetId, targetId === null ? null : component.targetGeneration,
      component.time, component.fingerprint, instanceId, expiresAt, remaining, JSON.stringify(admissions),
      component.activationId,component.castId);
}

function admitOne(db, component, characterId, amount, fields = {}) {
  const admitted = characterId ? amount : 0;
  const admissions = admitted ? [{ encounterId: component.encounterId, amount: admitted }] : [];
  saveComponent(db, component, { characterId, admissions, ...fields });
  return admitted;
}

export function recordContribution(db, encounter, actor, effect) {
  return atomic(db, () => {
    const reachable = resolved(effect);
    sameScene(encounter, actor);
    const fight = generation(db, encounter);
    let amount = 0, instanceId = null, values = [];
    switch (effect.kind) {
      case 'damage':
        if (fight.rule === 'road') {
          if (!Number.isFinite(effect.hpBefore) || effect.hpBefore < 0 || !Number.isFinite(effect.damage) ||
              effect.damage < 0 || effect.damage > Number.MAX_SAFE_INTEGER) throw RangeError('Invalid road damage');
          values = [effect.hpBefore,effect.damage];
        } else {
          values = [integer(effect.hpBefore),integer(effect.damage)];
        }
        amount = Math.min(...values);
        break;
      case 'control':
      case 'objective':
        values = [id(effect.instanceId), flag(effect.newlyApplied)];
        if (reachable && effect.newlyApplied) {
          instanceId = effect.instanceId;
          amount = 1;
        }
        break;
      case 'passive':
        break;
      default:
        throw Error('Unsupported resolved contribution');
    }
    const component = newComponent(db, effect, effect.kind, fight.id, actor, null, values);
    if (!component) return 0;
    const characterId = currentActor(db, actor, effect.time);
    if (fight.settled_at !== null) return 0;
    if (instanceId && db.prepare('SELECT 1 FROM encounter_effects WHERE encounter_id=? AND kind=? AND instance_id=?')
      .get(fight.id, effect.kind, instanceId)) {
      instanceId = null;
      amount = 0;
    }
    return admitOne(db, component, characterId, reachable ? amount : 0, { instanceId });
  });
}

export function recordInjury(db, encounter, target, effect) {
  return atomic(db, () => {
    const reachable = resolved(effect);
    sameScene(encounter, target);
    const fight = generation(db, encounter);
    const before = integer(effect.hpBefore), after = integer(effect.hpAfter);
    if (after > before) throw Error('Injury cannot increase HP');
    const component = newComponent(db, effect, 'injury', fight.id, null, target, [before, after]);
    if (!component) return 0;
    const targetId = currentActor(db, target, effect.time);
    if (fight.settled_at !== null) return 0;
    const remaining = targetId && reachable ? before - after : 0;
    saveComponent(db, component, { targetId, remaining });
    return remaining;
  });
}

function injuries(db, target, time) {
  return db.prepare(`SELECT e.id,e.encounter_id,e.remaining,g.settled_at
    FROM encounter_effects e JOIN encounter_generations g ON g.id=e.encounter_id
    WHERE e.kind='injury' AND e.remaining>0 AND e.target_id=? AND e.target_generation=?
      AND g.realm_id=? AND g.scene_id=? AND e.occurred_at<=?
    ORDER BY e.occurred_at,e.encounter_id,e.id`)
    .all(target.actorId, target.generation, target.realmId, target.sceneId, time);
}
function consume(db, effectId, amount) {
  const result = db.prepare('UPDATE encounter_effects SET remaining=remaining-? WHERE id=? AND remaining>=?').run(amount,effectId,amount);
  if (result.changes !== 1) throw Error('Encounter budget changed');
}

// Equipment and acquired effects may rebase an offline hero's maximum. Retire
// only debt that no longer fits their missing HP in the actual stored visit.
export function boundInjuries(db, characterId, missingHp) {
  integer(missingHp);
  if (!db.isTransaction) throw Error('Injury rebase requires the caller transaction');
  const wounds = db.prepare(`SELECT e.id,e.remaining FROM game_character_locations l
    JOIN encounter_effects e ON e.target_id=l.character_id AND e.target_generation=l.generation
      AND e.realm_id=l.realm_id AND e.scene_id=l.scene_id
    WHERE l.character_id=? AND e.kind='injury' AND e.remaining>0
    ORDER BY e.occurred_at,e.encounter_id,e.id`).all(characterId);
  let excess = wounds.reduce((sum,wound) => sum+wound.remaining,0)-missingHp;
  for (const wound of wounds) {
    if (excess <= 0) break;
    const retired = Math.min(excess,wound.remaining);
    consume(db,wound.id,retired);
    excess -= retired;
  }
}

// A null healer consumes restored HP without granting credit (rest/recovery).
// A settled enemy's older wound still uses its portion of the one actual heal.
export function applyHealing(db, healer, target, effect) {
  return atomic(db, () => {
    const reachable = resolved(effect);
    if (healer) sameScene(healer, target);
    const before = integer(effect.hpBefore), after = integer(effect.hpAfter), max = integer(effect.maxHp);
    if (before > after || after > max) throw Error('Invalid restored HP');
    const component = newComponent(db, effect, 'heal', null, healer, target, [before, after, max]);
    if (!component) return [];
    const targetId = currentActor(db, target, effect.time);
    const characterId = healer ? currentActor(db, healer, effect.time) : null;
    let restored = reachable && targetId ? after - before : 0;
    const allocated = new Map();
    if (restored) {
      for (const wound of injuries(db, target, effect.time)) {
        const amount = Math.min(wound.remaining, restored);
        consume(db, wound.id, amount);
        if (characterId && wound.settled_at === null) {
          allocated.set(wound.encounter_id, (allocated.get(wound.encounter_id) ?? 0) + amount);
        }
        restored -= amount;
        if (!restored) break;
      }
    }
    const admissions = Array.from(allocated, ([encounterId, amount]) => ({ encounterId, amount }));
    saveComponent(db, component, { characterId, targetId, admissions });
    return admissions;
  });
}

export function clearInjuries(db, target, effect) {
  return atomic(db, () => {
    const reachable = resolved(effect);
    const component = newComponent(db, effect, 'reset', null, null, target, []);
    if (!component) return 0;
    const targetId = currentActor(db, target, effect.time);
    saveComponent(db, component, { targetId });
    if (!targetId || !reachable) return 0;
    let cleared = 0;
    for (const wound of injuries(db, target, effect.time)) {
      cleared = integer(cleared + wound.remaining);
      consume(db, wound.id, wound.remaining);
    }
    return cleared;
  });
}

// Use null for a scene-wide ward cast, including before the first attack. An
// ability explicitly limited to one encounter may bind its generation here.
export function registerMitigation(db, encounter, caster, target, effect) {
  return atomic(db, () => {
    const reachable = resolved(effect);
    sameScene(caster, target);
    if (encounter !== null) sameScene(encounter, target);
    const fight = encounter === null ? null : generation(db, encounter);
    const capacity = integer(effect.capacity), expiresAt = integer(effect.expiresAt);
    if (expiresAt < effect.time) throw Error('Mitigation expired before it was cast');
    const component = newComponent(db, effect, 'mitigation', fight?.id ?? null, caster, target, [capacity, expiresAt]);
    if (!component) return 0;
    const characterId = currentActor(db, caster, effect.time), targetId = currentActor(db, target, effect.time);
    if (fight && fight.settled_at !== null) return 0;
    const remaining = reachable && targetId ? capacity : 0;
    saveComponent(db, component, { characterId, targetId, remaining, expiresAt });
    if (reachable && targetId) {
      db.prepare('DELETE FROM encounter_active_wards WHERE target_id=?').run(targetId);
      if (remaining) db.prepare('INSERT INTO encounter_active_wards(target_id,cast_id) VALUES(?,?)').run(targetId,component.id);
    }
    return 0;
  });
}

export function recordAbsorption(db, encounter, target, effect) {
  return atomic(db, () => {
    const reachable = resolved(effect);
    sameScene(encounter, target);
    const fight = generation(db, encounter);
    const castId = id(effect.castId), actual = integer(effect.amount);
    const component = newComponent(db, effect, 'absorption', fight.id, null, target, [castId, actual]);
    if (!component) return 0;
    const targetId = currentActor(db, target, effect.time);
    if (fight.settled_at !== null) return 0;
    const cast = db.prepare("SELECT * FROM encounter_effects WHERE id=? AND kind='mitigation'").get(castId);
    if (!cast || (cast.encounter_id !== null && cast.encounter_id !== fight.id) ||
        cast.realm_id !== encounter.realmId || cast.scene_id !== encounter.sceneId ||
        cast.target_id !== targetId || cast.target_generation !== target.generation) {
      throw Error('Mitigation provenance mismatch');
    }
    const pointer = db.prepare('SELECT cast_id FROM encounter_active_wards WHERE target_id=?').get(targetId);
    const active = pointer?.cast_id === castId && reachable && effect.time >= cast.occurred_at && effect.time < cast.expires_at;
    const amount = active ? Math.min(actual, cast.remaining) : 0;
    if (amount) consume(db, castId, amount);
    if (pointer?.cast_id === castId && (effect.time >= cast.expires_at || amount === cast.remaining)) {
      db.prepare('DELETE FROM encounter_active_wards WHERE target_id=? AND cast_id=?').run(targetId,castId);
    }
    return admitOne(db, component, cast.character_id, amount, { targetId });
  });
}

export function settleEncounter(db, encounter, time) {
  return atomic(db, () => {
    integer(time);
    const fight = generation(db, encounter);
    if (fight.settled_at === null) {
      const seal = db.prepare('UPDATE encounter_generations SET settled_at=? WHERE id=? AND settled_at IS NULL')
        .run(time,fight.id);
      if (seal.changes !== 1) throw Error('Encounter changed before settlement');
    }
    const eligible = db.prepare('SELECT character_id FROM encounter_settled_heroes WHERE encounter_id=? ORDER BY character_id')
      .all(fight.id).map(row => row.character_id);
    const awards = [];
    if (fight.settled_at === null && fight.rule === 'road') {
      for (const characterId of eligible) {
        if (awardAdventure(db, { characterId, amount: 15, eventKey: fight.reward_key, reason: 'Thornling defeated', time })) {
          awards.push({ characterId, amount: 15 });
        }
      }
    }
    return { eligible, awards };
  });
}

function tupleId(fields) {
  return createHash('sha256').update(JSON.stringify(fields)).digest('hex');
}

// Called only inside an accepted game command. The persisted context comes from
// authority.describe, after the caller's controller and source checks.
export function startCombatActivation(db, context, row, scene, abilityId, time) {
  if (!db.isTransaction || !scene || context.sceneId !== scene.id || context.realmId !== scene.realm_id ||
      context.actorId !== row.id || context.accountId !== row.user_id || context.partyId !== row.party_id ||
      context.mode !== (row.is_admin ? 'visitor' : 'ordinary')) throw Error('Combat source changed');
  const actor = {accountId:context.accountId,actorId:context.actorId,mode:context.mode,
    realmId:context.realmId,sceneId:context.sceneId,generation:context.transitionGeneration};
  currentActor(db,actor,time);
  const party = !row.is_admin && db.prepare('SELECT party_id FROM game_party_memberships WHERE user_id=? AND party_id=? AND left_at IS NULL')
    .get(row.user_id,row.party_id);
  const activationId = randomUUID();
  db.prepare('INSERT INTO encounter_activations(id,context_json,party_id,ability_id,occurred_at) VALUES(?,?,?,?,?)')
    .run(activationId,JSON.stringify(context),party?.party_id ?? null,abilityId,time);
  return {id:activationId,time,actor};
}

export function roadEncounter(db, scene, enemy) {
  const key = [scene.realm_id,scene.id,enemy.id,enemy.spawnId];
  const legacy = db.prepare(`SELECT 1 FROM encounter_cutover_spawns
    WHERE realm_id=? AND scene_id=? AND enemy_id=? AND spawn_id=?`).get(...key);
  return {id:tupleId(key),realmId:scene.realm_id,sceneId:scene.id,enemyId:enemy.id,spawnId:enemy.spawnId,
    rule:'road',...(legacy ? {legacyRewardKey:'kill:'+enemy.spawnId} : {})};
}

export function combatComponent(activation, kind, targetId, encounter = null, ordinal = 0) {
  return {id:tupleId([activation.id,kind,activation.actor.actorId,targetId,encounter?.id ?? null,ordinal]),
    activationId:activation.id,time:activation.time,inRange:true,lineOfSight:true};
}

export function privateEncounter(scene,spawnId) {
  const enemyId = scene.kind === 'dungeon' ? 'stage-enemy' : 'event-enemy';
  return {id:tupleId([scene.realm_id,scene.id,enemyId,spawnId]),realmId:scene.realm_id,
    sceneId:scene.id,enemyId,spawnId,rule:'private'};
}

export function ordinaryVisit(db,row) {
  const location = actorLocation(db,row);
  return {accountId:row.user_id,actorId:row.id,mode:'ordinary',realmId:location.realm_id,
    sceneId:location.scene_id,generation:location.generation};
}

// Direct private-engine calls carry an admitted member and scope but no HTTP
// viewer. Preserve that distinction in their activation provenance.
export function startPrivateActivation(db,source,row,scene,scopeId,abilityId,time) {
  const visit = ordinaryVisit(db,row);
  if (visit.sceneId !== scene.id || resolveScene(db,row,time)?.sceneId !== scene.id ||
      (source && source.scopeId !== scopeId)) throw Error('Private combat custody changed');
  const context = source ?? {origin:'private-engine',accountId:row.user_id,actorId:row.id,mode:'ordinary',
    partyId:row.party_id,realmId:visit.realmId,sceneId:visit.sceneId,transitionGeneration:visit.generation,scopeId};
  return startCombatActivation(db,context,row,scene,abilityId,time);
}

export function absorbWard(db, activation, row, encounter, incoming) {
  if (row.ward_until <= activation.time) {
    db.prepare('DELETE FROM encounter_active_wards WHERE target_id=?').run(row.id);
    return 0;
  }
  const amount = Math.min(row.ward_amount,incoming);
  if (!amount) return 0;
  const cast = db.prepare(`SELECT e.id,e.remaining,e.expires_at FROM encounter_active_wards w
    JOIN encounter_effects e ON e.id=w.cast_id WHERE w.target_id=?`).get(row.id);
  if (cast) {
    if (cast.expires_at !== row.ward_until || cast.remaining !== row.ward_amount) throw Error('Physical ward changed');
    const effect = combatComponent(activation,'absorption',row.id,encounter);
    recordAbsorption(db,encounter,activation.actor,{...effect,castId:cast.id,amount});
  }
  // Carried and pre-cutover shields still reduce incoming damage.
  const changed = db.prepare('UPDATE game_characters SET ward_amount=ward_amount-? WHERE id=? AND ward_amount=? AND ward_until=?')
    .run(amount,row.id,row.ward_amount,row.ward_until);
  if (changed.changes !== 1) throw Error('Physical ward changed');
  return amount;
}
