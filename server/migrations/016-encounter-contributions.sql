-- Preserve the alias of every pre-cutover road population, including generations
-- without prior damage. Duplicate legacy spawn IDs deliberately share their XP key.
CREATE TEMP TABLE IF NOT EXISTS encounter_migration_origin(version INTEGER NOT NULL);
CREATE TABLE encounter_cutover_spawns (
  realm_id TEXT NOT NULL,
  scene_id TEXT NOT NULL,
  enemy_id TEXT NOT NULL,
  spawn_id TEXT NOT NULL,
  copies INTEGER NOT NULL CHECK(copies>0),
  alive INTEGER NOT NULL CHECK(alive IN (0,1)),
  PRIMARY KEY(realm_id,scene_id,enemy_id,spawn_id),
  FOREIGN KEY(realm_id,scene_id) REFERENCES game_scenes(realm_id,id)
) STRICT, WITHOUT ROWID;
INSERT INTO encounter_cutover_spawns
SELECT s.realm_id,s.id,j.value->>'id',j.value->>'spawnId',count(*),min(CASE WHEN json_type(j.value,'$.hp') IN ('integer','real') AND (j.value->>'hp')>0 THEN 1 ELSE 0 END)
FROM game_scenes s,json_each(s.enemies_json) j
WHERE s.kind IN ('legacy','outdoor') AND j.type='object'
  AND COALESCE((SELECT version FROM encounter_migration_origin),(SELECT max(version) FROM schema_migrations)) >=
    CASE WHEN s.kind='outdoor' THEN 14 WHEN s.region_id='glade' THEN 3 ELSE 7 END
  AND json_type(j.value,'$.id')='text' AND json_type(j.value,'$.spawnId')='text'
  AND length(j.value->>'id')>0 AND length(j.value->>'spawnId')>0
GROUP BY s.realm_id,s.id,j.value->>'id',j.value->>'spawnId';
CREATE INDEX encounter_cutover_alias ON encounter_cutover_spawns(spawn_id);
DROP TABLE encounter_migration_origin;

-- A copy of mapped historical evidence survives canonical combat cleanup. Its raw
-- total is diagnostic only. Only exact open, unambiguous rows can prove participation.
CREATE TABLE encounter_cutover_damage (
  scene_id TEXT NOT NULL REFERENCES game_scenes(id),
  enemy_id TEXT NOT NULL, spawn_id TEXT NOT NULL,
  character_id TEXT NOT NULL REFERENCES game_characters(id),
  recorded_total INTEGER NOT NULL, damaged_at INTEGER NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('proven','ambiguous','stale')),
  party_id TEXT REFERENCES game_parties(id),
  PRIMARY KEY(scene_id,enemy_id,spawn_id,character_id),
  CHECK(status='proven' OR party_id IS NULL)
) STRICT, WITHOUT ROWID;
WITH evidence AS (
  SELECT d.*,s.kind,s.party_id AS owner,
    CASE WHEN m.scene_id IS NULL OR m.alive=0 THEN 'stale'
         WHEN (SELECT sum(copies) FROM encounter_cutover_spawns WHERE spawn_id=d.spawn_id)>1 THEN 'ambiguous'
         ELSE 'proven' END AS status
  FROM game_scene_damage d JOIN game_scenes s ON s.id=d.scene_id
  LEFT JOIN encounter_cutover_spawns m ON m.realm_id=s.realm_id AND m.scene_id=s.id
    AND m.enemy_id=d.enemy_id AND m.spawn_id=d.spawn_id
)
INSERT INTO encounter_cutover_damage
SELECT scene_id,enemy_id,spawn_id,character_id,damage,damaged_at,status,
  CASE WHEN status='proven' AND kind='legacy' AND EXISTS (
    SELECT 1 FROM game_damage a WHERE a.party_id=e.owner AND a.enemy_id=e.enemy_id
      AND a.spawn_id=e.spawn_id AND a.character_id=e.character_id AND a.damage>0
      AND NOT EXISTS (SELECT 1 FROM game_world_discrepancies issue WHERE issue.source_table='game_damage'
        AND issue.source_key=json_array(a.enemy_id,a.spawn_id,a.character_id))
  ) THEN owner END
FROM evidence e;

