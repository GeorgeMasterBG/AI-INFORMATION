/* The pixel maths of the image and video checks runs in a small Rust program (fastlab.wasm, source in worker-source/fastlab-rust).
   There is no JavaScript copy of it any more. Before it is used it must pass a known-answer test (the values below were made once
   with the earlier JavaScript version). If WebAssembly or the file is not available, the pixel checks are skipped and the
   other checks (file type, metadata, AI marks) still run. */
var FASTLAB={engine:'none',why:'not loaded',ready:null,ex:null,ms:0};
(function(){
const KAT={sum:3744.333333333311,ca:48862865,cc:491500.99999999994,cn:133223,noise:34273.25,l1:-723,l2:38951923,cnt:945,cg:1922726};
function ela(A,B,w,h){const e=FASTLAB.ex;if(!e)throw new Error('The fast checker is not available ('+FASTLAB.why+')');
const t=performance.now();e.fl_reset();const n=w*h*4,pa=e.fl_alloc(n),pb=e.fl_alloc(n),pc=e.fl_alloc(256*8),pn=e.fl_alloc(256*4);if(!pa||!pb||!pc||!pn)throw new Error('not enough memory for the analysis');
const m=new Uint8Array(e.memory.buffer);m.set(A,pa);m.set(B,pb);new Float64Array(e.memory.buffer,pc,256).fill(0);new Uint32Array(e.memory.buffer,pn,256).fill(0);
const sum=e.fl_ela(pa,pb,w,h,pc,pn);A.set(new Uint8Array(e.memory.buffer,pa,n));
const r={sum,cells:new Float64Array(e.memory.buffer.slice(pc,pc+2048)),cnt:new Uint32Array(e.memory.buffer.slice(pn,pn+1024))};FASTLAB.ms=Math.round(performance.now()-t);return r;}
function frame(d,w,h){const e=FASTLAB.ex;if(!e)throw new Error('The fast checker is not available ('+FASTLAB.why+')');
e.fl_reset();const n=w*h,pd=e.fl_alloc(n*4),pg=e.fl_alloc(n*4),po=e.fl_alloc(32);if(!pd||!pg||!po)throw new Error('not enough memory for the analysis');
new Uint8Array(e.memory.buffer).set(d,pd);e.fl_frame(pd,w,h,pg,po);const o=new Float64Array(e.memory.buffer.slice(po,po+32));
return{gray:new Float32Array(e.memory.buffer.slice(pg,pg+n*4)),noise:o[0],l1:o[1],l2:o[2],cnt:o[3]};}
FASTLAB.ela=ela;FASTLAB.frame=frame;
function need(){const e=FASTLAB.ex;if(!e)throw new Error('The fast checker is not available ('+FASTLAB.why+')');return e;}
function utf8(str){return new TextEncoder().encode(String(str));}
/* photo metadata: {off:-2 unsupported|-1 none|0 read, ex:{make,model,software,taken,owner,serial,lens,gps,alt,gpsDate,hasGpsBlock}} */
function exif(b){const e=need();e.fl_reset();const n=b.length,pb=e.fl_alloc(n+16),po=e.fl_alloc(1056);if(!pb||!po)throw new Error('not enough memory');
new Uint8Array(e.memory.buffer).set(b,pb);const r=e.fl_exif(pb,n,po);if(r===-1||r===-2)return{off:r,ex:null};if(r!==0)return{off:0,ex:null};
const fl=new Uint32Array(e.memory.buffer,po,1)[0],f=new Float64Array(e.memory.buffer,po+8,3),m=new Uint8Array(e.memory.buffer,po,1056),ex={};
function st(i){let s='',k=po+32+i*128,u=new Uint8Array(e.memory.buffer,k,128);for(let j=0;j<128&&u[j];j++)s+=String.fromCharCode(u[j]);return s.trim();}
let names=['make','model','software','taken','owner','serial','lens','gpsDate'],i;for(i=0;i<8;i++){const v=st(i);if(v)ex[names[i]]=v;}
if(fl&1)ex.gps={lat:f[0],lon:f[1]};if(fl&4)ex.alt=f[2];if(fl&2)ex.hasGpsBlock=true;return{off:0,ex};}
/* same part of the picture pasted twice: rgba of w*h (max 640 each). */
function clone(d,w,h){const e=need();e.fl_reset();const n=w*h*4,pd=e.fl_alloc(n),po=e.fl_alloc((8+800)*4);if(!pd||!po)throw new Error('not enough memory');
new Uint8Array(e.memory.buffer).set(d,pd);const r=e.fl_clone(pd,w,h,po);if(r!==0)throw new Error('the picture is too small or too big for this check');
const o=new Int32Array(e.memory.buffer.slice(po,po+(8+800)*4)),pts=[];for(let i=0;i<o[5];i++)pts.push([o[8+i*2],o[9+i*2]]);
return{best:o[0],dx:o[1],dy:o[2],pairs:o[3],blocks:o[4],points:pts};}
function pw(str){const e=need();e.fl_reset();const u=utf8(str).slice(0,1024),pp=e.fl_alloc(u.length+16),po=e.fl_alloc(32);if(!pp||!po)throw new Error('not enough memory');
new Uint8Array(e.memory.buffer).set(u,pp);e.fl_pw(pp,u.length,po);const o=new Float64Array(e.memory.buffer.slice(po,po+32));
return{bits:o[0],flags:o[1],chars:o[2],pool:o[3]};}
function text(str){const e=need();e.fl_reset();const u=utf8(str).slice(0,60000),pp=e.fl_alloc(u.length+16),po=e.fl_alloc(80);if(!pp||!po)throw new Error('not enough memory');
new Uint8Array(e.memory.buffer).set(u,pp);e.fl_text(pp,u.length,po);const o=new Float64Array(e.memory.buffer.slice(po,po+80));
return{chars:o[0],words:o[1],letters:o[2],caps:o[3],digits:o[4],marks:o[5],links:o[6],capRun:o[7],repeats:o[8],sentences:o[9]};}
FASTLAB.exif=exif;FASTLAB.clone=clone;FASTLAB.pw=pw;FASTLAB.text=text;

function same(a,b){return Math.abs(a-b)<=1e-9*Math.max(1,Math.abs(a),Math.abs(b));}
function selfTest(){let w=37,h=29,A=new Uint8ClampedArray(w*h*4),B=new Uint8ClampedArray(w*h*4),s=12345,i;
for(i=0;i<A.length;i++){s=(s*1103515245+12345)&0x7fffffff;A[i]=s>>8&255;B[i]=(A[i]+(s>>3&15))&255;}
let r=ela(A,B,w,h),ca=0,cc=0,cn=0;for(i=0;i<A.length;i++)ca=(ca+A[i]*((i%251)+1))>>>0;for(i=0;i<256;i++){cc+=r.cells[i]*(i+1);cn+=r.cnt[i]*(i+1);}
let f=frame(A,w,h),cg=0;for(i=0;i<f.gray.length;i++)cg+=f.gray[i]*((i%97)+1);
return same(r.sum,KAT.sum)&&ca===KAT.ca&&same(cc,KAT.cc)&&cn===KAT.cn&&same(f.noise,KAT.noise)&&same(f.l1,KAT.l1)&&same(f.l2,KAT.l2)&&f.cnt===KAT.cnt&&same(cg,KAT.cg);}
FASTLAB.ready=(function(){
if(typeof WebAssembly!=='object'||!window.fetch){FASTLAB.why='this browser has no WebAssembly';return Promise.resolve(false);}
return fetch('/fastlab.wasm?v='+((document.querySelector('meta[name="app-build"]')||{}).content||'1').replace(/\D/g,''),{credentials:'omit'}).then((r) =>{if(!r.ok)throw new Error('file '+r.status);return r.arrayBuffer();})
.then((b) =>{return WebAssembly.instantiate(b,{});}).then((o) =>{FASTLAB.ex=o.instance.exports;
if(!selfTest()){FASTLAB.ex=null;FASTLAB.why='the self-test did not give the expected numbers';return false;}
FASTLAB.engine='Rust';FASTLAB.why='ok';return true;}).catch((e) =>{FASTLAB.ex=null;FASTLAB.why=String(e&&e.message||e).slice(0,100);return false;});})();
})();
