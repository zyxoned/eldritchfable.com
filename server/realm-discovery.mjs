import { frontierDistrictAt } from '../shared/frontier-catalog.mjs';
import { LANDMARKS } from '../shared/exploration-catalog.mjs';
import { TOWN_SITES } from '../shared/town-catalog.mjs';
import { REGIONS } from '../shared/world-catalog.mjs';
import { motionLineClear, motionPathClear } from '../shared/bellhouse-motion.mjs';
import { GameError } from './character-control.mjs';
import { reusableStatement } from './database.mjs';

const prefix = 'realm:';
const names = {underworld: 'The Underdark', maddening: 'The Maddening'};
const pool = LANDMARKS.find(site => site.id === 'amber-pool');
const doorway = REGIONS.amberReach.exits.find(exit => exit.id === 'mirror-threshold');
const threshold = { ...doorway, regionId: 'amberReach' };

const encounters = [
  ['field-sketch', 'Trace the surveyor’s field sketch', TOWN_SITES.find(site => site.id === 'market-scales'),
    'A sketch traded at the market scales puts a doubled horizon in the upland pool west of Waystone Shelter.'],
  ['double-horizon', 'Sight along the tide posts', LANDMARKS.find(site => site.id === 'harbor-tide'),
    'I sighted two ridges between the tide posts. Their outline matches the upland pool west of Waystone Shelter.'],
  ['rehearsal', 'Watch the surveyors rehearse', LANDMARKS.find(site => site.id === 'amber-shelter'),
    'The surveyors at Waystone turn a silver plate until the dark frame behind them appears in it. The last traveller steps through the frame.'],
  ['shadow-trial', 'Tilt the glass and compare its shadows', pool,
    'When I tilt the pool’s storm mirror, one shadow stays behind. It disappears only when the dark doorway appears in the glass.'],
];
const quarryEvidence = [
  ['scored','quarry-score','The Hollowbell repairer showed me that the bronze braces answer the notes in the quarry score.'],
  ['listened','quarry-pumps','I followed two seams to Hollowbell’s pumps and heard the three braces sound in sequence.'],
  ['witnessed','quarry-shaft','I watched the lift cables take the weight when the last bronze brace rang.'],
];
const texts = new Map(encounters.map(([id,,, text]) => [id,text]));
for (const [,id,text] of quarryEvidence) texts.set(id,text);
texts.set('aligned','I turned the storm mirror toward the unlit doorway. Rain climbed through the opening two paces east of the upland pool.');
texts.set('witnessed','I saw my companion turn the storm mirror. The unlit doorway two paces east of the pool held an open passage.');
texts.set('visited:maddening','I walked the inverted streets of The Maddening. A dry doorway in the rising rain leads back to the upland pool.');
texts.set('visited:underworld','I reached the Underdark. On the ash road a cleft near the western landing leads back to Rimeback Pass.');
const near = (hero, site, radius = 1.6) => hero.region_id === site.regionId &&
  Math.hypot(hero.x - site.x, hero.y - site.y) <= radius &&
  motionLineClear(site.regionId,hero,site) && motionPathClear(site.regionId,hero,site);
const opened = facts => facts.has('aligned') || facts.has('witnessed');
const knowPlace = facts => facts.has('field-sketch') || facts.has('double-horizon');
const knowGesture = facts => facts.has('rehearsal') || facts.has('shadow-trial');
const quietDoor = () => new GameError('The stone gives no passage. Look for another way to learn where it leads.',409,'REALM_UNDISCOVERED');

export function realmAt(regionId,point) {
  const id = frontierDistrictAt(regionId,point.x,point.y)?.id;
  return Object.hasOwn(names,id) ? id : null;
}

const sites = [...new Set([...encounters.map(([, , site]) => site),threshold])];
export function discoveryBoundary(regionId, from, to) {
  return sites.some(site => site.regionId === regionId &&
    near({...from,region_id:regionId},site) !== near({...to,region_id:regionId},site));
}

const insertReceipt = reusableStatement(`INSERT INTO game_adventure_receipts(character_id,event_key,amount,reason,created_at)
  SELECT $hero,$key,0,$reason,$time WHERE NOT EXISTS(
    SELECT 1 FROM game_adventure_receipts WHERE character_id=$hero AND event_key=$key)`);

