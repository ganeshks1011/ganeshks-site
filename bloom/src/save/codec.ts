// Save/share codec: compressed visit snapshots + backup hashes.
// Pure given a snapshot/state; privacy rule: visit links carry garden
// name + plot crop/stage/type only, never coins or the full save.
import { CROPS } from "../plants/catalog";
import { EXPANSION, sanitizeGardenName } from "../state/land";
import type { SaveState } from "../types";

export type VisitCell = [col: number, row: number, crop: string | null, stage: string, type: string];
export interface VisitSnapshot {
  v: number; name: string; n: string; land: number;
  cells: VisitCell[]; species: number;
}
export const VISIT_STAGES: string[] =['empty','sprout','young','ripe','resting'];
export const VISIT_TYPES: string[] =['soil','pond','paddy','irrigation'];
export function bytesToB64Url(bytes: Uint8Array): string{let bin='';bytes.forEach(b=>bin+=String.fromCharCode(b));
 return btoa(bin).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
export function b64UrlToBytes(str: string): Uint8Array{const b64=str.replace(/-/g,'+').replace(/_/g,'/');
 const bin=atob(b64+'='.repeat((4-b64.length%4)%4));
 return Uint8Array.from(bin,c=>c.charCodeAt(0))}
export function textToB64Url(text: string): string{return bytesToB64Url(new TextEncoder().encode(text))}
export function b64UrlToText(str: string): string{return new TextDecoder().decode(b64UrlToBytes(str))}
export function encodeVisitSnapshotV3(snap: VisitSnapshot): string{
 const cropKeys=Object.keys(CROPS),bytes: number[]=[3];
 const nameBytes=new TextEncoder().encode(sanitizeGardenName(snap.name));
 bytes.push(nameBytes.length,...nameBytes);
 const nonceBytes=new TextEncoder().encode(String(snap.n||'garden').slice(0,24));
 bytes.push(nonceBytes.length,...nonceBytes);
 bytes.push((snap.cells.length>>8)&255,snap.cells.length&255);
 const varint=(v: number)=>{let x=v>=0?v*2:-v*2-1;do{let b=x&127;x>>=7;if(x)b|=128;bytes.push(b)}while(x)};
 snap.cells.forEach(a=>{varint(a[0]|0);varint(a[1]|0);
  bytes.push(a[2]?cropKeys.indexOf(a[2])+1:0);
  bytes.push(Math.max(0,VISIT_STAGES.indexOf(a[3]))*4+
   Math.max(0,VISIT_TYPES.indexOf(a[4]||'soil')))});
 return bytesToB64Url(Uint8Array.from(bytes))}
export function visitSequence(): [number, number][]{const seq: [number, number][]=[];
 for(let row=0;row<3;row++)for(let col=0;col<3;col++)seq.push([col,row]);
 return seq.concat(EXPANSION)}
export function encodeVisitSnapshot(snap: VisitSnapshot): string{
 // v4 delta/procedural: owned-plot bitmap over the deterministic expansion
 // sequence + 12 bits per plot (crop 7, stage 3, type 2). Coordinates are
 // reconstructed, never sent. Falls back to v3 for out-of-sequence plots.
 const seq=visitSequence(),index=new Map(seq.map((c,i)=>[c[0]+','+c[1],i]));
 const byIndex=new Map<number, VisitCell>();let max=-1;
 for(const a of snap.cells){const i=index.get(a[0]+','+a[1]);
  if(i===undefined||i>2000)return encodeVisitSnapshotV3(snap);
  byIndex.set(i,a);if(i>max)max=i}
 const cropKeys=Object.keys(CROPS),bytes: number[]=[4];
 const nameBytes=new TextEncoder().encode(sanitizeGardenName(snap.name));
 bytes.push(nameBytes.length,...nameBytes);
 const nonceBytes=new TextEncoder().encode(String(snap.n||'garden').slice(0,24));
 bytes.push(nonceBytes.length,...nonceBytes);
 let x=max;do{let b=x&127;x>>=7;if(x)b|=128;bytes.push(b)}while(x);
 const bitmap=new Uint8Array(Math.ceil((max+1)/8));
 byIndex.forEach((a,i)=>bitmap[i>>3]|=1<<(i&7));
 bytes.push(...bitmap);
 let acc=0,bits=0;
 const pushBits=(v: number,n: number)=>{acc|=v<<bits;bits+=n;
  while(bits>=8){bytes.push(acc&255);acc>>=8;bits-=8}};
 for(let i=0;i<=max;i++){const a=byIndex.get(i);if(!a)continue;
  pushBits(a[2]?cropKeys.indexOf(a[2])+1:0,7);
  pushBits(Math.max(0,VISIT_STAGES.indexOf(a[3])),3);
  pushBits(Math.max(0,VISIT_TYPES.indexOf(a[4]||'soil')),2)}
 if(bits)bytes.push(acc&255);
 return bytesToB64Url(Uint8Array.from(bytes))}
export function decodeVisitSnapshot(encoded: string): VisitSnapshot{
 try{const bytes=b64UrlToBytes(encoded);let i=0;
  const version=bytes[i++];
  if(version===4){
   const nameLen=bytes[i++];if(nameLen>96)throw new Error('name');
   const name=sanitizeGardenName(new TextDecoder().decode(bytes.slice(i,i+nameLen)));i+=nameLen;
   const nonceLen=bytes[i++];if(nonceLen>32)throw new Error('nonce');
   const n=new TextDecoder().decode(bytes.slice(i,i+nonceLen));i+=nonceLen;
   let max=0,shift=0,b: number|undefined;do{b=bytes[i++];if(b===undefined||shift>21)throw new Error('max');
    max|=(b&127)<<shift;shift+=7}while(b&128);
   if(max>2000)throw new Error('max');
   const bitmap=bytes.slice(i,i+Math.ceil((max+1)/8));i+=bitmap.length;
   const seq=visitSequence(),cropKeys=Object.keys(CROPS),cells: VisitCell[]=[];
   let acc=0,bits=0;
   const readBits=(n: number): number=>{while(bits<n){const byte=bytes[i++];
     if(byte===undefined)throw new Error('bits');acc|=byte<<bits;bits+=8}
    const v=acc&((1<<n)-1);acc>>=n;bits-=n;return v};
   for(let idx=0;idx<=max;idx++){
    if(!(bitmap[idx>>3]&(1<<(idx&7))))continue;
    const cropIdx=readBits(7),stage=readBits(3),type=readBits(2);
    if(cropIdx>cropKeys.length)throw new Error('crop');
    cells.push([seq[idx][0],seq[idx][1],cropIdx?cropKeys[cropIdx-1]:null,
     VISIT_STAGES[stage]||'empty',VISIT_TYPES[type]||'soil'])}
   if(!cells.length)throw new Error('empty');
   return{v:4,name,n,land:cells.length,cells,
    species:new Set(cells.map(c=>c[2]).filter(Boolean)).size}}
  if(version!==3)throw new Error('version');
  const nameLen=bytes[i++];if(nameLen>96)throw new Error('name');
  const name=sanitizeGardenName(new TextDecoder().decode(bytes.slice(i,i+nameLen)));i+=nameLen;
  const nonceLen=bytes[i++];if(nonceLen>32)throw new Error('nonce');
  const n=new TextDecoder().decode(bytes.slice(i,i+nonceLen));i+=nonceLen;
  const count=(bytes[i++]<<8)|bytes[i++];if(!count||count>2000)throw new Error('count');
  const cropKeys=Object.keys(CROPS),cells: VisitCell[]=[];
  const varint=()=>{let x=0,shift=0,b;do{b=bytes[i++];if(b===undefined||shift>28)throw new Error('varint');
    x|=(b&127)<<shift;shift+=7}while(b&128);
   return x%2?-(x+1)/2:x/2};
  for(let k=0;k<count;k++){const col=varint(),row=varint(),cropIdx=bytes[i++],packed=bytes[i++];
   if(col<-64||col>512||row<-64||row>1024||cropIdx>cropKeys.length||packed===undefined)
    throw new Error('cell');
   cells.push([col,row,cropIdx?cropKeys[cropIdx-1]:null,
    VISIT_STAGES[Math.floor(packed/4)]||'empty',VISIT_TYPES[packed%4]||'soil'])}
  return{v:3,name,n,land:cells.length,cells,
   species:new Set(cells.map(c=>c[2]).filter(Boolean)).size}
 }catch(e){
  // Legacy #visit= JSON snapshots still open.
  const d=JSON.parse(decodeURIComponent(escape(atob(encoded))));
  if(!d||!Array.isArray(d.cells))throw e;
  d.name=sanitizeGardenName(d.name);return d}}
export async function encodeBackupHash(state: SaveState): Promise<string> {
 const json=JSON.stringify(state);
 if(window.CompressionStream){
  try{const stream=new Blob([json]).stream()
    .pipeThrough(new CompressionStream('gzip'));
   const buf=await new Response(stream).arrayBuffer();
   return'#b='+bytesToB64Url(new Uint8Array(buf))}catch(e){}}
 return'#backup='+btoa(unescape(encodeURIComponent(json)))}
export async function decodeBackupHash(hash: string): Promise<unknown> {
 if(hash.startsWith('#b=')){
  const bytes=b64UrlToBytes(hash.slice(3));
  const stream=new Blob([bytes as BlobPart]).stream()
   .pipeThrough(new DecompressionStream('gzip'));
  return JSON.parse(await new Response(stream).text())}
 return JSON.parse(decodeURIComponent(escape(atob(hash.slice(8)))))}