CREATE TABLE encounter_activations (
  id TEXT PRIMARY KEY, context_json TEXT NOT NULL CHECK(json_valid(context_json)),
  party_id TEXT REFERENCES game_parties(id), ability_id TEXT,
  occurred_at INTEGER NOT NULL CHECK(occurred_at>=0)
) STRICT, WITHOUT ROWID;
CREATE TABLE encounter_generations (
  id TEXT PRIMARY KEY,
  realm_id TEXT NOT NULL,
  scene_id TEXT NOT NULL,
  enemy_id TEXT NOT NULL,
  spawn_id TEXT NOT NULL,
  rule TEXT NOT NULL CHECK(rule IN ('road','private')),
  reward_key TEXT,
  settled_at INTEGER CHECK(settled_at BETWEEN 0 AND 9007199254740991),
  UNIQUE(realm_id,scene_id,enemy_id,spawn_id),
  CHECK((rule='road')=(reward_key IS NOT NULL)),
  CHECK(reward_key IS NULL OR reward_key='encounter:'||id OR reward_key='kill:'||spawn_id),
  FOREIGN KEY(realm_id,scene_id) REFERENCES game_scenes(realm_id,id)
) STRICT, WITHOUT ROWID;

CREATE UNIQUE INDEX encounter_fresh_reward ON encounter_generations(reward_key)
  WHERE reward_key LIKE 'encounter:%';

CREATE UNIQUE INDEX encounter_one_open_spawn ON encounter_generations(realm_id,scene_id,enemy_id)
  WHERE settled_at IS NULL;

-- REPLACE can delete through any unique index even with recursive triggers disabled.
CREATE TRIGGER encounter_generation_insert BEFORE INSERT ON encounter_generations
WHEN EXISTS (SELECT 1 FROM encounter_generations WHERE id=NEW.id OR (reward_key=NEW.reward_key AND NEW.reward_key LIKE 'encounter:%')
  OR (realm_id=NEW.realm_id AND scene_id=NEW.scene_id AND enemy_id=NEW.enemy_id
    AND (spawn_id=NEW.spawn_id OR (settled_at IS NULL AND NEW.settled_at IS NULL))))
BEGIN SELECT RAISE(ABORT,'Encounter identity conflict'); END;
CREATE TRIGGER encounter_generation_alias BEFORE INSERT ON encounter_generations
WHEN NEW.rule='road' AND (NEW.reward_key='kill:'||NEW.spawn_id) != EXISTS (
  SELECT 1 FROM encounter_cutover_spawns WHERE realm_id=NEW.realm_id AND scene_id=NEW.scene_id
    AND enemy_id=NEW.enemy_id AND spawn_id=NEW.spawn_id
)
BEGIN SELECT RAISE(ABORT,'Incorrect cutover alias'); END;
CREATE TRIGGER encounter_generation_update BEFORE UPDATE ON encounter_generations
WHEN OLD.settled_at IS NOT NULL OR NEW.settled_at IS NULL OR NEW.id!=OLD.id
  OR NEW.realm_id!=OLD.realm_id OR NEW.scene_id!=OLD.scene_id OR NEW.enemy_id!=OLD.enemy_id
  OR NEW.spawn_id!=OLD.spawn_id OR NEW.rule!=OLD.rule OR NEW.reward_key IS NOT OLD.reward_key
BEGIN SELECT RAISE(ABORT,'Immutable encounter generation'); END;
CREATE TRIGGER encounter_generation_delete BEFORE DELETE ON encounter_generations
BEGIN SELECT RAISE(ABORT,'Immutable encounter generation'); END;

-- A resolved effect ID is global and stable across a retry. Only unspent HP wound
-- or registered active defense capacity can decrease. Fingerprints preserve the
-- original resolution, including the visitor/ordinary source and target epochs.
CREATE TABLE encounter_effects (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK(kind IN ('damage','control','objective','passive','injury','mitigation','absorption','heal','reset')),
  encounter_id TEXT REFERENCES encounter_generations(id),
  realm_id TEXT NOT NULL,
  scene_id TEXT NOT NULL,
  character_id TEXT REFERENCES game_characters(id),
  target_id TEXT REFERENCES game_characters(id),
  target_generation INTEGER CHECK(target_generation BETWEEN 0 AND 9007199254740991),
  occurred_at INTEGER NOT NULL CHECK(occurred_at BETWEEN 0 AND 9007199254740991),
  fingerprint TEXT NOT NULL,
  activation_id TEXT REFERENCES encounter_activations(id),
  cast_id TEXT REFERENCES encounter_effects(id),
  admissions TEXT NOT NULL DEFAULT '[]' CHECK(json_valid(admissions) AND json_type(admissions)='array'),
  instance_id TEXT,
  expires_at INTEGER CHECK(expires_at BETWEEN occurred_at AND 9007199254740991),
  remaining INTEGER NOT NULL DEFAULT 0 CHECK(remaining BETWEEN 0 AND 9007199254740991),
  FOREIGN KEY(realm_id,scene_id) REFERENCES game_scenes(realm_id,id),
  CHECK((kind='absorption')=(cast_id IS NOT NULL)),
  CHECK(kind='mitigation' OR (kind IN ('heal','reset'))=(encounter_id IS NULL)),
  CHECK(json_array_length(admissions)=0 OR
    (character_id IS NOT NULL AND kind IN ('damage','heal','absorption','control','objective'))),
  CHECK((target_id IS NULL)=(target_generation IS NULL)),
  CHECK(instance_id IS NULL OR kind IN ('control','objective')),
  CHECK((kind='mitigation')=(expires_at IS NOT NULL)),
  CHECK(remaining=0 OR (kind IN ('injury','mitigation') AND target_id IS NOT NULL))
) STRICT, WITHOUT ROWID;
CREATE UNIQUE INDEX encounter_applied_instance ON encounter_effects(encounter_id,kind,instance_id)
  WHERE instance_id IS NOT NULL;
