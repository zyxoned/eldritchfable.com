import { randomUUID } from 'node:crypto';
import { GameError, staleControl } from './character-control.mjs';
import { digest } from './database.mjs';
import { inviteFor } from './world-instances.mjs';

const DAY = 24 * 60 * 60 * 1000;
const LIMIT = 7;
const displayName = /^[A-Za-z0-9 _-]{2,16}$/;

function source(state) {
  return digest(JSON.stringify(state.context));
}

function assertHero(state, input) {
  if (state.visiting || (state.held && !state.canControl)) {
    throw new GameError('Use your ordinary character in the session that holds the controls.', 409, 'CONTROL_HELD');
  }
  if (!state.hero || input.characterId !== state.hero.id || input.source !== source(state)) throw staleControl();
}

function unavailable() {
  return new GameError('That invitation is unavailable or has expired.', 409, 'INVITATION_UNAVAILABLE');
}

export function createFriendInvitations(db, invitationDestination) {
  function destination(hostId, userId, time) {
    const host = db.prepare("SELECT c.id,c.party_id FROM game_characters c JOIN game_parties p ON p.id=c.party_id WHERE c.id=? AND p.mode='open'").get(hostId);
    const token = host && inviteFor(db, host);
    if (!token) return null;
    try {
      invitationDestination(token, { id:host.party_id, mode:'open' }, userId, time);
      return {partyId:host.party_id, inviteTarget:token};
    } catch (error) {
      if (error instanceof GameError) return null;
      throw error;
    }
  }

  function list(state, time) {
    const hero = state.hero;
    if (!hero || state.visiting || (state.held && !state.canControl)) {
      return { characterId:hero?.id ?? null, source:null, incoming:[], sent:[] };
    }
    const incoming = db.prepare(`SELECT i.id,i.host_id,h.name,i.status,i.expires_at AS expiresAt
      FROM game_friend_invitations i JOIN game_characters h ON h.id=i.host_id
      WHERE i.friend_id=? AND i.status IN ('pending','accepted') AND i.expires_at>?
      ORDER BY i.expires_at DESC,i.id LIMIT 64`).all(hero.id,time).map(row => ({
        id:row.id, name:row.name, status:row.status, expiresAt:row.expiresAt,
        ready:row.status === 'accepted' && Boolean(destination(row.host_id,hero.user_id,time)),
      }));
    const sent = db.prepare(`SELECT c.name,i.status,i.expires_at AS expiresAt FROM game_friend_invitations i
      JOIN game_characters c ON c.id=i.friend_id WHERE i.host_id=? AND i.expires_at>? ORDER BY c.name`).all(hero.id,time);
    return {characterId:hero.id, source:source(state), incoming, sent};
  }

  function send(hero, names, time) {
    if (!Array.isArray(names) || !names.length || names.length>LIMIT) {
      throw new GameError('Enter one to seven friend display names.',400,'INVITE_LIMIT');
    }
    const trimmed = names.map(name => typeof name === 'string' ? name.trim() : '');
    if (trimmed.some(name => !displayName.test(name)) || new Set(trimmed.map(name=>name.toLowerCase())).size !== names.length) {
      throw new GameError('Use distinct character names of 2–16 letters, numbers, spaces, dashes or underscores.',400,'INVITE_NAMES');
    }
    const find = db.prepare(`SELECT c.id,c.user_id FROM game_characters c JOIN account_users a ON a.id=c.user_id
      WHERE c.name=? COLLATE NOCASE AND a.email_verified_at IS NOT NULL AND a.disabled_at IS NULL`);
    const friends = trimmed.map(name => find.get(name));
    if (friends.some(friend=>!friend)) throw new GameError('Check the exact display name of each saved character.',400,'INVITE_NAMES');
    if (friends.some(friend=>friend.user_id===hero.user_id) || new Set(friends.map(friend=>friend.user_id)).size!==friends.length) {
      throw new GameError('Invite different friends, once each. Your own characters cannot join as friends.',400,'INVITE_DUPLICATE');
    }
    db.prepare('DELETE FROM game_friend_invitations WHERE expires_at<=?').run(time);
    const sent = db.prepare('SELECT friend_id,friend_user_id FROM game_friend_invitations WHERE host_id=?').all(hero.id);
    const existing = new Map(sent.map(row=>[row.friend_user_id,row.friend_id]));
    if (friends.some(friend=>existing.has(friend.user_id) && existing.get(friend.user_id)!==friend.id)) {
      throw new GameError('One of these friends already has an invitation.',409,'INVITE_DUPLICATE');
    }
    const fresh = friends.filter(friend=>!existing.has(friend.user_id));
    if (existing.size + fresh.length > LIMIT) throw new GameError('You can invite seven friends per adventure invitation window.',409,'INVITE_LIMIT');
    const insert = db.prepare("INSERT INTO game_friend_invitations(id,host_id,friend_id,friend_user_id,status,expires_at) VALUES(?,?,?,?,'pending',?)");
    const inboxSize = db.prepare("SELECT count(*) AS n FROM game_friend_invitations WHERE friend_id=? AND status IN ('pending','accepted')");
    for (const friend of fresh) {
      if (inboxSize.get(friend.id).n >= 64) throw new GameError('One of these friends cannot receive another invitation yet.',409,'INBOX_FULL');
      insert.run(randomUUID(),hero.id,friend.id,friend.user_id,time+DAY);
    }
  }

  function respond(state,input,time) {
    assertHero(state,input);
    if (input.action === 'send') return send(state.hero,input.names,time);
    if (!['accept','decline'].includes(input.action) || typeof input.invitationId !== 'string') throw unavailable();
    const row = db.prepare('SELECT status FROM game_friend_invitations WHERE id=? AND friend_id=? AND expires_at>?')
      .get(input.invitationId,state.hero.id,time);
    const status = input.action === 'accept' ? 'accepted' : 'declined';
    if (row?.status === status) return;
    if (!row || (row.status !== 'pending' && !(row.status === 'accepted' && status === 'declined'))) throw unavailable();
    db.prepare('UPDATE game_friend_invitations SET status=? WHERE id=?').run(status,input.invitationId);
  }

  // Called inside the ordinary admission transaction. The receipt, seats and
  // invitation are committed together, including when competing for the last seat.
  function admit(state,input,time) {
    assertHero(state,input);
    if (typeof input.friendInvitationId !== 'string') throw unavailable();
    const row = db.prepare("SELECT host_id FROM game_friend_invitations WHERE id=? AND friend_id=? AND status='accepted' AND expires_at>?")
      .get(input.friendInvitationId,state.hero.id,time);
    if (!row) throw unavailable();
    const target = destination(row.host_id,state.hero.user_id,time);
    if (!target) throw new GameError('Wait for your friend to enter a shared world, then try again.',409,'HOST_NOT_READY');
    db.prepare("UPDATE game_friend_invitations SET status='joined' WHERE id=?").run(input.friendInvitationId);
    return { requestId:input.requestId, context:state.context, invitation:true, ...target,
      name:state.hero.name, heroClass:state.hero.hero_class, mode:'open' };
  }

  return {list,respond,admit};
}
