"use strict";
/* =====================================================================
   MODULE 5 · AUTOPLAY DRIVER — same queued-turn input as a human swipe
   =====================================================================
   Drives through the same queue-a-turn rules as a human swipe, using only
   what the player can see: police positions/cones, the LKP pin, roadblocks.
   Replans a few times a second (reaction delay) with a little route noise,
   so it is good but not perfect. Head for the exit; when spotted (exit
   locked) route somewhere that puts blocks between car and police, wait
   for clear, then loop back. */
function updateAutoUI(){
  var b=document.getElementById("autoBtn");
  if(b){b.classList.toggle("on",autoMode);
    b.textContent=autoMode?"AUTO ON":"AUTO OFF";
    b.setAttribute("aria-pressed",autoMode?"true":"false");
    b.setAttribute("aria-label",autoMode?"Autoplay on. Tap to drive yourself":"Autoplay off. Tap to let AUTO drive");}
  var start=document.getElementById("startBtn");
  if(start&&autoMode)start.textContent="Start \u2014 AUTO drives";
  else if(typeof renderMenuMeta==="function")renderMenuMeta();
  refreshQueueBar();
}
function setAutoplay(on,announce){
  autoMode=!!on;
  if(G){G.autoplay=autoMode;G.autoNextPlan=0;if(autoMode)G.assisted=true;}
  updateAutoUI();
  if(G&&G.phase==="playing"){
    if(autoMode){autoPlan();if(announce)toast(autoTakeoverSeen?"AUTO":"AUTO \u00b7 "+driveHint(),1300,true);}
    else if(announce)confirmToast("You drive");
  }
}
/* Driver only weighs police a player could plausibly track: on/near screen
   (edge markers show the rest, but not their cones). */
