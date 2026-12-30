/* AI INFORMATION - newyear.js
   New Year 2027: a picture at the top with a countdown and fireworks with their sound (made in the browser, no sound files). From 2 January only the picture stays.
   Shown from 18 December 2026 to 14 January 2027 (device time). It can be made small (a balloon that can be dragged and thrown) or turned off; 🎛️ Features turns it on again. */
(()=>{
const AFTER=new Date(2027,0,2).getTime(),START=new Date(2027,0,1).getTime(),FROM=new Date(2026,11,18).getTime(),END=new Date(2027,0,15).getTime();
if(Date.now()<FROM||Date.now()>=END)return;
const keep=(k,v)=>{try{if(v===undefined)return sessionStorage.getItem(k);sessionStorage.setItem(k,v);}catch(e){}return null;};
const on=()=>typeof FT==='undefined'||FT.on('newyear');
const head=document.querySelector('.header');if(!head)return;
const calm=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.classList.contains('a11y-rm');
const css=document.createElement('style');
css.textContent='#nyTop{margin:10px 15px 0;padding:14px 12px;border-radius:18px;border:2px solid #f3cf6b;text-align:center;background:radial-gradient(circle at 50% 0,#2b2466,#0b0a22 70%);color:#fff}'+
'#nyTop.ny-only>:not(img):not(.ny-ai){display:none}#nyTop.ny-only .ny-ai{margin-bottom:0}'+
'#nyAsk{position:fixed;inset:0;z-index:2147481000;display:flex;align-items:center;justify-content:center;padding:20px;background:rgb(0 0 0/.7)}#nyAsk>div{max-width:340px;text-align:center;padding:22px 18px;border-radius:20px;border:2px solid #f3cf6b;background:#14113a;color:#fff}#nyAsk h2{margin:0;font-size:21px;color:#ffd766}#nyAsk p{margin:10px 0 16px;color:#fff}#nyAsk button{border:2px solid #f3cf6b;border-radius:999px;background:#f3cf6b;color:#14113a;font-weight:800;font-size:16px;padding:11px 22px;cursor:pointer}'+
'body.light-theme #nyAsk>div{background:#fff8e1;color:#1d1850;border-color:#b8860b}body.light-theme #nyAsk h2{color:#8a6100}body.light-theme #nyAsk p{color:#1d1850}'+
'#nyTop img{display:block;width:100%;height:auto;border-radius:12px}#nyTop .ny-ai{display:block;font-size:11px;opacity:.75;margin:3px 0 6px}'+
'#nyMini{position:fixed;left:0;top:0;z-index:10010;width:104px;height:104px;padding:6px;border-radius:50%;border:2px solid #f3cf6b;background:radial-gradient(circle at 32% 28%,#4a3fa8,#14113a 70%);color:#fff;text-align:center;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none;box-shadow:0 6px 20px rgb(0 0 0/.5);will-change:transform}'+
'#nyMini b{display:block;font:italic 900 24px/1.1 Georgia,serif;color:#ffd766}#nyMini span{display:block;font-size:11px;line-height:1.25;font-variant-numeric:tabular-nums}#nyMini[hidden],#nyTop[hidden]{display:none}'+
'body.light-theme #nyTop{background:radial-gradient(circle at 50% 0,#fff8e1,#ffffff 75%);color:#1d1850;border-color:#b8860b}body.light-theme #nyTop p{color:#1d1850}body.light-theme #nyTop button{background:#fff3cd;color:#1d1850;border-color:#b8860b}'+
'body.light-theme #nyMini{background:radial-gradient(circle at 32% 28%,#fff,#ffe9a8 75%);color:#1d1850;border-color:#b8860b;box-shadow:0 6px 18px rgb(0 0 0/.25)}body.light-theme #nyMini b{color:#8a6100}'+
'#nyTop b{display:block;font-size:19px;margin-top:2px}#nyTop p{margin:6px 0 0;font-size:14px;color:#fff}#nyTop .ny-count{font-variant-numeric:tabular-nums;font-weight:700;font-size:17px;margin-top:6px}'+
'#nyTop button{margin:10px 4px 0;border:2px solid #f3cf6b;border-radius:999px;background:#1d1850;color:#fff;font-weight:700;padding:8px 14px;cursor:pointer}'+
'#nyFire{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2147483000}';
document.head.appendChild(css);
const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;};
const top=make('section');top.id='nyTop';top.setAttribute('aria-label','New Year 2027');
const year=make('img'),aiNote=make('span','ny-ai','AI-generated picture'),title=make('b'),text=make('p'),count=make('p','ny-count');
const again=make('button','','🎆 Fireworks'),snd=make('button');again.type=snd.type='button';
year.src='/newyear-2027.jpg';year.alt='2027';year.width=1344;year.height=756;
const auto=make('button'),small=make('button','','➖ Make small'),shut=make('button','','🚫 Turn off');auto.type=small.type=shut.type='button';
top.append(year,aiNote,title,text,count,again,auto,snd,small,shut);head.parentNode.insertBefore(top,head);top.setAttribute('data-ft','newyear');
const mini=make('button');mini.type='button';mini.id='nyMini';mini.setAttribute('aria-label','Open the New Year window');const miniText=make('span');mini.append(make('b','','2027'),miniText);mini.setAttribute('data-ft','newyear');document.body.appendChild(mini);

/* ---- the balloon: drag it, throw it, it bounces off the edges ---- */
let x=-1,y=-1,vx=-0.6,vy=-0.45,held=null,moveRaf=0,moved=false;
const size=()=>({w:Math.max(0,document.documentElement.clientWidth-(mini.offsetWidth||104)),h:Math.max(0,innerHeight-(mini.offsetHeight||104))});
const place=()=>{mini.style.transform='translate('+x+'px,'+y+'px)';};
const bump=()=>{if(!calm()&&mini.animate)mini.animate([{scale:'1'},{scale:'0.86 1.1'},{scale:'1.08 0.94'},{scale:'1'}],{duration:320});};
const step=()=>{moveRaf=requestAnimationFrame(step);if(held||mini.hidden)return;const {w,h}=size(),speed=Math.hypot(vx,vy);
if(calm()){if(speed<0.3){vx=vy=0;}else{vx*=0.94;vy*=0.94;}}else if(speed>0.8){vx*=0.975;vy*=0.975;}
x+=vx;y+=vy;let hit=false;if(x<=0){x=0;vx=Math.abs(vx);hit=true;}else if(x>=w){x=w;vx=-Math.abs(vx);hit=true;}if(y<=0){y=0;vy=Math.abs(vy);hit=true;}else if(y>=h){y=h;vy=-Math.abs(vy);hit=true;}if(hit)bump();place();};
const view=small=>{top.hidden=small;mini.hidden=!small;keep('ai_ny_view',small?'small':'big');cancelAnimationFrame(moveRaf);if(small){const {w,h}=size();if(x<0){x=w-10;y=Math.max(0,h-110);}x=Math.min(x,w);y=Math.min(y,h);place();moveRaf=requestAnimationFrame(step);}};
mini.addEventListener('pointerdown',e=>{held={id:e.pointerId,dx:e.clientX-x,dy:e.clientY-y,sx:e.clientX,sy:e.clientY,px:e.clientX,py:e.clientY,t:e.timeStamp};moved=false;vx=vy=0;try{mini.setPointerCapture(e.pointerId);}catch(err){}});
mini.addEventListener('pointermove',e=>{if(!held||e.pointerId!==held.id)return;if(Math.hypot(e.clientX-held.sx,e.clientY-held.sy)>8)moved=true;const {w,h}=size();x=Math.min(w,Math.max(0,e.clientX-held.dx));y=Math.min(h,Math.max(0,e.clientY-held.dy));
const k=16/Math.max(8,e.timeStamp-held.t);vx=Math.max(-22,Math.min(22,(e.clientX-held.px)*k));vy=Math.max(-22,Math.min(22,(e.clientY-held.py)*k));held.px=e.clientX;held.py=e.clientY;held.t=e.timeStamp;place();});
const drop=e=>{if(!held||e.pointerId!==held.id)return;if(e.timeStamp-held.t>120){vx=vy=0;}held=null;};
mini.addEventListener('pointerup',drop);mini.addEventListener('pointercancel',drop);
addEventListener('resize',()=>{if(!mini.hidden){const {w,h}=size();x=Math.min(x,w);y=Math.min(y,h);place();}});
view(keep('ai_ny_view')==='small');

/* ---- sound ---- */
let ac=null,muted=false,heard=false;
try{muted=sessionStorage.getItem('ai_ny_mute')==='1';}catch(e){}
const label=()=>{snd.textContent=muted?'🔇 Sound off':'🔊 Sound on';};label();
const audio=()=>{if(muted)return null;try{if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;ac=new A();}if(ac.state==='suspended')ac.resume().catch(()=>{});return ac;}catch(e){return null;}};
let out=null,outOf=null;
const live=()=>{const a=audio();if(!a||a.state!=='running')return null;if(outOf!==a){out=a.createDynamicsCompressor();out.connect(a.destination);outOf=a;}heard=true;return a;};
/* only the fireworks bang: one burst that fades out, no whistling tone and no crackles */
const noise=(a,t,len,vol,type,freq,shape)=>{const n=Math.floor(a.sampleRate*len),buf=a.createBuffer(1,n,a.sampleRate),d=buf.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*shape(i/n);
const src=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();src.buffer=buf;f.type=type;f.frequency.value=freq;g.gain.value=vol;src.connect(f).connect(g).connect(out);src.start(t);};
const boom=delay=>{const a=live();if(!a)return;const t=a.currentTime+delay+0.45;
noise(a,t,1.4,0.5,'lowpass',2600,k=>Math.pow(1-k,4));};

