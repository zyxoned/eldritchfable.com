// Public, prospective combat tuning. Paths describe play styles; they never restrict a loadout.
import { CLASS_CATALOG, PLAYER_CLASS_IDS } from './class-catalog.mjs';

const isRecord = value => value !== null && typeof value === 'object' &&
  (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);
const identifier = value => typeof value === 'string' && value.length <= 64 && /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(value);
const positiveInt = (value, max) => Number.isSafeInteger(value) && value >= 1 && value <= max;

const numericLimits = {
  cooldownMs: 60000, damage: 80, heal: 80, ward: 80, range: 6, radius: 5,
  durationMs: 20000, statusDurationMs: 10000,
};
const commonFields = ['id', 'name', 'description', 'type', 'target', 'cooldownMs'];

// Validate raw, trusted authoring payloads on initialization. Exact fields matter:
// a party heal without a radius or a ward with offensive tags has no defined resolver behavior.
export function assertSkillDefinition(skill) {
  const invalid = () => { throw new TypeError('Invalid combat skill definition: ' + String(skill?.id)); };
  if (!isRecord(skill) || !identifier(skill.id)) invalid();
  for (const key of ['name', 'description']) {
    if (typeof skill[key] !== 'string' || !skill[key].trim() || skill[key].length > 240) invalid();
  }
  const fields = [...commonFields];
  switch (skill.type) {
    case 'area':
    case 'strike':
      if (skill.target !== 'enemy') invalid();
      fields.push('damage', 'range');
      if (skill.type === 'area') fields.push('radius');
      // Metadata for the later authoritative resolver. Only the primary target
      // receives a setup status or triggers its consumption.
      if (Object.hasOwn(skill, 'appliesStatus')) {
        if (!['wet', 'stagger'].includes(skill.appliesStatus)) invalid();
        fields.push('appliesStatus', 'statusDurationMs');
      } else if (Object.hasOwn(skill, 'triggersWith')) {
        if (!['lightning', 'charged'].includes(skill.triggersWith)) invalid();
        fields.push('triggersWith');
      }
      break;
    case 'heal':
      if (!['self', 'party'].includes(skill.target)) invalid();
      fields.push('heal');
      if (skill.target === 'party') fields.push('radius');
      break;
    case 'ward':
      if (skill.target !== 'self') invalid();
      fields.push('ward', 'durationMs');
      break;
    default:
      invalid();
  }
  if (Object.keys(skill).some(key => !fields.includes(key))) invalid();
  for (const key of fields) {
    if (!Object.hasOwn(skill, key)) invalid();
    if (Object.hasOwn(numericLimits, key) && !positiveInt(skill[key], numericLimits[key])) invalid();
  }
}

