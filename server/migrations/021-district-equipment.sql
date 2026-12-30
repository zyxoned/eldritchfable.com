-- A remainder belongs to one equipped hero. No economic balance is involved.
CREATE TABLE game_quartz_damage (
  character_id TEXT PRIMARY KEY REFERENCES game_characters(id) ON DELETE CASCADE,
  remainder INTEGER NOT NULL CHECK(remainder BETWEEN 0 AND 9999)
) STRICT;
