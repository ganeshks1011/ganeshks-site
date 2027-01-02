/* Deterministic evidence round 3: flyby hook state machine with
   scripted ambient sequences (the gate test asserts these; this
   prints the traces). Player heading 0, 100ms frames, nominal
   speed/heading fields set but must be ignored. Run:
   node loop/slipline-car-synth/round-03/evidence/harness.mjs */
import fs from 'node:fs';
import {loadGame} from '../../../../games/slipline/tests/harness.mjs';
const {sandbox}=loadGame();
const step=(st,cars,px,py,now,audible=true)=>
  sandbox.flybyStep(st,cars,px,py,0,now,audible,{});
const car=(x,y)=>({x,y,alpha:1,heading:Math.PI,speed:8});
const src=fs.readFileSync(new URL(
  '../../../../games/slipline/src/04a-car-synth.js',
  import.meta.url),'utf8');
console.log('== wiring ==');
console.log('wrapper calls flybyStep:',src.includes('flybyStep(flyState,'));
console.log('nominal ambient speed read in 04a:',
  /best\.speed|ambientCars\[i\]\.speed|c\.speed/.test(src));
console.log('inactive exit releases with cooldown:',
  src.includes('flybyRelease(flyState,performance.now())'));

console.log('\n== 1 approach-pass-recede (car vx -18, lateral 6m) ==');
{
  const st=sandbox.flybyStateNew();const a=car(60,6);
  for(let f=0;f<=95;f+=5){
    for(let g=f===0?0:1;g<=5&&f+g<=95;g++){
      const fr=f+g;a.x=60-1.8*fr;
      const out=step(st,[a],0,0,fr*100);
      if(g===5||fr===0||fr===95)console.log('t',(fr*100)+'ms',
        'carX',a.x.toFixed(1),'engaged',st.engaged,
        'gain',out.gain,'closing',out.closing,
        'pitchRatio',out.pitchRatio??'-','pan',out.pan??'-');
    }
  }
  console.log('coolUntilMs',st.coolUntilMs);
}
console.log('\n== 2 matched alongside (player 12, car 2 -> matched 12) ==');
{
  const st=sandbox.flybyStateNew();const a=car(50,6);
  let px=0,matchedAt=null;
  for(let f=0;f<=70;f++){
    if(f>0){px+=1.2;a.x+=(matchedAt===null?0.2:1.2);}
    if(matchedAt===null&&a.x-px<=6)matchedAt=f*100;
    const out=step(st,[a],px,0,f*100);
    if(f%10===0||(matchedAt!==null&&f*100>=matchedAt&&f%2===0))
      console.log('t',(f*100)+'ms','relX',(a.x-px).toFixed(1),
        'engaged',st.engaged,'gain',out.gain,'closing',out.closing);
    if(matchedAt!==null&&!st.engaged){
      console.log('released at',f*100,'ms, matched at',matchedAt,
        'ms, coolUntilMs',st.coolUntilMs);break;}
  }
}
console.log('\n== 3 both stopped, nominal speed 8, 25m ahead (reviewer phantom was gain 0.0262) ==');
{
  const st=sandbox.flybyStateNew();const a=car(25,0);
  let maxGain=0;
  for(let f=0;f<=30;f++)
    maxGain=Math.max(maxGain,step(st,[a],0,0,f*100).gain);
  console.log('maxGain over 3s',maxGain,'engaged',st.engaged);
}
console.log('\n== 4 despawn then switch during cooldown ==');
{
  const st=sandbox.flybyStateNew();const a=car(60,6);
  for(let f=0;f<=4;f++){a.x=60-1.8*f;step(st,[a],0,0,f*100);}
  console.log('engaged',st.engaged,'-> despawn gain',
    step(st,[],0,0,500).gain,'coolUntilMs',st.coolUntilMs);
  const b=car(60,6);
  for(let f=6;f<=32;f++){
    b.x=60-1.8*(f-6);
    const out=step(st,[b],0,0,f*100);
    if(f%4===0||st.engaged)console.log('t',(f*100)+'ms',
      'carBX',b.x.toFixed(1),'engaged',st.engaged,
      'gain',out.gain,'closing',out.closing);
    if(st.engaged)break;
  }
}
console.log('\n== 5 nearer matched car during engaged flyby (reviewer cut-out was gain 0) ==');
{
  const st=sandbox.flybyStateNew();const a=car(60,6),b=car(0,8);
  let minGain=1;
  for(let f=0;f<=95;f++){
    a.x=60-1.8*f;
    const out=step(st,a.x<45?[b,a]:[a],0,0,f*100);
    if(a.x<45&&Math.hypot(a.x,a.y)<95)
      minGain=Math.min(minGain,out.gain);
    if(f%15===0)console.log('t',(f*100)+'ms','carAX',a.x.toFixed(1),
      'trackedIsA',st.car===a,'engaged',st.engaged,'gain',out.gain);
  }
  console.log('min gain while nearer car present + A in range:',
    minGain,'final engaged',st.engaged,'coolUntilMs',st.coolUntilMs);
}
console.log('\n== 6 duck / alpha-recycle / teleport exits ==');
for(const mode of ['duck','alpha','teleport']){
  const st=sandbox.flybyStateNew();const a=car(60,6);
  for(let f=0;f<=4;f++){a.x=60-1.8*f;step(st,[a],0,0,f*100);}
  let out;
  if(mode==='duck')out=step(st,[a],0,0,500,false);
  else if(mode==='alpha'){a.alpha=0;out=step(st,[a],0,0,500);}
  else{a.x=-200;out=step(st,[a],0,0,500);}
  console.log(mode,'gain',out.gain,'engaged',st.engaged,
    'coolUntilMs',st.coolUntilMs);
}
