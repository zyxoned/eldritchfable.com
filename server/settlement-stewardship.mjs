import { GameError } from './character-control.mjs';
import { SETTLEMENT_CHARTERS, charterForRoom, charterForResident } from '../shared/settlement-charters.mjs';

const protectionMs = 120000;
const investment = 8;
const woodCost = 2;
const stoneCost = 1;
const unavailable = message => new GameError(message, 409, 'STEWARDSHIP_UNAVAILABLE');

function matchesCommand(expected, supplied) {
  return supplied && typeof supplied === 'object' && !Array.isArray(supplied)
    && Object.keys(expected).length === Object.keys(supplied).length
    && Object.keys(expected).every(key => Object.hasOwn(supplied, key) && supplied[key] === expected[key]);
}

export function createSettlementStewardship(db, markOwner) {
  const holder = db.prepare(`SELECT s.*,h.name FROM game_settlement_stewardships s
    JOIN game_characters h ON h.id=s.holder_id WHERE s.realm_id=? AND s.settlement_id=?`);
  const endorsements = db.prepare(`SELECT resident_id FROM game_settlement_backers
    WHERE realm_id=? AND settlement_id=? AND character_id=? AND term=? ORDER BY resident_id`);
  const sign = db.prepare(`INSERT INTO game_settlement_backers(realm_id,settlement_id,character_id,resident_id,term)
    VALUES(?,?,?,?,?) ON CONFLICT(realm_id,settlement_id,character_id,resident_id)
    DO UPDATE SET term=excluded.term WHERE term<excluded.term`);
  // A military petition cites the existing sealed combat settlement. Kills, HP,
  // an account-wide counter or the identity of the last attacker cannot certify one.
  const victory = db.prepare(`SELECT 1 FROM encounter_settled_heroes h
    JOIN encounter_generations g ON g.id=h.encounter_id
    JOIN game_scenes s ON s.id=g.scene_id AND s.realm_id=g.realm_id
    WHERE h.character_id=$hero AND g.realm_id=$realm AND s.region_id=$region
      AND s.kind='outdoor' AND g.rule='road' AND g.settled_at>$after
      AND g.enemy_id IN (SELECT value FROM json_each($enemyIds)) LIMIT 1`);
  const purse = db.prepare('SELECT marks FROM game_trade_purses WHERE hero_id=?');
  const supply = db.prepare('SELECT quantity FROM game_materials WHERE character_id=? AND material_id=?');
  const spend = db.prepare('UPDATE game_trade_purses SET marks=marks-? WHERE hero_id=? AND marks>=?');
  const consume = db.prepare(`UPDATE game_materials SET quantity=quantity-?
    WHERE character_id=? AND material_id=? AND quantity>=?`);
  const install = db.prepare(`INSERT INTO game_settlement_stewardships
    (realm_id,settlement_id,holder_id,path,term,revision,claimed_at,protected_until)
    VALUES(?,?,?,?,1,1,?,?) ON CONFLICT(realm_id,settlement_id) DO UPDATE SET
      holder_id=excluded.holder_id,path=excluded.path,term=term+1,revision=revision+1,
      claimed_at=excluded.claimed_at,protected_until=excluded.protected_until
    WHERE revision=? AND holder_id!=excluded.holder_id AND protected_until<=excluded.claimed_at`);
  const build = db.prepare(`UPDATE game_settlement_stewardships SET grown=1,revision=revision+1
    WHERE realm_id=? AND settlement_id=? AND holder_id=? AND revision=? AND grown=0`);
  const setCourse = db.prepare(`UPDATE game_settlement_stewardships SET course=?,course_term=term,revision=revision+1
    WHERE realm_id=? AND settlement_id=? AND holder_id=? AND revision=? AND course_term!=term AND grown=1`);
  const marketObservers = db.prepare(`SELECT seat.user_id FROM game_world_seats seat
    JOIN game_world_instances i ON i.id=seat.instance_id WHERE i.realm_id=? AND seat.expires_at>?`);
  const roomObservers = db.prepare(`SELECT seat.user_id FROM town_room_visits v
    JOIN game_world_seats seat ON seat.character_id=v.character_id JOIN game_scenes s ON s.id=v.scene_id
    WHERE v.building_id=? AND s.realm_id=? AND seat.expires_at>?`);
  const due = db.prepare('SELECT realm_id,settlement_id FROM game_settlement_stewardships WHERE protected_until>0 AND protected_until<=?');
  const endProtection = db.prepare(`UPDATE game_settlement_stewardships SET protected_until=0
    WHERE realm_id=? AND settlement_id=? AND protected_until>0 AND protected_until<=?`);
  const deadline = db.prepare('SELECT min(protected_until) AS time FROM game_settlement_stewardships WHERE protected_until>0');

  function endorse(actor, realm, residentId) {
    const charter = charterForResident(residentId);
    if (!charter) return null;
    const settlementId = charter.id;
    const term = holder.get(realm, settlementId)?.term ?? 0;
    if (!sign.run(realm, settlementId, actor.id, residentId, term).changes) return null;
    markOwner(actor.user_id);
    return charter.shortName;
  }

  function view(actor, realm, room, time) {
    const charter = charterForRoom(room);
    if (!charter) return null;
    const settlementId = charter.id;
    const settlement = holder.get(realm, settlementId);
    const term = settlement?.term ?? 0;
    const revision = settlement?.revision ?? 0;
    const backers = endorsements.all(realm, settlementId, actor.id, term).map(row => row.resident_id);
    const won = Boolean(victory.get({ hero: actor.id, realm, region: charter.defenseRegionId,
      enemyIds: JSON.stringify(charter.enemyIds), after: settlement?.claimed_at ?? -1 }));
    const marks = purse.get(actor.id)?.marks ?? 0;
    const wood = supply.get(actor.id, 'fallen-wood')?.quantity ?? 0;
    const stone = supply.get(actor.id, 'brookstone')?.quantity ?? 0;
    const grown = Boolean(settlement?.grown);
    const isHolder = settlement?.holder_id === actor.id;
    const protectedUntil = settlement?.protected_until ?? 0;
    const actions = [];
    const add = (label, command) => actions.push({ label, command: { ...command, settlementId, revision } });
    if (!isHolder && time >= protectedUntil) {
      if (backers.length >= 2) add('Claim with local backing', { action: 'claim', path: 'political' });
      if (marks >= investment) add('Invest 8 trade marks', { action: 'claim', path: 'economic' });
      if (won) add('Claim as road defender', { action: 'claim', path: 'military' });
    }
    if (isHolder && !grown && wood >= woodCost && stone >= stoneCost)
      add(`Build the ${charter.growthName}`, { action: 'grow' });
    if (isHolder && grown && settlement.course_term !== term) {
      add(`Open ${charter.goodName} trade`, { action: 'course', course: 'open' });
      add(`Reserve ${charter.goodName} for local trade`, { action: 'course', course: 'local' });
    }
    return { settlementId, revision, term, holderName: settlement?.name ?? null, isHolder,
      claimedBy: settlement?.path ?? null, protectedUntil, grown, course: settlement?.course ?? null,
      backers, victory: won, marks, wood, stone, actions };
  }

  function act(actor, realm, room, command, time) {
    if (!db.isTransaction) throw Error('Stewardship requires a write transaction');
    const charter = charterForRoom(room);
    if (!charter) throw unavailable('Enter a settlement register to petition.');
    const settlementId = charter.id;
    // Previously issued Waystone commands predate the settlement discriminator.
    const supplied = settlementId === 'waystone' && command && typeof command === 'object'
        && !Array.isArray(command) && !Object.hasOwn(command, 'settlementId')
      ? { ...command, settlementId } : command;
    const current = view(actor, realm, room, time);
    if (!current.actions.some(option => matchesCommand(option.command, supplied)))
      throw unavailable(`The petition or register changed. Read the current terms at ${charter.name}.`);
    const revision = current.revision;
    let changes, notice;
    if (command.action === 'claim') {
      if (command.path === 'economic' && !spend.run(investment, actor.id, investment).changes)
        throw unavailable('Earn eight trade marks before investing.');
      changes = install.run(realm, settlementId, actor.id, command.path, time, time + protectionMs, revision).changes;
      notice = `You hold ${charter.name}.`;
    } else if (command.action === 'grow') {
      if (!consume.run(woodCost, actor.id, 'fallen-wood', woodCost).changes
          || !consume.run(stoneCost, actor.id, 'brookstone', stoneCost).changes)
        throw unavailable(`Bring two fallen wood and one brookstone for the ${charter.growthName}.`);
      changes = build.run(realm, settlementId, actor.id, revision).changes;
      notice = `The ${charter.growthName} is built.`;
    } else {
      changes = setCourse.run(command.course, realm, settlementId, actor.id, revision).changes;
      notice = command.course === 'open' ? `${charter.shortName} opens its ${charter.goodName} trade.`
        : `${charter.shortName} reserves ${charter.goodName} for its local market.`;
    }
    if (changes !== 1) throw unavailable('Another steward changed the register.');
    const observers = command.action === 'claim'
      ? roomObservers.all(room, realm, time) : marketObservers.all(realm, time);
    for (const observer of observers) markOwner(observer.user_id);
    markOwner(actor.user_id);
    return notice;
  }

  function maintenance(time) {
    for (const { realm_id: realm, settlement_id: settlementId } of due.all(time)) {
      endProtection.run(realm, settlementId, time);
      const room = SETTLEMENT_CHARTERS[settlementId].roomId;
      for (const observer of roomObservers.all(room, realm, time)) markOwner(observer.user_id);
    }
  }

  return { endorse, view, act, maintenance, nextDeadline: () => deadline.get().time };
}
