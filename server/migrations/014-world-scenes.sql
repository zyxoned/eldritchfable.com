-- Existing party and regional populations remain available as historical evidence.
CREATE TABLE game_realms (
  id TEXT PRIMARY KEY
) STRICT;
INSERT INTO game_realms VALUES('mossvale');

CREATE TABLE game_legacy_parties (
  party_id TEXT PRIMARY KEY REFERENCES game_parties(id)
) STRICT;
INSERT INTO game_legacy_parties SELECT id FROM game_parties;

CREATE TABLE game_scenes (
  id TEXT PRIMARY KEY,
  realm_id TEXT NOT NULL REFERENCES game_realms(id),
  kind TEXT NOT NULL CHECK(kind IN ('legacy','outdoor','dungeon','authored')),
  region_id TEXT, party_id TEXT REFERENCES game_parties(id),
  run_id TEXT, stage INTEGER, event_id TEXT REFERENCES game_authored_events(id),
  revision INTEGER NOT NULL DEFAULT 0 CHECK(revision>=0),
  enemies_json TEXT, effects_json TEXT,
  UNIQUE(realm_id,id),
  FOREIGN KEY(run_id,stage) REFERENCES game_route_stages(run_id,stage),
  CHECK ((kind IN ('legacy','outdoor') AND region_id IS NOT NULL AND (party_id IS NOT NULL)=(kind='legacy')
    AND run_id IS NULL AND stage IS NULL AND event_id IS NULL
    AND enemies_json IS NOT NULL AND json_type(enemies_json)='array'
    AND effects_json IS NOT NULL AND json_type(effects_json)='array')
    OR (kind IN ('dungeon','authored') AND region_id IS NULL AND party_id IS NULL
    AND (run_id IS NOT NULL)=(kind='dungeon') AND (stage IS NOT NULL)=(kind='dungeon')
    AND (event_id IS NOT NULL)=(kind='authored') AND enemies_json IS NULL AND effects_json IS NULL))
) STRICT;
CREATE UNIQUE INDEX game_outdoor_identity ON game_scenes(realm_id,region_id) WHERE kind='outdoor';
CREATE UNIQUE INDEX game_legacy_identity ON game_scenes(realm_id,party_id,region_id) WHERE kind='legacy';
CREATE UNIQUE INDEX game_dungeon_identity ON game_scenes(realm_id,run_id,stage) WHERE kind='dungeon';
CREATE UNIQUE INDEX game_authored_identity ON game_scenes(realm_id,event_id) WHERE kind='authored';

CREATE TABLE game_scene_nodes (
  scene_id TEXT NOT NULL REFERENCES game_scenes(id), node_id TEXT NOT NULL, available_at INTEGER NOT NULL,
  PRIMARY KEY(scene_id,node_id)
) STRICT;
CREATE TABLE game_scene_damage (
  scene_id TEXT NOT NULL REFERENCES game_scenes(id), enemy_id TEXT NOT NULL, spawn_id TEXT NOT NULL,
  character_id TEXT NOT NULL REFERENCES game_characters(id), damage INTEGER NOT NULL CHECK(damage>0), damaged_at INTEGER NOT NULL,
  PRIMARY KEY(scene_id,enemy_id,spawn_id,character_id)
) STRICT;
CREATE TABLE game_character_locations (
  character_id TEXT PRIMARY KEY REFERENCES game_characters(id) ON DELETE CASCADE,
  realm_id TEXT NOT NULL REFERENCES game_realms(id),
  pose_x REAL, pose_y REAL,
  scene_id TEXT, road_id TEXT, generation INTEGER NOT NULL DEFAULT 0 CHECK(generation>=0),
  return_scene_id TEXT, return_x REAL, return_y REAL,
  CHECK ((return_scene_id IS NULL)=(return_x IS NULL) AND (return_x IS NULL)=(return_y IS NULL)),
  FOREIGN KEY(realm_id,return_scene_id) REFERENCES game_scenes(realm_id,id),
  CHECK ((pose_x IS NULL)=(pose_y IS NULL)),
  FOREIGN KEY(realm_id,scene_id) REFERENCES game_scenes(realm_id,id),
  FOREIGN KEY(realm_id,road_id) REFERENCES game_scenes(realm_id,id)
) STRICT;
CREATE TABLE game_visitor_locations (
  visitor_id TEXT PRIMARY KEY REFERENCES game_admin_characters(id) ON DELETE CASCADE,
  realm_id TEXT NOT NULL REFERENCES game_realms(id),
  pose_x REAL, pose_y REAL,
  scene_id TEXT, road_id TEXT, generation INTEGER NOT NULL DEFAULT 0 CHECK(generation>=0),
  CHECK ((pose_x IS NULL)=(pose_y IS NULL)),
  FOREIGN KEY(realm_id,scene_id) REFERENCES game_scenes(realm_id,id),
  FOREIGN KEY(realm_id,road_id) REFERENCES game_scenes(realm_id,id)
) STRICT;
CREATE TABLE game_legacy_bookmarks (
  character_id TEXT NOT NULL REFERENCES game_characters(id) ON DELETE CASCADE,
  party_id TEXT NOT NULL REFERENCES game_parties(id), scene_id TEXT NOT NULL REFERENCES game_scenes(id),
  x REAL NOT NULL, y REAL NOT NULL,
  origin TEXT NOT NULL CHECK(origin IN ('saved-seat','accepted','owner')),
  PRIMARY KEY(character_id,party_id)
) STRICT;
CREATE TABLE game_world_discrepancies (
  source_table TEXT NOT NULL, source_key TEXT NOT NULL, reason TEXT NOT NULL,
  PRIMARY KEY(source_table,source_key,reason)
) STRICT;
INSERT INTO game_character_locations(character_id,realm_id) SELECT id,'mossvale' FROM game_characters;
INSERT INTO game_visitor_locations(visitor_id,realm_id) SELECT id,'mossvale' FROM game_admin_characters;
CREATE TRIGGER game_new_hero_world AFTER INSERT ON game_characters BEGIN
  INSERT INTO game_character_locations(character_id,realm_id) VALUES(NEW.id,'mossvale');
