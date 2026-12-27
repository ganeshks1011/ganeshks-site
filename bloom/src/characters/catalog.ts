// Animal catalogue + gait table. Runtime state (_rt) is attached by
// the movement system, never persisted in the save.
export interface AnimalRuntime {
  t: number; last: number; face: number; dirX: number; dirY: number;
  prevState?: string; leaveUntil?: number; lastAnchor?: unknown;
  smooth?: { x: number; y: number }; vx?: number; vy?: number;
  speed?: number; gait?: number; [key: string]: unknown;
}
export interface AnimalDef {
  kind: string; name: string; unlock: number; scale: number; pad: number;
  phase: number; speed: number; always?: boolean; fav: string[];
  favLabel: string; love: string; _rt?: AnimalRuntime;
}
export interface Gait { top: number; cadence: number; bob: number; lean: number; pause: string }

export const ANIMALS: AnimalDef[] = [
 {kind:'dog',name:'Dog',unlock:0,scale:1,pad:56,phase:.3,speed:24000,always:true,
  fav:[],favLabel:'the boy',love:'follows'},
 {kind:'cat',name:'Cat',unlock:11,scale:1,pad:64,phase:.1,speed:26000,
  fav:['shiso','aojiso','akajiso','mitsuba','yomogi','sansho','myouga'],
  favLabel:'shiso and garden herbs',love:'loves'},
 {kind:'coati',name:'Coati',unlock:23,scale:1.05,pad:78,phase:.42,speed:30000,
  fav:['kaki','mikan','biwa','momo','ringo','ichijiku','amanatsu','sakuranbo'],
  favLabel:'ripe kaki and sweet fruit',love:'loves ripe'},
 {kind:'frog',name:'Frog',unlock:15,scale:.8,pad:0,phase:.7,speed:16000,
  fav:['lotus','suiren','iris_hanashobu','renkon','gama','ashi'],
  favLabel:'lotus by the pond',love:'loves'},
 {kind:'tanuki',name:'Tanuki',unlock:24,scale:1,pad:70,phase:.25,speed:34000,
  fav:['kabocha','satsumaimo','jagaimo','daikon','gobou'],
  favLabel:'ripe kabocha and sweet potato',love:'loves ripe'},
 {kind:'rabbit',name:'Rabbit',unlock:27,scale:.9,pad:84,phase:.58,speed:22000,
  fav:['mizuna','komatsuna','hourensou','ninjin','daikon'],
  favLabel:'leafy greens and carrots',love:'loves'},
 {kind:'deer',name:'Deer',unlock:34,scale:1.5,pad:110,phase:.85,speed:42000,
  fav:['sakura_crop','sakura_pink','ume','hanamizuki','momiji'],
  favLabel:'sakura and ume blossom',love:'loves'}];
export const GAIT: Record<string, Gait> = {
 dog:{top:150,cadence:.13,bob:2.6,lean:.05,pause:'sniff'},
 cat:{top:105,cadence:.10,bob:1.4,lean:.03,pause:'groom'},
 coati:{top:115,cadence:.12,bob:2.0,lean:.06,pause:'sniff'},
 frog:{top:75,cadence:.16,bob:7.0,lean:.02,pause:'sit'},
 tanuki:{top:90,cadence:.09,bob:2.2,lean:.07,pause:'sniff'},
 rabbit:{top:135,cadence:.17,bob:8.0,lean:.04,pause:'graze'},
 deer:{top:95,cadence:.07,bob:2.8,lean:.03,pause:'look'}};
const _PEST_GAIT_MOVED = {
 rodent:{bob:2.4,rate:1/140},aphid:{bob:.8,rate:1/90},bird:{bob:3.4,rate:1/200},
 snail:{bob:.5,rate:1/700},boar:{bob:2.8,rate:1/260}};
