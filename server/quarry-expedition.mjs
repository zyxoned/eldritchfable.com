import { randomInt, randomUUID } from 'node:crypto';
import { retainPreviousQuarryEvidence } from './realm-discovery.mjs';
import { sanitizeAppearance } from '../shared/appearance-catalog.mjs';
import { awardAdventure } from './adventure-progress.mjs';
import { ordinaryFrom, bindings } from './seat-eligibility.mjs';
import { registerDefinition, grantItem } from './item-instances.mjs';
import { equipmentView, changeEquipment } from './play-equipment.mjs';
import { getEquipmentDefinition } from '../shared/equipment-catalog.mjs';
import { characterLevel, incomingDamage, levelDamageBonus, outgoingDamage } from '../shared/character-development.mjs';
import { settleEquipmentArmor, settleEquipmentDamage } from './equipment-combat.mjs';
import { recordHostileActivity } from './characters.mjs';
import { roadScene, transitionScene } from './world-scenes.mjs';
import { motionLineClear, motionPathClear } from '../shared/bellhouse-motion.mjs';
import { TOWN_SITES } from '../shared/town-catalog.mjs';
import { CLASS_CATALOG } from '../shared/class-catalog.mjs';

// The freight site, local inhabitants and lift action share the same authored landing.
const ashLanding = TOWN_SITES.find(site => site.id === 'ash-landing');
export function nearAshLift(regionId, point) {
  return regionId === ashLanding.regionId && Math.hypot(point.x-ashLanding.x,point.y-ashLanding.y) <= 1.6
    && motionLineClear(regionId,point,ashLanding) && motionPathClear(regionId,point,ashLanding);
}

const notes = ['low', 'mid', 'high'];
const hpLimit = 72;
const bracerKey = 'hollowbell:resonant-bracer';
const titles = { market: 'Hollowbell Quarry Market', gate: 'Resonant Gate', deep: 'The Underdark' };
const near = (hero, x, y, radius = 1) => Math.max(Math.abs(hero.x - x), Math.abs(hero.y - y)) <= radius;

function tuneForNewParty() {
  const tune = [...notes];
  for (let last = tune.length - 1; last > 0; last--) {
    const pick = randomInt(last + 1);
    [tune[last], tune[pick]] = [tune[pick], tune[last]];
  }
  return JSON.stringify(tune);
}

function artisan(time) {
  const working = Math.floor(time / 8000) % 3 !== 2;
  return { x: working ? 3 : 4, y: 2, working };
}

