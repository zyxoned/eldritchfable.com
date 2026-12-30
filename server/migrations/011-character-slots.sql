-- Rebuild the hero parent under FK enforcement. Capture all dependents before dropping it.
CREATE TEMP TABLE old_game_characters AS SELECT user_id,id,name,hero_class,x,y,hp,kills,gathered_json,shrine,claimed,active_until,last_move_at,last_attack_at,last_chat_at,created_at,skill_cooldowns_json,ward_until,ward_amount,party_id,appearance_json,region_id,battle_stance,tactic FROM game_characters;
CREATE TEMP TABLE old_game_adventure_progress AS SELECT character_id,xp FROM game_adventure_progress;
CREATE TEMP TABLE old_game_adventure_receipts AS SELECT character_id,event_key,amount,reason,created_at FROM game_adventure_receipts;
CREATE TEMP TABLE old_game_source_acquisitions AS SELECT user_id,source_id,event_id,content_version,outcome,draw_value,acquired_at FROM game_source_acquisitions;
CREATE TEMP TABLE old_game_combat_effects AS SELECT user_id,effect_key,definition_json,acquired_at FROM game_combat_effects;
CREATE TEMP TABLE old_game_benefit_entitlements AS SELECT user_id,benefit_key,source_id,acquired_at FROM game_benefit_entitlements;
CREATE TEMP TABLE old_game_owned_equipment AS SELECT id,user_id,grant_key,hero_class,slot,definition_json,equipped,acquired_at FROM game_owned_equipment;
CREATE TEMP TABLE old_game_skills AS SELECT user_id,skill_id,xp,total_gathered FROM game_skills;
CREATE TEMP TABLE old_game_materials AS SELECT user_id,material_id,quantity FROM game_materials;
CREATE TEMP TABLE old_game_gathering_state AS SELECT user_id,last_gather_at FROM game_gathering_state;
CREATE TEMP TABLE old_game_authored_members AS SELECT event_id,user_id,hero_class,state,admitted_at,last_action_at,contributed,recovered_at FROM game_authored_members;
CREATE TEMP TABLE old_game_authored_witnesses AS SELECT event_id,user_id,scene_key,offered_at,witnessed_at FROM game_authored_witnesses;
CREATE TEMP TABLE old_game_route_discoveries AS SELECT user_id,route_id,discovered_at FROM game_route_discoveries;
CREATE TEMP TABLE old_game_route_members AS SELECT run_id,user_id,visit_epoch,state,stage,entered_at,last_action_at,rest_stage FROM game_route_members;
CREATE TEMP TABLE old_game_route_contributions AS SELECT run_id,stage,user_id,damage,support,contributed_at FROM game_route_contributions;
CREATE TEMP TABLE old_game_route_completions AS SELECT run_id,stage,user_id,completed_at FROM game_route_completions;
CREATE TEMP TABLE old_game_damage AS SELECT enemy_id,spawn_id,user_id,damage,damaged_at,party_id FROM game_damage;

DROP TABLE game_adventure_progress;
DROP TABLE game_adventure_receipts;
DROP TABLE game_source_acquisitions;
DROP TABLE game_combat_effects;
DROP TABLE game_benefit_entitlements;
DROP TABLE game_owned_equipment;
DROP TABLE game_skills;
DROP TABLE game_materials;
DROP TABLE game_gathering_state;
DROP TABLE game_authored_members;
DROP TABLE game_authored_witnesses;
DROP TABLE game_route_discoveries;
DROP TABLE game_route_members;
DROP TABLE game_route_contributions;
DROP TABLE game_route_completions;
DROP TABLE game_damage;
DROP TABLE game_characters;

