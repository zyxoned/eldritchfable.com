import { townBuilding, nearbyTownBuilding } from '../shared/town-catalog.mjs';
import { motionLineClear, motionPathClear } from '../shared/bellhouse-motion.mjs';
import { residentsAt, residentWithinReach } from '../shared/living-world.mjs';
import { GameError } from './character-control.mjs';
import { INTERIOR_SPEED, INTERIOR_STRIDE, INTERIOR_REACH, interiorFor, residentInteriorAnchor } from '../shared/town-interiors.mjs';

const roomError = message => new GameError(message,409,'TOWN_ROOM_UNAVAILABLE');

// Visits live with the game process. The hero's saved road position is always the
// physical door, including after an API restart. SQLite rolls room changes back
// with the action, and changing scene, party or generation ends the old visit.
export function createTownRooms(db) {
  db.exec(`CREATE TEMP TABLE IF NOT EXISTS town_room_visits (
    character_id TEXT PRIMARY KEY, scene_id TEXT NOT NULL, building_id TEXT NOT NULL,
    inside_x REAL, inside_y REAL, moved_at INTEGER NOT NULL, travel_credit REAL NOT NULL
  ) STRICT, WITHOUT ROWID;
  DELETE FROM town_room_visits;
  CREATE INDEX IF NOT EXISTS temp.town_visit_scene ON town_room_visits(scene_id);
  CREATE TEMP TRIGGER IF NOT EXISTS town_leave_scene AFTER UPDATE OF generation,scene_id ON game_character_locations
    WHEN NEW.generation!=OLD.generation OR NEW.scene_id IS NOT OLD.scene_id BEGIN
      DELETE FROM town_room_visits WHERE character_id=NEW.character_id;
    END;
  CREATE TEMP TRIGGER IF NOT EXISTS town_leave_party AFTER UPDATE OF party_id ON game_characters
    WHEN NEW.party_id IS NOT OLD.party_id BEGIN DELETE FROM town_room_visits WHERE character_id=NEW.id; END;
  CREATE TEMP TRIGGER IF NOT EXISTS town_deleted_hero AFTER DELETE ON game_characters BEGIN
    DELETE FROM town_room_visits WHERE character_id=OLD.id;
  END;`);
  const visit = db.prepare('SELECT building_id,inside_x,inside_y,moved_at,travel_credit FROM town_room_visits WHERE character_id=? AND scene_id=?');
  const saveFloor = db.prepare('UPDATE town_room_visits SET inside_x=?,inside_y=?,moved_at=?,travel_credit=? WHERE character_id=? AND scene_id=?');
  const publicRooms = db.prepare(`SELECT a.public_id, v.character_id, v.building_id, v.inside_x, v.inside_y FROM town_room_visits v
    JOIN game_public_actors a ON a.character_id=v.character_id WHERE v.scene_id=?`);
  const bump = db.prepare('UPDATE game_character_locations SET generation=generation+1 WHERE character_id=? AND scene_id=?');
  const save = db.prepare('INSERT INTO town_room_visits(character_id,scene_id,building_id,inside_x,inside_y,moved_at,travel_credit) VALUES(?,?,?,?,?,?,?)');
  const door = db.prepare('UPDATE game_characters SET x=?,y=?,last_move_at=max(last_move_at+1,?) WHERE id=?');
  const pose = db.prepare('UPDATE game_character_locations SET pose_x=?,pose_y=? WHERE character_id=?');
  const roomOf = (id, sceneId) => id && sceneId ? visit.get(id,sceneId)?.building_id ?? null : null;

  const position = row => Number.isFinite(row?.inside_x) && Number.isFinite(row.inside_y)
    ? {x:row.inside_x,y:row.inside_y} : null;

  function projection(id,sceneId) {
    const row=visit.get(id,sceneId);
    if (!row) return null;
    const floor=position(row);
    return floor ? {buildingId:row.building_id,position:floor} : {buildingId:row.building_id};
  }

  function requireReach(id,sceneId,anchor,description) {
    const row=visit.get(id,sceneId);
    const floor=position(row);
    if (floor && (Math.hypot(floor.x-anchor.x,floor.y-anchor.y)>INTERIOR_REACH || !interiorFor(row.building_id).interiorLineClear(floor,anchor)))
      throw roomError('Walk up to '+description+' first.');
  }

  function move(id,actor,scene,input,time) {
    const layout=interiorFor(id);
    if (actor.is_admin || actor.hp<=0 || scene?.kind!=='outdoor' || !layout)
      throw roomError('Enter the building before walking inside.');
    const row=visit.get(actor.id,scene.id), start=position(row);
    if (!start || row.building_id!==id) throw roomError('This room visit has ended.');
    const to={x:input.x,y:input.y};
    if (!layout.interiorLineClear(start,to)) throw roomError('The wall or furniture blocks that step.');
    const length=Math.hypot(to.x-start.x,to.y-start.y);
    if (length>INTERIOR_STRIDE+.000001) throw roomError('That step is too far.');
    const credit=Math.min(INTERIOR_STRIDE,row.travel_credit+Math.max(0,time-row.moved_at)*INTERIOR_SPEED/1000);
    if (length>credit+.000001) throw new GameError('Walk a little more slowly.',429,'MOVE_COOLDOWN');
    if (length<.000001) return false;
    saveFloor.run(to.x,to.y,Math.max(time,row.moved_at),Math.max(0,credit-length),actor.id,scene.id);
    return true;
  }

  function transition(kind, id, actor, scene, time) {
    const building=townBuilding(id);
    if (actor.is_admin || actor.hp<=0 || scene?.kind!=='outdoor' || building?.regionId!==actor.region_id)
      throw roomError('Use a doorway in the current town.');
    const current=roomOf(actor.id,scene.id);
    const entering=kind==='enterTownBuilding';
    if (entering && (current || nearbyTownBuilding(actor.region_id,actor)?.id!==id ||
        !motionLineClear(actor.region_id,actor,building.door) || !motionPathClear(actor.region_id,actor,building.door))) throw roomError('Walk to the entrance first.');
    if (!entering && current!==id) throw roomError('Leave through the door of your current room.');
    const floor=interiorFor(id)?.floor;
    if (!entering && floor) requireReach(actor.id,scene.id,floor.anchors.door,'the street door');
    door.run(building.door.x,building.door.y,time,actor.id);
    pose.run(building.door.x,building.door.y,actor.id);
    bump.run(actor.id,scene.id);
    if (entering) {
      const start=floor?.spawn;
      save.run(actor.id,scene.id,id,start?.x??null,start?.y??null,time,INTERIOR_STRIDE);
    }
    return (entering ? 'Entered ' : 'Left ')+building.name+'.';
  }
  function speak(id, actor, scene, time) {
    if (actor.is_admin || actor.hp<=0 || scene?.kind!=='outdoor') throw roomError('Return to town before speaking.');
    const buildingId=roomOf(actor.id,scene.id);
    const feet={x:actor.x,y:actor.y,regionId:actor.region_id,buildingId};
    const resident=residentsAt(actor.region_id,time,buildingId,{position:feet}).find(person=>person.id===id);
    if (!resident || !residentWithinReach(feet,resident) ||
        (!buildingId && !motionLineClear(actor.region_id,feet,resident))) throw roomError('Walk up to the resident first.');
    if (interiorFor(buildingId)) requireReach(actor.id,scene.id,residentInteriorAnchor(resident.id,buildingId),resident.name);
    if (resident.posture==='rest') throw roomError(resident.name+' is sleeping.');
    return resident.name;
  }

  function audience(sceneId,cache) {
    const key = 'rooms:'+sceneId;
    if (cache?.has(key)) return cache.get(key);
    const heroes = new Map(), players = new Map(), floorPositions = new Map();
    for (const row of publicRooms.all(sceneId)) {
      heroes.set(row.character_id,row.building_id);
      players.set(row.public_id,row.building_id);
      const floor=position(row);
      if (floor) floorPositions.set(row.public_id,floor);
    }
    const audience = { heroes,players,floorPositions };
    cache?.set(key,audience);
    return audience;
  }
  return {roomOf,projection,requireReach,move,transition,speak,audience};
}
