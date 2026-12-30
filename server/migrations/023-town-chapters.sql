-- Shared civic work belongs to a single eight-seat world. A hero's discoveries
-- use the existing private Adventure receipts and travel with that hero.
CREATE TABLE game_town_civic_works (
  instance_id TEXT PRIMARY KEY REFERENCES game_world_instances(id) ON DELETE CASCADE,
  vigil_day INTEGER CHECK(vigil_day >= 0),
  cradle_repaired_at INTEGER CHECK(cradle_repaired_at >= 0)
) STRICT, WITHOUT ROWID;

CREATE TABLE game_keeper_commissions (
  character_id TEXT NOT NULL REFERENCES game_characters(id) ON DELETE CASCADE,
  job_id TEXT NOT NULL,
  stage TEXT NOT NULL CHECK(stage IN ('accepted','recorded','paid')),
  paid_day INTEGER CHECK(paid_day >= 0),
  PRIMARY KEY(character_id, job_id)
) STRICT, WITHOUT ROWID;
