"use strict";
/* =====================================================================
   MODULE 3 · ENGINE — graph building, map validation/loading.
   Zero city-specific constants below this line: everything city-shaped
   comes from the loaded map data object.
   ===================================================================== */
var currentMap=null,NODES=[],EDGES=[],ADJ=[],RADJ=[],LEVELS=[],OFFGRID=null,BUILDINGS=[];
var ONEWAY={}; /* edgeIdx -> allowed direction sign (+1 a->b, -1 b->a) */
var EXIT_DIST_CACHE={},DIST_TO_CACHE={};
/* Is travelling edge e from->to against its one-way direction? */
function wrongWay(edgeIdx,from,to){
  var dir=ONEWAY[edgeIdx];
  if(!dir)return false;
  var e=EDGES[edgeIdx];
  var travelling=(from===e.a&&to===e.b)?1:-1;
  return travelling!==dir;
}
function edgeBetween(a,b){
  for(var k=0;k<ADJ[a].length;k++)if(ADJ[a][k].to===b)return ADJ[a][k].edge;
  for(var j=0;j<RADJ[a].length;j++)if(RADJ[a][j].to===b)return RADJ[a][j].edge;
  return -1;
}
function bearing(a,b){return Math.atan2(NODES[b].y-NODES[a].y,NODES[b].x-NODES[a].x);}
function angDiff(a,b){var d=a-b;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return d;}
function distPtSeg(px,py,ax,ay,bx,by){
  var dx=bx-ax,dy=by-ay,L2=dx*dx+dy*dy;
  var t=L2?Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/L2)):0;
  return Math.hypot(px-(ax+dx*t),py-(ay+dy*t));
}
function distToRoad(x,y){
  var m=1e9;
  for(var i=0;i<EDGES.length;i++){var e=EDGES[i];
    var bx=x<e.minX?e.minX-x:x>e.maxX?x-e.maxX:0;
    var by=y<e.minY?e.minY-y:y>e.maxY?y-e.maxY:0;
    if(bx*bx+by*by>=m*m)continue;
    var a=NODES[e.a],b=NODES[e.b];
    var d=distPtSeg(x,y,a.x,a.y,b.x,b.y); if(d<m)m=d; if(m<4)return m;}
  return m;
}
/* Seeded RNG (mulberry32) so autoplay batches are deterministic per seed. */
function mulberry32(seed){
  var a=(seed>>>0)||1;
  return function(){
    a|=0;a=a+0x6D2B79F5|0;
    var t=Math.imul(a^a>>>15,1|a);
    t=t+Math.imul(t^t>>>7,61|t)^t;
    return ((t^t>>>14)>>>0)/4294967296;
  };
}
function rnd(){return (typeof G!=="undefined"&&G&&G.rng)?G.rng():Math.random();}
/* Line of sight: blocked if the straight line passes through a city block,
   i.e. a sampled point sits well away from every road. */
function losClear(x1,y1,x2,y2){
  var d=Math.hypot(x2-x1,y2-y1), steps=Math.max(2,Math.floor(d/9));
  for(var s=1;s<steps;s++){
    var t=s/steps, x=x1+(x2-x1)*t, y=y1+(y2-y1)*t;
    if(offRoadFast(x,y)) return false; /* same >24m-from-road rule, grid-fast */
  }
  return true;
}
/* True when (x,y) sits inside a city block: >24m from every road.
   Same rule losClear uses, so drawn cones stop exactly where sight stops. */
function offRoad(x,y){
  for(var i=0;i<EDGES.length;i++){var e=EDGES[i];
    var bd=TUNING.blockSightDist;
    if(x<e.minX-bd||x>e.maxX+bd||y<e.minY-bd||y>e.maxY+bd)continue;
    var a=NODES[e.a],b=NODES[e.b];
    if(distPtSeg(x,y,a.x,a.y,b.x,b.y)<=TUNING.blockSightDist)return false;
  }
  return true;
}
/* Precomputed off-road grid (7m cells) so line-of-sight checks are O(1)
   per sample instead of scanning every road. losClear already samples
   every ~9m, so grid resolution does not change the rule. */
function buildOffGrid(){
  /* Inverted build (perf P0: this was 90% of a 2-6s city switch):
     start all off-road, then each road clears the cells in its
     bbox+blockSightDist whose centre is within blockSightDist of
     the segment. Identical grid to scanning every cell x road. */
  var b=currentMap.bounds;
  var minX=b.minX-70,minY=b.minY-70,maxX=b.maxX+70,maxY=b.maxY+70;
  var cell=7,cols=Math.ceil((maxX-minX)/cell),rows=Math.ceil((maxY-minY)/cell);
  var data=new Uint8Array(cols*rows).fill(1);
  var bd=TUNING.blockSightDist;
  EDGES.forEach(function(e){
    var a=NODES[e.a],bb=NODES[e.b];
    var c0=Math.max(0,Math.floor((e.minX-bd-minX)/cell)),
        c1=Math.min(cols-1,Math.floor((e.maxX+bd-minX)/cell)),
        r0=Math.max(0,Math.floor((e.minY-bd-minY)/cell)),
        r1=Math.min(rows-1,Math.floor((e.maxY+bd-minY)/cell));
    for(var r=r0;r<=r1;r++)for(var c=c0;c<=c1;c++){
      if(!data[r*cols+c])continue;
      if(distPtSeg(minX+(c+0.5)*cell,minY+(r+0.5)*cell,
         a.x,a.y,bb.x,bb.y)<=bd)data[r*cols+c]=0;
    }
  });
  return {minX:minX,minY:minY,cell:cell,cols:cols,rows:rows,data:data};
}
function offRoadFast(x,y){
  var c=Math.floor((x-OFFGRID.minX)/OFFGRID.cell);
  var r=Math.floor((y-OFFGRID.minY)/OFFGRID.cell);
  if(c<0||r<0||c>=OFFGRID.cols||r>=OFFGRID.rows)return true;
  return OFFGRID.data[r*OFFGRID.cols+c]===1;
}
/* The one true sight range: level cone + heat growth. Detection, the
   drawn cone and its gradient all read this, so the visual never lies
   about how far a cop can see (L3/L5/heat cones are longer). */
