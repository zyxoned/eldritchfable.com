CREATE TABLE game_world_instances (
  id TEXT PRIMARY KEY,
  realm_id TEXT NOT NULL REFERENCES game_realms(id),
  creation_order INTEGER NOT NULL CHECK(creation_order>0),
  UNIQUE(realm_id,creation_order)
) STRICT;
INSERT INTO game_world_instances SELECT id||'-original',id,1 FROM game_realms;
ALTER TABLE game_scenes ADD COLUMN instance_id TEXT REFERENCES game_world_instances(id);
UPDATE game_scenes SET instance_id=realm_id||'-original' WHERE kind='outdoor';
DROP INDEX game_outdoor_identity;
CREATE UNIQUE INDEX game_outdoor_identity ON game_scenes(realm_id,instance_id,region_id) WHERE kind='outdoor';
CREATE TRIGGER game_outdoor_instance_insert BEFORE INSERT ON game_scenes
WHEN (NEW.kind='outdoor')!=(NEW.instance_id IS NOT NULL) OR
  (NEW.kind='outdoor' AND NOT EXISTS(SELECT 1 FROM game_world_instances WHERE id=NEW.instance_id AND realm_id=NEW.realm_id))
BEGIN SELECT RAISE(ABORT,'Invalid outdoor world'); END;
CREATE TRIGGER game_scene_world_immutable BEFORE UPDATE OF realm_id,kind,instance_id ON game_scenes
WHEN NEW.realm_id!=OLD.realm_id OR NEW.kind!=OLD.kind OR NEW.instance_id IS NOT OLD.instance_id
BEGIN SELECT RAISE(ABORT,'Immutable scene world'); END;
CREATE TRIGGER game_instance_identity BEFORE UPDATE OF id,realm_id,creation_order ON game_world_instances
BEGIN SELECT RAISE(ABORT,'Immutable world identity'); END;

ALTER TABLE game_character_locations ADD COLUMN instance_id TEXT REFERENCES game_world_instances(id);
ALTER TABLE game_visitor_locations ADD COLUMN instance_id TEXT REFERENCES game_world_instances(id);
UPDATE game_character_locations SET instance_id=realm_id||'-original' WHERE scene_id IS NOT NULL OR road_id IS NOT NULL
  OR return_scene_id IS NOT NULL OR EXISTS(SELECT 1 FROM game_shared_road_returns r WHERE r.character_id=game_character_locations.character_id);
UPDATE game_visitor_locations SET instance_id=realm_id||'-original' WHERE scene_id IS NOT NULL OR road_id IS NOT NULL;
CREATE UNIQUE INDEX game_character_home ON game_character_locations(character_id,instance_id);
CREATE UNIQUE INDEX game_visitor_home ON game_visitor_locations(visitor_id,instance_id);
CREATE TABLE game_world_seats (
  user_id TEXT PRIMARY KEY REFERENCES account_users(id) ON DELETE CASCADE,
  instance_id TEXT NOT NULL REFERENCES game_world_instances(id),
  slot INTEGER NOT NULL CHECK(slot BETWEEN 1 AND 8),
  character_id TEXT UNIQUE REFERENCES game_characters(id) ON DELETE CASCADE,
  visitor_id TEXT UNIQUE REFERENCES game_admin_characters(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL,
  CHECK((character_id IS NULL)!=(visitor_id IS NULL)),
  UNIQUE(instance_id,slot),
  FOREIGN KEY(character_id,instance_id) REFERENCES game_character_locations(character_id,instance_id) ON DELETE CASCADE,
  FOREIGN KEY(visitor_id,instance_id) REFERENCES game_visitor_locations(visitor_id,instance_id) ON DELETE CASCADE
) STRICT;
CREATE TABLE game_world_invites (
  token TEXT PRIMARY KEY,
  host_id TEXT NOT NULL REFERENCES game_characters(id) ON DELETE CASCADE,
  party_id TEXT NOT NULL REFERENCES game_parties(id),
  instance_id TEXT NOT NULL REFERENCES game_world_instances(id),
  UNIQUE(host_id,party_id,instance_id)
) STRICT;
CREATE TABLE game_world_rendezvous (
  party_id TEXT NOT NULL REFERENCES game_parties(id),
  operation_id TEXT NOT NULL,
  instance_id TEXT NOT NULL REFERENCES game_world_instances(id),
  expires_at INTEGER NOT NULL,
  PRIMARY KEY(party_id,operation_id)
) STRICT;
CREATE TRIGGER game_character_seat_claim BEFORE INSERT ON game_world_seats
WHEN NEW.character_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM game_characters actor JOIN game_character_locations l ON l.character_id=actor.id
  WHERE actor.id=NEW.character_id AND actor.user_id=NEW.user_id AND l.instance_id=NEW.instance_id
  AND NOT EXISTS(SELECT 1 FROM game_scenes s WHERE s.id=l.scene_id AND s.kind='outdoor' AND s.instance_id!=NEW.instance_id))
