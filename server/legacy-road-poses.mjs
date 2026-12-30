// Schema 8 and 11 rebuild the hero table. Keep the old checkpoint identity across
// their separate committed transactions, without carrying its movement stream.
const roles = [
  { role: 'hero', actors: 'game_characters', source: 'game_bellhouse_hero_poses',
    location: 'game_character_locations', key: 'character_id' },
  { role: 'guardian', actors: 'game_admin_characters', source: 'game_bellhouse_guardian_poses',
    location: 'game_visitor_locations', key: 'visitor_id' },
];

const hasTable = (db, name) => db.prepare("SELECT 1 FROM sqlite_schema WHERE type='table' AND name=?").get(name);

export function stageLegacyRoadPoses(db) {
  for (const { role, actors, source } of roles) {
    if (!hasTable(db, source)) continue;
    db.exec(`CREATE TABLE IF NOT EXISTS migration_public_road_poses (
      role TEXT NOT NULL, actor_id TEXT NOT NULL, user_id TEXT NOT NULL, party_id TEXT, region_id TEXT NOT NULL,
      tile_x INTEGER NOT NULL, tile_y INTEGER NOT NULL, last_move_at INTEGER NOT NULL,
      x REAL NOT NULL, y REAL NOT NULL, PRIMARY KEY(role,actor_id)
    ) STRICT`);
    db.prepare(`INSERT INTO migration_public_road_poses
      SELECT ?,c.id,c.user_id,c.party_id,c.region_id,c.x,c.y,c.last_move_at,p.x,p.y
      FROM ${source} p JOIN ${actors} c ON c.id=p.actor_id`).run(role);
    db.exec(`DROP TRIGGER IF EXISTS ${source}_relocate;
      DROP TRIGGER IF EXISTS ${source}_seat;
      DROP TABLE ${source}`);
  }
}

// A supported intermediate binary might move an actor before the upgrade resumes.
// The public save invalidated the pose even on a relocation to the same integer cell.
export function watchLegacyRoadPoses(db) {
  if (!hasTable(db, 'migration_public_road_poses')) return;
  for (const { role, actors } of roles) {
    db.exec(`CREATE TRIGGER IF NOT EXISTS migration_${role}_move AFTER UPDATE OF x,y,region_id,last_move_at ON ${actors}
      BEGIN DELETE FROM migration_public_road_poses WHERE role='${role}' AND actor_id=OLD.id; END;
      CREATE TRIGGER IF NOT EXISTS migration_${role}_delete AFTER DELETE ON ${actors}
      BEGIN DELETE FROM migration_public_road_poses WHERE role='${role}' AND actor_id=OLD.id; END`);
  }
}

export function restoreLegacyRoadPoses(db) {
  if (!hasTable(db, 'migration_public_road_poses')) return;
  for (const { role, actors, location, key } of roles) {
    const snapshots = db.prepare('SELECT * FROM migration_public_road_poses WHERE role=?').all(role);
    const read = db.prepare(`SELECT l.*,s.id AS original_road FROM ${actors} c
      JOIN ${location} l ON l.${key}=c.id
      JOIN game_scenes s ON s.kind='legacy' AND s.realm_id=l.realm_id AND s.party_id=c.party_id AND s.region_id=c.region_id
      WHERE c.id=? AND c.user_id=? AND c.party_id=? AND c.region_id=? AND c.x=? AND c.y=? AND c.last_move_at=?`);
    const save = db.prepare(`UPDATE ${location} SET pose_x=?,pose_y=? WHERE ${key}=?`);
    for (const p of snapshots) {
      const l = read.get(p.actor_id,p.user_id,p.party_id,p.region_id,p.tile_x,p.tile_y,p.last_move_at);
      if (!l) {
        db.prepare('INSERT INTO game_world_discrepancies VALUES(?,?,?)')
          .run('game_bellhouse_' + role + '_poses', JSON.stringify([p.actor_id]), 'original road checkpoint changed');
        continue;
      }
      // Preserve a dormant visitor's coordinates without creating scene access or a seat.
      if ((l.scene_id === l.original_road && l.road_id === l.original_road) ||
          (role === 'guardian' && !l.scene_id && !l.road_id)) save.run(p.x,p.y,p.actor_id);
      if (role === 'hero') {
        db.prepare(`UPDATE game_legacy_bookmarks SET x=?,y=? WHERE character_id=? AND party_id=? AND scene_id=?`)
          .run(p.x,p.y,p.actor_id,p.party_id,l.original_road);
        // A private scene retains its own position and its separate return to this road.
        if (l.return_scene_id === l.original_road && l.return_x === p.tile_x && l.return_y === p.tile_y) {
          db.prepare('UPDATE game_character_locations SET return_x=?,return_y=? WHERE character_id=?').run(p.x,p.y,p.actor_id);
        }
      }
    }
  }
  for (const { role } of roles) {
    db.exec(`DROP TRIGGER IF EXISTS migration_${role}_move; DROP TRIGGER IF EXISTS migration_${role}_delete`);
  }
  db.exec('DROP TABLE migration_public_road_poses');
}
