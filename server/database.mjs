import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { createHash, randomUUID } from 'node:crypto';
import { REGIONS, DEFAULT_REGION_ID } from '../shared/world-catalog.mjs';

import { stageLegacyRoadPoses, watchLegacyRoadPoses, restoreLegacyRoadPoses } from './legacy-road-poses.mjs';
import { migrateWorldScenes } from './world-scenes.mjs';

import { migrateInstanceSeats } from './world-instances.mjs';

import { migrateDistrictGear } from './migrate-district-gear.mjs';

export const SCHEMA_VERSION = 29;
export const digest = value => createHash('sha256').update(value).digest('hex');
// Compile each static query once per connection. Results and authority are
// read afresh with the caller's current bindings on every execution.
export function reusableStatement(sql) {
  const statements = new WeakMap();
  return db => {
    if (!statements.has(db)) statements.set(db,db.prepare(sql));
    return statements.get(db);
  };
}
export function transaction(db, action) {
  return runTransaction(db, action, 'BEGIN IMMEDIATE');
}

// In WAL mode a deferred reader sees one committed version while other connections can write.
export function readSnapshot(db, action) {
  return db.isTransaction ? action() : runTransaction(db, action, 'BEGIN');
}

function runTransaction(db, action, begin) {
  db.exec(begin);
  try { const result = action(); db.exec('COMMIT'); return result; }
  catch (error) { db.exec('ROLLBACK'); throw error; }
}
export function openDatabase(path, { readOnly = false } = {}) {
  const db = new DatabaseSync(path, { readOnly, timeout: 5000 });
  db.exec('PRAGMA foreign_keys=ON');
  if (!readOnly) db.exec('PRAGMA journal_mode=WAL');
  return db;
}
function upgradeLegacyQueue(db) {
  const items = db.prepare('SELECT * FROM email_outbox ORDER BY created_at,id').all();
  const seen = new Set();
  for (const item of items) {
    if (['sent','failed','cancelled','uncertain'].includes(item.status)) {
      db.prepare("UPDATE email_outbox SET payload_json='{}' WHERE id=?").run(item.id);
      continue;
    }
    try {
      const payload = JSON.parse(item.payload_json);
      const token = payload[{ verify_email: 'verification', reset_password: 'reset', newsletter_confirm: 'confirmation' }[item.template]];
      if (typeof token !== 'string' || !/^[a-f0-9]{64}$/.test(token)) throw Error('invalid_payload');
      const tokenHash = digest(token);
      const key = item.template + ':' + tokenHash;
      const current = item.template === 'newsletter_confirm'
        ? db.prepare('SELECT email FROM newsletter_subscribers WHERE email=? AND confirmation_token_hash=? AND confirmed_at IS NULL AND unsubscribed_at IS NULL').get(item.recipient, tokenHash)
        : db.prepare('SELECT u.id FROM account_tokens t JOIN account_users u ON u.id=t.user_id WHERE t.token_hash=? AND t.purpose=? AND t.used_at IS NULL AND t.expires_at>? AND u.email=? AND u.disabled_at IS NULL').get(tokenHash, item.template, new Date().toISOString(), item.recipient);
      if (!current || seen.has(key)) throw Error('obsolete_or_duplicate');
      seen.add(key);
      db.prepare('UPDATE email_outbox SET token_hash=?,dedupe_key=? WHERE id=?').run(tokenHash, key, item.id);
    } catch {
      db.prepare("UPDATE email_outbox SET status='cancelled',payload_json='{}',last_error='legacy_obsolete_or_duplicate' WHERE id=?").run(item.id);
    }
  }
}
export function migrateDatabase(db) {
  return applyMigrations(db, step => transaction(db, step));
}

// The stopped-service release must recover to the original schema on every
// pre-commit failure, including a preservation or foreign-key check failure.
export function migrateDatabaseAtomically(db, verify) {
  return transaction(db, () => {
    const version = applyMigrations(db, step => step());
    verify();
    return version;
  });
}

