// Picker shell, SVG condition/need/time icons.
// Extracted from legacy main.ts (build b20261226-30 refactor): props are
// the shared BloomContext, events flow through ctx functions, destroy()
// removes listeners registered via ctx.listen. Behaviour preserved.
import type {
  BloomContext, BloomModule, SeedPickerElement,
} from "../app/index";
import type { CropDef } from "../types";
import { cellCentre } from "../index";
import { realGrowMs } from "../systems/index";
import { modalGuard } from "./modal";

/** Pure badge glyphs (no ctx): the gallery renders the same icons
 *  as the game, so its seed tray stays representative. */
const SVG_PATHS: Record<string, string> = {
 sun:'<circle cx="12" cy="12" r="4.5" fill="currentColor"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.5 4.5l2 2M17.5 17.5l2 2M19.5 4.5l-2 2M6.5 17.5l-2 2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
 moon:'<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z" fill="currentColor"/>',
 search:'<circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M16 16l5 5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
 filter:'<path d="M4 5h16l-6.2 7.2V19l-3.6-2v-4.8L4 5z" fill="currentColor"/>',
 bee:'<path d="M5 10.5C4 8.5 2.8 7.5 1.6 7.2" stroke="#35241f" stroke-width="1.4" fill="none" stroke-linecap="round"/><ellipse cx="11" cy="7.2" rx="5" ry="2.6" fill="#eaf6ff" stroke="#7aa7c4" transform="rotate(-18 11 7.2)"/><ellipse cx="15.5" cy="6.8" rx="4" ry="2.2" fill="#eaf6ff" stroke="#7aa7c4" transform="rotate(8 15.5 6.8)"/><path d="M20.2 11.8 23 14l-2.8 2.2z" fill="#35241f"/><ellipse cx="13.5" cy="14" rx="7" ry="5" fill="#f8c93c" stroke="#3a2a1a" stroke-width="1.2"/><path d="M10.5 9.8Q9.5 14 10.5 18.2M14.8 9.3Q13.8 14 14.8 18.7" stroke="#35241f" stroke-width="2.2" fill="none"/><circle cx="5.2" cy="13" r="3.4" fill="#35241f"/><circle cx="4.2" cy="12" r=".9" fill="#fff8e6"/>',
 leaf:'<path d="M5 19C5 10 11 4 20 4c0 9-5 15-13 15l-2 1z" fill="currentColor"/><path d="M5 19C8 14 12 10 17 7" stroke="#35241f" stroke-width="1.8" fill="none"/>',
 shade:'<path d="M12 3a9 9 0 1 0 0 18z" fill="currentColor"/><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/>',
 drop:'<path d="M12 3c3.5 4.6 6 8.2 6 11.4A6 6 0 0 1 6 14.4C6 11.2 8.5 7.6 12 3z" fill="currentColor"/>',
 spacing:'<circle cx="12" cy="12" r="3" fill="currentColor"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
 bean:'<path d="M8 4c6 0 10 5 9 10-1 4-5 7-9 6S3 15 4 10 5 4 8 4z" fill="currentColor"/><circle cx="10" cy="10" r="2.2" fill="#35241f" opacity=".45"/>',
 pair:'<circle cx="8.5" cy="12" r="5.5" fill="currentColor" opacity=".65"/><circle cx="15.5" cy="12" r="5.5" fill="currentColor"/>',
 rotate:'<path d="M20 12a8 8 0 1 1-2.3-5.6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M20 3v5h-5z" fill="currentColor"/>',
 flask:'<path d="M10 3h4M11 3v6l-5 9a2.4 2.4 0 0 0 2 3.6h8A2.4 2.4 0 0 0 18 18l-5-9V3" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M8 15h8l2 3.4H6z" fill="currentColor"/>',
 wave:'<path d="M2 9c3-3 6-3 10 0s7 3 10 0M2 15c3-3 6-3 10 0s7 3 10 0" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
 rice:'<path d="M12 22V10M12 10C9 7 8 4 8 2M12 10c3-3 4-6 4-8M12 14C9 12 6 11 4 11M12 14c3-2 6-3 8-3" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
 channel:'<path d="M3 20h18M5 20c2-4 4-6 7-6s5 2 7 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M12 3c2.4 3.2 4 5.6 4 7.8a4 4 0 0 1-8 0C8 8.6 9.6 6.2 12 3z" fill="currentColor"/>',
 clock:'<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M12 7v5l3.5 2" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
 grid:'<rect x="4" y="4" width="7" height="7" rx="1.5" fill="currentColor"/><rect x="13" y="4" width="7" height="7" rx="1.5" fill="currentColor"/><rect x="4" y="13" width="7" height="7" rx="1.5" fill="currentColor"/><rect x="13" y="13" width="7" height="7" rx="1.5" fill="currentColor"/>'};