CREATE INDEX encounter_outstanding_injury ON encounter_effects(target_id,target_generation,occurred_at,encounter_id,id)
  WHERE kind='injury' AND remaining>0;
CREATE TRIGGER encounter_effect_insert BEFORE INSERT ON encounter_effects
WHEN EXISTS (SELECT 1 FROM encounter_effects WHERE id=NEW.id
  OR (encounter_id=NEW.encounter_id AND kind=NEW.kind AND instance_id=NEW.instance_id))
BEGIN SELECT RAISE(ABORT,'Encounter effect identity conflict'); END;
CREATE TRIGGER encounter_effect_update BEFORE UPDATE ON encounter_effects
WHEN NEW.remaining>=OLD.remaining OR NEW.id!=OLD.id OR NEW.kind!=OLD.kind
  OR NEW.encounter_id IS NOT OLD.encounter_id OR NEW.character_id IS NOT OLD.character_id
  OR NEW.realm_id!=OLD.realm_id OR NEW.scene_id!=OLD.scene_id OR NEW.admissions!=OLD.admissions
  OR NEW.target_id IS NOT OLD.target_id OR NEW.target_generation IS NOT OLD.target_generation
  OR NEW.occurred_at!=OLD.occurred_at OR NEW.fingerprint!=OLD.fingerprint
  OR NEW.activation_id IS NOT OLD.activation_id OR NEW.cast_id IS NOT OLD.cast_id
  OR NEW.instance_id IS NOT OLD.instance_id OR NEW.expires_at IS NOT OLD.expires_at
BEGIN SELECT RAISE(ABORT,'Immutable encounter effect'); END;
CREATE TRIGGER encounter_effect_delete BEFORE DELETE ON encounter_effects
BEGIN SELECT RAISE(ABORT,'Immutable encounter effect'); END;

-- Materialize the exact immutable receipt admissions for indexed settlement.
-- A heal can list multiple encounter allocations. Each has its own exact amount.
CREATE TABLE encounter_credits (
  effect_id TEXT NOT NULL REFERENCES encounter_effects(id),
  encounter_id TEXT NOT NULL REFERENCES encounter_generations(id),
  character_id TEXT NOT NULL REFERENCES game_characters(id),
  amount REAL NOT NULL CHECK(amount>0 AND amount<=9007199254740991),
  PRIMARY KEY(effect_id,encounter_id)
) STRICT, WITHOUT ROWID;
CREATE INDEX encounter_eligible ON encounter_credits(encounter_id,character_id);
CREATE TRIGGER encounter_credit_insert BEFORE INSERT ON encounter_credits
WHEN EXISTS (SELECT 1 FROM encounter_credits WHERE effect_id=NEW.effect_id AND encounter_id=NEW.encounter_id)
  OR EXISTS (SELECT 1 FROM encounter_generations WHERE id=NEW.encounter_id AND settled_at IS NOT NULL)
  OR NOT EXISTS (
    SELECT 1 FROM encounter_effects e
    JOIN encounter_generations g ON g.id=NEW.encounter_id AND g.realm_id=e.realm_id AND g.scene_id=e.scene_id
    JOIN json_each(e.admissions) a
    WHERE e.id=NEW.effect_id AND e.character_id=NEW.character_id
      AND (json_type(a.value,'$.amount')='integer' OR
        (e.kind='damage' AND g.rule='road' AND json_type(a.value,'$.amount')='real'))
      AND json_extract(a.value,'$.amount')=NEW.amount
      AND json_extract(a.value,'$.encounterId')=NEW.encounter_id
      AND (e.kind='heal' OR (e.encounter_id=NEW.encounter_id AND
        (e.kind IN ('damage','absorption') OR (e.kind IN ('control','objective') AND e.instance_id IS NOT NULL))))
  )
