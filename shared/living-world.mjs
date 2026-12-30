import { WORLD_DAY_MS } from './world-time.mjs';
import { REGIONS, regionWalkable } from './world-catalog.mjs';
import { motionLineClear, motionPathClear } from './bellhouse-motion.mjs';
import { townBuilding } from './town-catalog.mjs';
import { sameWalkingArea } from './frontier-catalog.mjs';
import { DISTRICT_RESIDENTS } from './town-resident-roster.mjs';

// Public ambient residents only. No authored encounter identifiers or plot gates.
// Schedules are computed from the shared clock. A resident needs no save row or ticking server task.
export { WORLD_DAY_MS } from './world-time.mjs';
export const RESIDENT_TALK_RADIUS = 2.5;
const STEP_MS = 1300;
const PHASES = Object.freeze([
  { id: 'dawn', name: 'Dawn', hour: 0 },
  { id: 'day', name: 'Daylight', hour: 4 },
  { id: 'meal', name: 'Midday', hour: 11 },
  { id: 'afternoon', name: 'Afternoon', hour: 13 },
  { id: 'evening', name: 'Evening', hour: 18 },
  { id: 'night', name: 'Night watch', hour: 21 },
]);
const stop = (x, y, activity, posture, line) => ({ x, y, activity, posture, line });
const households = {
  'glade-campkeeper': ['lantern-rest-inn','lantern-rest-inn','Edda trusts Noll Pike with the keys to the tap while she sleeps.'],
  'glade-bridgekeeper': ['trestlewright-yard','trestlewright-yard','Hal taught Tamsin Fell to match green oak to a bridge pin.'],
  'glade-herb-tender': ['the-stillroom','the-stillroom','Linn sorts the black-root mint Effie brings her and trades waxed jars with Senn at the coast.'],
  'glade-carter': ['drovers-freight-yard','lantern-rest-inn','Noll keeps Edda’s late tap and brings Anja the next morning’s wagon tally.'],
  'glade-lamplighter': ['market-chandlery','lantern-rest-inn','Kit collects Oren’s long gate wicks and sends the empty oil cans to Ilen in Mist Harbor.'],
  'knellwater-sounding-keeper': ['knellwater-bell','knellwater-dry-bank','Mara keeps the widow’s fares and trades sounding marks with the chapel keeper Oswin.'],
};
function resident(id, regionId, name, role, color, task, stops) {
  const [workplaceId, homeId, relationship] = households[id];
  const settlementId = regionId === 'glade' ? 'lantern-rest' : 'mist-harbor';
  const wardId = regionId === 'glade' ? 'brook' : 'knellwater-marsh';
  return Object.freeze({ id, regionId, name, role, color, task, workplaceId, homeId, relationship,
    settlementId, wardId, stops: Object.freeze(stops.map(Object.freeze)) });
}
const inn = townBuilding('lantern-rest-inn');
const yard = townBuilding('trestlewright-yard');
const stillroom = townBuilding('the-stillroom');
function indoors(place, activity, posture, line) {
  return { ...stop(place.door.x, place.door.y, activity, posture, line), buildingId: place.id };
}

