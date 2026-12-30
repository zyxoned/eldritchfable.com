import { normalizeEquipmentSlot } from '../shared/equipment-rules.mjs';
import { loadoutEffect, settleEquipmentArmor, settleEquipmentDamage, stowPhysicalSlot, wornEquipment } from './equipment-combat.mjs';
import { ownedGearDefinition } from './starter-onboarding.mjs';
import { createHash, randomInt, randomUUID } from 'node:crypto';
import { readFileSync, realpathSync, statSync } from 'node:fs';
import { dirname, relative, resolve, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';
import { reusableStatement, transaction } from './database.mjs';
import { resolveScene, syncActorScene } from './world-scenes.mjs';
import {
  absorbWard, applyHealing, boundInjuries, clearInjuries, combatComponent, ordinaryVisit, privateEncounter,
  recordContribution, recordInjury, registerMitigation, settleEncounter, startCombatActivation, startPrivateActivation,
} from './encounter-contributions.mjs';
import { recordHostileActivity } from './characters.mjs';
import { aggregateCombatStats, validateCombatEffect } from './combat-effects.mjs';
import { CLASS_CATALOG, PLAYER_CLASS_IDS } from '../shared/class-catalog.mjs';
import { levelDamageBonus, incomingDamage, outgoingDamage } from '../shared/character-development.mjs';
import { REGIONS, regionWalkable } from '../shared/world-catalog.mjs';

const MAX_MEMBERS = 8;
const id = value => typeof value === 'string' && /^[a-zA-Z0-9:_-]{1,160}$/.test(value);
const integer = (value, min, max) => Number.isSafeInteger(value) && value >= min && value <= max;
const copy = value => JSON.parse(JSON.stringify(value));
const atomic = (db, action) => db.isTransaction ? action() : transaction(db, action);
export class AuthoredError extends Error {
  constructor(code = 'AUTHORED_UNAVAILABLE', status = 409) {
    super('This action is not available right now. Refresh your adventure and try again.');
    this.code = code; this.status = status;
  }
}
function need(condition, code) { if (!condition) throw new AuthoredError(code); }
function validScene(scene) {
  return scene && typeof scene.title === 'string' && scene.title.length <= 160
    && typeof scene.text === 'string' && scene.text.length <= 12000;
}
function validateCombat(combat) {
  if (!combat || !integer(combat.hp, 1, 100000000) || !integer(combat.damage, 0, 1000000)
    || !integer(combat.attackCooldownMs, 100, 60000)) throw Error('Invalid authored combat');
  if (combat.resolveAfterActions !== undefined && !integer(combat.resolveAfterActions, 1, 100)) throw Error('Invalid authored resolution');
  if (combat.outcome !== undefined && !['victory', 'defeat'].includes(combat.outcome)) throw Error('Invalid authored outcome');
}
function validatePresentation(definition) {
  if (!['arrival', 'victory', 'defeat'].every(key => validScene(definition.scenes?.[key]))) throw Error('Invalid authored scenes');
  const recovery = definition.recovery;
  if (!recovery || !id(recovery.regionId) || !REGIONS[recovery.regionId]
    || !regionWalkable(recovery.regionId, recovery.x, recovery.y)) throw Error('Invalid authored recovery');
}
function validateEquipment(grant) {
  if (!id(grant.key) || !grant.itemsByClass || typeof grant.itemsByClass !== 'object') throw Error('Invalid authored grant');
  for (const heroClass of PLAYER_CLASS_IDS) {
    const item = grant.itemsByClass[heroClass];
    if (!item || !id(item.id) || !id(item.slot) || typeof item.name !== 'string' || item.name.length > 120) throw Error('Invalid class equipment');
    validateCombatEffect(item.effect);
  }
}
function validateRepeat(repeat) {
  const fields = ['version', 'beneficiaries', 'helpers', 'downedRecovery', 'combat', 'scenes', 'recovery', 'grant'];
  if (!repeat || Object.keys(repeat).some(key => !fields.includes(key)) || repeat.version !== 1
    || repeat.beneficiaries !== 'present-own-sources' || !['none', 'present-prior'].includes(repeat.helpers)
    || repeat.downedRecovery !== 'resume-fight' || repeat.grant?.rarity !== 'Legendary' || repeat.grant.when !== 'resolution') throw Error('Invalid personal repeat contract');
  validateCombat(repeat.combat);
  validatePresentation(repeat);
  validateEquipment(repeat.grant);
  for (const heroClass of PLAYER_CLASS_IDS) {
    const rarity = repeat.grant.itemsByClass[heroClass].rarity;
    if (rarity !== undefined && rarity !== 'Legendary') throw Error('Invalid personal item rarity');
  }
}
export function validateAuthoredContent(input) {
  const content = copy(input);
  if (!content || !id(content.version) || !Array.isArray(content.sources) || !Array.isArray(content.encounters)
    || content.sources.length > 200 || content.encounters.length > 100) throw Error('Invalid authored content');
  const sourceIds = new Set(); const encounterIds = new Set();
  for (const source of content.sources) {
    if (!id(source.id) || sourceIds.has(source.id) || !Array.isArray(source.effects) || source.effects.length > 100) throw Error('Invalid authored source');
    sourceIds.add(source.id); source.effects.forEach(validateCombatEffect);
    if (source.trigger && (!id(source.trigger.regionId) || !id(source.trigger.enemyId))) throw Error('Invalid source trigger');
    if (source.draw) {
      const draw = source.draw;
      if (!id(draw.benefitKey) || !integer(draw.denominator, 1, 281474976710655)
        || !integer(draw.winners, 1, draw.denominator)) throw Error('Invalid authored draw');
      validateCombatEffect(draw.effect);
    }
  }
  for (const encounter of content.encounters) {
    if (!id(encounter.id) || encounterIds.has(encounter.id) || !id(encounter.claimKey)
      || !Array.isArray(encounter.requiresSources) || !encounter.requiresSources.length
      || new Set(encounter.requiresSources).size !== encounter.requiresSources.length
      || encounter.requiresSources.some(source => !sourceIds.has(source))) throw Error('Invalid authored encounter');
    encounterIds.add(encounter.id); validateCombat(encounter.combat);
    if (encounter.initialCombat) validateCombat(encounter.initialCombat);
    validatePresentation(encounter);
    if (encounter.grant) {
      if (!['initial-defeat', 'initial-victory', 'victory', 'defeat'].includes(encounter.grant.when)) throw Error('Invalid authored grant');
      validateEquipment(encounter.grant);
    }
    if (encounter.personalRepeat !== undefined) validateRepeat(encounter.personalRepeat);
  }
  return content;
}
export function loadAuthoredContent(path) {
  if (!path) return null;
  const actual = realpathSync(path);
  const checkout = realpathSync(resolve(dirname(fileURLToPath(import.meta.url)), '../..'));
  const rel = relative(checkout, actual);
  if (!rel || (!rel.startsWith('..' + '/') && !isAbsolute(rel))) throw Error('Authored content must be outside the source checkout');
  const stats = statSync(actual);
  if (!stats.isFile() || stats.size > 2 * 1024 * 1024 || (stats.mode & 0o077)) throw Error('Authored content requires a private regular file');
  try { return validateAuthoredContent(JSON.parse(readFileSync(actual, 'utf8'))); }
  catch { throw Error('Authored content failed validation'); }
}

// The durable location adapter and authored actions share this read-only decision.
const readAuthoredHero = reusableStatement("SELECT c.*,COALESCE(a.xp,0) AS adventure_xp FROM game_selected_characters c JOIN account_users u ON u.id=c.user_id LEFT JOIN game_adventure_progress a ON a.character_id=c.id WHERE c.id=? AND u.disabled_at IS NULL AND u.email_verified_at IS NOT NULL");
export function authoredAdmission(db) {
  function hero(characterId, time, active = true) {
    const row = readAuthoredHero(db)
      .get(characterId);
    if (!row || (active && row.active_until <= time)) return null;
    if (db.prepare('SELECT 1 FROM game_admin_characters WHERE user_id=? AND active_until>?').get(row.user_id, time)) return null;
    return row;
  }
  function membership(userId) {
    return db.prepare('SELECT party_id AS partyId FROM game_party_memberships WHERE user_id=? AND left_at IS NULL').get(userId)?.partyId || null;
  }
  function activeEvent(characterId) {
    return db.prepare("SELECT e.*,m.state AS member_state,m.hero_class AS admitted_class,m.* FROM game_authored_events e JOIN game_authored_members m ON m.event_id=e.id WHERE m.character_id=? AND m.state!='recovered' ORDER BY e.created_at,e.id LIMIT 1").get(characterId);
  }
  function eventRules(event, kind = event.claim_kind) {
    const snapshot = JSON.parse(event.definition_json);
    // A world reservation can lose the claim between admission and its first attack.
    const lostQualifiedClaim = kind === 'repeat' && event.cohort_origin === 'world' && snapshot?.personalRepeat &&
      db.prepare("SELECT 1 FROM game_authored_members WHERE event_id=? AND cohort_role='beneficiary' LIMIT 1").get(event.id);
    const definition = lostQualifiedClaim ? snapshot.personalRepeat : snapshot;
    const personal = event.cohort_origin === 'personal' || Boolean(lostQualifiedClaim);
    const fight = kind === 'initial' && definition?.initialCombat ? definition.initialCombat : definition?.combat;
    return { definition, personal, fight };
  }
  function openingRules(event, rules) {
    if (event.phase === 'admission' && rules.definition?.personalRepeat &&
      db.prepare('SELECT 1 FROM game_authored_claims WHERE claim_key=?').get(rules.definition.claimKey)) {
      return eventRules(event, 'repeat');
    }
    return rules;
  }
  function memberRules(event) {
    const rules = eventRules(event);
    // Original companions keep their original arrival and exit, including while
    // another party owns the claim but this reservation is still in admission.
    if (event.cohort_role === 'original' && openingRules(event, rules).personal) {
      return { ...rules, recoveryOnly: true, definition: JSON.parse(event.definition_json) };
    }
    return rules;
  }
  function canAccessEvent(row, event, rules) {
    return row.party_id === event.party_id && (!rules.personal || membership(row.user_id) === event.party_id);
  }
  function scope(characterId,time) {
    // Only identity is needed for source frames; loading equipment, private prose and
    // witnesses here would repeat on every motion packet and every stream drain.
    const current = db.prepare(`SELECT e.id,e.party_id,e.cohort_origin,e.claim_kind,m.state,c.party_id AS current_party,
      EXISTS(SELECT 1 FROM game_party_memberships a WHERE a.user_id=c.user_id AND a.party_id=e.party_id AND a.left_at IS NULL) AS accepted,
      CASE WHEN e.claim_kind='repeat' AND e.cohort_origin='world' THEN
        json_type(e.definition_json,'$.personalRepeat')='object' AND EXISTS(SELECT 1 FROM game_authored_members b
          WHERE b.event_id=e.id AND b.cohort_role='beneficiary') ELSE 0 END AS lost_claim
      FROM game_authored_members m JOIN game_authored_events e ON e.id=m.event_id
      JOIN game_selected_characters c ON c.id=m.character_id JOIN account_users u ON u.id=c.user_id WHERE m.character_id=? AND m.state!='recovered' AND c.active_until>?
      AND u.disabled_at IS NULL AND u.email_verified_at IS NOT NULL AND NOT EXISTS(SELECT 1 FROM game_admin_characters v WHERE v.user_id=c.user_id AND v.active_until>?)
      ORDER BY e.created_at,e.id LIMIT 1`).get(characterId,time,time);
    if (!current || current.state==='pending' || current.party_id!==current.current_party) return null;
    return (current.cohort_origin==='personal' || current.lost_claim) && !current.accepted ? null : current.id;
  }

  return { hero, membership, activeEvent, eventRules, openingRules, memberRules, canAccessEvent, scope };
}

export function createAuthoredEngine(db, options = {}) {
  const now = options.now || Date.now;
  const content = options.content ? validateAuthoredContent(options.content) : loadAuthoredContent(options.contentPath);
  const { hero, membership, activeEvent, eventRules, openingRules, memberRules, canAccessEvent, scope } = authoredAdmission(db);
  const draw = options.randomInt || randomInt;
  function sample(max) {
    const result = draw(max);
    if (!integer(result, 0, max - 1)) throw Error('Invalid random sample');
    return result;
  }
  function memberRows(partyId, time) {
    return db.prepare("SELECT c.* FROM game_party_memberships m JOIN game_selected_characters c ON c.user_id=m.user_id JOIN account_users u ON u.id=m.user_id WHERE m.party_id=? AND m.left_at IS NULL AND c.party_id=m.party_id AND NOT EXISTS(SELECT 1 FROM game_character_control s WHERE s.user_id=c.user_id AND s.requires_join=1) AND u.disabled_at IS NULL AND u.email_verified_at IS NOT NULL ORDER BY m.joined_at,c.id")
      .all(partyId).filter(row => !db.prepare('SELECT 1 FROM game_admin_characters WHERE user_id=? AND active_until>?').get(row.user_id, time));
  }
  function memberCount(partyId) {
    return db.prepare('SELECT COUNT(*) AS n FROM game_party_memberships m JOIN account_users u ON u.id=m.user_id WHERE m.party_id=? AND m.left_at IS NULL AND u.disabled_at IS NULL AND u.email_verified_at IS NOT NULL').get(partyId).n;
  }
  function isLocked(characterId) { return Boolean(db.prepare("SELECT 1 FROM game_authored_members WHERE character_id=? AND state!='recovered' LIMIT 1").get(characterId)); }
  function joined(userId, partyId, time = now()) {
    return atomic(db, () => {
      const row = db.prepare('SELECT c.* FROM game_selected_characters c JOIN account_users u ON u.id=c.user_id WHERE c.user_id=? AND u.disabled_at IS NULL AND u.email_verified_at IS NOT NULL').get(userId);
      if (!row) return false;
      const event = activeEvent(row.id);
      need(!event || event.party_id === partyId, 'AUTHORED_PENDING');
      const existing = db.prepare('SELECT 1 FROM game_party_memberships WHERE user_id=? AND party_id=? AND left_at IS NULL').get(userId, partyId);
      need(memberCount(partyId) - (existing ? 1 : 0) < MAX_MEMBERS, 'PARTY_FULL');
      db.prepare('UPDATE game_party_memberships SET left_at=? WHERE user_id=? AND left_at IS NULL AND party_id!=?').run(time, userId, partyId);
      db.prepare('INSERT INTO game_party_memberships(party_id,user_id,joined_at) VALUES(?,?,?) ON CONFLICT(party_id,user_id) DO UPDATE SET joined_at=CASE WHEN left_at IS NULL THEN joined_at ELSE excluded.joined_at END,left_at=NULL').run(partyId, userId, time);
      evaluateParty(partyId, time);
      return true;
    });
  }
  function left(userId, partyId, time = now()) {
    return atomic(db, () => {
      const selected = db.prepare('SELECT id FROM game_selected_characters WHERE user_id=?').get(userId);
      need(!selected || !isLocked(selected.id), 'AUTHORED_PENDING');
      db.prepare('UPDATE game_party_memberships SET left_at=? WHERE user_id=? AND party_id=? AND left_at IS NULL').run(time, userId, partyId);
    });
  }
  function combat(characterId, baseStats) {
    const effects = db.prepare('SELECT definition_json FROM game_combat_effects WHERE character_id=? ORDER BY effect_key').all(characterId).map(row => JSON.parse(row.definition_json));
    const row = db.prepare(`SELECT hero_class,EXISTS(SELECT 1 FROM game_item_instances i
      WHERE i.hero_id=c.id AND i.location='equipped') AS wears_instances FROM game_characters c WHERE c.id=?`).get(characterId);
    const worn = row?.wears_instances ? wornEquipment(db,characterId) : null;
    for (const item of db.prepare('SELECT slot,definition_json FROM game_owned_equipment WHERE character_id=? AND hero_class=? AND equipped=1 ORDER BY slot,id').all(characterId, row?.hero_class || '')) {
      if (!worn?.slots.has(normalizeEquipmentSlot(item.slot))) effects.push(JSON.parse(item.definition_json).effect);
    }
    if (worn) effects.push(loadoutEffect(worn));
    return aggregateCombatStats(baseStats, effects);
  }
  function normalizeHealth(characterId) {
    return atomic(db, () => {
      const maximum = combat(characterId,{maxHp:100}).maxHp;
      const row = db.prepare('UPDATE game_characters SET hp=MIN(hp,?),ward_amount=MIN(ward_amount,?) WHERE id=? RETURNING hp')
        .get(maximum,1000000,characterId);
      if (row) boundInjuries(db,characterId,maximum-row.hp);
      return maximum;
    });
  }
  function acquire(source, row, eventId, time) {
    if (db.prepare('SELECT 1 FROM game_source_acquisitions WHERE character_id=? AND source_id=?').get(row.id, source.id)) return false;
    let result = null; let outcome = 'retained'; let value = null;
    const eligible = source.draw && !db.prepare('SELECT 1 FROM game_benefit_entitlements WHERE character_id=? AND benefit_key=?').get(row.id, source.draw.benefitKey);
    if (eligible) {
      value = sample(source.draw.denominator);
      if (value < source.draw.winners) {
        result = source.draw.effect; outcome = 'benefit';
        db.prepare('INSERT INTO game_benefit_entitlements(character_id,benefit_key,source_id,acquired_at) VALUES(?,?,?,?)').run(row.id, source.draw.benefitKey, source.id, time);
      }
    }
    if (!result && source.effects.length) { result = source.effects[sample(source.effects.length)]; outcome = 'effect'; }
    db.prepare('INSERT INTO game_source_acquisitions(character_id,source_id,event_id,content_version,outcome,draw_value,acquired_at) VALUES(?,?,?,?,?,?,?)').run(row.id, source.id, eventId, content.version, outcome, value, time);
    if (result) db.prepare('INSERT INTO game_combat_effects(character_id,effect_key,definition_json,acquired_at) VALUES(?,?,?,?)').run(row.id, outcome === 'benefit' ? 'benefit:' + source.draw.benefitKey : 'source:' + source.id, JSON.stringify(result), time);
    normalizeHealth(row.id);
    return true;
  }
  function writeVictoryProof(sourceId, eventId, partyId, characterIds, time) {
    need(id(eventId) && characterIds.length > 0 && characterIds.length <= MAX_MEMBERS);
    db.prepare(`INSERT INTO game_authored_victories(event_id,source_id,party_id,participants_json,content_version,created_at)
      VALUES(?,?,?,?,?,?)`).run(eventId,sourceId,partyId,JSON.stringify({version:2,characterIds}),content.version,time);
  }
  function recordVictory({ sourceId, eventId, partyId, characterIds, regionId, time = now() }) {
    return atomic(db, () => {
      const source = content?.sources.find(value => value.id === sourceId);
      if (!source) return [];
      need(id(eventId) && typeof partyId === 'string' && Array.isArray(characterIds), 'AUTHORED_UNAVAILABLE');
      const previous = db.prepare('SELECT * FROM game_authored_victories WHERE event_id=? AND source_id=?').get(eventId, sourceId);
      if (previous) {
        need(previous.party_id === partyId);
        const proof = JSON.parse(previous.participants_json);
        // Historical arrays contain account IDs. Replaying them never grants a new hero credit.
        return proof?.version === 2 && Array.isArray(proof.characterIds) ? proof.characterIds : [];
      }
      const needsSeat = content.encounters.some(encounter => encounter.personalRepeat && encounter.requiresSources.includes(sourceId));
      const rows = [...new Set(characterIds)].map(characterId => hero(characterId, time)).filter(row =>
        row && row.party_id === partyId && (!needsSeat || membership(row.user_id) === partyId) && (!regionId || row.region_id === regionId));
      if (!rows.length) return [];
      need(rows.length <= MAX_MEMBERS);
      const accepted = rows.map(row => row.id).sort();
      writeVictoryProof(sourceId,eventId,partyId,accepted,time);
      const earned = [];
      for (const row of rows) if (acquire(source, row, eventId, time)) earned.push(row.id);
      evaluateEncounters(partyId, time, earned, { sourceId, eventId });
      return accepted;
    });
  }
  // All physical clears from one accepted action share its outer write. Admissions run
  // after the last personal acquisition, including on a multi-target clearing skill.
  function settleRoadSources(encounterIds, time) {
    need(db.isTransaction);
    const earnings = new Map();
    for (const encounterId of encounterIds) {
      if (db.prepare('SELECT 1 FROM road_source_batches WHERE encounter_id=?').get(encounterId)) continue;
      const fight = db.prepare(`SELECT g.*,s.region_id FROM encounter_generations g JOIN game_scenes s ON s.id=g.scene_id
        WHERE g.id=? AND g.rule='road' AND g.settled_at=? AND s.realm_id=g.realm_id AND s.kind IN ('outdoor','legacy')`)
        .get(encounterId,time);
      need(fight);
      const sources = (content?.sources || []).filter(source =>
        source.trigger?.regionId === fight.region_id && source.trigger.enemyId === fight.enemy_id);
      db.prepare('INSERT INTO road_source_batches(encounter_id,content_version,source_ids_json) VALUES(?,?,?)')
        .run(encounterId,content?.version ?? null,JSON.stringify(sources.map(source => source.id)));
      if (!sources.length) continue;

      // Read the actual owned rows from the immutable seal. Current selection, lease,
      // social seat and proximity are irrelevant to these already-earned personal draws.
      const groups = new Map();
      for (const row of db.prepare(`SELECT c.id,h.party_id FROM encounter_settled_heroes h
        JOIN game_characters c ON c.id=h.character_id WHERE h.encounter_id=? ORDER BY h.party_id,c.id`).all(encounterId)) {
        if (!groups.has(row.party_id)) groups.set(row.party_id,[]);
        groups.get(row.party_id).push(row);
      }
      const entitlement = db.prepare(`INSERT INTO road_source_entitlements(encounter_id,source_id,character_id,party_id,event_id)
        VALUES(?,?,?,?,?)`);
      for (const source of sources) {
        for (const [partyId,rows] of groups) {
          if (partyId === null) {
            for (const row of rows) entitlement.run(encounterId,source.id,row.id,null,null);
            continue;
          }
          const tuple = JSON.stringify([fight.realm_id,fight.scene_id,fight.enemy_id,fight.spawn_id,source.id,partyId]);
          const parentId = 'road-v1-' + createHash('sha256').update(tuple).digest('hex');
          db.prepare('INSERT INTO road_source_parents(parent_id,encounter_id,source_id,party_id,tuple_json) VALUES(?,?,?,?,?)')
            .run(parentId,encounterId,source.id,partyId,tuple);
          for (let offset = 0; offset < rows.length; offset += MAX_MEMBERS) {
            const page = rows.slice(offset,offset+MAX_MEMBERS);
            const number = offset / MAX_MEMBERS;
            const eventId = parentId+'-p'+number;
            writeVictoryProof(source.id,eventId,partyId,page.map(row => row.id),time);
            db.prepare('INSERT INTO road_source_pages(event_id,source_id,parent_id,page_number) VALUES(?,?,?,?)')
              .run(eventId,source.id,parentId,number);
            for (const row of page) {
              entitlement.run(encounterId,source.id,row.id,partyId,eventId);
              if (!acquire(source,row,eventId,time)) continue;
              if (!earnings.has(partyId)) earnings.set(partyId,new Map());
              const members = earnings.get(partyId);
              if (!members.has(row.id)) members.set(row.id,new Set());
              members.get(row.id).add(source.id);
            }
          }
        }
      }
    }
    for (const [partyId,roadSources] of earnings) {
      evaluateEncounters(partyId,time,[...roadSources.keys()],{roadSources});
    }
  }
  function onVictory({ partyId, regionId, enemyId, spawnId, characterIds, time = now() }) {
    return atomic(db, () => {
      for (const source of content?.sources || []) if (source.trigger?.regionId === regionId && source.trigger.enemyId === enemyId) {
        recordVictory({ sourceId: source.id, eventId: spawnId, partyId, regionId, characterIds, time });
      }
    });
  }
  function repeatRoster(rows, encounter, time, sourceId, eventId) {
    // A qualified world reservation's original-only companions kept their arrival and
    // recovery when another party won the claim. That exit consumed no personal reward.
    const prior = db.prepare(`SELECT NOT (m.cohort_role='original' AND e.cohort_origin='world'
        AND e.claim_kind IS 'repeat' AND json_extract(e.definition_json,'$.personalRepeat.version') IS 1
        AND EXISTS (SELECT 1 FROM game_authored_members b WHERE b.event_id=e.id AND b.cohort_role='beneficiary')
      ) AS consumed FROM game_authored_members m JOIN game_authored_events e ON e.id=m.event_id
      WHERE m.character_id=? AND e.encounter_key=? AND m.cohort_role!='helper' ORDER BY consumed DESC LIMIT 1`);
    const paid = db.prepare('SELECT 1 FROM game_owned_equipment WHERE character_id=? AND grant_key=?');
    const acquisition = db.prepare('SELECT source_id AS sourceId,event_id AS eventId FROM game_source_acquisitions WHERE character_id=? AND source_id=?');
    // An unreturned expedition stays private until its own just-earned finale hands off.
    const busy = db.prepare(`SELECT 1 FROM game_route_members m JOIN game_route_runs r ON r.id=m.run_id
      WHERE m.character_id=? AND m.state!='returned' AND NOT EXISTS (
        SELECT 1 FROM game_route_completions c WHERE c.run_id=m.run_id AND c.stage=m.stage
        AND c.character_id=m.character_id AND r.status='complete' AND r.stage=m.stage
        AND 'route:'||r.id||':'||m.stage=? AND json_extract(r.definition_json,'$.finale.sourceId')=?
        AND c.completed_at=? AND r.completed_at=?
      )`);
    const roster = [];
    for (const row of rows) {
      if (row.active_until <= time || row.hp <= 0 || busy.get(row.id, eventId ?? null, sourceId ?? null, time, time)) continue;
      const history = prior.get(row.id, encounter.id);
      if (!history?.consumed && !paid.get(row.id, encounter.personalRepeat.grant.key)) {
        const sources = encounter.requiresSources.map(sourceId => acquisition.get(row.id, sourceId));
        if (sources.every(Boolean)) {
          roster.push({ row, role: 'beneficiary', sources });
          continue;
        }
      }
      if (history && encounter.personalRepeat.helpers === 'present-prior') roster.push({ row, role: 'helper' });
    }
    return roster;
  }
  // Callers may explicitly return with already-earned personal proof after a former cohort recovers.
  function personalAdmission(characterId, time) {
    if (!content?.encounters.some(encounter => encounter.personalRepeat)) return null;
    const row = hero(characterId, time);
    if (!row || membership(row.user_id) !== row.party_id) return null;
    return findAdmission(row.party_id, time, [row.id], { personalOnly: true });
  }
  function canEnterPersonal(characterId, time = now()) {
    return Boolean(personalAdmission(characterId, time));
  }
  function enterPersonal(characterId, time = now()) {
    return atomic(db, () => admit(personalAdmission(characterId, time), time));
  }
  function evaluateParty(partyId, time = now()) {
    return evaluateEncounters(partyId, time, []);
  }
  function evaluateEncounters(partyId, time, earningCharacters, options) {
    return atomic(db, () => admit(findAdmission(partyId, time, earningCharacters, options), time));
  }
  function findAdmission(partyId, time, earningCharacters, { personalOnly = false, sourceId, eventId: earningEvent, roadSources } = {}) {
    if (!content) return null;
    const party = db.prepare('SELECT revision FROM game_parties WHERE id=?').get(partyId);
    if (!party) return null;
    const members = memberRows(partyId,time);
    // Original reservations include accepted offline companions. A road opening
    // still needs a currently present earner, and cannot take anyone from a route.
    const rows = roadSources ? members.filter(row => (row.active_until <= time || row.hp > 0) &&
      !db.prepare("SELECT 1 FROM game_route_members WHERE character_id=? AND state!='returned'").get(row.id)) : members;
    if (!rows.length || rows.length > MAX_MEMBERS) return null;
    const available = rows.filter(row => !isLocked(row.id));
    for (const encounter of content.encounters) {
      const previous = db.prepare("SELECT phase FROM game_authored_events WHERE party_id=? AND encounter_key=? ORDER BY (phase!='complete') DESC LIMIT 1").get(partyId, encounter.id);
      if (previous && (!encounter.personalRepeat || previous.phase !== 'complete')) continue;
      const personal = Boolean(encounter.personalRepeat && (previous || db.prepare('SELECT 1 FROM game_authored_claims WHERE claim_key=?').get(encounter.claimKey)));
      if (!personal && (personalOnly || available.length !== rows.length)) continue;
      if (personal && sourceId && !encounter.requiresSources.includes(sourceId)) continue;
      const roster = encounter.personalRepeat ? repeatRoster(available, encounter, time, sourceId, earningEvent) : [];
      const beneficiaries = roster.filter(member => member.role === 'beneficiary');
      const earningRows = personal ? beneficiaries.map(member => member.row) : available;
      if (roadSources && !earningRows.some(row => row.active_until > time && row.hp > 0 &&
          encounter.requiresSources.some(key => roadSources.get(row.id)?.has(key)))) continue;
      if (personal && !beneficiaries.some(member => earningCharacters.includes(member.row.id))) continue;
      const proofRows = personal ? beneficiaries.map(member => member.row) : rows;
      const proof = [];
      for (const sourceId of encounter.requiresSources) {
        const owner = proofRows.find(row => db.prepare('SELECT 1 FROM game_source_acquisitions WHERE character_id=? AND source_id=?').get(row.id, sourceId));
        if (owner) proof.push({ sourceId, characterId: owner.id });
      }
      if (proof.length !== encounter.requiresSources.length) continue;
      return { partyId, party, encounter, personal, proof, beneficiaries, roster, rows };
    }
    return null;
  }
  function admit(plan, time) {
    if (!plan) return null;
    const { partyId, party, encounter, personal, proof, beneficiaries, roster, rows } = plan;
    const eventId = randomUUID();
    const snapshot = personal ? encounter.personalRepeat : encounter;
    const evidence = { version: 2, sources: proof };
    if (encounter.personalRepeat) evidence.beneficiaries = beneficiaries.map(({ row, sources }) => ({ characterId: row.id, sources }));
    const fields = personal ? ',cohort_origin' : '';
    const value = personal ? ",'personal'" : '';
    db.prepare("INSERT INTO game_authored_events(id,encounter_key,party_id,party_revision,content_version,definition_json,source_proof_json,phase,created_at" + fields + ") VALUES(?,?,?,?,?,?,?,'admission',?" + value + ")")
      .run(eventId, encounter.id, partyId, party.revision, content.version, JSON.stringify(snapshot), JSON.stringify(evidence), time);
    if (encounter.personalRepeat) {
      const members = personal ? roster : rows.map(row => ({ row, role: roster.find(member => member.row.id === row.id)?.role || 'original' }));
      const insert = db.prepare("INSERT INTO game_authored_members(event_id,character_id,hero_class,state,cohort_role) VALUES(?,?,?,'pending',?)");
      for (const { row, role } of members) insert.run(eventId, row.id, row.hero_class, role);
    } else {
      for (const row of rows) db.prepare("INSERT INTO game_authored_members(event_id,character_id,hero_class,state) VALUES(?,?,?,'pending')").run(eventId, row.id, row.hero_class);
    }
    return eventId;
  }
  function combatRoles(rules) {
    return rules.personal ? " AND cohort_role IN ('beneficiary','helper')" : '';
  }

  function canResumePending(characterId, time = now()) {
    const event = activeEvent(characterId);
    if (event?.member_state !== 'pending') return false;
    const row = hero(characterId, time);
    return Boolean(row && canAccessEvent(row, event, memberRules(event)));
  }
  function resume(characterId, time = now(), syncVisit = true) {
    return atomic(db, () => {
      const row = hero(characterId, time); const event = activeEvent(characterId);
      if (!row || !event) return false;
      const rules = memberRules(event);
      need(canAccessEvent(row, event, rules), 'AUTHORED_PENDING');
      if (event.member_state === 'pending') {
        db.prepare("UPDATE game_authored_members SET state=?,admitted_at=? WHERE event_id=? AND character_id=? AND state='pending'")
          .run(rules.recoveryOnly || ['resolution', 'recovery', 'complete'].includes(event.phase) ? 'resolved' : 'admitted', time, event.id, characterId);
      }
      if (syncVisit) syncActorScene(db,row,row,time);
      normalizeHealth(characterId);
      db.prepare('INSERT OR IGNORE INTO game_authored_witnesses(event_id,character_id,scene_key,offered_at) VALUES(?,?,?,?)').run(event.id, characterId, sceneKey(event, rules), time);
      return true;
    });
  }
  function sceneName(event) { return ['resolution', 'recovery', 'complete'].includes(event.phase) ? event.outcome : 'arrival'; }
  function sceneKey(event, rules) {
    if (rules.recoveryOnly) return 'arrival';
    // The original arrival and its acknowledgment predate the claim decision.
    return event.cohort_origin === 'world' && rules.personal && sceneName(event) === 'arrival' ? 'repeat-arrival' : sceneName(event);
  }
  function projection(characterId, time = now(), permittedEventId) {
    const row = hero(characterId, time, false);
    if (!row) return null;
    const equipment = db.prepare('SELECT * FROM game_owned_equipment WHERE character_id=? ORDER BY acquired_at,id').all(characterId).map(item => ({
      id: item.id, ...ownedGearDefinition(item), heroClass: item.hero_class, equipped: Boolean(item.equipped), tradable: false,
    }));
    const effects = db.prepare('SELECT definition_json FROM game_combat_effects WHERE character_id=? ORDER BY acquired_at,effect_key').all(characterId).map(effect => ({ name: JSON.parse(effect.definition_json).name }));
    const saved = permittedEventId === null ? null : activeEvent(characterId);
    const event = saved && (permittedEventId === undefined || saved.id === permittedEventId) ? saved : null;
    let encounter = null;
    const rules = event && event.member_state !== 'pending' && row.active_until > time ? memberRules(event) : null;
    if (rules && canAccessEvent(row, event, rules)) {
      const phase = rules.recoveryOnly ? 'recovery' : event.phase;
      const key = sceneKey(event, rules); const scene = rules.definition.scenes[rules.recoveryOnly ? 'arrival' : sceneName(event)];
      // Projection is read-only; only explicit acknowledgement records a witness.
      const witnessed = Boolean(db.prepare('SELECT witnessed_at FROM game_authored_witnesses WHERE event_id=? AND character_id=? AND scene_key=?').get(event.id, characterId, key)?.witnessed_at);
      encounter = {
        id: event.id, phase, state: event.member_state, sceneKey: key,
        title: scene.title, text: scene.text, witnessed,
        hp: row.hp, maxHp: combat(characterId, { maxHp: 100 }).maxHp,
        ...(phase === 'combat' ? { enemyHp: event.enemy_hp, enemyMaxHp: rules.fight.hp } : {}),
        canAttack: ['admission', 'combat'].includes(phase) && event.member_state === 'admitted' && row.hp > 0,
        attackReadyAt: rules.recoveryOnly ? 0 : Math.max(event.last_action_at, row.last_attack_at) + Math.max(100, combat(characterId, { cooldownMs: openingRules(event, rules).fight.attackCooldownMs }).cooldownMs),
        canContinue: ['resolution', 'recovery', 'complete'].includes(phase),
        canRecover: phase === 'combat' && event.member_state === 'downed',
        skills: rules.recoveryOnly ? [] : CLASS_CATALOG[row.hero_class].skills.filter(skill => skill.type !== 'passive').map(skill => ({ id: skill.id, name: skill.name, readyAt: JSON.parse(row.skill_cooldowns_json)[skill.id] || 0 })),
      };
    }
    if (!encounter && !equipment.length && !effects.length) return null;
    return { equipment, effects, encounter };
  }
  function eventScene(event) {
    const scene = db.prepare("SELECT id,realm_id,kind FROM game_scenes WHERE event_id=? AND kind='authored'").get(event.id);
    need(scene);
    return scene;
  }
  function finish(event, outcome, time) {
    const finished = db.prepare("UPDATE game_authored_events SET phase='resolution',outcome=?,resolved_at=? WHERE id=? AND phase='combat'")
      .run(outcome,time,event.id);
    need(finished.changes === 1);
    settleEncounter(db,privateEncounter(eventScene(event),'event:'+event.id),time);
    db.prepare("UPDATE game_authored_members SET state='resolved' WHERE event_id=? AND state IN ('admitted','downed')" + combatRoles(eventRules(event))).run(event.id);
  }
  function startCombat(event, time) {
    if (event.phase !== 'admission') return event;
    const definition = JSON.parse(event.definition_json);
    const initial = event.cohort_origin !== 'personal' && db.prepare('INSERT OR IGNORE INTO game_authored_claims(claim_key,event_id,content_version,claimed_at) VALUES(?,?,?,?)').run(definition.claimKey, event.id, event.content_version, time).changes;
    const kind = initial ? 'initial' : 'repeat';
    const combatDefinition = eventRules(event, kind).fight;
    db.prepare("UPDATE game_authored_events SET phase='combat',claim_kind=?,enemy_hp=?,combat_at=? WHERE id=? AND phase='admission'").run(kind, combatDefinition.hp, time, event.id);
    return { ...event, phase: 'combat', claim_kind: kind, enemy_hp: combatDefinition.hp };
  }
  function acknowledge(event, characterId, key, time, rules) {
    need(key === sceneKey(event, rules));
    const offered = db.prepare('SELECT offered_at FROM game_authored_witnesses WHERE event_id=? AND character_id=? AND scene_key=?').get(event.id, characterId, key);
    need(offered && offered.offered_at <= time);
    db.prepare('UPDATE game_authored_witnesses SET witnessed_at=COALESCE(witnessed_at,?) WHERE event_id=? AND character_id=? AND scene_key=?').run(time, event.id, characterId, key);
  }
  function grant(event, characterId, time) {
    const { definition, personal } = eventRules(event);
    const reward = definition.grant;
    if (!reward) return;
    if (personal) {
      if (event.cohort_role !== 'beneficiary') return;
    } else if (reward.when !== event.outcome && reward.when !== event.claim_kind + '-' + event.outcome) return;
    const item = reward.itemsByClass[event.admitted_class];
    need(item);
    db.prepare('INSERT INTO game_owned_equipment(id,character_id,grant_key,hero_class,slot,definition_json,acquired_at) VALUES(?,?,?,?,?,?,?) ON CONFLICT(character_id,grant_key) DO NOTHING')
      .run(randomUUID(), characterId, reward.key, event.admitted_class, item.slot, JSON.stringify(personal ? { ...item, rarity: 'Legendary' } : item), time);
  }
  function act(characterId, input, time = now(), onAdmission, source) {
    return atomic(db, () => {
      let row = hero(characterId, time); need(row, 'AUTHORED_UNAVAILABLE');
      if (input.kind === 'equip') {
        need(!isLocked(characterId), 'AUTHORED_PENDING');
        const item = db.prepare('SELECT * FROM game_owned_equipment WHERE id=? AND character_id=?').get(input.itemId, characterId);
        need(item && item.hero_class === row.hero_class, 'EQUIPMENT_UNAVAILABLE');
        stowPhysicalSlot(db,characterId,item.slot,input.requestId ?? randomUUID());
        db.prepare('UPDATE game_owned_equipment SET equipped=0 WHERE character_id=? AND lower(slot)=lower(?)').run(characterId, item.slot);
        db.prepare('UPDATE game_owned_equipment SET equipped=1 WHERE id=?').run(item.id); normalizeHealth(characterId);
        return 'Equipment saved.';
      }
      let event = activeEvent(characterId);
      need(event && event.id === input.eventId);
      const rules = memberRules(event);
      if (rules.recoveryOnly) need(['encounterWitness', 'encounterContinue'].includes(input.kind) && input.sceneKey === 'arrival');
      const wasPending = event.member_state === 'pending';
      const abilityId = input.kind === 'encounterAttack' ? 'attack' : input.kind === 'encounterSkill' ? input.skillId : null;
      // An accepted first event action can start on the road or a completed route.
      // Save that exact HTTP source before admission moves the actor into the event.
      let arrival;
      if (wasPending && source && input.kind !== 'encounterWitness') {
        const departure = db.prepare('SELECT id,realm_id FROM game_scenes WHERE id=?').get(source.sceneId);
        arrival = startCombatActivation(db,source,row,departure,abilityId,time);
      }
      resume(characterId,time,false);
      row = hero(characterId, time);
      event = activeEvent(characterId);
      need(event && input.eventId === event.id && row.party_id === event.party_id && event.member_state !== 'pending');
      if (wasPending) onAdmission?.();
      if (wasPending || !source) syncActorScene(db,row,row,time);
      if (input.kind === 'encounterWitness') {
        acknowledge(event, characterId, input.sceneKey, time, rules);
        return 'Your experience was remembered.';
      }
      const scene = eventScene(event);
      const scopeId = 'event:'+event.id;
      const encounter = privateEncounter(scene,scopeId);
      let activation;
      if (arrival) {
        const visit = ordinaryVisit(db,row);
        need(visit.realmId === arrival.actor.realmId && visit.sceneId === scene.id &&
          visit.generation === arrival.actor.generation + 1 && resolveScene(db,row,time)?.sceneId === scene.id);
        activation = {...arrival,actor:visit};
      } else {
        activation = startPrivateActivation(db,source,row,scene,scopeId,abilityId,time);
      }
      if (input.kind === 'encounterReturn') {
        need(event.phase === 'combat' && event.member_state === 'downed');
        const { definition, personal } = eventRules(event);
        if (personal && event.cohort_role === 'beneficiary') {
          // Keep this hero in the same fight with its frozen entitlement and the enemy's current HP.
          clearInjuries(db,activation.actor,combatComponent(activation,'recovery',row.id));
          db.prepare('UPDATE game_characters SET hp=? WHERE id=?').run(combat(characterId, { maxHp: 100 }).maxHp, characterId);
          db.prepare("UPDATE game_authored_members SET state='admitted' WHERE event_id=? AND character_id=?").run(event.id, characterId);
          return 'You recovered and can continue the encounter.';
        }
        if (event.claim_kind === 'initial' && definition.initialCombat?.resolveAfterActions && definition.initialCombat.outcome === 'defeat') {
          // Recovery cannot silently forfeit a frozen authored entitlement.
          finish(event, 'defeat', time);
          return 'The encounter has ended. Continue when you are ready.';
        }
        const recovery = definition.recovery;
        clearInjuries(db,activation.actor,combatComponent(activation,'recovery',row.id));
        db.prepare('UPDATE game_characters SET region_id=?,x=?,y=?,hp=? WHERE id=?').run(recovery.regionId, recovery.x, recovery.y, combat(characterId, { maxHp: 100 }).maxHp, characterId);
        db.prepare("UPDATE game_authored_members SET state='recovered',recovered_at=? WHERE event_id=? AND character_id=?").run(time, event.id, characterId);
        if (!db.prepare("SELECT 1 FROM game_authored_members WHERE event_id=? AND state!='recovered'").get(event.id)) {
          need(db.prepare("UPDATE game_authored_events SET phase='complete',outcome='defeat',resolved_at=? WHERE id=? AND phase='combat'")
            .run(time,event.id).changes === 1);
          settleEncounter(db,encounter,time);
        }
        if (!source) {
          const recovered = hero(characterId,time);
          syncActorScene(db,recovered,recovered,time);
        }
        return 'You returned safely. Your companions can continue their encounter.';
      }
      if (['encounterAttack', 'encounterSkill'].includes(input.kind)) {
        need(['admission', 'combat'].includes(event.phase) && event.member_state === 'admitted' && row.hp > 0);
        const opening = openingRules(event, rules);
        const participants = combatRoles(opening);
        const skill = input.kind === 'encounterSkill' ? CLASS_CATALOG[row.hero_class].skills.find(value => value.id === input.skillId && value.type !== 'passive') : null;
        if (input.kind === 'encounterSkill') need(skill, 'SKILL_UNAVAILABLE');
        const cooldowns = JSON.parse(row.skill_cooldowns_json);
        if (skill) need((cooldowns[skill.id] || 0) <= time, 'SKILL_COOLDOWN');
        if (skill && ['heal', 'ward'].includes(skill.type)) {
          recordHostileActivity(db, characterId, time);
          if (skill.type === 'heal') {
            const targets = skill.target === 'party'
              ? db.prepare("SELECT c.* FROM game_selected_characters c JOIN game_authored_members m ON m.character_id=c.id JOIN account_users u ON u.id=c.user_id WHERE m.event_id=? AND m.state='admitted' AND c.active_until>? AND c.party_id=? AND c.hp>0 AND u.disabled_at IS NULL AND u.email_verified_at IS NOT NULL AND NOT EXISTS(SELECT 1 FROM game_admin_characters a WHERE a.user_id=c.user_id AND a.active_until>?)" + participants).all(event.id, time, event.party_id, time)
              : [row];
            const amount = combat(characterId, { healing: skill.heal }).healing;
            let restored = 0;
            const restore = db.prepare('UPDATE game_characters SET hp=? WHERE id=? AND hp=?');
            for (const target of targets) {
              const visit = ordinaryVisit(db,target);
              if (visit.sceneId !== scene.id || scope(target.id,time) !== event.id) continue;
              const maxHp = combat(target.id,{maxHp:100}).maxHp;
              const hpAfter = Math.min(maxHp,target.hp+amount);
              if (hpAfter <= target.hp) continue;
              need(restore.run(hpAfter,target.id,target.hp).changes === 1);
              applyHealing(db,activation.actor,visit,{
                ...combatComponent(activation,'heal',target.id),hpBefore:target.hp,hpAfter,maxHp});
              restored += hpAfter-target.hp;
            }
            need(restored > 0,'HEALTH_FULL');
          } else {
            const capacity = combat(characterId,{ward:skill.ward}).ward;
            const expiresAt = time+skill.durationMs;
            need(db.prepare('UPDATE game_characters SET ward_amount=?,ward_until=? WHERE id=?')
              .run(capacity,expiresAt,characterId).changes === 1);
            registerMitigation(db,null,activation.actor,activation.actor,{
              ...combatComponent(activation,'mitigation',characterId),capacity,expiresAt});
          }
          cooldowns[skill.id] = time + combat(characterId, { cooldownMs: skill.cooldownMs }).cooldownMs;
          db.prepare('UPDATE game_characters SET skill_cooldowns_json=? WHERE id=?').run(JSON.stringify(cooldowns), characterId);
          return 'Your skill was saved.';
        }
        if (skill) need(['strike', 'area'].includes(skill.type), 'SKILL_UNAVAILABLE');
        const cooldown = opening.fight.attackCooldownMs;
        need(time - Math.max(event.last_action_at, row.last_attack_at) >= Math.max(100, combat(characterId, { cooldownMs: cooldown }).cooldownMs), 'ATTACK_COOLDOWN');
        event = startCombat(event, time);
        const { fight, personal } = eventRules(event);
        // Base attack comes from the service, never the client action payload.
        const base = { ...(options.baseCombat?.(row) || { damage: outgoingDamage(CLASS_CATALOG[row.hero_class].damage + levelDamageBonus(row.adventure_xp), row.battle_stance), armor: CLASS_CATALOG[row.hero_class].armor || 0, maxHp: 100 }) };
        if (skill) base.damage = outgoingDamage(skill.damage + levelDamageBonus(row.adventure_xp), row.battle_stance);
        const stats = combat(characterId, base);
        const floor = fight.resolveAfterActions ? 1 : 0;
        const damage = settleEquipmentDamage(db,characterId,Math.max(1,stats.damage),event.enemy_hp-floor);
        const enemyHp = Math.max(floor,event.enemy_hp-damage);
        const rounds = event.rounds + 1;
        need(db.prepare("UPDATE game_authored_events SET enemy_hp=?,rounds=? WHERE id=? AND phase='combat' AND enemy_hp=? AND rounds=?")
          .run(enemyHp,rounds,event.id,event.enemy_hp,event.rounds).changes === 1);
        recordContribution(db,encounter,activation.actor,{
          ...combatComponent(activation,'damage',encounter.enemyId,encounter),
          kind:'damage',hpBefore:event.enemy_hp,damage:event.enemy_hp-enemyHp});
        db.prepare('UPDATE game_authored_members SET last_action_at=? WHERE event_id=? AND character_id=?').run(time,event.id,characterId);
        db.prepare('UPDATE game_characters SET last_attack_at=? WHERE id=?').run(time, characterId);
        if (skill) {
          cooldowns[skill.id] = time + combat(characterId, { cooldownMs: skill.cooldownMs }).cooldownMs;
          db.prepare('UPDATE game_characters SET skill_cooldowns_json=? WHERE id=?').run(JSON.stringify(cooldowns), characterId);
        }
        if (fight.resolveAfterActions && rounds >= fight.resolveAfterActions) {
          if (fight.outcome === 'defeat') {
            const fallen = db.prepare("UPDATE game_characters SET hp=0 WHERE id IN (SELECT character_id FROM game_authored_members WHERE event_id=? AND state='admitted'" + participants + ") AND active_until>? RETURNING id").all(event.id, time);
            for (const participant of fallen) recordHostileActivity(db, participant.id, time);
          }
          finish(event, fight.outcome || 'victory', time);
        } else if (!enemyHp && !fight.resolveAfterActions) finish(event, 'victory', time);
        else {
          const armor = settleEquipmentArmor(db,characterId,stats.armor || 0,fight.damage);
          let damage = incomingDamage(Math.max(0,fight.damage-armor), row.battle_stance);
          damage -= absorbWard(db,activation,row,encounter,damage);
          const hp = Math.max(0, row.hp - damage);
          need(db.prepare('UPDATE game_characters SET hp=? WHERE id=? AND hp=?').run(hp,characterId,row.hp).changes === 1);
          if (hp < row.hp) recordInjury(db,encounter,activation.actor,{
            ...combatComponent(activation,'injury',characterId,encounter),hpBefore:row.hp,hpAfter:hp});
          if (!hp) db.prepare("UPDATE game_authored_members SET state='downed' WHERE event_id=? AND character_id=?").run(event.id, characterId);
          // A v1 beneficiary explicitly resumes this fight after a knockout, even when downed alone.
          if (!personal) {
            const unresolved = db.prepare("SELECT COUNT(*) AS n FROM game_authored_members WHERE event_id=? AND state IN ('pending','admitted')").get(event.id).n;
            const present = db.prepare("SELECT COUNT(*) AS n FROM game_authored_members m JOIN game_selected_characters c ON c.id=m.character_id WHERE m.event_id=? AND m.state='admitted' AND c.active_until>? AND c.hp>0").get(event.id, time).n;
            if (!unresolved || (fight.resolveAfterActions && fight.outcome === 'defeat' && !present)) finish(event, 'defeat', time);
          }
        }
        return 'Your action was saved.';
      }
      if (input.kind === 'encounterContinue') {
        const closed = event.phase === 'complete';
        need(closed || rules.recoveryOnly || ['resolution', 'recovery'].includes(event.phase));
        acknowledge(event, characterId, input.sceneKey, time, rules);
        // A historical closed outcome may still have a stranded member. Only their own exit remains.
        if (!closed && !rules.recoveryOnly) grant(event, characterId, time);
        const recovery = rules.definition.recovery;
        const maxHp = combat(characterId, { maxHp: 100 }).maxHp;
        clearInjuries(db,activation.actor,combatComponent(activation,'recovery',row.id));
        db.prepare('UPDATE game_characters SET region_id=?,x=?,y=?,hp=? WHERE id=?').run(recovery.regionId, recovery.x, recovery.y, maxHp, characterId);
        db.prepare("UPDATE game_authored_members SET state='recovered',recovered_at=? WHERE event_id=? AND character_id=?").run(time, event.id, characterId);
        if (['resolution', 'recovery'].includes(event.phase)) {
          const remaining = db.prepare("SELECT COUNT(*) AS n FROM game_authored_members WHERE event_id=? AND state!='recovered'").get(event.id).n;
          db.prepare('UPDATE game_authored_events SET phase=? WHERE id=?').run(remaining ? 'recovery' : 'complete', event.id);
        }
        if (!source) {
          const recovered = hero(characterId,time);
          syncActorScene(db,recovered,recovered,time);
        }
        return 'You returned safely. Your progress and possessions remain saved.';
      }
      throw new AuthoredError();
    });
  }
  return { content, scope, joined, left, memberCount, membership, combat, normalizeHealth, recordVictory, onVictory, settleRoadSources, evaluateParty, canEnterPersonal, enterPersonal, canResumePending, resume, projection, isLocked, act };
}
