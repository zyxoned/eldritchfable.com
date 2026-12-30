// Both bells sit on the same river. Each skiff sails on demand, waits at the
// opposite steps, then returns empty to its own bell. Times are server epochs.
export const ECHO_FERRY_BOARD_MS = 1200;
export const ECHO_FERRY_SAIL_MS = 4800;
export const ECHO_FERRY_LAND_MS = ECHO_FERRY_BOARD_MS + ECHO_FERRY_SAIL_MS;
const turnMs = 650;
export const ECHO_FERRY_HOME_MS = ECHO_FERRY_LAND_MS + turnMs*2 + ECHO_FERRY_SAIL_MS;
export const ECHO_BELLS = [
  {id:'echo-west-bell',name:'Ring the west bell for the east ash steps',x:11,y:36,arrival:{x:16,y:30}},
  {id:'echo-east-bell',name:'Ring the east bell for the west ash steps',x:15,y:30,arrival:{x:10,y:36}},
];
export const echoBell = id => ECHO_BELLS.find(bell=>bell.id===id);
const river = [[11.84,36.08],[12.70,35.86],[13.04,34.48],[13.11,32.65],[13.32,31.25],[13.57,30.14],[14.37,30.02]];
const lengths = river.slice(1).map(([x,y],i)=>Math.hypot(x-river[i][0],y-river[i][1]));
const length = lengths.reduce((sum,distance)=>sum+distance,0);
const mix = (a,b,amount) => a+(b-a)*amount;
function waterPoint(fraction,east) {
  let remaining = Math.max(0,Math.min(1,fraction))*length;
  let i=0;
  while(i<lengths.length-1 && remaining>lengths[i]) remaining-=lengths[i++];
  const [x,y]=river[i], [nx,ny]=river[i+1], part=remaining/lengths[i];
  // The two skiffs use separate sides of the channel and opposing moorings
  // at each jetty, including when both skiffs are at the same bank.
  const lane=east ? .30 : -.30;
  return {x:mix(x,nx,part)+lane*Math.sin(fraction*Math.PI),
    y:mix(y,ny,part)+lane*Math.cos(fraction*Math.PI)};
}
const clamp = n=>Math.max(0,Math.min(1,n));
export function echoBoatPose(exitId,elapsed) {
  const east=exitId===ECHO_BELLS[1].id;
  const returnAt=ECHO_FERRY_LAND_MS+turnMs, homeAt=returnAt+ECHO_FERRY_SAIL_MS;
  const outbound=clamp((elapsed-ECHO_FERRY_BOARD_MS)/ECHO_FERRY_SAIL_MS);
  const homebound=clamp((elapsed-returnAt)/ECHO_FERRY_SAIL_MS);
  const progress=outbound-homebound;
  const fraction=east ? 1-progress : progress;
  const point=waterPoint(fraction,east);
  const ahead=waterPoint(clamp(fraction+.035),east), behind=waterPoint(clamp(fraction-.035),east);
  const turn=clamp((elapsed-ECHO_FERRY_LAND_MS)/turnMs)+clamp((elapsed-homeAt)/turnMs);
  const angle=Math.atan2(ahead.y-behind.y,ahead.x-behind.x)+(Number(east)+turn)*Math.PI;
  return {...point,angle,moving:elapsed>ECHO_FERRY_BOARD_MS && elapsed<ECHO_FERRY_LAND_MS || elapsed>returnAt && elapsed<homeAt};
}
const seats=[[0,0],[-.44,0],[.40,0],[-.22,-.13],[.17,.13],[-.22,.15],[.17,-.15],[-.52,.14],[.50,.12],[.48,-.14]];
export function echoRiderPose(exitId,elapsed,seat=0) {
  const bell=echoBell(exitId), boat=echoBoatPose(exitId,elapsed);
  if(!bell) return null;
  // Passengers keep a distinct place on the keel; everyone steps off at the
  // same protected regroup point on shore. Include the two permitted visitors.
  const [along,across]=seats[seat] || seats[0];
  const x=boat.x+along*Math.cos(boat.angle)-across*Math.sin(boat.angle);
  const y=boat.y+along*Math.sin(boat.angle)+across*Math.cos(boat.angle);
  if(elapsed<400) {
    const t=Math.max(0,elapsed/400);
    return {x:mix(bell.x,x,t),y:mix(bell.y,y,t)};
  }
  const t=Math.max(0,Math.min(1,(elapsed-(ECHO_FERRY_LAND_MS-460))/460));
  return {x:mix(x,bell.arrival.x,t),y:mix(y,bell.arrival.y,t)};
}
