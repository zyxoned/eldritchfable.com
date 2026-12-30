// Outdoor coordinates are region-local. The two frontier-bearing regions contain
// disconnected districts; their stable district IDs are also the atlas sheet IDs.
export const TOWN_DOOR_RANGE = 1.6;
const settlementLocations = Object.freeze([
  ['lantern-rest','Lantern Rest','glade','glade'],
  ['waystone','Waystone Shelter','amberReach','amberReach'],
  ['mist-harbor','Mist Harbor','mistHarbor','mistHarbor'],
  ['cistern-post','Siltglass Cistern','mistHarbor','siltglass-desert'],
  ['rimeback-watch','Rimeback Guide Post','amberReach','rimeback-pass'],
  ['packet-station','Sound Packet Station','amberReach','pale-sound'],
  ['ash-stair','Ferryman’s Stair','mistHarbor','underworld'],
  ['inverted-square','Inverted Square','amberReach','maddening'],
].map(([id,name,regionId,districtId]) => Object.freeze({id,name,regionId,districtId})));

const smallSettlementIds = ['waystone', 'rimeback-watch', 'packet-station'];

// Buildings and street plates use locations. The charter classification is
// needed only by consumers of the settlement register.
export const TOWN_SETTLEMENTS = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ settlementLocations.map(place =>
  smallSettlementIds.includes(place.id) ? Object.freeze({...place, kind:'small-settlement'}) : place
));

export const CITY_WARDS = Object.freeze([
  { id:'brook', name:'Brook Ward' }, { id:'market', name:'Market Ward' },
  { id:'drovers', name:'Drovers’ Ward' }, { id:'old-wall', name:'Old Wall Ward' },
]);
export function wardAt(regionId, x, y) {
  if (regionId !== 'glade' || x < 7.5 || x > 26.5 || y < 2.45 || y > 18.55) return null;
  return x < 17 ? (y >= 8 ? 'brook' : 'market') : (y >= 11.5 ? 'drovers' : 'old-wall');
}

function building(id, name, kind, door, footprint, description, fixtures, settlementId='lantern-rest', wardId='brook', art=kind) {
  const {regionId,districtId} = settlementLocations.find(place => place.id === settlementId);
  return Object.freeze({
    id, name, kind, art, settlementId, regionId, districtId, wardId, lodging: kind === 'inn' || kind === 'lodge',
    door: Object.freeze(door), footprint: Object.freeze(footprint), description,
    fixtures: Object.freeze(fixtures.map(([id, name, text]) => Object.freeze({ id, name, text }))),
  });
}


function smallRoom(id, name, kind, wardId, x, y, description, first, second, settlementId='lantern-rest', face='north', depth=2.1) {
  // The facade stands behind the open threshold. Keep adjacent lanes and
  // legacy landmarks passable for a hero with a 0.22-tile collision radius.
  const halfWidth = .72;
  let footprint = {left:x-halfWidth, right:x+halfWidth, top:y-depth, bottom:y-.7};
  if (face === 'south') footprint = {left:x-halfWidth, right:x+halfWidth, top:y+.7, bottom:y+depth};
  if (face === 'west') footprint = {left:x-depth, right:x-.7, top:y-halfWidth, bottom:y+halfWidth};
  const art = kind === 'inn' || kind === 'lodge' || kind === 'hall' ? 'inn'
    : kind === 'archive' || kind === 'chapel' ? 'apothecary' : 'workshop';
  return building(id,name,kind,{x,y},footprint,description,[first,second],settlementId,wardId,art);
}

