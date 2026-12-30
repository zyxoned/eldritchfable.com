import { bellPassage } from './maddening-streets.mjs';
import { sameWalkingArea } from './frontier-catalog.mjs';
import { DEFAULT_REGION_ID, terrainWalkable } from './world-catalog.mjs';
import { townSolids } from './town-catalog.mjs';

export const MOTION_SPEED = 3.4;
export const MOTION_RADIUS = .22;
const MAX_STEP_SECONDS = .1;
const CONTACT_MARGIN = 1e-7;

// Footprints of the rendered tower, cottage, and raised bridge rails. Terrain
// cells remain the source for shore and region bounds. Coordinates are in tiles.
const SCENE_UNIT = 1.8;
const gladeSolids = [
  { x: 5, y: 8.9, width: 4.95, depth: 5.38 },
  { x: 5.5, y: 15.5, width: 3.8, depth: 3.43 },
  ...[-1, 1].map(side => ({ x: 5, y: 12 + side * 2.74 / SCENE_UNIT, width: 6.7, depth: .39 })),
].map(({ x, y, width, depth }) => ({
  left: x - width / (2 * SCENE_UNIT), right: x + width / (2 * SCENE_UNIT),
  top: y - depth / (2 * SCENE_UNIT), bottom: y + depth / (2 * SCENE_UNIT),
}));
const footprints = new Map();

export function motionAxes(x, y) {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return { x: 0, y: 0 };
  const scale = Math.max(1, Math.abs(x), Math.abs(y));
  const nx = x / scale, ny = y / scale;
  const length = Math.hypot(nx, ny);
  const divisor = Math.max(1 / scale, length);
  return { x: nx / divisor, y: ny / divisor };
}

function sceneSolids(regionId) {
  if (!footprints.has(regionId)) {
    const town = townSolids(regionId).map(solid => solid.footprint);
    footprints.set(regionId, regionId === DEFAULT_REGION_ID ? [...gladeSolids,...town] : town);
  }
  return footprints.get(regionId);
}

function finitePoint(point) {
  return Number.isFinite(point?.x) && Number.isFinite(point?.y);
}

function nearbyObstacles(regionId, from, to) {
  const left = Math.min(from.x, to.x) - MOTION_RADIUS;
  const right = Math.max(from.x, to.x) + MOTION_RADIUS;
  const top = Math.min(from.y, to.y) - MOTION_RADIUS;
  const bottom = Math.max(from.y, to.y) + MOTION_RADIUS;
  const obstacles = [];
  for (let y = Math.round(top); y <= Math.round(bottom); y++) {
    for (let x = Math.round(left); x <= Math.round(right); x++) {
      if (!terrainWalkable(regionId, x, y)) obstacles.push({ left: x - .5, right: x + .5, top: y - .5, bottom: y + .5 });
    }
  }
  for (const box of sceneSolids(regionId)) {
    if (left <= box.right && right >= box.left && top <= box.bottom && bottom >= box.top) obstacles.push(box);
  }
  return obstacles;
}

export function motionWalkable(regionId, position) {
  if (!finitePoint(position) || !terrainWalkable(regionId, Math.round(position.x), Math.round(position.y))) return false;
  return nearbyObstacles(regionId, position, position).every(({ left, right, top, bottom }) => {
    const dx = Math.max(left - position.x, position.x - right, 0);
    const dy = Math.max(top - position.y, position.y - bottom, 0);
    return dx * dx + dy * dy > MOTION_RADIUS * MOTION_RADIUS;
  });
}

function rectangleContact({ x, y }, dx, dy, left, right, top, bottom) {
  if ((!dx && (x < left || x > right)) || (!dy && (y < top || y > bottom))) return Infinity;
  const enter = Math.max(0, dx ? ((dx > 0 ? left : right) - x) / dx : -Infinity,
    dy ? ((dy > 0 ? top : bottom) - y) / dy : -Infinity);
  const exit = Math.min(1, dx ? ((dx > 0 ? right : left) - x) / dx : Infinity,
    dy ? ((dy > 0 ? bottom : top) - y) / dy : Infinity);
  return enter <= exit ? enter : Infinity;
}

function circleContact(from, dx, dy, x, y) {
  const ox = from.x - x, oy = from.y - y;
  const dot = ox * dx + oy * dy;
  if (dot >= 0) return Infinity;
  const lengthSquared = dx * dx + dy * dy;
  const discriminant = dot * dot - lengthSquared * (ox * ox + oy * oy - MOTION_RADIUS * MOTION_RADIUS);
  if (discriminant < 0) return Infinity;
  return (-dot - Math.sqrt(discriminant)) / lengthSquared;
}

function sweep(regionId, from, dx, dy) {
  if (!dx && !dy) return from;
  const to = { x: from.x + dx, y: from.y + dy };
  if (to.x === from.x && to.y === from.y) return from;
  let contact = Infinity;
  // Inflating a box by the hero radius yields two strips and four round ends.
  for (const { left, right, top, bottom } of nearbyObstacles(regionId, from, to)) {
    contact = Math.min(contact,
      rectangleContact(from, dx, dy, left - MOTION_RADIUS, right + MOTION_RADIUS, top, bottom),
      rectangleContact(from, dx, dy, left, right, top - MOTION_RADIUS, bottom + MOTION_RADIUS),
      circleContact(from, dx, dy, left, top), circleContact(from, dx, dy, right, top),
      circleContact(from, dx, dy, left, bottom), circleContact(from, dx, dy, right, bottom));
  }
  if (contact > 1) return to;
  const travel = Math.max(0, contact - CONTACT_MARGIN);
  return { x: from.x + dx * travel, y: from.y + dy * travel };
}

export function motionPathClear(regionId, from, to, bellPhase) {
  if (bellPassage(regionId,from,to,bellPhase) !== to) return false;
  if (!motionWalkable(regionId, from) || !motionWalkable(regionId, to)) return false;
  const end = sweep(regionId, from, to.x - from.x, to.y - from.y);
  return Math.hypot(end.x - to.x, end.y - to.y) < 1e-9;
}

/** Continuous input in tile units. Rolls along walls without snapping to their cells. */
export function stepMotion(regionId, position, axes, seconds, bellPhase) {
  if (!Number.isFinite(seconds) || seconds <= 0) return position;
  const input = motionAxes(axes?.x, axes?.y);
  if ((!input.x && !input.y) || !motionWalkable(regionId, position)) return position;
  const distance = Math.min(seconds, MAX_STEP_SECONDS) * MOTION_SPEED;
  let dx = input.x * distance;
  const dy = input.y * distance;
  if (bellPhase!==undefined) {
    const target={x:position.x+dx,y:position.y+dy};
    const end=bellPassage(regionId,position,target,bellPhase);
    if (end!==target) dx=end.x-position.x;
  }
  const resolved = sweep(regionId, position, dx, dy);
  if (resolved.x === position.x + dx && resolved.y === position.y + dy) return resolved;

  // Sweep the remaining components individually to slide along the contact.
  const alongX = sweep(regionId, resolved, position.x + dx - resolved.x, 0);
  return sweep(regionId, alongX, 0, position.y + dy - resolved.y);
}

/** Scene walls and the gaps between separate walking areas break line of sight. */
export function motionLineClear(regionId, from, to) {
  if (!finitePoint(from) || !finitePoint(to) || !sameWalkingArea(regionId, from, to)) return false;
  return sceneSolids(regionId).every(({ left, right, top, bottom }) =>
    rectangleContact(from, to.x - from.x, to.y - from.y, left, right, top, bottom) === Infinity);
}
