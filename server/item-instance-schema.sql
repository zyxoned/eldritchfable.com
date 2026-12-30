-- Standalone resource. Integrators supply ordinary game_characters(id, hero_class), game_character_locations(character_id, realm_id)
-- and game_realms(id), with foreign_keys enabled on every connection.
CREATE TABLE game_item_definitions (
  id TEXT PRIMARY KEY CHECK(length(id) > 0),
  id_key TEXT NOT NULL UNIQUE CHECK(length(id_key) > 0),
  name TEXT NOT NULL CHECK(length(trim(name)) > 0 AND trim(name) = name),
  name_key TEXT NOT NULL UNIQUE CHECK(length(name_key) > 0),
  kind TEXT NOT NULL CHECK(kind IN ('equipment','gem')),
  rarity TEXT NOT NULL CHECK(rarity IN ('Common','Uncommon','Rare','Legendary','Unique'))
) STRICT, WITHOUT ROWID;
CREATE UNIQUE INDEX game_item_display_name ON game_item_definitions(name COLLATE NOCASE);
CREATE TRIGGER game_item_definitions_insert_guard BEFORE INSERT ON game_item_definitions
WHEN EXISTS (SELECT 1 FROM game_item_definitions WHERE id = NEW.id OR id_key IN (NEW.id_key, NEW.name_key)
  OR name_key IN (NEW.name_key, NEW.id_key) OR name = NEW.name COLLATE NOCASE)
BEGIN SELECT RAISE(ABORT, 'conflicting game_item_definitions identity'); END;
-- SQLite's built-in NOCASE is ASCII-only. Trusted registration installs these
-- deterministic functions on its connection. Other connections can use item rows;
-- an uninitialized connection attempting to write the catalog fails closed.
CREATE TRIGGER game_item_definition_keys BEFORE INSERT ON game_item_definitions
WHEN NEW.id_key IS NOT game_item_key(NEW.id) OR NEW.name_key IS NOT game_item_key(NEW.name)
  OR NOT game_item_catalog_identity(NEW.id, NEW.name, NEW.kind, NEW.rarity)
BEGIN SELECT RAISE(ABORT, 'invalid canonical definition identity'); END;
CREATE TRIGGER game_item_definitions_immutable BEFORE UPDATE ON game_item_definitions
BEGIN SELECT RAISE(ABORT, 'immutable game_item_definitions'); END;
CREATE TRIGGER game_item_definitions_retain BEFORE DELETE ON game_item_definitions
BEGIN SELECT RAISE(ABORT, 'immutable game_item_definitions'); END;

CREATE TABLE game_item_versions (
  definition_id TEXT NOT NULL REFERENCES game_item_definitions(id),
  version INTEGER NOT NULL CHECK(version >= 1),
  adapter TEXT NOT NULL CHECK(json_valid(adapter)),
  PRIMARY KEY(definition_id, version)
) STRICT, WITHOUT ROWID;
CREATE TRIGGER game_item_versions_insert_guard BEFORE INSERT ON game_item_versions
WHEN EXISTS (SELECT 1 FROM game_item_versions WHERE definition_id = NEW.definition_id AND version = NEW.version)
BEGIN SELECT RAISE(ABORT, 'conflicting game_item_versions identity'); END;
CREATE TRIGGER game_item_adapter_identity BEFORE INSERT ON game_item_versions
WHEN NOT EXISTS (
  SELECT 1 FROM game_item_definitions d WHERE d.id = NEW.definition_id
    AND d.id = json_extract(NEW.adapter, '$.id') AND d.name = json_extract(NEW.adapter, '$.name')
    AND d.kind = json_extract(NEW.adapter, '$.kind') AND d.rarity = json_extract(NEW.adapter, '$.rarity')
)
BEGIN SELECT RAISE(ABORT, 'conflicting adapter identity'); END;
CREATE TRIGGER game_item_versions_immutable BEFORE UPDATE ON game_item_versions
BEGIN SELECT RAISE(ABORT, 'immutable game_item_versions'); END;
CREATE TRIGGER game_item_versions_retain BEFORE DELETE ON game_item_versions
BEGIN SELECT RAISE(ABORT, 'immutable game_item_versions'); END;