export const TOWN_BUILDINGS = Object.freeze([
  building('lantern-rest-inn', 'Lantern Rest Inn', 'inn', { x: 11, y: 15 },
    { left: 9.45, right: 11.55, top: 15.65, bottom: 17.35 },
    'Steam rises from wet cloaks on the pegs. A stair behind the tap leads up to the beds. The long table has a scorch mark where a bell rope once fell across it.', [
      ['hearth', 'Common hearth', 'Beech logs burn on their ends in the deep grate. On the settle, one cushion is patched with the red cloth of an old ferry flag.'],
      ['ledger', 'Guest ledger', 'Drovers have drawn their wagon marks beside the room numbers. One guest signed with a thumbprint full of river silt. The entry is dated tomorrow.'],
    ]),
  building('trestlewright-yard', 'Trestlewright’s Yard', 'workshop', { x: 9, y: 11 },
    { left: 7.80, right: 9.58, top: 8.65, bottom: 10.30 },
    'Bridge pins hang in sets above a shaving bench. An open shutter gives the carpenter a clear view of the crossing and every loaded cart that tests it.', [
      ['bench', 'Shaving bench', 'The bridgewright cuts a notch in a sample pin after every spring flood. The newest pin bears two notches in one year.'],
      ['tally', 'Axle tally', 'Four strokes for sacks of rye from Amber Reach, one for lamp oil from Mist Harbor. On the return trip the empty carts carry bridge timber.'],
    ]),
  building('the-stillroom', 'The Stillroom', 'apothecary', { x: 15, y: 12 },
    { left: 13.90, right: 16.05, top: 9.30, bottom: 11.30 },
    'Dewleaf dries on linen screens beneath the rafters. The brick stove smells of bruised mint. A blue bowl by the threshold catches the first water off muddy boots.', [
      ['press', 'Herb press', 'The damp sheet holds two specimens of brook mint. Both were cut on the same bank. Only the one picked after the last bell has black roots.'],
      ['jars', 'Parcel shelf', 'The jars bound for the upland shelter have felt sleeves. Those for Mist Harbor have waxed lids, packed for salt spray.'],
    ]),

  smallRoom('market-weighhouse','Market Weighhouse','market','market',9,6,
    'Steelyards hang from ceiling hooks above a table rubbed pale by weighing stones.',
    ['scales','Beam scales','The short arm carries the city stamp. The long arm is nicked at the weight of four freight crates.'],
    ['receipts','Rye receipts','A thin orange thread seals each receipt for flour bound to the bakers.']),
  smallRoom('market-bakehouse','Barley Lane Bakehouse','workshop','market',12,5,
    'A three-mouthed oven heats a shop that smells of rye straw and black crust.',
    ['oven','Brick oven','The back pocket holds heat long after the fire burns out. The baker uses it for the night loaves.'],
    ['counter','Bread counter','A groove in the plank separates household bread from the carters’ orders.']),
  smallRoom('market-chandlery','Wick and Tallow','workshop','market',16,5,
    'Racks of paired rushlights drip into a copper tray. A blue jar holds wicks for the city lamps.',
    ['vat','Dipping vat','The high-water mark on the vat tells Kit how much oil the last coastal boat brought.'],
    ['wick-board','Wick board','The gate, bridge and inn each have their own peg. Market lamps come after them.']),
  smallRoom('drovers-freight-yard','Drovers’ Freight Yard','hall','drovers',18,16,
    'Painted wagon marks line the freight floor. A pulley runs from the cart rest to the weigh beam.',
    ['dispatch','Dispatch board','White pegs mark collection. Turn a peg to its tarred side when a cart leaves the gate.'],
    ['cart-rest','Cart rest','The iron hook takes a handcart by its axle. A parcel can go up the coastal steps; a cart must take the ferry.']),
  smallRoom('drovers-wheelwright','Felloe Wheelworks','workshop','drovers',22,16,
    'Half a wheel lies open on a trestle. Chalk spokes mark the radius of every cart in the yard.',
    ['shoes','Iron shoes','Each iron hoop is fitted hot and quenched under the lean-to.'],
    ['axle','Split axle','The cracked wood holds a grain of clear glass from the Siltglass road.']),
  smallRoom('drovers-hall','Teamsters’ Hall','hall','drovers',26,16,
    'Harness grease glistens on the peg wall above a rough board of road notices.',
    ['harness','Harness bench','A worn strap is kept on the bench so apprentices can feel where it will give.'],
    ['route','Route board','The green cord follows the freight road. Its two knots stand for the reed ferry and the coastal scow.']),
  smallRoom('old-wall-gatehouse','Ivy Gatehouse','hall','old-wall',18,9,
    'The guardroom smells of wet slate. Travellers’ names are written on reversible boards.',
    ['keys','Wall keys','A ring of two gate keys hangs beside the spare lamp.'],
    ['roster','Watch roster','The night watch must account for anyone returning from the burial ground.']),
  smallRoom('old-wall-chapel','Chapel of the Last Bell','chapel','old-wall',20,6,
    'Beeswax runs over the worn threshold. The bell rope rests in a wooden bowl filled with grey dust.',
    ['cradle','Bell cradle','Old wedges bear the same blue timber stamp as Hal’s bridge pins.'],
    ['vigil','Vigil book','Seven names have been written on a page dated to the following dawn.']),
  smallRoom('old-wall-record-hall','Hall of Records','archive','old-wall',25,9,
    'Linen bundles fill the wall niches. A copying desk stands in reach of the public grille.',
    ['burials','Public burial ledger','A thumbprint has left river silt on a burial entry. The inn across the common keeps a similar mark.'],
    ['map','Boundary charter','The ink shows an older creek flowing under the city wall.']),
  smallRoom('waystone-shelter','Waystone Shelter','inn',null,21,5,
    'Rye sacks line the wall beside kept beds. The kitchen windows face downhill toward the reed ferry.',
    ['hearth','Shelter hearth','Every traveller can warm a bowl beside the road cook’s black kettle.'],
    ['bunks','Drovers’ bunks','The beds are curtained against wind from the ridgetop.'],'waystone'),
  smallRoom('waystone-granary','Waystone Granary','market',null,18,8,
    'A slatted floor keeps rye sacks dry. A carved tally beam counts what went to Lantern Rest.',
    ['weigh','Rye scale','The scale is balanced with a local stone; the city accepts its stamp.'],
    ['bins','Raised bins','The lowest inscription records a spring when the ferry could not run for eleven days.'],'waystone'),
  smallRoom('waystone-cart-shed','Reed Road Cart Shed','workshop',null,26,16,
    'Long loading poles rest against the shed. Wheels with wide rims are reserved for wet banks.',
    ['poles','Loading poles','A matching pair of swamp-ash poles rolls a heavy cart onto the ramp.'],
    ['freight','Ferry board','Rye travels south to Knellwater; the ridge steps take foot traffic.'],'waystone'),
  smallRoom('shorelight-inn','Shorelight Inn','inn',null,11,15,
    'Shuttered bunks look down on the quay. A ship’s lamp throws a moving pool across the common table.',
    ['hearth','Shore hearth','The keeper dries salt-stiff cloaks on poles above the grate.'],
    ['berths','Shore bunks','One empty berth stays made up for the last tide pilot.'],'mist-harbor','south'),
  smallRoom('shorelight-chandlery','Shorelight Chandlery','market',null,19,12,
    'Strained lamp oil stands in stoppered stone jars bearing the marks of three inland keepers.',
    ['oil','Oil skimmer','Wide pans separate clean lamp oil from the harbour pressing.'],
    ['order','Wick order','Lantern Rest is marked first on the delivery slate.'],'mist-harbor'),
  smallRoom('shorelight-net-loft','Harbor Net Loft','workshop',null,15,9,
    'Weighted floats hang above a patched sail. The mender can see the packet mast through a floor hatch.',
    ['nets','Netting frame','The lower net came back heavy with smooth pennies.'],
    ['buoy','Widow’s buoy','A spare white buoy is kept for families watching the Pale Sound.'],'mist-harbor'),
  smallRoom('cistern-caravanserai','Cistern Caravanserai','lodge',null,54,11,
    'A wind screen protects the cistern cap. Caravanners divide water by the notch on a brass pole.',
    ['water','Water tally','Every caravan leaves a copper hook for the next thirsty traveller.'],
    ['loads','Salt freight stakes','One salt mark is etched through a wheel of clear glass.'],'cistern-post','west'),
  smallRoom('rimeback-lodge','Rimeback Guide Lodge','lodge',null,38,14,
    'Rope loops dry above a stove fixed to the bedrock. The route board has a separate hook for the missing.',
    ['ropes','Guide ropes','Count the knots when the snow erases the trail.'],
    ['book','Weather book','Three spring thaws are entered in the same hand on one day.'],'rimeback-watch','west'),
  smallRoom('sound-packet-station','Pale Sound Packet Station','hall',null,6,33,
    'Barges ride on chains beneath a low landing house. The pilot’s chart is weighted with seashells.',
    ['chain','Chain locker','The spare cable has been marked at every fathom in tarred cloth.'],
    ['arrivals','Arrivals board','A packet that left yesterday has written its own arrival.'],'packet-station','north',1.45),
  smallRoom('ferrymans-stair','Ferryman’s Stair','chapel',null,9,33,
    'Steps descend to an iron ring in water that does not move. A brazier gives off neither light nor smoke.',
    ['bowl','Fare bowl','Coins fall into ash. The bell printed on them has its clapper.'],
    ['stairs','Burial stair','Damp footprints lead up the steps without a matching pair going down.'],'ash-stair','west'),
  smallRoom('inverted-watchhouse','Inverted Watchhouse','archive',null,39,34,
    'Rain rises between the rafters. The roster on the wall runs from the last watch back to the first.',
    ['roster','Reversed roster','At dusk the watch returns oil to the lantern and takes away its flame.'],
    ['glass','Lantern glass','Its reflection has two shadows. One always points to the buried gate.'],'inverted-square','south'),
]);


