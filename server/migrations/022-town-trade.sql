-- Town marks belong to the hero. Physical stock and freight always belong to a world.
CREATE TABLE game_trade_purses (
  hero_id TEXT PRIMARY KEY REFERENCES game_characters(id) ON DELETE CASCADE,
  marks INTEGER NOT NULL CHECK(marks BETWEEN 0 AND 9007199254740991)
) STRICT;
CREATE TABLE game_trade_stock (
  instance_id TEXT NOT NULL REFERENCES game_world_instances(id),
  town_id TEXT NOT NULL CHECK(town_id IN ('lantern-rest','waystone','mist-harbor')),
  good_id TEXT NOT NULL CHECK(good_id IN ('rye','oil','timber')),
  day INTEGER NOT NULL, stock INTEGER NOT NULL CHECK(stock BETWEEN 0 AND 32),
  landed INTEGER NOT NULL DEFAULT 0 CHECK(landed BETWEEN 0 AND 32),
  PRIMARY KEY(instance_id,town_id,good_id)
) STRICT, WITHOUT ROWID;
CREATE TABLE game_trade_loads (
  id TEXT PRIMARY KEY,
  instance_id TEXT NOT NULL REFERENCES game_world_instances(id),
  owner_id TEXT NOT NULL REFERENCES game_characters(id) ON DELETE CASCADE,
  party_id TEXT NOT NULL REFERENCES game_parties(id),
  driver_id TEXT REFERENCES game_characters(id) ON DELETE SET NULL,
  order_id TEXT, good_id TEXT NOT NULL CHECK(good_id IN ('rye','oil','timber')),
  mode TEXT NOT NULL CHECK(mode IN ('cart','parcel')),
  source_id TEXT NOT NULL, target_id TEXT,
  quantity INTEGER NOT NULL CHECK(quantity>=0 AND quantity<=CASE mode WHEN 'cart' THEN 4 ELSE 1 END),
  region_id TEXT NOT NULL, x REAL NOT NULL, y REAL NOT NULL,
  CHECK((order_id IS NULL)=(target_id IS NULL)),
  UNIQUE(instance_id,owner_id), UNIQUE(instance_id,driver_id)
) STRICT;
CREATE INDEX game_trade_parked_owner ON game_trade_loads(owner_id,instance_id) WHERE driver_id IS NULL;
CREATE INDEX game_trade_area ON game_trade_loads(instance_id,region_id);
CREATE INDEX game_trade_driver ON game_trade_loads(driver_id) WHERE driver_id IS NOT NULL;
CREATE TABLE game_trade_crew (
  load_id TEXT NOT NULL REFERENCES game_trade_loads(id) ON DELETE CASCADE,
  hero_id TEXT NOT NULL REFERENCES game_characters(id) ON DELETE CASCADE,
  PRIMARY KEY(load_id,hero_id)
) STRICT, WITHOUT ROWID;

-- Returning at a different gate or with a different party must not teleport a cart.
CREATE TRIGGER game_trade_leave_scene AFTER UPDATE OF instance_id,scene_id ON game_character_locations
WHEN NEW.instance_id IS NOT OLD.instance_id OR
  (NEW.scene_id IS NOT OLD.scene_id AND NOT EXISTS
     (SELECT 1 FROM game_scenes WHERE id=NEW.scene_id AND kind='outdoor'))
BEGIN UPDATE game_trade_loads SET driver_id=NULL WHERE driver_id=OLD.character_id; END;
CREATE TRIGGER game_trade_release_driver AFTER UPDATE OF active_until,party_id,hp ON game_characters
WHEN (OLD.active_until>0 AND NEW.active_until=0) OR NEW.party_id IS NOT OLD.party_id OR (NEW.hp<=0 AND OLD.hp>0)
BEGIN UPDATE game_trade_loads SET driver_id=NULL WHERE driver_id=OLD.id; END;