export function svgIconHTML(name: string, size = 20): string {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">${SVG_PATHS[name] || ""}</svg>`;
}
const COND_SVG: Record<string, string> = {pollinator:'bee',season:'leaf',shade:'shade',moist:'drop',sun:'sun',spacing:'spacing',nitrogen:'bean',companion:'pair',rotation:'rotate',soilchem:'flask'};
const COND_COLOUR: Record<string, string> = {pollinator:'#b07d1e',season:'#5d8a3a',shade:'#354b72',moist:'#276c7b',sun:'#d98a1f',spacing:'#627a3d',nitrogen:'#7a4a21',companion:'#964732',rotation:'#5d7742',soilchem:'#7a5fd0'};
const NEED_SVG: Record<string, string> = {pond:'wave',paddy:'rice',irrigation:'channel'};
export function condIconHTML(cond: string, size = 17): string {
  return `<span style="color:${COND_COLOUR[cond] || '#405535'};line-height:0;display:inline-flex">${svgIconHTML(COND_SVG[cond] || 'leaf', size)}</span>`;
}
export function needIconHTML(needs: string, size = 17): string {
  return `<span style="color:#276c7b;line-height:0;display:inline-flex">${svgIconHTML(NEED_SVG[needs] || 'drop', size)}</span>`;
}
/** The one seed-card badge: glyph only (content review
 *  2026-12-28: word pills made the tray a spec table; the card
 *  aria-label carries the word). Animal attraction lives in the
 *  detail chips, not a second corner glyph. */
export function seedBadgeHTML(
  crop: { cond?: string; needs?: string },
): string {
  return crop.needs
    ? needIconHTML(crop.needs, 22) : condIconHTML(crop.cond || 'moist', 22);
}

export function registerSeedIcons(ctx: BloomContext): void {
ctx.hidePicker = function hidePicker(){try{window.scrollTo(0,0);ctx.wrap.scrollTop=0;ctx.wrap.scrollLeft=0}catch(e){}const wasOpen=ctx.picker.classList.contains('open');ctx.picker.classList.remove('open');if(wasOpen)modalGuard.close(ctx.picker);document.body.classList.remove('picker-open');ctx.picker.style.transform='';ctx.selected=null;ctx.ghostCell=null;ctx.picker.querySelectorAll('.seedCard.current').forEach((e: Element)=>e.classList.remove('current'));ctx.updateGhost()};
ctx.animateCam = function animateCam(){if(!ctx.camTarget)return;ctx.drawNow();if(ctx.camTarget)requestAnimationFrame(ctx.animateCam)};
ctx.nudgeForSheet = function nudgeForSheet(ci: number){
 // Keep selected soil AND the BUY LAND sign visible above the sheet.
 const sheetTop=ctx.VH-ctx.picker.offsetHeight-6;
 const sel=cellCentre(ctx.S.cells[ci]),sp=ctx.toScreen(sel[0],sel[1]);
 const fp=ctx.frontierPos(),fs=ctx.toScreen(fp[0],fp[1]);
 const zSign=Math.max(.55,Math.min(1.35,ctx.S.cam.z));
 let lowest=sp[1]+24*ctx.S.cam.z; // selected diamond bottom
 // only account for the sign if it is (or would be) in the visible band
 if(fs[1]+74*zSign>sheetTop-220)lowest=Math.max(lowest,fs[1]+74*zSign);
 let dy=lowest-sheetTop; // px the scene must move up
 if(sp[1]-dy<170)dy=Math.min(dy,sp[1]-170); // don't push soil under HUD
 if(Math.abs(dy)>2){ctx.camTarget={x:ctx.S.cam.x,
   y:Math.max(ctx.homeCam.y-240,Math.min(ctx.homeCam.y+160,ctx.S.cam.y+dy/ctx.S.cam.z)),z:ctx.S.cam.z};
  ctx.animateCam()}};
ctx.svgIcon = function svgIcon(n: string,size?: number){return svgIconHTML(n,size||20)};
ctx.timeIcon = function timeIcon(c: CropDef){ // sun = today, moon = tomorrow, moon+n = n days
 const ms=realGrowMs(c);
 if(ms<=30*60e3)return '<span style="color:#d98a1f;line-height:0">'+ctx.svgIcon('sun',17)+'</span>';
 const d=ms>=36*3600e3?2:ms>=20*3600e3?1:0;
 return '<span style="color:#354b72;line-height:0;display:inline-flex;align-items:center;gap:1px">'+ctx.svgIcon('moon',15)+(d>0?'<b style="font-size:11px">'+d+'</b>':'')+'</span>'};
ctx.condIcon = function condIcon(c: CropDef,size?: number){return condIconHTML(c.cond as string,size||17)};
ctx.needIcon = function needIcon(c: CropDef,size?: number){return needIconHTML(c.needs as string,size||17)};
}

export function initSeedIcons(ctx: BloomContext): BloomModule {
ctx.picker = (document.getElementById('picker') as SeedPickerElement);
ctx.pickerGroup = 'foryou';
ctx.pickerExpanded = false;
ctx.GROUP_ICON = {foryou:'sakura_sprout',flower:'plant_ajisai',veg:'plant_kabocha',fruit:'plant_ichigo',herb:'plant_shiso',tree:'plant_sakura_crop',water:'plant_lotus'};
ctx.COND_SVG = {pollinator:'bee',season:'leaf',shade:'shade',moist:'drop',sun:'sun',spacing:'spacing',nitrogen:'bean',companion:'pair',rotation:'rotate',soilchem:'flask'};
ctx.NEED_SVG = {pond:'wave',paddy:'rice',irrigation:'channel'};
  return { destroy: () => ctx.destroyListeners("ui/seedIcons") };
}
