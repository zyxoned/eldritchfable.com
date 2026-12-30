import { CAMP_RULES } from './camp-catalog.mjs';
import { TOWN_BUILDINGS } from './town-catalog.mjs';
import { REGIONS } from './world-catalog.mjs';

export const offersLodging = place => place?.kind === 'inn' || place?.lodging === true;

// Old roadside hearth IDs are written into active rests and action receipts.
// An inn built at that hearth continues to serve exactly the same source.
const byBuilding = new Map();
const byRegion = new Map();
for (const region of Object.values(REGIONS)) {
  const refuges = region.refuge ? [region.refuge] : [];
  for (const building of TOWN_BUILDINGS.filter(place => place.regionId === region.id && offersLodging(place))) {
    const { x, y } = building.door;
    let refuge = refuges.find(place => place.x === x && place.y === y);
    if (!refuge) {
      refuge = Object.freeze({ id: building.id, name: building.name, x, y, radius: CAMP_RULES.placementRange });
      refuges.push(refuge);
    }
    byBuilding.set(building.id, refuge);
  }
  byRegion.set(region.id, Object.freeze(refuges));
}

export const townRefuge = buildingId => byBuilding.get(buildingId) ?? null;
export const regionRefuges = regionId => byRegion.get(regionId) ?? [];