function applyMigrations(db, step) {
  db.exec('CREATE TABLE IF NOT EXISTS schema_migrations(version INTEGER PRIMARY KEY, applied_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)');
  const current = db.prepare('SELECT COALESCE(MAX(version),0) AS version FROM schema_migrations').get().version;
  if (current > SCHEMA_VERSION) throw Error('Database is newer than this release');
  if (current < 1) step(() => {
    db.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));
    db.exec(readFileSync(new URL('./accounts-schema.sql', import.meta.url), 'utf8'));
    db.prepare('INSERT INTO schema_migrations(version) VALUES(1)').run();
  });
  if (current < 2) step(() => {
    db.exec(readFileSync(new URL('./migrations/002-account-mail.sql', import.meta.url), 'utf8'));
    upgradeLegacyQueue(db);
    db.prepare('INSERT INTO schema_migrations(version) VALUES(2)').run();
  });
  if (current < 3) step(() => {
    db.exec(readFileSync(new URL('./migrations/003-game-stash.sql', import.meta.url), 'utf8'));
    db.prepare('INSERT INTO schema_migrations(version) VALUES(3)').run();
  });
  if (current < 4) step(() => {
    db.exec(readFileSync(new URL('./migrations/004-class-chronicle.sql', import.meta.url), 'utf8'));
    db.prepare('INSERT INTO schema_migrations(version) VALUES(4)').run();
  });
  if (current < 5) step(() => {
    db.exec(readFileSync(new URL('./migrations/005-party-visitors.sql', import.meta.url), 'utf8'));
    db.prepare('INSERT INTO schema_migrations(version) VALUES(5)').run();
  });
  if (current < 6) step(() => {
    db.exec(readFileSync(new URL('./migrations/006-admin-testing.sql', import.meta.url), 'utf8'));
    db.prepare('INSERT INTO schema_migrations(version) VALUES(6)').run();
  });
  if (current < 7) step(() => {
    db.exec(readFileSync(new URL('./migrations/007-world-regions.sql', import.meta.url), 'utf8'));
    for (const party of db.prepare('SELECT id,enemies_json FROM game_parties').all()) {
      for (const region of Object.values(REGIONS).filter(region => region.id !== DEFAULT_REGION_ID)) {
        const enemies = region.enemies.map(enemy => ({ ...enemy, regionId: region.id, hp: 42, respawnAt: 0, spawnId: randomUUID() }));
        db.prepare('INSERT INTO game_region_worlds(party_id,region_id,enemies_json) VALUES(?,?,?)').run(party.id, region.id, JSON.stringify(enemies));
      }
    }
    db.prepare('INSERT INTO schema_migrations(version) VALUES(7)').run();
  });
  if (current < 8) step(() => {
    stageLegacyRoadPoses(db);
    db.exec(readFileSync(new URL('./migrations/008-authored-progression.sql', import.meta.url), 'utf8'));
    watchLegacyRoadPoses(db);
    db.prepare('INSERT INTO schema_migrations(version) VALUES(8)').run();
  });
  if (current < 9) step(() => {
    db.exec(readFileSync(new URL('./migrations/009-commerce.sql', import.meta.url), 'utf8'));
    db.prepare('INSERT INTO schema_migrations(version) VALUES(9)').run();
  });
  if (current < 10) step(() => {
    db.exec(readFileSync(new URL('./migrations/010-adventure-progress.sql', import.meta.url), 'utf8'));
    db.prepare('INSERT INTO schema_migrations(version) VALUES(10)').run();
  });
  if (current < 11) step(() => {
    stageLegacyRoadPoses(db);
    db.exec(readFileSync(new URL('./migrations/011-character-slots.sql', import.meta.url), 'utf8'));
    watchLegacyRoadPoses(db);
    const violation = db.prepare('PRAGMA foreign_key_check').get();
    if (violation) throw Error('Character migration foreign key violation in ' + violation.table);
    db.prepare('INSERT INTO schema_migrations(version) VALUES(11)').run();
  });
  if (current < 12) step(() => {
    db.exec(readFileSync(new URL('./migrations/012-character-control.sql', import.meta.url), 'utf8'));
    db.prepare('INSERT INTO schema_migrations(version) VALUES(12)').run();
  });
  if (current < 13) step(() => {
    db.exec(readFileSync(new URL('./migrations/013-personal-cohorts.sql', import.meta.url), 'utf8'));
    db.prepare('INSERT INTO schema_migrations(version) VALUES(13)').run();
  });
  if (current < 14) step(() => {
    // Older partial upgrades can still carry the visitor sidecar.
    stageLegacyRoadPoses(db);
    db.exec(readFileSync(new URL('./migrations/014-world-scenes.sql', import.meta.url), 'utf8'));
    migrateWorldScenes(db);
    restoreLegacyRoadPoses(db);
    db.prepare('INSERT INTO schema_migrations(version) VALUES(14)').run();
  });
  if (current < 15) step(() => {
    db.exec(readFileSync(new URL('./migrations/015-shared-world-authority.sql', import.meta.url), 'utf8'));
    db.prepare('INSERT INTO schema_migrations(version) VALUES(15)').run();
  });
  if (current < 16) step(() => {
    // Older migrations can create new road populations during this same upgrade.
    // Only populations already present at its start have historical kill keys.
    db.exec('CREATE TEMP TABLE encounter_migration_origin(version INTEGER NOT NULL)');
    db.prepare('INSERT INTO encounter_migration_origin VALUES(?)').run(current);
    db.exec(readFileSync(new URL('./migrations/016-encounter-contributions.sql', import.meta.url), 'utf8'));
    db.prepare('INSERT INTO schema_migrations(version) VALUES(16)').run();
  });
  if (current < 17) step(() => {
    db.exec(readFileSync(new URL('./migrations/017-world-instances.sql', import.meta.url), 'utf8'));
    migrateInstanceSeats(db,Date.now());
    db.prepare('INSERT INTO schema_migrations(version) VALUES(17)').run();
  });
  if (current < 18) step(() => {
    db.exec(readFileSync(new URL('./migrations/018-camps-and-inns.sql', import.meta.url), 'utf8'));
    db.prepare('INSERT INTO schema_migrations(version) VALUES(18)').run();
  });
  if (current < 19) step(() => {
    db.exec(readFileSync(new URL('./migrations/019-starter-onboarding.sql', import.meta.url), 'utf8'));
    db.prepare('INSERT INTO schema_migrations(version) VALUES(19)').run();
  });
  if (current < 20) step(() => {
    db.exec(readFileSync(new URL('./migrations/020-friend-invitations.sql', import.meta.url), 'utf8'));
    db.prepare('INSERT INTO schema_migrations(version) VALUES(20)').run();
  });
  if (current < 21) step(() => {
    db.exec(readFileSync(new URL('./item-instance-schema.sql', import.meta.url), 'utf8'));
    db.exec(readFileSync(new URL('./migrations/021-district-equipment.sql', import.meta.url), 'utf8'));
    migrateDistrictGear(db);
    db.prepare('INSERT INTO schema_migrations(version) VALUES(21)').run();
  });
  if (current < 22) step(() => {
    db.exec(readFileSync(new URL('./migrations/022-town-trade.sql', import.meta.url), 'utf8'));
    db.prepare('INSERT INTO schema_migrations(version) VALUES(22)').run();
  });
  if (current < 23) step(() => {
    db.exec(readFileSync(new URL('./migrations/023-town-chapters.sql', import.meta.url), 'utf8'));
    db.prepare('INSERT INTO schema_migrations(version) VALUES(23)').run();
  });
  if (current < 24) step(() => {
    db.exec(readFileSync(new URL('./migrations/024-quarry-expedition.sql', import.meta.url), 'utf8'));
    db.prepare('INSERT INTO schema_migrations(version) VALUES(24)').run();
  });
  if (current < 25) step(() => {
    db.exec(readFileSync(new URL('./migrations/025-quarry-position.sql', import.meta.url), 'utf8'));
    db.prepare('INSERT INTO schema_migrations(version) VALUES(25)').run();
  });
  if (current < 26) step(() => {
    db.exec(readFileSync(new URL('./migrations/026-quarry-shore-returns.sql', import.meta.url), 'utf8'));
    db.prepare('INSERT INTO schema_migrations(version) VALUES(26)').run();
  });
  if (current < 27) step(() => {
    db.exec(readFileSync(new URL('./migrations/027-player-guilds.sql', import.meta.url), 'utf8'));
    db.prepare('INSERT INTO schema_migrations(version) VALUES(27)').run();
  });
  if (current < 28) step(() => {
    db.exec(readFileSync(new URL('./migrations/028-settlement-stewardship.sql', import.meta.url), 'utf8'));
    db.prepare('INSERT INTO schema_migrations(version) VALUES(28)').run();
  });
  if (current < 29) step(() => {
    db.exec(readFileSync(new URL('./migrations/029-frontier-settlement-charters.sql', import.meta.url), 'utf8'));
    db.prepare('INSERT INTO schema_migrations(version) VALUES(29)').run();
  });
  return SCHEMA_VERSION;
}
export function requireSchema(db) {
  let version;
  try { version = db.prepare('SELECT MAX(version) AS version FROM schema_migrations').get().version; }
  catch { /* Legacy databases need an explicit, backed-up migration. */ }
  if (version !== SCHEMA_VERSION) throw Error('Run npm run db:migrate against a backed-up database before starting this release');
}