/* ---- fireworks ---- */
let cv=null,raf=0,sparks=[],queue=[];
const stop=()=>{cancelAnimationFrame(raf);raf=0;sparks=[];queue=[];if(cv){cv.remove();cv=null;}};
const frame=now=>{const x=cv.getContext('2d');x.globalCompositeOperation='destination-out';x.fillStyle='rgba(0,0,0,0.22)';x.fillRect(0,0,cv.width,cv.height);x.globalCompositeOperation='source-over';
while(queue.length&&queue[0]<=now){queue.shift();const cx=cv.width*(0.15+Math.random()*0.7),cy=cv.height*(0.12+Math.random()*0.4),h=Math.floor(Math.random()*360);
for(let i=0;i<70;i++){const an=Math.PI*2*i/70,v=1+Math.random()*3.5;sparks.push({x:cx,y:cy,vx:Math.cos(an)*v,vy:Math.sin(an)*v,life:60+Math.random()*30,c:'hsl('+h+',100%,'+(55+Math.random()*25)+'%)'});}}
sparks=sparks.filter(s=>s.life>0);for(const s of sparks){s.x+=s.vx;s.y+=s.vy;s.vy+=0.04;s.vx*=0.98;s.life--;x.globalAlpha=Math.min(1,s.life/40);x.fillStyle=s.c;x.fillRect(s.x,s.y,3,3);}x.globalAlpha=1;
if(queue.length||sparks.length)raf=requestAnimationFrame(frame);else stop();};
const show=n=>{stop();if(!on())return;for(let i=0;i<n;i++)boom(i*0.7);if(calm())return;
cv=make('canvas');cv.id='nyFire';cv.setAttribute('aria-hidden','true');cv.width=innerWidth;cv.height=innerHeight;document.body.appendChild(cv);
const t0=performance.now()+450;for(let i=0;i<n;i++)queue.push(t0+i*700);raf=requestAnimationFrame(frame);};

