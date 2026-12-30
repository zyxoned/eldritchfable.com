-- Temporary structures use the existing realm, party, scene and selected hero identities.
CREATE TABLE game_camps (
  id TEXT PRIMARY KEY,
  realm_id TEXT NOT NULL REFERENCES game_realms(id),
  party_id TEXT NOT NULL REFERENCES game_parties(id),
  scene_id TEXT NOT NULL,
  x INTEGER NOT NULL, y INTEGER NOT NULL,
  last_exit INTEGER, vacant_since INTEGER,
  FOREIGN KEY(realm_id,scene_id) REFERENCES game_scenes(realm_id,id),
  UNIQUE(realm_id,party_id), UNIQUE(id,scene_id,realm_id)
) STRICT;

CREATE TABLE game_camp_structures (
  id TEXT PRIMARY KEY, camp_id TEXT NOT NULL, scene_id TEXT NOT NULL, realm_id TEXT NOT NULL,
  kind TEXT NOT NULL CHECK(kind IN ('fire','tent')),
  owner_id TEXT NOT NULL REFERENCES game_characters(id),
  x INTEGER NOT NULL, y INTEGER NOT NULL,
  FOREIGN KEY(camp_id,scene_id,realm_id) REFERENCES game_camps(id,scene_id,realm_id) ON DELETE CASCADE,
  UNIQUE(id,scene_id,realm_id)
) STRICT;
CREATE UNIQUE INDEX game_camp_single_fire ON game_camp_structures(camp_id) WHERE kind='fire';
CREATE UNIQUE INDEX game_camp_single_tent ON game_camp_structures(owner_id) WHERE kind='tent';
CREATE INDEX game_camp_structure_scene ON game_camp_structures(realm_id,scene_id,x,y);

CREATE TABLE game_camp_cells (
  structure_id TEXT NOT NULL, scene_id TEXT NOT NULL, realm_id TEXT NOT NULL,
  x INTEGER NOT NULL, y INTEGER NOT NULL, PRIMARY KEY(realm_id,scene_id,x,y),
  FOREIGN KEY(structure_id,scene_id,realm_id) REFERENCES game_camp_structures(id,scene_id,realm_id) ON DELETE CASCADE
) STRICT, WITHOUT ROWID;
CREATE INDEX game_camp_structure_cells ON game_camp_cells(structure_id);

CREATE TABLE game_camp_occupants (
  character_id TEXT PRIMARY KEY REFERENCES game_characters(id),
  camp_id TEXT NOT NULL REFERENCES game_camps(id) ON DELETE CASCADE,
  context_json TEXT NOT NULL CHECK(json_valid(context_json)),
  joined_at INTEGER NOT NULL, lease_until INTEGER NOT NULL CHECK(lease_until>joined_at),
  x REAL NOT NULL, y REAL NOT NULL
) STRICT;
CREATE INDEX game_camp_occupants_by_camp ON game_camp_occupants(camp_id);

CREATE TABLE game_camp_rests (
  character_id TEXT PRIMARY KEY REFERENCES game_characters(id),
  camp_id TEXT REFERENCES game_camps(id) ON DELETE CASCADE,
  refuge_id TEXT,
  context_json TEXT NOT NULL CHECK(json_valid(context_json)),
  motion_revision INTEGER NOT NULL, started_at INTEGER NOT NULL,
  due_at INTEGER NOT NULL CHECK(due_at>started_at), hazard_at INTEGER, lease_until INTEGER NOT NULL CHECK(lease_until>started_at),
  CHECK((camp_id IS NULL) != (refuge_id IS NULL))
) STRICT;
CREATE TABLE game_inn_drinks (
  character_id TEXT PRIMARY KEY REFERENCES game_characters(id),
  first_at INTEGER NOT NULL, expires_at INTEGER NOT NULL CHECK(expires_at>first_at AND expires_at<=first_at+600000)
) STRICT;
CREATE TABLE game_camp_receipts (
  user_id TEXT NOT NULL, request_id TEXT NOT NULL, character_id TEXT NOT NULL,
  context_json TEXT NOT NULL CHECK(json_valid(context_json)), input_json TEXT NOT NULL CHECK(json_valid(input_json)),
  applied_at INTEGER NOT NULL, PRIMARY KEY(user_id,request_id),
  FOREIGN KEY(character_id,user_id) REFERENCES game_characters(id,user_id)
) STRICT, WITHOUT ROWID;
CREATE TRIGGER game_camp_receipt_no_update BEFORE UPDATE ON game_camp_receipts BEGIN
  SELECT RAISE(ABORT,'Immutable camp receipt');
END;
CREATE TRIGGER game_camp_receipt_no_delete BEFORE DELETE ON game_camp_receipts BEGIN
  SELECT RAISE(ABORT,'Immutable camp receipt');
