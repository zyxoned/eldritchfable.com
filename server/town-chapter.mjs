import { FARE_CLUES, KEEPER_JOBS, townEvidenceAt } from '../shared/town-chapter.mjs';
import { townDay } from '../shared/town-calendar.mjs';
import { awardAdventure } from './adventure-progress.mjs';
import { GameError } from './character-control.mjs';
import { reusableStatement } from './database.mjs';

const prefix = 'town:fare-for-tomorrow:';
const civicRow = reusableStatement('SELECT vigil_day, cradle_repaired_at FROM game_town_civic_works WHERE instance_id=?');
const jobRows = reusableStatement('SELECT job_id AS id,stage,paid_day AS paidDay FROM game_keeper_commissions WHERE character_id=? ORDER BY job_id');
const evidenceRows = reusableStatement("SELECT event_key FROM game_adventure_receipts WHERE character_id=? AND event_key GLOB 'town:fare-for-tomorrow:*' ORDER BY created_at,event_key");

export function townCivicState(db, instanceId, time) {
  const row = instanceId ? civicRow(db).get(instanceId) : null;
  return { vigil: row?.vigil_day === townDay(time), cradleRepaired: row?.cradle_repaired_at != null };
}

export function townChapterView(db, heroId, instanceId, time) {
  const found = evidenceRows(db).all(heroId).map(row => row.event_key.slice(prefix.length));
  return {found, jobs:jobRows(db).all(heroId), ...townCivicState(db, instanceId, time)};
}

// Called inside the ordinary action transaction after the controller and instance checks.
export function examineTownClue(db, hero, scene, roomId, clue, time) {
  if (hero.is_admin || hero.hp <= 0 || scene?.kind !== 'outdoor' || !scene.instance_id) {
    throw new GameError('Return to the shared world with a living hero first.', 409, 'TOWN_CHAPTER_UNAVAILABLE');
  }
  const chapter = townChapterView(db, hero.id, scene.instance_id, time);
  const player = {regionId: hero.region_id, x: hero.x, y: hero.y};
  if (!townEvidenceAt(player, roomId, time, chapter).some(action => action.id === clue)) {
    throw new GameError('You need fresh evidence within reach.', 409, 'TOWN_CHAPTER_UNAVAILABLE');
  }
  const entry = FARE_CLUES.find(item => item.id === clue);
  if (entry) {
    awardAdventure(db, {characterId:hero.id, eventKey:prefix + clue, reason:entry.name, amount:5, time});
    return chapter.found.length + 1 === FARE_CLUES.length
      ? 'A Fare for Tomorrow completed. Read your conclusion in Quests.' : entry.name + ' added to your chapter.';
  }
  if (clue.startsWith('keeper:')) {
    const [, id, step] = clue.split(':');
    const job = KEEPER_JOBS.find(item => item.id === id);
    if (step === 'accept') {
      db.prepare("INSERT INTO game_keeper_commissions(character_id,job_id,stage) VALUES(?,?,'accepted') ON CONFLICT(character_id,job_id) DO UPDATE SET stage='accepted'").run(hero.id,id);
      return job.brief;
    }
    if (step === 'record') {
      db.prepare("UPDATE game_keeper_commissions SET stage='recorded' WHERE character_id=? AND job_id=?").run(hero.id,id);
      return 'Reading recorded. Return to ' + job.station + '.';
    }
    const day = townDay(time);
    awardAdventure(db, {characterId:hero.id, eventKey:'keeper:' + id + ':' + day, reason:job.title, amount:5, time});
    db.prepare("UPDATE game_keeper_commissions SET stage='paid',paid_day=? WHERE character_id=? AND job_id=?").run(day,hero.id,id);
    return job.close;
  }
  if (clue === 'repair-cradle') {
    const spend = db.prepare('UPDATE game_materials SET quantity=quantity-? WHERE character_id=? AND material_id=? AND quantity>=?');
    for (const [item, cost] of [['fallen-wood',2], ['brookstone',1]]) {
      if (spend.run(cost, hero.id, item, cost).changes !== 1)
        throw new GameError('Bring two fallen wood and one brookstone to brace the cradle.',409,'TOWN_MATERIALS_NEEDED');
    }
    db.prepare('INSERT INTO game_town_civic_works(instance_id,cradle_repaired_at) VALUES(?,?) ON CONFLICT(instance_id) DO UPDATE SET cradle_repaired_at=excluded.cradle_repaired_at').run(scene.instance_id,time);
  } else {
    db.prepare('INSERT INTO game_town_civic_works(instance_id,vigil_day) VALUES(?,?) ON CONFLICT(instance_id) DO UPDATE SET vigil_day=excluded.vigil_day').run(scene.instance_id,townDay(time));
  }
  // The caller publishes the change to the current seats of this world.
  return clue === 'repair-cradle' ? 'The new timber holds. The bell cradle is braced in this world.' : 'A taper burns at the chapel and the marsh. Your world’s vigil has begun.';
}
