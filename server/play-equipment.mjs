import { EQUIPMENT_SLOTS, getEquipmentDefinition, getGemDefinition } from '../shared/equipment-catalog.mjs';
import { normalizeEquipmentSlot } from '../shared/equipment-rules.mjs';
import { townRefuge } from '../shared/town-refuges.mjs';
import { GameError } from './character-control.mjs';
import { reusableStatement } from './database.mjs';
import { registerDefinition, grantItem, initializeFinite, claimFiniteForHero, equipItem, unequipItem, socketGem, extractGem } from './item-instances.mjs';

const inn = 'lantern-rest-inn';
const chapel = 'old-wall-chapel';
const named = [
  ['last-ferry-reed', ['ranger']], ['siltglass-prism', ['mage']],
  ['unwritten-margin', ['wizard']], ['cinder-without-ash', ['sorcerer']], ['still-bell', ['monk']],
  ['lamplighters-guard', ['knight','cleric']], ['chorus-heart', ['bard','cleric']],
];
const sources = [
  { id:'inn-ledger', room:inn, name:'Edda’s traveling kit', detail:'Read the guest book, then collect the coat and quartz at Lantern Rest Inn.',
    items:['journeyer-coat','red-quartz'], prefix:'guardian-of-the-glade', qualifies:c=>c.found.includes('ledger') },
  { id:'keeper-salt', room:'cistern-caravanserai', name:'Caravanner’s field gear', detail:'Finish Measure the Salt Line at the Cistern Caravanserai.',
    items:['trail-hood','stitchwork-gloves','fire-agate'], job:'salt-line' },
  { id:'keeper-thaw', room:'rimeback-lodge', name:'Guide’s field gear', detail:'Finish Read the Thaw Register at Rimeback Guide Lodge.',
    items:['travel-breeches','moss-path-boots','green-jasper'], job:'thaw-cut' },
  { id:'keeper-buoy', room:'sound-packet-station', name:'Pilot’s field gear', detail:'Finish Keep the Widow’s Light at Pale Sound Packet Station.',
    items:['trail-rope','copper-loop','dawn-garnet'], job:'buoy-watch' },
  { id:'ferry-account', room:'old-wall-record-hall', name:'The ferryman’s bequest', detail:'Bring any two entries from A Fare for Tomorrow to Old Wall Record Hall.',
    items:['waystone-relic'], qualifies:c=>c.found.length>=2 },
  { id:'whole-bell', room:inn, name:'The returned passenger’s effects', detail:'Finish A Fare for Tomorrow and return to Lantern Rest Inn.',
    items:['wayfarers-band','blue-spinel'], qualifies:c=>c.found.length>=3 },
  ...named.map(([id,classes])=>({ id, room:chapel, name:(getEquipmentDefinition(id) ?? getGemDefinition(id)).name,
    detail:'Bring the completed A Fare for Tomorrow account to Old Wall Chapel. One exists across all shared worlds.',
    items:[id], classes, finite:true, qualifies:c=>c.found.length>=3 })),
];
const byId = new Map(sources.map(s=>[s.id,s]));
const slotLabels = new Map(EQUIPMENT_SLOTS.map(s=>[s.id,s.label]));
const owned = reusableStatement(`SELECT i.id,i.definition_id AS definitionId,i.version,i.location,i.slot,i.host_id AS hostId,
  i.socket_index AS socketIndex,v.adapter FROM game_item_current i JOIN game_item_versions v
  ON v.definition_id=i.definition_id AND v.version=i.definition_version
  WHERE i.owner_id=? AND i.realm_id=?
  AND (i.location IN ('bag','equipped') OR (i.location='socket' AND EXISTS(
    SELECT 1 FROM game_item_instances h WHERE h.id=i.host_id AND h.location IN ('bag','equipped'))))
  ORDER BY i.acquired_at,i.id`);
const grants = reusableStatement("SELECT request_key FROM game_item_operations WHERE action='grant' AND principal=?");
const legacySlots = reusableStatement('SELECT id,slot FROM game_owned_equipment WHERE character_id=? AND equipped=1');
const finiteRows = reusableStatement(`SELECT i.definition_id AS definitionId, i.realm_id AS realmId, i.id,i.version,i.location,i.place,
  coalesce(i.hero_id,h.hero_id) AS ownerId FROM game_item_instances i LEFT JOIN game_item_instances h ON h.id=i.host_id
  WHERE i.finite=1`);
