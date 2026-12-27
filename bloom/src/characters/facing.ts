export interface FacingState { face: number; dirX: number; dirY: number }

// ---- universal character facing (boy + animals; loader mirrors this in CSS) ----
// Rule every character follows, always:
//  1. Moving: face the travel velocity.  2. Acting: face the target/tool point.
//  3. Idle/sleep/sniff: retain last facing.  4. Mostly-vertical vectors keep the
//     previous horizontal facing (hysteresis deadband) so sprites never jitter-flip.
// Sprites are side-profile; nativeFacing is the direction the artwork faces unflipped
// (+1 right, -1 left). Rendered scale.x sign = face * nativeFacing.
export const SPRITE_FACING: Record<string, 1 | -1> ={gardener:1,animal_dog:1,animal_cat:1,animal_coati:1,animal_frog:1,
 animal_tanuki:1,animal_rabbit:1,animal_deer:1};
export function facingForVector(dx: number, dy: number, prevFace: number, deadband?: number): 1 | -1 {
 const prev=(prevFace<0?-1:1) as 1 | -1,db=deadband==null?Math.max(3,Math.abs(dy)*.18):deadband;
 if(!isFinite(dx)||Math.abs(dx)<=db)return prev;
 return dx>0?1:-1}
export function applyFacing(st: FacingState, dx: number, dy: number, deadband?: number): 1 | -1 {
 const len=Math.hypot(dx,dy);
 if(len>0.001){st.dirX=dx/len;st.dirY=dy/len}
 st.face=facingForVector(dx,dy,st.face,deadband);return st.face as 1 | -1}
export function facingScaleX(face: number, nativeFacing: number): 1 | -1 {return ((face<0?-1:1)*(nativeFacing<0?-1:1)) as 1 | -1}
