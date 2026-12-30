import { randomUUID } from 'node:crypto';
import { GameError } from './character-control.mjs';
import { WORLD_DAY_MS } from '../shared/living-world.mjs';
import { townSituationAt } from '../shared/town-calendar.mjs';
import { townCivicState } from './town-chapter.mjs';
import { sameWalkingArea } from '../shared/frontier-catalog.mjs';
import { districtAt } from '../shared/world-catalog.mjs';
import { cartCanUseExit } from '../shared/town-catalog.mjs';
import { motionLineClear, motionPathClear } from '../shared/bellhouse-motion.mjs';
import { charterForGood } from '../shared/settlement-charters.mjs';
import { TRADE_GOODS, TRADE_MARKETS, TRADE_ORDERS, TRADE_SITE, TRADE_SITES, LOAD_CAPACITY, TRADE_STOCK_CAP } from '../shared/trade-catalog.mjs';

const goods = new Map(TRADE_GOODS.map(g => [g.id,g]));
const orders = new Map(TRADE_ORDERS.map(o => [o.id,o]));
const siteRange = 1.6;
const modes = ['parcel','cart'];
const serviceRoom = new Map([
  ['hal-bench','trestlewright-yard'], ['freight-yard','drovers-freight-yard'], ['market-scales','market-weighhouse'],
  ['waystone-stall','waystone-granary'], ['shorelight-stall','shorelight-chandlery'],
]);
const error = message => new GameError(message,409,'TRADE_UNAVAILABLE');
const quantityKey = (town,good) => town + '/' + good;
const clampStock = n => Math.max(0,Math.min(TRADE_STOCK_CAP,n));
const sitesByRegion=Map.groupBy(TRADE_SITES,s=>s.regionId);
const inReach=(region,point,target)=>Math.hypot(point.x-target.x,point.y-target.y)<=siteRange
  && motionLineClear(region,point,target) && motionPathClear(region,point,target);
const close=(p,q)=>p && q && p.region_id===(q.regionId ?? q.region_id) && inReach(p.region_id,p,q);
const sameCommand = (a,b) => b && typeof b==='object' && !Array.isArray(b)
  && Object.keys(a).length===Object.keys(b).length && Object.keys(a).every(key=>Object.hasOwn(b,key) && a[key]===b[key]);
const crewMayUse = (p,l) => l.owner_id===p.id || (l.mode==='cart' && p.party_id===l.party_id);

function initialStock(town,good,day) {
  const situation=townSituationAt(day*WORLD_DAY_MS);
  if (town.id === good.townId) return 18;
  if (good.id==='rye' && situation==='rye-shortage' || good.id==='oil' && situation==='missed-oil-boat') return 2;
  return 8;
}

function elapsedStock(town,good,stock,from,to) {
  // Producers gain at least one unit/day; import markets use at least one unit/day.
  // After 32 quiet days their stock has necessarily reached a bound.
  for (let day=Math.max(from+1,to-TRADE_STOCK_CAP+1); day<=to;day++) {
    const situation=townSituationAt(day*WORLD_DAY_MS);
    const scarce=good.id==='rye' && situation==='rye-shortage' || good.id==='oil' && situation==='missed-oil-boat';
    stock=clampStock(stock+(good.townId===town.id ? (scarce?1:3) : (scarce?-3:-1)));
  }
  return stock;
}

function quote(town,good,stock,charter,stewardship) {
  const scarcity=stock<=3?4:stock<=8?2:stock>=24?-1:0;
  const producer = town.id === good.townId;
  const course = stewardship?.course ?? null;
  let adjustment = 0;
  if (course === 'open' && !producer) adjustment = -1;
  if (course === 'local') adjustment = producer ? -1 : 2;
  const ask=Math.max(2,good.basePrice+(producer?-2:3)+scarcity+adjustment);
  return {goodId:good.id,name:good.name,stock,ask,bid:ask-1,
    stewardshipSettlementId:charter?.id ?? null,stewardshipCourse:course,stewardshipGrown:Boolean(stewardship?.grown)};
}