const stoneQuantity = reusableStatement("SELECT quantity FROM game_materials WHERE character_id=? AND material_id='brookstone'");
const takeStone = reusableStatement("UPDATE game_materials SET quantity=quantity-1 WHERE character_id=? AND material_id='brookstone' AND quantity>0");
const sourceKey = (source,id) => (source.prefix ?? 'town-equipment:'+source.id)+':'+id;
const unavailable = () => new GameError('This equipment option changed. Check your Inventory and surroundings.',409,'EQUIPMENT_UNAVAILABLE');
const publicDefinition = id => getEquipmentDefinition(id) ?? getGemDefinition(id);
function register(db,id) {
  registerDefinition(db,publicDefinition(id),1);
}
function giveBundle(db,actor,source) {
  if (!db.isTransaction) throw new Error('Equipment rewards require a game transaction');
  for (const id of source.items) {
    register(db,id);
    grantItem(db,actor,{key:sourceKey(source,id),definitionId:id,definitionVersion:1});
  }
}
export function grantGuardianEquipment(db,heroId,realmId) {
  giveBundle(db,{heroId,realmId},byId.get('inn-ledger'));
}

export function equipmentLead(db,heroId,clue) {
  const job=/^keeper:([^:]+):return$/.exec(clue)?.[1];
  const source=clue==='ledger' ? byId.get('inn-ledger') : job && sources.find(s=>s.job===job);
  if (!source) return '';
  const received=new Set(grants(db).all('hero/'+heroId).map(op=>op.request_key));
  if (source.items.every(id=>received.has(sourceKey(source,id)))) return '';
  return clue==='ledger' ? ' Edda has a coat and a gem for you. Open Inventory at Lantern Rest Inn to collect them.'
    : ' The keeper sets aside your field gear. Collect it from Inventory here.';
}

function optionsForSource(source,chapter,room,receivedKeys,registry,realmId,heroId) {
  const qualified = source.job ? chapter.jobs.some(job=>job.id===source.job && job.paidDay!=null) : source.qualifies(chapter);
  const instance = source.finite && registry.find(row=>row.definitionId===source.id);
  const received = source.finite ? instance?.ownerId===heroId : source.items.every(id=>receivedKeys.has(sourceKey(source,id)));
  const taken = instance && (instance.location!=='world' || instance.place!==source.room || instance.realmId!==realmId);
  const status = received ? 'Collected' : taken ? 'Claimed' : !qualified ? 'Requirements' : room!==source.room ? 'Return to source' : 'Available';
  return {name:source.name,description:source.detail,status,rarity:source.finite?'Unique':publicDefinition(source.items[0]).rarity,
    ...(source.classes ? {classIds:source.classes} : {})};
}

function heldItems(db,hero,realmId) {
  return owned(db).all(hero.id,realmId).map(({adapter,...row})=>{
    const definition=JSON.parse(adapter);
    return {...row,name:definition.name,kind:definition.kind,rarity:definition.rarity,
      definitionSlot:definition.slot ?? null,socketCount:definition.socketCount ?? 0,
      flatStats:definition.flatStats ?? {},bonusBasisPoints:definition.bonusBasisPoints ?? {},classIds:definition.classIds ?? []};
  });
}
export function readEquipment(db,hero,realmId) {
  return {items:heldItems(db,hero,realmId),actions:[],sources:[],hint:'Return to the shared road with a living hero to change equipment.'};
}
export function equipmentView(db,hero,realmId,room,chapter,quiet) {
  const items=heldItems(db,hero,realmId);
  const receivedKeys=new Set(grants(db).all('hero/'+hero.id).map(op=>op.request_key));
  const registry=finiteRows(db).all();
  const actions=[], descriptions=[];
  for (const source of sources) {
    const description=optionsForSource(source,chapter,room,receivedKeys,registry,realmId,hero.id);
    if (source.classes && !source.classes.includes(hero.hero_class) && !['Claimed','Collected'].includes(description.status))
      description.status='Requires '+source.classes.join(' or ');
    descriptions.push(description);
    if (description.status==='Available') actions.push({label:'Collect '+source.items.map(id=>publicDefinition(id).name).join(' and '),
      command:{action:'collect',source:source.id,room}});
  }
  const hosts=items.filter(i=>i.kind==='equipment');
  const legacy=hosts.some(i=>i.location==='bag') ? legacySlots(db).all(hero.id) : [];
  const atBench=Boolean(townRefuge(room) && quiet);
  const stones=atBench && items.some(i=>i.location==='socket') ? stoneQuantity(db).get(hero.id)?.quantity ?? 0 : 0;
  const offer=(id,label,command)=>actions.push({itemId:id,label,command});
  for (const host of hosts) {
    const item={itemId:host.id,version:host.version};
    if (host.location==='equipped') offer(host.id,'Remove '+host.name,{action:'unequip',...item});
    if (host.location==='bag' && (!host.classIds.length || host.classIds.includes(hero.hero_class))) {
      const slots=host.definitionSlot==='ring' ? ['ring1','ring2'] : [host.definitionSlot];
      for (const slot of slots) {
        const displaced=hosts.find(i=>i.slot===slot && i.location==='equipped');
        const existing=legacy.find(i=>normalizeEquipmentSlot(i.slot)===slot);
        offer(host.id,'Equip '+host.name+' · '+slotLabels.get(slot),{action:'equip',...item,slot,
          ...(displaced?{displacedId:displaced.id,displacedVersion:displaced.version}:{}),...(existing?{legacyId:existing.id}:{})});
      }
    }
    if (!atBench) continue;
    for (let index=0;index<host.socketCount;index++) {
      const socket=items.find(i=>i.hostId===host.id && i.socketIndex===index);
      const args={hostId:host.id,hostVersion:host.version,socketIndex:index,room};
      if (socket) {
        if (stones>0) offer(host.id,'Extract '+socket.name+' · 1 brookstone',
          {action:'extract',itemId:socket.id,version:socket.version,...args});
      } else {
        for (const gem of items.filter(i=>i.kind==='gem' && i.location==='bag')) {
          offer(host.id,'Fit '+gem.name+' · socket '+(index+1),{action:'socket',itemId:gem.id,version:gem.version,...args});
        }
      }
    }
  }
  const hint=hosts.length ? 'Fit gems at a quiet inn. Bring one brookstone per extraction. Bonuses apply while the host item is worn.' : sources[0].detail;
  return {items,actions,hint,sources:descriptions};
}