// Coordinates are the usable side of a counter, slip or workbench. They are
// shared by NPC itineraries, trade validation, outdoor art and the atlas.
function site(id,name,settlementId,kind,x,y,description,wardId=null) {
  const {regionId,districtId} = settlementLocations.find(place => place.id === settlementId);
  return Object.freeze({id,name,settlementId,regionId,districtId,wardId,kind,x,y,description});
}
export const TOWN_SITES = Object.freeze([
  site('brook-timber-landing','Brook timber landing','lantern-rest','timber',2,12,'Cross the brook bridge and turn to the log rollers on the west bank. Pick up Hall-marked bridge timber here.'),
  site('hal-bench','Hal’s receiving bench','lantern-rest','bench',9,11,'Deliver timber at the threshold of the Trestlewright’s Yard.','brook'),
  site('charcoal-clearing','Charcoal clearing','lantern-rest','kiln',2,16,'Take the bank path south from the timber landing to the earth-covered charcoal clamp.'),
  site('ivy-burial-ground','Ivy-wall burial ground','lantern-rest','graves',18,2,'Pass through Ivy Gate and follow the leaning headstones.'),
  site('market-scales','City market scales','lantern-rest','market',9,6,'Follow the post road north of the common and turn left at the weighhouse.','market'),
  site('freight-yard','City freight crane','lantern-rest','depot',18,16,'Follow the cart street southeast from the common.','drovers'),
  site('waystone-stall','Waystone grain counter','waystone','market',18,8,'The granary beside the fields buys timber and sells rye.'),
  site('rye-fields','Terraced rye fields','waystone','field',15,7,'Take the grass road north from the old trade road.'),
  site('mill-yard','Upland mill yard','waystone','mill',12,7,'The road past the perch pool reaches the stone mill race.'),
  site('ferry-ramp','Reed ferry loading ramp','waystone','depot',24,17,'Loaded carts use the southern ramp. The coastal steps carry foot traffic.'),
  site('shorelight-stall','Shorelight oil counter','mist-harbor','market',19,12,'The counter above the freight slip trades lamps, timber and rye.'),
  site('oil-works','Shorelight oil works','mist-harbor','oil',20,9,'Follow the alley behind the oil counter to the covered rendering pans.'),
  site('net-sheds','Low-water net sheds','mist-harbor','nets',16,16,'The drying poles stand where the lower marsh walk meets the docks.'),
  site('cistern-winch','Cistern winch','cistern-post','water',53,12,'The rope bucket hangs beside the salt caravan road.'),
  site('guide-post','Switchback guide post','rimeback-watch','guide',39,15,'A survey pole marks the start of the steep mule track.'),
  site('packet-mooring','Packet mooring','packet-station','depot',7,33,'The pilot ties the inshore packet to this double cleat.'),
  site('ash-landing','Ash landing','ash-stair','depot',8,34,'The ferryman waits below the first flight of burial steps.'),
  site('reversed-watch','Reverse watch post','inverted-square','watch',38,33,'The watch counts the hours backwards under two shadows.'),
]);