CREATE TABLE game_characters (
  user_id TEXT NOT NULL REFERENCES account_users(id) ON DELETE CASCADE,
  id TEXT NOT NULL PRIMARY KEY,
  name TEXT NOT NULL COLLATE NOCASE UNIQUE CHECK(length(name) BETWEEN 2 AND 16),
  hero_class TEXT NOT NULL CHECK(hero_class IN ('ranger','knight','mage','bard','cleric','wizard','sorcerer','monk')),
  x INTEGER NOT NULL DEFAULT 10, y INTEGER NOT NULL DEFAULT 13,
  hp INTEGER NOT NULL DEFAULT 100 CHECK(hp BETWEEN 0 AND 1000000),
  kills INTEGER NOT NULL DEFAULT 0 CHECK(kills >= 0),
  gathered_json TEXT NOT NULL DEFAULT '[]' CHECK(json_valid(gathered_json)),
  shrine INTEGER NOT NULL DEFAULT 0 CHECK(shrine IN (0,1)),
  claimed INTEGER NOT NULL DEFAULT 0 CHECK(claimed IN (0,1)),
  active_until INTEGER NOT NULL DEFAULT 0,
  last_move_at INTEGER NOT NULL DEFAULT 0,
  last_attack_at INTEGER NOT NULL DEFAULT 0,
  last_chat_at INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  skill_cooldowns_json TEXT NOT NULL DEFAULT '{}' CHECK(json_valid(skill_cooldowns_json)),
  ward_until INTEGER NOT NULL DEFAULT 0,
  ward_amount INTEGER NOT NULL DEFAULT 0 CHECK(ward_amount BETWEEN 0 AND 1000000),
  party_id TEXT REFERENCES game_parties(id),
  appearance_json TEXT NOT NULL DEFAULT '{"skinTone":"warm","hairColor":"chestnut","hairStyle":"cropped","outfit":"class","accent":"gold","build":"balanced"}' CHECK(json_valid(appearance_json)),
  region_id TEXT NOT NULL DEFAULT 'glade' CHECK(region_id IN ('glade','amberReach','mistHarbor')),
  battle_stance TEXT NOT NULL DEFAULT 'balanced' CHECK(battle_stance IN ('balanced','guarded','focused')),
  tactic TEXT NOT NULL DEFAULT 'manual' CHECK(tactic IN ('manual','recovery-first','skill-opening')),
  slot INTEGER NOT NULL DEFAULT 1 CHECK(slot BETWEEN 1 AND 3),
  UNIQUE(user_id,slot), UNIQUE(id,user_id)
) STRICT;
INSERT INTO game_characters(user_id,id,name,hero_class,x,y,hp,kills,gathered_json,shrine,claimed,active_until,last_move_at,last_attack_at,last_chat_at,created_at,skill_cooldowns_json,ward_until,ward_amount,party_id,appearance_json,region_id,battle_stance,tactic)
SELECT user_id,id,name,hero_class,x,y,hp,kills,gathered_json,shrine,claimed,active_until,last_move_at,last_attack_at,last_chat_at,created_at,skill_cooldowns_json,ward_until,ward_amount,party_id,appearance_json,region_id,battle_stance,tactic FROM old_game_characters;
CREATE INDEX idx_game_active ON game_characters(active_until);
CREATE INDEX idx_game_party_active ON game_characters(party_id,active_until);
CREATE INDEX idx_game_party_region ON game_characters(party_id,region_id,active_until);

CREATE TABLE game_adventure_progress (
  character_id TEXT PRIMARY KEY REFERENCES game_characters(id) ON DELETE RESTRICT,
  xp INTEGER NOT NULL DEFAULT 0 CHECK(xp BETWEEN 0 AND 9007199254740991)
) STRICT;
INSERT INTO game_adventure_progress(character_id,xp)
SELECT character_id,xp FROM old_game_adventure_progress;

CREATE TABLE game_adventure_receipts (
  character_id TEXT NOT NULL REFERENCES game_characters(id) ON DELETE RESTRICT,
  event_key TEXT NOT NULL,
  amount INTEGER NOT NULL CHECK(amount BETWEEN 0 AND 9007199254740991),
  reason TEXT NOT NULL,
  created_at TEXT NOT NULL,
  PRIMARY KEY(character_id, event_key)
) STRICT, WITHOUT ROWID;
INSERT INTO game_adventure_receipts(character_id,event_key,amount,reason,created_at)
SELECT character_id,event_key,amount,reason,created_at FROM old_game_adventure_receipts;

CREATE TABLE game_source_acquisitions (
  character_id TEXT NOT NULL REFERENCES game_characters(id) ON DELETE CASCADE,
  source_id TEXT NOT NULL, event_id TEXT NOT NULL, content_version TEXT NOT NULL,
  outcome TEXT NOT NULL CHECK(outcome IN ('effect','benefit','retained')),
  draw_value INTEGER, acquired_at INTEGER NOT NULL,
  PRIMARY KEY(character_id,source_id)
) STRICT;
INSERT INTO game_source_acquisitions(character_id,source_id,event_id,content_version,outcome,draw_value,acquired_at)
SELECT h.id,p.source_id,p.event_id,p.content_version,p.outcome,p.draw_value,p.acquired_at
FROM old_game_source_acquisitions p LEFT JOIN game_characters h ON h.user_id=p.user_id AND h.slot=1;

