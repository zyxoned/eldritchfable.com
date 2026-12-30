import { REGIONS, KNELLWATER_MARSH, districtAt, regionTile } from './world-catalog.mjs';
import { FRONTIER_DISTRICTS } from './frontier-catalog.mjs';
import { LANDMARKS } from './exploration-catalog.mjs';
import { TOWN_BUILDINGS, TOWN_SITES, TOWN_STREETS, CITY_GATES } from './town-catalog.mjs';
import { RESOURCE_NODES } from './skill-catalog.mjs';

function mark(place, label, directions, destination) {
  return { x: place.x, y: place.y, label, directions, destination };
}

const landmark = id => LANDMARKS.find(place => place.id === id);
const resource = id => RESOURCE_NODES.find(place => place.id === id);
const gate = (region, id) => REGIONS[region].exits.find(exit => exit.id === id);
const marshId = KNELLWATER_MARSH.id;

// Each sheet uses the game's tile coordinates. A destination opens the other side's
// chart; crossing still happens at the physical exit or on the continuous boardwalk.
const sheets = {
  glade: {
    name: 'Lantern Rest', regionId: 'glade', bounds: [0, 0, 30, 22],
    district: 'Whispering Glade', terrain: 'forest',
    roads: [[[1,12],[7,12],[11,13],[22,13]], [[22,13],[22,7],[23,5]], [[11,13],[11,15]]],
    trails: [[[22,13],[28,13]]],
    description: 'Lantern Rest stands above the brook. Fishers take the west bridge at first light. Carts follow the level road east to the grasslands of Amber Reach.',
    points: [
      mark(REGIONS.glade.refuge, 'Lantern Rest', 'The inn stands just south of the road, within sight of the camp lantern.'),
      mark(landmark('bridge-marks'), 'Brook bridge', 'Head west from the lantern to the stone bridge. The trout pool lies a short walk up the east bank.'),
      mark(landmark('ivy-stones'), 'Ivy wall', 'Leave the road northeast of town and climb to the fallen wall. The moon shrine stands farther east.'),
      mark(landmark('brook-reeds'), 'Reed bank', 'Follow the brook south of the bridge. Cut reeds and fallen wood lie along this side of the water.'),
      mark(gate('glade', 'east-trail'), 'East trail', 'Follow the cart road east past the shrine turn. Cross the trail marker to enter Amber Reach.', 'amberReach'),
    ],
  },
  amberReach: {
    name: 'Waystone Shelter', regionId: 'amberReach', bounds: [0, 0, 30, 22],
    district: 'Amber Reach', terrain: 'ridge',
    roads: [[[1,13],[28,13]], [[22,13],[22,5],[21,5]], [[24,13],[24,18],[28,18]]],
    trails: [],
    description: 'The high road runs along a dry ridge below the shelter. Stone steps carry foot traffic down to the harbor. Carts turn southeast to unload by the ferry.',
    points: [
      mark(REGIONS.amberReach.refuge, 'Waystone Shelter', 'At the eastern bend, follow the spur north to the shelter by the shrine.'),
      mark(landmark('amber-pool'), 'Upland pool', 'Follow the grass above the west road. Perch gather along the north bank.'),
      mark(resource('amberReach:ironstone'), 'Ironstone workings', 'Leave the middle of the trade road to the south. The vein surfaces below the ridge.'),
      mark(gate('amberReach', 'west-trail'), 'West trail', 'Follow the worn faces of the waystones west. The trail leads straight back to Lantern Rest.', 'glade'),
      mark(gate('amberReach', 'coastal-steps'), 'Coastal steps', 'Stay on the high road to its eastern end. The stone stair descends to the west side of Mist Harbor.', 'mistHarbor'),
      mark(gate('amberReach', 'knellwater-ferry'), 'Reed ferry', 'Turn south at the eastern cart ruts and board at the landing. The crossing ends beside the quay in Knellwater Marsh.', marshId),
    ],
  },
  mistHarbor: {
    name: 'Mist Harbor', regionId: 'mistHarbor', bounds: [0, 0, 30, 22],
    district: 'Shorelight waterfront', terrain: 'coast',
    roads: [[[1,13],[28,13]], [[22,13],[22,6],[29,6]], [[15,16],[29,16]], [[15,16],[15,20]]],
    trails: [[[11,13],[11,15],[14,16],[15,16]]],
    description: 'Shorelight Inn sits a street above the working docks. Two timber walks carry foot traffic over the tidal creek. The ridge steps leave from the western road.',
    points: [
      mark(REGIONS.mistHarbor.refuge, 'Shorelight Inn', 'Follow the shoreward lantern to the inn above the old docks.'),
      mark(landmark('harbor-tide'), 'Tide posts', 'Walk south to the quay and look for the cut marks on the dock posts. Fishing boats work the water to the east.'),
      mark(landmark('harbor-garden'), 'Salt garden', 'At the eastern road bend, turn north. A stacked stone wall shelters the salt garden beside the upper walk.'),
      mark(gate('mistHarbor', 'ridge-steps'), 'Ridge steps', 'Take the western road to the foot of the stair. Climb to the eastern ridge in Amber Reach.', 'amberReach'),
      mark({ x: 28, y: 6 }, 'Upper boardwalk', 'Walk east from the salt garden. The first timber span reaches the sounding post above the marsh bell.', marshId),
      mark({ x: 28, y: 16 }, 'Lower boardwalk', 'Keep the dock posts on your right as you walk east. The lower planks lead toward the ferry quay.', marshId),
    ],
  },
  [marshId]: {
    name: KNELLWATER_MARSH.name, regionId: 'mistHarbor', bounds: [27, 0, 44, 22],
    district: 'Eastern shore of Mist Harbor', terrain: 'marsh',
    roads: [[[27,6],[34,6],[34,16]], [[27,16],[40,16],[40,18]], [[34,9],[40,9],[40,16]], [[34,12],[36,12]]],
    trails: [],
    description: 'Reed cutters use the high bank above the old ferry bell. On the far shore, the landing links the salt trade to Amber Reach without the steep coastal steps.',
    points: [
      mark(landmark('knellwater-bell'), 'Sunken bell', 'From either boardwalk, follow the middle bank to the short plank spur. The bronze bell breaks the mud beside it.'),
      mark({ x: 39, y: 5 }, 'Dry bank', 'Cross the inner creek, then climb north on the far bank. There is room above the water for a fire and tent.'),
      mark({ x: 30, y: 6 }, 'Upper boardwalk', 'Follow the planks west from the sounding post to the salt garden in Mist Harbor.', 'mistHarbor'),
      mark({ x: 30, y: 16 }, 'Lower boardwalk', 'Take the lower planks west. They come ashore beside the road to the old docks.', 'mistHarbor'),
      mark(gate('mistHarbor', 'amber-ferry'), 'Ferry quay', 'Board at the lit landing beyond the inner creek. The return ferry sets down below the cart road in Amber Reach.', 'amberReach'),
    ],
  },
};

