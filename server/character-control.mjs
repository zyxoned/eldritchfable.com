import { giveStarterKit } from './starter-onboarding.mjs';
import { randomUUID } from 'node:crypto';
import { characterById, listCharacters, selectedCharacter } from './characters.mjs';
import { APPEARANCE_OPTIONS, sanitizeAppearance } from '../shared/appearance-catalog.mjs';
import { PLAYER_CLASS_IDS } from '../shared/class-catalog.mjs';
import { regionById } from '../shared/world-catalog.mjs';
import { LEASE_MS, distance } from './game-rules.mjs';

export class GameError extends Error {
  constructor(message, status = 400, code = 'INVALID_ACTION') {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export function validAppearance(appearance) {
  const keys = Object.keys(APPEARANCE_OPTIONS);
  if (!appearance || typeof appearance !== 'object' || Array.isArray(appearance)
    || Object.keys(appearance).length !== keys.length
    || !keys.every(key => APPEARANCE_OPTIONS[key].some(option => option.id === appearance[key]))) {
    throw new GameError('Choose a valid value for every appearance option.', 400, 'INVALID_APPEARANCE');
  }
  return sanitizeAppearance(appearance);
}

export function characterIdentity(input) {
  const name = typeof input.name === 'string' ? input.name.trim() : '';
  if (!/^[a-zA-Z0-9 _-]{2,16}$/.test(name)) throw new GameError('Use 2–16 letters, numbers, spaces, dashes or underscores for your name.');
  if (!PLAYER_CLASS_IDS.includes(input.heroClass)) throw new GameError('Choose a regular character class.');
  return { name, heroClass: input.heroClass };
}

export function matchesContext(expected, current) {
  return expected && typeof expected === 'object' && !Array.isArray(expected)
    && Object.keys(expected).length === Object.keys(current).length && Object.keys(current).every(key => expected[key] === current[key]);
}

export function staleControl() {
  return new GameError('Your character or controls changed. Refresh before continuing.', 409, 'STALE_CONTEXT');
}

export function createCharacterControl(db, { adminCharacter, away, currentScope, location, position }) {
  const readControl = db.prepare('SELECT c.*,EXISTS(SELECT 1 FROM game_characters h WHERE h.user_id=c.user_id AND h.slot>1) AS has_alts,EXISTS(SELECT 1 FROM account_sessions s WHERE s.user_id=c.user_id AND s.token_hash=c.session_hash AND s.revoked_at IS NULL AND s.expires_at>?) AS valid_session FROM game_character_control c WHERE c.user_id=?');
  function describe(session, time) {
    const accountId = session.account.id;
    const control = readControl
      .get(new Date(time).toISOString(), accountId);
    const hero = selectedCharacter(db, accountId);
    const visitor = adminCharacter(accountId);
    const visiting = visitor?.active_until > time;
    const actor = visiting ? visitor : hero;
    const seated = actor?.active_until > time;
    // Schema 11 visitors already had a session-bound seat. Keep that authority
    // across migration without changing any historical controller record.
    const legacyVisit = !control?.session_hash && visiting;
    const held = Boolean(legacyVisit || (control?.valid_session && control.expires_at > time));
    const mine = (legacyVisit ? visitor.session_hash : control?.session_hash) === session.sessionHash;
    const canControl = held && mine && (!visiting || visitor.session_hash === session.sessionHash);
    const regionId = actor?.region_id ?? null;
    const place = actor && location(actor,seated,time);
    const context = { accountId, viewerId: session.viewerId, activeCharacterId: hero?.id ?? null,
      actorId: actor?.id ?? null, mode: visiting ? 'visitor' : seated ? 'ordinary' : hero ? 'unseated' : 'none',
      controlRevision: control?.revision ?? 0, partyId: seated ? actor.party_id : null, regionId,
      realmId: place?.realmId ?? null, instanceId: place?.instanceId ?? null, sceneId: seated ? place?.sceneId ?? null : null, transitionGeneration: place?.generation ?? null,
      scopeId: !actor ? null : visiting || place?.canonical ? 'region:' + regionId : currentScope(actor.id, regionId, time) };
    return { control, hero, actor, visiting, place, context, canControl, held, mine,
      showOwner: canControl || (!held && (!control?.session_hash || mine) && !visiting),
      legacy: !control?.has_alts && control?.legacy_context !== 0 && (!control?.session_hash || held) };
  }

  function assertSource(state, expected) {
    if (!matchesContext(expected, state.context)) throw staleControl();
  }

  function requireControl(state) {
    if (!state.canControl) throw new GameError(state.held ? 'Another session holds the controls.' : 'Re-enter the adventure to claim control.',
      409, state.held ? 'CONTROL_HELD' : 'SEAT_EXPIRED');
  }

  function bind(session, state, time, { takeover = false } = {}) {
    if (state.canControl && state.control?.session_hash && !takeover) return;
    if (state.held && !takeover) requireControl(state);
    const first = !state.control?.session_hash;
    db.prepare('INSERT INTO game_character_control(user_id,session_hash,expires_at,revision,legacy_context) VALUES(?,?,?,1,?) '
      + 'ON CONFLICT(user_id) DO UPDATE SET session_hash=excluded.session_hash,expires_at=excluded.expires_at,revision=revision+1,legacy_context=MIN(legacy_context,excluded.legacy_context)')
      .run(session.account.id, session.sessionHash, time + LEASE_MS, first && !takeover ? 1 : 0);
  }

  function eligibility(state, time) {
    const hero = state.hero;
    let reason = null;
    let retryAt = null;
    if (state.visiting) reason = 'END_VISIT';
    else if (hero?.hp <= 0) reason = 'DOWNED';
    else if (hero && !state.place?.canonical && away(hero.id)) reason = 'PRIVATE_ENCOUNTER';
    else if (hero) {
      const stamp = db.prepare('SELECT hostile_at FROM game_hostile_activity WHERE character_id=?').get(hero.id);
      const last = Math.max(stamp?.hostile_at || 0, hero.last_attack_at);
      const region = regionById(hero.region_id);
      const point = position(hero, time, state.place);
      if (last && time < last + 15000) { reason = 'RECENT_COMBAT'; retryAt = last + 15000; }
      else if (distance(point, region.spawn) > 2.5 || db.prepare('SELECT 1 FROM game_outside_camp WHERE character_id=?').get(hero.id)) reason = 'RETURN_TO_REFUGE';
    }
    return { eligible: !reason, reason, retryAt };
  }

  function createCharacter(session, state, input, time) {
    if (state.visiting) throw new GameError('End your support visit before creating a hero.', 409, 'END_VISIT');
    const accountId = session.account.id;
    const { name, heroClass } = characterIdentity(input);
    const appearance = validAppearance(input.appearance);
    if (input.slot !== undefined && input.starterKit === undefined) {
      throw new GameError('Choose one available starter kit.',400,'INVALID_STARTER_KIT');
    }
    const slots = listCharacters(db, accountId);
    if (slots.length >= 3) throw new GameError('All three character slots are occupied.', 409, 'SLOTS_FULL');
    if (db.prepare('SELECT 1 FROM game_characters WHERE name=?').get(name)) throw new GameError('That adventurer name is already in use. Choose another.');
    const slot = input.slot === undefined ? [1,2,3].find(value => !slots.some(hero => hero.slot === value)) : input.slot;
    if (![1,2,3].includes(slot)) throw new GameError('Choose a slot from one to three.',400,'INVALID_SLOT');
    if (slots.some(hero => hero.slot === slot)) throw new GameError('That character slot is occupied.',409,'SLOT_OCCUPIED');
    const id = randomUUID();
    db.prepare('INSERT INTO game_characters(user_id,id,slot,name,hero_class,appearance_json) VALUES(?,?,?,?,?,?)')
      .run(accountId, id, slot, name, heroClass, JSON.stringify(appearance));
    if (!slots.length) db.prepare('UPDATE game_character_control SET selected_character_id=? WHERE user_id=? AND selected_character_id IS NULL').run(id,accountId);
    giveStarterKit(db,{id,hero_class:heroClass},input.starterKit,time);
    db.prepare('UPDATE game_character_control SET revision=revision+1,legacy_context=0 WHERE user_id=?').run(accountId);
  }

  function activateCharacter(session, state, input, time) {
    const target = characterById(db, session.account.id, input.characterId);
    if (!target) throw new GameError('That character is unavailable.', 404, 'CHARACTER_UNAVAILABLE');
    if (state.visiting) throw new GameError('End your support visit first.', 409, 'END_VISIT');
    const same = target.id === state.hero?.id;
    if (!same) {
      if (state.held) requireControl(state);
      const safety = eligibility(state, time);
      if (!safety.eligible) throw new GameError('You cannot change heroes here.', 409, safety.reason);
      db.prepare('UPDATE game_character_control SET requires_join=1 WHERE user_id=?').run(session.account.id);
      if (state.hero) db.prepare('UPDATE game_characters SET active_until=0 WHERE id=?').run(state.hero.id);
      db.prepare('UPDATE game_characters SET active_until=0 WHERE id=?').run(target.id);
    }
    bind(session, state, time, { takeover: true });
    db.prepare('UPDATE game_character_control SET selected_character_id=? WHERE user_id=?').run(target.id, session.account.id);
    if (same && target.active_until > time) db.prepare('UPDATE game_characters SET active_until=? WHERE id=?').run(time + LEASE_MS, target.id);
  }

  return { describe, assertSource, requireControl, bind, eligibility, createCharacter, activateCharacter };
}
