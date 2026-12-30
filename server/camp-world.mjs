import { CAMP_RULES } from '../shared/camp-catalog.mjs';
import { REGIONS, regionTile } from '../shared/world-catalog.mjs';
import { regionRefuges, townRefuge } from '../shared/town-refuges.mjs';
import { CITY_GATES, TOWN_BUILDINGS, TOWN_SITES, recoverTownPose, townWallAt } from '../shared/town-catalog.mjs';
import { LANDMARKS } from '../shared/exploration-catalog.mjs';
import { RESOURCE_NODES } from '../shared/skill-catalog.mjs';
import { MOTION_RADIUS, motionPathClear, motionWalkable, motionLineClear } from '../shared/bellhouse-motion.mjs';
import { transaction } from './database.mjs';
import { ordinaryFrom, bindings } from './seat-eligibility.mjs';
import { ordinaryVisit, applyHealing } from './encounter-contributions.mjs';
import { resolveScene } from './world-scenes.mjs';
import { bindCampWorld, createCampInnService } from './camps-and-inns.mjs';

const distance = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
const squareOffsets = [-0.45,0,0.45];
const empty = () => null;
export function refugeBoundary(regionId, from, to) {
  const dx=to.x-from.x, dy=to.y-from.y, length=dx*dx+dy*dy;
  return regionRefuges(regionId).some(inn => {
    const t=length ? Math.max(0,Math.min(1,((inn.x-from.x)*dx+(inn.y-from.y)*dy)/length)) : 0;
    return distance(inn,{x:from.x+t*dx,y:from.y+t*dy})<=inn.radius;
  });
}