CREATE TABLE game_combat_effects (
  character_id TEXT NOT NULL REFERENCES game_characters(id) ON DELETE CASCADE,
  effect_key TEXT NOT NULL, definition_json TEXT NOT NULL CHECK(json_valid(definition_json)),
  acquired_at INTEGER NOT NULL, PRIMARY KEY(character_id,effect_key)
) STRICT;
INSERT INTO game_combat_effects(character_id,effect_key,definition_json,acquired_at)
SELECT h.id,p.effect_key,p.definition_json,p.acquired_at
FROM old_game_combat_effects p LEFT JOIN game_characters h ON h.user_id=p.user_id AND h.slot=1;

CREATE TABLE game_benefit_entitlements (
  character_id TEXT NOT NULL REFERENCES game_characters(id) ON DELETE CASCADE,
  benefit_key TEXT NOT NULL, source_id TEXT NOT NULL,
  acquired_at INTEGER NOT NULL, PRIMARY KEY(character_id,benefit_key)
) STRICT;
INSERT INTO game_benefit_entitlements(character_id,benefit_key,source_id,acquired_at)
SELECT h.id,p.benefit_key,p.source_id,p.acquired_at
FROM old_game_benefit_entitlements p LEFT JOIN game_characters h ON h.user_id=p.user_id AND h.slot=1;

CREATE TABLE game_owned_equipment (
  id TEXT PRIMARY KEY,
  character_id TEXT NOT NULL REFERENCES game_characters(id),
  grant_key TEXT NOT NULL,
  hero_class TEXT NOT NULL,
  slot TEXT NOT NULL,
  definition_json TEXT NOT NULL CHECK(json_valid(definition_json)),
  equipped INTEGER NOT NULL DEFAULT 0 CHECK(equipped IN (0,1)),
  acquired_at INTEGER NOT NULL,
  UNIQUE(character_id,grant_key)
) STRICT;
INSERT INTO game_owned_equipment(id,character_id,grant_key,hero_class,slot,definition_json,equipped,acquired_at)
SELECT p.id,h.id,p.grant_key,p.hero_class,p.slot,p.definition_json,p.equipped,p.acquired_at
FROM old_game_owned_equipment p LEFT JOIN game_characters h ON h.user_id=p.user_id AND h.slot=1;
CREATE UNIQUE INDEX idx_game_equipment_slot ON game_owned_equipment(character_id,slot) WHERE equipped=1;

CREATE TABLE game_skills (
  character_id TEXT NOT NULL REFERENCES game_characters(id) ON DELETE CASCADE,
  skill_id TEXT NOT NULL CHECK(skill_id IN ('foraging','mining','fishing')),
  xp INTEGER NOT NULL DEFAULT 0 CHECK(xp BETWEEN 0 AND 7600),
  total_gathered INTEGER NOT NULL DEFAULT 0 CHECK(total_gathered BETWEEN 0 AND 1000000),
  PRIMARY KEY(character_id,skill_id)
) STRICT;
INSERT INTO game_skills(character_id,skill_id,xp,total_gathered)
SELECT h.id,p.skill_id,p.xp,p.total_gathered
FROM old_game_skills p LEFT JOIN game_characters h ON h.user_id=p.user_id AND h.slot=1;

CREATE TABLE game_materials (
  character_id TEXT NOT NULL REFERENCES game_characters(id) ON DELETE CASCADE,
  material_id TEXT NOT NULL, quantity INTEGER NOT NULL DEFAULT 0 CHECK(quantity BETWEEN 0 AND 999),
  PRIMARY KEY(character_id,material_id)
) STRICT;
INSERT INTO game_materials(character_id,material_id,quantity)
SELECT h.id,p.material_id,p.quantity
FROM old_game_materials p LEFT JOIN game_characters h ON h.user_id=p.user_id AND h.slot=1;