BEGIN SELECT RAISE(ABORT,'Invalid, duplicate or settled encounter credit'); END;
CREATE TRIGGER encounter_credit_update BEFORE UPDATE ON encounter_credits
BEGIN SELECT RAISE(ABORT,'Immutable encounter credit'); END;
CREATE TRIGGER encounter_credit_delete BEFORE DELETE ON encounter_credits
BEGIN SELECT RAISE(ABORT,'Immutable encounter credit'); END;

CREATE TRIGGER encounter_project_admissions AFTER INSERT ON encounter_effects
WHEN json_array_length(NEW.admissions)>0 BEGIN
  INSERT INTO encounter_credits(effect_id,encounter_id,character_id,amount)
    SELECT NEW.id,json_extract(value,'$.encounterId'),NEW.character_id,json_extract(value,'$.amount')
    FROM json_each(NEW.admissions);
END;

CREATE TRIGGER encounter_cutover_spawns_insert BEFORE INSERT ON encounter_cutover_spawns
BEGIN SELECT RAISE(ABORT,'Immutable cutover evidence'); END;
CREATE TRIGGER encounter_cutover_spawns_update BEFORE UPDATE ON encounter_cutover_spawns
BEGIN SELECT RAISE(ABORT,'Immutable cutover evidence'); END;
CREATE TRIGGER encounter_cutover_spawns_delete BEFORE DELETE ON encounter_cutover_spawns
BEGIN SELECT RAISE(ABORT,'Immutable cutover evidence'); END;
CREATE TRIGGER encounter_cutover_damage_insert BEFORE INSERT ON encounter_cutover_damage
BEGIN SELECT RAISE(ABORT,'Immutable cutover evidence'); END;
CREATE TRIGGER encounter_cutover_damage_update BEFORE UPDATE ON encounter_cutover_damage
BEGIN SELECT RAISE(ABORT,'Immutable cutover evidence'); END;
CREATE TRIGGER encounter_cutover_damage_delete BEFORE DELETE ON encounter_cutover_damage
BEGIN SELECT RAISE(ABORT,'Immutable cutover evidence'); END;
CREATE TRIGGER encounter_activation_insert BEFORE INSERT ON encounter_activations
WHEN EXISTS (SELECT 1 FROM encounter_activations WHERE id=NEW.id)
BEGIN SELECT RAISE(ABORT,'Duplicate combat activation'); END;
CREATE TRIGGER encounter_activation_update BEFORE UPDATE ON encounter_activations
BEGIN SELECT RAISE(ABORT,'Immutable combat activation'); END;
CREATE TRIGGER encounter_activation_delete BEFORE DELETE ON encounter_activations
BEGIN SELECT RAISE(ABORT,'Immutable combat activation'); END;

-- One physical ward is replaceable. Its original cast and individual spends persist.
CREATE TABLE encounter_active_wards (
  target_id TEXT PRIMARY KEY REFERENCES game_characters(id),
  cast_id TEXT NOT NULL UNIQUE REFERENCES encounter_effects(id)
) STRICT, WITHOUT ROWID;
CREATE TRIGGER encounter_active_ward_check BEFORE INSERT ON encounter_active_wards
WHEN NOT EXISTS (SELECT 1 FROM encounter_effects e JOIN game_character_locations l ON l.character_id=e.target_id
  WHERE e.id=NEW.cast_id AND e.kind='mitigation' AND e.target_id=NEW.target_id
    AND e.remaining>0 AND l.realm_id=e.realm_id AND l.scene_id=e.scene_id AND l.generation=e.target_generation)
BEGIN SELECT RAISE(ABORT,'Invalid ward pointer'); END;
CREATE TRIGGER encounter_active_ward_update BEFORE UPDATE ON encounter_active_wards
BEGIN SELECT RAISE(ABORT,'Replace active ward by cast'); END;
CREATE TRIGGER encounter_retire_ward AFTER DELETE ON encounter_active_wards
BEGIN UPDATE encounter_effects SET remaining=0 WHERE id=OLD.cast_id AND remaining>0; END;

