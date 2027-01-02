"use strict";
/* =====================================================================
   MODULE 4 (continued) · SIM CORE — level setup, results, update step
   ===================================================================== */
function dailySeedFor(n){
  var d=new Date();
  var code=""+d.getFullYear()+("0"+(d.getMonth()+1)).slice(-2)+
    ("0"+d.getDate()).slice(-2);
  var h=2166136261,str=code+"|"+(currentMap?currentMap.id:"")+"|"+n;
  for(var i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619);}
  return {seed:h>>>0,code:"SLP-"+code+"-"+
    (currentMap?currentMap.shortLabel:"MAP").toUpperCase()+"-L"+n};
}
function clearToast(){
  /* Stale-toast fix: a new G resets toastUntil to 0, so an element
     left .on by the previous run/menu would never expire. Every
     run/menu transition clears the element itself. */
  var el=document.getElementById("toast");
  if(el){el.classList.remove("on");el.textContent="";}
  if(G)G.toastUntil=0;
}
function startLevel(n,opts){
  opts=opts||{};
  clearToast();
  var L=LEVELS[n-1];
  var daily=dailySeedFor(n);
  var blocked={};
  var roadblocks=L.roadblocks.map(function(pair){
    var ei=edgeBetween(pair[0],pair[1]);
    if(ei>=0)blocked[ei]=1;
    return {edge:ei,a:pair[0],b:pair[1],activeAt:5,hitDone:false};
  });
  G={
    level:n,cfg:L,phase:"playing",time:0,score:0,closeCalls:0,spotted:0,
    player:makeEntity(L.start,L.startTo,TUNING.playerStartSpeed),
    police:[],queueDir:null,queueIntent:null,queueCycle:0,queueNode:null,xFlash:null,toastUntil:0,
    busted:0,bustCops:0,bustCause:null,lastRamAt:-99,lastRamGlobalAt:-99,
    lastRamRole:null,lastFillRole:null,shake:0,boostUntil:0,slowUntil:0,slowCap:99,
    bumpGraceUntil:0,threading:0,threadScore:0,threadChain:0,
    threadChainUntil:0,
    bustWindowAt:0,bustWindowValue:0,bustWindowRams:0,
    seenNow:false,exitLocked:false,searching:false,wasSeen:false,firstSeenAt:-99,
    firstEverSeenAt:-99,lastSeenEndAt:-99,everSeen:false,refinds:0,
    lastBroadcast:-99,heat:0,straightStreak:0,nextAvenueAt:0,
    avenueAlert:null,avenueResponses:0,
    lkp:null,lkpActive:false,lkpAt:0,searchUntil:0,
    exits:L.exits.slice(),roadblocks:roadblocks,blockedEdges:blocked,
    trace:[],traceTimer:0,exitWarnAt:-99,result:null,
    autoplay:opts.autoplay!==undefined?!!opts.autoplay:autoMode,
    driver:opts.driver||(opts.autoplay?"autoplay":"human"),
    noFeint:!!opts.noFeint,
    sim:!!opts.sim,
    rng:mulberry32(opts.seed!==undefined?opts.seed:daily.seed),
    seedUsed:opts.seed!==undefined?opts.seed:daily.seed,
    challenge:opts.challenge||(opts.seed!==undefined?
      "SLP-SEED"+opts.seed:daily.code),
    ghostTrace:(save.ghost&&save.ghost[n])?save.ghost[n].trace:null,
    junctions:0,spottedTime:0,exitLockLoops:0,uTurns:0,
    losByRole:{},catchFillByRole:{},bustByRole:null,
    autoNextPlan:0,autoHide:false,autoClearSince:null,
    autoQueuedNode:null,autoVisits:{},trail:[],
    assisted:!!(opts.autoplay!==undefined?opts.autoplay:autoMode),
    driftScore:0,driftTurns:0,nearMisses:0,lateSwipes:0,lastJunction:null,
    phaseLabel:"driving",encounter:null,encounterAt:-99,deadWarnNode:-1,
    lastEncounterAt:-99,nextSweepAt:4,bestExitDist:1e18,lostHintShown:false,
    firstEncounterAt:-99,firstPressureAt:-99,seenStreak:0,threatSec:0,feints:0,feintCdUntil:0,
    popups:[],encounters:0,encounterEpisodes:0,lastEpisodeAt:-99,sweeps:0,
    spawnGraceUntil:TUNING.spawnGraceSec,replanSec:opts.replanSec||0.9,
    roadClassTime:{major:0,minor:0}
  };
  autoMode=G.autoplay;
  if(!opts.sim&&!opts.autoplay&&currentMap){
    /* previous played city wins next visit; level remembered
       per city inside that city's save */
    try{localStorage.setItem("slipline-played-city",currentMap.id);
      localStorage.setItem("slipline-city",currentMap.id);}catch(e){}
    save.lastLevel=n;persist();
  }
  entityPos(G.player);
  var spawns=pickSpawns(L,L.police);
  /* Coverage unit guards the no-turn avenue itself. */
  var coverageIdx=-1,coverageNode=null;
  if(L.coverageSpawn&&spawns.length){
    var covBest=1e9;
    spawns.forEach(function(node,i){
      if(i===1||(i===2&&L.exits[1]!==undefined))return; /* keep exit guards */
      var d=routeCoverageDist(L,node);
      if(d<covBest){covBest=d;coverageIdx=i;}
    });
    if(coverageIdx<0)coverageIdx=0;
    var routeBest=1e9;
    for(var ri=2;ri<L.straightRoute.length;ri++){
      var rn=L.straightRoute[ri];
      var rd=Math.hypot(NODES[spawns[coverageIdx]].x-NODES[rn].x,
                        NODES[spawns[coverageIdx]].y-NODES[rn].y);
      if(rd<routeBest){routeBest=rd;coverageNode=rn;}
    }
  }
  /* Corridor sectors: every non-guard patrol owns a stretch of the
     exit corridor and starts near it, instead of wandering a random
     map sector 800m away (the quiet-level root cause). Detouring
     off-corridor still avoids them; it just costs time and heat. */
  var corridorCum=[0],corridorTotal=0;
  for(var cci=1;cci<L.corridorRoute.length;cci++){
    corridorTotal+=EDGES[edgeBetween(L.corridorRoute[cci-1],
      L.corridorRoute[cci])].len;
    corridorCum.push(corridorTotal);
  }
  function corridorNodeAt(frac){
    var want=corridorTotal*frac;
    for(var k=0;k<corridorCum.length;k++)
      if(corridorCum[k]>=want)return L.corridorRoute[k];
    return L.corridorRoute[L.corridorRoute.length-1];
  }
  var sectorFracs=[0.3,0.5,0.7,0.42,0.62,0.82];
  spawns.forEach(function(node,i){
    var guard=(i===1&&L.exitGuard)?L.exits[0]:(i===2&&L.exits[1]!==undefined)?L.exits[1]:null;
    if(i===coverageIdx&&coverageNode!==null)guard=coverageNode;
    var sectorNode=(guard===null&&n>=2)?corridorNodeAt(sectorFracs[i%6]):null;
    if(sectorNode!==null){
      var sBest=null,sBestD=1e18;
      NODES.forEach(function(nd,ni){
        if(ADJ[ni].length<2||L.exits.indexOf(ni)>=0)return;
        var ad=Math.hypot(nd.x-NODES[sectorNode].x,nd.y-NODES[sectorNode].y);
        var sd2=Math.hypot(nd.x-NODES[L.start].x,nd.y-NODES[L.start].y);
        if(ad>60&&ad<230&&sd2>290&&ad<sBestD){sBestD=ad;sBest=ni;}
      });
      if(sBest!==null)node=sBest;
    }
    var patrol=guard!==null?guard:(sectorNode!==null?sectorNode:pickPatrolNode(node));
    var path=shortestPath(node,patrol,blocked);
    var to=(path&&path.length>1)?path[1]:ADJ[node][0].to;
    if(i===coverageIdx&&coverageNode!==null){
      /* Face down the avenue toward the incoming no-turn driver. */
      var rIdx=L.straightRoute.indexOf(coverageNode);
      if(rIdx>0&&edgeBetween(node,L.straightRoute[rIdx-1])>=0)
        to=L.straightRoute[rIdx-1];
      else if(node!==coverageNode&&edgeBetween(node,coverageNode)>=0)
        to=coverageNode;
    }
    /* Exit guards start at their post on every level (130-230m from
       the exit, never near the start): a guard still driving in from
       a far spawn is why breather levels never pressured anyone. */
    if(guard!==null&&i!==coverageIdx&&L.exits.indexOf(guard)>=0){
      var gBest=null,gBestD=1e18;
      NODES.forEach(function(nd,ni){
        if(ni===guard||ADJ[ni].length<2)return;
        var gd=Math.hypot(nd.x-NODES[guard].x,nd.y-NODES[guard].y);
        var sd=Math.hypot(nd.x-NODES[L.start].x,nd.y-NODES[L.start].y);
        if(gd>165&&gd<265&&sd>300&&gd<gBestD){gBestD=gd;gBest=ni;}
      });
      if(gBest!==null){
        node=gBest;
        var gp=shortestPath(node,guard,blocked);
        to=(gp&&gp.length>1)?gp[1]:ADJ[node][0].to;
      }
    }
    var pol=makeEntity(node,to,TUNING.policeStartSpeed);
    pol.eye=0;pol.seenFor=0;pol.ramCd=0;pol.seesNow=false;pol.visible=false;
    pol.chaseUntil=0;pol.uturnCd=0;pol.following=false;pol.reactAt=0;pol.lastSeenAt=-99;pol.lastSeenX=0;pol.lastSeenY=0;
    pol.patrolNode=patrol;pol.searchNode=null;pol.closeCd=0;
    pol.sectorNode=sectorNode;
    pol.role="patrol";pol.flankSide=(i%2===0)?1:-1;
    pol.patrolSector=i;pol.patrolSectors=spawns.length;
    pol.interceptor=i>=spawns.length-(L.interceptorCount||0);
    if(pol.interceptor&&n>=4)pol.patrolBiasExit=true;
    pol.guardNode=guard;
    if(i===coverageIdx)pol.guardRadius=82;
    if(guard!==null){
      /* Guard patrols the avenue segment itself, facing incoming cars,
         instead of wandering side streets around the post. */
      var approach=null;
      var rIdx2=L.straightRoute.indexOf(guard);
      if(rIdx2>0)approach=L.straightRoute[rIdx2-1];
      else{
        var bestD=1e18;
        ADJ[guard].forEach(function(o){
          var d=Math.hypot(NODES[o.to].x-NODES[L.start].x,
                           NODES[o.to].y-NODES[L.start].y);
          if(d<bestD){bestD=d;approach=o.to;}
        });
      }
      if(approach!==null&&approach!==guard){
        /* Patrol loop around the block: a real cycle guard -> approach
           -> ... -> guard, so the guard never U-turns back the way it
           came. No cycle found = radius patrol (pickGuardPatrol). */
        var loop=null;
        (function(){
          var path=[guard,approach];
          function dfs(cur,prev){
            if(loop)return true;
            if(path.length>=3&&edgeBetween(cur,guard)>=0&&
               ADJ[cur].some(function(o){return o.to===guard;})){
              loop=path.slice();return true;
            }
            if(path.length>=6)return false;
            var opts=outgoing(cur,prev).slice().sort(function(a,b){
              return Math.hypot(NODES[a.to].x-NODES[guard].x,
                                NODES[a.to].y-NODES[guard].y)-
                     Math.hypot(NODES[b.to].x-NODES[guard].x,
                                NODES[b.to].y-NODES[guard].y);});
            for(var oi=0;oi<opts.length;oi++){
              var nx=opts[oi].to;
              if(nx===guard||path.indexOf(nx)>=0)continue;
              path.push(nx);
              if(dfs(nx,cur))return true;
              path.pop();
            }
            return false;
          }
          dfs(approach,guard);
        })();
        if(loop){pol.guardPatrolNodes=loop;pol.guardLoopIdx=0;}
      }
    }
    pol.avenueTarget=null;pol.avenueUntil=0;pol.prevDistToPlayer=null;
    pol.mode="patrol";
    entityPos(pol);
    G.police.push(pol);
  });
  /* campaign mechanics placement: cameras/garages at spaced
     junctions, never on start/exit; cameras prefer streets off the
     shortest route so timing/route counterplay exists */
  G.cameras=[];G.garages=[];G.wrongWay=false;G.wrongWayWarnAt=-99;
  if(true){ /* garages are a core escape verb on every level */
    var placeRng=mulberry32((opts.seed||12345)+n*7919);
    var cands=NODES.map(function(nd,i){return i;}).filter(function(i){
      return ADJ[i].length>=3&&i!==L.start&&L.exits.indexOf(i)<0;});
    function pickSpaced(count,minSep){
      var out=[],pool=cands.slice();
      while(out.length<count&&pool.length){
        var idx=Math.floor(placeRng()*pool.length),node=pool.splice(idx,1)[0];
        if(out.every(function(o){
          return Math.hypot(NODES[o].x-NODES[node].x,
                            NODES[o].y-NODES[node].y)>minSep;}))
          out.push(node);
      }
      return out;
    }
    pickSpaced(L.cameras||0,190).forEach(function(node,i){
      G.cameras.push({node:node,x:NODES[node].x,y:NODES[node].y,
        base:placeRng()*Math.PI*2,phase:i*1.7,eye:0,cdUntil:0});
    });
    pickSpaced(Math.max(2,L.garages||0),240).forEach(function(node){
      G.garages.push({node:node,x:NODES[node].x,y:NODES[node].y,
        hideTime:0,cdUntil:0,used:false});
    });
  }
  /* L1 scripted first sighting (~10s): one rookie waits ahead on the
     no-turn route, facing the incoming car. Easy escape by design:
     slow eye, chase bonus -0.3, pursuer cap 1 — one turn breaks it.
     Spawn grace (4s no-see) still applies before it. */
  if(n===1&&G.police.length&&L.corridorRoute.length>3){
    var route=L.corridorRoute,acc=0,spotIdx=-1;
    var beatRoad=Math.max(L.encounterDist||172,
      TUNING.startMinBeatRoadDist);
    for(var ri3=1;ri3<route.length;ri3++){
      acc+=EDGES[edgeBetween(route[ri3-1],route[ri3])].len;
      if(acc>=beatRoad&&Math.hypot(NODES[route[ri3]].x-NODES[L.start].x,
          NODES[route[ri3]].y-NODES[L.start].y)>=
          TUNING.startMinPoliceDist){spotIdx=ri3;break;}
    }
    var spot=spotIdx>0?route[spotIdx]:null,cop0=G.police[0];
    if(spot!==null){
    cop0.from=spot;cop0.to=route[Math.max(0,spotIdx-1)];
    cop0.edge=edgeBetween(cop0.from,cop0.to);cop0.dist=0;
    cop0.patrolNode=spot;cop0.guardNode=spot;cop0.guardRadius=60;
    cop0.guardPatrolNodes=null;cop0.speed=TUNING.policeStartSpeed;
    cop0.scriptedHold=true;cop0.scriptedRookie=true;
    entityPos(cop0);G.scriptedSighting=true;
    }
  }
  /* Encounter beat (pacing): on L2+ one patrol unit waits ahead on
     the no-turn route, facing incoming traffic, so the first police
     encounter lands inside ~8s instead of whenever patrols wander
     by. Normal eye/speed: turning early avoids it, driving straight
     meets it head-on. L1 already has the teaching rookie. */
  if(n>=2&&G.police.length>1&&L.corridorRoute.length>3){
    /* Beat cop waits on the no-turn route, not the exit corridor:
       a straight-line or other-exit driver still meets it head-on
       (Toronto L5 straight driver cruised unseen 40s past a
       corridor beat). Turning off early still beats it. */
    var route2=(L.beatRoute==="corridor"||!L.straightRoute||
      L.straightRoute.length<=3)?L.corridorRoute:L.straightRoute,
      acc2=0,spotIdx2=-1;
    var beatDist=Math.max(L.encounterDist||
      [0,0,186,182,178,172][Math.min(n,5)],
      TUNING.startMinBeatRoadDist);
    for(var ri4=1;ri4<route2.length;ri4++){
      acc2+=EDGES[edgeBetween(route2[ri4-1],route2[ri4])].len;
      if(acc2>=beatDist&&Math.hypot(NODES[route2[ri4]].x-NODES[L.start].x,
          NODES[route2[ri4]].y-NODES[L.start].y)>=
          TUNING.startMinPoliceDist){spotIdx2=ri4;break;}
    }
    var spot2=spotIdx2>0?route2[spotIdx2]:null,copE=G.police[0];
    if(spot2!==null){
    /* Faces incoming traffic on the corridor (R5: the same-direction
       version never saw the player behind it, so whole levels ran
       quiet). You must choose early: turn off, thread past head-on,
       or drop into a narrow street. One turn still beats it. */
    copE.from=spot2;
    copE.to=route2[Math.max(0,spotIdx2-1)];
    copE.edge=edgeBetween(copE.from,copE.to);copE.dist=0;
    copE.patrolNode=spot2;copE.guardNode=spot2;copE.guardRadius=70;
    copE.guardPatrolNodes=null;copE.scriptedHold=true;copE.beatCop=true;
    entityPos(copE);
    }
  }
  /* Start-distance invariant, final pass: whatever placement path a
     unit took (spawn, sector, exit guard, coverage, beat), nobody
     starts inside startMinPoliceDist of the player. A violator is
     moved to the nearest legal junction beyond the floor, clear of
     the other units, and loses any scripted/guard post. */
  G.police.forEach(function(pol){
    var d0=Math.hypot(pol.x-G.player.x,pol.y-G.player.y);
    if(d0>=TUNING.startMinPoliceDist)return;
    var bestNode=-1,bestScore=1e18;
    NODES.forEach(function(nd,ni){
      if(ADJ[ni].length<2||L.exits.indexOf(ni)>=0)return;
      var sd=Math.hypot(nd.x-NODES[L.start].x,nd.y-NODES[L.start].y);
      if(sd<TUNING.startMinPoliceDist+20)return;
      var clear=G.police.every(function(o){
        return o===pol||Math.hypot(nd.x-o.x,nd.y-o.y)>90;});
      if(!clear)return;
      var score=Math.abs(sd-(TUNING.startMinPoliceDist+90));
      if(score<bestScore){bestScore=score;bestNode=ni;}
    });
    if(bestNode<0)return;
    pol.from=bestNode;pol.to=ADJ[bestNode][0].to;
    pol.edge=edgeBetween(pol.from,pol.to);pol.dist=0;
    pol.patrolNode=bestNode;pol.guardNode=null;pol.guardPatrolNodes=null;
    pol.sectorNode=null;pol.scriptedHold=false;pol.beatCop=false;
    pol.scriptedRookie=false;pol.speed=TUNING.policeStartSpeed;
    entityPos(pol);
  });
  try{buildDetailLayers();}catch(e){}
  feel.smoke=[];feel.skids=[];camZoom=1;camOffX=0;camOffY=0;
  feel.arcX=0;feel.arcY=0;feel.combo=0;feel.comboT=0;feel.inDrift=false;
  feel.driftT=0;feel.surge=0;feel.lastJunctions=0;feel.lastQueueAt=0;
  cam.x=G.player.x;cam.y=G.player.y; /* centred from frame one */
  camPhi=G.player.heading-Math.PI/2;
  /* Seattle dive: hide HUD in this same task, before the browser
     can paint menu-off + HUD-on for one frame (the R1 video flash).
     frame() picks the class up and runs the zoom. */
  var menuWasOn=document.getElementById("menu").classList.contains("on");
  if(menuWasOn&&currentMap&&currentMap.introZoom&&
     !(typeof reduceMotion!=="undefined"&&reduceMotion)&&
     location.search.indexOf("nointro")<0)
    document.body.classList.add("intro-zoom");
  document.getElementById("menu").classList.remove("on");
  document.getElementById("result").classList.remove("on");
  document.getElementById("resultTitle").textContent="";
  document.getElementById("pauseMenu").classList.remove("on");
  document.getElementById("hud").classList.add("on");
  document.getElementById("controlCluster").classList.add("on");
  document.getElementById("levelNum").textContent="L"+n;
  var st=document.getElementById("statusPill");
  document.getElementById("statusText").textContent="CLEAR";st.className="seg clear";
  var ex=document.getElementById("exitPill");ex.className="seg open";
  document.getElementById("exitState").textContent="EXIT";
  G.statusLabel="CLEAR";G.detection=0;
  document.getElementById("bustedWrap").classList.remove("on");
  document.body.classList.remove("catch-on");
  updateAutoUI();
  if(G.autoplay)autoPlan();
  updateQueueChip();if(!G.sim)updateHUD();
  dismissIntro();dismissSwipeIntro(); /* no stale card across levels */
  document.getElementById("swipeIntro").classList.remove("on");
  document.getElementById("introCard").classList.remove("on");
  var introShown=maybeShowSwipeIntro()||maybeShowIntro(n);
  if(!introShown){
    var lvName=["Rookies","Radio","Interceptor","Breather","Elite unit"][n-1];
    /* Stealth-leaning city (Chennai narrow streets, R7 P1-1): L3/L4
       sightings are rarer and later than Seattle/Toronto, and a
       sighting there bites harder. Say so up front instead of
       letting the level name promise Seattle's meaning. */
    var stealth=currentMap&&currentMap.stealthLeaning&&(n===3||n===4);
    toast(G.autoplay?(autoTakeoverSeen?"AUTO driving":
      "AUTO driving \u2014 "+takeoverHint()):
      (lvName?"Level "+n+" \u00b7 "+lvName+(stealth?
        " \u00b7 stealth streets \u2014 stay unseen":
        " \u2014 reach the green EXIT unseen"):
       "Reach the green EXIT unseen"),stealth?2600:1800,true);
  }
}
function endGame(escaped){
  if(!G||G.phase!=="playing")return;
  G.phase=escaped?"escaped":"busted";
  var timeBonus=escaped?Math.max(0,Math.round((G.cfg.par*1.6-G.time)*6)):0;
  G.scoreParts={base:escaped?1000:200,time:timeBonus,
    drift:G.driftScore||0,near:(G.nearMisses||0)*TUNING.nearMissPts,
    close:G.closeCalls*250,lost:(G.lostThem||0)*150,feint:G.feintScore||0,
    thread:G.threadScore||0,
    spotted:-G.spotted*75};
  G.score=Math.max(0,Math.round(G.scoreParts.base+G.scoreParts.time+
    G.scoreParts.drift+G.scoreParts.near+G.scoreParts.close+
    G.scoreParts.lost+(G.scoreParts.feint||0)+G.scoreParts.spotted+(G.scoreParts.thread||0)));
  var rating="C";
  if(escaped){
    var r=G.time/G.cfg.par;
    /* S is earned: manual, never spotted, fast. A spotted or AUTO
       run cannot take it — the grade has to mean something. */
    rating=(G.spotted===0&&r<0.8)?"S":r<1.0?"A":r<1.45?"B":"C";
    if(G.spotted>0&&rating==="S")rating="A";
    if(G.assisted&&!G.autoplay&&(rating==="S"))rating="A";
    if(G.autoplay&&(rating==="S"||rating==="A"))rating="B";
    if(!G.autoplay&&!G.assisted&&!G.sim){ /* AUTO/assisted/sim runs never touch records */
      if(G.level>=save.unlocked&&G.level<LEVELS.length)save.unlocked=G.level+1;
      var prev=save.best[G.level];
      if(!prev||G.score>prev.score)save.best[G.level]={score:G.score,time:Math.round(G.time),rating:rating};
      /* Ghost: your best manual escape line on this level, drawn
         faint next run and under the result trace to race against. */
      save.ghost=save.ghost||{};
      var pg=save.ghost[G.level];
      if(!pg||G.time<pg.time){
        save.ghost[G.level]={time:Math.round(G.time*10)/10,score:G.score,
          trace:G.trace.filter(function(_,i){return i%2===0;})
            .map(function(pt){return [Math.round(pt[0]),Math.round(pt[1])];})};
      }
      persist();
      if(typeof recordDailyEscape==="function")recordDailyEscape();
    }
  }
  if(!escaped&&!G.autoplay&&!G.assisted&&!G.sim){
    save.fails=save.fails||{};
    save.fails[G.level]=(save.fails[G.level]||0)+1;persist();
  }
  G.result={escaped:escaped,rating:rating,autoplay:!!G.autoplay,
    assisted:!!G.assisted,level:G.level,driftScore:G.driftScore||0,
    nearMisses:G.nearMisses||0};
  if(escaped){
    beep(660,0.16,"sine",0.055);
    if(!G.sim){setTimeout(function(){beep(880,0.16,"sine",0.055);},130);
      setTimeout(function(){beep(1174,0.32,"sine",0.06);},270);}
  }else{
    beep(220,0.22,"sawtooth",0.06);
    if(!G.sim){setTimeout(function(){beep(165,0.24,"sawtooth",0.06);},180);
      setTimeout(function(){beep(110,0.4,"sawtooth",0.06);},380);}
  }
  if(!G.sim)showResult();
}
function fmtTime(t){var m=Math.floor(t/60),s=Math.floor(t%60);return m+":"+(s<10?"0":"")+s;}
/* ---- citation slip: the result screen is the ticket itself ----
   Original game design. Issuing authority follows the city the
   player picked; no badges, crests or seals anywhere. Fines are
   playful and reconciled to the run score: total due is the score
   in local currency (Chennai x10 so rupee amounts read right),
   escaped runs owe nothing and show merit points instead. */