function effectiveConeRange(){
  var base=(typeof G!=="undefined"&&G&&G.cfg&&G.cfg.coneRange)||TUNING.coneRange;
  return base*(1+((typeof G!=="undefined"&&G)?G.heat:0)*0.09);
}
/* Sight-cone polygon raycast against the blocks: each ray marches until it
   enters a block, so the cone wraps corners instead of painting through them. */
function conePoints(pol){
  var range=effectiveConeRange(),pts=[[pol.x,pol.y]];
  for(var i=0;i<=72;i++){
    var half=(typeof G!=='undefined'&&G&&G.cfg&&G.cfg.coneHalfAngle)||TUNING.coneHalfAngle;
    var ang=pol.heading-half+2*half*i/72,ca=Math.cos(ang),sa=Math.sin(ang),d=range;
    for(var step=8;step<=range;step+=4){
      if(offRoadFast(pol.x+ca*step,pol.y+sa*step)){d=Math.max(14,step-2);break;}
    }
    pts.push([pol.x+ca*d,pol.y+sa*d]);
  }
  /* No rim smoothing: averaging pushed the drawn edge across block
     corners, so the cone could cover the player while LOS (and the
     HUD) said CLEAR. The polygon is the sight rule, verbatim. */
  return pts;
}
/* Dijkstra over the street graph. blockedEdges: set of edge idx police avoid. */
function shortestPath(from,to,blocked){
  if(from===to)return [from];
  var n=NODES.length,dist=new Float64Array(n),prev=new Int32Array(n),
      done=new Uint8Array(n),i;
  for(i=0;i<n;i++){dist[i]=1e18;prev[i]=-1;}
  dist[from]=0;
  while(true){
    var u=-1,best=1e18;
    for(i=0;i<n;i++)if(!done[i]&&dist[i]<best){best=dist[i];u=i;}
    if(u<0||u===to)break;
    done[u]=1;
    for(var k=0;k<ADJ[u].length;k++){
      var nb=ADJ[u][k], w=EDGES[nb.edge].len;
      if(blocked&&blocked[nb.edge]===-1)continue; /* hard exclusion */
      if(blocked&&blocked[nb.edge])w+=(blocked[nb.edge]===1?4000:blocked[nb.edge]);
      if(dist[u]+w<dist[nb.to]){dist[nb.to]=dist[u]+w;prev[nb.to]=u;}
    }
  }
  if(dist[to]>=1e17)return null;
  var path=[to],c=to;
  while(c!==from){c=prev[c];path.unshift(c);}
  return path;
}
function nearestNode(x,y){
  var bi=0,bd=1e18;
  for(var i=0;i<NODES.length;i++){
    var dx=NODES[i].x-x,dy=NODES[i].y-y,d=dx*dx+dy*dy;
    if(d<bd){bd=d;bi=i;}}
  return bi;
}

/* Road distance (along streets, not straight-line) from every node to a node. */
function exitDistances(exitNode){
  if(EXIT_DIST_CACHE[exitNode])return EXIT_DIST_CACHE[exitNode];
  var n=NODES.length,dist=new Float64Array(n),done=new Uint8Array(n),i;
  for(i=0;i<n;i++)dist[i]=1e18;
  dist[exitNode]=0;
  while(true){
    var u=-1,best=1e18;
    for(i=0;i<n;i++)if(!done[i]&&dist[i]<best){best=dist[i];u=i;}
    if(u<0)break;
    done[u]=1;
    for(var k=0;k<ADJ[u].length;k++){
      var nb=ADJ[u][k],w=EDGES[nb.edge].len;
      if(dist[u]+w<dist[nb.to])dist[nb.to]=dist[u]+w;
    }
  }
  EXIT_DIST_CACHE[exitNode]=dist;
  return dist;
}
function roadDistToExitNode(exitNode){
  var d=exitDistances(exitNode),p=G.player,L=EDGES[p.edge].len;
  return Math.min((L-p.dist)+d[p.to],p.dist+d[p.from]);
}
/* Directed road distance from every node TO a target node (reverse
   Dijkstra). Model features need dist[candidate][target]; exitDistances
   is the opposite direction and differs on one-way streets. */
function distToNode(target){
  if(DIST_TO_CACHE[target])return DIST_TO_CACHE[target];
  var n=NODES.length,dist=new Float64Array(n),done=new Uint8Array(n),i;
  for(i=0;i<n;i++)dist[i]=1e18;
  dist[target]=0;
  while(true){
    var u=-1,best=1e18;
    for(i=0;i<n;i++)if(!done[i]&&dist[i]<best){best=dist[i];u=i;}
    if(u<0)break;
    done[u]=1;
    for(var k=0;k<RADJ[u].length;k++){
      var nb=RADJ[u][k],w=EDGES[nb.edge].len;
      if(dist[u]+w<dist[nb.to])dist[nb.to]=dist[u]+w;
    }
  }
  DIST_TO_CACHE[target]=dist;
  return dist;
}
function roadDistToExit(){
  var m=1e18;
  G.exits.forEach(function(n){m=Math.min(m,roadDistToExitNode(n));});
  return m;
}