export function createQuarry(db, { error, combat, markOwner, normalizeHealth, guilds }) {
  // Called only within the game service's authorized SQLite transaction.
  const heroById = db.prepare('SELECT * FROM game_quarry_heroes WHERE character_id=?');
  const partyByRun = db.prepare('SELECT * FROM game_quarry_parties WHERE run_id=?');
  const bracerByHero = db.prepare("SELECT id,version,location,slot FROM game_item_current WHERE owner_id=? AND definition_id='resonant-bracer' AND location IN ('bag','equipped')");
  const activeVisit = db.prepare('SELECT run_id,scene,visit FROM game_quarry_heroes WHERE character_id=? AND scene IS NOT NULL');
  const ashAccess = db.prepare(`SELECT q.run_id FROM game_quarry_heroes q
    JOIN game_quarry_parties party ON party.run_id=q.run_id
    WHERE q.character_id=? AND q.scene IS NULL AND q.discovered=1 AND party.opened=1
      AND party.party_id=? AND party.instance_id=?`);
  const boardingPass = (p,source) => nearAshLift(p.region_id,p) && ashAccess.get(p.id,p.party_id,source.instanceId);
  const clearShoreReturn = db.prepare('DELETE FROM game_quarry_shore_returns WHERE character_id=?');
  const getHero = heroId => heroById.get(heroId);
  const getParty = runId => partyByRun.get(runId);
  const itemFor = heroId => bracerByHero.get(heroId);
  const equipmentOption = (actor, realmId, item) => item?.location === 'bag'
    ? equipmentView(db,actor,realmId,null,{found:[],jobs:[]},false).actions
      .find(option => option.itemId === item.id && option.command.action === 'equip')?.command ?? null
    : null;

  function need(valid, text, status = 409) {
    if (!valid) throw error(text, status, 'QUARRY_UNAVAILABLE');
  }

  function scope(heroId) {
    const row = activeVisit.get(heroId);
    return row ? 'quarry:' + row.run_id + ':' + row.scene + ':' + row.visit : null;
  }

  function transition(heroId, scene) {
    db.prepare('UPDATE game_quarry_heroes SET scene=?,x=1,y=2,visit=visit+1,last_move=0 WHERE character_id=?').run(scene, heroId);
  }

  function enter(p, source, time) {
    let runId = db.prepare('SELECT run_id FROM game_quarry_parties WHERE party_id=? AND instance_id=?').get(p.party_id,source.instanceId)?.run_id;
    if (!runId) {
      runId = randomUUID();
      // The route-stage trigger provisions three native private dungeon scenes.
      // The ordinary road's saved pose and the eight-seat physical reservation stay intact.
      db.prepare("INSERT INTO game_route_runs(id,party_id,route_id,content_version,definition_json,created_at) VALUES(?,?,?,'1','{}',?)")
        .run(runId,p.party_id,'hollowbell:'+source.instanceId,time);
      const stage = db.prepare("INSERT INTO game_route_stages(run_id,stage,enemy_hp,status) VALUES(?,?,0,'cleared')");
      for (const ordinal of [1,2,3]) stage.run(runId,ordinal);
      db.prepare('INSERT INTO game_quarry_parties(run_id,party_id,instance_id,tune_json) VALUES(?,?,?,?)')
        .run(runId,p.party_id,source.instanceId,tuneForNewParty());
    }
    const hero = getHero(p.id);
    if (!hero) {
      db.prepare("INSERT INTO game_quarry_heroes(character_id,run_id,scene) VALUES(?,?,'market')").run(p.id,runId);
    } else {
      need(!hero.scene, 'You are already on the quarry road.');
      if (hero.run_id !== runId) {
        retainPreviousQuarryEvidence(db,hero,time);
        db.prepare('UPDATE game_quarry_heroes SET run_id=?,scored=0,listened=0,witnessed=0,contributed=0 WHERE character_id=?')
          .run(runId,p.id);
      }
      transition(p.id,'market');
    }
    // Taking a new cart from another road starts a new round trip.
    clearShoreReturn.run(p.id);
    return 'You reach the canvas awnings of Hollowbell Quarry Market.';
  }

  function depart(heroId) {
    db.prepare('UPDATE game_quarry_heroes SET scene=NULL,visit=visit+1 WHERE character_id=? AND scene IS NOT NULL').run(heroId);
  }

  function walkToAsh(p,hero,source,time) {
    need(hero.scene==='deep' && hero.discovered && near(hero,11,2), 'Reach the eastern stair on the drowned landing.');
    const road=roadScene(db,null,ashLanding.regionId,source.realmId,source.instanceId);
    need(road,'The ash stair is unavailable in this world.');
    // The old road is private to this character and run. The standard outdoor
    // transition frees the native return slot for inns and other expeditions.
    const saved=db.prepare(`SELECT return_scene_id,return_x,return_y FROM game_character_locations
      WHERE character_id=? AND instance_id=? AND return_scene_id IS NOT NULL`).get(p.id,source.instanceId);
    need(saved,'The original quarry road is unavailable.');
    db.prepare(`INSERT OR REPLACE INTO game_quarry_shore_returns(character_id,run_id,scene_id,x,y)
      VALUES(?,?,?,?,?)`).run(p.id,hero.run_id,saved.return_scene_id,saved.return_x,saved.return_y);
    depart(p.id);
    transitionScene(db,p,{sceneId:road.id,returnPoint:ashLanding},time);
    return 'The stone steps reach the Ash Stair. The lift beside the ferryman leads back to the drowned landing.';
  }

  function boardAshLift(p,source) {
    const pass=boardingPass(p,source);
    need(pass,'Approach the ash landing after riding this expedition’s freight lift.');
    const home=db.prepare(`SELECT b.scene_id,b.x,b.y FROM game_quarry_shore_returns b
      JOIN game_scenes s ON s.id=b.scene_id AND s.kind='outdoor' AND s.instance_id=? AND s.realm_id=?
      WHERE b.character_id=? AND b.run_id=?`).get(source.instanceId,source.realmId,p.id,pass.run_id);
    transition(p.id,'deep');
    db.prepare('UPDATE game_quarry_heroes SET x=11 WHERE character_id=?').run(p.id);
    if (home) db.prepare(`UPDATE game_character_locations SET return_scene_id=?,return_x=?,return_y=?
      WHERE character_id=?`).run(home.scene_id,home.x,home.y,p.id);
    clearShoreReturn.run(p.id);
    markOwner(p.user_id);
    return 'The shore lift brings you back to the drowned landing. The counterweight leads to Hollowbell.';
  }

  const participants = db.prepare('SELECT seats.*,q.x AS quarry_x,q.y AS quarry_y,q.last_move,q.last_strike,q.contributed FROM '
    + '(SELECT c.*,a.public_id,l.scene_id,l.instance_id,coalesce(xp.xp,0) AS adventure_xp ' + ordinaryFrom + ') seats '
    + 'JOIN game_quarry_heroes q ON q.character_id=seats.id JOIN game_quarry_parties grp ON grp.run_id=q.run_id '
    + 'JOIN game_scenes sc ON sc.id=seats.scene_id AND sc.run_id=q.run_id '
    + "AND sc.stage=CASE q.scene WHEN 'market' THEN 1 WHEN 'gate' THEN 2 WHEN 'deep' THEN 3 END "
    + 'WHERE q.run_id=$run AND q.scene=$scene AND grp.party_id=seats.party_id AND grp.instance_id=seats.instance_id '
    + 'ORDER BY seats.created_at,seats.id');
  const activeActors = (runId,scene,time) => participants.all({...bindings(time),run:runId,scene});
  const peerOwners = db.prepare('SELECT c.user_id FROM game_quarry_heroes q JOIN game_characters c ON c.id=q.character_id '
    + 'JOIN game_world_seats seat ON seat.character_id=c.id AND seat.expires_at>$now '
    + 'JOIN game_quarry_parties grp ON grp.run_id=q.run_id AND grp.instance_id=seat.instance_id '
    + 'WHERE q.run_id=$run AND q.scene IS NOT NULL AND ($scene IS NULL OR q.scene=$scene)');
  function signal(runId, time, scene = null) {
    for (const row of peerOwners.all({ run: runId, now: time, scene })) markOwner(row.user_id);
  }

  function projection(heroId, context, time, maxHp) {
    const hero = getHero(heroId);
    if (!hero?.scene || !context) return null;
    const runId=hero.run_id;
    const party = getParty(runId);
    if (party.party_id!==context.partyId || party.instance_id!==context.instanceId) return null;
    const actors = activeActors(runId,hero.scene,time);
    const me = actors.find(row=>row.id===heroId);
    if (!me) return null;
    const item = itemFor(heroId);
    const journal = [];
    if (hero.scored) journal.push("The bell repairer's score preserves the cadence of this quarry's braces.");
    if (hero.listened) journal.push('Two mineral seams meet at the pumps. Their bronze braces sound in order.');
    if (hero.witnessed) journal.push('I saw the freight lift take the weight of its cables.');
    if (hero.discovered) journal.push('I descended to the drowned landing in The Underdark.');
    if (hero.completed) journal.push('The landing counterweight returned me to Hollowbell.');
    return {
      scene: hero.scene, title: titles[hero.scene], x: hero.x, y: hero.y,
      actors: actors.map(actor => ({
        id: actor.public_id, name: actor.name, heroClass: actor.hero_class,
        appearance: sanitizeAppearance(JSON.parse(actor.appearance_json)), x: actor.quarry_x, y: actor.quarry_y,
        lastMove: actor.last_move, lastStrike: actor.last_strike,
      })),
      npc: hero.scene === 'market' ? artisan(time) : null,
      foe: hero.scene === 'gate' ? { x: 4, y: 2, hp: party.crawler_hp, maxHp: hpLimit, windupUntil: party.windup_until } : null,
      opened: Boolean(party.opened), primed: Boolean(party.primed), progress: party.progress,
      tune: hero.scored || hero.listened ? JSON.parse(party.tune_json) : null,
      reward: Boolean(hero.reward), owned: Boolean(item), equipped: item?.location === 'equipped', equipCommand: equipmentOption(me,context.realmId,item),
      skill: Boolean(hero.skill), completed: Boolean(hero.completed), hp: me.hp, maxHp,
      level: characterLevel(me.adventure_xp), journal,
    };
  }

  function windUp(party, time) {
    if (party.crawler_hp && !party.windup_until && time >= party.next_windup) {
      db.prepare('UPDATE game_quarry_parties SET windup_until=? WHERE run_id=?').run(time + 1200, party.run_id);
    }
  }

  function tick(runId, time) {
    const party = db.prepare('SELECT windup_until FROM game_quarry_parties WHERE run_id=? AND crawler_hp>0 AND windup_until>0 AND windup_until<=?').get(runId, time);
    if (!party) return false;
    db.prepare('UPDATE game_quarry_parties SET windup_until=0,next_windup=? WHERE run_id=?').run(time + 850, runId);
    for (const actor of activeActors(runId, 'gate', time)) {
      if (!near({ x: actor.quarry_x, y: actor.quarry_y }, 4, 2, 2)) continue;
      const armor = combat(actor, { armor: CLASS_CATALOG[actor.hero_class].armor || 0 }).armor;
      recordHostileActivity(db, actor.id, time);
      const hit = incomingDamage(14 - settleEquipmentArmor(db, actor.id, armor, 14), actor.battle_stance);
      if (!hit) continue;
      if (actor.hp > hit) {
        db.prepare('UPDATE game_characters SET hp=hp-? WHERE id=?').run(hit, actor.id);
      } else {
        db.prepare('UPDATE game_characters SET hp=? WHERE id=?').run(combat(actor).maxHp, actor.id);
        transition(actor.id, 'gate');
      }
    }
    return true;
  }

  function defeat(runId, time) {
    const actors=activeActors(runId, 'gate', time);
    guilds.gateCleared(runId,actors,time);
    for (const actor of actors) {
      if (!actor.contributed) continue;
      if (awardAdventure(db,{characterId:actor.id,amount:100,eventKey:'quarry:first-crawler',reason:'Resonant Gate cleared',time})) {
        db.prepare('UPDATE game_quarry_heroes SET skill=1,reward=1 WHERE character_id=?').run(actor.id);
      }
    }
  }

  function perform(p, input, source, time) {
    need(!p.is_admin, 'Support visitors cannot undertake this expedition.', 403);
    const heroId = p.id;
    if (input.verb === 'enter') return enter(p,source,time);
    const hero = getHero(heroId);
    need(hero?.scene, 'Take the quarry road before acting here.');
    const party=getParty(hero.run_id);
    need(party.party_id===source.partyId && party.instance_id===source.instanceId, 'Return to your expedition group.');
    const scene = hero.scene;
    switch (input.verb) {
      case 'leave':
        depart(heroId);
        return 'You return to the open road.';
      case 'move': {
        const { dx, dy } = input;
        need(Number.isFinite(dx) && Number.isFinite(dy), 'Choose a movement direction.', 400);
        const length = Math.hypot(dx, dy);
        need(length > 0 && length <= 1 + 1e-9, 'Move at most one stride at a time.', 400);
        need(time - hero.last_move >= 140, 'Wait for your footing.', 429);
        // Quantize well below a pixel so repeated diagonal inputs can meet a wall exactly.
        const x = Math.round((hero.x + dx) * 1e6) / 1e6;
        const y = Math.round((hero.y + dy) * 1e6) / 1e6;
        need(x !== hero.x || y !== hero.y, 'Choose a movement direction.', 400);
        need(x >= 0 && x <= 12 && y >= 0 && y <= 4, 'The rock wall bars that way.');
        need(scene !== 'gate' || !party.crawler_hp || x <= 5, 'The living crawler blocks the gate.');
        db.prepare('UPDATE game_quarry_heroes SET x=?,y=?,last_move=? WHERE character_id=?').run(x, y, time, heroId);
        if (scene === 'gate' && near({ x, y }, 4, 2, 2)) windUp(party, time);
        return '';
      }
      case 'talk': {
        const npc = artisan(time);
        need(scene === 'market' && near(hero, npc.x, npc.y), 'Approach the bell repairer at the workbench.');
        db.prepare('UPDATE game_characters SET hp=? WHERE id=?').run(combat(p).maxHp, heroId);
        db.prepare('UPDATE game_quarry_heroes SET scored=1 WHERE character_id=?').run(heroId);
        return 'The repairer tends your gear, restores your health and shows you the quarry score.';
      }
      case 'travel':
        need(scene === 'market' && near(hero, 11, 2), 'Follow the market road east to the gate.');
        transition(heroId, 'gate');
        return 'You enter Resonant Gate. Two mineral seams cross the quarry floor.';
      case 'back':
        need(scene === 'gate' && near(hero, 1, 2), 'Return to the western gate stair.');
        transition(heroId, 'market');
        return 'You reach Hollowbell again.';
      case 'strike': {
        need(scene === 'gate' && near(hero, 4, 2, 2) && party.crawler_hp > 0, 'Approach the living quarry crawler.');
        need(time - hero.last_strike >= 600, 'Let your weapon recover.', 429);
        recordHostileActivity(db, heroId, time);
        const baseDamage = outgoingDamage(CLASS_CATALOG[p.hero_class].damage + levelDamageBonus(p.adventure_xp),p.battle_stance);
        const damage = settleEquipmentDamage(db,p.id,Math.max(10,Math.min(22,combat(p,{damage:baseDamage}).damage)),party.crawler_hp);
        const hp = Math.max(0, party.crawler_hp - damage);
        guilds.recordStrike(party.run_id,heroId);
        db.prepare('UPDATE game_quarry_heroes SET contributed=1,last_strike=? WHERE character_id=?').run(time, heroId);
        db.prepare('UPDATE game_quarry_parties SET crawler_hp=? WHERE run_id=?').run(hp, party.run_id);
        if (hp) {
          windUp(party, time);
          return 'The blow splinters a plate. The crawler braces to lunge.';
        }
        db.prepare('UPDATE game_quarry_parties SET windup_until=0 WHERE run_id=?').run(party.run_id);
        defeat(party.run_id, time);
        return 'The crawler falls. Its contributors gain 100 XP and learn Resonant Pulse.';
      }
      case 'listen':
        need(scene === 'gate' && near(hero, 6, 2), 'Stand beside the cycling quarry pumps.');
        db.prepare('UPDATE game_quarry_heroes SET listened=1 WHERE character_id=?').run(heroId);
        return 'You listen as three bronze braces ring through the joined mineral seams.';
      case 'claim': {
        need(scene === 'gate' && !party.crawler_hp && hero.reward && near(hero, 4, 2), 'Approach your earned drop beside the crawler.');
        const definition = getEquipmentDefinition('resonant-bracer');
        registerDefinition(db,definition,1);
        grantItem(db,{heroId:p.id,realmId:source.realmId},{key:bracerKey,definitionId:definition.id,definitionVersion:1});
        db.prepare('UPDATE game_quarry_heroes SET reward=0 WHERE character_id=?').run(heroId);
        return 'Claimed the Rare Resonant Bracer. Equip it to extend Pulse reach and gain two armor.';
      }
      case 'equip': {
        const item = itemFor(heroId);
        need(item, 'Claim your bracer first.');
        if (item.location==='equipped') return 'Resonant Bracer is equipped.';
        const option=equipmentOption(p,source.realmId,item);
        need(option, 'The bracer cannot be equipped right now.');
        need(input.equipment || (!option.displacedId && !option.legacyId), 'Review the item being replaced before equipping.');
        const outcome=changeEquipment(db,p,source.realmId,null,{found:[],jobs:[]},false,input.equipment ?? option,input.requestId);
        need(outcome.loadoutChanged && itemFor(heroId)?.location==='equipped', 'Choose your Resonant Bracer.');
        normalizeHealth(p.id);
        return outcome.notice;
      }
      case 'ring': {
        need(scene === 'gate' && !party.crawler_hp && near(hero, 9, 2), 'Approach the three braces by the freight shaft.');
        need(notes.includes(input.note), 'Select a bronze brace.', 400);
        if (party.opened) return 'The shaft is already open.';
        const tune = JSON.parse(party.tune_json);
        const right = tune[party.progress] === input.note;
        const progress = right ? party.progress + 1 : (input.note === tune[0] ? 1 : 0);
        const opened = progress === tune.length;
        db.prepare('UPDATE game_quarry_parties SET progress=?,opened=? WHERE run_id=?').run(progress, Number(opened), party.run_id);
        if (opened) {
          // Witnesses learn that the shaft opened; no unseen score or destination is granted.
          for (const actor of activeActors(party.run_id, 'gate', time)) {
            if (near({ x: actor.quarry_x, y: actor.quarry_y }, 9, 2, 3)) {
              db.prepare('UPDATE game_quarry_heroes SET witnessed=1 WHERE character_id=?').run(actor.id);
            }
          }
          return 'The last brace sustains its note. The freight lift wakes.';
        }
        return right ? 'The brace hums in sympathy.' : 'The echo breaks. Listen, then begin again.';
      }
      case 'descend':
        need(scene === 'gate' && party.opened && near(hero, 11, 2), 'Stand on the awakened freight lift.');
        transition(heroId, 'deep');
        db.prepare('UPDATE game_quarry_heroes SET discovered=1 WHERE character_id=?').run(heroId);
        return 'The lift descends to the drowned landing in The Underdark.';
      case 'ash-stair':
        return walkToAsh(p,hero,source,time);
      case 'pulse': {
        const item = itemFor(heroId);
        need(hero.skill && scene === 'deep' && near(hero, 9, 2, item?.location === 'equipped' ? 3 : 1), 'Bring your unlocked Resonant Pulse within reach of the counterweight.');
        db.prepare('UPDATE game_quarry_parties SET primed=1 WHERE run_id=?').run(party.run_id);
        return 'Resonant Pulse rings the landing bell and lifts the counterweight into place.';
      }
      case 'return':
        need(scene === 'deep' && near(hero, 9, 2), 'Board the counterweight at the landing.');
        need(party.primed || !hero.skill, 'Use Resonant Pulse to engage the counterweight.');
        transition(heroId, 'market');
        db.prepare('UPDATE game_quarry_heroes SET completed=1 WHERE character_id=?').run(heroId);
        return party.primed ? 'The counterweight returns you to Hollowbell.' : 'You wind the hand crank and ride the counterweight back to Hollowbell.';
      default:
        throw error('Unknown quarry action.', 400, 'INVALID_ACTION');
    }
  }
  function act(p, input, source, time) {
    const notice = perform(p, input, source, time);
    if (input.verb === 'move' || input.verb === 'strike') {
      const hero = getHero(p.id);
      signal(hero.run_id, time, hero.scene);
    } else if (input.verb === 'ring' || input.verb === 'pulse') {
      signal(getHero(p.id).run_id, time);
    } else {
      // Native scene transitions already notify peers on both sides. Evidence,
      // drops and equipment are personal. Publish them only to their owner.
      markOwner(p.user_id);
    }
    return notice;
  }
  function maintenance(time) {
    for (const {run_id} of db.prepare('SELECT run_id FROM game_quarry_parties WHERE windup_until>0 AND windup_until<=?').all(time)) {
      if (tick(run_id,time)) signal(run_id,time,'gate');
    }
  }
  const pendingWindup = db.prepare('SELECT min(windup_until) AS deadline FROM game_quarry_parties WHERE windup_until>0');
  return { scope, depart, act, boardingPass, boardAshLift, projection, maintenance, nextDeadline: () => pendingWindup.get().deadline };
}
