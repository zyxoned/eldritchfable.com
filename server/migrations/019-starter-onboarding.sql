-- Only actual post-migration creation writes this table. Historical characters stay absent.
CREATE TABLE game_character_onboarding (
  character_id TEXT PRIMARY KEY REFERENCES game_characters(id) ON DELETE CASCADE,
  starter_kit TEXT NOT NULL CHECK(starter_kit IN ('gear','camp','rope','lesser-potions','health-potion')),
  phase TEXT NOT NULL CHECK(phase IN ('intro','card','completed')),
  card_started_at INTEGER,
  CHECK((phase='intro')=(card_started_at IS NULL))
) STRICT;