const pathsByClass = {
  ranger: [
    { id: 'ranger-bowcraft', name: 'Bowcraft', starterId: 'briar-shot',
      description: 'Scatter reeds into a cluster, then pick off an isolated foe from farther away.',
      techniques: [
        { id: 'split-reed-volley', type: 'area', damage: 19, range: 4, radius: 2, cooldownMs: 14000 },
        { id: 'far-bough-shot', type: 'strike', damage: 41, range: 5, cooldownMs: 22000 },
      ] },
    { id: 'ranger-trailcare', name: 'Trail Care', starterId: 'field-dressing',
      description: 'Patch small wounds on the move or share a poultice when companions gather close.',
      techniques: [
        { id: 'trail-salve', type: 'heal', heal: 14, cooldownMs: 9000 },
        { id: 'wayside-poultice', type: 'heal', heal: 23, radius: 2, cooldownMs: 21000 },
      ] },
  ],
  knight: [
    { id: 'knight-vanguard', name: 'Vanguard', starterId: 'oathbound-strike',
      description: 'Open a close duel with a staggering blow and follow with a charged strike.',
      techniques: [
        { id: 'hilt-check', type: 'strike', damage: 21, range: 2, cooldownMs: 11000, appliesStatus: 'stagger', statusDurationMs: 6000 },
        { id: 'standard-breaker', type: 'strike', damage: 38, range: 2, cooldownMs: 18000, triggersWith: 'charged' },
      ] },
    { id: 'knight-watch', name: 'Lantern Watch', starterId: 'lantern-ward',
      description: 'Time a short guard against one blow or hold a longer watch through repeated hits.',
      techniques: [
        { id: 'shield-notch', type: 'ward', ward: 17, durationMs: 5000, cooldownMs: 10000 },
        { id: 'long-watch', type: 'ward', ward: 32, durationMs: 14000, cooldownMs: 24000 },
      ] },
  ],
  mage: [
    { id: 'mage-raincalling', name: 'Raincalling', starterId: 'arcane-pulse',
      description: 'Mark a foe with rain and bring lightning down on nearby enemies.',
      techniques: [
        { id: 'rain-script', type: 'strike', damage: 19, range: 4, cooldownMs: 11000, appliesStatus: 'wet', statusDurationMs: 6000 },
        { id: 'cloud-flash', type: 'area', damage: 24, range: 3, radius: 2, cooldownMs: 18000, triggersWith: 'lightning' },
      ] },
    { id: 'mage-starkeeping', name: 'Starkeeping', starterId: 'star-mend',
      description: 'Catch an incoming blow with starlight or save a deeper mend for after it lands.',
      techniques: [
        { id: 'star-shell', type: 'ward', ward: 19, durationMs: 7000, cooldownMs: 13000 },
        { id: 'evening-mend', type: 'heal', heal: 36, cooldownMs: 22000 },
      ] },
  ],
  bard: [
    { id: 'bard-percussion', name: 'Percussion', starterId: 'dissonant-chord',
      description: 'Break one enemy’s rhythm with a downbeat or play a crashing refrain into a crowd.',
      techniques: [
        { id: 'low-downbeat', type: 'strike', damage: 21, range: 3, cooldownMs: 11000, appliesStatus: 'stagger', statusDurationMs: 5000 },
        { id: 'crashing-refrain', type: 'area', damage: 23, range: 3, radius: 3, cooldownMs: 20000 },
      ] },
    { id: 'bard-rounds', name: 'Rounds', starterId: 'song-of-mending',
      description: 'Take a quick breath between verses, then reach a wider circle with a healing chorus.',
      techniques: [
        { id: 'singers-breath', type: 'heal', heal: 17, cooldownMs: 10000 },
        { id: 'wide-chorus', type: 'heal', heal: 23, radius: 5, cooldownMs: 23000 },
      ] },
  ],
  cleric: [
    { id: 'cleric-flamekeeping', name: 'Flamekeeping', starterId: 'dawnfire',
      description: 'Sweep light across a tight group or focus a brighter ray on a distant target.',
      techniques: [
        { id: 'candle-sweep', type: 'area', damage: 19, range: 2, radius: 2, cooldownMs: 12000 },
        { id: 'high-noon-ray', type: 'strike', damage: 37, range: 4, cooldownMs: 20000 },
      ] },
    { id: 'cleric-vigil', name: 'Vigil', starterId: 'sanctuary',
      description: 'Stay on your feet behind a brief ward and bring close companions back from deeper wounds.',
      techniques: [
        { id: 'candle-screen', type: 'ward', ward: 19, durationMs: 7000, cooldownMs: 12000 },
        { id: 'circle-of-lamps', type: 'heal', heal: 35, radius: 2, cooldownMs: 23000 },
      ] },
  ],
  wizard: [
    { id: 'wizard-weatherwriting', name: 'Weatherwriting', starterId: 'frost-circle',
      description: 'Wet the center of a distant cluster, then trace a precise bolt to its mark.',
      techniques: [
        { id: 'drizzle-ring', type: 'area', damage: 17, range: 4, radius: 2, cooldownMs: 14000, appliesStatus: 'wet', statusDurationMs: 7000 },
        { id: 'sky-glyph', type: 'strike', damage: 32, range: 5, cooldownMs: 17000, triggersWith: 'lightning' },
      ] },
    { id: 'wizard-inscription', name: 'Inscription', starterId: 'runic-ward',
      description: 'Scribble a quick defensive mark or inscribe a longer seal before danger arrives.',
      techniques: [
        { id: 'margin-mark', type: 'ward', ward: 15, durationMs: 5000, cooldownMs: 9000 },
        { id: 'layered-seal', type: 'ward', ward: 34, durationMs: 12000, cooldownMs: 24000 },
      ] },
  ],
  sorcerer: [
    { id: 'sorcerer-embercraft', name: 'Embercraft', starterId: 'cinder-burst',
      description: 'Snap a quick ember at one target or scatter banked coals into a wide cluster.',
      techniques: [
        { id: 'ember-snap', type: 'strike', damage: 23, range: 3, cooldownMs: 8000 },
        { id: 'coal-scatter', type: 'area', damage: 27, range: 3, radius: 3, cooldownMs: 21000 },
      ] },
    { id: 'sorcerer-stormcalling', name: 'Stormcalling', starterId: 'storm-lance',
      description: 'Bring a rain squall to one target and fork lightning through a tight group.',
      techniques: [
        { id: 'squall-dart', type: 'strike', damage: 22, range: 4, cooldownMs: 12000, appliesStatus: 'wet', statusDurationMs: 6000 },
        { id: 'forked-lance', type: 'area', damage: 28, range: 4, radius: 1, cooldownMs: 19000, triggersWith: 'lightning' },
      ] },
  ],
  monk: [
    { id: 'monk-riverstep', name: 'River Step', starterId: 'flurry-of-petals',
      description: 'Unbalance a foe with a low sweep and commit to a charged palm when the opening appears.',
      techniques: [
        { id: 'pebble-sweep', type: 'area', damage: 15, range: 2, radius: 1, cooldownMs: 10000, appliesStatus: 'stagger', statusDurationMs: 5000 },
        { id: 'riverstone-palm', type: 'strike', damage: 35, range: 2, cooldownMs: 16000, triggersWith: 'charged' },
      ] },
    { id: 'monk-steadybreath', name: 'Steady Breath', starterId: 'still-water',
      description: 'Brace for a coming hit, then take a measured breath to recover after a hard exchange.',
      techniques: [
        { id: 'rooted-breath', type: 'ward', ward: 16, durationMs: 6000, cooldownMs: 10000 },
        { id: 'settling-tide', type: 'heal', heal: 34, cooldownMs: 21000 },
      ] },
  ],
};