BEGIN SELECT RAISE(ABORT,'Invalid world seat owner or location'); END;
CREATE TRIGGER game_character_seat_location BEFORE UPDATE OF scene_id,instance_id,realm_id ON game_character_locations
WHEN EXISTS(SELECT 1 FROM game_world_seats seat WHERE seat.character_id=NEW.character_id AND (seat.instance_id IS NOT NEW.instance_id OR
    EXISTS(SELECT 1 FROM game_scenes s WHERE s.id=NEW.scene_id AND s.kind='outdoor' AND s.instance_id!=seat.instance_id)))
  OR (NEW.instance_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM game_world_instances i WHERE i.id=NEW.instance_id AND i.realm_id=NEW.realm_id))
BEGIN SELECT RAISE(ABORT,'World seat and scene differ'); END;
CREATE TRIGGER game_character_seat_lease AFTER UPDATE OF active_until ON game_characters WHEN NEW.active_until!=OLD.active_until BEGIN
  DELETE FROM game_world_seats WHERE character_id=NEW.id AND NEW.active_until=0;
  UPDATE game_world_seats SET expires_at=NEW.active_until WHERE character_id=NEW.id AND NEW.active_until>0;
END;
CREATE TRIGGER game_visitor_seat_claim BEFORE INSERT ON game_world_seats
WHEN NEW.visitor_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM game_admin_characters actor JOIN game_visitor_locations l ON l.visitor_id=actor.id
  WHERE actor.id=NEW.visitor_id AND actor.user_id=NEW.user_id AND l.instance_id=NEW.instance_id
  AND NOT EXISTS(SELECT 1 FROM game_scenes s WHERE s.id=l.scene_id AND s.kind='outdoor' AND s.instance_id!=NEW.instance_id))
BEGIN SELECT RAISE(ABORT,'Invalid world seat owner or location'); END;
CREATE TRIGGER game_visitor_seat_location BEFORE UPDATE OF scene_id,instance_id,realm_id ON game_visitor_locations
WHEN EXISTS(SELECT 1 FROM game_world_seats seat WHERE seat.visitor_id=NEW.visitor_id AND (seat.instance_id IS NOT NEW.instance_id OR
    EXISTS(SELECT 1 FROM game_scenes s WHERE s.id=NEW.scene_id AND s.kind='outdoor' AND s.instance_id!=seat.instance_id)))
  OR (NEW.instance_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM game_world_instances i WHERE i.id=NEW.instance_id AND i.realm_id=NEW.realm_id))
BEGIN SELECT RAISE(ABORT,'World seat and scene differ'); END;
CREATE TRIGGER game_visitor_seat_lease AFTER UPDATE OF active_until ON game_admin_characters WHEN NEW.active_until!=OLD.active_until BEGIN
  DELETE FROM game_world_seats WHERE visitor_id=NEW.id AND NEW.active_until=0;
  UPDATE game_world_seats SET expires_at=NEW.active_until WHERE visitor_id=NEW.id AND NEW.active_until>0;
END;
CREATE TRIGGER game_retire_world_invite AFTER DELETE ON game_world_seats WHEN OLD.character_id IS NOT NULL BEGIN
  DELETE FROM game_world_invites WHERE host_id=OLD.character_id;
END;
CREATE TRIGGER game_world_seat_identity BEFORE UPDATE OF user_id,instance_id,slot,character_id,visitor_id ON game_world_seats
BEGIN SELECT RAISE(ABORT,'Reclaim transferred seat'); END;
