import { TOWN_SITES } from './town-catalog.mjs';

export const TRADE_GOODS = Object.freeze([
  { id: 'timber', name: 'Bridge timber', townId: 'lantern-rest', basePrice: 5 },
  { id: 'rye', name: 'Amber rye', townId: 'waystone', basePrice: 4 },
  { id: 'oil', name: 'Lamp oil', townId: 'mist-harbor', basePrice: 6 },
]);
export const TRADE_MARKETS = Object.freeze([
  { id: 'lantern-rest', name: 'Lantern Rest', siteId: 'market-scales' },
  { id: 'waystone', name: 'Waystone Shelter', siteId: 'waystone-stall' },
  { id: 'mist-harbor', name: 'Mist Harbor', siteId: 'shorelight-stall' },
]);
export const TRADE_ORDERS = Object.freeze([
  { id: 'brook-timber', name: 'Timber for Hal’s bench', goodId: 'timber', boardId: 'freight-yard', sourceId: 'brook-timber-landing', targetId: 'hal-bench', wage: 3 },
  { id: 'ferry-pins', name: 'Bridge timber for the ferry', goodId: 'timber', boardId: 'freight-yard', sourceId: 'brook-timber-landing', targetId: 'waystone-stall', wage: 8 },
  { id: 'bread-rye', name: 'Rye for the bakehouse', goodId: 'rye', boardId: 'waystone-stall', sourceId: 'waystone-stall', targetId: 'market-scales', wage: 7 },
  { id: 'shore-rye', name: 'Grain for the waterfront', goodId: 'rye', boardId: 'waystone-stall', sourceId: 'waystone-stall', targetId: 'shorelight-stall', wage: 8 },
  { id: 'lamp-round', name: 'Oil for Kit’s lamp round', goodId: 'oil', boardId: 'shorelight-stall', sourceId: 'shorelight-stall', targetId: 'market-scales', wage: 10 },
]);
const siteIds = new Set([...TRADE_MARKETS.map(m => m.siteId), ...TRADE_ORDERS.flatMap(o => [o.boardId, o.sourceId, o.targetId])]);
export const TRADE_SITES = TOWN_SITES.filter(s => siteIds.has(s.id)).map(({id,name,settlementId,regionId,x,y}) =>
  ({id,name,townId:settlementId,regionId,x,y}));
export const TRADE_SITE = new Map(TRADE_SITES.map(site => [site.id,site]));
export const LOAD_CAPACITY = Object.freeze({parcel:1, cart:4});
export const TRADE_STOCK_CAP = 32;