CREATE TRIGGER encounter_new_target_visit AFTER UPDATE OF realm_id,scene_id,generation ON game_character_locations
WHEN NEW.realm_id!=OLD.realm_id OR NEW.scene_id IS NOT OLD.scene_id OR NEW.generation!=OLD.generation
BEGIN
  DELETE FROM encounter_active_wards WHERE target_id=OLD.character_id;
  UPDATE encounter_effects SET remaining=0 WHERE kind='injury' AND target_id=OLD.character_id
    AND realm_id=OLD.realm_id AND scene_id=OLD.scene_id AND target_generation=OLD.generation AND remaining>0;
END;
CREATE TRIGGER encounter_physical_ward_clear AFTER UPDATE OF ward_amount,ward_until ON game_characters
WHEN NEW.ward_amount=0 OR NEW.ward_until!=OLD.ward_until
BEGIN DELETE FROM encounter_active_wards WHERE target_id=NEW.id; END;

-- Sequence is the order in which positive components actually entered the writer.
-- For a delayed spend, attribute the original cast's accepted social party.
CREATE TABLE encounter_admission_order (
  sequence INTEGER PRIMARY KEY,
  effect_id TEXT NOT NULL, encounter_id TEXT NOT NULL,
  party_id TEXT REFERENCES game_parties(id),
  UNIQUE(effect_id,encounter_id),
  FOREIGN KEY(effect_id,encounter_id) REFERENCES encounter_credits(effect_id,encounter_id)
) STRICT;
CREATE TRIGGER encounter_order_credit AFTER INSERT ON encounter_credits
BEGIN
  INSERT INTO encounter_admission_order(effect_id,encounter_id,party_id)
    SELECT NEW.effect_id,NEW.encounter_id,a.party_id FROM encounter_effects e
    LEFT JOIN encounter_effects original ON original.id=e.cast_id
    LEFT JOIN encounter_activations a ON a.id=COALESCE(original.activation_id,e.activation_id)
    WHERE e.id=NEW.effect_id;
END;
CREATE TRIGGER encounter_order_update BEFORE UPDATE ON encounter_admission_order
BEGIN SELECT RAISE(ABORT,'Immutable admission sequence'); END;
CREATE TRIGGER encounter_order_delete BEFORE DELETE ON encounter_admission_order
BEGIN SELECT RAISE(ABORT,'Immutable admission sequence'); END;
CREATE TRIGGER encounter_order_insert BEFORE INSERT ON encounter_admission_order
WHEN EXISTS (SELECT 1 FROM encounter_admission_order WHERE sequence=NEW.sequence OR
  (effect_id=NEW.effect_id AND encounter_id=NEW.encounter_id))
BEGIN SELECT RAISE(ABORT,'Duplicate admission sequence'); END;

-- Prior private participation proves membership in an unfinished fight only.
-- Existing complete stages and their original source/completion records stand.
CREATE TABLE encounter_cutover_routes (
  scene_id TEXT NOT NULL REFERENCES game_scenes(id), character_id TEXT NOT NULL REFERENCES game_characters(id),
  party_id TEXT NOT NULL REFERENCES game_parties(id), PRIMARY KEY(scene_id,character_id)
) STRICT, WITHOUT ROWID;
INSERT INTO encounter_cutover_routes
SELECT s.id,c.character_id,r.party_id FROM game_route_contributions c
JOIN game_route_stages t USING(run_id,stage) JOIN game_route_runs r ON r.id=c.run_id
JOIN game_scenes s ON s.run_id=c.run_id AND s.stage=c.stage AND s.kind='dungeon'
WHERE r.status='running' AND t.status='combat' AND (c.damage>0 OR c.support>0);
CREATE TRIGGER encounter_cutover_route_insert BEFORE INSERT ON encounter_cutover_routes
BEGIN SELECT RAISE(ABORT,'Immutable cutover evidence'); END;
CREATE TRIGGER encounter_cutover_route_update BEFORE UPDATE ON encounter_cutover_routes
BEGIN SELECT RAISE(ABORT,'Immutable cutover evidence'); END;
CREATE TRIGGER encounter_cutover_route_delete BEFORE DELETE ON encounter_cutover_routes
BEGIN SELECT RAISE(ABORT,'Immutable cutover evidence'); END;

