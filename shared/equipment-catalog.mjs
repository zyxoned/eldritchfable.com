// Public game definitions. Starter descriptors reference only explicitly selected Common items.
function deepFreeze(value) {
  for (const child of Object.values(value)) {
    if (child && typeof child === 'object' && !Object.isFrozen(child)) deepFreeze(child);
  }
  return Object.freeze(value);
}

export const EQUIPMENT_SLOTS = deepFreeze([
  { id: 'weapon', label: 'Weapon' },
  { id: 'armor', label: 'Armor' },
  { id: 'relic', label: 'Relic' },
  { id: 'offhand', label: 'Offhand' },
  { id: 'head', label: 'Head' },
  { id: 'hands', label: 'Hands' },
  { id: 'legs', label: 'Legs' },
  { id: 'feet', label: 'Feet' },
  { id: 'ring1', label: 'Ring 1' },
  { id: 'ring2', label: 'Ring 2' },
]);

export const ITEM_RARITIES = Object.freeze(['Common', 'Uncommon', 'Rare', 'Legendary', 'Unique']);

const starterImplements = [
  ['ranger', 'worn-shortbow', 'Worn Shortbow', 2],
  ['knight', 'worn-practice-sword', 'Worn Practice Sword', 2],
  ['mage', 'worn-wand', 'Worn Wand', 2],
  ['bard', 'worn-lute', 'Worn Lute', 1],
  ['cleric', 'worn-mace', 'Worn Mace', 2],
  ['wizard', 'worn-staff', 'Worn Staff', 2],
  ['sorcerer', 'worn-focus', 'Worn Focus', 2],
];

export const STARTER_WEAPON_IDS = Object.freeze(Object.fromEntries(
  starterImplements.map(([classId, id]) => [classId, id]),
));

export const EQUIPMENT_CATALOG = deepFreeze([
  { id: 'worn-clothes', name: 'Worn Clothes', slot: 'armor', rarity: 'Common', flatStats: {}, socketCount: 0 },
  ...starterImplements.map(([classId, id, name, damage]) => ({
    id, name, slot: 'weapon', rarity: 'Common', classIds: [classId], flatStats: { damage }, socketCount: 0,
  })),
  {
    id: 'lantern-watch-sword', name: 'Lantern Watch Sword', slot: 'weapon', rarity: 'Uncommon',
    classIds: ['knight'], flatStats: { damage: 6 }, socketCount: 2,
  },
  { id: 'resonant-bracer', name: 'Resonant Bracer', slot: 'hands', rarity: 'Rare', flatStats: { armor: 2 }, socketCount: 0 },
  { id: 'journeyer-coat', name: 'Journeyer Coat', slot: 'armor', rarity: 'Uncommon', flatStats: { armor: 2 }, socketCount: 1 },
  { id: 'waystone-relic', name: 'Waystone Relic', slot: 'relic', rarity: 'Rare', flatStats: { maxHp: 3 }, socketCount: 2 },
  {
    id: 'watch-buckler', name: 'Watch Buckler', slot: 'offhand', rarity: 'Common',
    classIds: ['knight', 'cleric'], flatStats: { ward: 2 }, socketCount: 0,
  },
  { id: 'trail-rope', name: 'Coiled Rope', slot: 'offhand', rarity: 'Common', flatStats: { armor: 1 }, socketCount: 0 },
  { id: 'trail-hood', name: 'Trail Hood', slot: 'head', rarity: 'Common', flatStats: { armor: 1 }, socketCount: 0 },
  { id: 'stitchwork-gloves', name: 'Stitchwork Gloves', slot: 'hands', rarity: 'Common', flatStats: { maxHp: 1 }, socketCount: 0 },
  { id: 'travel-breeches', name: 'Travel Breeches', slot: 'legs', rarity: 'Common', flatStats: { armor: 1 }, socketCount: 0 },
  { id: 'moss-path-boots', name: 'Moss Path Boots', slot: 'feet', rarity: 'Common', flatStats: { maxHp: 1 }, socketCount: 0 },
  { id: 'copper-loop', name: 'Copper Loop', slot: 'ring', rarity: 'Common', flatStats: { armor: 1 }, socketCount: 0 },
  { id: 'wayfarers-band', name: 'Wayfarer’s Band', slot: 'ring', rarity: 'Legendary', flatStats: { maxHp: 4 }, socketCount: 1 },
  { id: 'last-ferry-reed', name: 'The Last Ferry Reed', slot: 'weapon', rarity: 'Unique',
    classIds: ['ranger'], flatStats: { damage: 3 }, socketCount: 1 },
  { id: 'siltglass-prism', name: 'Siltglass Prism', slot: 'relic', rarity: 'Unique',
    classIds: ['mage'], flatStats: { maxHp: 4 }, socketCount: 2 },
  { id: 'unwritten-margin', name: 'The Unwritten Margin', slot: 'relic', rarity: 'Unique',
    classIds: ['wizard'], flatStats: { damage: 2 }, socketCount: 1 },
  { id: 'cinder-without-ash', name: 'Cinder Without Ash', slot: 'ring', rarity: 'Unique',
    classIds: ['sorcerer'], flatStats: { damage: 2 }, socketCount: 1 },
  { id: 'still-bell', name: 'The Still Bell', slot: 'offhand', rarity: 'Unique',
    classIds: ['monk'], flatStats: { armor: 2 }, socketCount: 1 },
  // Named world definition for a ward build.
  {
    id: 'lamplighters-guard', name: 'Lamplighter’s Guard', slot: 'offhand', rarity: 'Unique',
    classIds: ['knight', 'cleric'], flatStats: { ward: 4 }, socketCount: 1,
  },
].map(item => ({ kind: 'equipment', ...item })));

export const GEM_CATALOG = deepFreeze([
  { id: 'red-quartz', name: 'Red Quartz', rarity: 'Common', bonusBasisPoints: { damage: 100 } },
  { id: 'fire-agate', name: 'Fire Agate', rarity: 'Uncommon', bonusBasisPoints: { damage: 200 } },
  { id: 'green-jasper', name: 'Green Jasper', rarity: 'Uncommon', bonusBasisPoints: { armor: 200 } },
  { id: 'dawn-garnet', name: 'Dawn Garnet', rarity: 'Rare', bonusBasisPoints: { damage: 300 } },
  { id: 'blue-spinel', name: 'Blue Spinel', rarity: 'Legendary', bonusBasisPoints: { ward: 300 } },
  { id: 'chorus-heart', name: 'Chorus Heart', rarity: 'Unique', bonusBasisPoints: { healing: 300 } },
].map(gem => ({ kind: 'gem', ...gem })));

const equipmentById = new Map(EQUIPMENT_CATALOG.map(item => [item.id, item]));
const gemsById = new Map(GEM_CATALOG.map(gem => [gem.id, gem]));

export const getEquipmentDefinition = id => equipmentById.get(id);
export const getGemDefinition = id => gemsById.get(id);
