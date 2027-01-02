// Paris round-02 + NYC round-03 P0 recheck, Dubai city 12/13
// round-01 evidence. 390x844 headless, exact intro p states.
let chromium;
try { ({ chromium } = require('playwright')); }
catch { ({ chromium } = require(
  '/home/hatch/workspace/.screenshot-tool/node_modules/playwright')); }
const http = require('http'), fs = require('fs'), path = require('path');
const repoRoot = path.join(__dirname, '..', '..', '..', '..');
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
  const report={shots:[],errors:[]};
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
    const R={intro:{}};
    report[infoKey]=R;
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
    await sleep(2000);
    R.perf=await page.evaluate(()=>window.__SLIPLINE__.perf);
    fs.writeFileSync(path.join(dir,'report.json'),
      JSON.stringify({errors:report.errors,[infoKey]:R},null,2));
  }
  const L=(...a)=>path.join(repoRoot,'loop',...a,'evidence');
  await city('paris-marais','paris',
    L('slipline-paris-assets','round-02'),[
    [0,-100,0.05,'05-whole-paris-seine-390.png'],
    [-620,-1020,0.16,'06-eiffel-seine-390.png'],
    [-820,560,0.22,'07-arc-star-390.png'],
    [40,-90,0.15,'08-pompidou-vosges-390.png'],
    [0,0,0.55,'09-marais-signs-metro-390.png']],'cityBus');
  await city('nyc-midtown','newyork',
    L('slipline-newyork-assets','round-03'),[
    [60,-40,0.05,'05-whole-manhattan-390.png'],
    [230,-430,0.16,'06-empire-chrysler-390.png'],
    [-105,35,0.3,'07-times-bowtie-390.png'],
    [75,-155,0.3,'08-bryant-subway-390.png'],
    [0,0,0.55,'09-street-signs-390.png']],'cityBus');
  await city('dubai-business-bay','dubai',
    L('slipline-dubai-assets','round-01'),[
    [-20,-80,0.05,'05-whole-dubai-canal-390.png'],
    [350,150,0.18,'06-burj-lake-390.png'],
    [-110,-610,0.2,'07-canal-bridge-390.png'],
    [-430,-300,0.2,'08-business-bay-390.png'],
    [0,0,0.55,'09-street-signs-390.png']],'cityBus');
  console.log(JSON.stringify({errors:report.errors,
    paris:{intro:report.paris.intro,info:report.paris.info,
      buildings:report.paris.buildings.counts,
      filler:report.paris.buildings.fillerCounts,
      perf:report.paris.perf},
    nyc:{intro:report.newyork.intro,info:report.newyork.info,
      buildings:report.newyork.buildings.counts,
      filler:report.newyork.buildings.fillerCounts,
      perf:report.newyork.perf},
    dubai:{intro:report.dubai.intro,info:report.dubai.info,
      buildings:report.dubai.buildings.counts,
      filler:report.dubai.buildings.fillerCounts,
      furniture:report.dubai.furniture,
      perf:report.dubai.perf}},null,2));
  await browser.close();server.close();
})().catch(e=>{console.error(e);process.exit(1);});
