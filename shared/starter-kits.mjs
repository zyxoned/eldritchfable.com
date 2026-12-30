import { CAMP_RECIPES } from './camp-catalog.mjs';

const campMaterials = { ...CAMP_RECIPES.fire };
for (const [id, quantity] of Object.entries(CAMP_RECIPES.tent)) {
  campMaterials[id] = (campMaterials[id] || 0) + quantity;
}

export const STARTER_KITS = Object.freeze([
  { id: 'gear', name: 'General gear', description: 'A Trail Hood and Moss Path Boots.', equipment: ['trail-hood','moss-path-boots'] },
  { id: 'camp', name: 'Camp supplies', description: 'Materials to build one campfire and one tent.', materials: campMaterials },
  { id: 'rope', name: 'Rope', description: 'Equip a coiled rope in your offhand for +1 armor.', equipment: ['trail-rope'] },
  { id: 'lesser-potions', name: 'Two lesser health potions', description: 'Two potions that each restore up to 12 HP.', materials: { 'lesser-health-potion': 2 } },
  { id: 'health-potion', name: 'Potion of health', description: 'One potion that restores up to 24 HP.', materials: { 'potion-of-health': 1 } },
].map(kit => Object.freeze({ ...kit, ...(kit.equipment && { equipment:Object.freeze(kit.equipment) }),
  ...(kit.materials && { materials:Object.freeze(kit.materials) }) })));

export const STARTER_POTIONS = Object.freeze([
  Object.freeze({ id: 'lesser-health-potion', name: 'Lesser health potion', healHp: 12 }),
  Object.freeze({ id: 'potion-of-health', name: 'Potion of health', healHp: 24 }),
]);
