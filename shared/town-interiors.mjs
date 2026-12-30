import { STILLROOM_FLOOR, STILLROOM_RESIDENT_ANCHORS } from './stillroom-floor.mjs';

// Interior map coordinates are metres on the floor. y is the Three.js Z axis.
const point = (x, y) => Object.freeze({x, y});
const fixture = (id, left, top, right, bottom) => Object.freeze({id, left, top, right, bottom});

export const LANTERN_INN = Object.freeze({
  id: 'lantern-rest-inn', width: 18, depth: 14,
  spawn: point(9, 12.4),
  anchors: Object.freeze({
    door: point(9, 13.4), bar: point(14.7, 5.2), hearth: point(3.1, 4.4),
    ledger: point(12.8, 6), bed: point(15.3, 9.4),
  }),
  obstacles: Object.freeze([
    fixture('hearth', .35, 2.35, 2.1, 5.95), fixture('bar', 11.2, 2.35, 17.2, 4.05),
    fixture('long-table', 3.4, 7.25, 6.65, 8.9), fixture('beds', 16.15, 8.15, 17.6, 11.15),
    fixture('ledger', 12, 4.1, 13.55, 5.12),
  ]),
});
export const INTERIOR_SPEED = 5;
export const INTERIOR_STRIDE = 1.25;
export const INTERIOR_REACH = 1.5;
const radius = .25;
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
// Clip the whole swept segment against each furniture footprint. A diagonal
// cannot slip through a corner between two individually valid endpoints.
function hitsRectangle(a, b, r) {
  let near = 0, far = 1;
  for (const [start, end, low, high] of [[a.x,b.x,r.left,r.right],[a.y,b.y,r.top,r.bottom]]) {
    const delta = end - start;
    if (delta === 0) {
      if (start < low || start > high) return false;
    } else {
      const t0 = (low - start) / delta, t1 = (high - start) / delta;
      near = Math.max(near, Math.min(t0,t1));
      far = Math.min(far, Math.max(t0,t1));
      if (near > far) return false;
    }
  }
  return true;
}

function navigationFor(floor) {
  const boundaries = floor.obstacles.map(r => ({
    left: r.left - radius, right: r.right + radius, top: r.top - radius, bottom: r.bottom + radius,
  }));

  function interiorWalkable(p) {
    return !!p && Number.isFinite(p.x) && Number.isFinite(p.y) &&
      p.x >= radius && p.y >= radius && p.x <= floor.width - radius && p.y <= floor.depth - radius &&
      !boundaries.some(r => p.x >= r.left && p.x <= r.right && p.y >= r.top && p.y <= r.bottom);
  }

  function interiorLineClear(from, to) {
    return interiorWalkable(from) && interiorWalkable(to) && !boundaries.some(r => hitsRectangle(from,to,r));
  }

  function stepInterior(from, axis, metres) {
    if (!interiorWalkable(from) || !Number.isFinite(axis?.x) || !Number.isFinite(axis?.y) ||
        !Number.isFinite(metres) || metres <= 0) return from;
    const norm = Math.max(1, Math.hypot(axis.x,axis.y));
    const x = Math.max(radius, Math.min(floor.width-radius,from.x + metres*axis.x/norm));
    const y = Math.max(radius, Math.min(floor.depth-radius,from.y + metres*axis.y/norm));
    const target = {x,y};
    if (interiorLineClear(from,target)) return target;
    const xOnly = {x,y:from.y}, yOnly = {x:from.x,y};
    const choices = Math.abs(axis.x) >= Math.abs(axis.y) ? [xOnly, yOnly] : [yOnly, xOnly];
    return choices.find(p => distance(from,p) > .00001 && interiorLineClear(from,p)) || from;
  }

  // This compact room needs only the navigable corners of its furniture as route nodes.
  const corners = boundaries.flatMap(r => [r.left-.04,r.right+.04].flatMap(x =>
    [r.top-.04,r.bottom+.04].map(y => point(x,y)))).filter(interiorWalkable);
  const cornerDistances = corners.map((a,i) => corners.map((b,j) =>
    i !== j && interiorLineClear(a,b) ? distance(a,b) : Infinity));

  function interiorRoute(from, to) {
    if (!interiorWalkable(from) || !interiorWalkable(to)) return [];
    if (interiorLineClear(from,to)) return [from,to];
    const nodes = [...corners,from,to], start = nodes.length-2, goal = nodes.length-1;
    const costs = nodes.map(() => Infinity), previous = new Map(), visited = new Set();
    costs[start] = 0;
    while (visited.size < nodes.length) {
      let next = -1, cost = Infinity;
      for (let i=0;i<nodes.length;i++) {
        if (!visited.has(i) && costs[i]<cost) { next=i; cost=costs[i]; }
      }
      if (next===goal || next<0) break;
      visited.add(next);
      for (let i=0;i<nodes.length;i++) {
        if (visited.has(i) || next===i) continue;
        const length = next<start && i<start ? cornerDistances[next][i]
          : interiorLineClear(nodes[next],nodes[i]) ? distance(nodes[next],nodes[i]) : Infinity;
        if (cost+length < costs[i]) {
          costs[i]=cost+length; previous.set(i,next);
        }
      }
    }
    if (!Number.isFinite(costs[goal])) return [];
    const path=[nodes[goal]];
    for (let n=goal;n!==start;) { n=previous.get(n); path.push(nodes[n]); }
    return path.reverse();
  }

  return {floor, interiorWalkable, interiorLineClear, stepInterior, interiorRoute};
}

const rooms = new Map([LANTERN_INN, STILLROOM_FLOOR].map(floor => [floor.id, navigationFor(floor)]));
export const interiorFor = id => rooms.get(id) ?? null;
export const {interiorWalkable, interiorLineClear, stepInterior, interiorRoute} = interiorFor(LANTERN_INN.id);

const residentAnchors = Object.freeze({
  'glade-campkeeper': point(15.3, 4.65),
  'glade-carter': point(10.2, 5.15),
  'glade-lamplighter': point(4.0, 5.3),
  'brook-sawyer': point(5.1, 6.6),
});
const gatheringSpots = [point(7.35,7.65),point(5.2,9.6),point(11,7.25),point(3.4,10.0),point(8.2,6.65),point(11.2,9.8)];
const stillroomGathering = [point(6.8,4.8),point(4.2,5.7),point(7.8,7),point(5.15,3.65)];
export function residentInteriorAnchor(id, roomId = LANTERN_INN.id) {
  const assigned = roomId === STILLROOM_FLOOR.id ? STILLROOM_RESIDENT_ANCHORS : residentAnchors;
  const spots = roomId === STILLROOM_FLOOR.id ? stillroomGathering : gatheringSpots;
  if (Object.hasOwn(assigned,id)) return assigned[id];
  let hash=0;
  for (const ch of String(id)) hash=(hash*31+ch.charCodeAt(0))>>>0;
  return spots[hash%spots.length];
}