-- A released visit can hand off immediately or re-enter the same stage.
CREATE TRIGGER encounter_end_route_visit AFTER UPDATE OF state,stage,visit_epoch ON game_route_members
WHEN OLD.state!='returned' AND (NEW.state='returned' OR NEW.stage!=OLD.stage OR NEW.visit_epoch!=OLD.visit_epoch)
BEGIN
  DELETE FROM encounter_active_wards WHERE target_id=OLD.character_id AND cast_id IN (
    SELECT e.id FROM encounter_effects e JOIN game_scenes s ON s.id=e.scene_id
    WHERE s.run_id=OLD.run_id AND s.stage=OLD.stage AND e.target_id=OLD.character_id AND e.kind='mitigation'
  );
  UPDATE encounter_effects SET remaining=0 WHERE kind='injury' AND target_id=OLD.character_id AND remaining>0
    AND scene_id=(SELECT id FROM game_scenes WHERE run_id=OLD.run_id AND stage=OLD.stage);
END;

-- Freeze the first provable attribution together with each real eligible hero.
-- Historical participation has no inferred damage or action component.
CREATE VIEW encounter_settlement_candidates AS
SELECT encounter_id,character_id,party_id FROM (
  SELECT p.*,row_number() OVER (
    PARTITION BY encounter_id,character_id ORDER BY party_id IS NULL,sequence
  ) AS priority FROM (
    SELECT c.encounter_id,c.character_id,o.party_id,o.sequence
    FROM encounter_credits c JOIN encounter_admission_order o USING(effect_id,encounter_id)
    UNION ALL
    SELECT g.id,d.character_id,d.party_id,0 FROM encounter_generations g
    JOIN encounter_cutover_damage d ON d.scene_id=g.scene_id AND d.enemy_id=g.enemy_id AND d.spawn_id=g.spawn_id
    WHERE g.rule='road' AND d.status='proven'
    UNION ALL
    SELECT g.id,h.character_id,h.party_id,0 FROM encounter_generations g
    JOIN encounter_cutover_routes h ON h.scene_id=g.scene_id WHERE g.rule='private'
  ) p
) WHERE priority=1;

CREATE TABLE encounter_settled_heroes (
  encounter_id TEXT NOT NULL REFERENCES encounter_generations(id),
  character_id TEXT NOT NULL REFERENCES game_characters(id),
  party_id TEXT REFERENCES game_parties(id),
  PRIMARY KEY(encounter_id,character_id)
) STRICT, WITHOUT ROWID;
CREATE TRIGGER encounter_seal_heroes AFTER UPDATE OF settled_at ON encounter_generations
WHEN OLD.settled_at IS NULL AND NEW.settled_at IS NOT NULL
BEGIN
  INSERT INTO encounter_settled_heroes(encounter_id,character_id,party_id)
    SELECT encounter_id,character_id,party_id FROM encounter_settlement_candidates WHERE encounter_id=NEW.id;
END;
CREATE TRIGGER encounter_settled_hero_insert BEFORE INSERT ON encounter_settled_heroes
WHEN EXISTS (SELECT 1 FROM encounter_settled_heroes WHERE encounter_id=NEW.encounter_id AND character_id=NEW.character_id)
  OR NOT EXISTS (SELECT 1 FROM encounter_settlement_candidates p JOIN encounter_generations g ON g.id=p.encounter_id
    WHERE g.settled_at IS NOT NULL AND p.encounter_id=NEW.encounter_id AND p.character_id=NEW.character_id AND p.party_id IS NEW.party_id)
BEGIN SELECT RAISE(ABORT,'Invalid settled participant'); END;
CREATE TRIGGER encounter_settled_hero_update BEFORE UPDATE ON encounter_settled_heroes
BEGIN SELECT RAISE(ABORT,'Immutable settled participant'); END;
CREATE TRIGGER encounter_settled_hero_delete BEFORE DELETE ON encounter_settled_heroes
BEGIN SELECT RAISE(ABORT,'Immutable settled participant'); END;

-- Keep the existing route aggregate readable using only actual admitted deltas.
CREATE TRIGGER encounter_route_totals AFTER INSERT ON encounter_credits
BEGIN
  INSERT INTO game_route_contributions(run_id,stage,character_id,damage,support,contributed_at)
  SELECT s.run_id,s.stage,NEW.character_id,
    CASE WHEN e.kind='damage' THEN NEW.amount ELSE 0 END,
    CASE WHEN e.kind='damage' THEN 0 ELSE NEW.amount END,e.occurred_at
  FROM encounter_generations g JOIN game_scenes s ON s.id=g.scene_id JOIN encounter_effects e ON e.id=NEW.effect_id
  WHERE g.id=NEW.encounter_id AND g.rule='private' AND s.kind='dungeon'
  ON CONFLICT(run_id,stage,character_id) DO UPDATE SET
    damage=damage+excluded.damage,support=support+excluded.support,contributed_at=excluded.contributed_at;
END;