var CITATION_BY_THEME={
  seattle:{dept:"Seattle Police Department",
    juris:"King County \u00b7 Washington",
    doc:"Notice of Infraction",noLabel:"Citation No.",
    vehicle:"Yellow cab sedan \u00b7 SLP1337",
    unit:"Unit 7 \u00b7 Officer M. Hart",
    court:"Respond to Seattle Municipal Court (in game: tap Retry).",
    cur:"$",mult:1,speed:"83 mph in a 25 zone",
    fines:{speed:247,elude:500,spotted:75,drift:120,close:100,near:60}},
  toronto:{dept:"Toronto Police Service",
    juris:"City of Toronto \u00b7 Ontario",
    doc:"Provincial Offence Notice",noLabel:"Offence No.",
    vehicle:"Orange-green taxi \u00b7 SLIP 133",
    unit:"Unit 52 \u00b7 Constable J. Roy",
    court:"Set fine payable to the City of Toronto (in game: tap Retry).",
    cur:"CAD $",mult:1,speed:"133 km/h in a 40 zone",
    fines:{speed:301,elude:500,spotted:75,drift:120,close:100,near:60}},
  chennai:{dept:"Greater Chennai Police",
    juris:"Chennai \u00b7 Tamil Nadu",
    doc:"Traffic e-Challan",noLabel:"Challan No.",
    vehicle:"Yellow-black auto-rickshaw \u00b7 TN-01-SL-1337",
    unit:"Traffic \u00b7 Insp. K. Selvam",
    court:"Payable via e-challan portal (in game: tap Retry).",
    cur:"\u20B9",mult:10,speed:"133 km/h in a 40 zone",
    fines:{speed:2000,elude:5000,spotted:500,drift:1000,close:750,near:400}},
  pondicherry:{dept:"Puducherry Police",
    juris:"Pondicherry \u00b7 UT of Puducherry",
    doc:"Traffic e-Challan",noLabel:"Challan No.",
    vehicle:"Cream-mustard auto-rickshaw \u00b7 PY-01-SL-1337",
    unit:"Traffic \u00b7 SI R. Anbu",
    court:"Payable via e-challan portal (in game: tap Retry).",
    cur:"\u20B9",mult:10,speed:"133 km/h in a 40 zone",
    fines:{speed:2000,elude:5000,spotted:500,drift:1000,close:750,near:400}},
  mumbai:{dept:"Mumbai Police",juris:"Mumbai \u00b7 Maharashtra",
    doc:"Traffic e-Challan",noLabel:"Challan No.",
    vehicle:"Kaali-peeli taxi \u00b7 MH-01-SL-1337",unit:"Traffic \u00b7 PSI R. Patil",
    court:"Payable via e-challan portal (in game: tap Retry).",
    cur:"\u20B9",mult:10,speed:"133 km/h in a 40 zone",
    fines:{speed:2000,elude:5000,spotted:500,drift:1000,close:750,near:400}},
  delhi:{dept:"Delhi Police",juris:"NCT of Delhi",
    doc:"Traffic Challan",noLabel:"Challan No.",
    vehicle:"Green-yellow auto-rickshaw \u00b7 DL-1R-SL-1337",unit:"PCR \u00b7 SI A. Khan",
    court:"Payable via e-challan portal (in game: tap Retry).",
    cur:"\u20B9",mult:10,speed:"133 km/h in a 40 zone",
    fines:{speed:2000,elude:5000,spotted:500,drift:1000,close:750,near:400}},
  bengaluru:{dept:"Bengaluru City Police",juris:"Bengaluru \u00b7 Karnataka",
    doc:"Traffic e-Challan",noLabel:"Challan No.",
    vehicle:"White cab (yellow plates) \u00b7 KA-05-SL-1337",unit:"Traffic \u00b7 PSI D. Rao",
    court:"Payable via e-challan portal (in game: tap Retry).",
    cur:"\u20B9",mult:10,speed:"133 km/h in a 40 zone",
    fines:{speed:2000,elude:5000,spotted:500,drift:1000,close:750,near:400}},
  london:{dept:"Metropolitan Police",juris:"London \u00b7 England",
    doc:"Fixed Penalty Notice",noLabel:"Notice No.",
    vehicle:"Black cab \u00b7 SL13 LNE",unit:"Traffic \u00b7 PC E. Wright",
    court:"Payable to the court named overleaf (in game: tap Retry).",
    cur:"\u00A3",mult:1,speed:"83 mph in a 20 zone",
    fines:{speed:200,elude:400,spotted:60,drift:100,close:80,near:50}},
  newyork:{dept:"New York City Police Department",juris:"New York County \u00b7 New York",
    doc:"Notice of Violation",noLabel:"Summons No.",
    vehicle:"Yellow taxi SUV \u00b7 SLP-1337",unit:"Precinct \u00b7 Officer J. Brooks",
    court:"Answer at Traffic Violations Bureau (in game: tap Retry).",
    cur:"$",mult:1,speed:"83 mph in a 25 zone",
    fines:{speed:247,elude:500,spotted:75,drift:120,close:100,near:60}},
  tokyo:{dept:"Tokyo Metropolitan Police",juris:"Tokyo \u00b7 Japan",
    doc:"Traffic Violation Notice",noLabel:"Notice No.",
    vehicle:"Indigo taxi wagon \u00b7 SL 13-37",unit:"Traffic \u00b7 Officer Y. Sato",
    court:"Payable at the bank named overleaf (in game: tap Retry).",
    cur:"\u00A5",mult:100,speed:"133 km/h in a 40 zone",
    fines:{speed:35000,elude:60000,spotted:9000,drift:15000,close:10000,near:6000}},
  paris:{dept:"Police Nationale",juris:"Paris \u00b7 France",
    doc:"Avis de contravention",noLabel:"No.",
    vehicle:"Paris taxi sedan \u00b7 SL-133-PA",unit:"Circulation \u00b7 Brig. C. Moreau",
    court:"Payable via amendes portal (in game: tap Retry).",
    cur:"\u20AC",mult:1,speed:"133 km/h in a 30 zone",
    fines:{speed:200,elude:400,spotted:68,drift:135,close:90,near:60}},
  sydney:{dept:"NSW Police Force",juris:"Sydney \u00b7 New South Wales",
    doc:"Penalty Notice",noLabel:"Notice No.",
    vehicle:"White taxi sedan \u00b7 SL13 SY",unit:"Highway Patrol \u00b7 Sgt M. Doyle",
    court:"Payable to Revenue NSW (in game: tap Retry).",
    cur:"A$",mult:1,speed:"133 km/h in a 40 zone",
    fines:{speed:350,elude:600,spotted:90,drift:150,close:110,near:70}},
  lasvegas:{dept:"Las Vegas Metropolitan Police",juris:"Clark County \u00b7 Nevada",
    doc:"Notice of Violation",noLabel:"Citation No.",
    vehicle:"Yellow checker cab \u00b7 SLP1337",unit:"Traffic \u00b7 Officer R. Vega",
    court:"Respond to Las Vegas Justice Court (in game: tap Retry).",
    cur:"$",mult:1,speed:"83 mph in a 35 zone",
    fines:{speed:247,elude:500,spotted:75,drift:120,close:100,near:60}},
  dubai:{dept:"Dubai Police",juris:"Dubai \u00b7 UAE",
    doc:"Traffic Fine Notice",noLabel:"Fine No.",
    vehicle:"Gold supercar \u00b7 DXB 1337",unit:"Traffic \u00b7 Officer A. Al Falasi",
    court:"Payable via Dubai Police app (in game: tap Retry).",
    cur:"AED ",mult:1,speed:"133 km/h in a 60 zone",
    fines:{speed:600,elude:2000,spotted:200,drift:500,close:400,near:200}}
};
function slipMoney(cit,amt){
  var sign=amt<0?"\u2212":"";
  return sign+cit.cur+Math.abs(Math.round(amt)).toLocaleString(cit.cur==="\u20B9"?"en-IN":"en-US");
}
function slipRow(code,label,amt,cit,cls){
  return '<div class="violRow'+(cls?" "+cls:"")+'"><span class="violCode">'+
    code+'</span><span class="violLabel">'+label+
    '</span><b>'+slipMoney(cit,amt)+'</b></div>';
}
function buildSlip(escaped,wasAuto,r){
  var cit=CITATION_BY_THEME[currentTheme.id]||CITATION_BY_THEME.seattle;
  var sp=G.scoreParts||{},street=EDGES[G.player.edge].name;
  var no=G.challenge||"SLP-"+G.level;
  document.getElementById("result").setAttribute("data-city",currentTheme.id);
  document.getElementById("slipDept").textContent=cit.dept;
  document.getElementById("slipJuris").textContent=cit.juris;
  document.getElementById("slipDocType").textContent=
    escaped?"Patrol occurrence report":cit.doc;
  document.getElementById("slipNo").textContent=cit.noLabel+" "+no;
  var now=new Date();
  document.getElementById("slipWhen").textContent=
    now.toLocaleDateString("en-GB",{day:"2-digit",month:"short"})+
    " \u00b7 "+now.toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"})+
    " \u00b7 "+fmtTime(G.time);
  document.getElementById("slipWhere").textContent=street;
  document.getElementById("slipVehicle").textContent=cit.vehicle;
  document.getElementById("slipUnit").textContent=cit.unit;
  document.getElementById("slipCourt").textContent=escaped?
    "No court date. The driver was never identified.":cit.court;
  document.getElementById("slipDriverSign").textContent=
    escaped?"VANISHED":"REFUSED";
  document.getElementById("slipBarcodeNo").textContent=no;
  document.getElementById("slipStamp").textContent=
    escaped?"NO CITATION":"BUSTED";
  var rows="",total;
  if(escaped){
    document.getElementById("slipTableTitle").textContent="Merit points";
    document.querySelector(".slipTableHead span:last-child").textContent="Points";
    rows+=slipRow("OK","Clean getaway \u00b7 "+currentMap.shortLabel,0,cit);
    if(sp.base)rows+='<div class="violRow"><span class="violCode">ESC</span>'+
      '<span class="violLabel">Escape</span><b>'+sp.base+' pts</b></div>';
    if(sp.time)rows+='<div class="violRow"><span class="violCode">TIME</span>'+
      '<span class="violLabel">Beat the clock</span><b>'+sp.time+' pts</b></div>';
    if(sp.drift)rows+='<div class="violRow"><span class="violCode">DRFT</span>'+
      '<span class="violLabel">Drift style</span><b>'+sp.drift+' pts</b></div>';
    if(sp.lost)rows+='<div class="violRow"><span class="violCode">LOST</span>'+
      '<span class="violLabel">Lost them \u00d7'+Math.round(sp.lost/150)+
      '</span><b>'+sp.lost+' pts</b></div>';
    if(sp.near)rows+='<div class="violRow"><span class="violCode">NEAR</span>'+
      '<span class="violLabel">Near misses \u00d7'+G.nearMisses+'</span><b>'+sp.near+' pts</b></div>';
    if(sp.close)rows+='<div class="violRow"><span class="violCode">CLOSE</span>'+
      '<span class="violLabel">Close calls \u00d7'+G.closeCalls+'</span><b>'+sp.close+' pts</b></div>';
    if(sp.thread)rows+='<div class="violRow"><span class="violCode">THRD</span>'+
      '<span class="violLabel">Threaded traffic \u00d7'+(G.threading||0)+
      '</span><b>'+sp.thread+' pts</b></div>';
    if(sp.feint)rows+='<div class="violRow"><span class="violCode">FEINT</span>'+
      '<span class="violLabel">Feints</span><b>'+sp.feint+' pts</b></div>';
    if(G.spotted)rows+='<div class="violRow credit"><span class="violCode">SEEN</span>'+
      '<span class="violLabel">Spotted \u00d7'+G.spotted+'</span><b>\u2212'+
      Math.abs(sp.spotted||0)+' pts</b></div>';
    total=0;
    document.getElementById("slipTotalLabel").textContent=
      "Total due \u00b7 score "+G.score+" pts \u00b7 grade "+(r.rating||"");
  }else{
    document.getElementById("slipTableTitle").textContent="Violations";
    document.querySelector(".slipTableHead span:last-child").textContent="Amount";
    var f=cit.fines,gross=0;
    function add(code,label,amt){rows+=slipRow(code,label,amt,cit);gross+=amt;}
    add("SPD","Speeding \u00b7 "+cit.speed,f.speed);
    if(G.spotted>0)add("ELUDE","Attempting to elude patrol",f.elude);
    if(G.spotted>1)add("SEEN","Spotted by patrol \u00d7"+G.spotted,
      f.spotted*G.spotted);
    if(sp.drift)add("DRFT","Exhibition drift",f.drift);
    if(G.closeCalls)add("CLOSE","Close calls \u00d7"+G.closeCalls,
      f.close*G.closeCalls);
    if(G.nearMisses)add("NEAR","Near misses \u00d7"+G.nearMisses,
      f.near*G.nearMisses);
    total=G.score*cit.mult;
    var adjust=total-gross;
    if(adjust!==0)rows+=slipRow(adjust<0?"CRDT":"FEES",
      adjust<0?"Good-driving credit (score "+G.score+")":"Court costs",
      adjust,cit,adjust<0?"credit":"");
    document.getElementById("slipTotalLabel").textContent="Total due \u00b7 score "+G.score;
  }
  document.getElementById("violRows").innerHTML=rows;
  document.getElementById("slipTotal").textContent=slipMoney(cit,total);
}
function showResult(){
  G.popups=[];
  var r=G.result||{};
  /* Outcome comes from the phase that ended the run, never from a
     stale title: a busted run cannot read "Escaped". */
  var escaped=G.phase==="escaped";
  var wasAuto=r.autoplay!==undefined?r.autoplay:!!G.autoplay;
  var titleEl=document.getElementById("resultTitle");
  titleEl.textContent=(escaped?"Escaped":"Busted")+(wasAuto?" \u00b7 AUTO":"");
  document.getElementById("result").setAttribute("data-outcome",
    escaped?"escaped":"busted");
  document.getElementById("resultSub").textContent=(wasAuto?"AUTO run \u2014 records untouched. ":(r.assisted?"Assisted run \u2014 records untouched. ":""))+(escaped?
    "Slipped out of "+currentMap.name+" on "+EDGES[G.player.edge].name+".":
    "Caught on "+EDGES[G.player.edge].name+".");
  document.getElementById("resultCause").textContent=escaped?"":(
    G.bustCause||"They held line of sight until the catch meter filled.");
  document.getElementById("rating").textContent=escaped?r.rating:"\u2014";
  document.getElementById("retryBtn").textContent="Retry";
  document.getElementById("retryBtn").className=escaped?"":"primary";
  buildSlip(escaped,wasAuto,r);
  var best=save.best[G.level];
  document.getElementById("bestLine").innerHTML=
    (wasAuto?"AUTO grades at most B. Drive it yourself for S.":
     r.assisted?"Assisted run grades at most A.":
     escaped&&G.spotted>0?"S needs a clean run: never spotted.":
     escaped&&r.rating==="S"?"Clean and fast. That is the S.":
     escaped?"For S: manual mode, never spotted, under par.":"")+
    (best?" Best L"+G.level+": "+best.score+" pts \u00b7 "+
      fmtTime(best.time)+" \u00b7 "+best.rating+".":"")+
    (G.ghostTrace?" Ghost: cyan dashed line raced you.":
     escaped&&!wasAuto&&!r.assisted?" Ghost saved \u2014 it races you next run.":
     " Ghost: none yet \u2014 escape once to set yours.")+
    (G.challenge?" Daily "+G.challenge+".":"")+
    (typeof readDaily==="function"?
     " Streak "+(readDaily().streak||0)+
     ((readDaily().streak||0)===1?" day.":" days."):"")+
    " Chase L"+G.level+"/"+LEVELS.length+
    (escaped&&G.level<LEVELS.length?" \u00b7 next: L"+(G.level+1)+".":".");
  document.getElementById("nextBtn").style.display=(escaped&&G.level<LEVELS.length)?"":"none";
  document.getElementById("skipBtn").style.display=
    (!escaped&&G.level<LEVELS.length&&((save.fails||{})[G.level]||0)>=3)?"":"none";
  document.getElementById("hud").classList.remove("on");
  document.getElementById("controlCluster").classList.remove("on");
  document.getElementById("introCard").classList.remove("on");
  dismissSwipeIntro();
  document.getElementById("toast").classList.remove("on");
  document.getElementById("result").classList.add("on");
  drawTrace();
  if(typeof maybeAfterLevelPrompt==="function")maybeAfterLevelPrompt();
  /* Busted slip: buttons reachable without manual scroll, even
     with the Safari toolbar eating the bottom of the viewport
     (dvh sizing + sticky button row in CSS do the rest). */
  var resultEl=document.getElementById("result");
  var scrollToButtons=function(){
    resultEl.scrollTop=resultEl.scrollHeight;
    var row=resultEl.querySelector(".btnRow");
    if(row&&row.scrollIntoView)row.scrollIntoView({block:"end"});
  };
  if(typeof requestAnimationFrame==="function")
    requestAnimationFrame(scrollToButtons);
  setTimeout(scrollToButtons,60);
}
function drawTrace(){
  var c=document.getElementById("trace"),g=c.getContext("2d");
  /* Frame the route itself (trace + exits + finish), not the whole
     map, so the trace fills its card instead of floating small. */
  var minX=1e9,maxX=-1e9,minY=1e9,maxY=-1e9;
  function grow(x,y){minX=Math.min(minX,x);maxX=Math.max(maxX,x);
    minY=Math.min(minY,y);maxY=Math.max(maxY,y);}
  (G.trace||[]).forEach(function(pt){grow(pt[0],pt[1]);});
  G.exits.forEach(function(n){grow(NODES[n].x,NODES[n].y);});
  grow(G.player.x,G.player.y);
  if(minX>maxX){minX=-200;maxX=200;minY=-200;maxY=200;}
  var padM=64;
  minX-=padM;maxX+=padM;minY-=padM;maxY+=padM;
  if(maxX-minX<300){var cxm=(minX+maxX)/2;minX=cxm-150;maxX=cxm+150;}
  if(maxY-minY<220){var cym=(minY+maxY)/2;minY=cym-110;maxY=cym+110;}
  var sc=Math.min(c.width/(maxX-minX),c.height/(maxY-minY));
  var offX=(c.width-(maxX-minX)*sc)/2,offY=(c.height-(maxY-minY)*sc)/2;
  function px(x){return offX+(x-minX)*sc;} function py(y){return c.height-offY-(y-minY)*sc;}
  var tbg=g.createLinearGradient(0,0,0,c.height);
  tbg.addColorStop(0,"#0d1626");tbg.addColorStop(1,"#070d18");
  g.fillStyle=tbg;g.fillRect(0,0,c.width,c.height);
  g.lineCap="round";g.lineJoin="round";
  g.strokeStyle="rgba(255,170,64,.08)";g.lineWidth=7;
  EDGES.forEach(function(e){g.beginPath();g.moveTo(px(NODES[e.a].x),py(NODES[e.a].y));g.lineTo(px(NODES[e.b].x),py(NODES[e.b].y));g.stroke();});
  g.strokeStyle="rgba(150,175,215,.3)";g.lineWidth=3;
  EDGES.forEach(function(e){g.beginPath();g.moveTo(px(NODES[e.a].x),py(NODES[e.a].y));g.lineTo(px(NODES[e.b].x),py(NODES[e.b].y));g.stroke();});
  G.exits.forEach(function(n){
    g.strokeStyle="#4ade80";g.lineWidth=4;
    g.beginPath();g.arc(px(NODES[n].x),py(NODES[n].y),13,0,7);g.stroke();
    g.fillStyle="#bbf7d0";g.beginPath();g.arc(px(NODES[n].x),py(NODES[n].y),5,0,7);g.fill();
    g.fillStyle="#bbf7d0";g.font="800 34px system-ui";g.textAlign="center";
    g.fillText("EXIT",Math.max(42,Math.min(c.width-42,px(NODES[n].x))),
      Math.max(26,Math.min(c.height-12,py(NODES[n].y)-24)));
  });
  if(G.ghostTrace&&G.ghostTrace.length>1){
    g.strokeStyle="rgba(45,212,191,.75)";g.lineWidth=5;g.setLineDash([16,12]);
    g.beginPath();
    G.ghostTrace.forEach(function(p,i){if(i===0)g.moveTo(px(p[0]),py(p[1]));else g.lineTo(px(p[0]),py(p[1]));});
    g.stroke();g.setLineDash([]);
  }
  if(G.trace.length>1){
    g.strokeStyle="rgba(255,157,46,.35)";g.lineWidth=13;
    g.beginPath();
    G.trace.forEach(function(p,i){if(i===0)g.moveTo(px(p[0]),py(p[1]));else g.lineTo(px(p[0]),py(p[1]));});
    g.stroke();
    g.strokeStyle="#ffc93c";g.lineWidth=6;
    g.beginPath();
    G.trace.forEach(function(p,i){if(i===0)g.moveTo(px(p[0]),py(p[1]));else g.lineTo(px(p[0]),py(p[1]));});
    g.stroke();
    g.fillStyle="#fff";g.beginPath();
    g.arc(px(G.trace[0][0]),py(G.trace[0][1]),7,0,7);g.fill();
    g.font="800 34px system-ui";g.textAlign="center";g.fillStyle="#fff";
    g.fillText("START",Math.max(48,Math.min(c.width-48,px(G.trace[0][0]))),
      Math.max(26,Math.min(c.height-12,py(G.trace[0][1])-18)));
  }
  (G.police||[]).forEach(function(pol){
    g.fillStyle="#3b82f6";g.beginPath();g.arc(px(pol.x),py(pol.y),11,0,7);g.fill();
    g.strokeStyle="#ef4444";g.lineWidth=5;g.stroke();});
  g.fillStyle="#ffc93c";g.beginPath();g.arc(px(G.player.x),py(G.player.y),10,0,7);g.fill();
  g.strokeStyle="#fff";g.lineWidth=3;
  g.beginPath();g.arc(px(G.player.x),py(G.player.y),10,0,7);g.stroke();
}