function record(db,heroId,id,time) {
  // A zero-XP receipt preserves evidence without repeating an award. The
  // immutable ledger rejects replacement, so select only missing keys.
  return Boolean(insertReceipt(db).run({hero:heroId,key:prefix+id,reason:texts.get(id),time:new Date(time).toISOString()}).changes);
}

export function retainPreviousQuarryEvidence(db,hero,time) {
  // A new run has a different tune. Only personal observations outlive it.
  for (const [flag,id] of quarryEvidence) {
    if (hero[flag]) record(db,hero.character_id,id,time);
  }
}

export function createRealmDiscovery(db) {
  const rows = db.prepare(`SELECT event_key FROM game_adventure_receipts
    WHERE character_id=? AND event_key GLOB 'realm:*' ORDER BY created_at,event_key`);
  const quarryKnowledge = db.prepare('SELECT scored,listened,witnessed,discovered FROM game_quarry_heroes WHERE character_id=?');
  function factsFor(heroId) {
    const facts = new Set(rows.all(heroId).map(row => row.event_key.slice(prefix.length)));
    const quarry = quarryKnowledge.get(heroId);
    if (quarry) {
      for (const [flag,id] of quarryEvidence) if (quarry[flag]) facts.add(id);
      if (quarry.discovered) facts.add('visited:underworld');
    }
    return facts;
  }
  function rememberLocation(hero,time) {
    const realm = realmAt(hero.region_id,hero);
    return realm && record(db,hero.id,'visited:'+realm,time);
  }
  function nearby(hero,facts) {
    const actions = encounters.filter(([id,,site]) => !facts.has(id) && near(hero,site))
      .map(([id,label]) => ({id,label}));
    if (near(hero,pool)) actions.push({id:'turn-mirror',label:'Turn the mirror toward the unlit doorway'});
    if (near(hero,threshold) && (opened(facts) || facts.has('visited:maddening'))) {
      actions.push({id:'cross-threshold',label:'Step through the reflected doorway'});
    }
    return actions;
  }
  function view(hero,active) {
    const facts = factsFor(hero.id);
    return {
      realms:Object.keys(names).filter(id => facts.has('visited:'+id)),
      journal:[...facts].filter(id => texts.has(id)).map(id => ({id,text:texts.get(id)})),
      nearby:active ? nearby(hero,facts) : [],
    };
  }
  function act(hero,target,time,witnesses,markOwner) {
    const facts = factsFor(hero.id);
    if (!nearby(hero,facts).some(action => action.id === target)) throw new GameError('Approach the evidence before examining it.',409,'REALM_ACTION_UNAVAILABLE');
    if (target === 'turn-mirror') {
      if (!knowPlace(facts)) return 'The two ridges drift apart in the glass. A surveyor at Lantern Rest’s market scales or the tide posts at Mist Harbor could fix the bearing.';
      if (!knowGesture(facts)) return 'The glass catches a second shadow. Tilt it to study the shadow, or watch the surveyors at Waystone Shelter.';
      record(db,hero.id,'aligned',time);
      for (const peer of witnesses()) {
        if (peer.id !== hero.id && near(peer,pool,2.5) && record(db,peer.id,'witnessed',time)) markOwner(peer.user_id);
      }
      markOwner(hero.user_id);
      return texts.get('aligned');
    }
    // Stepping through is handled by the ordinary travel path so freight,
    // pose publication, retries and each party member's arrival remain atomic.
    if (target === 'cross-threshold') return null;
    record(db,hero.id,target,time);
    markOwner(hero.user_id);
    return texts.get(target);
  }
  function admit(hero,exit,time) {
    const target = realmAt(exit.to,exit.arrival);
    if (!target || hero.is_admin) return;
    const facts = factsFor(hero.id);
    if (!facts.has('visited:'+target) && !(exit.id === doorway.id && opened(facts))) throw quietDoor();
    record(db,hero.id,'visited:'+target,time);
  }
  function visibleRegion(region,known,hero) {
    const visible = new Set(known);
    // Support visitors may read the route out of the place their host occupies.
    const current = hero && realmAt(hero.region_id,hero);
    if (current) visible.add(current);
    const exits = region.exits.filter(exit => [realmAt(region.id,exit),realmAt(exit.to,exit.arrival)]
      .every(id => !id || visible.has(id)));
    return exits.length === region.exits.length ? region : {...region,exits};
  }
  return {act,admit,rememberLocation,view,visibleRegion};
}
