// Viewport size, resize wiring, coin icon.
// Extracted from legacy main.ts (build b20261226-30 refactor): props are
// the shared BloomContext, events flow through ctx functions, destroy()
// removes listeners registered via ctx.listen. Behaviour preserved.
import type { BloomContext, BloomModule } from "./context";
import { iconHTML as iconHTML__raw } from "../assets";
const iconHTML: typeof import("../assets").iconHTML = iconHTML__raw;
import { PIXI as PIXI__raw } from "../garden/pixi";
const PIXI: typeof import("../garden/pixi").PIXI = PIXI__raw;

export function registerViewport(ctx: BloomContext): void {
ctx.resize = function resize(){ctx.DPR=Math.min(devicePixelRatio||1,2);const vv=window.visualViewport;if(ctx.wrap&&vv){const keyboardOpen=vv.height<window.innerHeight-80;ctx.wrap.style.height=keyboardOpen?Math.round(vv.height)+'px':'';ctx.wrap.style.transform=keyboardOpen&&vv.offsetTop>0?'translateY('+Math.round(vv.offsetTop)+'px)':''}ctx.VW=ctx.wrap?ctx.wrap.clientWidth:innerWidth;ctx.VH=vv?Math.round(vv.height):(ctx.wrap?ctx.wrap.clientHeight:innerHeight);ctx.safeBandCache=null;if(window.__pixiResize)window.__pixiResize();ctx.draw()};
}

export function initViewport(ctx: BloomContext): BloomModule {
window.PIXI = PIXI;
ctx.cv = document.getElementById('c') as HTMLCanvasElement;
ctx.wrap = document.getElementById('wrap') as HTMLElement;
(document.getElementById('coinIcon') as HTMLElement).innerHTML=iconHTML('coin',30);
ctx.VW = 390;
ctx.VH = 844;
ctx.DPR = 1;
ctx.safeBandCache = null;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
ctx.reduced = reducedMotion.matches;
// PR-087: honour the preference live, not only at boot.
ctx.listen(reducedMotion, 'change', (event: MediaQueryListEvent) => {
  ctx.reduced = event.matches;
  ctx.draw();
});
ctx.listen(window, 'resize',ctx.resize);
ctx.listen(window, 'orientationchange',()=>setTimeout(ctx.resize,60));
ctx.listen(window, 'load',ctx.resize);
if(window.visualViewport){ctx.listen(visualViewport, 'resize',ctx.resize);ctx.listen(visualViewport, 'scroll',ctx.resize)}
  return { destroy: () => ctx.destroyListeners("app/viewport") };
}