const noteDirections = {
  'salt-gauge': 'Follow the caravan ruts east to the brass gauge on the salt pan.',
  'glass-axle': 'Turn northeast across the basin. The glass shines through the ribs of a buried wagon.',
  'cairn-rope': 'From the lower pass, follow the guide rope to the fork below the snow line.',
  'thaw-register': 'Climb the upper switchback toward the survey stakes.',
  'sounding-chain': 'Follow the packet east from its berth to the pilot’s sounding station.',
  'widow-buoy': 'Go northeast toward the moored lantern in the lee of the reef.',
  'ash-fare': 'Follow the stair from the western fissure to the stone hollow.',
  'unlit-brazier': 'Climb the ash bank below the higher gate and look for the cold bronze bowl.',
  'contrary-lamp': 'From the grave gate, follow the pale paving to the lamp with two shadows.',
  'inverted-well': 'Follow the square north of the lantern until rain begins to flow upward.',
};

for (const area of FRONTIER_DISTRICTS) {
  const [west, north, east, south] = area.bounds;
  sheets[area.id] = {
    ...area, bounds: [west, north, east+1, south+1], district: area.name, trails: area.trails || [],
    points: LANDMARKS.filter(place => place.regionId === area.regionId && place.x >= west && place.x < east
      && place.y >= north && place.y < south).map(place => mark(place, place.title, noteDirections[place.id])),
  };
  for (const node of RESOURCE_NODES.filter(node => node.zoneName === area.name)) {
    sheets[area.id].points.push(mark(node, node.name, 'Follow the chart to this gathering site. Open Wilderness skills to work here.'));
  }
}


// The city overview keeps the existing travel markers. A separate plate for
// each ward leaves its doors, yards and public workplaces readable on a phone.
const wardPlates = [
  ['brook','Brook Ward',[0,8,17,22],'Walk west across the bridge to the timber landing, or turn south at the inn for the reeds and smoke of the charcoal clamp.',
    ['brook-timber-landing','charcoal-clearing'], 'brook-gate'],
  ['market','Market Ward',[7,2,18,14],'The weighhouse, bakehouse and wick vats fill the uphill market lane. Window shutters face the road where laden carts queue.',
    [], null],
  ['drovers','Drovers’ Ward',[16,10,30,21],'The freight crane, wheelworks and teamsters’ hall line the south cart street. East Gate leads onto the Amber trade road.',
    [], 'east-gate'],
  ['old-wall','Old Wall Ward',[15,0,28,12],'Climb the wall road to the guardroom and chapel. Beyond Ivy Gate, pass the first leaning stone into the burial ground.',
    ['ivy-burial-ground'], 'ivy-gate'],
];
function addBuildingPin(points,building) {
  if (points.some(pin => pin.x === building.door.x && pin.y === building.door.y)) return;
  points.push(mark(building.door,building.name,building.description));
}
function addSitePin(points,site) {
  const doorway = points.find(pin => pin.x === site.x && pin.y === site.y);
  if (doorway) {
    doorway.directions += ' ' + site.description;
  } else {
    points.push(mark(site,site.name,site.description));
  }
}
for (const [wardId,name,bounds,description,outskirts,gateId] of wardPlates) {
  const rooms = TOWN_BUILDINGS.filter(place => place.wardId === wardId), points = [];
  for (const room of rooms) addBuildingPin(points,room);
  for (const site of TOWN_SITES.filter(p => p.wardId === wardId || outskirts.includes(p.id))) addSitePin(points,site);
  const gate = CITY_GATES.find(p => p.id === gateId);
  if (gate) points.push(mark(gate,gate.name,gate.description,'glade'));
  if (wardId === 'market') points.push(mark(REGIONS.glade.spawn,'Common road','Follow the post road downhill to the common and the city gates.','glade'));
  if (wardId === 'brook') addSitePin(points,CITY_GATES.find(p => p.id === 'reed-gate'));
  const key = wardId + '-ward';
  sheets[key] = { id:key,name,district:'Walled city of Lantern Rest',terrain:'forest',regionId:'glade',bounds,
    description,roads:TOWN_STREETS.filter(street => street.wardId === wardId).map(street => street.line),trails:[],points };
  const center = gate || rooms[0].door;
  sheets.glade.points.push(mark(center,name,'Open the ward street plan for its doors and work sites.',key));
}
for (const building of TOWN_BUILDINGS.filter(place => place.regionId !== 'glade')) {
  addBuildingPin(sheets[building.districtId].points,building);
}
for (const site of TOWN_SITES.filter(place => place.regionId !== 'glade')) {
  addSitePin(sheets[site.districtId].points,site);
}