export const TOWN_STREETS = Object.freeze([
  ['brook',[[2,12],[8,12],[11,13],[11,15]]],
  ['brook',[[8,12],[9,12],[9,11]]],
  ['brook',[[11,13],[15,13],[15,12]]],
  ['market',[[11,13],[11,7],[9,7],[9,6]]],
  ['market',[[11,7],[12,7],[12,5]]],
  ['market',[[12,7],[16,7],[16,5]]],
  ['drovers',[[11,13],[17,13],[17,16],[26,16]]],
  ['drovers',[[26,16],[25,16],[25,13],[28,13]]],
  ['old-wall',[[18,13],[18,9],[19,9],[19,6],[20,6]]],
  ['old-wall',[[19,6],[19,3],[18,3],[18,2]]],
  ['old-wall',[[22,13],[22,9],[25,9]]],
].map(([wardId,line]) => Object.freeze({regionId:'glade',wardId,line})));

export const CITY_GATES = Object.freeze([
  site('brook-gate','Brook Gate','lantern-rest','gate',8,12,'The western gate opens onto the brook bridge.','brook'),
  site('east-gate','East Gate','lantern-rest','gate',26,13,'The east road leads to the prairie and the freight ferry.','drovers'),
  site('ivy-gate','Ivy Gate','lantern-rest','gate',18,3,'The northern wicket opens toward the old burial ground.','old-wall'),
  site('reed-gate','Reed Gate','lantern-rest','gate',12,18,'Cutters bring reed bundles through the southern wicket.','brook'),
]);
function wall(id,left,right,top,bottom,gateId) {
  const gate = CITY_GATES.find(place => place.id === gateId);
  return Object.freeze({id,kind:'wall',name:'Lantern Rest city wall',regionId:'glade',
    footprint:Object.freeze({left,right,top,bottom}),door:Object.freeze({x:gate.x,y:gate.y})});
}
export const TOWN_WALLS = Object.freeze([
  wall('west-north',7.36,7.64,2.35,10.5,'brook-gate'),
  wall('west-south',7.36,7.64,14.5,18.65,'brook-gate'),
  wall('east-north',26.36,26.64,2.35,11,'east-gate'),
  wall('east-south',26.36,26.64,14.6,18.65,'east-gate'),
  wall('north-west',7.36,16.65,2.35,2.65,'ivy-gate'),
  wall('north-east',19.35,26.64,2.35,2.65,'ivy-gate'),
  wall('south-west',7.36,10.4,18.35,18.65,'reed-gate'),
  wall('south-east',14.6,26.64,18.35,18.65,'reed-gate'),
]);
const regionalSolids = new Map();
for (const solid of [...TOWN_BUILDINGS,...TOWN_WALLS]) {
  if (!regionalSolids.has(solid.regionId)) regionalSolids.set(solid.regionId,[]);
  regionalSolids.get(solid.regionId).push(solid);
}
export function townSolids(regionId) {
  return regionalSolids.get(regionId) || [];
}