/* ---- texts ---- */
let arrived=null,timer=0;
const two=v=>String(v).padStart(2,'0');
const tick=()=>{const now=Date.now();
if(now>=END){clearInterval(timer);stop();top.remove();mini.remove();return;}
const here=now>=START;
if(here!==arrived){const justNow=arrived===false;arrived=here;
title.textContent=here?'🎉 Happy New Year! 🥂':'✨ is coming ✨';
text.textContent=here?'Welcome to 2027! AI INFORMATION wishes you health, happiness, success and a year full of true information.':'The New Year is almost here. Come back at midnight!';
count.hidden=here;if(here)miniText.textContent='Happy New Year!';if(justNow)show(14);}
if(!here){const s=Math.ceil((START-now)/1000),d=Math.floor(s/86400);count.textContent=(d?d+(d===1?' day ':' days '):'')+two(Math.floor(s/3600)%24)+':'+two(Math.floor(s/60)%60)+':'+two(s%60);miniText.textContent=count.textContent;}};
tick();timer=setInterval(tick,1000);

/* Browsers allow sound only after the first tap or key press, so the show with sound starts again then. */
const unlock=e=>{['click','touchend','keydown'].forEach(n=>removeEventListener(n,unlock,true));
if(!top.isConnected||heard||muted||Date.now()>=AFTER||(e.target&&e.target.closest&&e.target.closest('#nyAsk'))||(e.target&&(top.contains(e.target)||mini.contains(e.target))))return;const a=audio();if(a)a.resume().then(()=>show(5)).catch(()=>{});};
['click','touchend','keydown'].forEach(n=>addEventListener(n,unlock,true));
again.onclick=()=>{const a=audio();if(a&&a.state!=='running')a.resume().then(()=>show(7)).catch(()=>show(7));else show(7);};
snd.onclick=()=>{muted=!muted;try{sessionStorage.setItem('ai_ny_mute',muted?'1':'0');}catch(e){}label();if(muted){if(ac){ac.close().catch(()=>{});ac=null;}}else again.onclick();};
/* automatic fireworks: one after another without a break, until switched off (they wait while the page is not on screen) */
const one=()=>{if(document.hidden||!on())return;boom(0);if(calm())return;
if(!cv){cv=make('canvas');cv.id='nyFire';cv.setAttribute('aria-hidden','true');cv.width=innerWidth;cv.height=innerHeight;document.body.appendChild(cv);raf=requestAnimationFrame(frame);}
queue.push(performance.now()+450);};
let autoTimer=0;
const setAuto=on=>{clearInterval(autoTimer);autoTimer=on?setInterval(one,700):0;auto.textContent=on?'🔁 Auto fireworks: on':'🔁 Auto fireworks: off';keep('ai_ny_auto',on?'1':'0');};
auto.onclick=()=>{const start=!autoTimer;setAuto(start);if(!start){stop();return;}const a=audio();if(a&&a.state!=='running')a.resume().then(one).catch(one);else one();};
small.onclick=()=>view(true);mini.onclick=()=>{if(!moved)view(false);moved=false;};
const quiet=()=>{stop();if(ac){ac.close().catch(()=>{});ac=null;}};
shut.onclick=()=>ftAsk('New Year 2027',()=>{FT.set('newyear',false);setAuto(false);quiet();toast('New Year 2027 is turned off. Turn it on again in 🎛️ Features.','var(--accent)',5000);},()=>{});
/* turned off or on from the Features menu */
let was=true;setInterval(()=>{const now=on();if(now===was)return;was=now;if(!now){setAuto(false);quiet();}else view(false);},400);
setAuto(keep('ai_ny_auto')==='1');
/* after New Year's Day: only the picture at the top, no more fireworks */
const onlyPicture=()=>{if(Date.now()<AFTER||top.classList.contains('ny-only'))return;setAuto(false);view(false);top.classList.add('ny-only');};
onlyPicture();setInterval(onlyPicture,1000);
if(Date.now()<AFTER)show(5);

