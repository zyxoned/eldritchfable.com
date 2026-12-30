DROP VIEW game_selected_characters;
DROP TRIGGER game_select_first_character;
ALTER TABLE game_character_control RENAME TO prior_character_control;
CREATE TABLE game_character_control (
  user_id TEXT PRIMARY KEY REFERENCES account_users(id) ON DELETE CASCADE,
  selected_character_id TEXT,
  session_hash TEXT,
  expires_at INTEGER NOT NULL DEFAULT 0 CHECK(expires_at>=0),
  revision INTEGER NOT NULL DEFAULT 0 CHECK(revision>=0),
  legacy_context INTEGER NOT NULL DEFAULT 1 CHECK(legacy_context IN (0,1)),
  requires_join INTEGER NOT NULL DEFAULT 0 CHECK(requires_join IN (0,1)),
  FOREIGN KEY(selected_character_id,user_id) REFERENCES game_characters(id,user_id)
) STRICT;
INSERT INTO game_character_control(user_id,selected_character_id,session_hash,expires_at,revision,legacy_context) SELECT * FROM prior_character_control;
DROP TABLE prior_character_control;

CREATE TRIGGER game_select_first_character AFTER INSERT ON game_characters WHEN NEW.slot=1 BEGIN
  INSERT INTO game_character_control(user_id,selected_character_id) VALUES(NEW.user_id,NEW.id)
  ON CONFLICT(user_id) DO UPDATE SET selected_character_id=NEW.id
  WHERE game_character_control.selected_character_id IS NULL;
END;
CREATE VIEW game_selected_characters AS
SELECT c.* FROM game_character_control s JOIN game_characters c ON c.id=s.selected_character_id AND c.user_id=s.user_id;

CREATE TABLE game_hostile_activity (
  character_id TEXT PRIMARY KEY REFERENCES game_characters(id) ON DELETE CASCADE,
  hostile_at INTEGER NOT NULL
) STRICT;
-- Only fractional positions outside camp whose rounded checkpoint lands inside
-- need a guard after disconnect. A confirmed new location replaces the guard.
CREATE TABLE game_outside_camp (
  character_id TEXT PRIMARY KEY REFERENCES game_characters(id) ON DELETE CASCADE
) STRICT;
CREATE TRIGGER game_clear_camp_guard AFTER UPDATE OF x,y,region_id ON game_characters BEGIN
  DELETE FROM game_outside_camp WHERE character_id=NEW.id;
END;
CREATE TABLE game_control_receipts (
  user_id TEXT NOT NULL, request_id TEXT NOT NULL,
  result_context TEXT NOT NULL CHECK(json_valid(result_context)),
  PRIMARY KEY(user_id,request_id),
  FOREIGN KEY(user_id,request_id) REFERENCES game_requests(user_id,request_id) ON DELETE CASCADE
) STRICT;
