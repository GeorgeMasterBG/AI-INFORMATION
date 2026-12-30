/* AI INFORMATION - core.js
   shared helpers: storage, toast, panels, API calls (xget/xpost), downloads, share/export, image reading.
   Only function declarations: they are called later by app.js (loaded last). */

function toast(msg,bg,ms){if(bg==='#ff4444')bg='#c62828';const st=document.getElementById('shareStatus');st.style.color=(bg==='#c62828')?'#fff':'';st.textContent=msg;st.style.background=bg||'var(--accent)';st.style.display='block';clearTimeout(toastTimer);toastTimer=setTimeout(() =>{st.style.display='none';},ms||2500);}
function getCap(name){try{if(window.claude&&typeof window.claude.use==='function')return Promise.resolve(window.claude.use(name)).then((c) =>{return c||null;},() =>{return null;});}catch(e){}return Promise.resolve(null);}
async function saveFile(filename,data,mime){
try{const dl=await getCap('downloads');if(dl){await dl.save({filename,data});toast('Saved');return;}}
catch(e){if(e&&e.code==='declined')return;}
const blob=new Blob([data],{type:mime||'text/plain'});const url=URL.createObjectURL(blob);const a=document.createElement('a');
a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(() =>{URL.revokeObjectURL(url);},2000);
}
function fmtBytes(n){return n<1024?n+' B':n<1048576?(n/1024).toFixed(1)+' KB':(n/1048576).toFixed(1)+' MB';}
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;}
function addPassive(t,fn){document.addEventListener(t,fn,{passive:true});}
function consSave(){try{CONS.t=new Date().toISOString();localStorage.setItem('ai_consent',JSON.stringify(CONS));}catch(e){}}
function storeAllowed(k){return k==='ai_consent'||/^ai_(xmas_(until|hid)|ny_(seen|after))$/.test(k)||!!(CONS&&(CONS.prefs||(CONS.cache&&/^ai_(v9_fyp|v9_feed2)/.test(k))));}
function cacheOK(){return !!(CONS&&CONS.cache);}
function flushMem(){Object.keys(MEM).forEach((k) =>{if(storeAllowed(k)){try{localStorage.setItem(k,MEM[k]);}catch(e){}delete MEM[k];}});}
function wipeStored(onlyPrefs){try{const ks=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.indexOf('ai_')===0&&k!=='ai_consent'&&k!=='ai_age'&&!/^ai_(xmas_(until|hid)|ny_(seen|after))$/.test(k)&&(!onlyPrefs||!/^ai_(vc|v9_vidx|v9_fyp|v9_feed2)/.test(k)))ks.push(k);}ks.forEach((k) =>{localStorage.removeItem(k);});}catch(e){}}
function netUp(){return window.__netUp!==false;}
function esc(v){return String(v).replace(/[&<>"']/g,(c) =>{return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function safeUrl(u){return /^https?:\/\//i.test(String(u))?String(u):'#';}
function hideKeyboard(){
document.activeElement.blur();
document.getElementById('q').blur();
const inputs = document.querySelectorAll('input');
inputs.forEach((input) =>{input.blur();});
window.focus();
document.body.focus();
console.log('Keyboard hidden');
}
function toggleTheme(){
try{if(window.AI_AUTOTHEME_STOP)AI_AUTOTHEME_STOP();}catch(e){}
const vt=document.startViewTransition&&!toggleTheme._skip&&!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
if(vt){try{document.startViewTransition(() =>{toggleTheme._skip=1;try{toggleTheme();}finally{toggleTheme._skip=0;}});return;}catch(e){}}
document.body.classList.toggle('light-theme');
const isLight=document.body.classList.contains('light-theme');document.documentElement.style.colorScheme=isLight?'light':'dark';
store.set('ai_info_theme',isLight?'light':'dark');
document.querySelectorAll('.theme-btn').forEach((b) =>{b.textContent=isLight?'☀️':'🌙';});
}
function purgeCaches(){
try{if(navigator.serviceWorker&&navigator.serviceWorker.getRegistrations)navigator.serviceWorker.getRegistrations().then((rs) =>{rs.forEach((r) =>{const u=(r.active&&r.active.scriptURL)||(r.waiting&&r.waiting.scriptURL)||(r.installing&&r.installing.scriptURL)||'';if(/[?&]n=1/.test(u))return;r.unregister();});});}catch(e){}
try{if(window.caches)caches.keys().then((ns) =>{ns.forEach((n) =>{if(/^aiinfo-|^ai-v9-videos/.test(n))caches.delete(n);});});}catch(e){}
}
function $(id){return document.getElementById(id);}
function jget(k,d){try{const v=JSON.parse(store.get(k)||'null');if(v==null)return d;if(Array.isArray(d))return Array.isArray(v)?v.filter((x) =>{return x!=null;}):d;return v;}catch(e){return d;}}
function jset(k,v){store.set(k,JSON.stringify(v));}
function country(){
if(API.country)return API.country;
const m=/-([A-Za-z]{2})\b/.exec(navigator.language||'');return m?m[1].toUpperCase():'US';
}
function xurl(route,q){const p=new URLSearchParams(q||{});p.set('country',country());if(route==='feed')p.set('qv','2');return '/api/x/'+route+'?'+p.toString();}
function waitApi(){return new Promise((res) =>{const t0=Date.now();(function chk(){if(API.ok||API.done||Date.now()-t0>4000||!/^https?:$/.test(location.protocol))res();else setTimeout(chk,100);})();});}
function waitApiOk(){return waitApi().then(() =>{if(!API.ok&&window.apiRetry)return window.apiRetry();});}
function xget(route,q,timeout){
const ttl=XCT[route],key=ttl?xurl(route,q):'',now=Date.now();
if(key&&XC[key]){if(XC[key].j&&now-XC[key].t<ttl)return Promise.resolve(XC[key].j);if(XC[key].p)return XC[key].p;}
const pr=waitApi().then(() =>{if(!API.ok)throw new Error('needs-server');return apiFetch(xurl(route,q),{timeout:timeout||12000});}).then((r) =>{return r.json().then((j) =>{if(!r.ok||j.ok===false)throw new Error(j.error||('http '+r.status));return j;});});
if(key){XC[key]={t:now,p:pr};pr.then((j) =>{XC[key]={t:Date.now(),j};},() =>{delete XC[key];});}
return pr;
}
function xpost(route,body,timeout,signal){
return waitApiOk().then(() =>{if(!API.ok)throw new Error('needs-server');return apiFetch('/api/x/'+route,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),timeout:timeout||25000,signal});}).then((r) =>{return r.json().then((j) =>{if(!r.ok||j.ok===false)throw new Error(j.error||('http '+r.status));return j;});});
}
function needsServer(box){box.textContent='';box.appendChild(el('div','v9-note','This feature needs the Cloudflare Worker (or the Node server). It is not available in this preview.'));}
function extOf(type,url){
const t=String(type||'').toLowerCase(),u=String(url||'').split(/[?#]/)[0].toLowerCase(),m=/\.(mp4|webm|ogv|ogg|mov|m4v)$/.exec(u);
if(/^image\//.test(t))return/png/.test(t)?'png':/webp/.test(t)?'webp':/gif/.test(t)?'gif':'jpg';if(/webm/.test(t))return'webm';if(/ogg/.test(t))return'ogv';if(/mp4|mpeg4/.test(t))return'mp4';if(/quicktime/.test(t))return'mov';
return m?(m[1]==='ogg'?'ogv':m[1]):'mp4';
}
function saveBlob(b,base){
const u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=base+'.'+extOf(b.type);a.rel='noopener';a.style.display='none';document.body.appendChild(a);a.click();
setTimeout(() =>{a.remove();URL.revokeObjectURL(u);},15000);
}
function dl(url,base,btn,cachedUrl){
const key=url;if(DL_BUSY[key])return Promise.resolve();DL_BUSY[key]=1;
const old=btn?btn.textContent:'';
function ui(t){if(btn)btn.textContent=t;}
function done(){delete DL_BUSY[key];setTimeout(() =>{ui(old||'⬇️');if(btn)btn.disabled=false;},1200);}
function fallback(){
ui('↗');const a=document.createElement('a');a.href=safeUrl(url);a.target='_blank';a.rel='noopener noreferrer';a.style.display='none';document.body.appendChild(a);a.click();a.remove();
toast('Opened in a new tab. Use the ⋮ menu → Download.','#ffaa00',4500);done();
}
if(btn)btn.disabled=true;ui('…');
if(!cachedUrl&&/^https:\/\/([^\/]+\.)?(wikimedia|archive)\.org\//i.test(url)&&API.ok){
const pa=document.createElement('a');pa.href='/api/dl?u='+encodeURIComponent(url)+'&n='+encodeURIComponent(base);pa.download=base;pa.style.display='none';document.body.appendChild(pa);pa.click();
setTimeout(() =>{pa.remove();},3000);ui('✓');toast('Download started','var(--accent)',2500);done();return Promise.resolve();
}
const src=cachedUrl?fetch(cachedUrl).then((r) =>{return r.blob();}).then((b) =>{return b;}):
(function(){
return fetch(url,{mode:'cors',credentials:'omit'}).then((r) =>{
if(!r.ok)throw 0;
const len=Number(r.headers.get('content-length'))||0;
if(len>200*1048576)throw 0; // too big to hold in memory: let the browser download it
if(!r.body||!r.body.getReader)return r.blob();
let rd=r.body.getReader(),parts=[],got=0;
function pump(){return rd.read().then((x) =>{
if(x.done)return new Blob(parts,{type:r.headers.get('content-type')||''});
parts.push(x.value);got+=x.value.length;
if(got>200*1048576){try{rd.cancel();}catch(e){}throw 0;}
ui(len?Math.round(100*got/len)+'%':Math.round(got/1048576)+' MB');return pump();});}
return pump();
});
})();
return src.then((b) =>{
if(!b||!b.size)throw 0;
saveBlob(b,base);ui('✓');toast('Saved to your downloads','var(--accent)',2500);done();
}).catch(fallback);
}
function labCard(ic,label,fn,bg){const g=document.querySelector('#scamLabBar .scam-grid');if(!g)return null;const c=el('div','scam-card');c.setAttribute('role','button');c.tabIndex=0;const i=el('div','icon',ic);i.style.background=bg||'color-mix(in srgb,var(--accent) 15%,transparent)';c.appendChild(i);c.appendChild(el('h4','',label));c.onclick=function(){fn();};c.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();fn();}};g.appendChild(c);return c;}
function mkBtn(txt,cls,fn){const b=el('button','v9-btn '+(cls||''),txt);b.type='button';if(fn)b.onclick=fn;return b;}
function logAct(kind,data){
ACT.push({t:new Date().toISOString(),k:kind,d:data});if(ACT.length>600)ACT=ACT.slice(-600);
jset('ai_v9_act',ACT);
}
/* ---- panels + Esc ---- */
/* Asks before a feature is turned off. "Don't ask again" is remembered (and can be switched back on in Features). */
function ftAsk(name,onYes,onNo){
let noask=false;try{noask=store.get('ai_ft_noask')==='1';}catch(e){}
if(noask){onYes();return;}
const ov=document.createElement('div');ov.setAttribute('role','alertdialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','Turn this feature off?');
ov.style.cssText='position:fixed;inset:0;z-index:2147482000;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:16px';
const bx=document.createElement('div');bx.style.cssText='max-width:380px;width:100%;background:var(--bg2);color:var(--text);border:2px solid var(--accent);border-radius:16px;padding:18px;box-shadow:0 10px 40px rgba(0,0,0,.5)';
const h=document.createElement('b');h.style.cssText='display:block;font-size:17px;margin-bottom:8px';h.textContent='Turn off '+name+'?';
const p=document.createElement('p');p.style.cssText='margin:0 0 12px;font-size:14px;line-height:1.5';p.textContent='It will be hidden and stop running. Nothing is deleted. You can turn it on again at any time in 🎛️ Features.';
let done=false;function close(f){if(done)return;done=true;try{ov.remove();}catch(e){}document.removeEventListener('keydown',kd,true);if(f)f();}
function kd(e){if(e.key==='Escape'){e.stopPropagation();close(onNo);}}
const row=document.createElement('div');row.style.cssText='display:flex;flex-direction:column;gap:8px';
function btn(t,pri,fn){const b=document.createElement('button');b.type='button';b.textContent=t;b.className='v9-btn'+(pri?' pri':'');b.style.cssText='padding:12px;font-size:15px;width:100%';b.onclick=fn;return b;}
const yes=btn('🚫 Turn off',true,() =>{close(onYes);});
const yesNo=btn('🚫 Turn off, and do not ask again',false,() =>{try{store.set('ai_ft_noask','1');}catch(e){}close(onYes);});
const no=btn('Cancel',false,() =>{close(onNo);});
row.appendChild(yes);row.appendChild(yesNo);row.appendChild(no);bx.appendChild(h);bx.appendChild(p);bx.appendChild(row);ov.appendChild(bx);
ov.addEventListener('click',(e) =>{if(e.target===ov)close(onNo);});document.addEventListener('keydown',kd,true);
document.body.appendChild(ov);try{no.focus();}catch(e){}
}
/* panel id -> feature key of the Features menu: these panels get a quick "Turn off" button in their header */
var PANEL_FT={v9Weather:'weather',v9Tip:'tip',v9Chat:'chat',v9Weekly:'weekly',v9Quote:'quote',v9Cmp:'compare',v9Cmp2:'compare',v9Dict:'dict',v9Calc:'calc',v9Remind:'reminders',v9Quiz:'quiz',v9Tools:'tools',v9Tr:'translator',v9Std:'stdmode',v9Favs:'favs',v9Beta:'beta'};
function mkPanel(id,title){
const p=el('div','v9-panel');p.id=id;p.setAttribute('role','dialog');p.setAttribute('aria-modal','true');p.setAttribute('aria-label',title);
const h=el('div','v9-ph');h.appendChild(el('h2','',title));
const ftk=PANEL_FT[id];if(ftk){const off=el('button','v9-off','🚫 Turn off');off.type='button';off.setAttribute('aria-label','Turn this feature off');off.onclick=function(){const nm=title.replace(/^[^A-Za-z]+/,'');ftAsk(nm,() =>{try{FT.set(ftk,false);}catch(e){}closePanel(id);toast(nm+' is turned off. Turn it on again in 🎛️ Features.','var(--accent)',5000);});};h.appendChild(off);}
const x=el('button','v9-x','✕');x.type='button';x.setAttribute('aria-label','Close');x.onclick=function(){closePanel(id);};h.appendChild(x);
const b=el('div','v9-pb');b.id=id+'Body';p.appendChild(h);p.appendChild(b);document.body.appendChild(p);return b;
}
function openPanel(id){
const p=$(id);if(!p)return;if(V9.stack.indexOf(id)===-1)V9.stack.push(id);
p.classList.add('open');document.documentElement.style.overflow='hidden';
const ev=new CustomEvent('v9open');p.dispatchEvent(ev);
}
function closePanel(id){
const p=$(id);if(!p)return;if(p.classList.contains('req'))return;p.classList.remove('open');V9.stack=V9.stack.filter((x) =>{return x!==id;});
if(!V9.stack.length)document.documentElement.style.overflow='';
p.dispatchEvent(new CustomEvent('v9close'));
}
function setRadarEvery(sec){
radarEvery=Math.max(10,Math.min(86400,sec|0||30));store.set('ai_radar_every',String(radarEvery));
if(typeof radarTimer!=='undefined'){clearInterval(radarTimer);}
radarTimer=setInterval(() =>{if(!document.hidden)loadBreaking(true);},radarEvery*1000);
toast('News refresh every '+(radarEvery>=60?(radarEvery/60)+' min':radarEvery+' s'));logAct('radar','interval '+radarEvery+'s');
}
function savedStories(){return jget('ai_v9_saved',[]);}
function saveStory(title,url,meta){
const s=savedStories();if(s.some((x) =>{return x.url===url;})){toast('Already saved','#ffaa00');return;}
s.push({title,url,time:meta||new Date().toLocaleString(),saved:new Date().toISOString()});jset('ai_v9_saved',s);
updSaved();toast('Story saved');logAct('radar','saved '+title);
}
function updSaved(){const b=$('radarSaved');if(b)b.textContent='💾 '+'Saved'+' ('+savedStories().length+')';}
function downloadStories(){
const s=savedStories();if(!s.length){toast('No saved stories yet','#ff4444');return;}
const L=['AI INFORMATION – saved stories','Created: '+new Date().toISOString(),'(Browsers cannot read other sites\' article text, so each entry has the title, link, time and score.)',''];
s.forEach((x,i) =>{L.push((i+1)+'. '+x.title);L.push('   Link: '+x.url);L.push('   Time: '+x.time);L.push('   Saved: '+x.saved);L.push('');});
saveFile('ai-information-saved-stories.txt',L.join('\n'),'text/plain');
}
var TIP_NAMES={security:'Security',privacy:'Privacy',saving:'Saving Money',ease:'Easier Life'};
/* "AI Security Digital Tip": the topic alone says too little; the AI word only when an AI model really wrote it */
function tipTitle(topic,mode){const n=TIP_NAMES[topic]||'';return (mode==='ai'?'AI ':'')+(n?n+' ':'')+'Digital Tip';}
function tipToCard(t){const c=$('tipCard');if(!c)return;c.textContent='';c.appendChild(el('b','','💡 '+tipTitle(t.topic,t.mode)));c.appendChild(el('div','',t.text));if(t.source){c.appendChild(el('small','',t.source));}c.style.display='block';}


/* aiBlock(label, task, getReq, opts): getReq() returns {text,extra,question,image} or a string (a message to show instead);
   opts.render(el,res) draws a custom result, opts.auto runs at once, opts.hint is a small note under the button */


function imgToDataUrl(file){
return new Promise((res,rej) =>{
if(!/^image\/(png|jpeg|webp|gif)$/.test(file.type))return rej(new Error('Use a PNG, JPEG, WebP or GIF image.'));
const u=URL.createObjectURL(file),im=new Image();
im.onload=function(){try{const m=Math.max(im.naturalWidth,im.naturalHeight)||1,sc=Math.min(1,1024/m),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.naturalWidth*sc));c.height=Math.max(1,Math.round(im.naturalHeight*sc));const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);
let q=0.85,d=c.toDataURL('image/jpeg',q);while(d.length>1600000&&q>0.4){q-=0.15;d=c.toDataURL('image/jpeg',q);}URL.revokeObjectURL(u);if(d.length>1650000)rej(new Error('The image is too large.'));else res(d);}catch(e){URL.revokeObjectURL(u);rej(e);}};
im.onerror=function(){URL.revokeObjectURL(u);rej(new Error('This image could not be opened.'));};
im.src=u;});
}
/* read a file in the browser only to show it to the AI: it is never run, opened as a page or sent anywhere else */
function fileForAi(file){
if(!file)return Promise.reject(new Error('No file.'));
const isImg=/^image\/(png|jpeg|webp|gif)$/.test(file.type),isTxt=/^text\//.test(file.type)||/json|xml|javascript|x-sh|x-python/.test(file.type)||TEXTEXT.test(file.name);
/* The AI only ever sees a small part: a text file is read only up to its first 24,000 characters, a picture is shrunk first, a binary file is described by hash and strings. The limits below only protect the phone's memory, because the browser has to read the whole file for a picture or a hash. */
if(!isTxt&&isImg&&file.size>30*1048576)return Promise.reject(new Error('The picture is bigger than 30 MB.'));
if(!isTxt&&!isImg&&file.size>100*1048576)return Promise.reject(new Error('The file is bigger than 100 MB. The browser has to read the whole file to describe it, so very large files are not accepted.'));
if(/^image\/(png|jpeg|webp|gif)$/.test(file.type))return imgToDataUrl(file).then((d) =>{return{task:'chat_image',image:d,name:file.name,kind:'image'};});
if(/^text\//.test(file.type)||/json|xml|javascript|x-sh|x-python/.test(file.type)||TEXTEXT.test(file.name))
return file.slice(0,24000).text().then((t) =>{return{task:'chat_file',text:'File name: '+file.name+' ('+file.size+' bytes)\n'+t,name:file.name,kind:'text'};});
return file.arrayBuffer().then((buf) =>{
const u8=new Uint8Array(buf),head=Array.prototype.slice.call(u8.slice(0,16)).map((x) =>{return('0'+x.toString(16)).slice(-2);}).join(' ');
let strs=[],cur='';for(let i=0;i<Math.min(u8.length,2*1048576);i++){const c=u8[i];if(c>=32&&c<127){cur+=String.fromCharCode(c);}else{if(cur.length>=6)strs.push(cur);cur='';}if(strs.length>=700)break;}if(cur.length>=6)strs.push(cur);
const st=strs.join('\n').slice(0,16000);
return(crypto&&crypto.subtle?crypto.subtle.digest('SHA-256',buf).then((h) =>{return Array.prototype.map.call(new Uint8Array(h),(x) =>{return('0'+x.toString(16)).slice(-2);}).join('');}):Promise.resolve('n/a')).then((sha) =>{
return{task:'chat_file',text:'BINARY FILE (not opened or run; the AI only sees these facts)\nName: '+file.name+'\nType: '+(file.type||'unknown')+'\nSize: '+file.size+' bytes\nSHA-256: '+sha+'\nFirst 16 bytes (hex): '+head+'\nReadable strings found inside:\n'+st,name:file.name,kind:'binary'};});
});
}

/* ---- LIVE SEARCH (VERIFY) ---- */
function liveSearch(q,box){
box.textContent='';box.appendChild(el('div','v9-note','🌐 Searching the internet live…'));
function esc2(x){return String(x||'');}
function browserSearch(){
const out=[];
const w=fetch('https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&list=search&srlimit=4&srsearch='+encodeURIComponent(q)).then((r) =>{return r.json();}).then((j) =>{((j.query||{}).search||[]).forEach((x) =>{out.push({title:x.title,url:'https://en.wikipedia.org/wiki/'+encodeURIComponent(x.title.replace(/ /g,'_')),source:'Wikipedia',text:String(x.snippet||'').replace(/<[^>]+>/g,'')});});}).catch(() =>{});
const h=fetch('https://hn.algolia.com/api/v1/search?tags=story&hitsPerPage=4&query='+encodeURIComponent(q)).then((r) =>{return r.json();}).then((j) =>{(j.hits||[]).forEach((x) =>{if(x.title)out.push({title:x.title,url:x.url||('https://news.ycombinator.com/item?id='+x.objectID),source:'Hacker News',text:''});});}).catch(() =>{});
const g=fetch('https://api.gdeltproject.org/api/v2/doc/doc?mode=artlist&format=json&maxrecords=5&sort=datedesc&query='+encodeURIComponent(q)).then((r) =>{return r.json();}).then((j) =>{(j.articles||[]).forEach((x) =>{out.push({title:x.title,url:x.url,source:x.domain||'News',text:''});});}).catch(() =>{});
return Promise.all([w,h,g]).then(() =>{return{results:out,browser:true};});
}
const lk=q.toLowerCase().trim(),saved=(jget('ai_v9_live',{})[lk])||null;
const src=netUp()?xget('search',{q},20000).catch(browserSearch):Promise.resolve({results:[]});
src.then((j) =>{
box.textContent='';
let rs=(j&&j.results)||[],off=false;
if(rs.length){const all=jget('ai_v9_live',{});all[lk]={t:Math.floor(Date.now()/1000),r:rs.slice(0,12)};const ks=Object.keys(all);if(ks.length>30)ks.slice(0,ks.length-30).forEach((k) =>{delete all[k];});jset('ai_v9_live',all);}
else if(saved){rs=saved.r;off=true;}
box.appendChild(el('b','','🌐 Live search results'));
if(off)box.appendChild(el('div','v9-note','Showing the results saved '+ago(saved.t)+' (no live connection).'));
if(!rs.length){box.appendChild(el('div','v9-note',netUp()?'No live results found (sources may be unreachable right now). Use the source buttons below.':'You are offline and this search has no saved results yet.'));return;}
rs.slice(0,12).forEach((r) =>{
const u=safeUrl(r.url);if(!u)return;
const d=el('div','');d.style.cssText='margin-top:8px;padding-top:8px;border-top:1px solid var(--border2)';
const a=el('a','',esc2(r.title));a.href=u;a.target='_blank';a.rel='noopener noreferrer';a.style.cssText='font-weight:700;color:var(--accent)';d.appendChild(a);
d.appendChild(el('div','v9-note',esc2(r.source)));if(r.text)d.appendChild(el('div','',esc2(r.text).slice(0,260)));
box.appendChild(d);});
logAct('search','live: '+q);
}).catch(() =>{box.textContent='Live search failed. Use the source buttons below.';});
}

/* the site has no videos any more: remove the video cache that older versions saved on this device */
try{if(window.caches)caches.delete('ai-v9-videos');}catch(e){}
try{localStorage.removeItem('ai_v9_vidx');localStorage.removeItem('ai_vcsize');localStorage.removeItem('ai_vcwifi');localStorage.removeItem('ai_v9_favyt');localStorage.removeItem('ai_v9_favvid');}catch(e){}

/* Camera name from the photo's make and model: capital first letters, no repeated brand, no company suffixes. */
window.camName=function(make,model){
const BR={apple:'Apple',samsung:'Samsung',google:'Google',oneplus:'OnePlus',xiaomi:'Xiaomi',huawei:'Huawei',honor:'Honor',oppo:'OPPO',vivo:'vivo',realme:'realme',motorola:'Motorola',nokia:'Nokia',sony:'Sony',lg:'LG',htc:'HTC',asus:'ASUS',zte:'ZTE',nothing:'Nothing',canon:'Canon',nikon:'Nikon',fujifilm:'Fujifilm',olympus:'Olympus',panasonic:'Panasonic',leica:'Leica',pentax:'Pentax',ricoh:'Ricoh',sigma:'Sigma',hasselblad:'Hasselblad',gopro:'GoPro',dji:'DJI',insta360:'Insta360',kodak:'Kodak',casio:'Casio',minolta:'Minolta',konica:'Konica',lenovo:'Lenovo',tecno:'Tecno',infinix:'Infinix',blackberry:'BlackBerry',fairphone:'Fairphone'};
function cl(s){return String(s||'').replace(/[\u0000-\u001f]/g,' ').replace(/\s+/g,' ').trim();}
make=cl(make).replace(/\s*(corporation|corp\.?|co\.?,?\s*ltd\.?|company|imaging|electronics|mobile|communications|inc\.?|ltd\.?|limited)\b\.?/ig,'').replace(/[,\s]+$/,'').trim();
model=cl(model);
const key=make.toLowerCase();
const brand=BR[key]||(make===make.toLowerCase()||make===make.toUpperCase()?make.replace(/\w\S*/g,(w) =>{return w.charAt(0).toUpperCase()+w.slice(1).toLowerCase();}):make);
if(model&&make){const m=model.toLowerCase();if(m.indexOf(key)===0)model=model.slice(make.length).replace(/^[\s\-_:]+/,'');}
if(model&&make&&/^[a-z]+\b/.test(model))model=model.charAt(0).toUpperCase()+model.slice(1);
const out=(brand+(model?' '+model:'')).trim();
return make?out.charAt(0).toUpperCase()+out.slice(1):out;};