function techniquePayload(raw) {
  const name = raw.id.split('-').map(word => word[0].toUpperCase() + word.slice(1)).join(' ');
  let target = 'enemy';
  let description;
  switch (raw.type) {
    case 'strike':
      description = `Deal ${raw.damage} damage to one foe within ${raw.range} tiles.`;
      break;
    case 'area':
      description = `Target a foe within ${raw.range} tiles and deal ${raw.damage} damage within ${raw.radius} tiles of it.`;
      break;
    case 'heal':
      target = raw.radius === undefined ? 'self' : 'party';
      description = `Restore ${raw.heal} health to yourself` +
        (target === 'party' ? ` and active companions within ${raw.radius} tiles.` : '.');
      break;
    case 'ward':
      target = 'self';
      description = `Absorb up to ${raw.ward} incoming damage for ${raw.durationMs / 1000} seconds.`;
      break;
    default:
      throw new TypeError('Unknown technique type');
  }
  if (raw.appliesStatus) description += ` Mark the primary foe with ${raw.appliesStatus} for ${raw.statusDurationMs / 1000} seconds.`;
  if (raw.triggersWith) description += ` The primary hit can trigger a ${raw.triggersWith} combo.`;
  return { ...raw, name, target, description };
}

const abilitiesById = new Map();
const catalog = Object.create(null);
const usedIds = new Set(Object.values(CLASS_CATALOG).filter(c => !PLAYER_CLASS_IDS.includes(c.id))
  .flatMap(c => c.skills.map(skill => skill.id)));

function reserveId(id) {
  if (!identifier(id) || usedIds.has(id)) throw new TypeError('Invalid or duplicate combat build ID: ' + id);
  usedIds.add(id);
}

for (const classId of PLAYER_CLASS_IDS) {
  const starters = CLASS_CATALOG[classId].skills;
  const authored = pathsByClass[classId];
  if (starters.length !== 2 || authored?.length !== 2) throw new TypeError('Expected two starting skills and paths: ' + classId);
  const paths = [];
  const familiar = [];
  const techniques = [];
  for (const [index, { id: pathId, name, description, starterId, techniques: raw }] of authored.entries()) {
    if (starters[index].id !== starterId || raw.length !== 2 || !name || !description) throw new TypeError('Invalid combat path: ' + pathId);
    reserveId(pathId);
    paths.push(Object.freeze({ id: pathId, name, description, starterId }));
    const members = [starters[index], ...raw.map(techniquePayload)];
    for (const [tier, skill] of members.entries()) {
      assertSkillDefinition(skill);
      reserveId(skill.id);
      const unlock = Object.freeze({
        combatLevel: [1, 3, 7][tier], masteryAbilityId: tier ? starterId : null, masteryLevel: [1, 2, 5][tier],
      });
      const ability = Object.freeze({ ...skill, classId, pathId, unlock });
      abilitiesById.set(ability.id, ability);
      (tier ? techniques : familiar).push(ability);
    }
  }
  catalog[classId] = Object.freeze({ paths: Object.freeze(paths), abilities: Object.freeze([...familiar, ...techniques]) });
}

export const BUILD_CATALOG = Object.freeze(catalog);
export function findBuildAbility(abilityId) {
  return abilitiesById.get(abilityId) ?? null;
}
