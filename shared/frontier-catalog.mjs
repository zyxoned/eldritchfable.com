import { ECHO_BELLS } from './echo-ferry.mjs';

// Each plate is an isolated walking area in an existing persistent outdoor region.
// Paths use world coordinates; ellipse centers below use offsets from the plate corner.
export const FRONTIER_DISTRICTS = [
  {
    id: 'siltglass-desert', name: 'Siltglass Desert', regionId: 'mistHarbor', terrain: 'desert', bounds: [44, 0, 68, 22],
    description: 'Camel bells carry across a bed of salt. Caravans water at the buried cistern before climbing toward Rimeback Pass.',
    ground: 'grass', features: [
      ['barrier', 8, 3, 5, 2], ['water', 6, 7, 3, 2], ['barrier', 19, 13, 3, 4],
      ['water', 10, 18, 3, 1], ['barrier', 2, 19, 3, 3], ['barrier', 22, 2, 3, 2], ['water', 7, 5, 1, 1],
    ],
    roads: [[[45,12],[54,12],[54,8],[59,8],[59,5],[64,5]], [[47,17],[51,17],[51,12]]],
    trails: [[[54,12],[59,12],[59,8]], [[51,17],[59,17],[59,12]]],
  },
  {
    id: 'rimeback-pass', name: 'Rimeback Pass', regionId: 'amberReach', terrain: 'mountain', bounds: [30, 0, 54, 22],
    description: 'A mule track climbs through slate bowls to a broken watch. Warm ash blows uphill from a split in the rock.',
    ground: 'barrier', features: [
      ['grass', 5, 15, 6, 4], ['grass', 9, 11, 4, 5], ['grass', 15, 8, 5, 3],
      ['grass', 18, 5, 3, 3], ['grass', 5, 8, 3, 2], ['water', 11, 15, 2, 1], ['barrier', 14, 9, 2, 1],
    ],
    roads: [[[31,15],[38,15],[38,11],[44,11],[44,7],[47,7],[47,6],[48,6]]],
    trails: [[[35,15],[35,9],[41,9],[41,7],[44,7]], [[38,15],[42,15],[42,11]]],
  },
  {
    id: 'pale-sound', name: 'The Pale Sound', regionId: 'amberReach', terrain: 'ocean', bounds: [0, 23, 24, 43],
    description: 'The packet waits at a reef harbor. A chain of lashed barges crosses black water to the eastern salt lighter.',
    ground: 'water', features: [
      ['grass', 6, 10, 4, 3], ['grass', 16, 5, 4, 3], ['grass', 16, 14, 5, 4],
      ['water', 5, 12, .8, .8], ['barrier', 20, 6, 1.5, 1.5],
    ],
    roads: [[[3,33],[11,33],[11,29],[17,29],[17,28],[18,28]]],
    trails: [[[8,33],[8,36],[15,36],[15,29]]],
  },
  {
    id: 'underworld', name: 'The Underdark', regionId: 'mistHarbor', terrain: 'underworld', bounds: [0, 24, 24, 44],
    description: 'Stone steps descend into a flooded burial hall. A procession has worn the ash smooth between the rift and the buried gate.',
    ground: 'barrier', features: [
      ['grass', 5, 10, 5, 3], ['grass', 10, 9, 4, 5], ['grass', 17, 6, 5, 4],
      ['grass', 16, 12, 4, 3], ['water', 13, 11, 2, 7], ['barrier', 6, 9, 1, 1],
    ],
    roads: [[[2,34],[9,34],[9,31],[15,31],[15,29],[19,29],[19,28],[20,28]]],
    trails: [[[9,34],[17,34],[17,29],[15,29]]],
  },
  {
    id: 'maddening', name: 'The Maddening', regionId: 'amberReach', terrain: 'mythos', bounds: [30, 24, 54, 44],
    description: 'Rain rises through the broken square in Cthulhu’s realm. The white lantern throws a shadow toward each of the two gates.',
    ground: 'barrier', features: [
      ['grass', 5, 10, 4, 3], ['grass', 10, 6, 4, 2], ['grass', 15, 7, 3, 3],
      ['grass', 17, 13, 4, 2], ['grass', 10, 15, 3, 2], ['grass', 17, 3, 3, 1],
    ],
    roads: [[[32,34],[38,34],[38,30],[44,30],[44,37],[50,37]]],
    trails: [[[38,34],[38,39],[46,39],[46,37]], [[41,30],[41,27],[48,27],[48,33],[44,33]]],
  },
];

export function frontierDistrictAt(regionId, x, y) {
  return FRONTIER_DISTRICTS.find(district => {
    const [west, north, east, south] = district.bounds;
    return district.regionId === regionId && x >= west && x <= east && y >= north && y <= south;
  }) ?? null;
}