const CART_EXITS = new Set(['east-trail','west-trail','knellwater-ferry','amber-ferry','harbor-freight-scow','marsh-freight-scow']);
export function cartCanUseExit(exitId) { return CART_EXITS.has(exitId); }

export function townBuilding(id) {
  return TOWN_BUILDINGS.find(place => place.id === id) ?? null;
}

export function nearbyTownBuilding(regionId, position) {
  if (!Number.isFinite(position?.x) || !Number.isFinite(position?.y)) return null;
  let nearest = null, range = TOWN_DOOR_RANGE;
  for (const place of TOWN_BUILDINGS) {
    if (place.regionId !== regionId) continue;
    const distance = Math.hypot(place.door.x - position.x, place.door.y - position.y);
    if (distance <= range) { nearest = place; range = distance; }
  }
  return nearest;
}

export function townWallAt(regionId, position, clearance = 0) {
  if (!Number.isFinite(position?.x) || !Number.isFinite(position?.y)) return null;
  return townSolids(regionId).find(({ footprint: { left, right, top, bottom } }) => {
    const dx = Math.max(left - position.x, position.x - right, 0);
    const dy = Math.max(top - position.y, position.y - bottom, 0);
    return dx * dx + dy * dy <= clearance * clearance;
  }) ?? null;
}

// Only an old road save inside a newly built shell needs a replacement position.
export function recoverTownPose(regionId, position, clearance = .22) {
  return townWallAt(regionId, position, clearance)?.door ?? position;
}
