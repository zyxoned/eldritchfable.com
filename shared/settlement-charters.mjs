import { TOWN_SETTLEMENTS } from './town-catalog.mjs';

function charter(id, shortName, roomId, goodId, goodName, growthName, backerIds,
  defenseRegionId, enemyIds, defenseDescription) {
  const { name } = TOWN_SETTLEMENTS.find(settlement => settlement.id === id);
  return Object.freeze({ id, name, shortName, roomId, goodId, goodName, growthName,
    backerIds: Object.freeze(backerIds), defenseRegionId, enemyIds: Object.freeze(enemyIds), defenseDescription });
}

export const SETTLEMENT_CHARTERS = Object.freeze({
  waystone: charter('waystone', 'Waystone', 'waystone-shelter', 'rye', 'rye', 'grain store',
    ['reach-campkeeper', 'reach-stonekeeper', 'reach-water-carrier'], 'amberReach',
    ['amberReach:ridge', 'amberReach:stone', 'amberReach:heather', 'amberReach:watch'],
    'Defeat a road thornling in Amber Reach during the current term.'),
  'rimeback-watch': charter('rimeback-watch', 'Rimeback', 'rimeback-lodge', 'timber', 'timber', 'switchback timber rack',
    ['rimeback-guide', 'siltglass-cistern-keeper'], 'amberReach', ['amberReach:watch'],
    'Defeat the thornling on the Amber Reach watch road leading to the salt caravan during the current term.'),
  'packet-station': charter('packet-station', 'Sound Packet', 'sound-packet-station', 'oil', 'lamp oil', 'packet oil store',
    ['sound-packet-pilot', 'harbor-net-mender'], 'mistHarbor', ['mistHarbor:salt'],
    'Defeat the salt-road thornling in Mist Harbor during the current term.'),
});

const charters = Object.values(SETTLEMENT_CHARTERS);
const registers = new Map(charters.map(entry => [entry.roomId, entry]));
const goods = new Map(charters.map(entry => [entry.goodId, entry]));
const residents = new Map(charters.flatMap(entry => entry.backerIds.map(id => [id, entry])));

export const charterForRoom = roomId => registers.get(roomId) ?? null;
export const charterForGood = goodId => goods.get(goodId) ?? null;
export const charterForResident = residentId => residents.get(residentId) ?? null;