/* one question on the first visit: "are you ready?" before the New Year, "it has already started" after it */
const ask=()=>{const now=Date.now(),late=now>=AFTER;if(!late&&now>=START)return true;const key=late?'ai_ny_after':'ai_ny_seen';
if(!on()||store.get(key)==='1')return true;
if([...document.querySelectorAll('[aria-modal="true"]')].some(e=>e.getClientRects().length))return false;
store.set(key,'1');
const box=make('div');box.id='nyAsk';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label','New Year 2027');box.setAttribute('data-ft','newyear');
const card=make('div'),h=make('h2','',late?'🎉 2027 has already started!':'🎆 Are you ready for the New Year?'),p=make('p','',late?'These are the last fireworks. The New Year picture stays at the top until 14 January.':'2027 is coming. The countdown is at the top of the page.'),ok=make('button','',late?'OK 🎆':'Yes, I am ready! 🎆');ok.type='button';
ok.onclick=()=>{box.remove();const a=audio(),n=late?8:7;if(a&&a.state!=='running')a.resume().then(()=>show(n)).catch(()=>show(n));else show(n);};
card.append(h,p,ok);box.appendChild(card);document.body.appendChild(box);if(late)show(8);return true;};
const askTimer=setInterval(()=>{if(ask())clearInterval(askTimer);},1500);
})();