export const RESIDENTS = Object.freeze([
  resident('glade-campkeeper', 'glade', 'Edda Wick', 'Innkeeper', '#bd955f', 'lantern', [
    indoors(inn, 'Raking last night’s coals into the bread oven', 'work', 'Hear that little crack? The crust is ready. Take the heel while it is hot.'),
    indoors(inn, 'Changing the sheets in the loft', 'work', 'A dry blanket on the foot of each bed. The carters sleep with their boots under it.'),
    indoors(inn, 'Ladling barley broth at the long table', 'work', 'Hal gets the chipped bowl. Been his for seventeen years. He would send a whole one back.'),
    stop(12, 14, 'Splitting kindling at the common fire', 'work', 'Peel a curl off the split face. The outside of the log has been drinking rain.'),
    indoors(inn, 'Drawing the first jug of small beer', 'work', 'Pull a bench up. Noll brought a story back from the ridge, and I mean to hear the end this time.'),
    indoors(inn, 'Sleeping in the loft above the tap', 'rest', 'The door is on the latch. Noll has the keys tonight.'),
  ]),
  resident('glade-bridgekeeper', 'glade', 'Hal Tern', 'Bridgewright', '#82a6a1', 'tools', [
    stop(8, 12, 'Checking the stone sill with a loaded barrow', 'work', 'Feel how the wheel knocks on that first sill? The spring water has lifted it. I mark the high corners in chalk.'),
    indoors(yard, 'Shaving pins for the ferry landing', 'work', 'Oak pins go in green. They swell in the rain and hold their own.'),
    stop(10, 14, 'Taking bread out to the bridge crew', 'sit', 'Edda wraps the loaf in yesterday’s flour sack. Goes home with wood shavings every time.'),
    indoors(yard, 'Marking a load of timber for the eastern road', 'work', 'Those blue ends are for the ferry landing. The bare ends stay here.'),
    indoors(inn, 'Playing a hand of cards beside the hearth', 'sit', 'Kit says you can hear the harbor bell from the ridge. My turn to call the bluff.'),
    indoors(yard, 'Sleeping in the cot behind the tool chest', 'rest', 'Leave the bridge key on its peg. I can find it in the dark.'),
  ]),
  resident('glade-herb-tender', 'glade', 'Linn Alder', 'Herbalist', '#92aa72', 'basket', [
    stop(9, 18, 'Cutting brook mint before the dew lifts', 'work', 'Here, smell those two leaves. One comes up sweet and the other smells of iron. Same bank, six inches apart.'),
    indoors(stillroom, 'Sorting dewleaf onto the drying screens', 'work', 'Turn them by their stems. If you bruise the leaf it darkens before I can see what grew on it.'),
    stop(13, 14, 'Trading a jar of honey for a bowl of broth', 'sit', 'Our bees worked the bridge willows this year. Taste the little bitterness at the end.'),
    stop(18, 4, 'Taking a rubbing of roots at the old wall', 'work', 'Yesterday these roots stopped above the lintel. Hold the paper while I mark where they reach today.'),
    indoors(stillroom, 'Sealing parcels for the coastal steps', 'work', 'Wax around the neck. Mist Harbor can salt a jar through two bags and a wooden box.'),
    indoors(stillroom, 'Asleep on the settle beside the cooling stove', 'rest', 'If the kettle sings, lift it off the hook.'),
  ]),
  resident('glade-carter', 'glade', 'Noll Pike', 'Carter and night tapster', '#b08b72', 'tools', [
    indoors(inn, 'Sleeping in the loft after the late tap', 'rest', 'Edda sets the barley on. I sleep until the first freight tally is due.'),
    stop(19, 12, 'Greasing the cart axle for the climb', 'work', 'The ridge is easy with empty wheels. Loaded, you hear every stone through the reins.'),
    indoors(inn, 'Settling the freight tally over lunch', 'sit', 'Two jugs for the men who unloaded. Edda keeps the reckonings on the back of the breadboard.'),
    indoors(inn, 'Splicing a harness strap in a patch of window light', 'work', 'Day like this, a candle wastes tallow. Bring that buckle to the window.'),
    indoors(inn, 'Setting stools along the long table', 'work', 'Come in. Hal deals, Edda pours, and the loser tells something true.'),
    indoors(inn, 'Keeping the late tap while the innkeeper sleeps', 'watch', 'A little ale or a bed upstairs? Step lightly past the stove. Edda has been up since dawn.'),
  ]),
  resident('glade-lamplighter', 'glade', 'Kit Fen', 'Lamplighter', '#baa977', 'lantern', [
    stop(11, 13, 'Trimming the common lamp after the night watch', 'work', 'See the soot above the glass? Last night the flame leaned east until morning.'),
    indoors(inn, 'Sleeping behind the loft curtain after the watch', 'rest', 'Wake me for smoke. The rest can wait until the shadows lengthen.'),
    indoors(inn, 'Mending a wick over a bowl of broth', 'sit', 'Shorter wicks for the windy road. The sheltered lamps can take this longer braid.'),
    indoors(townBuilding('market-chandlery'), 'Collecting oil and a gate wick from Oren', 'work', 'He braids a longer wick for the gate. The rest of these tins go round the market.'),
    stop(18, 9, 'Lighting the market and gate lamps', 'work', 'If you lose your friends on the road, wait at the inn lamp. I light that one first.'),
    stop(11, 13, 'Watching the inn lamp from the common', 'watch', 'Three sets of wheels tonight. I counted three coming in and only two going out.'),
  ]),
  resident('knellwater-sounding-keeper', 'mistHarbor', 'Mara, sounding keeper', 'Measures the water for the ferry', '#ba9871', 'tools', [
    stop(32, 6, 'Reading the sounding post', 'work', 'See that copper nail? At low water I could once walk a horse to the bell. Now the sounding line goes down twice its length.'),
    stop(35, 12, 'Checking the bell cradle', 'work', 'I took the clapper out myself after the wreck. Sold the bronze to pay the widows. Still they hear the thing.'),
    stop(39, 5, 'Resting in the reed hammock on the dry bank', 'rest', 'Take a friend up to the post. Leave another by the bell. When it rings, ask which of them felt it first. Meet at the quay.'),
    stop(38, 16, 'Counting fares under the lamp', 'work', 'They still bring a penny down to this quay for the ones we lost. I keep a lamp over the slate so they can find the names.'),
    stop(39, 17, 'Holding the last ferry', 'watch', 'The ferry goes to Amber Reach. For Shorelight Inn, stay on the planks west into Mist Harbor. They keep a fire after dark.'),
    stop(37, 12, 'Listening at the handrail', 'watch', 'Here. Put your hand on the rail. First the iron goes cold. Then you hear it.'),
  ]),
  ...DISTRICT_RESIDENTS,
]);