// Original coast and marsh form one continuous landmass. Frontier plates require a crossing.
export function sameWalkingArea(regionId, a, b) {
  if (regionId !== 'mistHarbor' && regionId !== 'amberReach') return true;
  return frontierDistrictAt(regionId,a.x,a.y) === frontierDistrictAt(regionId,b.x,b.y);
}

function bakeTerrain(district) {
  const [west, north, east, south] = district.bounds;
  const rows = Array.from({length: south - north + 1}, (_, y) =>
    Array.from({length: east - west + 1}, (_, x) => {
      if (!x || !y || x === east-west || y === south-north) return 'barrier';
      let tile = district.ground;
      for (const [material, cx, cy, rx, ry] of district.features) {
        if (((x-cx)/rx)**2 + ((y-cy)/ry)**2 <= 1) tile = material;
      }
      return tile;
    }));
  // Both layers describe the routes drawn on the atlas. Water crossings and the
  // broken square's suspended spans have genuine walkable, non-campable decks.
  for (const line of [...district.roads, ...district.trails]) {
    for (let i = 1; i < line.length; i++) {
      const [sx, sy] = line[i-1], [ex, ey] = line[i];
      if (sx !== ex && sy !== ey) throw new Error('Frontier roads must follow grid axes');
      for (let n = 0; n <= Math.abs(ex-sx) + Math.abs(ey-sy); n++) {
        const x = sx + n*Math.sign(ex-sx) - west, y = sy + n*Math.sign(ey-sy) - north;
        const tile = rows[y][x];
        rows[y][x] = tile === 'water' || tile === 'bridge' || (district.terrain === 'mythos' && tile === 'barrier') ? 'bridge' : 'path';
      }
    }
  }
  return rows;
}

const terrainById = new Map(FRONTIER_DISTRICTS.map(district => [district.id, bakeTerrain(district)]));
export function frontierTile(regionId, x, y) {
  const district = frontierDistrictAt(regionId, x, y);
  if (!district) return 'barrier';
  return terrainById.get(district.id)[y-district.bounds[1]]?.[x-district.bounds[0]] ?? 'barrier';
}

// An endpoint's landing is the safe cell just inside the same shore or gate.
// Pairing endpoints here makes both directions use the same declaration.
const amber = 'amberReach', mist = 'mistHarbor';
const passages = [
  ['caravan', [amber,'salt-caravan','Take the salt caravan to Siltglass',25,7,24,7],
              [mist,'prairie-caravan','Ride the caravan to Amber Reach',45,12,46,12]],
  ['trail', [mist,'rimeback-ascent','Climb the mule track to Rimeback Pass',64,5,63,5],
            [amber,'salt-descent','Descend the mule track to Siltglass',31,15,32,15]],
  ['ship', [mist,'sound-packet','Board the packet to the Pale Sound',15,19,15,18],
           [amber,'harbor-packet','Sail the packet to Mist Harbor',3,33,4,33]],
  ['ship', [amber,'salt-lighter','Sail the lighter to the salt flats',18,28,17,28],
           [mist,'sound-lighter','Board the lighter to the Pale Sound',47,17,48,17]],
  ['rift', [amber,'ash-rift','Step through the ash rift to the Underdark',48,6,47,6],
           [mist,'rime-rift','Step through the ash rift to Rimeback Pass',2,34,3,34]],
  ['rift', [mist,'buried-gate','Enter the buried gate to the Maddening',20,28,19,28],
           [amber,'grave-gate','Return through the gate to the Underdark',32,34,33,34]],
  ['rift', [amber,'mirror-threshold','Cross the reflected threshold',12,8,12,7],
           [amber,'dry-doorway','Walk through the dry doorway to the upland pool',44,30,44,31]],
  ['rift', [mist,'white-rift','Pass the white lantern into the Maddening',36,12,35,12],
           [amber,'bell-rift','Follow the bell back to Knellwater Marsh',50,37,49,37]],
];

export function frontierExitsFor(regionId) {
  const bells=regionId===mist ? ECHO_BELLS.map(bell=>({...bell,to:mist,crossing:'ferry',directions:'Ring the bronze bell at the river steps. Companions at this landing can board together before the skiff casts off.'})) : [];
  return bells.concat(passages.flatMap(([crossing, left, right]) =>
    [[left, right], [right, left]].filter(([source]) => source[0] === regionId).map(([source, dest]) => {
      const [, id, name, x, y] = source;
      return {id, name, x, y, to: dest[0], arrival: {x: dest[5], y: dest[6]}, crossing};
    })));
}