CREATE TABLE game_item_operations (
  id TEXT PRIMARY KEY,
  action TEXT NOT NULL CHECK(action IN ('grant','import','initialize','claim','equip','unequip','socket','extract','bank-deposit','bank-withdraw')),
  realm_id TEXT NOT NULL REFERENCES game_realms(id),
  hero_id TEXT REFERENCES game_characters(id),
  principal TEXT GENERATED ALWAYS AS (coalesce('hero/' || hero_id, 'realm/' || realm_id)) STORED,
  request_key TEXT NOT NULL CHECK(length(request_key) > 0),
  payload_hash TEXT NOT NULL CHECK(length(payload_hash) = 64),
  at INTEGER NOT NULL CHECK(at >= 0),
  CHECK((action = 'initialize') = (hero_id IS NULL)),
  UNIQUE(action, principal, request_key)
) STRICT, WITHOUT ROWID;
CREATE TRIGGER game_item_operations_insert_guard BEFORE INSERT ON game_item_operations
WHEN EXISTS (SELECT 1 FROM game_item_operations WHERE id = NEW.id OR (action = NEW.action AND principal = NEW.principal AND request_key = NEW.request_key))
BEGIN SELECT RAISE(ABORT, 'conflicting game_item_operations identity'); END;
CREATE TRIGGER game_item_operations_immutable BEFORE UPDATE ON game_item_operations
BEGIN SELECT RAISE(ABORT, 'immutable game_item_operations'); END;
CREATE TRIGGER game_item_operations_retain BEFORE DELETE ON game_item_operations
BEGIN SELECT RAISE(ABORT, 'immutable game_item_operations'); END;

CREATE TABLE game_item_instances (
  id TEXT PRIMARY KEY CHECK(length(id) > 0),
  realm_id TEXT NOT NULL REFERENCES game_realms(id),
  definition_id TEXT NOT NULL, definition_version INTEGER NOT NULL,
  finite INTEGER NOT NULL CHECK(finite IN (0,1)),
  -- Byte-for-byte source TEXT for historical JSON/proof. The adapter lives on the version.
  raw_snapshot TEXT, provenance TEXT NOT NULL, acquired_at INTEGER NOT NULL CHECK(acquired_at >= 0),
  version INTEGER NOT NULL CHECK(version >= 1),
  operation_id TEXT NOT NULL REFERENCES game_item_operations(id),
  location TEXT NOT NULL CHECK(location IN ('bag','equipped','socket','world','bank')),
  hero_id TEXT REFERENCES game_characters(id), slot TEXT,
  host_id TEXT REFERENCES game_item_instances(id), socket_index INTEGER,
  place TEXT CHECK(place IS NULL OR length(trim(place)) > 0),
  custody_start INTEGER CHECK(custody_start IS NULL OR custody_start >= 0),
  FOREIGN KEY(definition_id, definition_version) REFERENCES game_item_versions(definition_id, version),
  CHECK((hero_id IS NOT NULL) = (location IN ('bag','equipped','bank'))),
  CHECK((slot IS NOT NULL) = (location = 'equipped')),
  CHECK(slot IS NULL OR slot IN ('weapon','armor','relic','offhand','head','hands','legs','feet','ring1','ring2')),
  CHECK((host_id IS NOT NULL) = (location = 'socket') AND host_id IS NOT id),
  CHECK((socket_index IS NOT NULL) = (location = 'socket') AND (socket_index IS NULL OR socket_index >= 0)),
  CHECK((place IS NOT NULL) = (location IN ('world','bank'))),
  CHECK((custody_start IS NOT NULL) = (finite = 1 AND location <> 'world'))
) STRICT, WITHOUT ROWID;
CREATE UNIQUE INDEX game_item_finite ON game_item_instances(realm_id, definition_id) WHERE finite = 1;
CREATE UNIQUE INDEX game_item_equipped ON game_item_instances(hero_id, slot) WHERE location = 'equipped';
CREATE UNIQUE INDEX game_item_socket ON game_item_instances(host_id, socket_index) WHERE location = 'socket';
CREATE INDEX game_item_owner ON game_item_instances(hero_id) WHERE hero_id IS NOT NULL;

-- REPLACE may delete competitors without invoking DELETE triggers. Probe *every*
-- conflicting key before SQLite applies the caller's conflict algorithm.
CREATE TRIGGER game_item_instances_insert_guard BEFORE INSERT ON game_item_instances
WHEN EXISTS (SELECT 1 FROM game_item_instances WHERE id = NEW.id
      OR (NEW.finite = 1 AND finite = 1 AND realm_id = NEW.realm_id AND definition_id = NEW.definition_id)
      OR (NEW.location = 'equipped' AND location = 'equipped' AND hero_id = NEW.hero_id AND slot = NEW.slot)
      OR (NEW.location = 'socket' AND location = 'socket' AND host_id = NEW.host_id AND socket_index = NEW.socket_index))