export function worldClock(time) {
  const safe = Number.isFinite(time) ? Math.max(0, time) : 0;
  const elapsed = safe % WORLD_DAY_MS;
  const phaseIndex = PHASES.findLastIndex(phase => elapsed >= phase.hour * 60000);
  return { phase: PHASES[phaseIndex].id, label: PHASES[phaseIndex].name, phaseIndex, elapsed };
}

// Each anchored step uses the same clearance and wall tests as the player's feet.
// Lazy neighbor lists are bounded by the authored map. They serve all resident routes.
const neighborLists = new Map();
function neighbors(regionId, here) {
  const key = regionId + ':' + here.x + ',' + here.y;
  const cached = neighborLists.get(key);
  if (cached) return cached;
  const result = [];
  for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
    const next = { x: here.x + dx, y: here.y + dy };
    if (regionWalkable(regionId, next.x, next.y) && motionPathClear(regionId, here, next)) result.push(next);
  }
  if (Number.isInteger(here.x) && Number.isInteger(here.y)) neighborLists.set(key, result);
  return result;
}
export function residentPath(regionId, start, end) {
  if (!REGIONS[regionId] || !regionWalkable(regionId, start.x, start.y) || !regionWalkable(regionId, end.x, end.y)
      || !sameWalkingArea(regionId, start, end)) return [];
  if (start.x === end.x && start.y === end.y) return [{x:start.x, y:start.y}];
  const key = point => point.x + ',' + point.y;
  const goal = key(end), queue = [start], previous = new Map([[key(start), null]]);
  for (let i = 0; i < queue.length; i++) {
    const here = queue[i];
    for (const next of neighbors(regionId, here)) {
      const id = key(next);
      if (previous.has(id)) continue;
      previous.set(id, here);
      if (id === goal) {
        const path = [{x:next.x, y:next.y}];
        for (let p = here; p; p = previous.get(key(p))) path.push({x:p.x, y:p.y});
        return path.reverse();
      }
      queue.push(next);
    }
  }
  return [];
}
const keeper = RESIDENTS.find(npc => npc.id === 'knellwater-sounding-keeper');
const routes = new Map();
const localRoster = new Map();
// School, market and guard shifts start within the same bell. Spread departures
// a few seconds apart so twenty workers do not step into the street in lockstep.
const departureDelay = new Map(RESIDENTS.map((person, i) => [person.id, i < 6 ? 0 : (i % 8) * 1200]));
for (const npc of RESIDENTS) {
  if (!localRoster.has(npc.regionId)) localRoster.set(npc.regionId, []);
  localRoster.get(npc.regionId).push(npc);
}