CREATE TABLE game_gathering_state (
  character_id TEXT PRIMARY KEY REFERENCES game_characters(id) ON DELETE CASCADE,
  last_gather_at INTEGER NOT NULL DEFAULT 0
) STRICT;
INSERT INTO game_gathering_state(character_id,last_gather_at)
SELECT h.id,p.last_gather_at
FROM old_game_gathering_state p LEFT JOIN game_characters h ON h.user_id=p.user_id AND h.slot=1;

CREATE TABLE game_authored_members (
  event_id TEXT NOT NULL REFERENCES game_authored_events(id),
  character_id TEXT NOT NULL REFERENCES game_characters(id),
  hero_class TEXT NOT NULL,
  state TEXT NOT NULL CHECK(state IN ('pending','admitted','downed','resolved','recovered')),
  admitted_at INTEGER, last_action_at INTEGER NOT NULL DEFAULT 0,
  contributed INTEGER NOT NULL DEFAULT 0 CHECK(contributed IN (0,1)),
  recovered_at INTEGER,
  PRIMARY KEY(event_id,character_id)
) STRICT;
INSERT INTO game_authored_members(event_id,character_id,hero_class,state,admitted_at,last_action_at,contributed,recovered_at)
SELECT p.event_id,h.id,p.hero_class,p.state,p.admitted_at,p.last_action_at,p.contributed,p.recovered_at
FROM old_game_authored_members p LEFT JOIN game_characters h ON h.user_id=p.user_id AND h.slot=1;
CREATE INDEX idx_game_authored_pending ON game_authored_members(character_id,state);

CREATE TABLE game_authored_witnesses (
  event_id TEXT NOT NULL REFERENCES game_authored_events(id),
  character_id TEXT NOT NULL REFERENCES game_characters(id),
  scene_key TEXT NOT NULL, offered_at INTEGER NOT NULL, witnessed_at INTEGER,
  PRIMARY KEY(event_id,character_id,scene_key)
) STRICT;
INSERT INTO game_authored_witnesses(event_id,character_id,scene_key,offered_at,witnessed_at)
SELECT p.event_id,h.id,p.scene_key,p.offered_at,p.witnessed_at
FROM old_game_authored_witnesses p LEFT JOIN game_characters h ON h.user_id=p.user_id AND h.slot=1;

CREATE TABLE game_route_discoveries (
  character_id TEXT NOT NULL REFERENCES game_characters(id) ON DELETE CASCADE,
  route_id TEXT NOT NULL, discovered_at INTEGER NOT NULL,
  PRIMARY KEY(character_id,route_id)
) STRICT;
INSERT INTO game_route_discoveries(character_id,route_id,discovered_at)
SELECT h.id,p.route_id,p.discovered_at
FROM old_game_route_discoveries p LEFT JOIN game_characters h ON h.user_id=p.user_id AND h.slot=1;

CREATE TABLE game_route_members (
  run_id TEXT NOT NULL REFERENCES game_route_runs(id) ON DELETE CASCADE,
  character_id TEXT NOT NULL REFERENCES game_characters(id) ON DELETE CASCADE,
  visit_epoch INTEGER NOT NULL DEFAULT 0 CHECK(visit_epoch>=0),
  state TEXT NOT NULL CHECK(state IN ('active','downed','returned')),
  stage INTEGER NOT NULL DEFAULT 1 CHECK(stage BETWEEN 1 AND 1000),
  entered_at INTEGER NOT NULL,
  last_action_at INTEGER NOT NULL DEFAULT 0,
  rest_stage INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY(run_id,character_id)
) STRICT;
INSERT INTO game_route_members(run_id,character_id,visit_epoch,state,stage,entered_at,last_action_at,rest_stage)
SELECT p.run_id,h.id,p.visit_epoch,p.state,p.stage,p.entered_at,p.last_action_at,p.rest_stage
FROM old_game_route_members p LEFT JOIN game_characters h ON h.user_id=p.user_id AND h.slot=1;
CREATE UNIQUE INDEX idx_game_route_member_active ON game_route_members(character_id) WHERE state!='returned';