/* ---- map validation: named errors, never a silent broken game ---- */
function validateMap(map){
  var errors=[];
  if(!map||typeof map!=="object")return {ok:false,errors:["map is not an object"]};
  if(!map.id)errors.push("map.id is missing");
  if(!Array.isArray(map.nodes)||!map.nodes.length)errors.push("map.nodes is empty");
  if(!Array.isArray(map.edges)||!map.edges.length)errors.push("map.edges is empty");
  if(!Array.isArray(map.levels)||!map.levels.length)errors.push("map.levels is empty");
  if(errors.length)return {ok:false,errors:errors};
  var ids={},adj={};
  map.nodes.forEach(function(n){
    if(n.id===undefined||n.id===null)errors.push("node without id at ("+n.x+","+n.y+")");
    else if(ids[n.id])errors.push("duplicate node id: "+n.id);
    ids[n.id]=n;adj[n.id]=[];
    if(typeof n.x!=="number"||typeof n.y!=="number")
      errors.push("node "+n.id+" has non-numeric x/y");
  });
  map.edges.forEach(function(e,i){
    if(!ids[e.from])errors.push("edge "+i+" references unknown node: "+e.from);
    if(!ids[e.to])errors.push("edge "+i+" references unknown node: "+e.to);
    if(ids[e.from]&&ids[e.to]){adj[e.from].push(e.to);if(!e.oneway)adj[e.to].push(e.from);}
  });
  /* connectivity: every node reachable from the first node */
  var seen={},stack=[map.nodes[0].id];seen[map.nodes[0].id]=1;
  while(stack.length){
    var u=stack.pop();
    (adj[u]||[]).forEach(function(v){if(!seen[v]){seen[v]=1;stack.push(v);}});
  }
  var disconnected=map.nodes.filter(function(n){return !seen[n.id];})
    .map(function(n){return n.id;});
  if(disconnected.length)
    errors.push("disconnected graph: unreachable nodes "+disconnected.slice(0,8).join(",")+
      (disconnected.length>8?" (+"+(disconnected.length-8)+" more)":""));
  map.levels.forEach(function(lv,i){
    var tag="level "+(lv.id||i)+": ";
    if(!ids[lv.startNodeId])errors.push(tag+"missing start node: "+lv.startNodeId);
    if(!Array.isArray(lv.exitNodeIds)||!lv.exitNodeIds.length)
      errors.push(tag+"no exitNodeIds");
    else lv.exitNodeIds.forEach(function(id){
      if(!ids[id])errors.push(tag+"missing exit node: "+id);
    });
    (lv.roadblocks||[]).forEach(function(rb){
      if(!ids[rb.from]||!ids[rb.to])
        errors.push(tag+"roadblock references unknown node: "+rb.from+"->"+rb.to);
    });
    if(typeof lv.policeCount!=="number"||lv.policeCount<0)
      errors.push(tag+"policeCount must be a number >= 0");
  });
  /* Validation suite (Bit4): start->exit reachable, an alternate route
     survives any single roadblock, no one-way trap (node with no legal
     exit), duplicate/self edges, block-length stats. Counts are the
     single answer for node-count drift (Seattle ships 67 nodes). */
  var warnings=[],edgeKeys={},dupEdges=0,selfLoops=0,lens=[];
  map.edges.forEach(function(e){
    var k=[e.from,e.to].sort().join("|");
    if(edgeKeys[k])dupEdges++;edgeKeys[k]=1;
    if(e.from===e.to)selfLoops++;
    if(ids[e.from]&&ids[e.to])
      lens.push(Math.hypot(ids[e.to].x-ids[e.from].x,ids[e.to].y-ids[e.from].y));
  });
  if(dupEdges)warnings.push(dupEdges+" duplicate edge(s)");
  if(selfLoops)errors.push(selfLoops+" self-loop edge(s)");
  var deadEnds=map.nodes.filter(function(n){return (adj[n.id]||[]).length===0;})
    .map(function(n){return n.id;});
  if(deadEnds.length)errors.push("one-way trap, no legal exit: "+deadEnds.join(","));
  function reach(from,blockedKey){
    var seen2={},st=[from];seen2[from]=1;
    while(st.length){var u=st.pop();
      map.edges.forEach(function(e){
        var k=[e.from,e.to].sort().join("|");
        if(k===blockedKey)return;
        if(e.from===u&&!seen2[e.to]){seen2[e.to]=1;st.push(e.to);}
        if(!e.oneway&&e.to===u&&!seen2[e.from]){seen2[e.from]=1;st.push(e.from);}
      });}
    return seen2;
  }
  map.levels.forEach(function(lv,i){
    var tag="level "+(lv.id||i)+": ";
    if(!ids[lv.startNodeId])return;
    var seenAll=reach(lv.startNodeId,null);
    (lv.exitNodeIds||[]).forEach(function(ex){
      if(ids[ex]&&!seenAll[ex])errors.push(tag+"exit unreachable: "+ex);
    });
    (lv.roadblocks||[]).forEach(function(rb){
      var k=[rb.from,rb.to].sort().join("|");
      var seenRb=reach(lv.startNodeId,k);
      if(!(lv.exitNodeIds||[]).some(function(ex){return seenRb[ex];}))
        errors.push(tag+"roadblock "+k+" seals the last route to every exit");
    });
  });
  lens.sort(function(a,b){return a-b;});
  var report={mapId:map.id,nodes:map.nodes.length,edges:map.edges.length,
    levels:map.levels.length,
    majorEdges:effectiveRoadClasses(map).filter(function(c){return c==="major";}).length,
    minorEdges:effectiveRoadClasses(map).filter(function(c){return c!=="major";}).length,
    deadEndNodes:map.nodes.filter(function(n){
      var deg=0;map.edges.forEach(function(e){
        if(e.from===n.id||e.to===n.id)deg++;});return deg<=1;}).length,
    minBlockM:lens.length?Math.round(lens[0]):0,
    medianBlockM:lens.length?Math.round(lens[Math.floor(lens.length/2)]):0,
    maxBlockM:lens.length?Math.round(lens[lens.length-1]):0,
    warnings:warnings};
  return {ok:errors.length===0,errors:errors,report:report};
}
function validateAllMaps(){
  return MAP_REGISTRY.map(function(m){
    var v=validateMap(m);
    return {mapId:m.id,ok:v.ok,errors:v.errors,report:v.report};
  });
}
/* ---- campaign levels 6-100: generated table, all 7 lever families ----
   Districts of 5 (one-ways L6, cameras L11, garages L16, then theme
   districts cycle), boss every 10, sawtooth: district openers
   breathe, tests squeeze, next district breathes again. Police
   skill is the difficulty axis; count is capped (PROGRESSION-100).
   L6-20 keep the authored lever table exactly; L21-100 scale from
   it with caps/floors so nothing extrapolates linearly. Every
   level defines skill / sensing / coordination / count / map /
   pressure / environment values; the headline lever is named in its
   intro card. Start/exit pairs are picked deterministically from the
   map graph (620-1080m by road) so any city mirrors the campaign.
   Design: police-chase-council/PROGRESSION-100.md. */
