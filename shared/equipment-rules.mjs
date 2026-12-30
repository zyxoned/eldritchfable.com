import { PLAYER_CLASS_IDS } from './class-catalog.mjs';
import {
  EQUIPMENT_SLOTS, getEquipmentDefinition, getGemDefinition, ITEM_RARITIES, STARTER_WEAPON_IDS,
} from './equipment-catalog.mjs';

export const EQUIPMENT_STAT_KEYS = Object.freeze(['damage', 'range', 'armor', 'maxHp', 'healing', 'ward']);
export const GEM_BONUS_CAP_BASIS_POINTS = 1_000;

const slotsByName = new Map([
  ...EQUIPMENT_SLOTS.flatMap(({ id, label }) => [[id, id], [label.toLowerCase(), id]]),
  ['off hand', 'offhand'],
  ['off-hand', 'offhand'],
]);
const ringSlots = ['ring1', 'ring2'];

export function normalizeEquipmentSlot(slot) {
  return typeof slot === 'string' ? slotsByName.get(slot.trim().toLowerCase()) ?? null : null;
}

/** An equipment definition's ring slot type fits either equipped ring position. */
export function isSlotCompatible(slot, definitionSlot) {
  const normalizedSlot = normalizeEquipmentSlot(slot);
  if (!normalizedSlot || typeof definitionSlot !== 'string') return false;
  if (definitionSlot.trim().toLowerCase() === 'ring') return ringSlots.includes(normalizedSlot);
  return normalizedSlot === normalizeEquipmentSlot(definitionSlot);
}

function requirePlayerClass(classId) {
  if (!PLAYER_CLASS_IDS.includes(classId)) throw new RangeError('Unsupported player class');
}

/** Creation descriptors { slot, definitionId }. The server assigns instance IDs when granting them. */
export function getStarterEquipment(classId) {
  requirePlayerClass(classId);
  const starter = [{ slot: 'armor', definitionId: 'worn-clothes' }];
  const weaponId = STARTER_WEAPON_IDS[classId];
  if (weaponId) starter.push({ slot: 'weapon', definitionId: weaponId });
  return starter;
}

function requireRecord(value, description) {
  if (!value || typeof value !== 'object') throw new TypeError(`Invalid ${description}`);
  const prototype = Object.getPrototypeOf(value);
  if (prototype !== Object.prototype && prototype !== null) throw new TypeError(`Invalid ${description}`);
}

function requireStatValue(stat, value) {
  if (!Number.isFinite(value) || value < 0) throw new RangeError(`Invalid value for ${stat}`);
}

function validateStats(stats, description, isGemBonus = false) {
  requireRecord(stats, description);
  const entries = Object.entries(stats);
  if (isGemBonus && entries.length === 0) throw new RangeError('Gem modifiers require a combat stat');
  for (const [stat, value] of entries) {
    if (!EQUIPMENT_STAT_KEYS.includes(stat)) throw new RangeError(`Unsupported combat stat: ${stat}`);
    requireStatValue(stat, value);
    if (isGemBonus && (!Number.isInteger(value) || value < 100 || value > 300)) {
      throw new RangeError(`Invalid gem basis points for ${stat}`);
    }
  }
}

function requireId(id, description) {
  if (typeof id !== 'string' || !id || id !== id.trim()) throw new TypeError(`Invalid ${description} ID`);
}

function resolveInstance(instance, kind, resolveDefinition, usedInstanceIds) {
  requireRecord(instance, `${kind} instance`);
  const { instanceId, definitionId } = instance;
  requireId(instanceId, `${kind} instance`);
  requireId(definitionId, `${kind} definition`);
  if (usedInstanceIds.has(instanceId)) throw new RangeError(`Duplicate instance ID: ${instanceId}`);
  usedInstanceIds.add(instanceId);

  const definition = resolveDefinition(definitionId, instanceId);
  requireRecord(definition, `${kind} definition`);
  if (definition.id !== definitionId || definition.kind !== kind ||
      typeof definition.name !== 'string' || !definition.name.trim()) {
    throw new TypeError(`Invalid ${kind} definition: ${definitionId}`);
  }
  if (!ITEM_RARITIES.includes(definition.rarity) || definitionId.startsWith('sss-')) {
    throw new RangeError(`Unsupported ${kind} rarity or visitor definition: ${definitionId}`);
  }
  return definition;
}

function validateEquipmentDefinition(definition, classId, slot) {
  if (!isSlotCompatible(slot, definition.slot)) throw new RangeError(`Item is incompatible with slot: ${slot}`);
  if (definition.classIds !== undefined) {
    if (!Array.isArray(definition.classIds) ||
        Array.from(definition.classIds).some(id => !PLAYER_CLASS_IDS.includes(id))) {
      throw new TypeError('Invalid equipment class restriction');
    }
    if (!definition.classIds.includes(classId)) throw new RangeError(`Item is incompatible with class: ${classId}`);
  }
  if (!Number.isSafeInteger(definition.socketCount) || definition.socketCount < 0) {
    throw new RangeError('Invalid equipment socket count');
  }
  validateStats(definition.flatStats, 'equipment modifiers');
}