BEGIN SELECT RAISE(ABORT, 'conflicting game_item_instances identity'); END;
CREATE TRIGGER game_item_collision_update BEFORE UPDATE ON game_item_instances
WHEN EXISTS (SELECT 1 FROM game_item_instances WHERE id <> OLD.id AND (id = NEW.id
      OR (NEW.finite = 1 AND finite = 1 AND realm_id = NEW.realm_id AND definition_id = NEW.definition_id)
      OR (NEW.location = 'equipped' AND location = 'equipped' AND hero_id = NEW.hero_id AND slot = NEW.slot)
      OR (NEW.location = 'socket' AND location = 'socket' AND host_id = NEW.host_id AND socket_index = NEW.socket_index)))
BEGIN SELECT RAISE(ABORT, 'conflicting item placement or identity'); END;
CREATE TRIGGER game_item_instance_retain BEFORE DELETE ON game_item_instances
BEGIN SELECT RAISE(ABORT, 'cannot delete an item'); END;

CREATE TABLE game_item_history (
  instance_id TEXT NOT NULL REFERENCES game_item_instances(id),
  version INTEGER NOT NULL,
  operation_id TEXT NOT NULL REFERENCES game_item_operations(id),
  old_location TEXT, new_location TEXT NOT NULL,
  old_owner TEXT REFERENCES game_characters(id), new_owner TEXT REFERENCES game_characters(id),
  PRIMARY KEY(instance_id, version),
  UNIQUE(instance_id, operation_id)
) STRICT, WITHOUT ROWID;
-- One allocation per receipt. For movements, equip may displace one item into the
-- bag and move one into the slot. Each other supported command has one destination.
CREATE UNIQUE INDEX game_item_event_step ON game_item_history(
  operation_id, CASE WHEN version = 1 THEN 'allocation' ELSE json_extract(new_location,'$.location') END
);
CREATE TRIGGER game_item_history_current BEFORE INSERT ON game_item_history
WHEN NOT EXISTS (SELECT 1 FROM game_item_instances WHERE id = NEW.instance_id
  AND version = NEW.version AND operation_id = NEW.operation_id)
BEGIN SELECT RAISE(ABORT, 'invalid history identity or version'); END;
CREATE TRIGGER game_item_history_insert_guard BEFORE INSERT ON game_item_history
WHEN EXISTS (SELECT 1 FROM game_item_history WHERE
  (instance_id = NEW.instance_id AND (version = NEW.version OR operation_id = NEW.operation_id)) OR
  (operation_id = NEW.operation_id AND (CASE WHEN version = 1 THEN 'allocation' ELSE json_extract(new_location,'$.location') END) =
    (CASE WHEN NEW.version = 1 THEN 'allocation' ELSE json_extract(NEW.new_location,'$.location') END)))
BEGIN SELECT RAISE(ABORT, 'conflicting game_item_history identity'); END;
CREATE TRIGGER game_item_history_immutable BEFORE UPDATE ON game_item_history
BEGIN SELECT RAISE(ABORT, 'immutable game_item_history'); END;
CREATE TRIGGER game_item_history_retain BEFORE DELETE ON game_item_history
BEGIN SELECT RAISE(ABORT, 'immutable game_item_history'); END;

CREATE VIEW game_item_current AS
SELECT i.*, i.hero_id AS owner_id FROM game_item_instances i WHERE i.location <> 'socket'
UNION ALL
SELECT child.*, host.hero_id AS owner_id FROM game_item_instances host
JOIN game_item_instances child ON child.host_id = host.id AND child.location = 'socket';

