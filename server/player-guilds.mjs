import { randomUUID } from 'node:crypto';
import { GameError } from './character-control.mjs';

const hall = 'drovers-hall';
const rankOrder = "CASE m.rank WHEN 'leader' THEN 0 WHEN 'officer' THEN 1 ELSE 2 END";
const official = member => member?.rank === 'leader' || member?.rank === 'officer';
const denied = message => new GameError(message,409,'GUILD_UNAVAILABLE');

export function createPlayerGuilds(db,markOwner) {
  const memberByHero = db.prepare(`SELECT g.id,g.name,g.commissioned_at,m.rank FROM game_guild_members m
    JOIN game_guilds g ON g.id=m.guild_id WHERE m.character_id=?`);
  const roster = db.prepare(`SELECT c.name,m.rank FROM game_guild_members m JOIN game_characters c ON c.id=m.character_id
    WHERE m.guild_id=? ORDER BY ${rankOrder},m.joined_at,c.name COLLATE NOCASE`);
  const inbox = db.prepare(`SELECT i.id,g.name AS guildName,c.name AS inviter FROM game_guild_invitations i
    JOIN game_guilds g ON g.id=i.guild_id JOIN game_characters c ON c.id=i.inviter_id
    WHERE recipient_id=? ORDER BY i.created_at,g.name`);
  const directory = db.prepare(`SELECT g.name,
    (SELECT count(*) FROM game_guild_members m WHERE m.guild_id=g.id) AS members,
    (SELECT count(*) FROM game_guild_quarry_clears q WHERE q.guild_id=g.id) AS clears
    FROM game_guilds g ORDER BY clears DESC,g.name`);
  const counts = db.prepare(`SELECT
    (SELECT count(*) FROM game_guild_quarry_clears WHERE guild_id=$guild) AS clears,
    (SELECT count(*) FROM game_guild_quarry_contributors WHERE guild_id=$guild AND character_id=$hero) AS personalClears`);
  const personalHonors=db.prepare(`SELECT g.name,count(*) AS clears FROM game_guild_quarry_contributors p
    JOIN game_guilds g ON g.id=p.guild_id WHERE p.character_id=? GROUP BY g.id ORDER BY g.name`);
  const hasPennant=db.prepare('SELECT 1 FROM game_guild_quarry_clears WHERE guild_id=? LIMIT 1');
  const lastContributors = db.prepare(`SELECT c.name FROM game_guild_quarry_contributors p JOIN game_characters c ON c.id=p.character_id
    WHERE p.guild_id=? AND p.run_id=(SELECT run_id FROM game_guild_quarry_clears WHERE guild_id=?
      ORDER BY cleared_at DESC,run_id LIMIT 1) ORDER BY c.name COLLATE NOCASE`);
  const sent = db.prepare(`SELECT c.name FROM game_guild_invitations i JOIN game_characters c ON c.id=i.recipient_id
    WHERE i.guild_id=? ORDER BY c.name COLLATE NOCASE`);
  const participants = db.prepare(`SELECT c.user_id FROM game_characters c JOIN game_guild_members m ON m.character_id=c.id WHERE m.guild_id=?
    UNION SELECT c.user_id FROM game_characters c JOIN game_guild_invitations i ON i.recipient_id=c.id WHERE i.guild_id=?`);
  const hallVisitors = db.prepare(`SELECT DISTINCT c.user_id FROM town_room_visits v JOIN game_characters c ON v.character_id=c.id
    WHERE v.building_id=?`);
  const findHero = db.prepare(`SELECT c.id,c.user_id,c.name FROM game_characters c JOIN account_users u ON u.id=c.user_id
    WHERE c.name=? COLLATE NOCASE AND u.email_verified_at IS NOT NULL AND u.disabled_at IS NULL`);
  const addMember = db.prepare('INSERT INTO game_guild_members(character_id,guild_id,rank,joined_at) VALUES(?,?,?,?)');
  function notifyGuild(id) {
    for (const {user_id} of participants.all(id,id)) markOwner(user_id);
  }
  function notifyHall() {
    for (const {user_id} of hallVisitors.all(hall)) markOwner(user_id);
  }
  function view(heroId,room) {
    const atHall = room===hall, member=memberByHero.get(heroId);
    let charter=null;
    if (member) {
      const {id,name,rank}=member;
      const progress=counts.get({guild:id,hero:heroId});
      charter={id,name,rank,roster:roster.all(id),commissioned:member.commissioned_at!==null,...progress,
        lastClear:progress.clears ? {contributors:lastContributors.all(id,id).map(row=>row.name)} : null,
        pendingInvites:official(member) ? sent.all(id).map(row=>row.name) : []};
    }
    return {atHall,charter,invitations:inbox.all(heroId),honors:personalHonors.all(heroId),directory:atHall ? directory.all() : []};
  }
  function clearInbox(heroId) {
    for (const {guild_id} of db.prepare('SELECT guild_id FROM game_guild_invitations WHERE recipient_id=?').all(heroId)) notifyGuild(guild_id);
    db.prepare('DELETE FROM game_guild_invitations WHERE recipient_id=?').run(heroId);
  }
  function act(hero,room,command,time) {
    if (!command || typeof command!=='object' || Array.isArray(command)) throw denied('Choose a guild action.');
    const member=memberByHero.get(hero.id);
    if (command.action==='create') {
      if (room!==hall || member) throw denied('Sign a new charter in Teamsters’ Hall with an unaffiliated character.');
      const name=typeof command.name==='string' ? command.name.trim().replace(/\s+/g,' ') : '';
      if (!/^[A-Za-z0-9][A-Za-z0-9 '’-]{1,30}[A-Za-z0-9]$/.test(name))
        throw denied('Choose a guild name of 3 to 32 letters, digits, spaces, dashes or apostrophes.');
      if (db.prepare('SELECT 1 FROM game_guilds WHERE name=?').get(name)) throw denied('That guild name is already registered.');
      const id=randomUUID();
      clearInbox(hero.id);
      db.prepare('INSERT INTO game_guilds(id,name,created_at) VALUES(?,?,?)').run(id,name,time);
      addMember.run(hero.id,id,'leader',time); markOwner(hero.user_id); notifyHall();
      return name+' is entered in the guild register.';
    }
    if (command.action==='accept' || command.action==='decline') {
      const invite = typeof command.invitationId==='string' && db.prepare(
        'SELECT id,guild_id FROM game_guild_invitations WHERE id=? AND recipient_id=?').get(command.invitationId,hero.id);
      if (!invite || member) throw denied('That invitation is unavailable to this character.');
      notifyGuild(invite.guild_id);
      if(command.action==='decline') {
        db.prepare('DELETE FROM game_guild_invitations WHERE id=?').run(invite.id);
        markOwner(hero.user_id); return 'Guild invitation declined.';
      }
      clearInbox(hero.id); addMember.run(hero.id,invite.guild_id,'member',time);
      markOwner(hero.user_id); notifyHall(); return 'Your name has been added to the charter.';
    }
    if (!member || member.id!==command.guildId) throw denied('Open your current guild charter.');
    const id=member.id;
    if (command.action==='invite') {
      if (!official(member)) throw denied('An officer or guild leader must issue the invitation.');
      const target=typeof command.name==='string' && findHero.get(command.name.trim());
      if (!target || target.user_id===hero.user_id || memberByHero.get(target.id))
        throw denied('Choose the display name of another unaffiliated adventurer.');
      db.prepare(`INSERT INTO game_guild_invitations(id,guild_id,recipient_id,inviter_id,created_at) VALUES(?,?,?,?,?)
        ON CONFLICT(recipient_id,guild_id) DO NOTHING`).run(randomUUID(),id,target.id,hero.id,time);
      notifyGuild(id); return 'Invitation recorded for '+target.name+'.';
    }
    if (command.action==='rank') {
      if (member.rank!=='leader' || !['member','officer'].includes(command.rank)) throw denied('Only the leader may appoint or relieve an officer.');
      const target=typeof command.name==='string' && findHero.get(command.name.trim());
      if (!target || target.id===hero.id || memberByHero.get(target.id)?.id!==id)
        throw denied('Choose another member from this charter.');
      notifyGuild(id);
      db.prepare('UPDATE game_guild_members SET rank=? WHERE character_id=? AND guild_id=?').run(command.rank,target.id,id);
      if(command.rank==='member') db.prepare('DELETE FROM game_guild_invitations WHERE inviter_id=?').run(target.id);
      return target.name+' now serves as '+command.rank+'.';
    }
    if (command.action==='commission') {
      if (!official(member) || room!==hall) throw denied('An officer or leader can take the road commission at Teamsters’ Hall.');
      db.prepare('UPDATE game_guilds SET commissioned_at=coalesce(commissioned_at,?) WHERE id=?').run(time,id);
      notifyGuild(id); return 'The hall commissioned your guild to clear the Resonant Gate together.';
    }
    if (command.action==='leave') {
      notifyGuild(id);
      db.prepare('DELETE FROM game_guild_members WHERE character_id=? AND guild_id=?').run(hero.id,id);
      let notice='You left the guild.';
      if(member.rank==='leader') {
        const successor=db.prepare(`SELECT m.character_id,c.name FROM game_guild_members m JOIN game_characters c ON c.id=m.character_id
          WHERE m.guild_id=? ORDER BY ${rankOrder},m.joined_at,m.character_id LIMIT 1`).get(id);
        if (successor) {
          db.prepare("UPDATE game_guild_members SET rank='leader' WHERE character_id=?").run(successor.character_id);
          notice=successor.name+' now holds the charter.';
        } else if (hasPennant.get(id)) {
          // Keep earned honors in the hall and in former contributors’ journals.
          notice='The charter has closed. Its earned pennants remain in the hall.';
        } else {
          db.prepare('DELETE FROM game_guilds WHERE id=?').run(id);
          notice='The last member has left and the guild charter has closed.';
        }
      }
      notifyHall(); return notice;
    }
    throw denied('Choose an available guild action.');
  }
  const strike=db.prepare(`INSERT INTO game_guild_quarry_strikes(run_id,character_id,guild_id)
    SELECT ?,m.character_id,m.guild_id FROM game_guild_members m JOIN game_guilds g ON g.id=m.guild_id
    WHERE m.character_id=? AND g.commissioned_at IS NOT NULL ON CONFLICT DO NOTHING`);
  const hits=db.prepare(`SELECT s.character_id,s.guild_id,c.user_id FROM game_guild_quarry_strikes s
    JOIN game_characters c ON c.id=s.character_id WHERE s.run_id=?`);
  const clear=db.prepare('INSERT INTO game_guild_quarry_clears VALUES(?,?,?) ON CONFLICT DO NOTHING');
  const credit=db.prepare('INSERT INTO game_guild_quarry_contributors VALUES(?,?,?)');
  function gateCleared(runId,actors,time) {
    const active=new Set(actors.filter(actor=>actor.contributed).map(actor=>actor.id));
    const crews=new Map();
    for (const hit of hits.all(runId)) {
      if (!active.has(hit.character_id)) continue;
      if (!crews.has(hit.guild_id)) crews.set(hit.guild_id,[]);
      crews.get(hit.guild_id).push(hit);
    }
    for (const [guild,crew] of crews) {
      if (new Set(crew.map(member=>member.user_id)).size<2 || !clear.run(guild,runId,time).changes) continue;
      for (const member of crew) credit.run(guild,runId,member.character_id);
      notifyGuild(guild); notifyHall();
    }
    db.prepare('DELETE FROM game_guild_quarry_strikes WHERE run_id=?').run(runId);
  }
  return {view,act,gateCleared,recordStrike:(runId,heroId)=>strike.run(runId,heroId)};
}