CREATE TABLE game_route_contributions (
  run_id TEXT NOT NULL, stage INTEGER NOT NULL,
  character_id TEXT NOT NULL REFERENCES game_characters(id) ON DELETE CASCADE,
  damage INTEGER NOT NULL DEFAULT 0 CHECK(damage>=0),
  support INTEGER NOT NULL DEFAULT 0 CHECK(support>=0),
  contributed_at INTEGER NOT NULL,
  PRIMARY KEY(run_id,stage,character_id),
  FOREIGN KEY(run_id,stage) REFERENCES game_route_stages(run_id,stage) ON DELETE CASCADE
) STRICT;
INSERT INTO game_route_contributions(run_id,stage,character_id,damage,support,contributed_at)
SELECT p.run_id,p.stage,h.id,p.damage,p.support,p.contributed_at
FROM old_game_route_contributions p LEFT JOIN game_characters h ON h.user_id=p.user_id AND h.slot=1;

CREATE TABLE game_route_completions (
  run_id TEXT NOT NULL, stage INTEGER NOT NULL,
  character_id TEXT NOT NULL REFERENCES game_characters(id) ON DELETE CASCADE,
  completed_at INTEGER NOT NULL,
  PRIMARY KEY(run_id,stage,character_id),
  FOREIGN KEY(run_id,stage) REFERENCES game_route_stages(run_id,stage) ON DELETE CASCADE
) STRICT;
INSERT INTO game_route_completions(run_id,stage,character_id,completed_at)
SELECT p.run_id,p.stage,h.id,p.completed_at
FROM old_game_route_completions p LEFT JOIN game_characters h ON h.user_id=p.user_id AND h.slot=1;

CREATE TABLE game_damage (
  enemy_id TEXT NOT NULL,
  spawn_id TEXT NOT NULL,
  character_id TEXT NOT NULL REFERENCES game_characters(id) ON DELETE CASCADE,
  damage INTEGER NOT NULL CHECK(damage > 0),
  damaged_at INTEGER NOT NULL, party_id TEXT REFERENCES game_parties(id),
  PRIMARY KEY(enemy_id,spawn_id,character_id)
) STRICT;
INSERT INTO game_damage(enemy_id,spawn_id,character_id,damage,damaged_at,party_id)
SELECT p.enemy_id,p.spawn_id,h.id,p.damage,p.damaged_at,p.party_id
FROM old_game_damage p LEFT JOIN game_characters h ON h.user_id=p.user_id AND h.slot=1;
CREATE INDEX idx_game_party_damage ON game_damage(party_id,enemy_id,spawn_id);

-- A missing old owner yields a NULL hero in the left join, failing its NOT NULL
-- constraint with the affected table name. Check every restored table before cleanup.
CREATE TEMP TABLE character_copy_check(table_name TEXT, copied INTEGER CHECK(copied=1));
INSERT INTO character_copy_check VALUES('game_characters',(SELECT count(*) FROM old_game_characters)=(SELECT count(*) FROM game_characters));
INSERT INTO character_copy_check VALUES('game_adventure_progress',(SELECT count(*) FROM old_game_adventure_progress)=(SELECT count(*) FROM game_adventure_progress));
INSERT INTO character_copy_check VALUES('game_adventure_receipts',(SELECT count(*) FROM old_game_adventure_receipts)=(SELECT count(*) FROM game_adventure_receipts));
INSERT INTO character_copy_check VALUES('game_source_acquisitions',(SELECT count(*) FROM old_game_source_acquisitions)=(SELECT count(*) FROM game_source_acquisitions));
INSERT INTO character_copy_check VALUES('game_combat_effects',(SELECT count(*) FROM old_game_combat_effects)=(SELECT count(*) FROM game_combat_effects));
INSERT INTO character_copy_check VALUES('game_benefit_entitlements',(SELECT count(*) FROM old_game_benefit_entitlements)=(SELECT count(*) FROM game_benefit_entitlements));
INSERT INTO character_copy_check VALUES('game_owned_equipment',(SELECT count(*) FROM old_game_owned_equipment)=(SELECT count(*) FROM game_owned_equipment));
INSERT INTO character_copy_check VALUES('game_skills',(SELECT count(*) FROM old_game_skills)=(SELECT count(*) FROM game_skills));
INSERT INTO character_copy_check VALUES('game_materials',(SELECT count(*) FROM old_game_materials)=(SELECT count(*) FROM game_materials));
INSERT INTO character_copy_check VALUES('game_gathering_state',(SELECT count(*) FROM old_game_gathering_state)=(SELECT count(*) FROM game_gathering_state));
INSERT INTO character_copy_check VALUES('game_authored_members',(SELECT count(*) FROM old_game_authored_members)=(SELECT count(*) FROM game_authored_members));
INSERT INTO character_copy_check VALUES('game_authored_witnesses',(SELECT count(*) FROM old_game_authored_witnesses)=(SELECT count(*) FROM game_authored_witnesses));
INSERT INTO character_copy_check VALUES('game_route_discoveries',(SELECT count(*) FROM old_game_route_discoveries)=(SELECT count(*) FROM game_route_discoveries));
INSERT INTO character_copy_check VALUES('game_route_members',(SELECT count(*) FROM old_game_route_members)=(SELECT count(*) FROM game_route_members));
INSERT INTO character_copy_check VALUES('game_route_contributions',(SELECT count(*) FROM old_game_route_contributions)=(SELECT count(*) FROM game_route_contributions));
INSERT INTO character_copy_check VALUES('game_route_completions',(SELECT count(*) FROM old_game_route_completions)=(SELECT count(*) FROM game_route_completions));
INSERT INTO character_copy_check VALUES('game_damage',(SELECT count(*) FROM old_game_damage)=(SELECT count(*) FROM game_damage));
DROP TABLE character_copy_check;
DROP TABLE old_game_characters;
DROP TABLE old_game_adventure_progress;
DROP TABLE old_game_adventure_receipts;
DROP TABLE old_game_source_acquisitions;
DROP TABLE old_game_combat_effects;
DROP TABLE old_game_benefit_entitlements;
DROP TABLE old_game_owned_equipment;
DROP TABLE old_game_skills;
DROP TABLE old_game_materials;
DROP TABLE old_game_gathering_state;
DROP TABLE old_game_authored_members;
DROP TABLE old_game_authored_witnesses;
DROP TABLE old_game_route_discoveries;
DROP TABLE old_game_route_members;
DROP TABLE old_game_route_contributions;
DROP TABLE old_game_route_completions;
DROP TABLE old_game_damage;

