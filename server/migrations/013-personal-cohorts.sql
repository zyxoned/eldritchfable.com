-- Applied by the caller inside BEGIN IMMEDIATE with foreign_keys enabled.
CREATE TEMP TABLE cohort_migration_check (ok INTEGER NOT NULL CHECK(ok=1));
-- Reject accidental reapplication before it could discard saved personal roles.
INSERT INTO cohort_migration_check SELECT NOT EXISTS (
  SELECT 1 FROM pragma_table_info('game_authored_events') WHERE name='cohort_origin'
);
-- Stage all incoming children before rebuilding the event parent.
CREATE TEMP TABLE old_game_authored_events AS SELECT id,encounter_key,party_id,party_revision,content_version,definition_json,source_proof_json,phase,claim_kind,enemy_hp,rounds,outcome,created_at,combat_at,resolved_at FROM game_authored_events;
CREATE TEMP TABLE old_game_authored_members AS SELECT event_id,character_id,hero_class,state,admitted_at,last_action_at,contributed,recovered_at FROM game_authored_members;
CREATE TEMP TABLE old_game_authored_claims AS SELECT claim_key,event_id,content_version,claimed_at FROM game_authored_claims;
CREATE TEMP TABLE old_game_authored_witnesses AS SELECT event_id,character_id,scene_key,offered_at,witnessed_at FROM game_authored_witnesses;

DROP TABLE game_authored_members;
DROP TABLE game_authored_claims;
DROP TABLE game_authored_witnesses;
DROP TABLE game_authored_events;

CREATE TABLE game_authored_events (
  id TEXT PRIMARY KEY,
  encounter_key TEXT NOT NULL,
  party_id TEXT NOT NULL REFERENCES game_parties(id),
  party_revision INTEGER NOT NULL,
  content_version TEXT NOT NULL,
  definition_json TEXT NOT NULL CHECK(json_valid(definition_json)),
  source_proof_json TEXT NOT NULL CHECK(json_valid(source_proof_json)),
  phase TEXT NOT NULL CHECK(phase IN ('admission','combat','resolution','recovery','complete')),
  claim_kind TEXT CHECK(claim_kind IN ('initial','repeat')),
  enemy_hp INTEGER NOT NULL DEFAULT 0 CHECK(enemy_hp>=0),
  rounds INTEGER NOT NULL DEFAULT 0 CHECK(rounds>=0),
  outcome TEXT CHECK(outcome IN ('victory','defeat')),
  created_at INTEGER NOT NULL, combat_at INTEGER, resolved_at INTEGER,
  cohort_origin TEXT NOT NULL DEFAULT 'world' CHECK(cohort_origin IN ('world','personal'))
) STRICT;
INSERT INTO game_authored_events(id,encounter_key,party_id,party_revision,content_version,definition_json,source_proof_json,phase,claim_kind,enemy_hp,rounds,outcome,created_at,combat_at,resolved_at)
SELECT id,encounter_key,party_id,party_revision,content_version,definition_json,source_proof_json,phase,claim_kind,enemy_hp,rounds,outcome,created_at,combat_at,resolved_at FROM old_game_authored_events;

CREATE TABLE game_authored_members (
  event_id TEXT NOT NULL REFERENCES game_authored_events(id),
  character_id TEXT NOT NULL REFERENCES game_characters(id),
  hero_class TEXT NOT NULL,
  state TEXT NOT NULL CHECK(state IN ('pending','admitted','downed','resolved','recovered')),
  admitted_at INTEGER, last_action_at INTEGER NOT NULL DEFAULT 0,
  contributed INTEGER NOT NULL DEFAULT 0 CHECK(contributed IN (0,1)),
  recovered_at INTEGER,
  cohort_role TEXT NOT NULL DEFAULT 'original' CHECK(cohort_role IN ('original','beneficiary','helper')),
  PRIMARY KEY(event_id,character_id)
) STRICT;
INSERT INTO game_authored_members(event_id,character_id,hero_class,state,admitted_at,last_action_at,contributed,recovered_at)
SELECT event_id,character_id,hero_class,state,admitted_at,last_action_at,contributed,recovered_at FROM old_game_authored_members;

CREATE TABLE game_authored_claims (
  claim_key TEXT PRIMARY KEY,
  event_id TEXT NOT NULL UNIQUE REFERENCES game_authored_events(id),
  content_version TEXT NOT NULL, claimed_at INTEGER NOT NULL
) STRICT;
INSERT INTO game_authored_claims(claim_key,event_id,content_version,claimed_at)
SELECT claim_key,event_id,content_version,claimed_at FROM old_game_authored_claims;

CREATE TABLE game_authored_witnesses (
  event_id TEXT NOT NULL REFERENCES game_authored_events(id),
  character_id TEXT NOT NULL REFERENCES game_characters(id),
  scene_key TEXT NOT NULL, offered_at INTEGER NOT NULL, witnessed_at INTEGER,
  PRIMARY KEY(event_id,character_id,scene_key)
) STRICT;
INSERT INTO game_authored_witnesses(event_id,character_id,scene_key,offered_at,witnessed_at)
SELECT event_id,character_id,scene_key,offered_at,witnessed_at FROM old_game_authored_witnesses;

CREATE UNIQUE INDEX idx_authored_original_party ON game_authored_events(party_id,encounter_key) WHERE cohort_origin='world';
CREATE UNIQUE INDEX idx_authored_live_party ON game_authored_events(party_id,encounter_key) WHERE phase!='complete';
CREATE INDEX idx_game_authored_pending ON game_authored_members(character_id,state);
INSERT INTO cohort_migration_check SELECT
  (SELECT count(*) FROM game_authored_events) = (SELECT count(*) FROM old_game_authored_events) AND
  (SELECT count(*) FROM game_authored_members) = (SELECT count(*) FROM old_game_authored_members) AND
  (SELECT count(*) FROM game_authored_claims) = (SELECT count(*) FROM old_game_authored_claims) AND
  (SELECT count(*) FROM game_authored_witnesses) = (SELECT count(*) FROM old_game_authored_witnesses) AND
  NOT EXISTS (SELECT 1 FROM pragma_foreign_key_check);
DROP TABLE cohort_migration_check;
DROP TABLE old_game_authored_events;
DROP TABLE old_game_authored_members;
DROP TABLE old_game_authored_claims;
DROP TABLE old_game_authored_witnesses;
