import { WORLD_DAY_MS } from './world-time.mjs';

const situations = ['rye-shortage', 'missed-oil-boat', 'bell-vigil'];
export const townDay = time => Math.floor(Math.max(0, time) / WORLD_DAY_MS);
export const townSituationAt = time => situations[townDay(time) % situations.length];
