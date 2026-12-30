import { LANDMARKS } from './exploration-catalog.mjs';
import { REGIONS, regionTile } from './world-catalog.mjs';

// Only permanent crossings can be painted into a bitmap shared by every hero.
export function staticFrontierGate(exit) {
  return exit.crossing !== 'rift' && exit.crossing !== 'ferry';
}

// Fingerprint the inputs that can move a bank, road, relic or gate in this image.
export function frontierPlateSignature(sheet) {
  const [west, north, east, south] = sheet.bounds;
  const contains = point => point.x >= west && point.x < east && point.y >= north && point.y < south;
  const symbols = { grass: '.', path: ':', barrier: '#', water: '~', bridge: '=' };
  const rows = [];
  for (let y = north; y < south; y++) {
    let row = '';
    for (let x = west; x < east; x++) row += symbols[regionTile(sheet.regionId, x, y)];
    rows.push(row);
  }
  const relics = LANDMARKS.filter(p => p.regionId === sheet.regionId && contains(p)).map(p => [p.id,p.x,p.y]);
  const gates = REGIONS[sheet.regionId].exits.filter(g => contains(g) && staticFrontierGate(g)).map(g => [g.id,g.x,g.y,g.crossing]);
  const recipe = JSON.stringify([sheet.id,sheet.terrain,sheet.bounds,sheet.roads,sheet.trails,rows,relics,gates]);
  let hash = 2166136261;
  for (let i = 0; i < recipe.length; i++) hash = Math.imul(hash ^ recipe.charCodeAt(i), 16777619);
  return (hash >>> 0).toString(16).padStart(8, '0');
}
