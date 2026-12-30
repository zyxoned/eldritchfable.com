import { GLADE, gladeTile } from './glade-terrain.mjs';
import { frontierDistrictAt, frontierExitsFor, frontierTile } from './frontier-catalog.mjs';
import { townWallAt } from './town-catalog.mjs';

// Original public setting. Region travel never changes party membership or wallets.
export const DEFAULT_REGION_ID = 'glade';
export const KNELLWATER_MARSH = Object.freeze({
  id: 'knellwater-marsh', name: 'Knellwater Marsh', regionId: 'mistHarbor', minX: 29,
});

// Rows start at x=29, where the old harbor ended. The upper and lower timber
// crossings each lead to the bell hummock. A second creek separates the ferry bank.
const marshRows = [
  '~~~~~~~~~~~~~~~',
  '~~~~~..~~~.~~~~',
  '~~~~....~...~~~',
  '~~~....~~....~~',
  '~~~....~......~',
  '~~~...~~......~',
  '===:::.~......~',
  '~~~..:.~......~',
  '~~~..:..~....~~',
  '~~...::::=::..~',
  '~~~..:...~~:..~',
  '~~~..:...~~:.~~',
  '~~...:::.~~:..~',
  '~~...:...~.:..~',
  '~~~..:..~~.:..~',
  '~~...:.~~..:..~',
  '===::::==:::..~',
  '~~~.....~.::..~',
  '~~~~....~..:.~~',
  '~~~~~..~~~...~~',
  '~~~~~~~~~~~.~~~',
  '~~~~~~~~~~~~~~~',
];
const marshTerrain = { '~': 'water', '.': 'grass', ':': 'path', '=': 'bridge' };

export const REGIONS = Object.freeze({
  glade: GLADE,
  amberReach: {
    id: 'amberReach', name: 'Amber Reach', subtitle: 'Sunlit ridges and forgotten watchstones', theme: 'highlands', width: 55, height: 45,
    description: 'A long trade road crosses the gold-grass uplands. Take the coastal steps to Mist Harbor, or follow the cart ruts southeast to the Knellwater ferry.',
    refuge: { id: 'amberReach-refuge', name: 'Waystone Shelter', x: 21, y: 5, radius: 1.6 },
    spawn: { x: 10, y: 13 }, shrine: { x: 23, y: 5 }, crystals: [],
    enemies: [{ id: 'amberReach:ridge', x: 17, y: 8 }, { id: 'amberReach:stone', x: 21, y: 13 }, { id: 'amberReach:heather', x: 13, y: 5 }, { id: 'amberReach:watch', x: 26, y: 10 }],
    exits: [
      { id: 'west-trail', name: 'Trail to Whispering Glade', x: 1, y: 13, to: 'glade', arrival: { x: 27, y: 13 } },
      { id: 'coastal-steps', name: 'Steps to Mist Harbor', x: 28, y: 13, to: 'mistHarbor', arrival: { x: 2, y: 13 } },
      { id: 'knellwater-ferry', name: 'Ferry to Knellwater Marsh', x: 24, y: 18, to: 'mistHarbor', arrival: { x: 39, y: 17 } },
      ...frontierExitsFor('amberReach'),
    ],
  },
  mistHarbor: {
    id: 'mistHarbor', name: 'Mist Harbor', subtitle: 'Salt gardens and tidal marsh', theme: 'coast', width: 69, height: 45,
    description: 'East of the salt gardens, two timber walks cross Knellwater Marsh. A ferry works the far bank when its bell can be heard.',
    refuge: { id: 'mistHarbor-refuge', name: 'Shorelight Inn', x: 11, y: 15, radius: 1.6 },
    spawn: { x: 10, y: 13 }, shrine: { x: 24, y: 5 }, crystals: [],
    enemies: [{ id: 'mistHarbor:reed', x: 17, y: 8 }, { id: 'mistHarbor:salt', x: 21, y: 13 }, { id: 'mistHarbor:tide', x: 13, y: 5 }, { id: 'mistHarbor:kelp', x: 26, y: 10 }],
    exits: [
      { id: 'ridge-steps', name: 'Steps to Amber Reach', x: 1, y: 13, to: 'amberReach', arrival: { x: 27, y: 13 } },
      { id: 'amber-ferry', name: 'Ferry to Amber Reach', x: 40, y: 18, to: 'amberReach', arrival: { x: 23, y: 18 } },
      { id: 'harbor-freight-scow', name: 'Ship freight to Knellwater quay', crossing: 'ship', x: 16, y: 18,
        to: 'mistHarbor', arrival: { x: 39, y: 16 } },
      { id: 'marsh-freight-scow', name: 'Ship freight to Shorelight slip', crossing: 'ship', x: 39, y: 15,
        to: 'mistHarbor', arrival: { x: 16, y: 17 } },
      ...frontierExitsFor('mistHarbor'),
    ],
  },
});
export const regionById = id => REGIONS[id] || REGIONS[DEFAULT_REGION_ID];
export function districtAt(regionId, x, y) {
  if (regionId === 'mistHarbor' && x >= KNELLWATER_MARSH.minX && x < 44 && y >= 0 && y < 22) return KNELLWATER_MARSH;
  return frontierDistrictAt(regionId, x, y);
}

const mainlandWidths = { amberReach: 30, mistHarbor: 44 };
export function regionTile(regionId, x, y) {
  const mainlandWidth = mainlandWidths[regionId];
  if (mainlandWidth && (x >= mainlandWidth || y >= 22)) return frontierTile(regionId, x, y);
  if (regionId === 'amberReach') {
    if (x === 24 && y >= 13 && y <= 18 || y === 18 && x >= 24 && x <= 28) return 'path';
    if (y === 9 && x >= 4 && x <= 10) return 'water';
    if (y >= 12 && y <= 13 || x >= 22 && x <= 23 && y > 4 && y < 14) return 'path';
    return 'grass';
  }
  if (regionId === 'mistHarbor') {
    if (x >= KNELLWATER_MARSH.minX) return marshTerrain[marshRows[y]?.[x - KNELLWATER_MARSH.minX]] ?? 'water';
    if (y === 6 && x >= 23 && x <= 28 || y === 16 && x >= 15 && x <= 28) return 'path';
    if (y >= 17 && x >= 7 && x <= 25) return x >= 14 && x <= 16 ? 'bridge' : 'water';
    if (y >= 12 && y <= 13 || x >= 22 && x <= 23 && y > 4 && y < 14) return 'path';
    return 'grass';
  }
  return gladeTile(x, y);
}
export function terrainWalkable(regionId, x, y) {
  const region = regionById(regionId);
  if (!Number.isInteger(x) || !Number.isInteger(y) || x < 1 || y < 1 || x >= region.width - 1 || y >= region.height - 1) return false;
  // Keep the original decorated edge cells impassable on the expanded canvas.
  const mainlandWidth = mainlandWidths[region.id];
  if (mainlandWidth && x < mainlandWidth && y < 22 && (x === mainlandWidth-1 || y === 21)) return false;
  const tile = regionTile(region.id, x, y);
  return tile !== 'water' && tile !== 'barrier';
}

// Grid navigation uses cell centers. Continuous motion checks the exact wall bounds.
export function regionWalkable(regionId, x, y) {
  return terrainWalkable(regionId, x, y) && !townWallAt(regionId, { x, y });
}