-- Public source receipts freeze the catalog used at the physical clear, including an empty match.
CREATE TABLE road_source_batches (
  encounter_id TEXT PRIMARY KEY REFERENCES encounter_generations(id),
  content_version TEXT,
  source_ids_json TEXT NOT NULL CHECK(json_type(source_ids_json)='array')
) STRICT, WITHOUT ROWID;

CREATE TABLE road_source_parents (
  parent_id TEXT PRIMARY KEY,
  encounter_id TEXT NOT NULL REFERENCES road_source_batches(encounter_id),
  source_id TEXT NOT NULL,
  party_id TEXT NOT NULL REFERENCES game_parties(id),
  tuple_json TEXT NOT NULL CHECK(json_type(tuple_json)='array' AND json_array_length(tuple_json)=6),
  UNIQUE(encounter_id,source_id,party_id)
) STRICT, WITHOUT ROWID;
CREATE TRIGGER road_source_parent_tuple BEFORE INSERT ON road_source_parents
WHEN NOT EXISTS (
  SELECT 1 FROM encounter_generations g JOIN road_source_batches b ON b.encounter_id=g.id
  WHERE g.id=NEW.encounter_id AND g.rule='road' AND g.settled_at IS NOT NULL
    AND NEW.source_id IN (SELECT value FROM json_each(b.source_ids_json))
    AND NEW.tuple_json=json_array(g.realm_id,g.scene_id,g.enemy_id,g.spawn_id,NEW.source_id,NEW.party_id)
)
BEGIN SELECT RAISE(ABORT,'Invalid road proof parent'); END;

CREATE TABLE road_source_pages (
  event_id TEXT PRIMARY KEY,
  source_id TEXT NOT NULL,
  parent_id TEXT NOT NULL REFERENCES road_source_parents(parent_id),
  page_number INTEGER NOT NULL CHECK(page_number>=0),
  UNIQUE(parent_id,page_number),
  FOREIGN KEY(event_id,source_id) REFERENCES game_authored_victories(event_id,source_id)
) STRICT, WITHOUT ROWID;
CREATE TRIGGER road_source_page_proof BEFORE INSERT ON road_source_pages
WHEN NOT EXISTS (
  SELECT 1 FROM road_source_parents p JOIN road_source_batches b USING(encounter_id)
  JOIN game_authored_victories v ON v.source_id=p.source_id AND v.party_id=p.party_id
  WHERE p.parent_id=NEW.parent_id AND v.event_id=NEW.event_id AND v.source_id=NEW.source_id
    AND v.content_version=b.content_version AND NEW.event_id=p.parent_id||'-p'||NEW.page_number
    AND json_extract(v.participants_json,'$.version')=2
    AND json_array_length(v.participants_json,'$.characterIds') BETWEEN 1 AND 8
)
BEGIN SELECT RAISE(ABORT,'Invalid road proof page'); END;

-- A null party explicitly holds source assignment where only personal history was proven.
CREATE TABLE road_source_entitlements (
  encounter_id TEXT NOT NULL REFERENCES road_source_batches(encounter_id),
  source_id TEXT NOT NULL,
  character_id TEXT NOT NULL,
  party_id TEXT REFERENCES game_parties(id),
  event_id TEXT REFERENCES road_source_pages(event_id),
  CHECK((party_id IS NULL)=(event_id IS NULL)),
  PRIMARY KEY(encounter_id,source_id,character_id),
  FOREIGN KEY(encounter_id,character_id) REFERENCES encounter_settled_heroes(encounter_id,character_id)
) STRICT, WITHOUT ROWID;
CREATE TRIGGER road_source_entitlement_proof BEFORE INSERT ON road_source_entitlements
WHEN NOT EXISTS (
  SELECT 1 FROM encounter_settled_heroes h JOIN road_source_batches b USING(encounter_id)
  WHERE h.encounter_id=NEW.encounter_id AND h.character_id=NEW.character_id AND h.party_id IS NEW.party_id
    AND NEW.source_id IN (SELECT value FROM json_each(b.source_ids_json))
    AND (h.party_id IS NULL OR EXISTS (
      SELECT 1 FROM road_source_parents p JOIN road_source_pages q USING(parent_id)
      JOIN game_authored_victories v ON v.event_id=q.event_id AND v.source_id=q.source_id
      WHERE p.encounter_id=h.encounter_id AND p.source_id=NEW.source_id AND p.party_id=h.party_id
        AND q.event_id=NEW.event_id AND h.character_id IN (SELECT value FROM json_each(v.participants_json,'$.characterIds'))
    ))
)
BEGIN SELECT RAISE(ABORT,'Invalid road source entitlement'); END;