// The travel catalog owns the boarding places and arrivals. The atlas projects
// the very same crossings, including the return route from either side of a rift.
for (const region of Object.values(REGIONS)) for (const exit of region.exits) {
  const source = districtAt(region.id, exit.x, exit.y)?.id || region.id;
  const target = districtAt(exit.to, exit.arrival.x, exit.arrival.y)?.id || exit.to;
  const points = sheets[source].points;
  if (!points.some(point => point.x === exit.x && point.y === exit.y && point.destination === target)) {
    points.push(mark(exit, exit.name, exit.directions || 'Travel from here to ' + sheets[target].name + '.', target));
  }
}

export const ATLAS_SHEETS = Object.freeze(sheets);

const realmSheets = ['underworld', 'maddening'];
const playerEditions = new Map();

// Districts share backing regions. Use the sheet at the actual landing to
// decide whether a crossing can appear in this hero's map.
export function playerAtlas(realms = []) {
  const known = Array.isArray(realms) ? realms : [];
  const key = realmSheets.filter(id => known.includes(id)).join(',');
  if (playerEditions.has(key)) return playerEditions.get(key);
  const visible = id => !realmSheets.includes(id) || known.includes(id);
  const edition = Object.fromEntries(Object.entries(ATLAS_SHEETS)
    .filter(([id]) => visible(id))
    .map(([id, sheet]) => [id, { ...sheet, points: sheet.points.filter(point => visible(point.destination)) }]));
  playerEditions.set(key, edition);
  return edition;
}

export function chartedExit(sheets, exit) {
  return Boolean(sheets[sheetAt(exit.to, exit.arrival)]);
}

// Harbor and its marsh share a continuous walking surface; each fenced frontier
// district has its own surface inside the persisted backing region.
export function walkingAreaAt(regionId, position) {
  const id = sheetAt(regionId, position);
  return id === marshId ? 'mistHarbor' : id;
}

export function sheetAt(regionId, position) {
  const x = position?.motionX ?? position?.x;
  const y = position?.motionY ?? position?.y;
  return districtAt(regionId, x, y)?.id || (ATLAS_SHEETS[regionId] ? regionId : 'glade');
}

// Join the edges of wet cells before rounding the shoreline. Bridge decks cross
// the same water polygon as the banks on either side.
export function chartWaterlines(sheet, include = kind => kind === 'water' || kind === 'bridge') {
  const [left,top,right,bottom]=sheet.bounds;
  const stride=right-left+1;
  const wet=(x,y) => x>=left && x<right && y>=top && y<bottom
    && include(regionTile(sheet.regionId,x,y));
  const key=(x,y) => (y-top)*stride+x-left;
  const edges=new Map();
  function edge(x,y,nx,ny) {
    const start=key(x,y), next=edges.get(start) || [];
    next.push(key(nx,ny)); edges.set(start,next);
  }
  for (let y=top; y<bottom; y++) for (let x=left; x<right; x++) {
    if (!wet(x,y)) continue;
    if (!wet(x,y-1)) edge(x,y,x+1,y);
    if (!wet(x+1,y)) edge(x+1,y,x+1,y+1);
    if (!wet(x,y+1)) edge(x+1,y+1,x,y+1);
    if (!wet(x-1,y)) edge(x,y+1,x,y);
  }
  const loops=[];
  while (edges.size) {
    const first=edges.keys().next().value, loop=[];
    let vertex=first;
    do {
      loop.push([vertex%stride,Math.floor(vertex/stride)]);
      const outgoing=edges.get(vertex), next=outgoing.pop();
      if (!outgoing.length) edges.delete(vertex);
      vertex=next;
    } while (vertex!==first);
    loops.push(loop);
  }
  return loops;
}