var CAMPAIGN_LEVERS={
  count:      [3,3,3,3,4, 3,3,3,3,4, 3,4,4,4,4],
  reaction:   [.42,.40,.37,.34,.30, .37,.34,.31,.28,.25, .30,.27,.24,.21,.17],
  detect:     [.8,.85,.88,.95,1.02, .9,.94,.96,1.04,1.12, .94,1.0,1.06,1.12,1.2],
  cone:       [122,124,127,130,134, 130,133,136,139,143, 137,140,144,148,154],
  coneHalf:   [.66,.67,.68,.69,.70, .69,.70,.71,.72,.73, .72,.73,.74,.75,.77],
  hearing:    [17,17,18,19,20, 19,20,21,22,23, 22,23,24,25,27],
  chaseBonus: [-.1,-.05,0,.08,.16, 0,.06,.1,.16,.24, .08,.14,.2,.26,.35],
  corner:     [18,18.5,19,19.5,20, 19,19.5,20,20.5,21, 20,20.5,21,21.5,22],
  radioDelay: [2.2,2.1,2.0,1.9,1.7, 1.9,1.8,1.7,1.6,1.45, 1.65,1.55,1.45,1.35,1.15],
  radioUpdate:[3.2,3.1,3.0,2.9,2.6, 2.9,2.8,2.7,2.6,2.4, 2.6,2.5,2.4,2.3,2.0],
  search:     [8,8,9,9,10, 9,9,10,10,11, 10,10,11,11,13],
  mistake:    [.16,.15,.14,.13,.11, .13,.12,.11,.10,.09, .10,.09,.08,.07,.05],
  heat1At:    [88,86,84,82,78, 82,80,78,76,72, 76,74,72,70,66],
  cameras:    [0,0,0,0,0, 2,3,3,4,4, 4,4,5,5,5],
  garages:    [0,0,0,0,0, 0,0,0,0,0, 2,2,2,3,3],
  night:      [0,0,0,0,0, 0,0,0,0,0, .12,.18,.24,.3,.36],
  roadblocks: [0,0,0,1,1, 0,1,1,1,2, 1,1,2,2,2]
};
var CAMPAIGN_HEADLINES=[
  "New: one-way streets","Police corner faster","Longer sight cones",
  "Roadblock on your route","Boss: one-way district test",
  "New: traffic cameras","Cameras sweep wider","Faster radio",
  "Two exits, watched streets","Boss: camera district test",
  "New: garage hide spots","Dusk falls","Elite cornering",
  "Heat rises sooner","Boss: garage district test"];