function knownPolice(){
  var p=G.player;
  return G.police.filter(function(pol){
    return Math.hypot(pol.x-p.x,pol.y-p.y)<300;
  });
}
/* Is point (x,y) inside any known police sight cone with clear sight? */
function inAnyCone(x,y,known){
  known=known||knownPolice();
  for(var i=0;i<known.length;i++){
    var pol=known[i],dx=x-pol.x,dy=y-pol.y,d=Math.hypot(dx,dy);
    if(d<TUNING.coneRange&&Math.abs(angDiff(Math.atan2(dy,dx),pol.heading))<0.72&&
       losClear(pol.x,pol.y,x,y))return true;
  }
  return false;
}
function autoEdgeCosts(){
  /* Per-edge driving cost: road length + danger penalties, computed once
     per replan. Samples: midpoint and both ends. */
  var costs=new Float64Array(EDGES.length);
  var known=knownPolice();
  var danger=G.time>40?Math.max(0.25,1-(G.time-40)/80):1;
  var lkpRad=G.lkpActive?Math.min(220,18+(G.time-G.lkpAt)*17):0;
  for(var i=0;i<EDGES.length;i++){
    var e=EDGES[i],a=NODES[e.a],b=NODES[e.b],cost=e.len;
    var minD=1e9,nearKnown=false;
    for(var q=0;q<known.length;q++){
      var qx=e.mx-known[q].x,qy=e.my-known[q].y;
      if(qx*qx+qy*qy<255*255){nearKnown=true;break;}
    }
    if(G.cameras)for(var cm=0;cm<G.cameras.length;cm++){
      var cam=G.cameras[cm];
      var cdx=e.mx-cam.x,cdy=e.my-cam.y;
      if(cdx*cdx+cdy*cdy<110*110&&
         Math.abs(angDiff(Math.atan2(cdy,cdx),cam.angle||0))<0.5)cost+=65;
    }
    if(!nearKnown){ /* no cone/proximity penalty possible this far away */
      if(G.lkpActive&&Math.hypot(e.mx-G.lkp.x,e.my-G.lkp.y)<lkpRad)cost+=55;
      for(var r0=0;r0<G.roadblocks.length;r0++)
        if(G.roadblocks[r0].edge===i&&G.time>=G.roadblocks[r0].activeAt)cost+=240;
      cost+=(G.autoVisits[e.a]||0)*26+(G.autoVisits[e.b]||0)*26+rnd()*34;
      cost*=e.roadClass==="major"?0.93:1.1; /* avenue is faster when clear */
      costs[i]=cost;continue;
    }
    for(var s=0;s<3;s++){
      var sx=s===0?a.x:s===1?e.mx:b.x,sy=s===0?a.y:s===1?e.my:b.y;
      for(var j=0;j<known.length;j++){
        var pol=known[j],dx=sx-pol.x,dy=sy-pol.y,d2=dx*dx+dy*dy;
        if(d2<minD*minD)minD=Math.sqrt(d2);
        if(d2>=210*210)continue;
        var d=Math.sqrt(d2),clear=null;
        if(d<165&&Math.abs(angDiff(Math.atan2(dy,dx),pol.heading))<0.72){
          clear=losClear(pol.x,pol.y,sx,sy);
          if(clear)cost+=170*danger*(1-d/240);
        }
        /* While hunted, any road a pursuer can currently see is exposed:
           prefer routes that put a block between you and them. */
        if(s===1&&G.seenNow){
          if(clear===null)clear=losClear(pol.x,pol.y,sx,sy);
          if(clear)cost+=130*danger*(1-d/260);
        }
      }
    }
    if(minD<75)cost+=(75-minD)*3.2*danger;
    if(minD<30)cost+=170*danger;
    if(G.lkpActive&&Math.hypot(e.mx-G.lkp.x,e.my-G.lkp.y)<lkpRad)cost+=55;
    for(var r=0;r<G.roadblocks.length;r++)
      if(G.roadblocks[r].edge===i&&G.time>=G.roadblocks[r].activeAt)cost+=240;
    cost+=(G.autoVisits[e.a]||0)*26+(G.autoVisits[e.b]||0)*26;
    if(G.seenNow||G.searching)cost*=e.roadClass==="major"?1.12:0.82; /* narrow hides */
    cost+=rnd()*34; /* human-like imperfection: imperfect route choice */
    costs[i]=cost;
  }
  return costs;
}
function pickHideNode(){
  var p=G.player,best=-1,bs=-1e18,known=knownPolice();
  for(var i=0;i<NODES.length;i++){
    if(i===p.to||ADJ[i].length<2)continue;
    var n=NODES[i],minD=1e9;
    known.forEach(function(pol){
      minD=Math.min(minD,Math.hypot(n.x-pol.x,n.y-pol.y));
    });
    var exitD=1e18;
    G.exits.forEach(function(ex){exitD=Math.min(exitD,exitDistances(ex)[i]);});
    var score=Math.min(minD,340)*1.05
      -Math.hypot(n.x-p.x,n.y-p.y)*0.85-exitD*0.25
      +Math.cos(angDiff(Math.atan2(n.y-p.y,n.x-p.x),p.heading))*70
      -(G.autoVisits[i]||0)*45+rnd()*36;
    if(G.exits.indexOf(i)>=0)score-=260; /* exit is locked while seen */
    if(!inAnyCone(n.x,n.y,known))score+=130;
    if(score>bs){bs=score;best=i;}
  }
  return best;
}
function autoPlan(){
  if(!G||!G.autoplay||G.phase!=="playing")return;
  if(G.time<G.autoNextPlan)return;
  G.autoNextPlan=G.time+(G.replanSec||0.9); /* reaction delay between replans */
  var p=G.player,maxEye=0;
  G.police.forEach(function(pol){if(pol.visible&&pol.eye>maxEye)maxEye=pol.eye;});
  var nearCopD=1e18;
  G.police.forEach(function(pol){
    if(pol.seesNow)nearCopD=Math.min(nearCopD,
      Math.hypot(pol.x-p.x,pol.y-p.y));});
  if(G.time>Math.max(36,G.cfg.par*0.95)&&G.busted<0.78){
    /* Late run: commit to the exit instead of hiding forever. */
    G.autoHide=false;G.autoHideNode=null;
  }else if((G.seenNow&&(G.busted>0.16||nearCopD<75))||
     maxEye>(G.driver==="losbreak"?0.45:0.82)){
    /* Hide only when the sighting is close or the meter is already
       climbing; a far sighting near the exit is threaded past, not
       a reason to loop the city for a minute. */
    if(!(roadDistToExit()<130&&nearCopD>=75&&G.busted<0.3)){
      G.autoHide=true;G.autoClearSince=null;
    }
  }
  else if(G.autoHide){
    if(G.autoClearSince===null)G.autoClearSince=G.time;
    if(G.time-G.autoClearSince>0.8){G.autoHide=false;G.autoHideNode=null;}
  }
  if(G.autoHide&&(G.autoHideNode===null||G.autoHideNode===undefined||
     G.autoHideNode===p.to)){
    G.autoHideNode=pickHideNode();
    if(G.garages){ /* duck into a garage when one is close: real verb */
      var bg2=null,bd3=1e18;
      G.garages.forEach(function(gr){
        if(G.time<gr.cdUntil)return;
        var d=Math.hypot(gr.x-p.x,gr.y-p.y);
        if(d<bd3){bd3=d;bg2=gr;}
      });
      if(bg2&&bd3<300)G.autoHideNode=bg2.node;
    }
  }
  var targets=G.autoHide?[G.autoHideNode]:G.exits.slice();
  var from=p.to;
  if(targets.indexOf(from)>=0&&!G.seenNow){
    /* already heading into the exit unseen: just keep the road */
    G.queueDir=null;G.queueIntent=null;G.queueCycle=0;G.queueNode=null;G.autoQueuedNode=null;updateQueueChip();return;
  }
  var costs=autoEdgeCosts();
  var nn=NODES.length,dist=new Float64Array(nn),prev=new Int32Array(nn),
      prevBearing=new Float64Array(nn),done=new Uint8Array(nn),i,k;
  for(i=0;i<nn;i++){dist[i]=1e18;prev[i]=-1;}
  dist[from]=0;
  while(true){
    var u=-1,best=1e18;
    for(i=0;i<nn;i++)if(!done[i]&&dist[i]<best){best=dist[i];u=i;}
    if(u<0)break;
    done[u]=1;
    for(k=0;k<ADJ[u].length;k++){
      var nb=ADJ[u][k],w=costs[nb.edge];
      if(G.cfg.oneways&&wrongWay(nb.edge,u,nb.to))w+=42;
      if(u===from){
        if(nb.to===p.from)w+=680; /* U-turn is slow and obvious */
        if(G.autoQueuedNode!==null&&nb.to!==G.autoQueuedNode)w+=20; /* stickiness */
        /* A queued direction >140deg from heading reads as a U-turn swipe,
           so the driver must never pick a first step that sharp (skewed
           junctions have such roads) unless it truly wants the U-turn. */
        var ft=Math.abs(angDiff(nb.bearing,p.heading));
        if(ft>2.3&&nb.to!==p.from)w+=950;
        /* Hiding: a sharp turn breaks line of sight; going straight feeds
           the chase. Reward turning while spotted. */
        if(G.autoHide&&nb.to!==p.from&&ft>0.6&&ft<=2.3)w-=120;
        if(G.autoHide&&nb.to!==p.from&&ft<=0.55)w+=70;
      }else if(prev[u]>=0){
        var turn=Math.abs(angDiff(nb.bearing,prevBearing[u]));
        if(turn>2.4)w+=420;else if(turn>0.6)w+=10;
      }
      if(dist[u]+w<dist[nb.to]){
        dist[nb.to]=dist[u]+w;prev[nb.to]=u;prevBearing[nb.to]=nb.bearing;}
    }
  }
  var target=targets[0],td=1e18;
  targets.forEach(function(t){if(dist[t]<td){td=dist[t];target=t;}});
  if(target===from||prev[target]<0){
    G.queueDir=null;G.queueIntent=null;G.queueCycle=0;G.queueNode=null;G.autoQueuedNode=null;updateQueueChip();return;
  }
  var step=target;
  while(prev[step]!==from&&prev[step]>=0)step=prev[step];
  /* Feint verb, driver side: while hunted, if a unit has committed
     to a junction (interceptor/flank/search), signal the opposite
     turn first, then flip to the planned road half a second later.
     Same applyFeint() a human swipe triggers — sims now measure
     the verb instead of reporting 0/run. */
  if(G.feintPending&&G.time>=G.feintPending.flipAt){
    var realStep=G.feintPending.step;G.feintPending=null;
    G.autoQueuedNode=realStep;
    G.queueDir=bearing(from,realStep);G.queueIntent=null;G.queueCycle=0;G.queueNode=null;
    G.autoNextPlan=G.time+0.35; /* hold the real line through the flip */
    applyFeint();updateQueueChip();return;
  }
  var plannedDiff=angDiff(bearing(from,step),p.heading);
  var distToJunction=EDGES[p.edge].len-p.dist;
  if(!G.feintPending&&(G.searching||G.busted>0.15)&&
     G.time>=(G.feintCdUntil||0)&&Math.abs(plannedDiff)>0.55&&
     distToJunction>62&&
     G.police.some(function(pol){
       return !pol.seesNow&&
         ((pol.commitTarget!==null&&pol.commitTarget!==undefined)||
          pol.role==="interceptor"||pol.role==="flank");})){
    var opp=null;
    outgoing(from,p.from).forEach(function(o){
      var od=angDiff(o.bearing,p.heading);
      if(Math.abs(od)>0.55&&Math.sign(od)!==Math.sign(plannedDiff)&&
         o.to!==p.from)opp=o;
    });
    if(opp){
      G.feintPending={step:step,flipAt:G.time+0.55};
      G.autoQueuedNode=opp.to;
      G.queueDir=opp.bearing;G.queueIntent=null;G.queueCycle=0;G.queueNode=null;
      G.autoNextPlan=G.time+0.55;
      updateQueueChip();return;
    }
  }
  G.autoQueuedNode=step;
  G.queueDir=bearing(from,step);G.queueIntent=null;G.queueCycle=0;G.queueNode=null; /* exact road bearing */
  updateQueueChip();
}