CREATE TRIGGER road_source_batches_insert BEFORE INSERT ON road_source_batches
WHEN EXISTS (SELECT 1 FROM road_source_batches WHERE encounter_id=NEW.encounter_id)
BEGIN SELECT RAISE(ABORT,'Duplicate road source receipt'); END;
CREATE TRIGGER road_source_batches_update BEFORE UPDATE ON road_source_batches
BEGIN SELECT RAISE(ABORT,'Immutable road source receipt'); END;
CREATE TRIGGER road_source_batches_delete BEFORE DELETE ON road_source_batches
BEGIN SELECT RAISE(ABORT,'Immutable road source receipt'); END;

CREATE TRIGGER road_source_parents_insert BEFORE INSERT ON road_source_parents
WHEN EXISTS (SELECT 1 FROM road_source_parents WHERE parent_id=NEW.parent_id OR (encounter_id=NEW.encounter_id AND source_id=NEW.source_id AND party_id=NEW.party_id))
BEGIN SELECT RAISE(ABORT,'Duplicate road source receipt'); END;
CREATE TRIGGER road_source_parents_update BEFORE UPDATE ON road_source_parents
BEGIN SELECT RAISE(ABORT,'Immutable road source receipt'); END;
CREATE TRIGGER road_source_parents_delete BEFORE DELETE ON road_source_parents
BEGIN SELECT RAISE(ABORT,'Immutable road source receipt'); END;

CREATE TRIGGER road_source_pages_insert BEFORE INSERT ON road_source_pages
WHEN EXISTS (SELECT 1 FROM road_source_pages WHERE event_id=NEW.event_id OR (parent_id=NEW.parent_id AND page_number=NEW.page_number))
BEGIN SELECT RAISE(ABORT,'Duplicate road source receipt'); END;
CREATE TRIGGER road_source_pages_update BEFORE UPDATE ON road_source_pages
BEGIN SELECT RAISE(ABORT,'Immutable road source receipt'); END;
CREATE TRIGGER road_source_pages_delete BEFORE DELETE ON road_source_pages
BEGIN SELECT RAISE(ABORT,'Immutable road source receipt'); END;

CREATE TRIGGER road_source_entitlements_insert BEFORE INSERT ON road_source_entitlements
WHEN EXISTS (SELECT 1 FROM road_source_entitlements WHERE encounter_id=NEW.encounter_id AND source_id=NEW.source_id AND character_id=NEW.character_id)
BEGIN SELECT RAISE(ABORT,'Duplicate road source receipt'); END;
CREATE TRIGGER road_source_entitlements_update BEFORE UPDATE ON road_source_entitlements
BEGIN SELECT RAISE(ABORT,'Immutable road source receipt'); END;
CREATE TRIGGER road_source_entitlements_delete BEFORE DELETE ON road_source_entitlements
BEGIN SELECT RAISE(ABORT,'Immutable road source receipt'); END;

CREATE TRIGGER road_victory_insert BEFORE INSERT ON game_authored_victories
WHEN EXISTS (SELECT 1 FROM road_source_pages WHERE event_id=NEW.event_id AND source_id=NEW.source_id)
BEGIN SELECT RAISE(ABORT,'Immutable road victory proof'); END;

CREATE TRIGGER road_victory_update BEFORE UPDATE ON game_authored_victories
WHEN EXISTS (SELECT 1 FROM road_source_pages WHERE (event_id=OLD.event_id AND source_id=OLD.source_id)
  OR (event_id=NEW.event_id AND source_id=NEW.source_id))
BEGIN SELECT RAISE(ABORT,'Immutable road victory proof'); END;

CREATE TRIGGER road_victory_delete BEFORE DELETE ON game_authored_victories
WHEN EXISTS (SELECT 1 FROM road_source_pages WHERE event_id=OLD.event_id AND source_id=OLD.source_id)
BEGIN SELECT RAISE(ABORT,'Immutable road victory proof'); END;

-- Preserve old flags. New private participation follows the accepted per-hero
-- damage, healing or absorption that occurred inside the actual authored event.
CREATE TRIGGER encounter_authored_participation AFTER INSERT ON encounter_credits
BEGIN
  UPDATE game_authored_members SET contributed=1
  WHERE character_id=NEW.character_id AND contributed=0 AND event_id=(
    SELECT s.event_id FROM encounter_generations g JOIN game_scenes s ON s.id=g.scene_id
    WHERE g.id=NEW.encounter_id AND g.rule='private' AND s.kind='authored'
  );
END;
