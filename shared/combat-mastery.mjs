import { BUILD_CATALOG, findBuildAbility } from './combat-build-catalog.mjs';

const MAX_LEVEL = 20;
const MAX_ACTIVE = 4;
const validXp = xp => Number.isSafeInteger(xp) && xp >= 0;
const record = value => value !== null && typeof value === 'object' &&
  (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);

export function masteryThreshold(level) {
  if (!Number.isSafeInteger(level) || level < 1 || level > MAX_LEVEL) throw new RangeError('Mastery level must be 1–20');
  return 10 * (level - 1) * level;
}

const MAX_XP = masteryThreshold(MAX_LEVEL);

// Malformed totals fail explicitly. Oversized but valid historical totals display at the cap.
export function masteryProgress(totalXp) {
  if (!validXp(totalXp)) throw new RangeError('Mastery XP must be a nonnegative safe integer');
  const xp = Math.min(totalXp, MAX_XP);
  let level = 1;
  while (level < MAX_LEVEL && masteryThreshold(level + 1) <= xp) level++;
  return { xp, level, levelStartXp: masteryThreshold(level), nextLevelXp: level === MAX_LEVEL ? null : masteryThreshold(level + 1) };
}

// The service supplies a saved hero's class, capped Adventure combat level, and
// a plain { [ownClassAbilityId]: totalPracticeXp } record. Missing entries mean zero.
function readHeroBuild(state) {
  if (!record(state)) return null;
  const { classId, combatLevel, masteryXp } = state;
  if (typeof classId !== 'string' || !Object.hasOwn(BUILD_CATALOG, classId) || !record(masteryXp) ||
      !Number.isSafeInteger(combatLevel) || combatLevel < 1 || combatLevel > 30) return null;

  // Snapshot the own data values we validate, including non-enumerable entries.
  const xpByAbility = new Map();
  for (const id of Reflect.ownKeys(masteryXp)) {
    const xp = Object.getOwnPropertyDescriptor(masteryXp, id)?.value;
    if (findBuildAbility(id)?.classId !== classId || !validXp(xp)) return null;
    xpByAbility.set(id, xp);
  }
  return { classId, combatLevel, xpByAbility };
}

function meetsUnlock(state, abilityId) {
  const ability = findBuildAbility(abilityId);
  if (ability?.classId !== state.classId) return false;
  const { combatLevel, masteryAbilityId, masteryLevel } = ability.unlock;
  return state.combatLevel >= combatLevel &&
    (masteryAbilityId === null || (state.xpByAbility.get(masteryAbilityId) ?? 0) >= masteryThreshold(masteryLevel));
}

export function abilityUnlocked(state, abilityId) {
  const build = readHeroBuild(state);
  return build !== null && meetsUnlock(build, abilityId);
}

// A dense, ordered list of zero to four distinct active IDs. Basic attack stays separate.
export function validActiveLoadout(state, ids) {
  if (!Array.isArray(ids) || ids.length > MAX_ACTIVE) return false;
  const build = readHeroBuild(state);
  if (!build) return false;
  const seen = new Set();
  for (let slot = 0; slot < ids.length; slot++) {
    const id = Object.getOwnPropertyDescriptor(ids, slot)?.value;
    if (seen.has(id) || !meetsUnlock(build, id)) return false;
    seen.add(id);
  }
  return true;
}

// effect is the SERVER's aggregate outcome for one activation, after resistance,
// HP limits, ward absorption, control transitions and objective evaluation. Positive
// amounts are actual integer deltas. newControl/objectiveAdvanced are true only
// for a newly effective transition attributed to this ability. Ignore attempted
// amounts, overhealing and ward placement. Callers exclude source-less ticks.
function effectiveActivation(ability, effect) {
  if (!record(effect)) return false;
  const positive = key => Object.hasOwn(effect, key) && Number.isSafeInteger(effect[key]) && effect[key] > 0;
  if (Object.hasOwn(effect, 'objectiveAdvanced') && effect.objectiveAdvanced === true) return true;
  switch (ability.type) {
    case 'area':
    case 'strike':
      return positive('damageDealt') || (Boolean(ability.appliesStatus) && Object.hasOwn(effect, 'newControl') && effect.newControl === true);
    case 'heal':
      return positive('healthRestored');
    case 'ward':
      return positive('wardAbsorbed');
    default:
      return false;
  }
}

// Returns a candidate XP delta, with zero meaning unqualified or capped. Only a
// known ordinary ability supplies the cooldown. Round up per 10 s, clamp to 1–3,
// then clip to remaining XP. This function cannot prove identity, effective
// combat or uniqueness. The server must authorize the hero, ability/loadout,
// realm and contribution, attribute delayed effects to the original activation,
// and atomically deduplicate (hero ID, ability ID, activation ID) with its write.
export function practicePoints(event) {
  if (!record(event)) return 0;
  const { actorKind, abilityId, currentXp, effect } = event;
  const ability = findBuildAbility(abilityId);
  if (actorKind !== 'hero' || !ability) return 0;
  if (!validXp(currentXp)) throw new RangeError('Current practice XP must be a nonnegative safe integer');
  if (currentXp >= MAX_XP || !effectiveActivation(ability, effect)) return 0;
  const points = Math.max(1, Math.min(3, Math.ceil(ability.cooldownMs / 10000)));
  return Math.min(points, MAX_XP - currentXp);
}

// A pure proposal for one primary damage hit. Supply the target's active,
// unexpired status names and resolved pre-combo damage. Floor 10% in whole HP;
// sub-ten hits do not consume a status. The engine must own caster/source/target/
// activation IDs, check expiry, consume once atomically and mark bonus damage
// as kind 'bonus' so it never chains. No status is consumed by this helper.
export function resolvePrimaryCombo(hit) {
  const none = { bonusDamage: 0, consumeStatus: null };
  if (!record(hit)) return none;
  const { kind, abilityId, damage, statuses } = hit;
  if (kind !== 'primary' || !Number.isSafeInteger(damage) || damage < 10 || !Array.isArray(statuses)) return none;
  const trigger = findBuildAbility(abilityId)?.triggersWith;
  if (!trigger) return none;
  const consumeStatus = trigger === 'lightning' ? 'wet' : 'stagger';
  return statuses.includes(consumeStatus) ? { bonusDamage: Math.floor(damage / 10), consumeStatus } : none;
}