function validateSocketIndex(socketIndex, socketCount) {
  if (!Number.isSafeInteger(socketIndex) || socketIndex < 0 || socketIndex >= socketCount) {
    throw new RangeError('Unsupported socket index');
  }
}

function resolveLoadout(classId, loadout, {
  resolveEquipment = getEquipmentDefinition, resolveGem = getGemDefinition,
} = {}) {
  requirePlayerClass(classId);
  if (!Array.isArray(loadout)) throw new TypeError('Invalid equipment loadout');
  const usedSlots = new Set();
  const usedInstanceIds = new Set();

  return Array.from(loadout, item => {
    requireRecord(item, 'equipment instance');
    const slot = normalizeEquipmentSlot(item.slot);
    if (!slot) throw new RangeError('Unsupported equipment slot');
    if (usedSlots.has(slot)) throw new RangeError(`Duplicate equipment slot: ${slot}`);
    usedSlots.add(slot);

    const definition = resolveInstance(item, 'equipment', resolveEquipment, usedInstanceIds);
    validateEquipmentDefinition(definition, classId, slot);

    const { instanceId, definitionId, sockets = [] } = item;
    if (!Array.isArray(sockets)) throw new TypeError('Invalid sockets');
    const usedIndices = new Set();
    const resolvedSockets = Array.from(sockets, socket => {
      requireRecord(socket, 'socket assignment');
      const { socketIndex, gem } = socket;
      validateSocketIndex(socketIndex, definition.socketCount);
      if (usedIndices.has(socketIndex)) throw new RangeError(`Duplicate socket index: ${socketIndex}`);
      usedIndices.add(socketIndex);
      const gemDefinition = resolveInstance(gem, 'gem', resolveGem, usedInstanceIds);
      validateStats(gemDefinition.bonusBasisPoints, 'gem modifiers', true);
      return { socketIndex, gem, definition: gemDefinition };
    });
    return { slot, instanceId, definitionId, definition, sockets: resolvedSockets };
  });
}

function describeLoadout(resolved) {
  return resolved.map(({ slot, instanceId, definitionId, sockets }) => ({
    slot, instanceId, definitionId, sockets: sockets.map(({ socketIndex, gem }) => ({
      socketIndex, gem: { instanceId: gem.instanceId, definitionId: gem.definitionId },
    })),
  }));
}

/**
 * Validates an equipped array of { slot, instanceId, definitionId, sockets? }.
 * A socket is { socketIndex, gem: { instanceId, definitionId } }. Returns the
 * canonical slots and IDs in input order, with empty sockets arrays filled in.
 * Options can supply trusted resolveEquipment(definitionId, instanceId) and
 * resolveGem(definitionId, instanceId) to load persisted definition snapshots.
 * The caller must establish ownership and location before submitting instances.
 */
export function validateLoadout(classId, loadout, options) {
  return describeLoadout(resolveLoadout(classId, loadout, options));
}

/** Returns sparse { flatStats, gemBonusBasisPoints } from validated equipment and gems. */
export function deriveEquipmentModifiers(classId, loadout, options) {
  const flatStats = {};
  const gemBonusBasisPoints = {};

  for (const item of resolveLoadout(classId, loadout, options)) {
    for (const [stat, amount] of Object.entries(item.definition.flatStats)) {
      const total = (flatStats[stat] ?? 0) + amount;
      requireStatValue(stat, total);
      flatStats[stat] = total;
    }
    for (const { definition } of item.sockets) {
      for (const [stat, points] of Object.entries(definition.bonusBasisPoints)) {
        const total = (gemBonusBasisPoints[stat] ?? 0) + points;
        gemBonusBasisPoints[stat] = Math.min(total, GEM_BONUS_CAP_BASIS_POINTS);
      }
    }
  }

  return { flatStats, gemBonusBasisPoints };
}

/**
 * Applies flat stats, then capped gem percentages, for each supplied base combat stat.
 * Fractional values are retained for the combat caller to round when necessary.
 */
export function deriveCombatStats(classId, baseStats, loadout, options) {
  validateStats(baseStats, 'base combat stats');
  const { flatStats, gemBonusBasisPoints } = deriveEquipmentModifiers(classId, loadout, options);
  return Object.fromEntries(Object.entries(baseStats).map(([stat, base]) => {
    const total = base + (flatStats[stat] ?? 0);
    const final = total + total * ((gemBonusBasisPoints[stat] ?? 0) / 10_000);
    requireStatValue(stat, final);
    return [stat, final];
  }));
}

/** Returns a new canonical loadout and the original gem instance descriptor. */
export function extractSocketedGem(classId, loadout, slot, socketIndex, options) {
  const resolved = resolveLoadout(classId, loadout, options);
  const normalizedSlot = normalizeEquipmentSlot(slot);
  if (!normalizedSlot) throw new RangeError('Unsupported equipment slot');
  const host = resolved.find(item => item.slot === normalizedSlot);
  if (!host) throw new RangeError('Equipment slot is empty');
  validateSocketIndex(socketIndex, host.definition.socketCount);

  const index = host.sockets.findIndex(socket => socket.socketIndex === socketIndex);
  if (index < 0) throw new RangeError('Socket is empty');

  const [{ gem }] = host.sockets.splice(index, 1);
  return { loadout: describeLoadout(resolved), gem };
}
