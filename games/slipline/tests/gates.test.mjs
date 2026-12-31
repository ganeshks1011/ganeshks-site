import test from 'node:test'; import assert from 'node:assert';
import fs from 'node:fs'; import path from 'node:path'; import {execFileSync} from 'node:child_process';
import {loadGame,scriptOrder} from './harness.mjs';
const root=path.join(import.meta.dirname,'..');
test('syntax + script order + version tag',()=>{
  const files=scriptOrder();
  assert.deepEqual(files,fs.readdirSync(path.join(root,'src')).sort().map(f=>'src/'+f));
  for(const f of files) execFileSync('node',['--check',path.join(root,f)]);
  const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
  const versions=new Set([...html.matchAll(/s20\d{6}-\d+/g)].map(m=>m[0]));
  assert.equal(versions.size,1);
});
test('maps and themes validate',()=>{
  const {hooks}=loadGame();
  const all=hooks.validateAllMaps();
  for(const r of all) assert.equal(r.ok,true,JSON.stringify(r));
});
test('direction matrix 40 rows + multi-exit alternation per map',()=>{
  const {hooks}=loadGame();
  const exempt=[];
  for(const m of hooks.registry){const id=m.id;
    hooks.loadMapById(id);
    const rows=hooks.directionMatrix();
    assert.equal(rows.rows.length,40,id); assert.equal(rows.ok,true,id);
    // Same-side repeat swipe/key alternates between that side's
    // exits and wraps (A/B/A for two exits); chip follows the pick.
    const alt=hooks.alternateMatrix();
    assert.equal(alt.ok,true,id);
    if(!alt.cases.length){exempt.push(id);continue;}
    const bySideForm={};
    for(const c of alt.cases){
      const tag=`${id} ${alt.junction} ${c.side}/${c.form}`;
      bySideForm[c.side+'/'+c.form]=c;
      if(c.form==='opposite-reset'){
        assert.notEqual(c.picks[1],c.picks[0],tag+' alternates');
        assert.equal(c.picks[3],c.picks[0],tag+' opposite resets cycle');
        continue;
      }
      assert.equal(c.picks.length,c.count+1,tag);
      assert.equal(new Set(c.picks.slice(0,c.count)).size,c.count,
        tag+' every exit reachable: '+c.picks);
      assert.equal(c.picks[c.count],c.picks[0],tag+' wraps to first');
      assert.notEqual(c.picks[1],c.picks[0],tag+' second swipe alternates');
      if(c.streets[1]!==c.streets[0])
        assert.notEqual(c.chips[1],c.chips[0],tag+' chip target changes');
      assert.equal(c.chips[c.count],c.chips[0],tag+' chip wraps');
    }
    for(const side of ['left','right','straight']){
      const swipe=bySideForm[side+'/swipe'];
      if(!swipe)continue;
      assert.deepEqual(bySideForm[side+'/key'].picks,swipe.picks,
        `${id} ${side} keyboard parity`);
      if(bySideForm[side+'/qe'])
        assert.deepEqual(bySideForm[side+'/qe'].picks,swipe.picks,
          `${id} ${side} Q/E parity`);
    }
  }
  // Every city must exercise alternation on a real junction
  // (NYC's grid qualifies via a two-exit straight fork).
  assert.deepEqual(exempt,[]);
});
test('sim deterministic + save isolation',()=>{
  const {hooks,store}=loadGame();
  const before=JSON.stringify([...store]);
  const a=hooks.simulate({level:1,runs:3,seed:42,driver:'autoplay'});
  const b=hooks.simulate({level:1,runs:3,seed:42,driver:'autoplay'});
  const strip=o=>JSON.stringify(o,(k,v)=>/model/i.test(k)?undefined:v);
  assert.equal(strip(a),strip(b));
  hooks.simulate({level:1,runs:2,seed:7,driver:'straight'});
  assert.equal(JSON.stringify([...store]),before,'sim must not write save');
});