END;
CREATE TRIGGER game_camp_receipt_no_replace BEFORE INSERT ON game_camp_receipts
WHEN EXISTS(SELECT 1 FROM game_camp_receipts WHERE user_id=NEW.user_id AND request_id=NEW.request_id) BEGIN
  SELECT RAISE(ABORT,'Immutable camp receipt');
END;

-- SQLite REPLACE deletes a colliding row first and can cascade through an entire camp.
-- Structures and their footprints move only by packing and placing a new structure.
CREATE TRIGGER game_camp_no_replace BEFORE INSERT ON game_camps
WHEN EXISTS(SELECT 1 FROM game_camps WHERE id=NEW.id OR (realm_id=NEW.realm_id AND party_id=NEW.party_id)) BEGIN
  SELECT RAISE(ABORT,'Camp already exists');
END;
CREATE TRIGGER game_camp_fixed_site BEFORE UPDATE OF id,realm_id,party_id,scene_id,x,y ON game_camps BEGIN
  SELECT RAISE(ABORT,'Camp site is fixed');
END;
CREATE TRIGGER game_structure_no_replace BEFORE INSERT ON game_camp_structures
WHEN EXISTS(SELECT 1 FROM game_camp_structures WHERE id=NEW.id
  OR (kind='fire' AND NEW.kind='fire' AND camp_id=NEW.camp_id)
  OR (kind='tent' AND NEW.kind='tent' AND owner_id=NEW.owner_id)) BEGIN
  SELECT RAISE(ABORT,'Camp structure already exists');
END;
CREATE TRIGGER game_structure_fixed BEFORE UPDATE ON game_camp_structures BEGIN
  SELECT RAISE(ABORT,'Camp structure is fixed');
END;
CREATE TRIGGER game_camp_cell_no_replace BEFORE INSERT ON game_camp_cells
WHEN EXISTS(SELECT 1 FROM game_camp_cells WHERE realm_id=NEW.realm_id AND scene_id=NEW.scene_id AND x=NEW.x AND y=NEW.y) BEGIN
  SELECT RAISE(ABORT,'Camp cell already occupied');
END;
CREATE TRIGGER game_camp_cell_fixed BEFORE UPDATE ON game_camp_cells BEGIN
  SELECT RAISE(ABORT,'Camp footprint is fixed');
END;

CREATE INDEX game_camp_vacancies ON game_camps(vacant_since) WHERE vacant_since IS NOT NULL;
CREATE INDEX game_camp_occupant_expiry ON game_camp_occupants(lease_until);
CREATE INDEX game_camp_recovery_due ON game_camp_rests(due_at);
CREATE INDEX game_camp_recovery_hazard ON game_camp_rests(hazard_at) WHERE hazard_at IS NOT NULL;
CREATE INDEX game_camp_recovery_lease ON game_camp_rests(lease_until);
CREATE INDEX game_inn_drink_expiry ON game_inn_drinks(expires_at);
CREATE TABLE game_camp_quiet_deadlines (
  character_id TEXT PRIMARY KEY REFERENCES game_characters(id) ON DELETE CASCADE,
  due_at INTEGER NOT NULL
) STRICT;
CREATE INDEX game_camp_quiet_due ON game_camp_quiet_deadlines(due_at);
-- A current combat window can straddle an upgrade while its original timestamp stays intact.
INSERT INTO game_camp_quiet_deadlines(character_id,due_at)
  SELECT character_id,hostile_at+15000 FROM game_hostile_activity
  WHERE hostile_at+15000>CAST(round(unixepoch('subsec')*1000) AS INTEGER);
CREATE TRIGGER camp_hostility_insert AFTER INSERT ON game_hostile_activity BEGIN
  INSERT INTO game_camp_quiet_deadlines VALUES(NEW.character_id,NEW.hostile_at+15000)
    ON CONFLICT(character_id) DO UPDATE SET due_at=excluded.due_at;
END;
CREATE TRIGGER camp_hostility_update AFTER UPDATE OF hostile_at ON game_hostile_activity
WHEN NEW.hostile_at!=OLD.hostile_at BEGIN
  INSERT INTO game_camp_quiet_deadlines VALUES(NEW.character_id,NEW.hostile_at+15000)
    ON CONFLICT(character_id) DO UPDATE SET due_at=excluded.due_at;
END;
-- Only effective healing, damage, control and mitigation for an active encounter establish combat.
CREATE TRIGGER camp_effective_combat AFTER INSERT ON encounter_credits BEGIN
  INSERT INTO game_hostile_activity SELECT NEW.character_id,occurred_at FROM encounter_effects WHERE id=NEW.effect_id
  ON CONFLICT(character_id) DO UPDATE SET hostile_at=max(hostile_at,excluded.hostile_at);
END;
