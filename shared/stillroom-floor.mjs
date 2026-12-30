// Same metre-native X/Y (Three X/Z) record used by LANTERN_INN. Exterior custody
// remains the Glade's existing Brook Ward door at 15,12.
const point=(x,y)=>Object.freeze({x,y});
const fixture=(id,left,top,right,bottom)=>Object.freeze({id,left,top,right,bottom});

export const STILLROOM_FLOOR=Object.freeze({
  id:'the-stillroom',width:12,depth:10,
  spawn:point(6,8.65),
  anchors:Object.freeze({door:point(6,9.38),press:point(3.77,3.13),jars:point(9.68,2.60)}),
  obstacles:Object.freeze([
    fixture('brick-still',.32,2.58,2.05,5.82),
    fixture('herb-press',2.35,.63,5.52,2.25),
    fixture('parcel-shelf',8.07,.36,11.62,1.78),
    fixture('wash-bowl',3.95,8.64,4.68,9.46),
  ]),
});
export const STILLROOM_RESIDENT_ANCHORS=Object.freeze({
  'glade-herb-tender':point(4.54,2.83),
  'brook-reed-cutter':point(6.1,3.53),
});