const workChanges = {
  'knellwater-sounding-keeper': [
    ['cradleRepaired', ['day'], 'Sounding the newly braced bell frame', 'That oak has taken the weight at last. Put a hand on it. You can still feel the knock come up through the ground.'],
    ['vigil', ['night'], 'Steadying the night tapers on the handrail', 'The quay is lit for every family on my slate. Mind your sleeve when you pass the candles.'],
  ],
  'glade-lamplighter': [
    ['oilLow', ['evening','night'], 'Keeping the gate and inn lamps alight', 'That is the last tin. The market stays dark till the next oil load; walk by the gate and inn.'],
  ],
  'market-baker': [
    ['ryeLow', ['day','meal','afternoon'], 'Cutting the remaining loaves into half portions', 'Half loaves today. I have kept the starter alive for the next sack from Waystone.'],
  ],
  'market-chandler': [
    ['oilLow', ['day','afternoon'], 'Setting aside the last oil tins for the watch', 'These two are marked GATE and INN. The next delivery goes out on Kit’s round.'],
  ],
  'glade-bridgekeeper': [
    ['timberReady', ['day','afternoon'], 'Fitting delivered timber at the shaving bench', 'Those blue-ended lengths came in from the brook. Help me hold this one level.'],
  ],
  'old-wall-bell-keeper': [
    ['vigil', ['evening','night'], 'Keeping the vigil lamp at the chapel', 'Set your candle here. We read the names slowly so the families can hear them.'],
  ],
  'old-wall-archivist': [
    ['vigil', ['afternoon','evening'], 'Reading the burial roll for the vigil', 'Leave a space for a late name. We write it only after the family comes.'],
  ],
  'harbor-lamplighter': [
    ['oilLow', ['evening','night'], 'Shielding the last harbor guide light', 'I am saving the last fill for the dock steps. Take the lit route home.'],
  ],
};
const workLoads = {
  'market-baker': {phase: 'day', kind: 'flour', label: 'a flour sack'},
  'glade-lamplighter': {phase: 'evening', kind: 'oil', label: 'lamp oil'},
  'harbor-lamplighter': {phase: 'evening', kind: 'oil', label: 'a marked oil can'},
  'brook-sawyer': {phase: 'day', kind: 'timber', label: 'a bundle of cut timber'},
};
function residentAt(npc, clock, conditions) {
  const delay = departureDelay.get(npc.id);
  if (delay) clock = worldClock(clock.elapsed + WORLD_DAY_MS - delay);
  const stop = npc.stops[clock.phaseIndex];
  const origin = npc.stops[(clock.phaseIndex + npc.stops.length - 1) % npc.stops.length];
  const routeId = npc.regionId + ':' + origin.x + ',' + origin.y + '>' + stop.x + ',' + stop.y;
  let path = routes.get(routeId);
  if (!path) {
    path = residentPath(npc.regionId, origin, stop);
    if (!path.length) throw Error('Resident route must remain on walkable ground: ' + npc.id + ' / ' + clock.phase);
    routes.set(routeId, path);
  }
  const progress = Math.min(path.length - 1, (clock.elapsed - PHASES[clock.phaseIndex].hour * 60000) / STEP_MS);
  const index = Math.floor(progress), fraction = progress - index;
  const current = path[index], next = path[Math.min(index + 1, path.length - 1)];
  const moving = progress < path.length - 1;
  const buildingId = moving ? null : stop.buildingId ?? null;
  const destination = stop.buildingId ? townBuilding(stop.buildingId) : null;
  const change = conditions && workChanges[npc.id]?.find(([flag, phases]) => conditions[flag] && phases.includes(clock.phase));
  const activity = change?.[2] ?? stop.activity;
  const load = workLoads[npc.id];
  const carrying = moving && load?.phase === clock.phase;
  const walking = carrying ? 'Carrying ' + load.label : 'Walking';
  return { id:npc.id, regionId:npc.regionId, settlementId:npc.settlementId, wardId:npc.wardId, buildingId,
    homeId:npc.homeId, workplaceId:npc.workplaceId, relationship:npc.relationship,
    name:npc.name, role:npc.role, color:npc.color, task:npc.task,
    x:current.x + (next.x-current.x)*fraction, y:current.y + (next.y-current.y)*fraction,
    moving, heading:Math.atan2(next.y-current.y,next.x-current.x),
    loadKind:load?.kind ?? null, carrying:Boolean(carrying), workProp:moving ? null : stop.workProp ?? null,
    activity:moving ? walking + (destination ? ' to ' + destination.name : ' along the road') : activity,
    destination:activity, posture:moving ? 'walk' : stop.posture, line:change?.[3] ?? stop.line, phase:clock.phase, label:'Resident · NPC' };
}

// A walking resident is solely outdoors. A resident inside a room can be seen only
// in that room. Districts that share a region use the same walking-area boundary as players.
export function residentsAt(regionId, time, buildingId = null, options = {}) {
  const roster = localRoster.get(regionId);
  if (!roster) return [];
  const clock = worldClock(time);
  const result = [];
  for (const npc of roster) {
    if (buildingId && !npc.stops.some(stop => stop.buildingId === buildingId)) continue;
    if (options.position && !sameWalkingArea(regionId, options.position, npc.stops[0])) continue;
    const visible = residentAt(npc, clock, options.conditions);
    if (visible.buildingId === buildingId) result.push(visible);
  }
  return result;
}
export function marshKeeperAt(time, conditions) {
  return residentAt(keeper, worldClock(time), conditions);
}
export function residentWithinReach(player, resident) {
  return !!player && !!resident && (player.regionId || 'glade') === resident.regionId
    && Number.isFinite(player.x) && Number.isFinite(player.y)
    && (player.buildingId ?? null) === (resident.buildingId ?? null)
    && Math.hypot(player.x - resident.x, player.y - resident.y) <= RESIDENT_TALK_RADIUS
    && (!!resident.buildingId || motionLineClear(resident.regionId, player, resident));
}
