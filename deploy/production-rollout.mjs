// Roll out to the specific Linux production layout verified in production-check.
// Run as root, preferably in a transient systemd service to survive SSH loss.
import { createHash, randomUUID } from 'node:crypto';
import { backup } from 'node:sqlite';
import { fingerprints } from './production-check.mjs';
import { verifyEdgeIndex } from './edge-index.mjs';
import { constants, fstatSync, existsSync, readFileSync, writeFileSync, realpathSync, readlinkSync, readdirSync, lstatSync, statSync, statfsSync, mkdirSync, chmodSync, chownSync, cpSync, renameSync, symlinkSync, unlinkSync, openSync, readSync, closeSync } from 'node:fs';
import { dirname, join, resolve, basename, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { openDatabase, migrateDatabaseAtomically, SCHEMA_VERSION } from '../server/database.mjs';

const root = '/srv/eldritch-production';
const canonicalRoot = '/mnt/eldritch-site/production-seed';
const ssdUuid = 'e1595ea4-9186-48f2-a5ae-061e387f6f94';
const app = root + '/app', frontend = root + '/frontend';
const database = root + '/data/staging.db';
const runtimeFile = '/etc/eldritch-fable/accounts-runtime.env';
const webFile = '/etc/caddy/eldritch-accounts-production.json';
const apiUnit = 'eldritch-production-api.service';
const webUnit = 'eldritch-production-web.service';
const mailUnit = 'eldritch-production-mail.service';
const mailTimer = 'eldritch-production-mail.timer';
const recoveryTimer = 'eldritch-production-healthcheck.timer';
const backupTimer = 'eldritch-production-backup.timer';
const origin = 'https://eldritchfable.com';
const source = resolve(dirname(realpathSync(fileURLToPath(import.meta.url))), '..');
const tables = ['account_users', 'account_sessions', 'account_tokens', 'newsletter_subscribers', 'newsletter_campaigns', 'newsletter_deliveries', 'storefront_collections', 'storefront_products', 'game_characters', 'game_admin_characters', 'game_wallets', 'game_ledger', 'game_requests', 'game_damage', 'game_world', 'game_parties', 'game_region_worlds', 'game_party_memberships', 'game_source_acquisitions', 'game_combat_effects', 'game_benefit_entitlements', 'game_authored_victories', 'game_authored_events', 'game_authored_members', 'game_authored_claims', 'game_authored_witnesses', 'game_owned_equipment', 'game_skills', 'game_materials', 'game_gathering_state', 'game_resource_nodes', 'game_route_discoveries', 'game_route_runs', 'game_route_stages', 'game_route_members', 'game_route_contributions', 'game_route_completions', 'game_adventure_progress', 'game_adventure_receipts', 'game_character_control', 'admin_account_settings', 'admin_audit', 'email_outbox'];
const delay = ms => new Promise(done => setTimeout(done, ms));
let phase = 'preflight';

function requireCondition(condition, code) {
  if (!condition) throw Object.assign(Error(code), { safeCode: code });
}
function command(executable, args, timeout = 30000) {
  const result = spawnSync(executable, args, { encoding: 'utf8', timeout, maxBuffer: 8 * 1024 * 1024 });
  // Command output can contain credentials, headers or tokens. Never echo it.
  requireCondition(result.status === 0, 'COMMAND_FAILED');
  return result.stdout.trim();
}
const property = (unit, name) => command('systemctl', ['show', unit, '-p', name, '--value']);
const active = unit => property(unit, 'ActiveState') === 'active';
function processInfo(unit) {
  const pid = property(unit, 'MainPID');
  requireCondition(/^[1-9][0-9]*$/.test(pid), 'EXPECTED_RUNNING_SERVICE');
  const base = '/proc/' + pid;
  return { base, binary: readlinkSync(base + '/exe'), args: readFileSync(base + '/cmdline', 'utf8').split('\0') };
}
function environment(info) {
  return Object.fromEntries(readFileSync(info.base + '/environ', 'utf8').split('\0').filter(Boolean).map(item => {
    const separator = item.indexOf('='); return [item.slice(0, separator), item.slice(separator + 1)];
  }));
}
function configArgument(args) {
  const index = args.indexOf('--config');
  return index < 0 ? args.find(arg => arg.startsWith('--config='))?.slice(9) : args[index + 1];
}

// Inspect a user-owned checkout as its owner. Optional locks are disabled so
// even stat-cache refreshes cannot replace .git/index from a privileged job.
export function checkoutGit(directory, run = command) {
  const repository = realpathSync(dirname(directory));
  const uid = statSync(repository).uid;
  const account = run('getent', ['passwd', String(uid)]).split(':');
  requireCondition(account.length >= 7 && /^(?:[A-Za-z_][A-Za-z0-9_.-]*\$?|[0-9]+)$/.test(account[0]) && Number(account[2]) === uid, 'CHECKOUT_OWNER_NOT_FOUND');
  const args = ['--no-optional-locks', '-c', 'safe.directory=' + repository, '-C', directory];
  return action => run('runuser', ['-u', account[0], '--', 'git', ...args, ...action]);
}

// Systemd is the authority for service accounts; screenshots are not. Resolve
// names/numeric IDs through NSS and check the running effective/filesystem IDs
// before using those credentials for Caddy validation or SQLite work.
export function serviceIdentity(unit, info, { getProperty = property, run = command, readStatus = () => readFileSync(info.base + '/status', 'utf8') } = {}) {
  const validName = value => /^(?:[A-Za-z_][A-Za-z0-9_.-]*\$?|[0-9]+)$/.test(value);
  const configuredUser = getProperty(unit, 'User') || 'root';
  requireCondition(validName(configuredUser), 'INVALID_SERVICE_ACCOUNT');
  const account = run('getent', ['passwd', configuredUser]).split(':');
  const user = account[0], uid = Number(account[2]), primaryGid = Number(account[3]);
  requireCondition(account.length >= 7 && validName(user) && /^\d+$/.test(account[2]) && /^\d+$/.test(account[3]), 'SERVICE_ACCOUNT_NOT_FOUND');
  const configuredGroup = getProperty(unit, 'Group') || String(primaryGid);
  requireCondition(validName(configuredGroup), 'INVALID_SERVICE_GROUP');
  const record = run('getent', ['group', configuredGroup]).split(':');
  const group = record[0], gid = Number(record[2]);
  requireCondition(record.length >= 4 && validName(group) && /^\d+$/.test(record[2]), 'SERVICE_GROUP_NOT_FOUND');
  const status = readStatus();
  const userIds = status.match(/^Uid:\s+(\d+)\s+(\d+)\s+(\d+)\s+(\d+)$/m);
  const groupIds = status.match(/^Gid:\s+(\d+)\s+(\d+)\s+(\d+)\s+(\d+)$/m);
  requireCondition(userIds && Number(userIds[2]) === uid && Number(userIds[4]) === uid, 'SERVICE_USER_CHANGED_SINCE_START');
  requireCondition(groupIds && Number(groupIds[2]) === gid && Number(groupIds[4]) === gid, 'SERVICE_GROUP_CHANGED_SINCE_START');
  return { user, uid, group, gid };
}

export function productionConfig(original, releaseId) {
  const config = structuredClone(original);
  const servers = Object.values(config.apps?.http?.servers || {});
  requireCondition(servers.length > 0, 'EXPECTED_HTTP_SERVER');
  let proxies = 0, roots = 0;
  const listeners = [];
  function walk(value) {
    if (!value || typeof value !== 'object') return;
    if (value.handler === 'vars' && value.root) {
      requireCondition(value.root === frontend, 'UNEXPECTED_FRONTEND_ROOT'); roots++;
    }
    if (value.handler === 'reverse_proxy') {
      requireCondition(value.upstreams?.length && value.upstreams.every(item => item.dial === '127.0.0.1:3102'), 'UNEXPECTED_API_UPSTREAM');
      value.headers ??= {}; value.headers.request ??= {}; value.headers.request.set ??= {};
      const request = value.headers.request;
      for (const operation of ['set', 'add']) for (const name of Object.keys(request[operation] || {})) {
        if (name.toLowerCase() === 'x-eldritch-client-ip') delete request[operation][name];
      }
      if (request.delete) request.delete = request.delete.filter(name => name.toLowerCase() !== 'x-eldritch-client-ip');
      request.set['X-Eldritch-Client-Ip'] = ['{http.request.header.CF-Connecting-IP}'];
      proxies++;
    }
    if (value.handler === 'headers') for (const name of Object.keys(value.response?.set || {})) {
      if (['x-eldritch-release', 'x-eldritch-frontend-release'].includes(name.toLowerCase())) value.response.set[name] = [releaseId];
      if (name.toLowerCase() === 'referrer-policy') value.response.set[name] = ['no-referrer'];
    }
    for (const child of Object.values(value)) walk(child);
  }
  for (const server of servers) {
    requireCondition(server.listen?.length && server.listen.every(value => /^127\.0\.0\.1:[0-9]+$/.test(value)), 'WEB_MUST_LISTEN_ONLY_ON_LOOPBACK');
    listeners.push(...server.listen);
    walk(server.routes);
    server.routes ??= [];
    const first = server.routes[0];
    const generated = first?.handle?.length === 1 && first.handle[0].handler === 'headers' &&
      first.handle[0].response?.set?.['X-Eldritch-Release'] && !first.match && !first.terminal;
    if (generated) first.handle[0].response.set['X-Eldritch-Frontend-Release'] = [releaseId];
    if (!generated) server.routes.unshift({ handle: [{ handler: 'headers', response: { set: {
      'Referrer-Policy': ['no-referrer'], 'X-Eldritch-Release': [releaseId], 'X-Eldritch-Frontend-Release': [releaseId]
    } } }] });
  }
  requireCondition(proxies > 0 && roots > 0, 'EXPECTED_PRODUCTION_ROUTES');
  return { config, listeners: [...new Set(listeners)] };
}

const quoteIdentifier = value => '"' + value.replaceAll('"', '""') + '"';
function preservedColumns(db, selected = tables) {
  const hasVersions = db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='schema_migrations'").get();
  const legacyQueue = !hasVersions || db.prepare('SELECT COALESCE(MAX(version),0) AS version FROM schema_migrations').get().version < 2;

  return Object.fromEntries(selected.flatMap(table => {
    if (!db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name=?").get(table)) return [];
    const columns = db.prepare('PRAGMA table_info(' + quoteIdentifier(table) + ')').all().map(column => column.name);
    // Schema 2 intentionally deduplicates and redacts legacy queue payloads.
    // Still preserve every row and all stable legacy fields; schema-2+ mail
    // records retain the stronger complete-column fingerprint.
    const kept = table === 'email_outbox' && legacyQueue
      ? columns.filter(name => !['payload_json', 'status', 'last_error'].includes(name)) : columns;
    return [[table, kept]];
  }));
}
export async function migrateWithBackup(filename, snapshot, identity) {
  requireCondition(existsSync(filename), 'LIVE_DATABASE_MISSING');
  requireCondition(!existsSync(snapshot), 'BACKUP_ALREADY_EXISTS');
  process.umask(0o077);
  if (identity) requireCondition(sameFile(statSync(filename, { bigint: true }), identity), 'LIVE_DATABASE_IDENTITY_CHANGED');
  const db = openDatabase(filename);
  try {
    if (identity) {
      const physical = realpathSync(filename);
      const open = readdirSync('/proc/self/fd').some(name => {
        const fd = '/proc/self/fd/' + name;
        try { return readlinkSync(fd) === physical && sameFile(statSync(fd, { bigint: true }), identity); }
        catch { return false; }
      });
      requireCondition(open, 'MIGRATION_HAS_DIFFERENT_DATABASE_OPEN');
    }
    requireCondition(db.prepare('PRAGMA integrity_check').get().integrity_check === 'ok', 'DATABASE_INTEGRITY_FAILED');
    // Freeze the original projection: additive columns must not look like data loss.
    const columns = preservedColumns(db);
    const before = fingerprints(db, columns);
    await backup(db, snapshot); chmodSync(snapshot, 0o600);
    const version = migrateDatabaseAtomically(db, () => {
      requireCondition(JSON.stringify(before) === JSON.stringify(fingerprints(db, columns)), 'PRESERVED_DATA_CHANGED');
      requireCondition(db.prepare('PRAGMA foreign_key_check').all().length === 0, 'FOREIGN_KEY_CHECK_FAILED');
    });
    return { schemaVersion: version, accounts: db.prepare('SELECT COUNT(*) AS n FROM account_users').get().n, sessions: db.prepare('SELECT COUNT(*) AS n FROM account_sessions').get().n, preserved: true };
  } finally { db.close(); }
}

export function databaseReport(output, snapshot, ownerUid) {
  let result;
  try { result = JSON.parse(output); } catch { requireCondition(false, 'INVALID_DATABASE_STEP_REPORT'); }
  requireCondition(result && result.schemaVersion === SCHEMA_VERSION && result.preserved === true &&
    Number.isSafeInteger(result.accounts) && result.accounts >= 0 &&
    Number.isSafeInteger(result.sessions) && result.sessions >= 0, 'INVALID_DATABASE_STEP_REPORT');
  requireCondition(existsSync(snapshot), 'DATABASE_BACKUP_MISSING');
  const stat = lstatSync(snapshot);
  requireCondition(stat.isFile() && (stat.mode & 0o777) === 0o600 && stat.uid === ownerUid, 'DATABASE_BACKUP_PERMISSIONS_INVALID');
  const file = openSync(snapshot, 'r'), header = Buffer.alloc(16);
  try { readSync(file, header, 0, header.length, 0); } finally { closeSync(file); }
  requireCondition(header.equals(Buffer.from('SQLite format 3\0')), 'DATABASE_BACKUP_INVALID');
  return { schemaVersion: result.schemaVersion, accounts: result.accounts, sessions: result.sessions, preserved: true };
}

// The prior game client cannot render newly persisted classes. Preserve account,
// shop, private stash and exchange behavior, while pausing incompatible realm
// routes. Never downgrade or restore the live database during automatic recovery.
const rollbackGameModule = `import { sessionUser } from './auth.mjs';
import { reply } from './request-security.mjs';
import { createGameService as createLegacyGameService } from './rollback-legacy-game.mjs';

export function createGameService(db, options = {}) {
  // Schema 17 has already imported the public schema-7 motion tables.
  const legacy = createLegacyGameService(db, { ...options, motionEnabled: false });
  const now = options.now || Date.now;
  return {
    async route(req, res, path) {
      if (!path.startsWith('/api/game/')) return false;
      if (!sessionUser(db, req, now())) {
        reply(res, 401, { error: 'Sign in to your Eldritch Fable account.', code: 'SIGN_IN_REQUIRED' });
        return true;
      }
      if ((req.method === 'GET' && path === '/api/game/stash')
        || (req.method === 'POST' && path === '/api/game/exchange')) {
        return legacy.route(req, res, path);
      }
      reply(res, 503, {
        error: 'The realm is being restored. Your character and Secret Stash are safe.',
        code: 'REALM_MAINTENANCE',
      });
      return true;
    },
    close() { legacy.close(); },
  };
}
`;

export function prepareRollbackApp(previousApp, nextApp, target, { adventure = false } = {}) {
  requireCondition(!existsSync(target), 'ROLLBACK_APP_ALREADY_EXISTS');
  const prior = realpathSync(previousApp);
  cpSync(prior, target, {
    recursive: true, verbatimSymlinks: true,
    filter: path => !basename(path).startsWith('.env') && path !== join(prior, 'rollback-schema')
  });
  if (adventure) {
    const priorModules = join(prior, 'node_modules');
    const stagedModules = join(target, 'node_modules');
    requireCondition(lstatSync(stagedModules).isSymbolicLink(), 'HISTORICAL_RUNTIME_LINK_CHANGED');
    verifyHistoricalMailer(priorModules);
    verifyHistoricalMailer(join(nextApp, 'node_modules'));
    unlinkSync(stagedModules);
    mkdirSync(stagedModules);
    cpSync(join(nextApp, 'node_modules/nodemailer'), join(stagedModules, 'nodemailer'), {recursive:true});
  }
  // Keep the schema implementation and its transitive imports together. The
  // previous API continues to resolve its own account, game and shared modules.
  for (const name of ['server', 'shared']) {
    cpSync(join(nextApp, name), join(target, 'rollback-schema', name), {
      recursive: true, filter: path => !basename(path).startsWith('.env')
    });
  }
  writeFileSync(join(target, 'server/database.mjs'), "export * from '../rollback-schema/server/database.mjs';\n");
  if (existsSync(join(target, 'server/game.mjs'))) {
    // Retrying from an existing recovery release must not wrap its adapter again.
    if (!readFileSync(join(target, 'server/game.mjs'), 'utf8').includes("from './rollback-legacy-game.mjs'")) {
      renameSync(join(target, 'server/game.mjs'), join(target, 'server/rollback-legacy-game.mjs'));
    }
    writeFileSync(join(target, 'server/game.mjs'), rollbackGameModule);
  }
  allowCodeReads(target);
  return target;
}

// A migration can commit before its completion report is rejected. Select a
// compatible API before restarting; an untouched older DB uses the original.
function databaseVersion(database) {
  const db = openDatabase(database, { readOnly: true });
  try {
    const versions = db.prepare("SELECT 1 FROM sqlite_schema WHERE type='table' AND name='schema_migrations'").get();
    return versions ? db.prepare('SELECT COALESCE(MAX(version),0) AS version FROM schema_migrations').get().version : 0;
  } finally { db.close(); }
}

export function useRollbackAppAfterMigration({ database, app, previous, rollbackTarget, originalVersion }) {
  const version = databaseVersion(database);
  if (version === originalVersion) return false;
  requireCondition(version === SCHEMA_VERSION, 'ROLLBACK_DATABASE_VERSION_UNSUPPORTED');
  requireCondition(existsSync(rollbackTarget), 'ROLLBACK_APP_MISSING');
  requireCondition(!existsSync(previous), 'PREVIOUS_APP_ALREADY_SAVED');
  renameSync(app, previous);
  symlinkSync(rollbackTarget, app);
  return true;
}

// If the frontend rename failed, its original pointer is still in place.
// Compare that pin again before replacing it with the union of both releases.
// The shared flock excludes cooperating publishers during the compare and rename.
function recoverPinnedFrontend(entry, moved, installed) {
  if (!moved) {
    assertFrontendPin(entry.path, entry.frontendPin);
  } else if (installed) {
    requireCondition(readlinkSync(entry.path) === entry.target &&
      manifestDigest(readFileSync(join(entry.path, 'index.html'))) === entry.candidateFiles['/'] &&
      manifestDigest(readFileSync(join(entry.path, manifestName))) === entry.candidateFiles['/' + manifestName], 'FRONTEND_CHANGED');
  } else {
    requireCondition(lstatSync(entry.path, { throwIfNoEntry: false }) === undefined, 'FRONTEND_CHANGED');
  }
  const temporary = entry.path + '.recover-' + randomUUID();
  symlinkSync(entry.rollbackTarget, temporary);
  try { renameSync(temporary, entry.path); }
  finally { if (lstatSync(temporary, { throwIfNoEntry: false })) unlinkSync(temporary); }
}

// Start/check failures restore both entries and the saved configuration. Never
// restore a database snapshot automatically: later customer changes must survive.
export async function activateRelease({ entries, configure, restoreConfig, stop, start, check, beforeRecoveryStart, checkRecovery }) {
  const changed = [];
  const installed = new Set();
  try {
    for (const entry of entries) {
      if (entry.frontendPin) assertFrontendPin(entry.path, entry.frontendPin);
      renameSync(entry.path, entry.previous); changed.push(entry);
      symlinkSync(entry.target, entry.path);
      installed.add(entry);
    }
    await configure(); await start(); await check();
  } catch (error) {
    try {
      await stop();
      for (const entry of changed.reverse()) {
        if (entry.frontendPin) continue;
        if (existsSync(entry.path) || (() => { try { return lstatSync(entry.path).isSymbolicLink(); } catch { return false; } })()) unlinkSync(entry.path);
        if (entry.rollbackTarget) symlinkSync(entry.rollbackTarget, entry.path);
        else renameSync(entry.previous, entry.path);
      }
      for (const entry of entries) {
        if (entry.frontendPin) recoverPinnedFrontend(entry, changed.includes(entry), installed.has(entry));
      }
      await restoreConfig();
      await beforeRecoveryStart?.();
      await start();
      await checkRecovery?.();
    } catch { throw Object.assign(Error('ROLLBACK_NEEDS_ATTENTION'), { safeCode: 'ROLLBACK_NEEDS_ATTENTION' }); }
    throw Object.assign(Error('ACTIVATION_FAILED_PREVIOUS_CODE_RESTORED'), { safeCode: 'ACTIVATION_FAILED_PREVIOUS_CODE_RESTORED', cause: error });
  }
}

function saveFile(path, folder, index) {
  try {
    const stat = lstatSync(path);
    if (stat.isSymbolicLink()) return { path, symlink: readlinkSync(path) };
    requireCondition(stat.isFile(), 'EXPECTED_CONFIGURATION_FILE');
    const saved = join(folder, 'config-' + index);
    writeFileSync(saved, readFileSync(path), { flag: 'wx', mode: 0o600 });
    return { path, saved, mode: stat.mode & 0o777, uid: stat.uid, gid: stat.gid };
  } catch (error) { if (error.code === 'ENOENT') return { path, absent: true }; throw error; }
}
function writeAtomic(path, content, mode = 0o600, gid = 0) {
  mkdirSync(dirname(path), { recursive: true, mode: 0o755 });
  const temporary = path + '.accounts-' + process.pid + '.tmp';
  writeFileSync(temporary, content, { flag: 'wx', mode });
  chmodSync(temporary, mode); chownSync(temporary, 0, gid);
  renameSync(temporary, path);
}
function restoreFiles(files) {
  for (const file of files) {
    if (file.absent || file.symlink) {
      try { unlinkSync(file.path); } catch (error) { if (error.code !== 'ENOENT') throw error; }
      if (file.symlink) symlinkSync(file.symlink, file.path);
    } else {
      writeAtomic(file.path, readFileSync(file.saved), file.mode, file.gid);
      chownSync(file.path, file.uid, file.gid);
    }
  }
}
function allowCodeReads(path) {
  const stat = lstatSync(path);
  if (stat.isSymbolicLink()) return;
  chmodSync(path, (stat.mode & 0o777) | (stat.isDirectory() ? 0o055 : 0o044));
  if (stat.isDirectory()) for (const name of readdirSync(path)) allowCodeReads(join(path, name));
}
function copySize(path) {
  const stat = lstatSync(path);
  return stat.isDirectory() ? readdirSync(path).reduce((sum, name) => sum + copySize(join(path, name)), 4096) : Math.ceil(stat.size / 4096) * 4096;
}
async function waitIdle(unit, timeout = 120000) {
  const deadline = Date.now() + timeout;
  while (['active', 'activating', 'deactivating', 'reloading'].includes(property(unit, 'ActiveState'))) {
    requireCondition(Date.now() < deadline, 'EXISTING_WORKER_DID_NOT_FINISH'); await delay(1000);
  }
}
async function retryCheck(action) {
  for (let attempt = 1; ; attempt++) {
    try { return await action(); }
    catch (error) { if (attempt >= 10) throw error; await delay(1000); }
  }
}
async function request(url, { releaseId, json, text } = {}) {
  const response = await fetch(url, { signal: AbortSignal.timeout(10000), redirect: 'error', headers: { 'Cache-Control': 'no-cache' } });
  requireCondition(response.ok, 'HTTP_CHECK_FAILED_' + response.status);
  if (releaseId) requireCondition(response.headers.get('x-eldritch-release') === releaseId, 'PUBLIC_ROUTE_DID_NOT_REACH_NEW_RELEASE');
  if (json) requireCondition(json(await response.json()), 'API_RESPONSE_CHECK_FAILED');
  if (text) requireCondition((await response.text()).includes(text), 'FRONTEND_CHECK_FAILED');
}

const manifestName = 'frontend-release.json';
const manifestDigest = bytes => createHash('sha256').update(bytes).digest('hex');

function entryAssets(directory) {
  const html = readFileSync(join(directory, 'index.html'), 'utf8');
  const assets = [...html.matchAll(/(?:src|href)=["'](\/assets\/[\w./-]+\.(?:js|css))["']/g)].map(match => match[1]);
  requireCondition(assets.some(asset => asset.endsWith('.js')) &&
    assets.every(asset => !asset.includes('..') && lstatSync(join(directory, asset)).isFile()), 'INVALID_FRONTEND_ENTRY');
  return assets;
}

export function pinFrontend(pointer) {
  const link = readlinkSync(pointer), directory = realpathSync(pointer);
  const bytes = readFileSync(join(directory, manifestName));
  const manifest = JSON.parse(bytes);
  requireCondition(typeof manifest.releaseId === 'string' && manifest.releaseId &&
    typeof manifest.backendRelease === 'string' && manifest.backendRelease && /^[0-9a-f]{40}$/.test(manifest.frontendCommit),
    'INVALID_FRONTEND_MANIFEST');
  requireCondition(Array.isArray(manifest.builtAssets) &&
    JSON.stringify([...manifest.builtAssets].sort()) === JSON.stringify(entryAssets(directory).sort()), 'FRONTEND_MANIFEST_ENTRY_CHANGED');
  return { link, directory, manifest, manifestSha256: manifestDigest(bytes), htmlSha256: manifestDigest(readFileSync(join(directory, 'index.html'))) };
}

export function assertFrontendPin(pointer, pin) {
  requireCondition(readlinkSync(pointer) === pin.link && realpathSync(pointer) === pin.directory &&
    manifestDigest(readFileSync(join(pointer, manifestName))) === pin.manifestSha256 &&
    manifestDigest(readFileSync(join(pointer, 'index.html'))) === pin.htmlSha256, 'FRONTEND_CHANGED');
}

function publicFiles(directory, relative = '') {
  const result = new Map();
  for (const entry of readdirSync(join(directory, relative), { withFileTypes: true })) {
    const name = join(relative, entry.name);
    if (entry.isDirectory()) {
      for (const [child, hash] of publicFiles(directory, name)) result.set(child, hash);
    } else {
      requireCondition(entry.isFile(), 'UNEXPECTED_FRONTEND_FILE');
      result.set(name, manifestDigest(readFileSync(join(directory, name))));
    }
  }
  return result;
}

// The approved build supplies source.txt and an independently pinned sha256sum
// inventory alongside dist/. The backend checkout may have a different commit.
export function selectFrontendArtifact(folder, frontendCommit, inventorySha256) {
  requireCondition(isAbsolute(folder) && /^[0-9a-f]{40}$/.test(frontendCommit) && /^[0-9a-f]{64}$/.test(inventorySha256),
    'INVALID_FRONTEND_BUILD_SELECTION');
  requireCondition(readFileSync(join(folder, 'source.txt'), 'utf8').trim() === frontendCommit, 'BUILD_SOURCE_CHANGED');
  const inventory = readFileSync(join(folder, 'dist.sha256'));
  requireCondition(manifestDigest(inventory) === inventorySha256, 'BUILD_INVENTORY_CHANGED');
  const files = new Map();
  for (const line of inventory.toString('utf8').trimEnd().split('\n')) {
    const match = /^([0-9a-f]{64})  (.+)$/.exec(line);
    const name = match?.[2].replace(/^\.\//, '');
    requireCondition(name && !files.has(name), 'INVALID_BUILD_INVENTORY');
    files.set(name, match[1]);
  }
  const dist = join(realpathSync(folder), 'dist');
  requireCondition(lstatSync(dist).isDirectory(), 'EXPECTED_FRONTEND_BUILD_DIRECTORY');
  verifyBuildFiles(publicFiles(dist), files);
  return { dist, frontendCommit, inventorySha256, files };
}

function verifyBuildFiles(actual, approved) {
  requireCondition(actual.size === approved.size && [...approved].every(([path, hash]) => actual.get(path) === hash),
    'BUILD_FILES_CHANGED');
}

// Keep both shells' static URLs available. Only the shell and its release
// manifest can legitimately have different bytes under the same public name.
export function prepareFrontends(pin, staged, recovery, { build, backendCommit, releaseId }) {
  requireCondition(!existsSync(recovery), 'RECOVERY_FRONTEND_ALREADY_EXISTS');
  requireCondition(lstatSync(staged).isDirectory(), 'EXPECTED_FRONTEND_BUILD_DIRECTORY');
  const prior = publicFiles(pin.directory), next = publicFiles(staged);
  verifyBuildFiles(next, build.files);
  requireCondition(prior.get(manifestName) === pin.manifestSha256 && prior.get('index.html') === pin.htmlSha256, 'FRONTEND_CHANGED');
  requireCondition(!next.has(manifestName), 'EXPECTED_FRESH_FRONTEND_BUILD');
  const builtAssets = entryAssets(staged);
  for (const [name, hash] of prior) {
    requireCondition(name === 'index.html' || !next.has(name) || next.get(name) === hash, 'ASSET_COLLISION_' + name);
  }
  for (const [url, hash] of Object.entries({ ...pin.manifest.assetSha256, ...pin.manifest.visualAssetSha256 })) {
    requireCondition(url.startsWith('/assets/') && prior.get(url.slice(1)) === hash, 'PRIOR_FRONTEND_ASSET_CHANGED');
  }
  for (const [url, hash] of Object.entries(pin.manifest.mediaSha256 ?? {})) {
    requireCondition(url.startsWith('/media/') && prior.get(url.slice(1)) === hash, 'PRIOR_FRONTEND_MEDIA_CHANGED');
  }
  function copyMissing(from, to, files, present) {
    for (const name of files.keys()) {
      if (name === manifestName || present.has(name)) continue;
      mkdirSync(dirname(join(to, name)), { recursive: true });
      cpSync(join(from, name), join(to, name));
    }
  }
  cpSync(pin.directory, recovery, { recursive: true });
  copyMissing(staged, recovery, next, prior);
  copyMissing(pin.directory, staged, prior, next);
  const merged = new Map([...prior, ...next]);
  const assetSha256 = Object.fromEntries([...merged].filter(([name]) => name.startsWith('assets/')).map(([name, hash]) => ['/' + name, hash]));
  const mediaSha256 = Object.fromEntries([...merged].filter(([name]) => name.startsWith('media/')).map(([name, hash]) => ['/' + name, hash]));
  const manifest = {
    releaseId, frontendCommit: build.frontendCommit, buildInventorySha256: build.inventorySha256,
    backendCommit, backendRelease: releaseId, previousFrontendRelease: pin.manifest.releaseId, builtAssets, assetSha256, mediaSha256
  };
  const manifestBytes = JSON.stringify(manifest, null, 2) + '\n';
  writeFileSync(join(staged, manifestName), manifestBytes, { flag: 'wx' });
  allowCodeReads(recovery);
  return {
    candidate: { '/': next.get('index.html'), ['/' + manifestName]: manifestDigest(manifestBytes), ...assetSha256, ...mediaSha256 },
    recovery: { '/': pin.htmlSha256, ['/' + manifestName]: pin.manifestSha256, ...assetSha256, ...mediaSha256 }
  };
}

function sameFile(left, right) {
  return left.dev === right.dev && left.ino === right.ino;
}

const adventurePrior = {
  backendDirectory: 'public-motion-68881cf687a63c58',
  backendSources: 'dba8f22c7c0d5a5ae7d263cbe9c8d2e594f6e5ca070e78d2dda78bf72e515544',
  frontendRelease: 'bellhouse-7d9c3ea6caa0-20261120T120022252093Z',
  frontendManifest: 'a50420121502dd04a403831040cce9638bf86272767e516726735f325060d27f',
};

function sourceFiles(directory, roots) {
  const result = new Map();
  for (const name of roots) {
    const path = join(directory,name), entry = lstatSync(path);
    if (entry.isDirectory()) {
      for (const [child, hash] of publicFiles(path)) result.set(name + '/' + child, hash);
    } else {
      requireCondition(entry.isFile(), 'UNEXPECTED_RUNTIME_SOURCE');
      result.set(name,manifestDigest(readFileSync(path)));
    }
  }
  return result;
}

export function selectAdventureRelease(folder, expectedDigest) {
  const raw = readFileSync(join(folder,'plan.json'));
  requireCondition(/^[0-9a-f]{64}$/.test(expectedDigest) && manifestDigest(raw) === expectedDigest, 'ADVENTURE_PLAN_CHANGED');
  const plan = JSON.parse(raw);
  requireCondition(plan.version === 1 && [plan.backendCommit,plan.operatorCommit].every(pin => /^[0-9a-f]{40}$/.test(pin)), 'INVALID_ADVENTURE_PLAN');
  const code = join(folder,'standalone'), modules = join(code,'node_modules');
  requireCondition(lstatSync(code).isDirectory() && lstatSync(modules).isDirectory(), 'EXPECTED_PACKAGED_RUNTIME');
  verifyBuildFiles(sourceFiles(code,['server','shared','deploy','package.json','package-lock.json']),new Map(Object.entries(plan.backendFiles)));
  verifyBuildFiles(publicFiles(modules),new Map(Object.entries(plan.runtimeFiles)));
  const build = selectFrontendArtifact(join(folder,'frontend'),plan.frontendCommit,plan.buildInventorySha256);
  for (const file of ['the-maddening.mp4','the-maddening.webm','the-maddening-poster.webp','the-maddening.en.vtt','glade-lantern.webp','bellhouse-tide.webp']) {
    requireCondition(build.files.has('media/' + file), 'MISSING_OPENING_MEDIA');
  }
  return {build, backendCommit:plan.backendCommit, operatorCommit:plan.operatorCommit, planSha256:expectedDigest};
}

function inventoryDigest(files) {
  return manifestDigest([...files.keys()].sort().map(name => files.get(name) + '  ' + name + '\n').join(''));
}

function verifyHistoricalMailer(modules) {
  const mailer = join(modules, 'nodemailer');
  requireCondition(lstatSync(mailer).isDirectory() && inventoryDigest(publicFiles(mailer)) ===
    '8f66ab4b1f1ef1a43a9234312f0f050214edcef68255b4c1c4126b0bdc89ad8e', 'HISTORICAL_MAILER_CHANGED');
}

export function verifyAdventureBaseline({appDirectory, processDirectory, frontendPin, version, motionFlag, expectedDirectory}) {
  requireCondition(appDirectory === expectedDirectory && processDirectory === appDirectory, 'ADVENTURE_PRIOR_API_CHANGED');
  const files = sourceFiles(appDirectory,['server','shared']);
  verifyHistoricalMailer(join(appDirectory, 'node_modules'));
  requireCondition(inventoryDigest(files) === adventurePrior.backendSources, 'ADVENTURE_PRIOR_SOURCE_CHANGED');
  requireCondition(frontendPin.manifest.releaseId === adventurePrior.frontendRelease &&
    frontendPin.manifestSha256 === adventurePrior.frontendManifest, 'ADVENTURE_PRIOR_FRONTEND_CHANGED');
  requireCondition(version === 7 && motionFlag === 'enabled', 'ADVENTURE_PRIOR_SCHEMA_OR_MODE_CHANGED');
}

const mountedUuid = path => command('findmnt', ['-n', '-o', 'UUID', '--target', path]);

export function validateProductionLayout({ root, canonical, database, openFiles, originalIdentity, filesystemUuid = mountedUuid }) {
  requireCondition(realpathSync(root) === canonical, 'PRODUCTION_ROOT_CHANGED');
  requireCondition(filesystemUuid(root) === ssdUuid, 'PRODUCTION_DEVICE_CHANGED');
  const physical = realpathSync(database);
  requireCondition(physical === join(canonical, 'data/staging.db'), 'LIVE_DATABASE_PATH_CHANGED');
  const selected = statSync(physical, { bigint: true });
  requireCondition(selected.isFile() && filesystemUuid(physical) === ssdUuid &&
    selected.dev === statSync(root, { bigint: true }).dev, 'LIVE_DATABASE_DEVICE_CHANGED');
  requireCondition(openFiles.some(file => file.path === physical && sameFile(file, selected)), 'API_HAS_DIFFERENT_DATABASE_OPEN');
  if (originalIdentity) requireCondition(sameFile(selected, originalIdentity), 'LIVE_DATABASE_IDENTITY_CHANGED');
  for (const name of ['app', 'frontend']) requireCondition(lstatSync(join(root, name)).dev === statSync(root).dev, 'ENTRY_IS_ON_ANOTHER_FILESYSTEM');
  return { dev: selected.dev, ino: selected.ino };
}

// Verify the actual canonical shell and manifest as well as every cached bundle.
// Some SPA servers return index.html with HTTP 200 for a missing worker or chunk.
export async function verifyFrontendDelivery(base, expectedFiles, nonce) {
  for (const [path, expected] of Object.entries(expectedFiles)) {
    const url = new URL(path, base);
    const checkBytes = async headers => {
      // The public edge can take tens of seconds to stream a complete movie.
      // Asset checks read and hash the entire response body.
      const response = await fetch(url, { signal: AbortSignal.timeout(120000), redirect: 'error', headers });
      if (path.startsWith('/media/')) {
        const type = {mp4: 'video/mp4', webm: 'video/webm', vtt: 'text/vtt', webp: 'image/webp'}[path.split('.').pop()];
        if (type) requireCondition(response.headers.get('content-type')?.split(';')[0].trim() === type, 'FRONTEND_MEDIA_TYPE_CHANGED_' + path);
      }
      const bytes = Buffer.from(await response.arrayBuffer());
      const matches = manifestDigest(bytes) === expected || (path === '/' && verifyEdgeIndex(bytes,response,expected));
      requireCondition(response.ok && matches, 'FRONTEND_BYTES_CHANGED_' + path);
      if (/^\/media\/.*\.(mp4|webm)$/.test(path)) {
        const end = Math.min(31, bytes.length - 1);
        const range = await fetch(url, {redirect:'error',signal:AbortSignal.timeout(10000),headers:{Range:'bytes=0-' + end}});
        requireCondition(end >= 0 && range.status === 206 && range.headers.get('content-range') ===
          'bytes 0-' + end + '/' + bytes.length && range.headers.get('content-length') === String(end + 1) &&
          range.headers.get('content-type')?.split(';')[0].trim() === response.headers.get('content-type')?.split(';')[0].trim() &&
          Buffer.from(await range.arrayBuffer()).equals(bytes.subarray(0,end + 1)), 'FRONTEND_MEDIA_RANGE_CHANGED_' + path);
      }
    };
    await checkBytes({});
    if (path === '/' || path === '/' + manifestName) {
      url.searchParams.set('deployment', nonce);
      await checkBytes({ 'Cache-Control': 'no-cache' });
    }
  }
}

export async function withFrontendLock(path, ownerUid, action) {
  // Share the independent publisher's existing flock across staging and recovery.
  const fd = openSync(path, constants.O_RDONLY | constants.O_NOFOLLOW);
  try {
    const stat = fstatSync(fd);
    requireCondition(stat.isFile() && stat.uid === ownerUid && (stat.mode & 0o777) === 0o600, 'UNEXPECTED_FRONTEND_LOCK');
    const lock = spawnSync('flock', ['--exclusive', '--nonblock', '3'], { stdio: ['ignore', 'ignore', 'ignore', fd] });
    requireCondition(lock.status === 0, 'FRONTEND_RELEASE_BUSY');
    return await action();
  } finally { closeSync(fd); }
}

const dropin = unit => '/etc/systemd/system/' + unit + '.d/zz-eldritch-accounts.conf';

export function releaseConfigWrites({ gameplayOnly, caddy, web, webGid, api, identity }) {
  const writes = [
    [webFile, JSON.stringify(caddy, null, 2) + '\n', 0o640, webGid],
    [dropin(webUnit), `[Service]\nExecStart=\nExecStart=${web} run --config ${webFile}\nExecReload=\n`]
  ];
  if (!gameplayOnly) {
    const common = `[Service]\nWorkingDirectory=${app}\nEnvironmentFile=${runtimeFile}\n`;
    writes.push([runtimeFile, runtime('NO')],
      [dropin(apiUnit), common + `ExecStart=\nExecStart=${api} ${app}/server/index.mjs\n`],
      [dropin(mailUnit), mailConfig(api, identity, true)]);
  }
  return writes;
}

const runtime = send => `ELDRITCH_DB=${database}\nPORT=3102\nELDRITCH_ORIGIN=${origin}\nELDRITCH_PUBLIC_URL=${origin}\nELDRITCH_TRUST_PROXY=loopback\nELDRITCH_SEND_EMAIL=${send}\n`;
const mailConfig = (binary, identity, verify) => `[Service]\nWorkingDirectory=${app}\nEnvironmentFile=${runtimeFile}\nUser=${identity.user}\nGroup=${identity.group}\nExecStart=\nExecStart=${binary} ${app}/server/mail-worker.mjs${verify ? ' --verify' : ''}\n`;

// Gameplay pauses existing schedules only for the maintenance window. Resume
// exactly the active ones without enabling timers or dispatching a mail job.
export function resumeTimers({ gameplayOnly, timerStates, deployed, migrationStarted }, run = command) {
  if (gameplayOnly) {
    const activeTimers = Object.keys(timerStates).filter(unit => timerStates[unit]);
    if (activeTimers.length) run('systemctl', ['start', ...activeTimers]);
    return;
  }
  if (timerStates[backupTimer]) run('systemctl', ['start', backupTimer]);
  if (deployed) run('systemctl', ['start', recoveryTimer]);
  if (!migrationStarted) for (const unit of [mailTimer, recoveryTimer]) if (timerStates[unit]) run('systemctl', ['start', unit]);
}

function checkServiceDatabase(api, originalIdentity) {
  requireCondition(property(apiUnit, 'MainPID') === basename(api.base), 'API_CHANGED_SINCE_PREFLIGHT');
  const descriptors = join(api.base, 'fd');
  const openFiles = readdirSync(descriptors).flatMap(name => {
    try {
      const descriptor = join(descriptors, name);
      const path = readlinkSync(descriptor);
      const { dev, ino } = statSync(descriptor, { bigint: true });
      return [{ path, dev, ino }];
    } catch { return []; } // A descriptor may close during inspection.
  });
  return validateProductionLayout({ root, canonical: canonicalRoot, database, openFiles, originalIdentity });
}

async function rollout(frontendBuild, adventure) {
  const gameplayOnly = Boolean(frontendBuild);
  requireCondition(process.getuid() === 0, 'RUN_AS_ROOT'); process.umask(0o077);
  requireCondition(Number(process.versions.node.split('.')[0]) >= 24, 'NODE_24_REQUIRED');
  const api = processInfo(apiUnit), web = processInfo(webUnit);
  const env = environment(api);
  const apiIdentity = serviceIdentity(apiUnit, api), webIdentity = serviceIdentity(webUnit, web);
  console.log('Production accounts: API=' + apiIdentity.user + ':' + apiIdentity.group + ' frontend=' + webIdentity.user + ':' + webIdentity.group);
  requireCondition(property(mailUnit, 'Type') === 'oneshot', 'EXPECTED_ONESHOT_MAIL_WORKER');
  requireCondition(env.ELDRITCH_DB === database && env.PORT === '3102' && env.ELDRITCH_ORIGIN === origin, 'LIVE_CONFIGURATION_CHANGED');
  requireCondition(realpathSync(root) === canonicalRoot, 'PRODUCTION_ROOT_CHANGED');
  requireCondition(active('cloudflared.service'), 'CLOUDFLARE_TUNNEL_NOT_RUNNING');
  if (!gameplayOnly) requireCondition(existsSync('/etc/eldritch-fable/mail.env'), 'EXISTING_MAIL_ENV_MISSING');
  for (const unit of ['eldritch-production-backup.service', 'eldritch-production-healthcheck.service']) {
    // Existing maintenance commands must survive moving the old app. Check
    // dependencies before pausing anything, without printing command contents.
    const launch = property(unit, 'ExecStart');
    const working = property(unit, 'WorkingDirectory');
    requireCondition(!launch.includes(app + '/') && !launch.includes(realpathSync(app) + '/') && working !== app && working !== realpathSync(app), 'MAINTENANCE_SERVICE_DEPENDS_ON_APP_' + (unit.includes('backup') ? 'BACKUP' : 'HEALTHCHECK'));
  }
  const checkRunningLayout = originalIdentity => checkServiceDatabase(api, originalIdentity);
  const databaseIdentity = checkRunningLayout();
  const priorApp = realpathSync(app), appIdentity = statSync(app, { bigint: true });
  const priorFrontend = gameplayOnly ? pinFrontend(frontend) : null;
  if (gameplayOnly) {
    requireCondition(priorFrontend.directory.startsWith(canonicalRoot + '/') &&
      statSync(priorFrontend.directory).dev === statSync(root).dev, 'FRONTEND_OUTSIDE_PRODUCTION_SSD');
    requireCondition(api.args.includes(app + '/server/index.mjs') ||
      (api.args.includes('server/index.mjs') && property(apiUnit, 'WorkingDirectory') === app),
      'EXPECTED_API_USING_APP_ENTRY');
  }
  const checkAdventureBaseline = () => verifyAdventureBaseline({
    appDirectory: realpathSync(app), processDirectory: realpathSync(join(api.base,'cwd')), frontendPin: pinFrontend(frontend),
    version: databaseVersion(database), motionFlag: env.ELDRITCH_BELLHOUSE_MOTION,
    expectedDirectory: join(canonicalRoot,'releases',adventurePrior.backendDirectory)
  });
  let commit;
  if (adventure) {
    checkAdventureBaseline();
    requireCondition(realpathSync(join(priorApp,'node_modules')) === join(canonicalRoot,'releases','3fe124541bf9-20261105071454809','node_modules'), 'HISTORICAL_RUNTIME_LINK_CHANGED');
    commit = adventure.backendCommit;
  } else {
    const git = checkoutGit(source);
    requireCondition(git(['status', '--porcelain', '--untracked-files=no']) === '', 'TRACKED_SOURCE_HAS_LOCAL_EDITS');
    commit = git(['rev-parse', 'HEAD']);
    requireCondition(/^[a-f0-9]{40}$/.test(commit), 'INVALID_SOURCE_REVISION');
  }
  const releaseId = commit.slice(0, 12) + '-' + new Date().toISOString().replace(/[^0-9]/g, '');
  const release = root + '/releases/' + releaseId;
  const state = root + '/deployments/' + releaseId;
  const rollbackApp = root + '/releases/' + releaseId + '-rollback';
  const rollbackFrontend = gameplayOnly ? release + '-frontend-recovery' : undefined;
  const sourceDist = frontendBuild?.dist ?? join(source, 'dist');
  requireCondition(existsSync(join(sourceDist, 'index.html')) && existsSync(join(source, 'node_modules/nodemailer/package.json')), 'RUN_STAGE_SCRIPT_FIRST');
  const releaseFiles = ['server', 'shared', 'node_modules', 'deploy', 'package.json', 'package-lock.json'];
  const distSize = copySize(sourceDist);
  const needed = distSize + releaseFiles.reduce((sum, name) => sum + copySize(join(source, name)), 0) + copySize(priorApp) + copySize(join(source, 'server')) + copySize(join(source, 'shared')) +
    (priorFrontend ? 2 * copySize(priorFrontend.directory) + distSize : 0) + statSync(database).size * 3 + 64 * 1024 * 1024;
  const disk = statfsSync(root);
  requireCondition(disk.bavail * disk.bsize > needed * 1.1, 'NOT_ENOUGH_DISK_SPACE_FOR_RELEASE_AND_BACKUP');
  requireCondition(configArgument(web.args) === '/etc/caddy/Caddyfile.production' || configArgument(web.args) === webFile, 'UNEXPECTED_WEB_CONFIGURATION');
  const currentConfig = configArgument(web.args);
  const originalConfig = currentConfig.endsWith('.json') ? JSON.parse(readFileSync(currentConfig, 'utf8')) : JSON.parse(command(web.binary, ['adapt', '--config', currentConfig, '--adapter', 'caddyfile']));
  const candidate = productionConfig(originalConfig, releaseId);
  const webGid = webIdentity.gid;
  phase = 'checking current local and public health';
  await request('http://127.0.0.1:3102/api/health', { json: value => value.status === 'online' });
  await request(origin + '/api/health?deployment-preflight=' + releaseId, { json: value => value.status === 'online' });

  phase = 'preparing the release';
  mkdirSync(root + '/releases', { recursive: true, mode: 0o755 }); chmodSync(root + '/releases', 0o755);
  mkdirSync(release, { recursive: true, mode: 0o755 });
  for (const name of releaseFiles) {
    cpSync(join(source, name), join(release, name), { recursive: true, verbatimSymlinks: true, filter: path => !basename(path).startsWith('.env') });
  }
  const dist = join(release, 'dist');
  cpSync(sourceDist, dist, { recursive: true, verbatimSymlinks: true, filter: path => !basename(path).startsWith('.env') });
  const builtAssets = entryAssets(dist);
  let delivery;
  if (adventure) {
    verifyBuildFiles(publicFiles(dist),frontendBuild.files);
    const manifest=buildForwardManifest(frontendBuild,commit,releaseId,builtAssets);
    writeFileSync(join(dist,manifestName),JSON.stringify(manifest,null,2)+'\n',{flag:'wx'});
  } else if (gameplayOnly) {
    delivery = prepareFrontends(priorFrontend, dist, rollbackFrontend, { build: frontendBuild, backendCommit: commit, releaseId });
  } else {
    writeFileSync(join(dist, manifestName), JSON.stringify({
      releaseId, frontendCommit: commit, backendRelease: releaseId, builtAssets
    }, null, 2) + '\n');
  }
  allowCodeReads(release);
  if (!adventure) prepareRollbackApp(app, release, rollbackApp);
  mkdirSync(state, { recursive: true, mode: 0o700 }); chmodSync(state, 0o700);
  const candidateFile = '/etc/caddy/eldritch-accounts-candidate-' + releaseId + '.json';
  writeAtomic(candidateFile, JSON.stringify(candidate.config, null, 2) + '\n', 0o640, webGid);
  try { command('runuser', ['-u', webIdentity.user, '-g', webIdentity.group, '--', web.binary, 'validate', '--config', candidateFile]); }
  finally { unlinkSync(candidateFile); }
  const writes = releaseConfigWrites({ gameplayOnly, caddy: candidate.config, web: web.binary, webGid, api: api.binary, identity: apiIdentity });
  const files = writes.map(([path], index) => saveFile(path, state, index));
  const snapshotFolder = root + '/data/accounts-backup-' + releaseId;
  mkdirSync(snapshotFolder, { mode: 0o700 });
  chownSync(snapshotFolder, apiIdentity.uid, apiIdentity.gid);
  const snapshot = snapshotFolder + '/before-upgrade.sqlite';
  const timerStates = Object.fromEntries([mailTimer, recoveryTimer, backupTimer].map(unit => [unit, active(unit)]));
  const metadata = { releaseId, release, snapshot, files, apiIdentity, webIdentity, timerStates, phase: 'prepared', previousApp: state + '/previous-app', rollbackApp, previousFrontend: state + '/previous-frontend' };
  if (gameplayOnly) Object.assign(metadata, {
    mode: 'gameplay-only', previousAppTarget: priorApp, rollbackFrontend,
    previousFrontendLink: priorFrontend.link, previousFrontendTarget: priorFrontend.directory,
    previousFrontendIndexSha256: priorFrontend.htmlSha256, previousFrontendManifest: priorFrontend.manifest,
    previousFrontendManifestSha256: priorFrontend.manifestSha256,
    backendCommit: commit, frontendCommit: frontendBuild.frontendCommit, buildInventorySha256: frontendBuild.inventorySha256,
    candidateCommit: commit, targetSchema: SCHEMA_VERSION
  });
  if (adventure) Object.assign(metadata,{operatorCommit:adventure.operatorCommit, adventurePlanSha256:adventure.planSha256, databaseDevice:String(databaseIdentity.dev), databaseInode:String(databaseIdentity.ino)});
  if (adventure) {
    metadata.forward = {configs:writes.map(([path,content],i)=>({
      path,content,previousHash:files[i].absent?'absent':manifestDigest(readFileSync(files[i].saved))
    }))};
    delete metadata.rollbackApp;
    delete metadata.rollbackFrontend;
  }
  const record = value => { metadata.phase = value; writeAtomic(state + '/deployment.json', JSON.stringify(metadata, null, 2) + '\n'); };
  record('prepared');
  console.log('Prepared release: ' + releaseId);
  if (adventure) return finishAdventureForward(adventure,releaseId);
  const checkSelectedApi = target => {
    if (!adventure) return;
    const running = processInfo(apiUnit);
    requireCondition(realpathSync(join(running.base,'cwd')) === realpathSync(target) && environment(running).ELDRITCH_DB === database,
      'ACTIVE_API_RELEASE_CHANGED');
    checkServiceDatabase(running,databaseIdentity);
  };
  let paused = false, servicesStopped = false, migrationStarted = false, activationAttempted = false, deployed = false;
  const start = async () => { command('systemctl', ['daemon-reload']); command('systemctl', ['start', apiUnit, webUnit]); };
  const stop = async () => { command('systemctl', ['stop', apiUnit, webUnit]); };
  try {
    phase = 'pausing scheduled workers';
    paused = true; command('systemctl', ['stop', mailTimer, recoveryTimer, backupTimer]);
    for (const unit of [mailUnit, 'eldritch-production-healthcheck.service', 'eldritch-production-backup.service']) await waitIdle(unit);
    console.log('Scheduled workers paused; stopping API and frontend for migration.');
    phase = 'backing up and migrating the live database';
    checkRunningLayout(databaseIdentity);
    requireCondition(realpathSync(app) === priorApp && sameFile(statSync(app, { bigint: true }), appIdentity), 'APP_CHANGED');
    if (gameplayOnly) assertFrontendPin(frontend, priorFrontend);
    if (adventure) checkAdventureBaseline();
    servicesStopped = true;
    await stop();
    metadata.originalVersion = databaseVersion(database);
    record('services-stopped');
    migrationStarted = true;
    const output = command('runuser', ['-u', apiIdentity.user, '-g', apiIdentity.group, '--', api.binary, release + '/deploy/production-rollout.mjs', '--database-phase', database, snapshot, ...(adventure ? [String(databaseIdentity.dev), String(databaseIdentity.ino)] : [])]);
    const summary = databaseReport(output, snapshot, apiIdentity.uid);
    console.log('Database backup: ' + snapshot);
    console.log('Migration PASS: ' + JSON.stringify(summary));
    record('database-migrated');
    phase = gameplayOnly ? 'activating the gameplay release' : 'activating the account release';
    if (gameplayOnly) assertFrontendPin(frontend, priorFrontend);
    activationAttempted = true;
    await activateRelease({
      entries: [
        { path: app, previous: metadata.previousApp, target: release, rollbackTarget: rollbackApp },
        { path: frontend, previous: metadata.previousFrontend, target: dist, rollbackTarget: rollbackFrontend,
          frontendPin: priorFrontend, candidateFiles: delivery?.candidate }
      ],
      configure: () => { for (const write of writes) writeAtomic(...write); },
      restoreConfig: () => restoreFiles(files), stop, start,
      beforeRecoveryStart: () => {
        if (realpathSync(app) !== realpathSync(rollbackApp)) useRollbackAppAfterMigration({
          database, app, previous: metadata.previousApp, rollbackTarget: rollbackApp, originalVersion: metadata.originalVersion
        });
      },
      checkRecovery: gameplayOnly ? async () => {
        requireCondition(realpathSync(frontend) === realpathSync(rollbackFrontend), 'UNEXPECTED_RECOVERY_FRONTEND');
        await retryCheck(async () => {
          checkSelectedApi(rollbackApp);
          await request('http://127.0.0.1:3102/api/health', { json: value => value.status === 'online' });
          for (const base of ['http://' + candidate.listeners[0], origin]) await verifyFrontendDelivery(base, delivery.recovery, releaseId);
        });
      } : undefined,
      check: () => retryCheck(async () => {
        checkSelectedApi(release);
        const local = 'http://' + candidate.listeners[0];
        await request('http://127.0.0.1:3102/api/health', { json: value => value.status === 'online' });
        for (const base of [local, origin]) {
          const suffix = '?deployment=' + releaseId;
          await request(base + '/api/health' + suffix, { releaseId, json: value => value.status === 'online' });
          await request(base + '/api/auth/me' + suffix, { releaseId, json: value => value.user === null });
          if (gameplayOnly) await verifyFrontendDelivery(base, delivery.candidate, releaseId);
          const entryAsset = builtAssets.find(asset => asset.endsWith('.js')) || 'root';
          for (const path of ['/resend-verification', '/play', '/stash']) {
            await request(base + path + suffix, { releaseId, text: entryAsset });
          }
          const denied = await fetch(base + '/api/game/world' + suffix, {
            signal: AbortSignal.timeout(10000), redirect: 'error', headers: { 'Cache-Control': 'no-cache' }
          });
          requireCondition(denied.status === 401 && (await denied.json()).code === 'SIGN_IN_REQUIRED', 'GAME_ACCOUNT_GATE_FAILED');
        }
      })
    });
    deployed = true;
    if (gameplayOnly) {
      record('gameplay-live');
      console.log('Gameplay release verified. Recovery record: ' + state + '/deployment.json');
      return;
    }
    record('accounts-live');
    console.log('Accounts live: local and public API, session lookup and account page checks passed.');
    phase = 'verifying SMTP without sending mail';
    let smtpReady = false;
    try {
      command('systemctl', ['reset-failed', mailUnit]);
      const previousStart = property(mailUnit, 'ExecMainStartTimestampMonotonic');
      command('systemctl', ['start', '--no-block', mailUnit]);
      const deadline = Date.now() + 90000;
      while (true) {
        const started = property(mailUnit, 'ExecMainStartTimestampMonotonic') !== previousStart;
        const busy = ['active', 'activating', 'deactivating', 'reloading'].includes(property(mailUnit, 'ActiveState'));
        if (started && !busy) break;
        requireCondition(Date.now() < deadline, 'SMTP_CHECK_DID_NOT_FINISH'); await delay(500);
      }
      smtpReady = property(mailUnit, 'Result') === 'success' && property(mailUnit, 'ExecMainStatus') === '0';
    } finally {
      writeAtomic(dropin(mailUnit), mailConfig(api.binary, apiIdentity, false));
      command('systemctl', ['daemon-reload']);
    }
    if (smtpReady) {
      writeAtomic(runtimeFile, runtime('YES'));
      command('systemctl', ['enable', '--now', mailTimer]);
      command('systemctl', ['start', '--no-block', mailUnit]);
      console.log('SMTP authentication verified; transactional mail timer enabled.');
      record('accounts-live-mail-enabled');
    } else {
      console.log('Accounts live; mail timer remains paused because SMTP verification failed.');
      const logs = command('journalctl', ['-u', mailUnit, '-n', '12', '--no-pager', '-o', 'cat']);
      const code = logs.match(/Mail worker failed: ([A-Z0-9_]+)/g)?.at(-1);
      if (code) console.log(code);
      record('accounts-live-mail-paused');
    }
    console.log('Recovery record: ' + state + '/deployment.json');
    console.log('Next: verify one signup and password-reset email in your own inbox.');
  } catch (error) {
    if (!deployed && servicesStopped && !activationAttempted) {
      try {
        if (migrationStarted) useRollbackAppAfterMigration({
          database, app, previous: metadata.previousApp, rollbackTarget: rollbackApp, originalVersion: metadata.originalVersion
        });
        await start();
      } catch { console.log('Previous services could not be restarted; use the recovery record.'); }
    }
    if (!gameplayOnly && !deployed && migrationStarted) {
      console.log('Mail and recovery timers remain paused. The database was not replaced or restored.');
    }
    if (deployed && !gameplayOnly) console.log('The account upgrade remains live; mail needs attention.');
    record(deployed ? (gameplayOnly ? 'gameplay-live-record-error' : 'accounts-live-mail-needs-attention') : 'upgrade-stopped');
    console.log('Recovery record: ' + state + '/deployment.json');
    throw error;
  } finally {
    if (paused) resumeTimers({ gameplayOnly, timerStates, deployed, migrationStarted });
  }
}

export function buildForwardManifest(build, backendCommit, releaseId, builtAssets) {
  const group = prefix => Object.fromEntries([...build.files].filter(([name]) => name.startsWith(prefix)).map(([name,hash])=>['/' + name,hash]));
  return {releaseId, frontendCommit:build.frontendCommit, buildInventorySha256:build.inventorySha256, backendCommit,
    backendRelease:releaseId, previousFrontendRelease:adventurePrior.frontendRelease, builtAssets, assetSha256:group('assets/'), mediaSha256:group('media/')};
}

export function selectForwardPointer(pointer,previous,candidate) {
  requireCondition(lstatSync(pointer).isSymbolicLink(), 'FORWARD_POINTER_TYPE_CHANGED');
  if (realpathSync(pointer) === realpathSync(candidate)) return;
  requireCondition(realpathSync(pointer) === realpathSync(previous),'FORWARD_POINTER_CHANGED');
  const temporary = pointer + '.forward-' + randomUUID();
  symlinkSync(candidate,temporary);
  try { renameSync(temporary,pointer); }
  finally { if (lstatSync(temporary,{throwIfNoEntry:false})) unlinkSync(temporary); }
}

export async function advanceAdventureForward({completed,validate,pause,stop,migrate,activate,configure,start,check,restoreTimers,record}) {
  await validate(completed);
  if (completed) { await check(); return; }
  await pause();
  await stop();
  await validate(false);
  await migrate?.();
  await record('forward-activating');
  await activate();
  await configure();
  await start();
  await check();
  await restoreTimers();
  await record('gameplay-live');
}

async function finishAdventureForward(selection,releaseId) {
  requireCondition(new RegExp('^' + selection.backendCommit.slice(0,12) + '-[0-9]{17}$').test(releaseId),'INVALID_FORWARD_RELEASE');
  const state = join(root,'deployments',releaseId), receipt = join(state,'deployment.json');
  const release = join(root,'releases',releaseId), dist = join(release,'dist');
  const expectedState = join(canonicalRoot,'deployments',releaseId);
  const schedules = [mailTimer,recoveryTimer,backupTimer];
  const configPaths = [webFile,dropin(webUnit)];
  for (const dir of [join(root,'deployments'),state,release,dist]) {
    const st=lstatSync(dir); requireCondition(st.isDirectory() && st.uid===0 && !(st.mode & 0o022) &&
      realpathSync(dir)===join(canonicalRoot,dir.slice(root.length)),'FORWARD_DIRECTORY_CHANGED');
  }
  const st = lstatSync(receipt);
  requireCondition(realpathSync(state)===expectedState && st.isFile() && st.uid===0 && !(st.mode & 0o077),'FORWARD_RECEIPT_PERMISSIONS');
  const d=JSON.parse(readFileSync(receipt,'utf8'));
  const plan=d.forward, previousApp=join(canonicalRoot,'releases',adventurePrior.backendDirectory);
  const previousFrontend=join(canonicalRoot,'frontend-releases',adventurePrior.frontendRelease);
  requireCondition(d.adventurePlanSha256===selection.planSha256 && d.releaseId===releaseId &&
    d.targetSchema===SCHEMA_VERSION && d.backendCommit===selection.backendCommit && d.frontendCommit===selection.build.frontendCommit &&
    d.operatorCommit===selection.operatorCommit && d.previousAppTarget===previousApp && d.previousFrontendTarget===previousFrontend &&
    d.previousFrontendManifestSha256===adventurePrior.frontendManifest && schedules.every(u=>typeof d.timerStates?.[u]==='boolean') &&
    ['prepared','services-stopped','database-migrated','forward-activating','gameplay-live'].includes(d.phase) &&
    plan && Array.isArray(plan.configs) && plan.configs.length===2 && Number.isSafeInteger(d.webIdentity.gid) &&
    plan.configs.every((c,i)=>c.path===configPaths[i] && typeof c.content==='string' &&
      typeof c.previousHash==='string' && (c.previousHash==='absent' || /^[a-f0-9]{64}$/.test(c.previousHash))),
    'FORWARD_RECEIPT_CHANGED');
  const record = next => {
    d.phase=next;
    writeAtomic(receipt,JSON.stringify(d,null,2)+'\n');
    console.log('Adventure forward '+next+' '+releaseId);
  };
  const identity={dev:BigInt(d.databaseDevice),ino:BigInt(d.databaseInode)};
  const build=selection.build, builtAssets=entryAssets(build.dist);
  const manifest=buildForwardManifest(build,selection.backendCommit,releaseId,builtAssets);
  const manifestHash=manifestDigest(JSON.stringify(manifest,null,2)+'\n');
  const delivery={'/':build.files.get('index.html'),['/'+manifestName]:manifestHash,...manifest.assetSha256,...manifest.mediaSha256};
  const expectedFiles=new Map(build.files);
  expectedFiles.set(manifestName,manifestHash);
  const protectedRuntime=appCodeDigest(source,false);
  const checkApi=()=>{
    const running=processInfo(apiUnit);
    requireCondition(realpathSync(join(running.base,'cwd'))===realpathSync(release) && environment(running).ELDRITCH_DB===database,'ACTIVE_API_RELEASE_CHANGED');
    checkServiceDatabase(running,identity);
  };
  const validate = completed => {
    requireCondition(realpathSync(root)===canonicalRoot && mountedUuid(root)===ssdUuid &&
      realpathSync(database)===join(canonicalRoot,'data/staging.db') && mountedUuid(database)===ssdUuid &&
      sameFile(statSync(database,{bigint:true}),identity),'FORWARD_DATABASE_CHANGED');
    const version=databaseVersion(database);
    requireCondition(completed ? version===SCHEMA_VERSION : version===7 || version===SCHEMA_VERSION,'FORWARD_SCHEMA_CHANGED');
    requireCondition(appCodeDigest(release,false)===protectedRuntime,'FORWARD_STAGED_CODE_CHANGED');
    verifyBuildFiles(publicFiles(dist),expectedFiles);
    for (const [pointer,old,target] of [[app,previousApp,release],[frontend,previousFrontend,dist]]) {
      const current=realpathSync(pointer);
      requireCondition(lstatSync(pointer).isSymbolicLink() && (current===realpathSync(target) || (!completed && current===old)),'FORWARD_POINTER_CHANGED');
    }
    for (const config of plan.configs) {
      const st=lstatSync(config.path,{throwIfNoEntry:false});
      requireCondition(!st || (st.isFile() && st.uid===0),'FORWARD_CONFIG_TYPE_CHANGED');
      const actual=st ? manifestDigest(readFileSync(config.path)) : 'absent';
      requireCondition(actual===manifestDigest(config.content) || (!completed && actual===config.previousHash),'FORWARD_CONFIG_CHANGED');
    }
  };
  const check = () => retryCheck(async()=>{
    checkApi();
    requireCondition(active(webUnit),'FORWARD_WEB_UNAVAILABLE');
    await request('http://127.0.0.1:3102/api/health',{json:r=>r.status==='online'});
    for(const base of ['http://127.0.0.1:8081',origin]) {
      const suffix='?deployment='+releaseId;
      await request(base+'/api/health'+suffix,{releaseId,json:r=>r.status==='online'});
      await request(base+'/api/auth/me'+suffix,{releaseId,json:r=>r.user===null});
      await verifyFrontendDelivery(base,delivery,releaseId);
      const entry=builtAssets.find(path=>path.endsWith('.js'));
      for (const path of ['/resend-verification','/play','/stash']) await request(base+path+suffix,{releaseId,text:entry});
      const denied=await fetch(base+'/api/game/world'+suffix,{signal:AbortSignal.timeout(10000),redirect:'error',headers:{'Cache-Control':'no-cache'}});
      requireCondition(denied.status===401 && (await denied.json()).code==='SIGN_IN_REQUIRED','GAME_ACCOUNT_GATE_FAILED');
    }
  });
  const migrate = () => {
    if(databaseVersion(database)===7) {
      const folder=join(root,'data','accounts-backup-'+releaseId);
      requireCondition(lstatSync(folder).isDirectory() && realpathSync(folder)===join(canonicalRoot,'data','accounts-backup-'+releaseId),'FORWARD_BACKUP_PATH_CHANGED');
      const snapshot=join(folder,existsSync(join(folder,'before-upgrade.sqlite'))?'retry-'+randomUUID()+'.sqlite':'before-upgrade.sqlite');
      d.snapshot=snapshot; record('services-stopped');
      const output=command('runuser',['-u',d.apiIdentity.user,'-g',d.apiIdentity.group,'--','/usr/bin/node',join(release,'deploy/production-rollout.mjs'),'--database-phase',database,snapshot,String(identity.dev),String(identity.ino)],180000);
      d.migration=databaseReport(output,snapshot,d.apiIdentity.uid);
    }
    requireCondition(databaseVersion(database)===SCHEMA_VERSION,'FORWARD_MIGRATION_INCOMPLETE');
    record('database-migrated');
  };
  phase='forward Adventure activation '+releaseId;
  try {
    // A delivery check may have been interrupted after both new services came up.
    // Finish that verified candidate in place; only a genuinely partial selection
    // goes through the stop and activation path below.
    if (d.phase === 'forward-activating' && realpathSync(app)===realpathSync(release) &&
        realpathSync(frontend)===realpathSync(dist) && active(apiUnit) && active(webUnit)) {
      validate(true);
      checkApi();
      await check();
      resumeTimers({gameplayOnly:true,timerStates:d.timerStates});
      record('gameplay-live');
      return;
    }
    await advanceAdventureForward({
      completed:d.phase==='gameplay-live', validate, record,
      pause:async()=>{command('systemctl',['stop',...schedules]);for(const unit of [mailUnit,'eldritch-production-healthcheck.service','eldritch-production-backup.service'])await waitIdle(unit);},
      stop:()=>command('systemctl',['stop',webUnit,apiUnit]), migrate,
      activate:()=>{selectForwardPointer(app,previousApp,release);selectForwardPointer(frontend,previousFrontend,dist);},
      configure:()=>{writeAtomic(webFile,plan.configs[0].content,0o640,d.webIdentity.gid);writeAtomic(dropin(webUnit),plan.configs[1].content);},
      start:()=>{command('systemctl',['daemon-reload']);command('systemctl',['start',apiUnit,webUnit]);},
      check,restoreTimers:()=>resumeTimers({gameplayOnly:true,timerStates:d.timerStates})
    });
  } catch(error) {
    console.error('Forward release '+releaseId+' remains in phase '+d.phase+'. Retry --resume-adventure-release with this plan and release ID.');
    throw error;
  }
}

function appCodeDigest(directory, maintenance) {
  const roots = ['server','shared','node_modules'];
  if (maintenance) roots.push('rollback-schema');
  else roots.push('deploy','package.json','package-lock.json');
  return inventoryDigest(sourceFiles(directory,roots));
}

function replacePointer(pointer, candidate, recovery) {
  const current = realpathSync(pointer);
  if (current === realpathSync(recovery)) return;
  requireCondition(lstatSync(pointer).isSymbolicLink() && current === realpathSync(candidate), 'MAINTENANCE_POINTER_CHANGED');
  const temporary = pointer + '.maintenance-' + randomUUID();
  symlinkSync(recovery,temporary);
  try { renameSync(temporary,pointer); }
  finally { if (lstatSync(temporary,{throwIfNoEntry:false})) unlinkSync(temporary); }
}

// The forward receipt remains immutable. A separate journal lets an interrupted
// operator resume a verified selection without copying data or rerunning SQL.
export async function enterAdventureMaintenance({prior, save, validate, timers, pause, restoreTimers,
  stop, start, appEntry, frontendEntry, restoreWeb, check}) {
  let state = prior;
  await validate(state?.phase);
  if (state?.phase === 'verified') { await check(); return; }
  if (!state) {
    state = {phase:'switching', timerStates:timers()};
    save(state);
  }
  requireCondition(state.phase === 'switching', 'UNKNOWN_MAINTENANCE_PHASE');
  try {
    await pause();
  } catch (error) {
    // On first entry the current deployment has not been stopped or changed.
    if (!prior) await restoreTimers(state.timerStates);
    throw error;
  }
  await stop();
  await validate('switching');
  replacePointer(...appEntry);
  replacePointer(...frontendEntry);
  await restoreWeb();
  await start();
  await check();
  await restoreTimers(state.timerStates);
  save({...state,phase:'verified'});
}

export function assertMaintenanceStoppedApi(phase, status, pid) {
  // A broken candidate may already be down on the first manual reversal.
  requireCondition(phase !== 'verified' && ['inactive','failed'].includes(status) && pid === '0', 'UNEXPECTED_API_STATE');
}

async function adventureMaintenance(selection, releaseId, receiptSha) {
  requireCondition(new RegExp('^' + selection.backendCommit.slice(0,12) + '-[0-9]{17}$').test(releaseId) &&
    /^[0-9a-f]{64}$/.test(receiptSha), 'INVALID_MAINTENANCE_SELECTION');
  const release = join(root,'releases',releaseId), fallback = release + '-rollback';
  const stage = join(root,'deployments',releaseId), dist = join(release,'dist'), recovery = release + '-frontend-recovery';
  const receipt = join(stage,'deployment.json'), journal = join(stage,'maintenance.json');
  const protectedFile = path => {
    const st = lstatSync(path);
    requireCondition(st.isFile() && st.uid === 0 && !(st.mode & 0o077), 'MAINTENANCE_RECORD_PERMISSIONS');
    return readFileSync(path);
  };
  const raw = protectedFile(receipt);
  requireCondition(manifestDigest(raw) === receiptSha, 'MAINTENANCE_RECEIPT_CHANGED');
  const d = JSON.parse(raw);
  requireCondition(d.releaseId === releaseId && d.phase === 'gameplay-live' && d.adventurePlanSha256 === selection.planSha256 &&
    d.targetSchema === SCHEMA_VERSION && d.backendCommit === selection.backendCommit && d.frontendCommit === selection.build.frontendCommit &&
    d.previousFrontendManifestSha256 === adventurePrior.frontendManifest, 'UNEXPECTED_COMPLETED_RELEASE');
  requireCondition(realpathSync(stage) === join(canonicalRoot,'deployments',releaseId) &&
    [stage,join(root,'deployments')].every(path=>{const st=lstatSync(path);return st.isDirectory() && st.uid === 0 && !(st.mode & 0o022);}),
    'MAINTENANCE_RECORD_DIRECTORY_CHANGED');
  for (const target of [release,fallback,dist,recovery]) {
    requireCondition(lstatSync(target).isDirectory() && realpathSync(target) === join(canonicalRoot,target.slice(root.length)),
      'MAINTENANCE_TARGET_PATH_CHANGED');
  }
  const seal = d.maintenance;
  const configPaths = [webFile,dropin(webUnit)];
  requireCondition(seal && d.files.length === 2 && seal.configs.length === 2, 'MISSING_MAINTENANCE_EVIDENCE');
  for (const [i, path] of configPaths.entries()) {
    const file = d.files[i];
    requireCondition(file.path === path && seal.configs[i].path === path &&
      (file.absent ? seal.configs[i].prior === null :
        file.saved === join(stage,'config-' + i) && manifestDigest(protectedFile(file.saved)) === seal.configs[i].prior), 'SAVED_WEB_BINDING_CHANGED');
  }
  const identity = {dev:BigInt(d.databaseDevice),ino:BigInt(d.databaseInode)};
  const schedules = [mailTimer,recoveryTimer,backupTimer];
  const prior = existsSync(journal) ? JSON.parse(protectedFile(journal)) : null;
  requireCondition(!prior || (prior.receiptSha === receiptSha && ['verified','switching'].includes(prior.phase) &&
    schedules.every(unit => typeof prior.timerStates?.[unit] === 'boolean')), 'MAINTENANCE_JOURNAL_CHANGED');
  const stateOfApi = () => property(apiUnit,'ActiveState');
  const validate = phase => {
    requireCondition(realpathSync(root) === canonicalRoot && mountedUuid(root) === ssdUuid &&
      realpathSync(database) === join(canonicalRoot,'data/staging.db') &&
      mountedUuid(database) === ssdUuid && sameFile(statSync(database,{bigint:true}),identity) &&
      databaseVersion(database) === SCHEMA_VERSION, 'MAINTENANCE_DATABASE_CHANGED');
    for (const [name,accepted] of [[app,phase === 'verified' ? [fallback] : phase ? [release,fallback] : [release]],
      [frontend,phase === 'verified' ? [recovery] : phase ? [dist,recovery] : [dist]]]) {
      requireCondition(lstatSync(name).isSymbolicLink() && accepted.some(target => realpathSync(name) === realpathSync(target)), 'MAINTENANCE_POINTER_CHANGED');
    }
    requireCondition(appCodeDigest(release,false) === seal.candidateCode && appCodeDigest(fallback,true) === seal.recoveryCode &&
      inventoryDigest(publicFiles(dist)) === seal.candidateFiles && inventoryDigest(publicFiles(recovery)) === seal.recoveryFiles,
      'MAINTENANCE_TARGET_CHANGED');
    for (const item of seal.configs) {
      const st = lstatSync(item.path,{throwIfNoEntry:false});
      requireCondition(!st || (st.isFile() && st.uid === 0), 'WEB_BINDING_TYPE_CHANGED');
      const current = st ? manifestDigest(readFileSync(item.path)) : null;
      const permitted = phase === 'verified' ? [item.prior] : phase ? [item.candidate,item.prior] : [item.candidate];
      requireCondition(permitted.includes(current), 'WEB_BINDING_CHANGED');
    }
    const status = stateOfApi();
    if (status === 'active') {
      const api = processInfo(apiUnit);
      requireCondition(realpathSync(join(api.base,'cwd')) === realpathSync(app) &&
        environment(api).ELDRITCH_DB === database, 'MAINTENANCE_RUNNING_API_CHANGED');
      checkServiceDatabase(api,identity);
    } else assertMaintenanceStoppedApi(phase,status,property(apiUnit,'MainPID'));
  };
  const check = () => retryCheck(async () => {
    validate('verified');
    requireCondition(active(apiUnit) && active(webUnit), 'MAINTENANCE_SERVICES_UNAVAILABLE');
    await request('http://127.0.0.1:3102/api/health',{json:value=>value.status === 'online'});
    for (const base of ['http://127.0.0.1:8081',origin]) {
      await request(base + '/api/health',{json:value=>value.status === 'online'});
      await request(base + '/api/auth/me',{json:value=>value.user === null});
      await verifyFrontendDelivery(base,seal.delivery,releaseId + '-maintenance');
    }
  });
  return enterAdventureMaintenance({
    prior, save:value => writeAtomic(journal,JSON.stringify({...value,receiptSha}) + '\n'), validate,
    timers:() => Object.fromEntries(schedules.map(unit=>[unit,active(unit)])),
    pause: async () => {
      command('systemctl',['stop',...schedules]);
      for (const unit of [mailUnit,'eldritch-production-healthcheck.service','eldritch-production-backup.service']) await waitIdle(unit);
    },
    restoreTimers:timerStates=>resumeTimers({gameplayOnly:true,timerStates}),
    stop:()=>command('systemctl',['stop',webUnit,apiUnit]), start:()=>{command('systemctl',['daemon-reload']);command('systemctl',['start',apiUnit,webUnit]);},
    appEntry:[app,release,fallback], frontendEntry:[frontend,dist,recovery], restoreWeb:()=>restoreFiles(d.files), check
  });
}

function protectedAdventureInput(folder) {
  for (let path=folder; ;path=dirname(path)) {
    const st = lstatSync(path);
    requireCondition(st.isDirectory() && st.uid === 0 && !(st.mode & 0o022), 'USE_PROTECTED_ROOT_OWNED_BUNDLE');
    if (dirname(path) === path) break;
  }
  function visit(directory) {
    for (const entry of readdirSync(directory,{withFileTypes:true})) {
      const path = join(directory,entry.name), st = lstatSync(path);
      requireCondition((st.isDirectory() || st.isFile()) && st.uid===0 && !(st.mode & 0o022), 'UNTRUSTED_ADVENTURE_BUNDLE');
      if (st.isDirectory()) visit(path);
    }
  }
  visit(folder);
}

async function main(args) {
  if (args.length === 0) return rollout();
  if (args[0] === '--adventure-maintenance') requireCondition(false,'THIS_RELEASE_IS_FORWARD_ONLY');
  if (args.length === 3 && args[0] === '--resume-adventure-release') {
    requireCondition(process.getuid()===0,'RUN_AS_ROOT');
    protectedAdventureInput(dirname(source));
    const selection=selectAdventureRelease(dirname(source),args[1]);
    return withFrontendLock(join(canonicalRoot,'.frontend-rollout.lock'),0,()=>finishAdventureForward(selection,args[2]));
  }
  if (args.length === 2 && args[0] === '--adventure-release') {
    requireCondition(process.getuid() === 0, 'RUN_AS_ROOT');
    protectedAdventureInput(dirname(source));
    const selection = selectAdventureRelease(dirname(source),args[1]);
    return withFrontendLock(join(canonicalRoot,'.frontend-rollout.lock'),0,()=>rollout(selection.build,selection));
  }
  if (args.length === 2 && args[0] === '--check-adventure-release') {
    const selection = selectAdventureRelease(dirname(source),args[1]);
    console.log(JSON.stringify({backendCommit:selection.backendCommit,operatorCommit:selection.operatorCommit,
      frontendCommit:selection.build.frontendCommit,buildFiles:selection.build.files.size,planSha256:selection.planSha256}));
    return;
  }
  if (args.length === 4 && args[0] === '--gameplay-only') {
    const build = selectFrontendArtifact(args[1], args[2], args[3]);
    return withFrontendLock(join(canonicalRoot, '.frontend-rollout.lock'), 0, () => rollout(build));
  }
  if ((args.length === 3 || args.length === 5) && args[0] === '--database-phase') {
    const identity = args.length === 5 ? {dev:BigInt(args[3]), ino:BigInt(args[4])} : undefined;
    console.log(JSON.stringify(await migrateWithBackup(args[1], args[2], identity)));
    return;
  }
  requireCondition(false, 'UNKNOWN_ROLLOUT_ACTION');
}

if (process.argv[1] && existsSync(process.argv[1]) && realpathSync(fileURLToPath(import.meta.url)) === realpathSync(process.argv[1])) {
  main(process.argv.slice(2)).catch(error => {
    console.error('Upgrade stopped during ' + phase + ': ' + (error.safeCode || 'CHECK_FAILED') + '.');
    process.exitCode = 1;
  });
}