function campaignLevers(li){
  /* li 0-based from L6. Returns one level's lever values. */
  if(li<15){
    var T=CAMPAIGN_LEVERS,out={headline:CAMPAIGN_HEADLINES[li]};
    Object.keys(T).forEach(function(k){out[k]=T[k][li];});
    return out;
  }
  var levelNo=li+6,district=Math.floor((levelNo-1)/5),
      pos=(levelNo-1)%5,boss=levelNo%10===0,theme=district%4;
  var t=(levelNo-20)/80; /* 0 at L20 -> 1 at L100 */
  var saw=[0,.35,.6,.85,1][pos];
  var pressure=Math.max(0,Math.min(1,t*.78+saw*.34-(pos===0?.16:0)));
  function lerp(a,b){return a+(b-a)*pressure;}
  var count=[4,4,4,5,5][pos]+(boss&&levelNo>=90?1:0);
  var themes=[
    {name:"one-way district",cameras:2,garages:1,night:0,roadblocks:1},
    {name:"camera district",cameras:5,garages:1,night:.1,roadblocks:1},
    {name:"garage district",cameras:3,garages:3,night:.18,roadblocks:2},
    {name:"night district",cameras:4,garages:2,night:.36,roadblocks:2}];
  var th=themes[theme];
  var headline=boss?("Boss: "+th.name+" test"):
    pos===0?("New district: "+th.name+", breathe"):
    pos===4?("District test: "+th.name):
    ["Police corner faster","Longer sight cones","Faster radio"][pos-1];
  return {
    count:Math.min(6,count),
    reaction:Math.max(.13,lerp(.30,.14)),
    detect:Math.min(1.3,lerp(.94,1.28)),
    cone:Math.round(Math.min(165,lerp(137,162))),
    coneHalf:Math.min(.8,lerp(.72,.8)),
    hearing:Math.round(lerp(22,30)),
    chaseBonus:lerp(.08,.42),
    corner:lerp(20,24),
    radioDelay:Math.max(.8,lerp(1.65,.85)),
    radioUpdate:Math.max(1.6,lerp(2.6,1.6)),
    search:Math.round(lerp(10,15)),
    mistake:Math.max(.025,lerp(.1,.03)),
    heat1At:Math.round(Math.max(50,lerp(76,52))),
    cameras:th.cameras,garages:th.garages,night:th.night,
    roadblocks:pos===0?Math.min(1,th.roadblocks):th.roadblocks,
    headline:headline,boss:boss,district:district+1
  };
}
function generateCampaignLevels(map){
  var seed=0;for(var ci=0;ci<map.id.length;ci++)seed=(seed*31+map.id.charCodeAt(ci))>>>0;
  var rng=mulberry32(seed||1);
  var pos={},adj={};
  map.nodes.forEach(function(n){pos[n.id]=n;adj[n.id]=[];});
  map.edges.forEach(function(e){
    var a=pos[e.from],b=pos[e.to];
    var len=Math.hypot(a.x-b.x,a.y-b.y);
    adj[e.from].push({to:e.to,len:len});adj[e.to].push({to:e.from,len:len});
  });
  function distFrom(src){
    var d={},q=[[0,src]];d[src]=0;
    while(q.length){
      q.sort(function(x,y){return x[0]-y[0];});
      var cur=q.shift(),c=cur[0],u=cur[1];
      if(c>d[u])continue;
      adj[u].forEach(function(o){
        if(d[o.to]===undefined||c+o.len<d[o.to]){d[o.to]=c+o.len;q.push([c+o.len,o.to]);}
      });
    }
    return d;
  }
  var ids=map.nodes.filter(function(n){return adj[n.id].length>=2;})
    .map(function(n){return n.id;});
  var DIST={};ids.forEach(function(id){DIST[id]=distFrom(id);});
  var usedStart={},levels=[];
  for(var li=0;li<95;li++){
    var levelNo=li+6,best=null,bestScore=-1e18;
    for(var tries=0;tries<260;tries++){
      var start=ids[Math.floor(rng()*ids.length)];
      var d=DIST[start];
      var exits=ids.filter(function(id){return d[id]>=620&&d[id]<=1080;});
      if(!exits.length)continue;
      var exit=exits[Math.floor(rng()*exits.length)];
      /* route diversity: distance when the direct corridor's first
         step is removed; levels with a real second route play fairer */
      var firstStep=null,altBest=1e18;
      adj[start].forEach(function(o){
        var via=o.len+(DIST[o.to]?DIST[o.to][exit]||1e9:1e9);
        if(Math.abs(via-d[exit])<1)firstStep=o.to;
        else if(via<altBest)altBest=via;
      });
      var altRatio=altBest<1e17?Math.min(1.8,altBest/d[exit]):1;
      var score=-Math.abs(d[exit]-850)-(usedStart[start]?260:0)+rng()*120
        +(altRatio-1)*420;
      if(score>bestScore){bestScore=score;best={start:start,exit:exit,dist:d[exit]};}
    }
    if(!best)break;
    usedStart[best.start]=1;
    var d2=DIST[best.start];
    var exitIds=[best.exit];
    if(levelNo%5===0){ /* district test / boss: second exit */
      var alt=ids.filter(function(id){
        return id!==best.exit&&d2[id]>=600&&d2[id]<=1100&&
          Math.hypot(pos[id].x-pos[best.exit].x,pos[id].y-pos[best.exit].y)>260;
      }).sort(function(a,b){return Math.abs(d2[a]-850)-Math.abs(d2[b]-850);})[0];
      if(alt)exitIds.push(alt);
    }
    /* roadblocks: edges 2-4 junctions from an exit, never closing the
       only route (graph stays connected without them: checked in
       validateCampaign) */
    var lv=campaignLevers(li);
    var rbs=[],rbCount=lv.roadblocks;
    var rbCands=map.edges.filter(function(e){
      var dd=Math.min(d2[e.from],d2[e.to]);
      return dd>180&&dd<best.dist-160;
    });
    for(var ri=0;ri<rbCount&&rbCands.length;ri++){
      var rb=rbCands.splice(Math.floor(rng()*rbCands.length),1)[0];
      rbs.push({from:rb.from,to:rb.to});
    }
    levels.push({
      id:"l"+levelNo,name:"Level "+levelNo,
      policeCount:lv.count,
      radioDelaySec:lv.radioDelay,radioUpdateSec:lv.radioUpdate,
      interceptor:levelNo>=8,interceptorCount:levelNo>=14?2:1,
      boss:!!lv.boss,district:lv.district||Math.floor((levelNo-1)/5)+1,
      coneRange:lv.cone,detectMult:lv.detect,
      reactionSec:lv.reaction,chaseBonus:lv.chaseBonus,
      turnSpeed:lv.corner,searchSec:lv.search,
      spawnMinDist:levelNo>=16?195:215,spawnMinRoadDist:levelNo>=16?340:375,
      startNodeId:best.start,exitNodeIds:exitIds,roadblocks:rbs,
      parSec:Math.round(best.dist/20+16),
      oneways:true,cameras:lv.cameras,garages:lv.garages,
      night:lv.night,heat1At:lv.heat1At,heat2At:lv.heat1At+28,
      hearingRange:lv.hearing,coneHalfAngle:lv.coneHalf,
      mistakeRate:lv.mistake,headline:lv.headline,
      desc:lv.headline+". "+lv.count+" police. "+
        (pos[best.start].label||best.start)+" to "+
        (pos[best.exit].label||best.exit)+".",
      levers:{
        skill:{reaction:lv.reaction,corner:lv.corner,
          mistake:lv.mistake,chaseEdge:lv.chaseBonus},
        sensing:{cone:lv.cone,coneHalf:lv.coneHalf,
          detect:lv.detect,hearing:lv.hearing,search:lv.search},
        coordination:{radioDelay:lv.radioDelay,
          radioUpdate:lv.radioUpdate,roadblocks:rbCount},
        count:lv.count,
        map:{startExitM:Math.round(best.dist),exits:exitIds.length,
          oneways:true},
        pressure:{heat1At:lv.heat1At},
        environment:{cameras:lv.cameras,garages:lv.garages,
          night:lv.night}
      }
    });
  }
  return levels;
}
function validateCampaign(map,levels){
  var errors=[];
  if(levels.length<100)errors.push("campaign has "+levels.length+" levels, want 100");
  levels.forEach(function(lv,i){
    if(i>=5&&!lv.levers)errors.push("level "+(i+1)+" missing lever table");
    if(i>=5&&!lv.headline)errors.push("level "+(i+1)+" missing headline");
  });
  return {ok:errors.length===0,errors:errors};
}