export function createCampWorld(db,{now,maxHp,reservesSite=empty,roomOf=empty}) {
  const actorQuery=db.prepare(`SELECT c.*,l.pose_x,l.pose_y,l.scene_id,l.realm_id,l.generation,ctl.revision,
    min(c.active_until,ctl.expires_at,(SELECT expires_at FROM game_world_seats WHERE character_id=c.id),
      (SELECT CAST(round(unixepoch(sess.expires_at,'subsec')*1000) AS INTEGER) FROM account_sessions sess WHERE sess.token_hash=ctl.session_hash)) AS lease_until
    `+ordinaryFrom+` AND c.id=$hero AND ctl.session_hash IS NOT NULL`);
  function currentActor(hero,time) {
    const row=actorQuery.get({...bindings(time),hero});
    if (!row) return null;
    const scene=resolveScene(db,row,time);
    if (!scene || scene.sceneId!==row.scene_id) return null;
    const position = recoverTownPose(row.region_id,{x:row.pose_x??row.x,y:row.pose_y??row.y});
    return {...row,townBuildingId:scene.kind==='outdoor' ? roomOf(hero,scene.sceneId) : null,userId:row.user_id,heroId:row.id,partyId:row.party_id,realmId:row.realm_id,
      sceneId:scene.sceneId,sceneKind:scene.kind,sceneGeneration:scene.generation,controlRevision:row.revision,
      role:'ordinary',leaseUntil:row.lease_until,connected:true,living:row.hp>0,motionRevision:0,
      ...position};
  }
  const reachable=(a,p)=>motionLineClear(a.region_id,a,p) && motionPathClear(a.region_id,a,p);
  function refugeAt(a) {
    if (a.sceneKind!=='outdoor') return null;
    const inReach = inn => inn && distance(a,inn)<=CAMP_RULES.placementRange && reachable(a,inn);
    const inn = a.townBuildingId ? townRefuge(a.townBuildingId) : regionRefuges(a.region_id).find(inReach);
    return inReach(inn) ? {...inn,sceneId:a.sceneId} : null;
  }
  const bridgeLanes = new Map(Object.values(REGIONS).map(r=>{
    const lanes=[];
    for (let y=1;y<r.height-1;y++) for (let x=1;x<r.width-1;x++) {
      if (regionTile(r.id,x,y)==='bridge') lanes.push({x,y,radius:1.25});
    }
    return [r.id,lanes];
  }));
  const reserved = new Map(Object.values(REGIONS).map(r=>[r.id,[
    {...r.spawn,radius:2.5},{...r.shrine,radius:2},...regionRefuges(r.id),...r.exits,...r.enemies,...r.crystals,...bridgeLanes.get(r.id),
    ...RESOURCE_NODES.filter(n=>n.regionId===r.id),...LANDMARKS.filter(n=>n.regionId===r.id),
    ...TOWN_BUILDINGS.filter(building=>building.regionId===r.id).map(building=>({...building.door,radius:1})),
    ...[...CITY_GATES,...TOWN_SITES].filter(site=>site.regionId===r.id).map(site=>({...site,radius:1})),
  ]]));
  function siteAllowed(a,kind,cells,time,neighbors) {
    if (a.sceneKind!=='outdoor' || a.townBuildingId) return false;
    const region=a.region_id;
    for (const cell of cells) {
      if (neighbors.some(other=>other.x===cell.x && other.y===cell.y)) return false;
      for (const dx of squareOffsets) for (const dy of squareOffsets) {
        const p={x:cell.x+dx,y:cell.y+dy};
        if (!motionWalkable(region,p) || ['bridge','water'].includes(regionTile(region,cell.x,cell.y))
          || !motionPathClear(region,cell,p) || reservesSite(region,p)
          || reserved.get(region).some(target=>distance(p,target)<=(target.radius??1.6))) return false;
      }
    }
    return true;
  }
  const lastCombat=db.prepare('SELECT hostile_at FROM game_hostile_activity WHERE character_id=?');
  const enemies=db.prepare('SELECT enemies_json FROM game_scenes WHERE id=?');
  const fighting=db.prepare(`SELECT DISTINCT g.enemy_id,g.spawn_id FROM encounter_generations g
    JOIN encounter_credits c ON c.encounter_id=g.id WHERE g.scene_id=? AND g.settled_at IS NULL AND c.character_id=?`);
  const threatens=(a,e)=>distance(a,e)<=2 && motionLineClear(a.region_id,a,e) &&
    !(a.sceneKind==='outdoor' && refugeBoundary(a.region_id,a,e));
  function nextThreatAt(a,time) {
    if (a.townBuildingId) return null;
    const pending=JSON.parse(enemies.get(a.sceneId)?.enemies_json??'[]')
      .filter(e=>e.hp<=0 && e.respawnAt>time && threatens(a,e)).map(e=>e.respawnAt);
    return pending.length ? Math.min(...pending) : null;
  }
  function threatAt(a,time) {
    const at=lastCombat.get(a.heroId)?.hostile_at??null;
    let danger=false;
    if (!a.townBuildingId && (a.sceneKind==='outdoor' || a.sceneKind==='legacy')) {
      const lives=JSON.parse(enemies.get(a.sceneId)?.enemies_json??'[]');
      const active=fighting.all(a.sceneId,a.heroId);
      danger=lives.some(e=>(e.hp>0 || e.respawnAt>0 && e.respawnAt<=time) &&
        !(a.sceneKind==='outdoor' && refugeBoundary(a.region_id,a,e)) &&
        ((e.hp>0 && active.some(f=>e.id===f.enemy_id && e.spawnId===f.spawn_id)) || threatens(a,e)));
    }
    return {danger,lastCombatAt:at,lastDangerAt:null};
  }
  // Revocation and disablement carry real timestamps even if an independent writer acted before the sweeper.
  const lostAccess=db.prepare(`SELECT s.revoked_at,u.disabled_at FROM game_character_control ctl JOIN account_users u ON u.id=ctl.user_id
    LEFT JOIN account_sessions s ON s.token_hash=ctl.session_hash AND s.user_id=ctl.user_id WHERE ctl.user_id=?`);
  function presence(ctx,time) {
    const custody=lostAccess.get(ctx.userId);
    const recorded=[custody?.revoked_at,custody?.disabled_at].map(value=>value ? Date.parse(value) : NaN)
      .filter(at=>at>=ctx.since && at<=time && at<=ctx.leaseUntil);
    if (recorded.length) return {state:'departed',at:Math.min(...recorded)};
    if (ctx.leaseUntil<=time) return {state:'expired',at:ctx.leaseUntil};
    const a=currentActor(ctx.heroId,time);
    if (!a || !a.living || ['userId','partyId','realmId','sceneId','sceneGeneration','controlRevision'].some(k=>ctx[k]!==a[k])
      || ctx.target.kind==='camp' && ctx.target.x!=null && (distance(a,ctx.target)>CAMP_RULES.campRange || !reachable(a,ctx.target))) {
      return {state:'departed',at:time};
    }
    return {state:'present',actor:a,continuousSince:ctx.since};
  }
  function healed(a,hpBefore,hpAfter,maxHp,rest) {
    applyHealing(db,null,ordinaryVisit(db,a),{id:'camp-rest:'+JSON.stringify([a.heroId,rest.started_at,rest.due_at]),
      time:rest.due_at,inRange:true,lineOfSight:true,hpBefore,hpAfter,maxHp});
  }
  // A fire or tent pitched here before the town existed can still be used or
  // packed from the public door. Its stored identity and owner stay intact.
  function projectSite(site,regionId=site?.region_id) {
    if (!site) return site;
    const wall=townWallAt(regionId,site,MOTION_RADIUS) ||
      (site.kind==='tent' && townWallAt(regionId,{x:site.x+1,y:site.y},MOTION_RADIUS));
    return wall ? {...site,x:wall.door.x,y:wall.door.y} : site;
  }
  const domain=createCampInnService(db,{now,currentActor,presence,siteAllowed,reachable,refugeAt,threatAt,nextThreatAt,maxHp,healed,projectSite});
  const oneCamp=db.prepare('SELECT c.*,s.region_id FROM game_camps c JOIN game_scenes s ON s.id=c.scene_id WHERE c.realm_id=? AND c.party_id=?');
  const localCamp=db.prepare('SELECT * FROM game_camps WHERE realm_id=? AND party_id=? AND scene_id=?');
  const structures=db.prepare('SELECT scene_id,id,kind,x,y FROM game_camp_structures WHERE scene_id=? ORDER BY id');
  const consumers=db.prepare('SELECT character_id FROM game_camp_rests UNION SELECT character_id FROM game_camp_occupants');
  const tracks=db.prepare('SELECT 1 FROM game_camp_rests WHERE character_id=? UNION ALL SELECT 1 FROM game_camp_occupants WHERE character_id=? LIMIT 1');
  function partyCamp(realm,party) {
    const c=projectSite(oneCamp.get(realm,party));
    return c ? {id:c.id,name:'Party camp',sceneId:c.scene_id,x:c.x,y:c.y,vacantSince:c.vacant_since} : null;
  }
  function change(ids,time,fn) {
    const affected=ids===null ? consumers.all().map(r=>r.character_id) : ids.filter(id=>id && tracks.get(id,id));
    return affected.length ? domain.reconcileCharacterPresence(affected,time,fn) : fn();
  }
  const relatedConsumers=db.prepare(`SELECT id FROM game_characters c JOIN game_character_locations l ON l.character_id=c.id
    WHERE c.id IN (SELECT character_id FROM game_camp_rests UNION SELECT character_id FROM game_camp_occupants)
    AND (c.user_id=$user OR c.party_id=(SELECT party_id FROM game_selected_characters WHERE user_id=$user) OR l.scene_id IN
      (SELECT scene_id FROM game_character_locations l JOIN game_selected_characters h ON h.id=l.character_id WHERE h.user_id=$user
       UNION SELECT scene_id FROM game_visitor_locations l JOIN game_admin_characters v ON v.id=l.visitor_id WHERE v.user_id=$user))`);
  const selected=db.prepare('SELECT selected_character_id AS id FROM game_character_control WHERE user_id=?');
  function changeForUser(user,time,fn,mayCreateConsumer) {
    const ids=relatedConsumers.all({user}).map(row=>row.id);
    if (mayCreateConsumer) {
      const hero=selected.get(user)?.id;
      if (hero && !ids.includes(hero)) ids.push(hero);
    }
    return ids.length ? domain.reconcileCharacterPresence(ids,time,fn) : fn();
  }
  function maintenance(time) {
    // Resolve the original expiry before a new admission or controller renewal can extend it.
    domain.settleConsumers(time);
    db.prepare('DELETE FROM game_camps WHERE vacant_since<=?').run(time-CAMP_RULES.vacancyMs);
    db.prepare('DELETE FROM game_inn_drinks WHERE expires_at<=?').run(time);
    db.prepare('DELETE FROM game_camp_quiet_deadlines WHERE due_at<=?').run(time);
  }
  const nextDeadline=db.prepare(`SELECT min(deadline) AS deadline FROM (
    SELECT min(due_at)+1 AS deadline FROM game_camp_rests UNION ALL SELECT min(lease_until) FROM game_camp_rests
    UNION ALL SELECT min(hazard_at) FROM game_camp_rests UNION ALL SELECT min(lease_until) FROM game_camp_occupants UNION ALL SELECT min(vacant_since)+7200000 FROM game_camps
    UNION ALL SELECT min(expires_at) FROM game_inn_drinks UNION ALL SELECT min(due_at) FROM game_camp_quiet_deadlines)`);
  function status(hero,time) {
    const a=currentActor(hero,time);
    if (!a) return null;
    const {partyCamp,nearby,...personal}=domain.project(a,time,false);
    return personal;
  }
  function safeRefugeAt(actor,time) {
    if (!actor || actor.is_admin) return null;
    const a=currentActor(actor.id,time);
    if (!a || !a.living || a.userId!==actor.user_id) return null;
    const place=refugeAt(a);
    if (!place) return null;
    const status=domain.project(a,time,false);
    return {...place,canRest:status.canRest,canRespec:status.canRespec,canExtract:status.canExtract,canDrink:true};
  }
  const ownTent=db.prepare("SELECT scene_id,kind,x,y FROM game_camp_structures WHERE owner_id=? AND kind='tent' AND scene_id=?");
  function crossesActionBoundary(row,from,to,place) {
    const region=REGIONS[row.region_id];
    if (!region) return false;
    const changed=(p,range)=>{
      const allowed=point=>distance(p,point)<=range && reachable({...point,region_id:row.region_id},p);
      return allowed(from)!==allowed(to);
    };
    place ??= resolveScene(db,row,now());
    if (place?.kind!=='outdoor') return false;
    if (regionRefuges(region.id).some(inn=>changed(inn,CAMP_RULES.placementRange))) return true;
    const c=projectSite(localCamp.get(place.realmId,row.party_id,place.sceneId),region.id);
    if (c && changed(c,CAMP_RULES.campRange)) return true;
    if (c && distance(to,c)<=CAMP_RULES.campRange && distance(from,c)<=CAMP_RULES.campRange) {
      const live=JSON.parse(enemies.get(c.scene_id).enemies_json);
      const threat=p=>live.some(e=>(e.hp>0 || e.respawnAt && e.respawnAt<=now()) &&
        threatens({...p,region_id:region.id,sceneKind:place.kind},e));
      if (threat(from)!==threat(to)) return true;
    }
    if (c && changed(c,CAMP_RULES.placementRange)) return true;
    const tent=projectSite(ownTent.get(row.id,place.sceneId),region.id);
    return !!tent && changed(tent,CAMP_RULES.placementRange);
  }
  const service={changeForUser,
    readAt(actor,time,read) {
      const operation=()=>{change([actor.id],time,()=>{}); maintenance(time); return read();};
      return db.isTransaction ? operation() : transaction(db,operation);
    },
    nextDeadline:()=>nextDeadline.get().deadline,crossesActionBoundary,change,maintenance,partyCamp,status,safeRefugeAt,threatAt,currentActor,
    structures:(id,regionId)=>structures.all(id).map(site=>projectSite(site,regionId)).map(({id,kind,x,y})=>({id,kind,x,y,name:kind==='fire'?'Campfire':'Tent',blocking:false})),
    movement:domain.movement, apply:domain.applyAcceptedAction};
  bindCampWorld(db,service);
  return service;
}