CREATE VIEW game_item_valid_placements AS
SELECT i.id FROM game_item_current i
JOIN game_item_versions v ON v.definition_id = i.definition_id AND v.version = i.definition_version
JOIN game_item_definitions d ON d.id = v.definition_id
JOIN game_item_operations op ON op.id = i.operation_id AND op.realm_id = i.realm_id
LEFT JOIN game_characters h ON h.id = i.owner_id
LEFT JOIN game_character_locations l ON l.character_id = h.id
LEFT JOIN game_item_instances host ON host.id = i.host_id
LEFT JOIN game_item_versions hv ON hv.definition_id = host.definition_id AND hv.version = host.definition_version
WHERE i.finite = (d.rarity = 'Unique')
  AND (i.location = 'world' OR (l.realm_id = i.realm_id AND op.hero_id = h.id AND
    h.hero_class IN ('ranger','knight','mage','bard','cleric','wizard','sorcerer','monk') AND
    (json_type(v.adapter,'$.classIds') IS NULL OR h.hero_class IN
      (SELECT value FROM json_each(v.adapter,'$.classIds')))))
  AND (i.location <> 'equipped' OR (d.kind = 'equipment' AND (
    i.slot = json_extract(v.adapter,'$.slot') OR
    (json_extract(v.adapter,'$.slot') = 'ring' AND i.slot IN ('ring1','ring2')))))
  AND (i.location <> 'socket' OR (d.kind = 'gem' AND json_extract(hv.adapter,'$.kind') = 'equipment'
    AND host.realm_id = i.realm_id AND host.location IN ('bag','equipped')
    AND json_type(hv.adapter,'$.socketCount') = 'integer' AND i.socket_index < json_extract(hv.adapter,'$.socketCount')));

CREATE TRIGGER game_item_allocation_guard BEFORE INSERT ON game_item_instances
WHEN NEW.version <> 1 OR NOT EXISTS (
  SELECT 1 FROM game_item_operations op WHERE op.id = NEW.operation_id AND (
    (NEW.finite = 1 AND op.action = 'initialize' AND NEW.location = 'world') OR
    (NEW.finite = 0 AND op.action = 'grant' AND NEW.location = 'bag') OR
    (NEW.finite = 0 AND op.action = 'import' AND NEW.location IN ('bag','equipped'))))
BEGIN SELECT RAISE(ABORT, 'invalid allocation'); END;

CREATE TRIGGER game_item_move_guard BEFORE UPDATE ON game_item_instances
BEGIN
  SELECT RAISE(ABORT, 'immutable item or invalid version') WHERE NEW.id <> OLD.id
    OR NEW.realm_id <> OLD.realm_id OR NEW.definition_id <> OLD.definition_id
    OR NEW.definition_version <> OLD.definition_version OR NEW.finite <> OLD.finite
    OR NEW.raw_snapshot IS NOT OLD.raw_snapshot OR NEW.provenance <> OLD.provenance
    OR NEW.acquired_at <> OLD.acquired_at OR NEW.version <> OLD.version + 1
    OR NEW.operation_id = OLD.operation_id;
  -- A replacement can displace first. Its wear step closes the receipt, including
  -- an equip into an empty slot that had no initial item to displace.
  SELECT RAISE(ABORT, 'equip receipt already completed') WHERE EXISTS (
    SELECT 1 FROM game_item_history h JOIN game_item_operations op ON op.id = h.operation_id
    WHERE h.operation_id = NEW.operation_id AND op.action = 'equip'
      AND json_extract(h.new_location, '$.location') = 'equipped');
  SELECT RAISE(ABORT, 'invalid item transition') WHERE NOT EXISTS (
    SELECT 1 FROM game_item_operations op WHERE op.id = NEW.operation_id AND (
      (op.action = 'claim' AND OLD.location = 'world' AND NEW.location = 'bag' AND OLD.finite = 1
        AND NEW.custody_start = op.at) OR
      (op.hero_id = coalesce(OLD.hero_id, (SELECT hero_id FROM game_item_instances WHERE id = OLD.host_id)) AND (
        (op.action = 'equip' AND OLD.location = 'bag' AND NEW.location = 'equipped') OR
        (op.action IN ('equip','unequip') AND OLD.location = 'equipped' AND NEW.location = 'bag') OR
        (op.action = 'socket' AND OLD.location = 'bag' AND NEW.location = 'socket') OR
        (op.action = 'extract' AND OLD.location = 'socket' AND NEW.location = 'bag') OR
        (op.action = 'bank-deposit' AND OLD.location = 'bag' AND NEW.location = 'bank') OR
        (op.action = 'bank-withdraw' AND OLD.location = 'bank' AND NEW.location = 'bag')
      ) AND NEW.custody_start IS OLD.custody_start)));
  SELECT RAISE(ABORT, 'occupied host cannot change custody') WHERE
    EXISTS (SELECT 1 FROM game_item_instances child WHERE child.host_id = OLD.id)
    AND (NEW.hero_id IS NOT OLD.hero_id OR NEW.location NOT IN ('bag','equipped'));
