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
test('direction matrix 40 rows per map',()=>{
  const {hooks}=loadGame();
  for(const id of ['seattle-downtown','toronto-downtown','chennai-anna-salai']){
    hooks.loadMapById(id);
    const rows=hooks.directionMatrix();
    assert.equal(rows.rows.length,40,id); assert.equal(rows.ok,true,id);
  }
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
