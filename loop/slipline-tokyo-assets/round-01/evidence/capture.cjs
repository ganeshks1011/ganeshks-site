// Tokyo round-01 + London P1 round-02 evidence: 390x844 headless.
let chromium;
try { ({ chromium } = require('playwright')); }
catch { ({ chromium } = require(
  '/home/hatch/workspace/.screenshot-tool/node_modules/playwright')); }
const http = require('http'), fs = require('fs'), path = require('path');
const repoRoot = path.join(__dirname, '..', '..', '..', '..');
const out = __dirname;
const lonOut = path.join(repoRoot,'loop','slipline-london-assets','round-02','evidence');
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
  const report={shots:[],errors:[],intro:{}};
  const ctx=await browser.newContext({viewport:{width:390,height:844},
    isMobile:true,hasTouch:true,deviceScaleFactor:1,
    timezoneId:'Asia/Tokyo',locale:'ja-JP'});
  const page=await ctx.newPage();
  page.on('pageerror',e=>report.errors.push(e.message));
  async function shot(name,dir){
    await page.screenshot({path:path.join(dir||out,name)});
    report.shots.push(name);console.log('shot',name);
  }
  async function view(x,y,zoom,name,dir){
    await page.evaluate(v=>window.__SLIPLINE__.setView(v),
      {x,y,phi:0,zoom});
    await sleep(380);await shot(name,dir);
  }
  await page.goto(`${base}/games/slipline/?map=tokyo-ginza`);
  await page.waitForFunction(()=>window.__SLIPLINE__,null,
    {timeout:30000,polling:300});
  await page.waitForFunction(()=>window.__SLIPLINE__.tokyo&&
    window.__SLIPLINE__.tokyo.bake.done,null,
    {timeout:30000,polling:300}).catch(()=>{});
  await page.waitForFunction(()=>
    window.__SLIPLINE__.buildings.validate().baked,null,
    {timeout:60000,polling:500}).catch(()=>{});
  await sleep(700);
  await shot('01-menu-390.png');
  report.tokyo=await page.evaluate(()=>window.__SLIPLINE__.tokyo);
  report.furniture=await page.evaluate(()=>
    window.__SLIPLINE__.streetFurniture.validate());
  report.buildings=await page.evaluate(()=>
    window.__SLIPLINE__.buildings.validate());
  await page.click('#startBtn');
  for(const [key,ms,name] of [['hold',125,'02-intro-hold-390.png'],
    ['mid',2500,'03-intro-mid-390.png'],
    ['landing',4600,'04-intro-landing-390.png']]){
    await page.evaluate(m=>{if(introZoom)
      introZoom.t0=performance.now()-m;},ms);
    await sleep(220);
    report.intro[key]=await page.evaluate(()=>({
      p:introZoom?Math.min(1,(performance.now()-introZoom.t0)/5000):null,
      scale:viewScale(),cam:{x:cam.x,y:cam.y}}));
    await shot(name);
  }
  await sleep(900);
  await page.evaluate(()=>{
    document.getElementById('swipeIntro').classList.remove('on');
    document.getElementById('introCard').classList.remove('on');
  });
  await view(40,-80,0.055,'05-bay-skytree-tower-390.png');
  await view(700,850,0.16,'06-skytree-sumida-390.png');
  await view(-760,260,0.3,'07-shibuya-scramble-390.png');
  await view(-700,-1180,0.3,'08-tokyo-tower-390.png');
  await view(86,-52,0.5,'09-ginza-clock-signs-390.png');
  const bs=await page.evaluate(()=>{
    const b=window.__SLIPLINE__.tokyo.transit
      .find(c=>c.kind==='trainGreen');
    if(b)window.__SLIPLINE__.setView({x:b.x,y:b.y,phi:0,zoom:0.5});
    return b;
  });
  report.trainAt=bs;await sleep(200);await shot('10-train-390.png');
  await page.goto(`${base}/games/slipline/`+
    '?map=tokyo-ginza&level=1&nointro=1&autostart=1');
  await page.waitForFunction(()=>window.__SLIPLINE__,null,
    {timeout:30000,polling:300});
  await sleep(600);
  await page.evaluate(()=>{
    window.__SLIPLINE__.forceScenario('seen');
    document.getElementById('swipeIntro').classList.remove('on');
    document.getElementById('introCard').classList.remove('on');
  });
  await sleep(500);await shot('11-taxi-police-390.png');
  report.perf=await page.evaluate(()=>window.__SLIPLINE__.perf);
  // London P1: portrait intro, no deadband/crop
  await page.goto(`${base}/games/slipline/?map=london-mayfair`);
  await page.waitForFunction(()=>window.__SLIPLINE__,null,
    {timeout:30000,polling:300});
  await page.waitForFunction(()=>window.__SLIPLINE__.london&&
    window.__SLIPLINE__.london.bake.done,null,
    {timeout:30000,polling:300}).catch(()=>{});
  await sleep(700);
  report.london=await page.evaluate(()=>window.__SLIPLINE__.london);
  report.londonFurniture=await page.evaluate(()=>
    window.__SLIPLINE__.streetFurniture.validate());
  await page.click('#startBtn');
  await page.evaluate(()=>{if(introZoom)
    introZoom.t0=performance.now()-125;});
  await sleep(250);
  await shot('01-intro-hold-390.png',lonOut);
  await sleep(5200);
  await page.evaluate(()=>{
    document.getElementById('swipeIntro').classList.remove('on');
    document.getElementById('introCard').classList.remove('on');
  });
  await view(0,-120,0.055,'02-whole-london-390.png',lonOut);
  fs.writeFileSync(path.join(out,'report.json'),
    JSON.stringify(report,null,2));
  fs.writeFileSync(path.join(lonOut,'report.json'),
    JSON.stringify({errors:report.errors,london:report.london,
      furniture:report.londonFurniture},null,2));
  console.log(JSON.stringify({errors:report.errors,
    intro:report.intro,tokyo:report.tokyo,
    furniture:report.furniture,buildingsOk:report.buildings.ok,
    counts:report.buildings.counts,london:report.london,
    londonFurniture:report.londonFurniture},null,2));
  await browser.close();server.close();
})().catch(e=>{console.error(e);process.exit(1);});