END;
CREATE TRIGGER game_item_allocated AFTER INSERT ON game_item_instances
BEGIN
  SELECT RAISE(ABORT, 'invalid realm, class, custody, host or position')
    WHERE NOT EXISTS (SELECT 1 FROM game_item_valid_placements WHERE id = NEW.id);
  INSERT INTO game_item_history(instance_id, version, operation_id, old_location, new_location, old_owner, new_owner)
    VALUES (NEW.id, NEW.version, NEW.operation_id, NULL,
      json_object('location', NEW.location, 'heroId', NEW.hero_id,
      'slot', NEW.slot, 'hostId', NEW.host_id, 'socketIndex', NEW.socket_index,
      'place', NEW.place, 'custodyStart', NEW.custody_start), NULL, coalesce(NEW.hero_id, (SELECT hero_id FROM game_item_instances WHERE id = NEW.host_id)));
END;
CREATE TRIGGER game_item_moved AFTER UPDATE ON game_item_instances
BEGIN
  SELECT RAISE(ABORT, 'invalid realm, class, custody, host or position')
    WHERE NOT EXISTS (SELECT 1 FROM game_item_valid_placements WHERE id = NEW.id);
  INSERT INTO game_item_history(instance_id, version, operation_id, old_location, new_location, old_owner, new_owner)
    VALUES (NEW.id, NEW.version, NEW.operation_id, json_object('location', OLD.location, 'heroId', OLD.hero_id,
      'slot', OLD.slot, 'hostId', OLD.host_id, 'socketIndex', OLD.socket_index,
      'place', OLD.place, 'custodyStart', OLD.custody_start),
      json_object('location', NEW.location, 'heroId', NEW.hero_id,
      'slot', NEW.slot, 'hostId', NEW.host_id, 'socketIndex', NEW.socket_index,
      'place', NEW.place, 'custodyStart', NEW.custody_start), coalesce(OLD.hero_id, (SELECT hero_id FROM game_item_instances WHERE id = OLD.host_id)), coalesce(NEW.hero_id, (SELECT hero_id FROM game_item_instances WHERE id = NEW.host_id)));
END;

-- REPLACE of the same parent ID can bypass an UPDATE trigger. Check both write
-- paths and let the ordinary character/realm FKs protect removal of referenced IDs.
CREATE TRIGGER game_item_parent_insert AFTER INSERT ON game_characters
WHEN EXISTS (
  SELECT 1 FROM game_item_current owned WHERE owned.owner_id = NEW.id AND NOT EXISTS
    (SELECT 1 FROM game_item_valid_placements valid WHERE valid.id = owned.id)
)
BEGIN SELECT RAISE(ABORT, 'incompatible current item custody'); END;
CREATE TRIGGER game_item_parent_update AFTER UPDATE OF hero_class ON game_characters
WHEN OLD.hero_class IS NOT NEW.hero_class AND EXISTS (
  SELECT 1 FROM game_item_current owned WHERE owned.owner_id = NEW.id AND NOT EXISTS
    (SELECT 1 FROM game_item_valid_placements valid WHERE valid.id = owned.id)
)
BEGIN SELECT RAISE(ABORT, 'incompatible current item custody'); END;

CREATE TRIGGER game_item_realm_guard BEFORE UPDATE OF realm_id,character_id ON game_character_locations
WHEN (NEW.realm_id <> OLD.realm_id OR NEW.character_id <> OLD.character_id)
 AND EXISTS (SELECT 1 FROM game_item_instances WHERE hero_id=OLD.character_id)
BEGIN SELECT RAISE(ABORT, 'incompatible current item realm'); END;
CREATE TRIGGER game_item_realm_insert_guard BEFORE INSERT ON game_character_locations
WHEN EXISTS (SELECT 1 FROM game_item_instances WHERE hero_id=NEW.character_id AND realm_id<>NEW.realm_id)
BEGIN SELECT RAISE(ABORT, 'incompatible current item realm'); END;
CREATE TRIGGER game_item_realm_delete_guard BEFORE DELETE ON game_character_locations
WHEN EXISTS (SELECT 1 FROM game_item_instances WHERE hero_id=OLD.character_id)
BEGIN SELECT RAISE(ABORT, 'incompatible current item realm'); END;
