// Sydney round-02 + Tokyo round-03 P0 recheck + Pondicherry city 13/13 round-01.
// 390x844 headless, exact intro p states, idle perf.
let chromium;
try { ({ chromium } = require('playwright')); }
catch { ({ chromium } = require(
  '/home/hatch/workspace/.screenshot-tool/node_modules/playwright')); }
const http = require('http'), fs = require('fs'), path = require('path');
const repoRoot = path.join(__dirname, '..', '..', '..', '..');
const sydOut = path.join(repoRoot, 'loop',
  'slipline-sydney-assets', 'round-02', 'evidence');
const tokOut = path.join(repoRoot, 'loop',
  'slipline-tokyo-assets', 'round-03', 'evidence');
const ponOut = path.join(repoRoot, 'loop',
  'slipline-pondicherry-assets', 'round-01', 'evidence');
const types = { '.html':'text/html','.js':'text/javascript',
  '.css':'text/css','.json':'application/json','.webp':'image/webp',
  '.png':'image/png','.mp3':'audio/mpeg','.wav':'audio/wav' };
const server = http.createServer((req,res)=>{
  let p=decodeURIComponent(req.url.split('?')[0]);
  if(p.endsWith('/'))p+='index.html';
  fs.readFile(path.join(repoRoot,p),(e,d)=>{
    if(e){res.writeHead(404);res.end();}
    else{res.writeHead(200,{'Content-Type':
      types[path.extname(p)]||'application/octet-stream'});res.end(d);}
  });
});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const base=`http://127.0.0.1:${server.address().port}`;
  const browser=await chromium.launch({args:['--no-sandbox',
    '--disable-dev-shm-usage']});
  const report={shots:[],errors:[],tokyo:{intro:{}},sydney:{intro:{}},pondicherry:{intro:{}}};
  const ctx=await browser.newContext({viewport:{width:390,height:844},
    isMobile:true,hasTouch:true,deviceScaleFactor:1});
  const page=await ctx.newPage();
  page.on('pageerror',e=>report.errors.push(e.message));
  async function shot(name,dir){
    await page.screenshot({path:path.join(dir,name)});
    report.shots.push(name);console.log('shot',name);
  }
  async function view(x,y,zoom,name,dir){
    await page.evaluate(v=>window.__SLIPLINE__.setView(v),
      {x,y,phi:0,zoom});
    await sleep(380);await shot(name,dir);
  }
  async function city(mapId,infoKey,dir,frames,transitKind){
    await page.goto(`${base}/games/slipline/?map=${mapId}`);
    await page.waitForFunction(()=>window.__SLIPLINE__,null,
      {timeout:30000,polling:300});
    await page.waitForFunction(k=>window.__SLIPLINE__[k]&&
      window.__SLIPLINE__[k].bake.done,infoKey,
      {timeout:30000,polling:300}).catch(()=>{});
    await page.waitForFunction(()=>
      window.__SLIPLINE__.buildings.validate().baked,null,
      {timeout:60000,polling:500}).catch(()=>{});
    await sleep(700);
    await shot('01-menu-390.png',dir);
    const R=report[infoKey];
    R.info=await page.evaluate(k=>window.__SLIPLINE__[k],infoKey);
    R.furniture=await page.evaluate(()=>
      window.__SLIPLINE__.streetFurniture.validate());
    R.buildings=await page.evaluate(()=>
      window.__SLIPLINE__.buildings.validate());
    await page.click('#startBtn');
    for(const [key,ms,name] of [['hold',40,'02-intro-hold-390.png'],
      ['mid',2500,'03-intro-mid-390.png'],
      ['landing',4600,'04-intro-landing-390.png']]){
      await page.evaluate(m=>{if(introZoom)
        introZoom.t0=performance.now()-m;},ms);
      await sleep(80);
      R.intro[key]=await page.evaluate(()=>({
        p:introZoom?Math.min(1,
          (performance.now()-introZoom.t0)/5000):null,
        scale:viewScale(),cam:{x:cam.x,y:cam.y}}));
      await shot(name,dir);
    }
    await sleep(900);
    await page.evaluate(()=>{
      document.getElementById('swipeIntro').classList.remove('on');
      document.getElementById('introCard').classList.remove('on');
    });
    for(const [x,y,z,name] of frames)await view(x,y,z,name,dir);
    const bs=await page.evaluate(([k,kind])=>{
      const b=window.__SLIPLINE__[k].transit
        .find(c=>c.kind===kind);
      if(b)window.__SLIPLINE__.setView({x:b.x,y:b.y,phi:0,zoom:0.5});
      return b;
    },[infoKey,transitKind]);
    R.transitAt=bs;await sleep(200);
    await shot('10-transit-390.png',dir);
    await page.goto(`${base}/games/slipline/`+
      `?map=${mapId}&level=1&nointro=1&autostart=1`);
    await page.waitForFunction(()=>window.__SLIPLINE__,null,
      {timeout:30000,polling:300});
    await sleep(600);
    await page.evaluate(()=>{
      window.__SLIPLINE__.forceScenario('seen');
      document.getElementById('swipeIntro').classList.remove('on');
      document.getElementById('introCard').classList.remove('on');
    });
    await sleep(500);await shot('11-taxi-police-390.png',dir);
    /* clean perf: wait out detail+backdrop bake first, else the
       frame stats measure bake slices, not gameplay draw */
    await page.waitForFunction(()=>
      window.__SLIPLINE__.buildings.validate().baked,null,
      {timeout:90000,polling:500}).catch(()=>{});
    await sleep(2500); /* idle perf, no parallel load */
    R.perf=await page.evaluate(()=>window.__SLIPLINE__.perf);
    R.raf=await page.evaluate(()=>new Promise(res=>{
      let n=0;const t0=performance.now();
      function tick(){n++;if(performance.now()-t0<3000)
        requestAnimationFrame(tick);
        else res({frames:n,ms:performance.now()-t0,
          fps:Math.round(n/((performance.now()-t0)/1000))});}
      requestAnimationFrame(tick);}));
    R.perfAfter=await page.evaluate(()=>window.__SLIPLINE__.perf);
  }
  await city('tokyo-ginza','tokyo',tokOut,[
    [20,-60,0.05,'05-bay-skytree-tower-390.png'],
    [800,1380,0.18,'06-skytree-sumida-390.png'],
    [-600,240,0.22,'07-shibuya-scramble-390.png'],
    [-560,-1100,0.22,'08-tokyo-tower-390.png'],
    [110,-20,0.55,'09-ginza-clock-signs-390.png']],'trainGreen');
  await city('sydney-cbd','sydney',sydOut,[
    [-20,120,0.05,'05-whole-sydney-harbour-390.png'],
    [250,700,0.14,'06-opera-quay-390.png'],
    [-460,1160,0.14,'07-harbour-bridge-390.png'],
    [-160,-40,0.3,'08-george-martin-390.png'],
    [0,0,0.55,'09-street-signs-390.png']],'ferry');
  await city('pondicherry-white-town','pondicherry',ponOut,[
    [70,-40,0.07,'05-whole-white-town-390.png'],
    [300,60,0.2,'06-promenade-lighthouse-390.png'],
    [320,-130,0.24,'07-gandhi-war-memorial-390.png'],
    [235,-78,0.3,'08-bharathi-park-390.png'],
    [80,140,0.55,'09-street-signs-390.png']],'prtcBus');
  fs.writeFileSync(path.join(ponOut,'report.json'),
    JSON.stringify({errors:report.errors,
      pondicherry:report.pondicherry},null,2));
  fs.writeFileSync(path.join(tokOut,'report.json'),
    JSON.stringify({errors:report.errors,tokyo:report.tokyo},null,2));
  fs.writeFileSync(path.join(sydOut,'report.json'),
    JSON.stringify({errors:report.errors,sydney:report.sydney},null,2));
  console.log(JSON.stringify({errors:report.errors,
    tokyoIntro:report.tokyo.intro,sydneyIntro:report.sydney.intro,
    tokyoInfo:report.tokyo.info,sydneyInfo:report.sydney.info,
    tokyoBuildings:{ok:report.tokyo.buildings.ok,
      counts:report.tokyo.buildings.counts,
      filler:report.tokyo.buildings.fillerCounts},
    sydneyBuildings:{ok:report.sydney.buildings.ok,
      counts:report.sydney.buildings.counts,
      filler:report.sydney.buildings.fillerCounts},
    tokyoFurniture:report.tokyo.furniture,
    sydneyFurniture:report.sydney.furniture,
    tokyoPerf:report.tokyo.perf,sydneyPerf:report.sydney.perf,pondicherryInfo:report.pondicherry.info,pondicherryPerf:report.pondicherry.perf,pondicherryRaf:report.pondicherry.raf,pondicherryBuildings:{ok:report.pondicherry.buildings.ok,counts:report.pondicherry.buildings.counts},pondicherryFurniture:report.pondicherry.furniture,
    tokyoRaf:report.tokyo.raf,sydneyRaf:report.sydney.raf},null,2));
  await browser.close();server.close();
})().catch(e=>{console.error(e);process.exit(1);});
