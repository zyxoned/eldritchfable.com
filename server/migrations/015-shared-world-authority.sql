CREATE TABLE game_owner_versions (
  user_id TEXT PRIMARY KEY REFERENCES account_users(id) ON DELETE CASCADE,
  version INTEGER NOT NULL CHECK(version >= 0)
) STRICT;

-- Public identifiers keep historical account-derived IDs out of shared frames.
-- New game-generated UUIDs remain compatible with existing character displays.
CREATE TABLE game_public_actors (
  public_id TEXT PRIMARY KEY,
  character_id TEXT UNIQUE REFERENCES game_characters(id) ON DELETE CASCADE,
  visitor_id TEXT UNIQUE REFERENCES game_admin_characters(id) ON DELETE CASCADE,
  CHECK ((character_id IS NULL) != (visitor_id IS NULL))
) STRICT;
INSERT INTO game_public_actors(public_id,character_id)
SELECT CASE WHEN length(id)=36 AND instr(id,user_id)=0 AND id NOT GLOB '*[^0-9a-f-]*'
  AND NOT EXISTS(SELECT 1 FROM account_users u WHERE u.id=c.id)
  THEN id ELSE lower(hex(randomblob(16))) END,id FROM game_characters c;
INSERT INTO game_public_actors(public_id,visitor_id)
SELECT CASE WHEN length(id)=36 AND instr(id,user_id)=0 AND id NOT GLOB '*[^0-9a-f-]*'
  AND NOT EXISTS(SELECT 1 FROM account_users u WHERE u.id=v.id)
  AND NOT EXISTS(SELECT 1 FROM game_public_actors a WHERE a.public_id=v.id)
  THEN id ELSE lower(hex(randomblob(16))) END,id FROM game_admin_characters v;
CREATE TRIGGER game_public_hero AFTER INSERT ON game_characters BEGIN
  INSERT INTO game_public_actors(public_id,character_id)
  VALUES(CASE WHEN length(NEW.id)=36 AND instr(NEW.id,NEW.user_id)=0 AND NEW.id NOT GLOB '*[^0-9a-f-]*'
    AND NOT EXISTS(SELECT 1 FROM account_users u WHERE u.id=NEW.id)
    AND NOT EXISTS(SELECT 1 FROM game_public_actors a WHERE a.public_id=NEW.id)
    THEN NEW.id ELSE lower(hex(randomblob(16))) END,NEW.id);
END;
CREATE TRIGGER game_public_visitor AFTER INSERT ON game_admin_characters BEGIN
  INSERT INTO game_public_actors(public_id,visitor_id)
  VALUES(CASE WHEN length(NEW.id)=36 AND instr(NEW.id,NEW.user_id)=0 AND NEW.id NOT GLOB '*[^0-9a-f-]*'
    AND NOT EXISTS(SELECT 1 FROM account_users u WHERE u.id=NEW.id)
    AND NOT EXISTS(SELECT 1 FROM game_public_actors a WHERE a.public_id=NEW.id)
    THEN NEW.id ELSE lower(hex(randomblob(16))) END,NEW.id);
END;

-- A personal road visit can contain its own dungeon/encounter and return.
-- The shared departure and private entrance have independent lifetimes.
CREATE TABLE game_shared_road_returns (
  character_id TEXT PRIMARY KEY REFERENCES game_characters(id) ON DELETE CASCADE,
  scene_id TEXT NOT NULL REFERENCES game_scenes(id),
  x REAL NOT NULL, y REAL NOT NULL,
  social_party_id TEXT NOT NULL REFERENCES game_parties(id),
  legacy_party_id TEXT NOT NULL REFERENCES game_legacy_parties(party_id)
) STRICT;

CREATE INDEX game_present_scene ON game_character_locations(scene_id,character_id);
CREATE INDEX game_realm_characters ON game_character_locations(realm_id,character_id);
CREATE INDEX game_visitors_scene ON game_visitor_locations(scene_id,visitor_id);
CREATE INDEX game_party_reservations ON game_party_memberships(party_id,left_at,user_id);
CREATE INDEX game_leased_visitors ON game_admin_characters(party_id,active_until);
CREATE INDEX game_leased_characters ON game_characters(active_until,user_id,id);