/* ---- fixed-step simulation update (rendered game + headless sim) ---- */
function toast(msg,ms,small){
  if(G&&G.sim)return;
  var el=document.getElementById("toast");
  el.textContent=msg;el.classList.add("on");
  el.classList.toggle("small",!!small);
  el.classList.remove("confirm");
  if(G)G.toastUntil=G.time+(ms||1400)/1000;
  else setTimeout(function(){el.classList.remove("on");},ms||1400);
}
function confirmToast(msg){
  if(G&&G.sim)return;
  var el=document.getElementById("toast");
  el.textContent=msg;el.classList.add("on");el.classList.add("confirm");
  el.classList.remove("small");
  if(G)G.toastUntil=G.time+1.4;
}
/* Heat ends long unresolved runs: patrols contract toward exit
   approaches and radio quickens. Visible, telegraphed, no speed boost. */
/* A roadblock may slow a route, never seal the last legal one. */
function roadblockSeals(edgeIdx){
  var blocked={};for(var k in G.blockedEdges)blocked[k]=1;
  blocked[edgeIdx]=-1;
  return !G.exits.some(function(ex){
    return !!shortestPath(G.player.to,ex,blocked);});
}
function updateHeat(){
  /* Clock schedule, brought forward once contact is made and the chase
     still has not resolved: heat is about an unresolved hunt. */
  var h1=G.cfg.heat1At||TUNING.heat1At,h2=G.cfg.heat2At||TUNING.heat2At;
  if(G.everSeen){
    h1=Math.min(h1,G.firstEverSeenAt+22);
    h2=Math.min(h2,G.firstEverSeenAt+42);
  }
  if(!G.cfg.heat1At)h1=Math.min(h1,48);
  if(!G.cfg.heat2At)h2=Math.min(h2,74); /* no run drifts risk-free */
  var want=G.time>=h2?2:G.time>=h1?1:0;
  if(want<=G.heat)return;
  G.heat=want;
  G.police.forEach(function(pol){
    if(pol.following||pol.mode==="chase")return;
    if(pol.guardNode!==null&&pol.guardNode!==undefined)
      pol.patrolNode=pol.guardNode;
    else pol.patrolNode=pickPatrolNode(pol.to,pol);
    if(G.lkpActive&&pol.searchNode!==null)pol.searchNode=pickSearchNode(pol);
  });
  if(want>=2){
    /* Warned roadblocks on the exit approaches. */
    G.exits.forEach(function(ex){
      var bestEdge=-1,bestLen=1e18;
      ADJ[ex].forEach(function(o){
        if(EDGES[o.edge].len<bestLen){bestLen=EDGES[o.edge].len;bestEdge=o.edge;}
      });
      if(bestEdge>=0&&!roadblockSeals(bestEdge)&&
         !G.roadblocks.some(function(rb){return rb.edge===bestEdge;})){
        var e=EDGES[bestEdge];
        G.roadblocks.push({edge:bestEdge,a:e.a,b:e.b,
          activeAt:G.time+4,expiresAt:G.time+40,dynamic:true,warned:true,
          slowCap:TUNING.avenueRoadblockSlowCap,
          slowSec:TUNING.avenueRoadblockSlowSec,hitDone:false});
        G.blockedEdges[bestEdge]=1;
      }
    });
  }
  toast(want>=2?"HEAT MAX \u2014 exits watched, roadblocks up":
        "HEAT RISING \u2014 patrols closing on exits",2100);
  if(want>=2&&!G.sim)setTimeout(function(){
    if(G&&G.phase==="playing")toast("Escape soon \u2014 the net seals every exit",2200,true);
  },2600);
  beep(want>=2?330:440,0.16,"square",0.045);
}
function watchedNow(){
  if(G.seenNow)return true;
  if(G.lkpActive&&G.time-G.lkpAt<=12)return true;
  for(var i=0;i<G.police.length;i++)
    if(G.time<(G.police[i].chaseUntil||0))return true;
  return false;
}
/* Predictable-driver response: two junctions without turning while seen
   (or on a fresh pin) sends a unit to the second junction ahead on the
   same avenue; roadblock levels also get a warned roadblock there
   (default L4-5; L2 opts in, L3 measured worse with one). Turning at the
   next junction beats both. Nothing here knows more than the pin. */
