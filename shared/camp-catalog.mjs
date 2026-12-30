export const CAMP_RULES = Object.freeze({
  placementRange: 1.6, campRange: 3, visibilityRange: 12, vacancyMs: 7_200_000,
  quietMs: 15_000, restMs: 8_000, drinkMs: 300_000, drinkLimitMs: 600_000,
});
export const CAMP_MATERIALS = Object.freeze([
  Object.freeze({ id: 'fallen-wood', name: 'Fallen wood', skillId: 'foraging', requiredLevel: 1, regrowMs: 15_000 }),
  Object.freeze({ id: 'reedcloth', name: 'Reedcloth', skillId: 'foraging', requiredLevel: 1, regrowMs: 15_000 }),
  Object.freeze({ id: 'cooked-trout-parcel', name: 'Cooked trout parcel', skillId: 'fishing', healHp: 24 }),
]);
export const CAMP_RECIPES = Object.freeze({
  fire: Object.freeze({ 'fallen-wood': 2, brookstone: 1 }),
  tent: Object.freeze({ reedcloth: 2, 'fallen-wood': 1 }),
  cook: Object.freeze({ 'brook-trout': 1, dewleaf: 1 }),
});
// Cell reservations concern other props only. Both structures remain traversable.
export function structureCells(kind, x, y) {
  if (kind === 'fire') return [{ x, y }];
  if (kind === 'tent') return [{ x, y }, { x: x + 1, y }];
  throw new Error('Unknown camp structure');
}
