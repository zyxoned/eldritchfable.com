export const GLADE = {
  id: 'glade', name: 'Whispering Glade', subtitle: 'Lantern Rest by the brook', theme: 'forest', width: 30, height: 22,
  description: 'The inn stands south of the common fire. Follow the road west to the brook bridge, or take it east with the carts bound for Amber Reach.',
  refuge: { id: 'glade-refuge', name: 'Lantern Rest', x: 11, y: 15, radius: 1.6 },
  spawn: { x: 10, y: 13 }, shrine: { x: 24, y: 5 },
  crystals: [{ id: 'moon', x: 7, y: 5 }, { id: 'fern', x: 24, y: 15 }, { id: 'brook', x: 18, y: 17 }],
  enemies: [{ id: 'bramble', x: 17, y: 8 }, { id: 'thistle', x: 21, y: 13 }, { id: 'briar', x: 13, y: 5 }, { id: 'sprig', x: 26, y: 10 }],
  exits: [{ id: 'east-trail', name: 'Trail to Amber Reach', x: 28, y: 13, to: 'amberReach', arrival: { x: 2, y: 13 } }],
};

export function gladeTile(x, y) {
  const river = x >= 3 + Math.floor(y / 7) && x <= 5 + Math.floor(y / 7);
  if (river && y >= 11 && y <= 13) return 'bridge';
  if (river) return 'water';
  if ((y >= 12 && y <= 13 && x < 23) || (x >= 22 && x <= 23 && y > 4 && y < 14)) return 'path';
  return 'grass';
}