END;
CREATE TRIGGER game_new_visitor_world AFTER INSERT ON game_admin_characters BEGIN
  INSERT INTO game_visitor_locations(visitor_id,realm_id) VALUES(NEW.id,'mossvale');
END;
-- A new private stage/event gets its identity in the transaction that creates it.
CREATE TRIGGER game_new_dungeon_scene AFTER INSERT ON game_route_stages BEGIN
  INSERT INTO game_scenes(id,realm_id,kind,run_id,stage) VALUES(lower(hex(randomblob(16))),'mossvale','dungeon',NEW.run_id,NEW.stage);
END;
CREATE TRIGGER game_new_authored_scene AFTER INSERT ON game_authored_events BEGIN
  INSERT INTO game_scenes(id,realm_id,kind,event_id) VALUES(lower(hex(randomblob(16))),'mossvale','authored',NEW.id);
END;
INSERT INTO game_scenes(id,realm_id,kind,run_id,stage) SELECT lower(hex(randomblob(16))),'mossvale','dungeon',run_id,stage FROM game_route_stages;
INSERT INTO game_scenes(id,realm_id,kind,event_id) SELECT lower(hex(randomblob(16))),'mossvale','authored',id FROM game_authored_events;

CREATE TRIGGER game_dungeon_scene_revision AFTER UPDATE OF enemy_hp,status ON game_route_stages
WHEN NEW.enemy_hp!=OLD.enemy_hp OR NEW.status!=OLD.status BEGIN
  UPDATE game_scenes SET revision=revision+1 WHERE run_id=NEW.run_id AND stage=NEW.stage;
END;
CREATE TRIGGER game_authored_scene_revision AFTER UPDATE OF enemy_hp,phase,rounds,outcome ON game_authored_events
WHEN NEW.enemy_hp!=OLD.enemy_hp OR NEW.phase!=OLD.phase OR NEW.rounds!=OLD.rounds OR NEW.outcome IS NOT OLD.outcome BEGIN
  UPDATE game_scenes SET revision=revision+1 WHERE event_id=NEW.id;
END;

CREATE TRIGGER game_characters_reset_road_pose AFTER UPDATE OF region_id,x,y ON game_characters
WHEN NEW.region_id!=OLD.region_id OR NEW.x!=OLD.x OR NEW.y!=OLD.y BEGIN
  UPDATE game_character_locations SET pose_x=NULL,pose_y=NULL WHERE character_id=NEW.id AND pose_x IS NOT NULL;
END;

CREATE TRIGGER game_admin_characters_reset_road_pose AFTER UPDATE OF region_id,x,y ON game_admin_characters
WHEN NEW.region_id!=OLD.region_id OR NEW.x!=OLD.x OR NEW.y!=OLD.y BEGIN
  UPDATE game_visitor_locations SET pose_x=NULL,pose_y=NULL WHERE visitor_id=NEW.id AND pose_x IS NOT NULL;
END;