CREATE TRIGGER game_adventure_new_character AFTER INSERT ON game_characters BEGIN
  INSERT INTO game_adventure_progress(character_id) VALUES(NEW.id);
END;
CREATE TRIGGER game_adventure_receipt_no_update BEFORE UPDATE ON game_adventure_receipts BEGIN
  SELECT RAISE(ABORT,'Immutable adventure receipt');
END;
CREATE TRIGGER game_adventure_receipt_no_delete BEFORE DELETE ON game_adventure_receipts BEGIN
  SELECT RAISE(ABORT,'Immutable adventure receipt');
END;
CREATE TRIGGER game_adventure_receipt_no_replace BEFORE INSERT ON game_adventure_receipts
WHEN EXISTS (SELECT 1 FROM game_adventure_receipts WHERE character_id=NEW.character_id AND event_key=NEW.event_key) BEGIN
  SELECT RAISE(ABORT,'Immutable adventure receipt');
END;

CREATE TABLE game_character_control (
  user_id TEXT PRIMARY KEY REFERENCES account_users(id) ON DELETE CASCADE,
  selected_character_id TEXT NOT NULL,
  session_hash TEXT,
  expires_at INTEGER NOT NULL DEFAULT 0 CHECK(expires_at>=0),
  revision INTEGER NOT NULL DEFAULT 0 CHECK(revision>=0),
  legacy_context INTEGER NOT NULL DEFAULT 1 CHECK(legacy_context IN (0,1)),
  FOREIGN KEY(selected_character_id,user_id) REFERENCES game_characters(id,user_id)
) STRICT;
INSERT INTO game_character_control(user_id,selected_character_id) SELECT user_id,id FROM game_characters;

CREATE TRIGGER game_select_first_character AFTER INSERT ON game_characters WHEN NEW.slot=1 BEGIN
  INSERT INTO game_character_control(user_id,selected_character_id) VALUES(NEW.user_id,NEW.id);
END;

CREATE VIEW game_selected_characters AS
SELECT c.* FROM game_character_control s JOIN game_characters c ON c.id=s.selected_character_id AND c.user_id=s.user_id;

ALTER TABLE game_requests ADD COLUMN character_id TEXT REFERENCES game_characters(id);
ALTER TABLE game_requests ADD COLUMN control_revision INTEGER CHECK(control_revision>=0);
