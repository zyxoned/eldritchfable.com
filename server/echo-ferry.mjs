import { ECHO_BELLS, ECHO_FERRY_BOARD_MS, ECHO_FERRY_LAND_MS, ECHO_FERRY_HOME_MS, echoRiderPose } from '../shared/echo-ferry.mjs';
import { frontierDistrictAt } from '../shared/frontier-catalog.mjs';
import { GameError } from './character-control.mjs';
import { actorLocation } from './world-scenes.mjs';

const isSkiff = effect => effect.type==='echo-skiff';
export const liveSceneEffect = (effect,time) => time < effect.at + (isSkiff(effect) ? ECHO_FERRY_HOME_MS : 1600);
export function trimCombatEffects(effects,time) {
  const live=effects.filter(effect=>liveSceneEffect(effect,time));
  return [...live.filter(isSkiff),...live.filter(effect=>!isSkiff(effect)).slice(-24)];
}

export function createEchoFerries(db,publicId,markOwner) {
  const raw=db.prepare('SELECT effects_json FROM game_scenes WHERE id=?');
  const seats=db.prepare('SELECT user_id FROM game_world_seats WHERE instance_id=? AND expires_at>?');
  function trips(sceneId,time) {
    const effects=sceneId && raw.get(sceneId)?.effects_json;
    return effects ? JSON.parse(effects).filter(effect=>isSkiff(effect) && liveSceneEffect(effect,time)) : [];
  }
  function board(world,hero,source,bell,time) {
    if (world.scene?.kind!=='outdoor' || !source.instanceId || hero.hp<=0)
      throw new GameError('Ring the bell from the inhabited riverbank.',409,'FERRY_UNAVAILABLE');
    let trip=world.effects.find(effect=>isSkiff(effect) && effect.exitId===bell.id && liveSceneEffect(effect,time));
    if (trip && time>=trip.at+ECHO_FERRY_BOARD_MS) throw new GameError('The skiff is on the river. Wait for its return bell.',409,'FERRY_AWAY');
    if (!trip) {
      trip={type:'echo-skiff',exitId:bell.id,at:time,riders:[]};
      world.effects.push(trip);
    }
    const alias=publicId(hero.id,hero.is_admin);
    if (!trip.riders.includes(alias)) trip.riders.push(alias);
    world.sceneChanged=true;
    for(const seat of seats.all(source.instanceId,time)) markOwner(seat.user_id);
  }
  function riderPose(hero,time,sceneId) {
    // An accepted crossing stores its safe disembarkation and the shared
    // manifest atomically. Until docking, the manifest owns the rider's pose.
    if (!hero || hero.region_id!=='mistHarbor' || !ECHO_BELLS.some(b=>hero.x===b.arrival.x && hero.y===b.arrival.y)) return null;
    const alias=hero.public_id || publicId(hero.id,hero.is_admin);
    const trip=trips(sceneId || actorLocation(db,hero)?.scene_id,time)
      .find(entry=>time<entry.at+ECHO_FERRY_LAND_MS && entry.riders.includes(alias));
    if (!trip) return null;
    const point=echoRiderPose(trip.exitId,time-trip.at,trip.riders.indexOf(alias));
    return {...point,checkpoint:{x:Math.round(point.x),y:Math.round(point.y)}};
  }
  function canDisembark(hero,time,sceneId) {
    if (riderPose(hero,time,sceneId)) throw new GameError('Stay aboard until the skiff reaches the steps.',409,'FERRY_UNDERWAY');
  }
  function view(hero,sceneId,time) {
    if (!hero || hero.region_id!=='mistHarbor' || frontierDistrictAt(hero.region_id,hero.x,hero.y)?.id!=='underworld') return [];
    return trips(sceneId,time).map(trip=>({exitId:trip.exitId,startedAt:trip.at,riders:time<trip.at+ECHO_FERRY_LAND_MS ? trip.riders : []}));
  }
  return {board,riderPose,canDisembark,view};
}
