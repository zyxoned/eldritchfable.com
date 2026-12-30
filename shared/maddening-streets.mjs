// Adjacent cells and the ground between them are permanent. The two spans
// close across the street between cell centres, never under a player's feet.
export const BELL_INTERVAL = 90000;
export const BELL_WARNING = 7000;
export const BELL_STREETS = [
  {id:'upper-gallery',name:'Upper gallery',x:42.5,y:27},
  {id:'lower-arcade',name:'Lower arcade',x:43.5,y:39},
];
export const SHELTER_MURALS = [
  {id:'cup',x:41,y:30,name:'Offering cup'},
  {id:'hand',x:38,y:34,name:'Open hand'},
  {id:'reed',x:46,y:37,name:'Bent reed'},
  {id:'fish',x:44,y:33,name:'Blind fish'},
];
export const withinBellStreets = (region,point) => region==='amberReach' && point
  && point.x>=30 && point.x<54 && point.y>=24 && point.y<44;

export function bellTime(instanceId,time) {
  const seed=Number.parseInt(String(instanceId??'').replaceAll('-','').slice(-6),16) || 0;
  const clock=Math.floor(time)+seed%BELL_INTERVAL;
  return {phase:Math.floor(clock/BELL_INTERVAL)%2,elapsed:clock%BELL_INTERVAL};
}

// Stop forward movement at a closed span and allow motion parallel to its
// face. When the bell catches a hero in the threshold, either side is safe
// from the centre line and movement back onto their own side is always free.
export function bellPassage(region,from,to,phase) {
  if ((phase!==0 && phase!==1) || !withinBellStreets(region,from)) return to;
  const gate=BELL_STREETS[1-phase], dx=to.x-from.x;
  if (!dx || (from.x-gate.x)*dx>=0) return to;
  const direction=Math.sign(dx), edge=gate.x-direction*.2;
  if ((to.x-edge)*direction<=0) return to;
  const enter=Math.max(0,(edge-from.x)/dx);
  const leave=Math.min(1,(gate.x+direction*.2-from.x)/dx);
  const y1=from.y+(to.y-from.y)*enter, y2=from.y+(to.y-from.y)*leave;
  if (Math.min(y1,y2)>gate.y+.7 || Math.max(y1,y2)<gate.y-.7) return to;
  return {x:Math.abs(from.x-gate.x)<.2 ? from.x : edge, y:to.y};
}
