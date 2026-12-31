// window.__bloom test/debug surface + ?test=1 self-check.
// Extracted from legacy main.ts (build b20261226-30 refactor): props are
// the shared BloomContext, events flow through ctx functions, destroy()
// removes listeners registered via ctx.listen. Behaviour preserved.
import type { BloomContext, BloomModule } from "./context";
import { gridPoint, cellPoly, cellCentre } from "../index";
import { SPRITE_FACING, facingForVector, applyFacing, facingScaleX, ANIMALS } from "../characters/index";
import { CROPS, COND_TEXT, COND_BONUS, harvestsFor, isPerennial, harvestsLeft, glossOf, displayName, PLANT_GROUPS, groupOf, groupCounts } from "../plants/index";
import { fmtWait } from "../core/format";
import { priceFor, cleanGardenNameInput, sanitizeGardenName, freshState, milestoneFor } from "../state/index";
import { fmtMarketLeft, realGrowMs, growLabel } from "../systems/index";
import { encodeVisitSnapshot, encodeVisitSnapshotV3, decodeVisitSnapshot, decodeBackupHash } from "../save/index";

export function registerDebugSurface(ctx: BloomContext): void {

}

export function initDebugSurface(ctx: BloomContext): BloomModule {
ctx.syncMarket();
window.__bloom={growLabel,clampRipeAt: ctx.clampRipeAt,PESTS: ctx.PESTS,updatePests: ctx.updatePests,clearPest: ctx.clearPest,scarePest: ctx.scarePest,animalPresent: ctx.animalPresent,showMarket: ctx.showMarket,marketOffer: ctx.marketOffer,seedCost: ctx.seedCost,sellPriceFor: ctx.sellPriceFor,priceLine: ctx.priceLine,marketPremium: ctx.marketPremium,fmtMarketLeft,syncMarket: ctx.syncMarket,get state(){return ctx.S},sell: ctx.sell,isHarvestPending: ctx.isHarvestPending,buyLand: ctx.buyLand,plant: ctx.plant,harvestCell: ctx.harvestCell,harvestsFor,harvestsLeft,isPerennial,migrateHarvests: ctx.migrateHarvests,regrowMs: ctx.regrowMs,isUnlocked: ctx.isUnlocked,milestoneMet: ctx.milestoneMet,predecessors: ctx.predecessors,unlockReason: ctx.unlockReason,habitatFactor: ctx.habitatFactor,levelSeals: ctx.levelSeals,gardenTier: ctx.gardenTier,showLevel: ctx.showLevel,nextPlantMilestone: ctx.nextPlantMilestone,openSheet: ctx.openSheet,closeSheets: ctx.closeSheets,tap: ctx.tap,cellCentre,cellPoly,gridPoint,signAt: ctx.signAt,gardenBounds: ctx.gardenBounds,frontierPos: ctx.frontierPos,frontierCell: ctx.frontierCell,toScreen: ctx.toScreen,toWorld: ctx.toWorld,frameGarden: ctx.frameGarden,price: ctx.price,priceFor,bulkHarvest: ctx.bulkHarvest,bulkPlant: ctx.bulkPlant,demandCap: ctx.demandCap,draw: ctx.draw,drawNow: ctx.drawNow,ANIMALS,animalSpot: ctx.animalSpot,animalPosAt: ctx.animalPosAt,animalObstacles: ctx.animalObstacles,animalSignRects: ctx.animalSignRects,inSignRect: ctx.inSignRect,resolveAnimalPos: ctx.resolveAnimalPos,animalAttraction: ctx.animalAttraction,attractionForCrop: ctx.attractionForCrop,animalHintForCrop: ctx.animalHintForCrop,animalMeterText: ctx.animalMeterText,updateAnimalPresence: ctx.updateAnimalPresence,animalRuntime: ctx.animalRuntime,migrateAnimalFriends: ctx.migrateAnimalFriends,drawAmbient: ctx.drawAmbient,SPRITE_FACING,facingForVector,applyFacing,facingScaleX,updateBoy: ctx.updateBoy,get layers(){return ctx.L},
 setArmed(k?: string | null){ctx.armedSeed=k as string | null},sowTargets: ctx.sowTargets,thirstyTargets: ctx.thirstyTargets,jumpToNextThirsty: ctx.jumpToNextThirsty,bulkWater: ctx.bulkWater,clearPlot: ctx.clearPlot,undoClear: ctx.undoClear,sowOtherEmpty: ctx.sowOtherEmpty,emptyByType: ctx.emptyByType,jumpToNextSowTarget: ctx.jumpToNextSowTarget,openSeedPickerForCell: ctx.openSeedPickerForCell,bulkPlantPlan: ctx.bulkPlantPlan,safeBand: ctx.safeBand,cellAt: ctx.cellAt,get nameSignWorld(){return ctx.nameSignWorld},get buySignWorld(){return ctx.buySignWorld},get sowFocusKey(){return ctx.sowFocusKey},toast: ctx.toast,actionToast: ctx.actionToast,clearToast: ctx.clearToast,get toastState(){return{busy:ctx.toastBusy,agg:ctx.toastAgg,text:(document.getElementById('toast') as HTMLElement).textContent,shown:(document.getElementById('toast') as HTMLElement).classList.contains('show')}},showPicker: ctx.showPicker,hidePicker: ctx.hidePicker,openLand: ctx.openLand,clampCam: ctx.clampCam,decorList: ctx.decorList,backdropParallax: ctx.backdropParallax,get pixi(){return ctx.app},get pixiReady(){return ctx.pixiReady},get atlasLoaded(){return Object.keys(ctx.atlasLoaded).map(Number)},loadAtlas: ctx.loadAtlas,neededTiers: ctx.neededTiers,canPlant: ctx.canPlant,CROPS,conditionMet: ctx.conditionMet,conditionMetFor: ctx.conditionMetFor,COND_TEXT,COND_BONUS,glossOf,displayName,fmtWait,bulkPlantEstimate: ctx.bulkPlantEstimate,tomorrowLines: ctx.tomorrowLines,realGrowMs,tomorrowPicture: ctx.tomorrowPicture,postcard: ctx.postcard,gardenLevel: ctx.gardenLevel,nextUnlock: ctx.nextUnlock,nextLandType: ctx.nextLandType,renderSeedGrid: ctx.renderSeedGrid,showPlant: ctx.showPlant,phaseNow: ctx.phaseNow,seasonNow: ctx.seasonNow,syncCurrentSeed: ctx.syncCurrentSeed,milestoneFor,nextMilestone: ctx.nextMilestone,bonusBreakdown: ctx.bonusBreakdown,harmonyForCell: ctx.harmonyForCell,sellValue: ctx.sellValue,showDiscovery: ctx.showDiscovery,dawnBloom: ctx.dawnBloom,morningFine: ctx.morningFine,get horizon(){return ctx.horizonY},get boy(){return ctx.boy},boyVisit: ctx.boyVisit,groupOf,groupCounts,grownInGroup: ctx.grownInGroup,PLANT_GROUPS,setMusic: ctx.setMusic,get frameEMA(){return ctx.frameEMA},get ambientDecor(){return ctx.ambientDecor.length},burst: ctx.burst,coinPop: ctx.coinPop,get particleCount(){return ctx.particles.length},get reducedMotion(){return !!ctx.reduced},get musicOn(){return ctx.musicOn},get musicStarted(){return ctx.music.started},get homeCam(){return ctx.homeCam},currentRequest: ctx.currentRequest,requestReady: ctx.requestReady,favourFor: ctx.favourFor,collectRequest: ctx.collectRequest,setBoyMode: ctx.setBoyMode,syncModeUI: ctx.syncModeUI,modeCounts: ctx.modeCounts,suggestedMode: ctx.suggestedMode,waterCell: ctx.waterCell,dailyBloom: ctx.dailyBloom,get boyMode(){return ctx.boyMode},get companionPairCount(){return ctx.companionPairCount||0},get sakura(){return ctx.sakuraState()},checkPollination: ctx.checkPollination,get pollination(){return ctx.pollinationState()},get beeFlight(){return ctx.beeFlight},checkDigSpot: ctx.checkDigSpot,tapDigSpot: ctx.tapDigSpot,get digSpot(){return ctx.digSpotState()},openPet: ctx.openPet,petAt: ctx.petAt,petAction: ctx.petAction,get pet(){return ctx.petState()},checkMysterySeed: ctx.checkMysterySeed,tapPostbox: ctx.tapPostbox,openMysterySheet: ctx.openMysterySheet,plantMysterySeed: ctx.plantMysterySeed,get mysterySeed(){return ctx.mysterySeedState()},showRequest: ctx.showRequest,showTomorrow: ctx.showTomorrow,frontierOptions: ctx.frontierOptions,handleHash: ctx.handleHash,gardenName: ctx.gardenName,sanitizeGardenName,cleanGardenNameInput,openGardenName: ctx.openGardenName,saveGardenName: ctx.saveGardenName,syncGardenNameUI: ctx.syncGardenNameUI,nameSignPos: ctx.nameSignPos,nameSignAt: ctx.nameSignAt,visitSnapshot: ctx.visitSnapshot,encodeVisitSnapshot,encodeVisitSnapshotV3,decodeVisitSnapshot,visitLink: ctx.visitLink,encodeBackupHash: ctx.encodeBackupHash,decodeBackupHash,saveEnvelope: ctx.saveEnvelope,parseSaveText: ctx.parseSaveText,validateSaveState: ctx.validateSaveState,previewSaveText: ctx.previewSaveText,previewSaveFile: ctx.previewSaveFile,replaceWithPendingLoad: ctx.replaceWithPendingLoad,undoLoad: ctx.undoLoad,openLoadSheet: ctx.openLoadSheet,get pendingLoad(){return ctx.pendingLoad},get gardens(){return ctx.gardenStore.gardens},
 get activeGardenId(){return ctx.activeGardenId},MAX_GARDENS: ctx.MAX_GARDENS,createGarden: ctx.createGarden,duplicateGarden: ctx.duplicateGarden,
 deleteGarden: ctx.deleteGarden,undoDeleteGarden: ctx.undoDeleteGarden,switchGarden: ctx.switchGarden,openGardens: ctx.openGardens,renderGardens: ctx.renderGardens,loadAsNewGarden: ctx.loadAsNewGarden,loadQrCode: ctx.loadQrCode,get postcardState(){return ctx.postcardState},get festival(){return ctx.festival},get visitMode(){return ctx.visitMode},reset(){const keepName=ctx.gardenName();ctx.S=freshState();ctx.S.gardenName=keepName;ctx.armedSeed=null;ctx.pickerExpanded=false;ctx.save();ctx.frameGarden(false);ctx.syncCurrentSeed();ctx.syncGardenNameUI();ctx.syncArmed();ctx.hint('Tap ripe crop');ctx.draw()}};
if(location.search.includes('test=1')){
 const out: string[]=[];const ok=(n: string,c?: unknown)=>out.push((c?'PASS':'FAIL')+' '+n);
 ctx.S=freshState();ctx.save();ctx.frameGarden(false);ctx.draw();
 // Self-test drives the instant bulk path synchronously; the
 // single-action contact deferral is covered by e2e (PR-072).
 ctx.bulkBoy=true;
 ok('start 60 coins 3 ready',ctx.S.coins===60&&ctx.readyCount()===3);
 const fp0=ctx.frontierPos(),poly=cellPoly(3,1);
 ok('frontier iso diamond front',Math.abs((poly[1][0]-poly[0][0])-48)<.01&&Math.abs((poly[1][1]-poly[0][1])-24)<.01&&Math.abs((poly[3][0]-poly[0][0])+48)<.01&&fp0[1]>500);
 ctx.setBoyMode('water',true);const s0=ctx.toScreen(...(cellCentre(ctx.S.cells[0]) as [number, number]));ctx.tap(s0[0],s0[1]);
 ok('tap ripe shows plant sheet',(document.getElementById('plantSheet') as HTMLElement).classList.contains('open')&&
  ((document.getElementById('plantName') as HTMLElement).textContent as string).includes('Ichigo'));
 (document.getElementById('plantActionBtn') as HTMLElement).click();
 ok('sell ripe from plant sheet',ctx.S.coins>60&&ctx.S.cells[0].stage==='young'&&ctx.S.cells[0].harvestsLeft===4&&ctx.chain.n===1);
 ok('sell ripe direct chain',ctx.sell(ctx.S.cells[1],0,0)&&ctx.chain.n===2);
 const sf=ctx.toScreen(fp0[0],fp0[1]+40);ctx.tap(sf[0],sf[1]);
 ok('sign opens land sheet',(document.getElementById('landSheet') as HTMLElement).classList.contains('open'));
 const before=ctx.S.cells.length,coinsBefore=ctx.S.coins;
 ok('buy land front cell',ctx.buyLand()&&ctx.S.cells.length===before+1&&ctx.S.cells[ctx.S.cells.length-1].col===2&&ctx.S.cells[ctx.S.cells.length-1].row===3&&ctx.price()===55);
 ctx.armedSeed='ichigo';const empty=ctx.S.cells.find(c=>c.stage==='empty');
 ok('drag-paint plant armed',!!empty&&ctx.plant(empty,'ichigo',true)&&empty.stage==='sprout');
 ok('goal/order chips',((document.getElementById('goal') as HTMLElement).textContent as string).includes('Sell')&&((document.getElementById('orderChip') as HTMLElement).textContent as string).includes('AIKO'));
 ctx.openSheet('beeSheet');ok('bee sheet',(document.getElementById('beeSheet') as HTMLElement).classList.contains('open'));ctx.closeSheets();
 ctx.bulkBoy=false;
 ctx.dailyBloom(0);ok('daily cascade blooms',ctx.dailyState.filter(Boolean).length>=1);
 const camx=ctx.S.cam.x;ctx.S.cam.x+=120;ctx.draw();ok('pan moves camera',ctx.S.cam.x!==camx);ctx.frameGarden(false);ctx.draw();
 ['todaySheet','basketSheet','menuSheet'].forEach(id=>{ctx.openSheet(id);
  ok('sheet '+id,(document.getElementById(id) as HTMLElement).classList.contains('open'))});ctx.closeSheets();
 const saved=ctx.gardenStore.gardens.find(g=>g.id===ctx.gardenStore.activeId)?.state;
 ok('save persisted gardens store',saved&&saved.cells.length===ctx.S.cells.length&&!localStorage.getItem('bloom-v2')&&!!localStorage.getItem('bloom-storage-v1'));
 const pre=document.createElement('pre');pre.id='test-results';
 pre.textContent=out.join('\n')+'\n'+out.filter(x=>x.startsWith('PASS')).length+'/'+out.length+' PASS';
 document.body.appendChild(pre);document.title='TESTS '+out.filter(x=>x.startsWith('PASS')).length+'/'+out.length;
 ctx.S=freshState();ctx.save();ctx.frameGarden(false);ctx.draw();
}
  return { destroy: () => ctx.destroyListeners("app/debugSurface") };
}
