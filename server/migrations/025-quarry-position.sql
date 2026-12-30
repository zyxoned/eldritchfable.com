-- Retain every visit, reward and cooldown while widening coordinates from
-- integer cells to continuous positions. This migration runs in one transaction.
ALTER TABLE game_quarry_heroes ADD COLUMN position_x REAL NOT NULL DEFAULT 1 CHECK(position_x BETWEEN 0 AND 12);
ALTER TABLE game_quarry_heroes ADD COLUMN position_y REAL NOT NULL DEFAULT 2 CHECK(position_y BETWEEN 0 AND 4);
UPDATE game_quarry_heroes SET position_x=x, position_y=y;
ALTER TABLE game_quarry_heroes DROP COLUMN x;
ALTER TABLE game_quarry_heroes DROP COLUMN y;
ALTER TABLE game_quarry_heroes RENAME COLUMN position_x TO x;
ALTER TABLE game_quarry_heroes RENAME COLUMN position_y TO y;