function maybeAvenueResponse(){
  if(G.time<G.nextAvenueAt||
     G.straightStreak<TUNING.avenueStreak||!watchedNow())return;
  var p=G.player,target=predictAheadNode(1),prevNode=p.to;
  if(G.exits.indexOf(p.to)>=0){target=p.to;prevNode=p.from;}
  else if(G.exits.indexOf(target)>=0){prevNode=p.to;}
  var edge=edgeBetween(prevNode,target);
  if(edge<0)return;
  var street=EDGES[edge].name;
  var distToTarget=exitDistances(target),unit=null,unitScore=1e18;
  G.police.forEach(function(pol){
    var score=distToTarget[pol.to]-(pol.interceptor?90:0)-
      (pol.role==="flank"||pol.role==="search"?30:0)+
      (pol.role==="tail"?140:0);
    if(score<unitScore){unitScore=score;unit=pol;}
  });
  if(unit){
    unit.avenueTarget=target;
    unit.avenueUntil=G.time+TUNING.avenueAssignSec;
    unit.role="interceptor";unit.searchNode=null;
    /* Second unit covers the next junction on the same avenue, so one
       lucky pass does not end the response. Turning still beats both. */
    var target2=predictAheadNode(2),unit2=null,unit2Score=1e18;
    if(target2!==target){
      var dist2=exitDistances(target2);
      G.police.forEach(function(pol){
        if(pol===unit)return;
        var score=dist2[pol.to]-(pol.interceptor?70:0)+
          (pol.role==="tail"?160:0);
        if(score<unit2Score){unit2Score=score;unit2=pol;}
      });
      if(unit2){
        unit2.avenueTarget=target2;
        unit2.avenueUntil=G.time+TUNING.avenueAssignSec;
        unit2.role="interceptor";unit2.searchNode=null;
      }
    }
  }
  if(G.cfg.avenueRoadblock!==null&&G.cfg.avenueRoadblock!==undefined?
       G.cfg.avenueRoadblock:G.level>=4){
    var existing=null;
    G.roadblocks.forEach(function(rb){if(rb.edge===edge)existing=rb;});
    if(existing){
      existing.activeAt=Math.min(existing.activeAt,
        G.time+TUNING.avenueRoadblockWarnSec);
      existing.expiresAt=G.time+TUNING.avenueRoadblockSec;
      existing.dynamic=true;
    }else if(!roadblockSeals(edge)){
      G.roadblocks.push({edge:edge,a:prevNode,b:target,
        activeAt:G.time+TUNING.avenueRoadblockWarnSec,
        expiresAt:G.time+TUNING.avenueRoadblockSec,
        slowCap:TUNING.avenueRoadblockSlowCap,
        slowSec:TUNING.avenueRoadblockSlowSec,
        dynamic:true,warned:true,hitDone:false});
    }
    if(G.roadblocks.some(function(rb){return rb.edge===edge;}))
      G.blockedEdges[edge]=1;
  }
  /* If going straight reaches an exit soon, its guard goes there now. */
  var aheadNode=p.to,aheadHead=p.heading,aheadFrom=p.from,exitAhead=null;
  for(var ai=0;ai<6;ai++){
    if(G.exits.indexOf(aheadNode)>=0){exitAhead=aheadNode;break;}
    var aNext=straightest(aheadNode,aheadHead,aheadFrom);
    aheadHead=bearing(aheadNode,aNext);aheadFrom=aheadNode;aheadNode=aNext;
  }
  if(exitAhead!==null){
    G.police.forEach(function(pol){
      if(pol.guardNode===exitAhead&&
         (pol.avenueTarget===null||pol.avenueTarget===undefined)){
        pol.avenueTarget=exitAhead;
        pol.avenueUntil=G.time+TUNING.avenueAssignSec;
        pol.role="interceptor";pol.searchNode=null;
      }
    });
  }
  G.avenueAlert={node:target,street:street,until:G.time+6};
  G.avenueResponses++;
  G.nextAvenueAt=G.time+(G.heat>=2?5:G.heat>=1?7:TUNING.avenueCooldownSec);
  /* streak stays: only turning resets it, cooldown spaces responses */
  toast("Units moving ahead on "+street,2000);
  beep(392,0.12,"square",0.045);
}
function update(dt){
  if(!G||G.phase!=="playing")return;
  G.time+=dt;
  var p=G.player,cfg=G.cfg;
  updateHeat();
  /* dynamic avenue roadblocks expire; static ones never do */
  for(var rbi=G.roadblocks.length-1;rbi>=0;rbi--){
    var rb0=G.roadblocks[rbi];
    if(rb0.dynamic&&rb0.expiresAt&&G.time>rb0.expiresAt){
      G.roadblocks.splice(rbi,1);
      if(!G.roadblocks.some(function(x){return x.edge===rb0.edge;}))
        delete G.blockedEdges[rb0.edge];
    }
  }

  /* --- perception --- */
  var anySees=false,anyChase=false;
  G.police.forEach(function(pol){
    var dx=p.x-pol.x,dy=p.y-pol.y,d=Math.sqrt(dx*dx+dy*dy);
    var inCone=d<effectiveConeRange()&&Math.abs(angDiff(Math.atan2(dy,dx),pol.heading))<(cfg.coneHalfAngle||TUNING.coneHalfAngle);
    var hearing=d<(cfg.hearingRange||TUNING.hearingRange);
    var visible=(inCone||hearing)&&losClear(pol.x,pol.y,p.x,p.y);
    pol.inSight=visible; /* cone truth for HUD/cone colour, grace incl. */
    /* Spawn grace: no cop can register you in the first 3s. */
    if(G.time<G.spawnGraceUntil)visible=false;
    pol.visible=visible;pol.distToPlayer=d;
    if(visible){
      pol.seenFor+=dt;
      if(pol.seenFor>TUNING.detectGraceSec){
        var fillTime=(d<TUNING.detectNearDist?TUNING.detectFillNearSec:d<TUNING.detectMidDist?TUNING.detectFillMidSec:TUNING.detectFillFarSec)/((1+G.heat*0.35)*(cfg.detectMult||1));
        /* Already alerted (chase grace): re-sighting re-fills fast. */
        if(G.time<(pol.chaseUntil||0))fillTime*=0.7; /* re-sight after a corner is not instant */
        if(G.wrongWay)fillTime*=0.4; /* wrong-way driving is conspicuous */
        /* Route trade-off: avenues expose you, narrow streets hide you. */
        fillTime/=EDGES[p.edge].roadClass==="major"?
          TUNING.avenueDetectMult:(cfg.narrowDetectMult||TUNING.narrowDetectMult);
        pol.eye=Math.min(1,pol.eye+dt/fillTime);
      }
      pol.lastSeenAt=G.time;pol.lastSeenX=p.x;pol.lastSeenY=p.y;pol.lastSeenHeading=p.heading;
    }else{
      pol.seenFor=0;
      /* Eye decays slower inside the chase grace so breaking sight
         for one corner does not reset detection to zero; the grace
         itself (chaseUntil) is what keeps the chase alive, not the
         eye value — the old eye>=1 condition cancelled the grace
         the first unseen frame. */
      var decay=TUNING.eyeDecayPerSec*(cfg.eyeDecayMult||1)/(1+G.heat*0.6);
      if(EDGES[p.edge].roadClass!=="major")decay*=TUNING.narrowEyeDecayMult;
      if(G.time<(pol.chaseUntil||0))decay*=0.55; /* eye drains while SEARCHING */
      pol.eye=Math.max(0,pol.eye-dt*decay);
    }
    if(visible&&pol.eye>0.5&&!pol.stingDone){pol.stingDone=true;beep(880,0.09,"sine",0.035);}
    if(pol.eye<0.2)pol.stingDone=false;
    if(visible&&pol.seenFor<=dt*1.5)
      pol.reactAt=G.time+(cfg.reactionSec||0);
    /* following = sighting registered after this unit's reaction
       time; rookies visibly take longer to turn after you. */
    pol.following=visible&&G.time>=(pol.reactAt||0);
    pol.seesNow=visible&&pol.eye>=1;
    if(pol.seesNow){
      anySees=true;
      pol.chaseUntil=G.time+(cfg.chaseGraceSec||TUNING.chaseMemorySec);
      G.losByRole[pol.role]=(G.losByRole[pol.role]||0)+dt;
    }
    /* FOLLOW (investigate) from the first sighting, CHASE the moment
       detection fills and through the grace after sight breaks
       (pursuing last seen point/heading). Only then SEARCH around
       the pin, then patrol. */
    pol.mode=(pol.seesNow||G.time<(pol.chaseUntil||0))?"chase":
      (visible||(pol.eye>0.12&&G.time-pol.lastSeenAt<TUNING.investigateSec))?
        "investigate":
      (G.lkpActive?"search":"patrol");
    if(pol.mode==="chase")anyChase=true;
    if(pol.visible)G.losCopSec=(G.losCopSec||0)+dt;
    if(pol.visible&&!pol.seesNow)G.followCopSec=(G.followCopSec||0)+dt;
    if(pol.seesNow)G.seenCopSec=(G.seenCopSec||0)+dt;
    if(pol.mode==="chase")G.chaseCopSec=(G.chaseCopSec||0)+dt;
  });
  if(anySees&&!G.wasSeen){
    G.popups=(G.popups||[]).filter(function(pp){
      return pp.text.indexOf("NEAR MISS")<0&&pp.text.indexOf("CLOSE CALL")<0;});
    G.spotted++;G.firstSeenAt=G.time;
    /* Sighting bump (R6): being fully seen always moves the meter,
       even a head-on pass a tail-gauge would miss. Repeated sightings
       accumulate; one sighting alone never busts. */
    if(G.busted<0.5)G.busted=Math.min(0.92,G.busted+
      (G.busted<0.3?0.1:0.06)*(G.cfg.pressureNorm||1));
    if(!G.everSeen){G.everSeen=true;G.firstEverSeenAt=G.time;}
    else if(G.time-G.lastSeenEndAt>2.5)G.refinds++;
    if(!G.sim){dismissIntro();dismissSwipeIntro();} /* chase owns the screen */
    toast("Spotted!",900);beep(988,0.12,"square",0.05);
  }
  if(!anySees&&G.wasSeen){
    G.lastSeenEndAt=G.time;
    G.losBreakUntil=G.time+1.6; /* LOS-break grace: tail hesitates, meter drains fast */
    /* Breaking sight cleanly sheds a chunk of the catch meter at once
       (valve levels only, spaced so flickering LOS cannot farm it). */
    if(cfg.losBreakBonus&&G.time-(G.lastLosBreakBonusAt||-99)>3){
      G.lastLosBreakBonusAt=G.time;
      G.busted=Math.max(0,G.busted-cfg.losBreakBonus);
    }
  }
  G.wasSeen=anySees;G.seenNow=anySees;
  /* Exit stays locked for a breath after sight breaks: slipping through
     on a one-frame LOS gap at the flag is not escaping unseen. */
  var wasExitLocked=G.exitLocked;
  G.exitLocked=anySees||(G.everSeen&&G.time-G.lastSeenEndAt<
    (cfg.exitUnlockSec!==null&&cfg.exitUnlockSec!==undefined?cfg.exitUnlockSec:2.2));
  if(wasExitLocked&&!G.exitLocked&&G.everSeen&&G.phase==="playing"){
    /* The escape moment: sight broken long enough, EXIT reopens. */
    G.lostThem=(G.lostThem||0)+1;
    G.sirenDuckUntil=G.time+2.5;
    G.clearBeatUntil=G.time+1.6;
    if(!G.sim){toast("You lost them \u2014 EXIT open",1700,true);
      beep(659,0.14,"sine",0.05);
      setTimeout(function(){beep(988,0.2,"sine",0.05);},140);}
  }
  if(anySees)G.spottedTime+=dt;

  /* --- radio LKP (heat quickens reassignment) --- */
  var radioDelay=cfg.radioDelay*(G.heat>=2?0.45:G.heat>=1?0.7:1);
  var radioUpdate=Math.max(0.7,cfg.radioUpdate*(G.heat>=2?0.5:G.heat>=1?0.75:1));
  if(cfg.radio&&anySees){
    var due=(G.time-G.firstSeenAt>=radioDelay)&&
            (G.time-G.lastBroadcast>=radioUpdate||!G.lkpActive);
    if(due){
      G.lkp={x:p.x-Math.cos(p.heading)*85,y:p.y-Math.sin(p.heading)*85,heading:p.heading};
      G.lkpAt=G.time;G.lastBroadcast=G.time;G.lkpActive=true;
      /* Radioed units join the chase: drive to the shared pin first
         (roles split tail/flank/interceptor around it), fan out into
         search only once they reach it or the pin goes stale. */
      G.police.forEach(function(pol){pol.searchNode=null;});
    }
  }
  if(G.lkpActive){
    var searchSec=cfg.search+G.heat*12;
    if(anySees)G.searchUntil=G.time+TUNING.searchGraceSec+searchSec;
    else if(G.time>G.searchUntil&&G.time-G.lkpAt>searchSec){
      G.lkpActive=false;G.lkp=null;
      G.police.forEach(function(pol){pol.searchNode=null;});
      if(!anySees){toast("They lost your trail",1300);beep(523,0.12,"sine",0.04);}
    }
  }
  G.searching=!anySees&&(anyChase||G.lkpActive||
    G.police.some(function(pol){return pol.mode==="investigate";}));
  if((G.searching||G.seenNow||G.autoplay||
     G.police.some(function(pol){return pol.inSight;}))&&!G.sim){
    dismissIntro();dismissSwipeIntro();}
  if(G.searching&&!G.feintTaught&&!G.sim){
    G.feintTaught=true;
    toast("Hunted: swipe one way, then the other to feint",2100,true);
  }

  assignRoles();

  /* Encounter floor: something interesting every few seconds. If no
     cop has been within siren range for 14s, the nearest patrol is
     dispatched on a sweep to a junction ahead of the player (sector
     knowledge, not tracking). Guarantees every city/level produces
     encounters; Chennai L2 can no longer run CLEAR-only. */
  var nearestCopD=1e18;
  G.police.forEach(function(pol){
    var pd=Math.hypot(pol.x-p.x,pol.y-p.y);
    nearestCopD=Math.min(nearestCopD,pd);
    /* First pressure: the first moment the run asks a decision —
       a cop in sight close enough to matter, its eye half full,
       or a full sighting. Measured like escape %, per level. */
    if(G.firstPressureAt<0&&G.time>1.5&&
       (pol.seesNow||(pol.visible&&pol.eye>=0.5)||pd<230))
      G.firstPressureAt=G.time; /* siren/edge-marker range = felt */
    /* Encounters count distinct units met while clear (first meeting
       per cop); encounterEpisodes keeps the old separated-episode
       count so pacing stays comparable with earlier rounds. */
    if(pd<200&&G.time>1.5){
      if(G.firstEncounterAt<0)G.firstEncounterAt=G.time;
      if(!G.seenNow&&!G.searching&&
         pol.encounterCountedAt===undefined&&
         G.time-(pol.encounterLeftAt===undefined?-99:pol.encounterLeftAt)>4){
        G.encounters++;pol.encounterCountedAt=G.time;
      }
      pol.encounterAt=G.time;
      G.lastEncounterAt=G.time;
    }else if(pol.encounterAt!==undefined&&pd>=200){
      pol.encounterLeftAt=G.time;pol.encounterAt=undefined;
    }
  });
  if(nearestCopD<200&&G.time>1.5){
    if(G.time-G.lastEpisodeAt>4)G.encounterEpisodes++;
    G.lastEpisodeAt=G.time;
  }
  /* Pressure floor dispatch: if the run has asked no decision yet
     (no pressure by 6s) or has gone quiet for 9s with nobody near,
     the nearest patrol sweeps the junction two ahead. Sector
     knowledge, not tracking: the cone still has to find you, and
     turning off the corridor beats it. This is what stops whole
     levels running CLEAR for a competent driver. */
  var quietFor=G.time-Math.max(G.lastEncounterAt,G.firstPressureAt);
  /* First-seen floor (R6 P1): pacing is measured to first SEEN, not
     siren range at spawn. If nobody has actually seen the player by
     ~8s on L2+ (11s on the L1 lesson), or 20s pass unseen after an
     escape, the nearest patrol sweeps the junction ahead and keeps
     refreshing until contact. Turning off still beats each sweep;
     the floor only stops whole runs with no chase at all. */
  var seenFloorDue=!G.seenNow&&!G.searching&&!G.everSeen&&
    G.time>(G.level===1?10:6);
  if(G.time>G.nextSweepAt&&!G.seenNow&&!G.searching&&
     (seenFloorDue||(G.firstPressureAt<0&&G.time>5)||
      (quietFor>12&&nearestCopD>=190))&&
     !(G.level===1&&!G.everSeen&&G.time<10)){
    var sweepCop=null,sweepD=1e18;
    G.police.forEach(function(pol){
      if(pol.following||pol.mode==="chase")return;
      if(pol.guardNode!==null&&pol.guardNode!==undefined&&
         G.exits.indexOf(pol.guardNode)>=0)return; /* guard holds post */
      var d=Math.hypot(pol.x-p.x,pol.y-p.y);
      if(d<sweepD){sweepD=d;sweepCop=pol;}
    });
    if(sweepCop){
      /* Seen-floor sweep aims at the player's NEXT junction (head-on
         meeting), quiet-sector sweep two ahead: two-ahead gave the
         planner a whole block to turn away, every time. */
      sweepCop.sweepTarget=predictAheadNode(seenFloorDue?1:2);
      sweepCop.sweepUntil=G.time+22;sweepCop.sweepRefreshAt=G.time+2;
      sweepCop.seenFloor=seenFloorDue;
      sweepCop.commitTarget=null;
      sweepCop.scriptedHold=false; /* dispatched unit leaves its post */
      G.nextSweepAt=G.time+(seenFloorDue?5:11);G.sweeps=(G.sweeps||0)+1;
      if(seenFloorDue&&G.time>11){
        /* Still unseen: a second unit sweeps further ahead, so one
           turn-off cannot beat the whole floor. */
        var sweep2=null,sweep2D=1e18;
        G.police.forEach(function(pol){
          if(pol===sweepCop||pol.following||pol.mode==="chase")return;
          if(pol.guardNode!==null&&pol.guardNode!==undefined&&
             G.exits.indexOf(pol.guardNode)>=0)return;
          var d=Math.hypot(pol.x-p.x,pol.y-p.y);
          if(d<sweep2D){sweep2D=d;sweep2=pol;}
        });
        if(sweep2){
          sweep2.sweepTarget=predictAheadNode(2);
          sweep2.sweepUntil=G.time+22;sweep2.sweepRefreshAt=G.time+2;
          sweep2.seenFloor=true;sweep2.commitTarget=null;
          sweep2.scriptedHold=false;G.sweeps++;
        }
      }
    }
  }
  /* Sweep target refreshes toward the corridor ahead while the
     unit is still hunting its sector, so it arrives where the
     decision is instead of where it was 10 seconds ago. */
  G.police.forEach(function(pol){
    if(pol.sweepTarget!==null&&pol.sweepTarget!==undefined&&
       G.time<(pol.sweepUntil||0)&&G.time>=(pol.sweepRefreshAt||0)&&
       !pol.following&&pol.eye<0.12&&!G.lkpActive){
      pol.sweepTarget=predictAheadNode(pol.seenFloor&&!G.everSeen?1:2);
      /* Seen-floor sweeps refresh until contact (corridor knowledge:
         patrols know the exit corridor, not your exact street);
         quiet-sector sweeps refresh once. */
      pol.sweepRefreshAt=pol.seenFloor&&!G.everSeen?G.time+2:G.time+999;
    }
  });
  /* Lost-player guidance: EXIT distance regressing far past your best,
     or a long run, turns on green EXIT chevrons at each junction and
     one plain toast. Guidance only — steering stays yours. */
  var exitDNow=roadDistToExit();
  if(exitDNow<G.bestExitDist)G.bestExitDist=exitDNow;
  G.lostGuidance=!G.exitLocked&&(G.time>18&&
    (exitDNow>G.bestExitDist+140||G.time>G.cfg.par*1.35));
  if(G.lostGuidance&&!G.lostHintShown){
    G.lostHintShown=true;
    toast("Head for the green EXIT \u2014 follow the green chevrons",2400,true);
  }
  /* Fail state: heat telegraphs it, then the net seals. No run loops
     forever at zero risk (L1 tutorial included). */
  var netCloseAt=Math.min(118,Math.max(75,G.cfg.par*2.6));
  if(G.time>=netCloseAt&&G.phase==="playing"){
    G.bustCause="The net closed: patrols sealed every exit. Escape before heat maxes out.";
    endGame(false);return;
  }

  /* --- autoplay driver queues its turn like a swipe --- */
  if(G.autoplay)autoPlan();

  /* Queue expiry: a buffered turn holds for the run to its junction
     plus a 0.85s grace (distance-scaled buffer); older than that it
     is stale and drops instead of firing at a later junction. */
  if(G.queueDir!==null&&G.queueAt&&!G.autoplay&&
     G.time-G.queueAt>Math.max(0.85,(G.queueDist||60)/22)+0.85){
    G.queueDir=null;G.queueIntent=null;G.queueCycle=0;G.queueNode=null;updateQueueChip();
  }
  /* --- player movement --- */
  G.roadClassTime[EDGES[p.edge].roadClass==="major"?"major":"minor"]+=dt;
  var targetSpeed=TUNING.playerSpeed*
    (EDGES[p.edge].roadClass==="major"?(G.cfg.avenueSpeedMult||TUNING.avenueSpeedMult):(G.cfg.narrowSpeedMult||TUNING.narrowSpeedMult))+
    (G.time<G.boostUntil?(G.boostAmt||TUNING.playerBoost):0);
  if(G.time<G.slowUntil)targetSpeed=Math.min(targetSpeed,G.slowCap);
  p.speed+=Math.max(-TUNING.playerBrake*dt,Math.min(TUNING.playerAccel*dt,targetSpeed-p.speed));
  var prevEdge=p.edge,prevDist=p.dist;
  advance(p,dt,function(ent,node,prevFrom){
    G.junctions++;G.autoVisits[node]=(G.autoVisits[node]||0)+1;
    G.lastJunction={node:node,prevFrom:prevFrom,at:G.time};
    var r=resolveQueue(node,prevFrom);
    if(r&&r.uturn)G.uTurns++;
    if(r&&!r.uturn&&G.queueAt&&G.time-G.queueAt>=0.45&&
       Math.abs(angDiff(bearing(node,r.to),ent.heading))>0.55){
      /* Corner surge (flagged skill payoff): turn queued early ->
         +15% speed for 1.2s on exit. Late swipes get nothing. */
      G.boostUntil=G.time+1.2;G.boostAmt=TUNING.playerSpeed*0.15;
      G.surges=(G.surges||0)+1;
      if(!G.sim)G.popups.push({x:ent.x,y:ent.y,at:G.time+0.55,
        text:"SURGE +15%",color:"#7dd3fc"});
    }
    /* Drift combo pays: a queued clean turn scores, chained turns
       multiply. Early queue = full points, late swipe = half. */
    if(r&&!r.uturn&&Math.abs(angDiff(bearing(node,r.to),ent.heading))>0.55){
      var early=G.queueAt&&G.time-G.queueAt>=0.45;
      if(G.time-(G.lastDriftAt||-99)>6)G.driftTurns=0; /* chain cools */
      G.lastDriftAt=G.time;G.driftTurns++;
      var driftPts=(early?50:25)*Math.max(1,Math.min(5,G.driftTurns));
      G.driftScore=Math.min(400,G.driftScore+driftPts);
      if(!G.sim)G.popups.push({x:ent.x,y:ent.y,at:G.time,
        text:"DRIFT \u00d7"+Math.min(5,G.driftTurns)+" +"+driftPts,
        color:"#ffc93c"});
      if(G.driftTurns>=3&&!G.sim)toast("Drift x"+Math.min(5,G.driftTurns)+
        " +"+driftPts,800,true);
    }else if(r&&Math.abs(angDiff(bearing(node,r.to),ent.heading))<=0.55){
      G.driftTurns=0; /* straight junction breaks the chain */
    }
    G.queueDir=null;G.queueIntent=null;G.queueCycle=0;G.queueNode=null;G.autoQueuedNode=null;G.autoNextPlan=0;G.feintPending=null;updateQueueChip();
    var nxt,turnAng;
    if(r&&r.to!==undefined){
      nxt=r.to;
      turnAng=r.uturn?Math.PI:Math.abs(angDiff(bearing(node,nxt),ent.heading));
      if(r.uturn){ent.speed=Math.min(ent.speed,TUNING.uTurnSpeed);G.slowUntil=G.time+TUNING.uTurnSlowSec;G.slowCap=TUNING.uTurnSlowCap;}
      else if(turnAng>0.55){ent.speed=Math.min(ent.speed,TUNING.turnSpeed);
        if(!G.autoplay)beep(170,0.06,"square",0.018);}
    }else{
      nxt=straightest(node,ent.heading,prevFrom);
      turnAng=Math.abs(angDiff(bearing(node,nxt),ent.heading));
      if(turnAng>0.55)ent.speed=Math.min(ent.speed,TUNING.shallowTurnSpeed);
    }
    /* Predictable driving is what the avenue response punishes. The
       streak grows at watched straight junctions and persists through
       unwatched ones (they still know your avenue); only turning
       resets it, so a turning driver is never punished. */
    if(turnAng>0.55)G.straightStreak=0;
    else if(turnAng<=0.4&&watchedNow()){
      /* Predictable only if a real turn was on offer at this junction:
         a forced-straight or shallow fork (Chennai exit approach) is
         geometry, not a choice, and must not forfeit the escape valve. */
      var hadChoice=outgoing(node,prevFrom).some(function(o){
        return Math.abs(angDiff(o.bearing,ent.heading))>0.55;});
      if(hadChoice)G.straightStreak++;
    }
    return nxt;
  },function(ent,node){
    if(G.exits.indexOf(node)>=0){
      if(!G.exitLocked){endGame(true);return false;}
      G.exitLockLoops++;
      if(G.time-G.exitWarnAt>4){
        G.exitWarnAt=G.time;
        toast("Too hot \u2014 lose them, then come back",2000);
        beep(220,0.18,"square",0.05);
      }
    }
    return true;
  });
  if(G.phase!=="playing")return;
  maybeAvenueResponse();

  /* one-way streets (L6+): soft rule — wrong way is allowed but
     conspicuous (eye fills fast, warned on screen); police obey */
  G.wrongWay=!!(cfg.oneways&&wrongWay(p.edge,p.from,p.to));
  if(G.wrongWay&&G.time-G.wrongWayWarnAt>4){
    G.wrongWayWarnAt=G.time;
    toast("Wrong way \u2014 they notice fast",1400,true);
    beep(240,0.12,"square",0.04);
  }

  /* traffic cameras (L11+): sweeping fixed cones; full eye radios a
     last-known pin. Cameras alone never lock the exit. */
  if(G.cameras)G.cameras.forEach(function(cam2){
    cam2.angle=cam2.base+Math.sin(G.time*0.55+cam2.phase)*0.95;
    var dx=p.x-cam2.x,dy=p.y-cam2.y,d=Math.hypot(dx,dy);
    var inCam=d<98&&Math.abs(angDiff(Math.atan2(dy,dx),cam2.angle))<0.42&&
      losClear(cam2.x,cam2.y,p.x,p.y);
    if(inCam&&G.time>=cam2.cdUntil){
      cam2.eye=Math.min(1,cam2.eye+dt/1.15);
      if(cam2.eye>=1){
        cam2.eye=0;cam2.cdUntil=G.time+7;
        G.lkp={x:p.x,y:p.y,heading:p.heading};
        G.lkpAt=G.time;G.lastBroadcast=G.time;G.lkpActive=true;
        G.searchUntil=G.time+TUNING.searchGraceSec+cfg.search;
        G.police.forEach(function(pol){pol.searchNode=null;});
        toast("Camera spotted you \u2014 pin radioed",1600,true);
        beep(740,0.14,"square",0.045);
      }
    }else cam2.eye=Math.max(0,cam2.eye-dt*0.7);
  });

  /* garage hide spots (L16+): duck in to break search; limited by
     cooldown, and a searching cop will come and check the garage */
  if(G.garages)G.garages.forEach(function(gr){
    var d=Math.hypot(p.x-gr.x,p.y-gr.y);
    if(d<230&&G.time>=gr.cdUntil&&!G.garageTaught&&!G.sim){
      G.garageTaught=true;
      toast("Garage P \u2014 duck in, break the search",2200,true);
    }
    if(d<TUNING.garageRadius&&G.time>=gr.cdUntil){
      gr.hideTime+=dt;
      G.police.forEach(function(pol){pol.eye=Math.max(0,pol.eye-dt*0.5);});
      G.busted=Math.max(0,G.busted-dt*0.16);
      if(gr.hideTime>TUNING.garageHideSec&&!gr.used){
        gr.used=true;gr.cdUntil=G.time+TUNING.garageCooldownSec;
        G.garageUses=(G.garageUses||0)+1;
        G.lkpActive=false;G.lkp=null;
        G.police.forEach(function(pol){
          pol.chaseUntil=0;pol.searchNode=gr.node;});
        G.exitLocked=false;G.lastSeenEndAt=G.time-99;
        toast("Hidden. They will check the garage \u2014 slip out",1900,true);
        beep(520,0.12,"sine",0.04);
      }
    }else{gr.hideTime=0;if(G.time>=gr.cdUntil)gr.used=false;}
  });

  /* roadblock warning, two junctions ahead along the queued/default
     route, so there is always a turn available to dodge it */
  G.roadblocks.forEach(function(rb){
    if(rb.edge<0||G.time<rb.activeAt)return;
    var nextNode=p.to;
    var r=resolveQueue();
    var after=r?r.to:straightest(nextNode,p.heading,p.from);
    var after2=straightest(after,bearing(nextNode,after),nextNode);
    var leadsOn=(nextNode===rb.a&&after===rb.b)||(nextNode===rb.b&&after===rb.a)||
      (after===rb.a&&after2===rb.b)||(after===rb.b&&after2===rb.a)||
      p.edge===rb.edge;
    if(leadsOn&&!rb.warned){
      rb.warned=true;
      toast("Roadblock ahead on "+EDGES[rb.edge].name,1400);
      beep(392,0.1,"square",0.04);
    }else if(!leadsOn&&p.edge!==rb.edge)rb.warned=false;
  });

  /* roadblock hit */
  G.roadblocks.forEach(function(rb){
    if(rb.edge<0||G.time<rb.activeAt)return;
    if(p.edge===rb.edge){
      var mid=EDGES[rb.edge].len/2;
      var crossed=(prevEdge===rb.edge&&((prevDist<mid&&p.dist>=mid)||(prevDist>mid&&p.dist<=mid)));
      if(crossed&&G.time>=G.slowUntil){
        var rbCap=rb.slowCap||TUNING.roadblockSlowCap;
        G.slowUntil=G.time+(rb.slowSec||TUNING.roadblockSlowSec);
        G.slowCap=rbCap;p.speed=Math.min(p.speed,rbCap);
        if(watchedNow()){
          G.busted=Math.min(1,G.busted+TUNING.roadblockMeterSpike);
          G.bustWindowRams++;
        }
        toast("Roadblock!",1000);beep(140,0.25,"sawtooth",0.07);
      }
    }
  });

  /* --- police movement --- */
  /* Active pursuer cap by level (1/2/3): only the closest units get
     full chase speed; the rest press at follow speed so a swarm
     cannot all lock on at once. */
  var pursuerCap=G.cfg.pursuerCap||(G.level<=1?1:G.level<=3?2:3);
  var chaseRank=G.police.filter(function(q){return q.mode==="chase";})
    .sort(function(a,b){return a.distToPlayer-b.distToPlayer;});
  G.police.forEach(function(pol){
    var ts=Math.min(40.5,cfg.speed+G.heat*1.1+
      (pol.mode==="search"?-1.2:0));
    if(pol.mode==="chase"){
      /* Pursuit speed while LOS/grace holds: faster than the player on
         a straight so the chase visibly closes; corners, the tail gap
         and breaking sight are how you escape it. No rubber-banding:
         same top speed near or far. */
      var chaseBonus=(cfg.chaseBonus!==null&&cfg.chaseBonus!==undefined)?
        cfg.chaseBonus:TUNING.chaseBonusByLevel[Math.min(G.level-1,4)];
      ts=Math.max(ts,Math.min(40.5,TUNING.playerSpeed+
        (pol.interceptor?chaseBonus+0.15:chaseBonus)+G.heat*0.4));
      if(chaseRank.indexOf(pol)>=pursuerCap)
        ts=Math.min(ts,TUNING.playerSpeed-2.5);
      /* Separation decay: beyond 110m the pursuit loses steam, so
         opening a real gap is a genuine escape route. */
      if(pol.distToPlayer>110)
        ts-=Math.min(2.4,(pol.distToPlayer-110)*0.02);
      /* LOS-break grace: a cop that cannot currently see you drives
         to your last seen point at hesitation speed, not full chase. */
      if(!pol.visible)ts=Math.min(ts,TUNING.playerSpeed-1.6);
      /* Long-tail valve: 7s+ of continuous sight and the tail eases
         to radio it in, opening a real LOS-break window instead of a
         permanent 50m shadow on long straights. */
      if((G.seenStreak||0)>7)
        ts-=Math.min(3.6,((G.seenStreak||0)-7)*0.45);
    }else if(G.lkpActive&&G.time-G.lkpAt<6&&pol.mode!=="patrol"){
      ts=Math.max(ts,cfg.speed+0.9); /* radio response closes on the pin */
    }
    if(pol.scriptedRookie&&!G.everSeen&&G.level===1&&G.time>2.5&&
       pol.distToPlayer>80)
      ts=Math.max(ts,TUNING.playerSpeed+2.2); /* rookie arrives for the lesson */
    if(pol.sweepTarget!==null&&pol.sweepTarget!==undefined&&
       G.time<(pol.sweepUntil||0)&&!pol.following)
      ts=Math.max(ts,TUNING.playerSpeed+3.5); /* sweep arrives in time to matter */
    if(G.time<(pol.feintedUntil||0)&&!pol.seesNow)
      ts=Math.min(ts,TUNING.playerSpeed-4.5); /* feinted: wrong line, hesitation */
    if(pol.scriptedRookie&&G.everSeen&&G.level===1&&!pol.seesNow)
      ts=Math.min(ts,TUNING.playerSpeed-3.2); /* lesson taught: rookie backs off, no re-spot loop */
    if(G.level===1&&(G.lostThem||0)>=1&&!pol.seesNow)
      ts=Math.min(ts,TUNING.playerSpeed-2.6); /* L1: escape once, pressure eases */
    if(pol.following&&pol.mode!=="chase"){
      /* Suspicion surge from first sighting, capped just under player
         speed: visibly reacts and follows, cannot close on a straight
         until the eye fills and chase speed takes over. */
      ts=Math.max(ts,Math.min(TUNING.followSpeedCap,
        cfg.speed+0.4+pol.eye*1.1));
    }
    /* do not pass through the player: tail at a gap */
    var behind=(p.x-pol.x)*Math.cos(p.heading)+(p.y-pol.y)*Math.sin(p.heading);
    if(pol.visible&&behind>0&&Math.cos(angDiff(pol.heading,p.heading))>0.5){
      var gapAdj=Math.max(-7,Math.min(0,(behind-TUNING.tailDesiredGap)*0.4)); /* no rubber-band regain */
      ts=Math.min(ts,p.speed+gapAdj);
    }
    /* do not drive through the player or queue inside another cop */
    if(pol.distToPlayer<10&&Math.cos(angDiff(pol.heading,p.heading))>-0.5)
      ts=Math.min(ts,Math.max(8,p.speed*0.94));
    G.police.forEach(function(other){
      if(other!==pol&&other.edge===pol.edge&&other.from===pol.from&&
         other.dist>pol.dist&&other.dist-pol.dist<13)
        ts=Math.min(ts,other.speed+0.5);
    });
    if(G.blockedEdges[pol.edge]&&G.time>=5)ts*=0.6;
    if(G.time<(pol.shuntSlowUntil||0)) /* rear-quarter shunt */
      ts=Math.min(ts,TUNING.shuntPoliceSlowCap);
    var holdDist=172;
    if(pol.scriptedHold&&pol.distToPlayer>holdDist&&!pol.visible&&
       G.time<(pol.scriptedRookie?13:15))ts=0;
    else if(pol.scriptedHold&&(pol.distToPlayer<=holdDist||
       G.time>=(pol.scriptedRookie?13:15)))pol.scriptedHold=false;
    var pAccel=(pol.following||pol.mode==="chase")?
      TUNING.chaseAccel:TUNING.policeAccel;
    maybePoliceUTurn(pol);
    pol.speed+=Math.max(-TUNING.policeBrake*dt,Math.min(pAccel*dt,ts-pol.speed));
    advance(pol,dt,function(ent,node,prevFrom){return policeChoose(ent,node,prevFrom);},null);
  });

  /* --- catch meter + ram + close calls ---
     The meter is the consequence of being seen: it fills while a cop holds
     line of sight inside tail range (rate by distance + heading alignment,
     so a head-on pass barely registers but a tailing cop fills it fast),
     and drains when sight breaks. Full meter = busted. */
  /* Convergence-spike guard: the meter cannot gain more than half its
     range inside 1.5s unless the player is rammed twice in that window,
     so no bust from below 50% in under 1.5s on a single convergence. */
  if(G.time-G.bustWindowAt>=TUNING.bustWindowSec||
     G.busted<G.bustWindowValue-0.001){
    G.bustWindowAt=G.time;G.bustWindowValue=G.busted;G.bustWindowRams=0;
  }
  function clampBusted(){
    var allowed=G.bustWindowValue+
      (G.bustWindowRams>=2?0.85:TUNING.bustWindowMax);
    if(G.busted>allowed)G.busted=Math.min(1,allowed);
  }
  var fillRate=0,fillCops=0,nearestFill=1e9,nearestFillCop=null;
  var fillContribs=[]; /* per-pursuer pressure, summed below */
  G.police.forEach(function(pol){
    var dx=pol.x-p.x,dy=pol.y-p.y,d=Math.sqrt(dx*dx+dy*dy);
    var align=Math.cos(angDiff(pol.heading,p.heading));
    var closing=pol.prevDistToPlayer===null||pol.prevDistToPlayer===undefined?
      0:(pol.prevDistToPlayer-d)/Math.max(dt,0.001);
    pol.prevDistToPlayer=d;pol.closingNow=closing;
    /* two-way shunt (council #1): angle decides who pays. Clip
       the rear quarter -> police slowed, player free. Head-on /
       front contact -> player pays. Checked before ram so a
       player-initiated clip is never also a ram. */
    if(typeof applyShunt==="function"&&applyShunt(pol))return;
    /* contact / ram: only a genuinely closing cop shunts you; a matched-
       speed brush or opposite-direction pass never spikes the meter */
    if(d<TUNING.ramDist&&align>0.2&&G.time>pol.ramCd&&pol.eye>=1&&
       G.time>G.lastRamGlobalAt+TUNING.ramGlobalCooldownSec&&
       (closing>TUNING.ramClosingMin||pol.speed>p.speed+2||
        p.speed<TUNING.pinnedSpeed)){
      pol.ramCd=G.time+TUNING.ramCooldownSec;
      G.bustWindowRams++;
      G.busted=Math.min(1,G.busted+TUNING.ramMeterSpike);
      clampBusted();
      G.lastRamAt=G.time;G.lastRamGlobalAt=G.time;G.lastRamRole=pol.role;
      G.shake=1;
      if(G.time>=G.slowUntil||TUNING.ramSlowCap<G.slowCap){
        G.slowCap=TUNING.ramSlowCap;}
      G.slowUntil=Math.max(G.slowUntil,G.time+TUNING.ramSlowSec);
      p.speed=Math.min(p.speed,TUNING.ramSlowCap);
      pol.speed*=0.55;
      toast("Rammed! Break line of sight",1100);beep(120,0.22,"sawtooth",0.08);
    }
    var effTail=TUNING.tailRange+(G.straightStreak>=2?90:0)+G.heat*22;
    /* Pressure starts while the eye is still filling (BEING SEEN is
       already danger, scaled by eye), not only at full detection:
       the old eye>=1 gate made most spotted episodes too short to
       move the meter. Head-on alignment still barely registers. */
    if(pol.visible&&pol.eye>0.35&&d<=effTail){
      if(pol.seesNow)fillCops++;
      if(d<nearestFill){nearestFill=d;nearestFillCop=pol;}
      var t=Math.max(0,Math.min(1,(effTail-d)/
        (effTail-TUNING.bustCloseDist)));
      var eyeScale=pol.seesNow?1:0.1+0.35*pol.eye;
      var closeBoost=1+Math.max(0,Math.min(8,closing))*0.055;
      var rate=(TUNING.bustRateEdge+(TUNING.bustRateClose-TUNING.bustRateEdge)*Math.pow(t,1.35))*
        (0.45+0.55*Math.max(0,align))*eyeScale*closeBoost;
      fillContribs.push(rate);
    }
  });
  G.bustCops=fillCops;
  /* Pursuer pressure sums with diminishing returns: two cops holding
     sight is materially worse than one, three is a net closing. */
  fillContribs.sort(function(a,b){return b-a;});
  fillContribs.forEach(function(c,ci){
    fillRate+=c*(ci===0?1:ci===1?0.55:0.3);
  });
  if(fillCops>=2)fillRate*=(cfg.multiCopFillMult||1);
  /* Held sight escalates: every second they keep eyes on you the
     meter fills faster, so trading corners without breaking sight
     still loses. Breaking sight resets the streak. */
  G.seenStreak=anySees?(G.seenStreak||0)+dt:0;
  if(fillRate>0)fillRate*=1+Math.min(0.4,G.seenStreak*0.07);
  if(G.busted>=0.2&&G.busted<=0.7)G.threatSec=(G.threatSec||0)+dt;
  /* Predictable-driving bonus only bites at close tail: a cop 78m
     back on your exit avenue is pressure, not a death sentence. */
  var straightFactor=nearestFill<55?
    (G.straightStreak>=3?TUNING.bustStraight3Mult:
     G.straightStreak>=2?TUNING.bustStraight2Mult:
     G.straightStreak===1?1.15:1):1;
  fillRate*=TUNING.bustRateMultByLevel[
    Math.min(G.level-1,TUNING.bustRateMultByLevel.length-1)]*
    (cfg.bustRateMult||1)*(cfg.pressureNorm||1)*
    (1+G.heat*0.4)*straightFactor;
  if(fillCops&&p.speed<TUNING.pinnedSpeed&&nearestFill<TUNING.pinnedDist)
    fillRate=Math.max(fillRate,TUNING.bustRatePinned);
  /* Holding one heading through watched junctions lifts the fill cap:
     the straight-line driver is predictable, so the meter races.
     Turning resets the streak and the cap with it. */
  var fillCap=G.straightStreak>=3?TUNING.bustStraightCap3:
    G.straightStreak>=2?TUNING.bustStraightCap2:TUNING.bustFillCap;
  fillRate=Math.min(fillRate,fillCap);
  /* One cop holding sight is survivable on valve levels; two or more
     converging stays deadly at the full cap. Predictable driving
     forfeits the valve. */
  if(fillCops===1&&cfg.singleCopFillCap){
    /* The valve narrows with predictability instead of vanishing at
       streak 2 (the old cliff filled 0.06/s -> 0.36/s in one junction
       on Chennai's exit approach: spotted meant busted). */
    var valveMult=(nearestFill<55&&G.straightStreak>=3)?4:
      (nearestFill<55&&G.straightStreak>=2)?2.5:1;
    fillRate=Math.min(fillRate,cfg.singleCopFillCap*valveMult);
  }
  /* Separation is counterplay: if the nearest tail is losing ground
     (you are outrunning it on the avenue), pressure eases instead of
     filling at full rate while the gap visibly grows. */
  if(fillRate>0&&nearestFillCop&&nearestFill>35&&
     (nearestFillCop.closingNow||0)<-1.5)fillRate*=0.4;
  /* Band shaping (R6 P0): fill is boosted early so the median chase
     visibly climbs into 20-70%, then eased hard above 70% so the
     median spotted run escapes-or-nearly instead of busting. The
     last stretch needs sustained close pressure, rams, a pin, or
     predictable straight driving, which bypass the easing. */
  if(fillRate>0&&G.straightStreak<2&&
     !(p.speed<TUNING.pinnedSpeed&&nearestFill<TUNING.pinnedDist)){
    /* R7: continuous shaping, gentler easing above 70% — the R6 curve
       (0.3*exp(-4x)) let a .71 median peak coexist with 68% escape:
       threat display had decoupled from stakes. Now the last stretch
       still needs sustained pressure, but it converts. */
    var bb=Math.min(1,G.busted);
    fillRate*=bb<0.7?1.3-1.15*bb:
      0.5*Math.exp(-3.0*(bb-0.7));
  }
  G.peakBusted=Math.max(G.peakBusted||0,G.busted);
  if(fillRate>0){
    var before=G.busted;
    G.busted=Math.min(1,G.busted+fillRate*dt);
    clampBusted();
    if(nearestFillCop){
      G.lastFillRole=nearestFillCop.role;
      G.catchFillByRole[nearestFillCop.role]=
        (G.catchFillByRole[nearestFillCop.role]||0)+
        Math.max(0,G.busted-before);
    }
  }else{
    /* Drain by hunt state: seen-but-far barely cools, hunted
       (chase grace / search / fresh pin) cools slowly so refinds
       accumulate, truly clear cools fast as the escape reward.
       The old flat 0.46/s unseen drain erased every episode. */
    var hunted=G.searching||G.lkpActive||
      G.police.some(function(q){return G.time<(q.chaseUntil||0);});
    var drain=anySees?TUNING.bustDrainSeenFar:
      hunted?TUNING.bustDrainHunted*(cfg.bustDrainMult||1):
      TUNING.bustDrainClear*(cfg.bustDrainMult||1);
    if(G.straightStreak>=2)drain*=0.4; /* they know your avenue */
    drain/=1+G.heat*0.7;
    G.busted=Math.max(0,G.busted-drain*dt);
  }
  /* Heat pressure floor: under heat the meter never fully cools while
     they are still searching for you. */
  if(G.heat>0&&(G.seenNow||G.searching))
    G.busted=Math.max(G.busted,G.heat>=2?0.14:0.04);
  if(G.busted>=1){
    G.bustByRole=(G.time-G.lastRamAt<1.2&&G.lastRamRole)?
      G.lastRamRole:(G.lastFillRole||"tail");
    G.bustCause=(G.time-G.lastRamAt<1.2)?
      "Rammed and pinned while they held line of sight.":
      "The catch meter filled: "+Math.max(1,fillCops)+
      (fillCops>1?" police held":" police held")+
      " line of sight inside tailing range. Break sight to drain it.";
    endGame(false);return;
  }
  G.police.forEach(function(pol){
    var d=Math.hypot(pol.x-p.x,pol.y-p.y);
    /* passing a cop the other way at speed: bonus, never a bust */
    if(d<TUNING.closeCallDist&&p.speed>TUNING.closeCallSpeed&&G.time>pol.closeCd&&
       Math.abs(angDiff(pol.heading,p.heading))>2.0&&!G.seenNow){
      pol.closeCd=G.time+TUNING.closeCallCooldownSec;G.closeCalls++;G.boostUntil=G.time+TUNING.boostSec;G.boostAmt=TUNING.playerBoost;
      if(!G.sim)G.popups.push({x:p.x,y:p.y,at:G.time,
        text:"CLOSE CALL +250",color:"#fda4af"});
      toast("Close call +250",900);beep(1320,0.1,"sine",0.05);
    }else if(d>=TUNING.closeCallDist&&d<TUNING.nearMissDist&&
       p.speed>TUNING.nearMissSpeed&&G.time>(pol.nearCd||0)&&
       Math.abs(angDiff(pol.heading,p.heading))<=2.0&&
       !pol.seesNow&&pol.eye<0.55&&!G.seenNow){
      /* Near miss pays only for threading past unnoticed. If the eye
         is filling or you are already spotted, the pass earns
         nothing — getting spotted is never the reward. */
      pol.nearCd=G.time+TUNING.nearMissCooldownSec;G.nearMisses++;
      G.boostUntil=G.time+TUNING.boostSec;G.boostAmt=TUNING.playerBoost*0.6;
      if(!G.sim)G.popups.push({x:p.x,y:p.y,at:G.time,
        text:"NEAR MISS +"+TUNING.nearMissPts,color:"#2dd4bf"});
      toast("Near miss +"+TUNING.nearMissPts,900,true);beep(1174,0.09,"sine",0.045);
    }
  });
  /* Encounter variety + pacing phases: name the situation so each
     phase asks a different decision (drive / react / break / escape). */
  (function(){
    var nearest=null,nd=1e18;
    G.police.forEach(function(pol){
      var d=Math.hypot(pol.x-p.x,pol.y-p.y);
      if(d<nd&&(pol.visible||pol.mode==="chase"||d<SIREN_RADIUS)){nd=d;nearest=pol;}
    });
    var enc=null;
    if(nearest&&nd<SIREN_RADIUS){
      var rel=angDiff(Math.atan2(nearest.y-p.y,nearest.x-p.x),p.heading);
      var facing=Math.abs(angDiff(nearest.heading,p.heading))>2.0;
      if(nearest.interceptor&&Math.abs(rel)<0.9)enc="interceptor ahead";
      else if(Math.abs(rel)<0.7&&facing)enc="patrol ahead";
      else if(Math.abs(rel)<0.7)enc="police ahead";
      else if(Math.abs(rel)>2.4)enc="police behind";
      else enc="police alongside";
    }
    if(enc&&enc!==G.encounter&&G.time-G.encounterAt>6&&!G.seenNow&&nd<170){
      G.encounterAt=G.time;
      /* Wording must agree with the status pill: while CLEAR the job
         is to stay unseen; while SEARCHING the catch bar already
         says BREAK LINE OF SIGHT, so the toast stays short instead
         of repeating it over the EXIT LOCKED edge label. */
      if(!G.sim)toast(enc.charAt(0).toUpperCase()+enc.slice(1)+
        (enc.indexOf("ahead")>=0?" \u2014 turn off or thread past":
         enc==="police behind"&&!G.searching?" \u2014 stay unseen":""),1500,true);
    }
    G.encounter=enc;
    G.phaseLabel=G.seenNow?"chase":
      (G.searching&&G.everSeen)?"evasion":
      (nearest&&nearest.visible)?"detection":
      (G.everSeen&&!G.exitLocked)?"escape":"driving";
  })();
  /* Dead-end warning: next junction only offers a U-turn. */
  (function(){
    var opts=outgoing(p.to,p.from).filter(function(o){return o.to!==p.from;});
    var realOpts=ADJ[p.to].filter(function(o){return o.to!==p.from;});
    if(realOpts.length===0&&G.deadWarnNode!==p.to){
      G.deadWarnNode=p.to;
      toast("Dead end ahead \u2014 swipe down to U-turn",1800);
      beep(262,0.14,"square",0.045);
    }else if(realOpts.length>0)G.deadWarnNode=-1;
  })();

  /* trace + camera + HUD */
  G.traceTimer-=dt;
  if(G.traceTimer<=0){G.traceTimer=0.4;G.trace.push([p.x,p.y]);}
  if(!G.sim){
    var lastTrail=G.trail[G.trail.length-1];
    if(!lastTrail||Math.hypot(p.x-lastTrail[0],p.y-lastTrail[1])>7){
      G.trail.push([p.x,p.y]);
      if(G.trail.length>16)G.trail.shift();
    }
  }
  var k=1-Math.pow(0.0009,dt);
  var lookAhead=TUNING.cameraLookAheadBase+Math.min(TUNING.cameraLookAheadMax,p.speed*TUNING.cameraLookAheadPerSpeed);
  cam.x+=((p.x+Math.cos(p.heading)*lookAhead)-cam.x)*k;
  cam.y+=((p.y+Math.sin(p.heading)*lookAhead)-cam.y)*k;
  if(G.toastUntil&&G.time>G.toastUntil)clearToast();
  if(!G.sim)updateHUD();
}
function updateHUD(){
  /* One HUD bar, each fact once: level/time, detection, exit, AUTO.
     Detection fill lives inside the status segment: CLEAR ->
     BEING SEEN nn% (amber fill) -> SEEN; SEARCHING once sight breaks.
     The exit segment turns red LOCKED the instant you are seen, exactly
     matching the canvas exit marker and edge arrow. */
  var maxEye=0,anyVisible=false;
  G.police.forEach(function(pol){
    if(pol.visible||pol.inSight){anyVisible=true;
      if(pol.eye>maxEye)maxEye=pol.eye;}
  });
  G.detection=G.seenNow?1:maxEye;
  /* ONE threat state surface: CHASE only while sight is held now,
     FOLLOW/BEING SEEN while the eye fills, SEARCHING only after
     sight breaks. Badge, cone colour, edge marker and meter copy
     all read G.threatState, so they cannot contradict each other
     (round-01 P0: SEARCHING + CHASE badge + BREAK SIGHT). */
  var beingSeen=anyVisible&&!G.seenNow;
  G.threatState=G.seenNow?"chase":beingSeen?"follow":
    G.searching?"searching":"clear";
  var label=G.seenNow?"\u25c9 SEEN":beingSeen?"\u25c9 BEING SEEN":
    G.searching?"? SEARCHING":"\u2713 CLEAR";
  var cls=G.seenNow?"seen":beingSeen?"beingseen":G.searching?"searching":"clear";
  var locked=!!G.exitLocked;
  var st=document.getElementById("statusPill");
  var stText=document.getElementById("statusText");
  if(stText.textContent!==label)stText.textContent=label;
  /* Danger stack simplified: SEEN and EXIT LOCKED are one pill
     (status + subline). The exit pill carries distance only, red
     with a diamond while locked, green/open otherwise. */
  var wantCls="seg "+cls+(locked?" locked":"")+((G.clearBeatUntil&&G.time<G.clearBeatUntil)?" clearbeat":"");
  if(st.className!==wantCls)st.className=wantCls;
  G.statusLabel=(G.seenNow?"SEEN":beingSeen?"BEING SEEN":G.searching?"SEARCHING":"CLEAR")+(locked?" / EXIT LOCKED":"");
  if(!G.hudBottom||G.time-(G.hudMeasureAt||-9)>2){
    var hudBar=document.getElementById("hudBar");
    G.hudBottom=hudBar&&hudBar.getBoundingClientRect?
      hudBar.getBoundingClientRect().bottom:74;
    G.hudMeasureAt=G.time;
  }
  G.hudH=G.hudBottom+10;
  G.exitDist=roadDistToExit();
  var ex=document.getElementById("exitPill");
  var exCls="seg "+(locked?"locked":"open");
  if(ex.className!==exCls)ex.className=exCls;
  var exitTxt=Math.round(G.exitDist)+"m";
  var exitEl=document.getElementById("exitMain");
  if(exitEl.textContent!==exitTxt)exitEl.textContent=exitTxt;
  /* Shape + colour; the LOCKED word itself lives in the status pill. */
  document.getElementById("exitState").textContent=locked?"EXIT LOCKED":"EXIT OPEN";
  var needle=document.getElementById("compassNeedle");
  if(needle)needle.style.transform="rotate("+camPhi+"rad)";
  var timeTxt=fmtTime(G.time);
  var timeEl=document.getElementById("timePill");
  if(timeEl.textContent!==timeTxt)timeEl.textContent=timeTxt;
  /* ONE threat meter: this catch bar. Status pill is a word,
     cone/badge carry who; heat shows as faster pressure here. */
  document.body.classList.toggle("seen-on",!!(G.seenNow||G.searching));
  var bw=document.getElementById("bustedWrap");
  var showCatch=G.busted>0.04; /* threat band visible from the first climb */
  document.body.classList.toggle("catch-on",showCatch);
  if(showCatch){
    bw.classList.add("on");
    bw.classList.toggle("danger",G.busted>0.7);
    var bf=document.getElementById("bustedFill");
    var bw2=Math.round(G.busted*100)+"%";
    if(bf.style.width!==bw2)bf.style.width=bw2;
    var bl=document.getElementById("bustedLabel");
    var blTxt=G.threatState==="searching"?
      "CATCH "+Math.round(G.busted*100)+"% \u00b7 DRAINING \u2014 STAY HIDDEN":
      G.threatState==="follow"?
      "CATCH "+Math.round(G.busted*100)+"% \u00b7 BEING SEEN \u2014 BREAK SIGHT":
      G.threatState==="chase"?
      "CATCH "+Math.round(G.busted*100)+"% \u00b7 BREAK SIGHT":
      "CATCH "+Math.round(G.busted*100)+"% \u00b7 DRAINING";
    if(bl.textContent!==blTxt)bl.textContent=blTxt;
  }else{bw.classList.remove("on");bw.classList.remove("danger");}
}