export function createTownTrade(db,{publicId,markOwner}) {
  const stewardshipForInstance = db.prepare(`SELECT s.settlement_id,s.grown,s.course FROM game_world_instances i
    JOIN game_settlement_stewardships s ON s.realm_id=i.realm_id
    WHERE i.id=?`);
  const stockRows=db.prepare('SELECT * FROM game_trade_stock WHERE instance_id=?');
  const firstDay=db.prepare('SELECT day FROM game_trade_stock WHERE instance_id=? LIMIT 1');
  const putStock=db.prepare(`INSERT INTO game_trade_stock(instance_id,town_id,good_id,day,stock,landed) VALUES(?,?,?,?,?,?)
    ON CONFLICT(instance_id,town_id,good_id) DO UPDATE SET day=excluded.day,stock=excluded.stock,landed=excluded.landed`);
  const crew=db.prepare('INSERT OR IGNORE INTO game_trade_crew(load_id,hero_id) VALUES(?,?)');
  const supported=db.prepare('SELECT user_id FROM game_world_seats WHERE instance_id=? AND expires_at>?');
  const wallet=db.prepare('SELECT marks FROM game_trade_purses WHERE hero_id=?');
  const credit=db.prepare(`INSERT INTO game_trade_purses VALUES(?,?)
    ON CONFLICT(hero_id) DO UPDATE SET marks=marks+excluded.marks`);
  const heroUser=db.prepare('SELECT user_id FROM game_characters WHERE id=?');
  const affected=db.prepare(`SELECT l.*,s.expires_at AS driver_until FROM game_trade_loads l
    LEFT JOIN game_world_seats s ON s.character_id=l.driver_id AND s.instance_id=l.instance_id
    WHERE l.instance_id=? AND (l.owner_id=? OR (l.mode='cart' AND l.party_id=?)) ORDER BY l.id`);
  const parkedElsewhere=db.prepare(`SELECT l.id,l.mode,l.order_id,l.good_id,l.quantity FROM game_trade_loads l
    JOIN game_world_instances i ON i.id=l.instance_id
    JOIN game_character_locations home ON home.character_id=l.owner_id AND i.realm_id=home.realm_id
    WHERE l.owner_id=? AND l.instance_id!=? AND l.driver_id IS NULL ORDER BY i.creation_order,l.id`);
  const returnWorld=db.prepare(`SELECT l.instance_id FROM game_trade_loads l JOIN game_world_instances i ON i.id=l.instance_id
    WHERE l.id=? AND l.owner_id=? AND l.driver_id IS NULL AND l.instance_id!=? AND i.realm_id=?`);
  function freightDestination(id,hero,home,realm) {
    const target=typeof id==='string' && hero && home && returnWorld.get(id,hero,home,realm);
    if (!target) throw new GameError('That parked freight is unavailable.',409,'FREIGHT_UNAVAILABLE');
    return target.instance_id;
  }
  const publicLoads=db.prepare('SELECT id,mode,good_id,quantity,region_id,x,y,driver_id FROM game_trade_loads WHERE instance_id=? AND region_id=?');
  const driven=db.prepare('SELECT * FROM game_trade_loads WHERE instance_id=? AND driver_id=?');
  const hasLoads=db.prepare('SELECT 1 FROM game_trade_loads WHERE instance_id=? LIMIT 1');
  const movementLoads=db.prepare(`SELECT id,mode,order_id,owner_id,driver_id,region_id,x,y FROM game_trade_loads
    WHERE instance_id=$instance AND driver_id=$hero
    UNION ALL
    SELECT id,mode,order_id,owner_id,driver_id,region_id,x,y FROM game_trade_loads
    WHERE instance_id=$instance AND region_id=$region AND driver_id IS NOT $hero
      AND (owner_id=$hero OR (mode='cart' AND party_id=$party))
      AND x BETWEEN $minX AND $maxX AND y BETWEEN $minY AND $maxY`);
  // Motion groups are single-instance write transactions. Movement cannot create cargo.
  // Keep only the existence bit for this group; custody and coordinates always come from SQLite.
  const occupiedGroups=new WeakMap();
  const detach=db.prepare('UPDATE game_trade_loads SET driver_id=NULL WHERE id=?');
  const position=db.prepare('UPDATE game_trade_loads SET region_id=?, x=?, y=? WHERE id=?');
  const purse=hero=>wallet.get(hero)?.marks??0;
  function announce(instance,time) {
    for (const seat of supported.all(instance,time)) markOwner(seat.user_id);
  }
  function wake(instance,time) {
    const day=Math.floor(time/WORLD_DAY_MS);
    const previous=firstDay.get(instance)?.day;
    if (previous!=null && previous>=day) return;
    const old=new Map(stockRows.all(instance).map(row=>[quantityKey(row.town_id,row.good_id),row]));
    for (const town of TRADE_MARKETS) for (const good of TRADE_GOODS) {
      const row=old.get(quantityKey(town.id,good.id));
      const stock=row?elapsedStock(town,good,row.stock,row.day,day):initialStock(town,good,day);
      putStock.run(instance,town.id,good.id,day,stock,0);
    }
    announce(instance,time);
  }
  function markets(instance,time) {
    const day=Math.floor(time/WORLD_DAY_MS), byKey=new Map(stockRows.all(instance).map(row=>[quantityKey(row.town_id,row.good_id),row]));
    const civic=townCivicState(db,instance,time);
    const stewardships = new Map(stewardshipForInstance.all(instance).map(row => [row.settlement_id,row]));
    const waystone = stewardships.get('waystone');
    return TRADE_MARKETS.map(town=>{
      const quotes=TRADE_GOODS.map(good=>{
        const row=byKey.get(quantityKey(town.id,good.id));
        const stock = row ? elapsedStock(town,good,row.stock,row.day,day) : initialStock(town,good,day);
        const charter = charterForGood(good.id);
        return quote(town,good,stock,charter,stewardships.get(charter?.id));
      });
      const stock=id=>quotes.find(q=>q.goodId===id).stock;
      const landed=byKey.get(quantityKey(town.id,'timber'));
      return {...town,quotes,stewardshipCourse:waystone?.course ?? null,
        ...(town.id === 'waystone' ? {stewardshipGrown:Boolean(waystone?.grown)} : {}),
        oilLow:stock('oil')<=4,ryeLow:stock('rye')<=4,
        timberReady:landed?.day===day && landed.landed>0,vigil:Boolean(civic.vigil),cradleRepaired:Boolean(civic.cradleRepaired)};
    });
  }
  function choices(p,loads,near,marketList,marks,time) {
    const output=[];
    const add=(label,command)=>output.push({label,command});
    const isNear=id=>near.some(s=>s.id===id);
    const siteQuote=(siteId,goodId)=>marketList.find(m=>m.id===TRADE_SITE.get(siteId)?.townId)?.quotes.find(q=>q.goodId===goodId);
    const own=loads.find(l=>l.owner_id===p.id);
    const driving=loads.find(l=>l.driver_id===p.id);
    if (!own && !driving) {
      for (const order of TRADE_ORDERS.filter(o=>isNear(o.boardId)||isNear(o.sourceId))) {
        for (const mode of modes) add('Accept '+order.name+' · '+mode,{action:'accept',orderId:order.id,mode,
          siteId:isNear(order.boardId)?order.boardId:order.sourceId});
      }
      for (const m of marketList.filter(m=>isNear(m.siteId))) for (const q of m.quotes) {
        for (const mode of modes) {
          const qty=mode==='cart'? Math.min(4,q.stock,Math.floor(marks/q.ask)) : 1;
          if (qty<1 || qty>q.stock || qty*q.ask>marks) continue;
          add('Buy '+qty+' '+q.name+' · '+mode+' · '+qty*q.ask+' marks',
            {action:'buy',siteId:m.siteId,mode,goodId:q.goodId,quantity:qty,price:q.ask});
        }
      }
    }
    for (const load of loads) {
      if (!crewMayUse(p,load) || !close(p,load)) continue;
      const cmd={loadId:load.id};
      if (load.driver_id===p.id) add('Park '+load.mode,{action:'park',...cmd});
      else if (!driving && (!load.driver_id || !(load.driver_until>time))) add('Take '+load.mode,{action:'take',...cmd});
      if (load.owner_id===p.id && load.quantity===0) add('Return empty '+load.mode,{action:'cancel',...cmd});
      if (load.order_id) {
        const order=orders.get(load.order_id);
        if (isNear(load.source_id) && close(load,TRADE_SITE.get(load.source_id)) && load.quantity<LOAD_CAPACITY[load.mode] &&
            siteQuote(load.source_id,load.good_id)?.stock>0) {
          add('Load one crate of '+goods.get(load.good_id).name,{action:'load',siteId:load.source_id,...cmd});
        }
        const targetQuote=siteQuote(load.target_id,load.good_id);
        if (load.quantity>0 && isNear(load.target_id) && close(load,TRADE_SITE.get(load.target_id)) && load.quantity+targetQuote.stock<=TRADE_STOCK_CAP) {
          add('Deliver '+load.quantity+' · '+order.wage*load.quantity+' marks for crew',{action:'deliver',siteId:load.target_id,...cmd});
        }
      } else {
        const destination=marketList.find(m=>m.siteId!==load.source_id && isNear(m.siteId) && close(load,TRADE_SITE.get(m.siteId)));
        const q=destination?.quotes.find(q=>q.goodId===load.good_id);
        if (q && q.stock+load.quantity<=TRADE_STOCK_CAP) {
          add('Sell '+load.quantity+' · '+q.bid*load.quantity+' marks',{action:'sell',siteId:destination.siteId,price:q.bid,...cmd});
        }
      }
    }
    return output;
  }
  function view(p,instance,time,room=null) {
    const marketList=markets(instance,time), marks=purse(p.id);
    const rows=affected.all(instance,p.id,p.party_id);
    const near=(sitesByRegion.get(p.region_id)??[]).filter(s=>(!room || serviceRoom.get(s.id)===room) && inReach(p.region_id,p,s));
    const visible=room ? [] : publicLoads.all(instance,p.region_id).filter(l=>sameWalkingArea(p.region_id,p,l));
    const mapVehicle=l=>({id:l.id,goodId:l.good_id,quantity:l.quantity,x:l.x,y:l.y,regionId:l.region_id,
      driverId:l.driver_id?publicId(l.driver_id):null});
    const district=districtAt(p.region_id,p.x,p.y);
    const localMarket=(!district || district.id==='knellwater-marsh') && TRADE_MARKETS.find(m=>TRADE_SITE.get(m.siteId).regionId===p.region_id);
    return {marks,townId:near[0]?.townId || localMarket?.id || null,sites:TRADE_SITES,markets:marketList,orders:TRADE_ORDERS,
      awayLoads:parkedElsewhere.all(p.id,instance).map(l=>({id:l.id,mode:l.mode,quantity:l.quantity,
        name:orders.get(l.order_id)?.name??goods.get(l.good_id).name})),
      loads:rows.map(l=>({...mapVehicle(l),kind:l.order_id?'commission':'purchase',mode:l.mode,
        sourceId:l.source_id,targetId:l.target_id,orderId:l.order_id,capacity:LOAD_CAPACITY[l.mode],
        name:orders.get(l.order_id)?.name??goods.get(l.good_id).name,own:l.owner_id===p.id,party:l.party_id===p.party_id})),
      carts:visible.filter(l=>l.mode==='cart').map(mapVehicle),
      parcels:visible.filter(l=>l.mode==='parcel' && l.quantity>0).map(mapVehicle),
      actions:choices(p,rows,near,marketList,marks,time).filter(a=>!room || ['accept','buy','sell','deliver'].includes(a.command.action))};
  }
  function changeStock(instance,site,good,delta,landed=false) {
    const result=db.prepare(`UPDATE game_trade_stock SET stock=stock+?,landed=min(32,landed+?)
      WHERE instance_id=? AND town_id=? AND good_id=? AND stock+? BETWEEN 0 AND 32`)
      .run(delta,landed?delta:0,instance,TRADE_SITE.get(site).townId,good,delta);
    if (!result.changes) throw error('The stall changed. Check the freight board again.');
  }
  function act(p,instance,time,command,room=null) {
    if (!db.isTransaction) throw Error('Trade actions require an active transaction');
    wake(instance,time);
    const action=view(p,instance,time,room).actions.find(choice=>sameCommand(choice.command,command));
    if (!action) throw error('This trade is unavailable here. Check your load, the current price, and the marked site.');
    const {action:kind,loadId,siteId,mode,quantity,price}=command;
    if (kind==='accept' || kind==='buy') {
      const order=orders.get(command.orderId), goodId=order?.goodId??command.goodId;
      if (kind==='buy') {
        changeStock(instance,siteId,goodId,-quantity);
        if (!db.prepare('UPDATE game_trade_purses SET marks=marks-? WHERE hero_id=? AND marks>=?')
          .run(price*quantity,p.id,price*quantity).changes) throw error('Your trade purse cannot cover this purchase.');
      }
      const id=randomUUID();
      db.prepare(`INSERT INTO game_trade_loads(id,instance_id,owner_id,party_id,driver_id,order_id,good_id,mode,source_id,target_id,quantity,region_id,x,y)
        VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(id,instance,p.id,p.party_id,room?null:p.id,order?.id??null,goodId,mode,
        order?.sourceId??siteId,order?.targetId??null,quantity??0,p.region_id,p.x,p.y);
      crew.run(id,p.id);
    } else {
      const l=db.prepare('SELECT * FROM game_trade_loads WHERE instance_id=? AND id=?').get(instance,loadId);
      if (kind==='take') db.prepare('UPDATE game_trade_loads SET driver_id=? WHERE id=?').run(p.id,l.id);
      if (kind==='park') detach.run(l.id);
      if (kind==='cancel') db.prepare('DELETE FROM game_trade_loads WHERE id=?').run(l.id);
      if (kind==='load') {
        changeStock(instance,l.source_id,l.good_id,-1);
        db.prepare('UPDATE game_trade_loads SET quantity=quantity+1 WHERE id=?').run(l.id);
        crew.run(l.id,p.id);
      }
      if (kind==='deliver' || kind==='sell') {
        changeStock(instance,siteId,l.good_id,l.quantity,true);
        let payees=[l.owner_id],total=l.quantity*price;
        if (kind==='deliver') {
          crew.run(l.id,p.id);
          payees=db.prepare('SELECT hero_id FROM game_trade_crew WHERE load_id=? ORDER BY hero_id').all(l.id).map(c=>c.hero_id);
          total=l.quantity*orders.get(l.order_id).wage;
        }
        const share=Math.floor(total/payees.length),remainder=total%payees.length;
        payees.forEach((hero,index)=>{
          const amount=share+(index<remainder?1:0);
          if (amount) {credit.run(hero,amount);markOwner(heroUser.get(hero).user_id);}
        });
        db.prepare('DELETE FROM game_trade_loads WHERE id=?').run(l.id);
      }
    }
    announce(instance,time);
    return action.label+' confirmed.';
  }
  function moveLoad(p,l,from,to) {
    if (l.region_id!==p.region_id || Math.hypot(from.x-l.x,from.y-l.y)>siteRange) {
      detach.run(l.id);
      return;
    }
    if (l.mode==='cart' && p.region_id==='mistHarbor' &&
        (districtAt(p.region_id,from.x,from.y)?.id==='knellwater-marsh') !==
        (districtAt(p.region_id,to.x,to.y)?.id==='knellwater-marsh')) {
      throw error('The boardwalk is too narrow for a handcart. Park it or use the freight scow.');
    }
    position.run(p.region_id,to.x,to.y,l.id);
    if (l.order_id && l.owner_id!==p.id) crew.run(l.id,p.id);
    return true;
  }
  function travel(p,instance,exit,time) {
    const l=driven.get(instance,p.id);
    if (!l) return;
    if (!close(p,l)) { detach.run(l.id);return; }
    if (l.mode==='cart' && !cartCanUseExit(exit.id)) throw error('This crossing is for foot passengers. Park the cart or take the freight route.');
    position.run(exit.to,exit.arrival.x,exit.arrival.y,l.id);
    if (l.order_id && l.owner_id!==p.id) crew.run(l.id,p.id);
    announce(instance,time);
  }
  function movement(p,instance,from,to,time,group) {
    const changed=site=>inReach(p.region_id,from,site)!==inReach(p.region_id,to,site);
    const atSite=(sitesByRegion.get(p.region_id)??[]).some(changed);
    if (group) {
      if (!occupiedGroups.has(group)) occupiedGroups.set(group,Boolean(hasLoads.get(instance)));
      if (!occupiedGroups.get(group)) return atSite;
    }
    const local=movementLoads.all({instance,hero:p.id,party:p.party_id,region:p.region_id,
      minX:Math.min(from.x,to.x)-siteRange,maxX:Math.max(from.x,to.x)+siteRange,
      minY:Math.min(from.y,to.y)-siteRange,maxY:Math.max(from.y,to.y)+siteRange});
    const vehicle=local.find(l=>l.driver_id===p.id);
    if (vehicle && moveLoad(p,vehicle,from,to) && atSite) announce(instance,time);
    return atSite || local.some(l=>l!==vehicle && changed(l));
  }
  function park(p,instance,time) {
    if (p?.is_admin || !instance) return;
    const l=driven.get(instance,p.id);
    if (l) { detach.run(l.id);announce(instance,time); }
  }
  return {act,view,movement,travel,wake,park,freightDestination};
}
