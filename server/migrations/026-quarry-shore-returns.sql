-- Leave the normal private-scene return slot available to other adventures
-- while a hero explores the ash shore of their shared world.
CREATE TABLE game_quarry_shore_returns (
  character_id TEXT PRIMARY KEY REFERENCES game_quarry_heroes(character_id) ON DELETE CASCADE,
  run_id TEXT NOT NULL REFERENCES game_quarry_parties(run_id) ON DELETE CASCADE,
  scene_id TEXT NOT NULL REFERENCES game_scenes(id) ON DELETE CASCADE,
  x REAL NOT NULL, y REAL NOT NULL
) STRICT;
