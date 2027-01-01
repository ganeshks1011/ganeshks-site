let chromium; try{({chromium}=require("playwright"))}catch{({chromium}=require("/home/hatch/workspace/.screenshot-tool/node_modules/playwright"))}
const http=require("http"),fs=require("fs"),path=require("path");
const repo=path.join(__dirname,"..","..",".."),out=path.join(__dirname,"evidence");
const types={".html":"text/html",".js":"text/javascript",".css":"text/css",".png":"image/png",".webp":"image/webp"};
const server=http.createServer((req,res)=>{let p=decodeURIComponent(req.url.split("?")[0]);if(p.endsWith("/"))p+="index.html";fs.readFile(path.join(repo,p),(e,d)=>{if(e){res.writeHead(404);res.end()}else{res.writeHead(200,{"Content-Type":types[path.extname(p)]||"application/octet-stream"});res.end(d)}})});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{await new Promise(r=>server.listen(0,"127.0.0.1",r));const base=`http://127.0.0.1:${server.address().port}`;
const browser=await chromium.launch({args:["--no-sandbox","--disable-gpu","--disable-dev-shm-usage"],env:{...process.env,TMPDIR:path.join(__dirname,".tmp")}});
const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});
await ctx.addInitScript(()=>{window.__rafCb=null;window.requestAnimationFrame=cb=>{window.__rafCb=cb;return 1}});
const page=await ctx.newPage();const errs=[];page.on("pageerror",e=>errs.push(e.message));
await page.goto(`${base}/games/slipline/`);await page.waitForFunction(()=>window.__SLIPLINE__,null,{timeout:60000});await sleep(3500);
await page.evaluate(()=>{startLevel(1);if(introZoom){introZoom.t0=performance.now()-6000;stepIntroZoom(performance.now())}});
await sleep(300);
// camera parked at gameplay zoom over each landmark (car off-frame):
// evidence of landmark height treatment, not a staged drive frame.
for(const [name,x,y,phi] of [["wheel",-388,-55,0],["needle",-455,985,0]]){
  await page.evaluate(([x,y,phi])=>{cam.x=x;cam.y=y;camPhi=phi;camZoom=1;camOffX=0;camOffY=0;G.phase="paused";draw();draw();},[x,y,phi]);
  await page.screenshot({timeout:120000,path:path.join(out,`landmark-${name}-390.png`)});
  console.log(name,"done");
}
console.log("errs",JSON.stringify(errs));
await browser.close();server.close();})().catch(e=>{console.error(e);process.exit(1)});