// Only exact commands projected for this living controller may enter the item repository.
// The enclosing game action holds BEGIN IMMEDIATE across validation, costs, custody and receipts.
export function changeEquipment(db,hero,realmId,room,chapter,quiet,input,requestId) {
  if (!db.isTransaction) throw new Error('Equipment changes require a game transaction');
  const options=equipmentView(db,hero,realmId,room,chapter,quiet).actions;
  const option=input && typeof input==='object' && !Array.isArray(input) && options.find(({command})=>
    Object.keys(command).length===Object.keys(input).length && Object.entries(command).every(([k,v])=>input[k]===v));
  if (!option) throw unavailable();
  const c=option.command, actor={heroId:hero.id,realmId};
  if (c.action==='collect') {
    const source=byId.get(c.source);
    if (source.finite) {
      // The registry belongs to the game database, never to an eight-player instance.
      // The encompassing immediate transaction serializes claims across every world.
      const existing=finiteRows(db).all().find(row=>row.definitionId===source.id);
      register(db,source.id);
      const id=existing?.id ?? initializeFinite(db,realmId,{key:'old-wall:'+source.id,definitionId:source.id,definitionVersion:1,site:source.room}).instanceId;
      claimFiniteForHero(db,actor,{key:requestId,instanceId:id,version:existing?.version ?? 1,site:source.room});
    } else giveBundle(db,actor,source);
    return {notice:'Collected '+source.items.map(id=>publicDefinition(id).name).join(' and ')+'.',finite:Boolean(source.finite)};
  }
  const common={key:requestId,instanceId:c.itemId,version:c.version};
  if (c.action==='equip') {
    equipItem(db,actor,{...common,slot:c.slot,...(c.displacedId?{displaced:{instanceId:c.displacedId,version:c.displacedVersion}}:{})});
    if (c.legacyId) db.prepare('UPDATE game_owned_equipment SET equipped=0 WHERE id=? AND character_id=?').run(c.legacyId,hero.id);
  } else if (c.action==='unequip') unequipItem(db,actor,common);
  else {
    const socket={...common,hostId:c.hostId,hostVersion:c.hostVersion,socketIndex:c.socketIndex};
    if (c.action==='socket') socketGem(db,actor,socket);
    else extractGem(db,actor,socket,()=>{if (!takeStone(db).run(hero.id).changes) throw unavailable();});
  }
  const equipped=c.action==='equip' || c.action==='unequip' || owned(db).all(hero.id,realmId).some(i=>i.id===c.hostId && i.location==='equipped');
  if (equipped) db.prepare('DELETE FROM game_quartz_damage WHERE character_id=?').run(hero.id);
  return {notice:option.label+'.',loadoutChanged:equipped};
}
