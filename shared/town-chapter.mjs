import { LANDMARKS } from './exploration-catalog.mjs';
import { marshKeeperAt, residentWithinReach } from './living-world.mjs';
import { motionLineClear } from './bellhouse-motion.mjs';
import { townDay, townSituationAt } from './town-calendar.mjs';

export const FARE_CHAPTER = {
  title: 'A Fare for Tomorrow',
  introduction: 'A carter swears a passenger came back from the marsh without getting off the ferry. Edda keeps the guest book. Mara keeps the fares. Both welcome questions.',
  ending: 'You lay the three accounts side by side. The bell names the passenger a day before the crossing; the penny pays for the return. Somebody has been keeping a road open for the dead. You draw the whole bell in your journal and leave the passenger’s name unwritten.',
};
export const FARE_CLUES = [
  { id: 'ledger', name: 'The guest book', action: 'Trace the silt print in the guest book', hint: 'Read the guest ledger at Lantern Rest Inn, or its public copy in the record hall.',
    discovery: 'The ink on tomorrow’s entry is already dry. Where a guest would sign, someone pressed river silt into the shape of a thumb. The room was paid for with a wet penny.' },
  { id: 'clapper', name: 'The ferry keeper’s account', action: 'Ask how the bell lost its clapper', hint: 'Find Mara on her sounding rounds or read her sworn account at the Knellwater ferry quay.',
    discovery: 'Mara had the clapper cut out and sold to pay the families of the drowned. She kept the smith’s receipt. She still hears the bell before a passenger returns.' },
  { id: 'penny', name: 'The ferryman’s penny', action: 'Take a rubbing of the ferryman’s penny', hint: 'Examine the fare hollow at the ferryman’s stair. Follow the old freight route beneath Hollowbell.',
    discovery: 'Ash lifts cleanly from the penny. Its face shows the drowned bell with the clapper in place. The little split on its rim matches the mark left on the inn ledger.' },
];
export const KEEPER_JOBS = [
  {id:'salt-line', title:'Measure the salt line', room:'cistern-caravanserai', station:'Cistern Caravanserai', marker:'salt-gauge',
    record:'Chalk the height of the salt line', brief:'The caravanner needs the salt height before opening the cistern. Find the brass gauge west of the caravanserai.',
    close:'The keeper sets the bucket stop a notch higher. The next caravan will draw clear water.'},
  {id:'thaw-cut', title:'Read the thaw register', room:'rimeback-lodge', station:'Rimeback Guide Lodge', marker:'thaw-register',
    record:'Copy the lowest cut in the thaw register', brief:'A guide is deciding whether the mule road will hold. Follow the high trail northeast to the survey stake.',
    close:'The guide turns the trail board to the upper road and takes a fresh coil of rope.'},
  {id:'buoy-watch', title:'Keep the widow’s light', room:'sound-packet-station', station:'Pale Sound Packet Station', marker:'widow-buoy',
    record:'Check the lamp and read the buoy marks', brief:'The packet pilot has lost sight of the widow’s buoy. Follow the shore northeast and take a reading by its lamp.',
    close:'The pilot copies the mark onto the tide chart. One more boat can find its way home.'},
];
const bell = LANDMARKS.find(point => point.id === 'knellwater-bell');
const quay = LANDMARKS.find(point => point.id === 'knellwater-ferry-book');
const penny = LANDMARKS.find(point => point.id === 'ash-fare');

export function townEvidenceAt(player, roomId, time, chapter) {
  if (!player || !chapter || !Number.isFinite(time)) return [];
  const from = { x: player.motionX ?? player.x, y: player.motionY ?? player.y, regionId: player.regionId, buildingId: roomId ?? null };
  const near = target => !roomId && from.regionId === target.regionId &&
    Math.hypot(from.x-target.x, from.y-target.y) <= 1.8 && motionLineClear(from.regionId, from, target);
  const evidence = [];
  const offer = (id, label) => {
    if (!chapter.found.includes(id)) evidence.push({id, label});
  };
  if (roomId === 'lantern-rest-inn' || roomId === 'old-wall-record-hall') {
    offer('ledger', roomId === 'old-wall-record-hall' ? 'Read the public copy of the guest ledger' : FARE_CLUES[0].action);
  }
  if (!roomId && from.regionId === 'mistHarbor') {
    if (near(quay)) offer('clapper', 'Read Mara’s deposition on the ferry slate');
    else if (from.x >= 27 && from.x <= 43 && from.y <= 22 &&
        residentWithinReach(from, marshKeeperAt(time))) offer('clapper', FARE_CLUES[1].action);
    if (near(penny)) offer('penny', FARE_CLUES[2].action);
  }
  if (!chapter.cradleRepaired && near(bell)) {
    evidence.push({id:'repair-cradle', label:'Brace the bell cradle · 2 fallen wood, 1 brookstone'});
  }
  if (!chapter.vigil && townSituationAt(time) === 'bell-vigil' && (roomId === 'old-wall-chapel' || near(bell))) {
    evidence.push({id:'light-vigil', label:'Light the first taper for the ferry vigil'});
  }
  for (const job of KEEPER_JOBS) {
    const entry = chapter.jobs?.find(row => row.id === job.id);
    const atDesk = roomId === job.room;
    const id = 'keeper:' + job.id + ':';
    if (atDesk && (!entry || (entry.stage === 'paid' && entry.paidDay !== townDay(time))))
      evidence.push({id:id + 'accept', label:'Take keeper’s task · ' + job.title});
    else if (entry?.stage === 'accepted' && near(LANDMARKS.find(point => point.id === job.marker)))
      evidence.push({id:id + 'record', label:job.record});
    else if (entry?.stage === 'recorded' && atDesk)
      evidence.push({id:id + 'return', label:'Hand in your reading · ' + job.title});
  }
  return evidence;
}