/* ---- load a map data object into engine structures ---- */
/* Effective road class: map data wins when it has real variety
   (Toronto/Chennai). When a map is ~all-major (Seattle OSM extract:
   107/108 major), derive from the street name — Avenues/Ways are the
   fast exposed arterials, cross Streets are the narrow concealing
   ones — so the route trade-off exists on every map. */
function effectiveRoadClasses(map){
  var minor=map.edges.filter(function(e){return e.roadClass!=="major";}).length;
  var derive=minor<map.edges.length*0.25;
  return map.edges.map(function(e){
    if(!derive){
      /* OSM class normalisation (Dubai ASSETS P0): primary/
         secondary are arterials, the rest minor service */
      var rc=e.roadClass||"minor";
      if(rc==="primary"||rc==="secondary")return "major";
      if(rc==="tertiary"||rc==="residential"||
         rc==="unclassified"||rc==="living_street")
        return "minor";
      return rc;
    }
    return /Avenue|Boulevard|Way|Highway|Expressway|Parkway/i.test(e.street||"")?
      "major":"minor";
  });
}
var loadStats={city:null,totalMs:0,cached:false,parts:{}};
function loadMap(map){
  var loadT0=Date.now(),loadParts={};
  if(map&&map._loadedCache){
    var lc=map._loadedCache;
    currentMap=map;NODES=lc.NODES;EDGES=lc.EDGES;ADJ=lc.ADJ;
    RADJ=lc.RADJ;LEVELS=lc.LEVELS;OFFGRID=lc.OFFGRID;
    BUILDINGS=lc.BUILDINGS;ONEWAY=lc.ONEWAY;
    EXIT_DIST_CACHE=lc.EXIT_DIST_CACHE;DIST_TO_CACHE=lc.DIST_TO_CACHE;
    if(typeof freeDetailCache==="function")freeDetailCache();
    else detailCache=null;
    applyTheme(map.themeId||THEME_REGISTRY[0].id);
    loadSave();updateMapText();scheduleDetailBuild();
    if(typeof renderCityButtons==="function"&&
       document.getElementById("mapRow"))renderCityButtons();
    loadStats={city:map.id,totalMs:Math.round(Date.now()-loadT0),
      cached:true,parts:{}};
    return map;
  }
  var v=validateMap(map);
  if(!v.ok)throw new Error("Invalid map "+(map&&map.id)+": "+v.errors.join("; "));
  currentMap=map;
  var index={};
  NODES=map.nodes.map(function(n,i){
    index[n.id]=i;return {id:n.id,x:n.x,y:n.y,label:n.label||n.id};
  });
  var effClasses=effectiveRoadClasses(map);
  EDGES=map.edges.map(function(e,i){
    var a=NODES[index[e.from]],b=NODES[index[e.to]];
    return {i:i,a:index[e.from],b:index[e.to],name:e.street||"",
      roadClass:effClasses[i],oneway:!!e.oneway,
      len:Math.hypot(b.x-a.x,b.y-a.y),mx:(a.x+b.x)/2,my:(a.y+b.y)/2,
      minX:Math.min(a.x,b.x),maxX:Math.max(a.x,b.x),
      minY:Math.min(a.y,b.y),maxY:Math.max(a.y,b.y)};
  });
  ADJ=NODES.map(function(){return [];});
  RADJ=NODES.map(function(){return [];});
  EDGES.forEach(function(e){
    ADJ[e.a].push({to:e.b,edge:e.i,bearing:bearing(e.a,e.b)});
    RADJ[e.b].push({to:e.a,edge:e.i,bearing:bearing(e.b,e.a)});
    if(!e.oneway){
      ADJ[e.b].push({to:e.a,edge:e.i,bearing:bearing(e.b,e.a)});
      RADJ[e.a].push({to:e.b,edge:e.i,bearing:bearing(e.a,e.b)});}
  });
  EXIT_DIST_CACHE={};DIST_TO_CACHE={};
  ONEWAY={};
  if(map.onewayStreets)EDGES.forEach(function(e){
    var dir=map.onewayStreets[e.name];
    if(!dir)return;
    var a=NODES[e.a],b=NODES[e.b];
    var dot=(b.x-a.x)*dir[0]+(b.y-a.y)*dir[1];
    if(Math.abs(dot)>1)ONEWAY[e.i]=dot>0?1:-1;
  });
  loadParts.graph=Math.round(Date.now()-loadT0);
  var allLevels=map.levels.slice();
  if(map.campaign!==false&&allLevels.length===5){
    if(!map._campaign)map._campaign=generateCampaignLevels(map);
    allLevels=allLevels.concat(map._campaign);
  }
  LEVELS=allLevels.map(function(lv,i){
    var ct=Object.assign({},(map.tuningByLevel||[])[i]||{},
      (typeof CITY_TUNING!=="undefined"&&CITY_TUNING[map.id]&&
       CITY_TUNING[map.id][i])||{}); /* city balance as data + parity overrides */
    var start=index[lv.startNodeId];
    var exits=lv.exitNodeIds.map(function(id){return index[id];});
    /* initial heading: first step of the shortest route to an exit */
    var startTo=lv.startHeadingNodeId!==undefined?index[lv.startHeadingNodeId]:
      (ADJ[start].length?ADJ[start][0].to:start),shortest=1e18;
    exits.forEach(function(ex){
      var p=shortestPath(start,ex,null);
      if(p&&p.length>1){
        var d=0;for(var k=1;k<p.length;k++)d+=EDGES[edgeBetween(p[k-1],p[k])].len;
        if(d<shortest){shortest=d;if(lv.startHeadingNodeId===undefined)startTo=p[1];}
      }
    });
    /* No-turn route: what a driver who never swipes does. If it reaches an
       exit, spawn selection must cover it (see pickSpawns). */
    var straightRoute=[start,startTo],sPrev=start,sNode=startTo,
        sHead=bearing(start,startTo);
    while(exits.indexOf(sNode)<0&&straightRoute.length<20){
      var sNext=straightest(sNode,sHead,sPrev);
      if(sNext===sNode)break;
      sHead=bearing(sNode,sNext);sPrev=sNode;sNode=sNext;
      straightRoute.push(sNode);
      if(straightRoute.indexOf(sNode)<straightRoute.length-1)break;
    }
    /* Exit corridor: shortest route to the nearest exit. Encounter
       placement lives here, not on the no-turn route, which can
       wander away from where anyone actually drives. */
    var corridorRoute=null,corridorDist=1e18;
    exits.forEach(function(ex){
      /* corridor starts with the forced initial heading step, so
         encounter placement covers the road the car actually takes */
      var cp=shortestPath(startTo,ex,null);
      if(cp&&cp.length>1){
        cp=[start].concat(cp);
        var cd=0;for(var ck=1;ck<cp.length;ck++)
          cd+=EDGES[edgeBetween(cp[ck-1],cp[ck])].len;
        if(cd<corridorDist){corridorDist=cd;corridorRoute=cp;}
      }
    });
    return {
      corridorRoute:corridorRoute||straightRoute,
      corridorDist:Math.round(corridorDist===1e18?shortest:corridorDist),
      /* Per-city/level pressure normalization (R6 P0): a cumulative
         meter over a long route measures duration as much as danger,
         so fill scales down on long corridors and up on short ones.
         City tuning may override the derived value per level. */
      pressureNorm:ct.pressureNorm||Math.max(0.72,Math.min(1.28,
        Math.sqrt(700/Math.max(240,corridorDist===1e18?shortest:corridorDist)))),
      encounterDist:ct.encounterDist||null,
      parMult:ct.parMult||1,
      avenueSpeedMult:ct.avenueSpeedMult||lv.avenueSpeedMult||null,
      beatRoute:ct.beatRoute||null,
      narrowDetectMult:ct.narrowDetectMult||null,
      pursuerCap:ct.pursuerCap||null,
      narrowSpeedMult:ct.narrowSpeedMult||lv.narrowSpeedMult||null,
      id:lv.id,name:lv.name||("Level "+(i+1)),index:i,
      police:lv.policeCount,radio:i>0&&(lv.radioDelaySec===undefined||lv.radioDelaySec>0),
      radioDelay:lv.radioDelaySec!==undefined?lv.radioDelaySec:
        [0,2.2,1.5,1.1,0.9][Math.min(i,4)],
      radioUpdate:lv.radioUpdateSec||[2,3.6,3.0,2.4,2.1][Math.min(i,4)],
      interceptor:!!lv.interceptor,
      interceptorCount:lv.interceptorCount||(lv.interceptor?1:0),
      searchFanout:lv.searchFanout||[0.9,1,1.1,1.25,1.4][Math.min(i,4)],
      exitGuard:lv.exitGuard!==undefined?lv.exitGuard!==false:
        (ct.exitGuard!==undefined?!!ct.exitGuard:true),
      /* Police capability scales with level (visible skill, not just
         count): rookies react/detect/chase gently, elite units are
         fast on every axis. Level data may override any of these;
         defaults by level index apply to every map. */
      coneRange:ct.coneRange||lv.coneRange||[118,122,130,140,148][Math.min(i,4)],
      /* Sawtooth: L3 spikes, L4 breathes (roadblocks + 2 exits are
         the new lesson, cops ease off), L5 spikes hardest. */
      detectMult:ct.detectMult||lv.detectMult||[0.72,0.72,0.95,1.15,1.28][Math.min(i,4)],
      reactionSec:lv.reactionSec!==undefined?lv.reactionSec:
        [0.55,0.42,0.3,0.2,0.08][Math.min(i,4)],
      interceptSteps:lv.interceptSteps||[1,1,2,2,3][Math.min(i,4)],
      roleIntervalSec:[0.35,0.3,0.24,0.18,0.12][Math.min(i,4)],
      /* Escape-valve overrides (defaults = TUNING/global behaviour):
         chaseGraceSec shortens post-LOS chase, exitUnlockSec shortens
         the locked-exit breath, bustDrainMult speeds unseen meter
         drain, singleCopFillCap caps fill while one cop holds LOS. */
      chaseGraceSec:ct.chaseGraceSec||lv.chaseGraceSec||[1.4,1.6,1.8,2.0,2.2][Math.min(i,4)],
      turnSpeed:ct.turnSpeed||lv.turnSpeed||[17,18,19,20,21][Math.min(i,4)], /* player corners at 24: corners shed the tail */
      sharpTurnSpeed:[10,11,12,13,14][Math.min(i,4)],
      exitUnlockSec:ct.exitUnlockSec!==undefined?ct.exitUnlockSec:
        (lv.exitUnlockSec!==undefined&&lv.exitUnlockSec!==null?lv.exitUnlockSec:
        [2.0,2.2,2.4,2.6,2.8][Math.min(i,4)]), /* EXIT hysteresis after sight breaks */
      /* Multiplier clamp: city/level data tilts the meter within
         TUNING bounds, whatever the raw data says (see 02-tuning). */
      bustDrainMult:Math.max(TUNING.bustDrainMultMin,Math.min(
        TUNING.bustDrainMultMax,ct.bustDrainMult||lv.bustDrainMult||1)),
      bustRateMult:Math.max(TUNING.bustRateMultMin,Math.min(
        TUNING.bustRateMultMax,ct.bustRateMult||lv.bustRateMult||1)),
      multiCopFillMult:ct.multiCopFillMult||lv.multiCopFillMult||TUNING.bustMultiCopMult,
      singleCopFillCap:Math.max(TUNING.singleCopFillCapMin,Math.min(
        TUNING.singleCopFillCapMax,ct.singleCopFillCap||
        lv.singleCopFillCap||
        [0.11,0.12,0.14,0.13,0.105][Math.min(i,4)])), /* threat band: one close tail climbs visibly */
      eyeDecayMult:ct.eyeDecayMult||lv.eyeDecayMult||1,
      chaseBonus:lv.chaseBonus!==undefined?lv.chaseBonus:
        (ct.chaseBonus!==undefined?ct.chaseBonus:[-0.3,-0.15,0.05,0.16,0.35][Math.min(i,4)]),
      losBreakBonus:ct.losBreakBonus||lv.losBreakBonus||[0.11,0.105,0.1,0.09,0.08][Math.min(i,4)], /* sheds a chunk, never wipes pressure */
      avenueRoadblock:lv.avenueRoadblock!==undefined?!!lv.avenueRoadblock:
        (ct.avenueRoadblock!==undefined?!!ct.avenueRoadblock:null),
      spawnMinDist:lv.spawnMinDist||ct.spawnMinDist||[215,210,190,150,165][Math.min(i,4)],
      spawnMinRoadDist:lv.spawnMinRoadDist||ct.spawnMinRoadDist||[360,350,320,240,260][Math.min(i,4)],
      exits:exits,start:start,startTo:startTo,
      straightRoute:straightRoute,
      straightReachesExit:exits.indexOf(sNode)>=0,
      coverageSpawn:i>=1&&exits.indexOf(sNode)>=0,
      roadblocks:(lv.roadblocks||[]).map(function(rb){
        return [index[rb.from],index[rb.to]];}),
      speed:lv.policeSpeed||[33.2,33.6,34.0,34.5,35.0][Math.min(i,4)],
      search:lv.searchSec||ct.searchSec||[7,8,9,11,12][Math.min(i,4)],
      par:Math.round((lv.parSec||(shortest/20+15))*0.86*(ct.parMult||1)),
      oneways:!!lv.oneways,cameras:lv.cameras||0,garages:lv.garages||0,
      night:lv.night||0,heat1At:lv.heat1At||ct.heat1At||null,heat2At:lv.heat2At||ct.heat2At||null,
      hearingRange:lv.hearingRange||TUNING.hearingRange,
      coneHalfAngle:lv.coneHalfAngle||TUNING.coneHalfAngle,
      mistakeRate:lv.mistakeRate||0,headline:lv.headline||null,
      boss:!!lv.boss,district:lv.district||null,
      levers:lv.levers||null,
      desc:lv.desc||(lv.policeCount+" police. Reach the exit unseen.")
    };
  });
  loadParts.levels=Math.round(Date.now()-loadT0);
  OFFGRID=buildOffGrid();
  loadParts.offgrid=Math.round(Date.now()-loadT0);
  BUILDINGS=buildBuildings();
  loadParts.buildings=Math.round(Date.now()-loadT0);
  /* Free the old city's baked detail canvases before dropping the
     cache: zeroing width/height releases the backing store now
     instead of waiting on GC (city switches held ~175MB). Generic
     over the render-owned cache shape; non-canvas values skipped. */
  if(typeof freeDetailCache==="function")freeDetailCache();
  else detailCache=null;
  applyTheme(map.themeId||THEME_REGISTRY[0].id); /* city + cars together */
  loadSave();
  updateMapText();
  scheduleDetailBuild();
  if(typeof renderCityButtons==="function"&&
     document.getElementById("mapRow"))renderCityButtons();
  map._loadedCache={NODES:NODES,EDGES:EDGES,ADJ:ADJ,RADJ:RADJ,
    LEVELS:LEVELS,OFFGRID:OFFGRID,BUILDINGS:BUILDINGS,ONEWAY:ONEWAY,
    EXIT_DIST_CACHE:EXIT_DIST_CACHE,DIST_TO_CACHE:DIST_TO_CACHE};
  loadStats={city:map.id,totalMs:Math.round(Date.now()-loadT0),
    cached:false,parts:loadParts};
  return map;
}
function loadMapById(id){
  for(var i=0;i<MAP_REGISTRY.length;i++)
    if(MAP_REGISTRY[i].id===id)return loadMap(MAP_REGISTRY[i]);
  throw new Error("Unknown map id: "+id+" (registry: "+
    MAP_REGISTRY.map(function(m){return m.id;}).join(", ")+")");
}
function updateMapText(){
  if(currentMap&&typeof cam!=="undefined"&&!G){
    cam.x=(currentMap.bounds.minX+currentMap.bounds.maxX)/2;
    cam.y=(currentMap.bounds.minY+currentMap.bounds.maxY)/2;
  }
  if(!currentMap||typeof document==="undefined")return;
  var fine=document.getElementById("mapFine");
  if(fine)fine.textContent=currentMap.attribution||
    "Map data \u00a9 OpenStreetMap contributors";
  var at=document.getElementById("attrib");
  if(at)at.textContent="Map data \u00a9 OpenStreetMap contributors"; /* full licence line lives in the menu fine print */
  document.title="Slipline \u2014 "+currentMap.name+" Police Chase";
}

