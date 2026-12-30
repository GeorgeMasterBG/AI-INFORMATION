/* AI INFORMATION - language.js
   Language panel: site translation (initLang).
   Only function declarations: they are called later by app.js (loaded last). */

function initLang(){
const CODES=('af sq am ar hy as ay az bm eu be bn bho bs bg ca ceb ny zh zh-TW co hr cs da dv doi nl eo et ee fil fi fr fy gl ka de el gn gu ht ha haw he hi hmn hu is ig ilo id ga it ja jv kn kk km rw gom ko kri ku ckb ky lo la lv ln lt lg lb mk mai mg ms ml mt mi mr lus mn my ne no or om ps fa pl pt pa qu ro ru sm sa gd nso sr st sn sd si sk sl so es su sw sv tg ta tt te th ti ts tr tk ak uk ur ug uz vi cy xh yi yo zu '+
'aa ab ae av bi br ce ch cr cu cv gv ho hz ia ie ii ik io iu kg ki kj kl kr ks kv kw li mh na nb nd ng nn nr nv oc oj os pi rm rn sc se sg ss tn to tw ty ve vo wa wo').split(' ');
const RTL={ar:1,he:1,fa:1,ur:1,ps:1,sd:1,yi:1,dv:1,ug:1,ckb:1,ks:1};
const SKIP='script,style,noscript,textarea,input,select,code,pre,svg,[translate=no],.notranslate,#v9Lang,#v9LangBody,#result,#liveBox,#wikiBox,#chatLog,.vd-card,.fd-post,.rl-s,.rl-menu';
let cur=store.get('ai_ui_lang')||'en',cache={},budget=2500,tracked=[],orig=new WeakMap(),applied=new WeakMap(),attrOrig=new WeakMap(),engine=null,busy=false,pend=[],timer=0,obs=null;
function loadCache(c){cache=jget('ai_tr_'+c,{})||{};}
function saveCache(){try{const k=Object.keys(cache);if(k.length>3000)k.slice(0,k.length-3000).forEach((x) =>{delete cache[x];});jset('ai_tr_'+cur,cache);}catch(e){}}
function latin(t){const l=(t.match(/[A-Za-z]/g)||[]).length,o=(t.match(/[^\sA-Za-z0-9.,:;!?'"()\-–—%&\/+*@#$_=<>|\\[\]{}~^`0-9]/g)||[]).length;return l>=2&&l>=o*2;}
function okText(s){s=s.trim();return s.length>=2&&s.length<=480&&latin(s);}
function name(code,inEnglish){try{return new Intl.DisplayNames([inEnglish?'en':code],{type:'language'}).of(code)||code;}catch(e){return code;}}
function collect(root,list){
if(!root)return;
if(root.nodeType===3){if(root.parentElement&&!root.parentElement.closest(SKIP)){const s=orig.has(root)&&applied.get(root)===root.nodeValue?orig.get(root):root.nodeValue;if(okText(s))list.push({n:root,s,cv:root.nodeValue});}return;}
if(root.nodeType!==1||root.closest(SKIP))return;
let w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode(n){const p=n.parentElement;return p&&!p.closest(SKIP)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT;}}),n;
while((n=w.nextNode())){const s2=orig.has(n)&&applied.get(n)===n.nodeValue?orig.get(n):n.nodeValue;if(okText(s2))list.push({n,s:s2,cv:n.nodeValue});}
[].forEach.call((root.matches&&root.matches('[placeholder],[title],[aria-label]')?[root]:[]).concat([].slice.call(root.querySelectorAll('[placeholder],[title],[aria-label]'))),(e) =>{
if(e.closest(SKIP))return;['placeholder','title','aria-label'].forEach((a) =>{const v=e.getAttribute(a);if(!v)return;const o=attrOrig.get(e);const base=o&&o[a]&&o['_'+a]===v?o[a]:v;if(okText(base))list.push({e,a,s:base});});});
}
function tmo(p,ms){return new Promise((res) =>{const t=setTimeout(() =>{res(null);},ms);Promise.resolve(p).then((v) =>{clearTimeout(t);res(v);},() =>{clearTimeout(t);res(null);});});}
function chromeEngine(code){
if(!('Translator' in self))return Promise.resolve(null);
const act=function(){return !!(navigator.userActivation&&navigator.userActivation.isActive);};
return tmo(self.Translator.availability({sourceLanguage:'en',targetLanguage:code}),1200).then((av) =>{
if(av!=='available')return null;
return tmo(self.Translator.create({sourceLanguage:'en',targetLanguage:code}),4000);
}).then((t) =>{
if(!t)return null;
return function(texts){return Promise.all(texts.map((x) =>{return tmo(t.translate(x),15000);}));};
}).catch(() =>{return null;});
}
/* v41: translation straight from the browser (Google web translator, then MyMemory); the site server is only a spare */
function anyTr(texts,from,to){
/* all translations come from our own server (open translation services and AI models), asked 12 texts at a time */
const out=texts.map(() =>{return null;}),chunks=[];for(let c=0;c<texts.length;c+=12)chunks.push(c);
let sq=Promise.resolve();
chunks.forEach((c) =>{sq=sq.then(() =>{return xpost('translate',{from,to,texts:texts.slice(c,c+12),prefer:'ai'},80000).then((j) =>{if(j.engine&&lastSrc.indexOf(j.engine)<0)lastSrc+=(lastSrc?' + ':'')+j.engine;(j.out||[]).forEach((v,k) =>{if(v)out[c+k]=v;});}).catch((e) =>{lastErr=String((e&&e.message)||e);});});});
return sq.then(() =>{if(!out.some(Boolean))throw new Error('no translator could be reached (check the internet connection)');return out;});
}
function serverEngine(code){return function(texts){return anyTr(texts,'en',code);};}
function combine(local,remote){
if(!local)return remote;
return function(texts){return local(texts).then((out) =>{
const miss=[],mi=[];out.forEach((v,i) =>{if(!v||typeof v!=='string'){miss.push(texts[i]);mi.push(i);}});
if(!miss.length)return out;
return remote(miss).then((r) =>{r.forEach((v,j) =>{out[mi[j]]=v;});return out;}).catch(() =>{return out;});
});};
}
var lastErr='',lastSrc='';
function translateTexts(texts,cb){
const res=new Array(texts.length),need=[],idx=[];
texts.forEach((t,i) =>{if(cache[t]){res[i]=cache[t];}else{need.push(t);idx.push(i);}});
if(cb&&need.length<texts.length)cb(res,true);
if(!need.length)return Promise.resolve(res);
if(need.length>budget)return Promise.resolve(res);
budget-=need.length;
const chunks=[];for(let i=0;i<need.length;i+=30)chunks.push(need.slice(i,i+30));
let k=0;
function next(){
if(k>=chunks.length)return Promise.resolve();
const ch=chunks[k],base=k*30;k++;
return engine(ch).then((out) =>{out.forEach((v,j) =>{if(v&&typeof v==='string'){cache[ch[j]]=v;res[idx[base+j]]=v;}});if(cb)cb(res);},(e) =>{lastErr=String(e&&e.message||e||'');}).then(next);
}
return next().then(() =>{saveCache();return res;});
}
function apply(items,res){
items.forEach((it,i) =>{const v=res[i];if(!v)return;
if(it.n){if(!it.n.parentNode||it.n.nodeValue!==it.cv)return;const s=it.n.nodeValue,lead=(s.match(/^\s*/)||[''])[0],trail=(s.match(/\s*$/)||[''])[0];
if(!orig.has(it.n)||applied.get(it.n)!==it.n.nodeValue){orig.set(it.n,it.s);tracked.push(it.n);}
const nv=lead+v+trail;applied.set(it.n,nv);it.n.nodeValue=nv;}
else if(it.e){const o=attrOrig.get(it.e)||{};o[it.a]=it.s;o['_'+it.a]=v;attrOrig.set(it.e,o);tracked.push(it.e);it.e.setAttribute(it.a,v);}
});
}
function pass(root){
if(cur==='en'||!engine)return Promise.resolve();
const items=[];collect(root||document.body,items);
if(!items.length)return Promise.resolve();
const vis=function(it){const e=it.n?it.n.parentElement:it.e;return e&&e.offsetParent!==null?0:1;};items.sort((a,b) =>{return vis(a)-vis(b);});
const uniq=[],seen={};items.forEach((it) =>{if(!seen[it.s]){seen[it.s]=1;uniq.push(it.s);}});
const done={};
function flush(r){const m={};uniq.forEach((u,i) =>{if(r[i]&&!done[u]){m[u]=r[i];done[u]=1;}});apply(items,items.map((it) =>{return m[it.s];}));}
return translateTexts(uniq,flush).then((r) =>{flush(r);});
}
function revert(){
tracked.forEach((x) =>{
if(x.nodeType===3){if(orig.has(x)&&applied.get(x)===x.nodeValue)x.nodeValue=orig.get(x);}
else if(x.nodeType===1){const o=attrOrig.get(x);if(o)['placeholder','title','aria-label'].forEach((a) =>{if(o[a]&&o['_'+a]===x.getAttribute(a))x.setAttribute(a,o[a]);});}
});
tracked=[];
}
function setDir(code){const d=document.documentElement;d.lang=code==='en'?'en':code;d.dir=RTL[code]?'rtl':'ltr';}
function watch(on){
if(obs){obs.disconnect();obs=null;}
if(!on||!window.MutationObserver)return;
obs=new MutationObserver((ms) =>{
ms.forEach((m) =>{
if(m.type==='characterData'){if(applied.get(m.target)!==m.target.nodeValue)pend.push(m.target);}
else m.addedNodes.forEach((n) =>{pend.push(n);});
});
clearTimeout(timer);timer=setTimeout(() =>{const ps=pend;pend=[];if(busy)return;busy=true;
Promise.all(ps.map((n) =>{return pass0(n);})).catch(() =>{}).then(() =>{busy=false;});},350);
});
obs.observe(document.body,{childList:true,subtree:true,characterData:true});
}
function pass0(n){if(n.nodeType===3){const l=[];collect(n,l);if(!l.length)return Promise.resolve();return translateTexts([l[0].s]).then((r) =>{apply(l,[r[0]]);});}return pass(n);}
let revBusy=false,revNote=null;
function revSay(t){if(revNote)revNote.textContent=t;}
/* v123: a second source translates the same texts and an AI model approves one version per text (or writes a better one) */
function aiReview(code){
if(revBusy||code==='en')return;
const done=jget('ai_trv_'+code,{})||{};
const keys=Object.keys(cache).filter((k) =>{return cache[k]&&cache[k]!==k&&!done[k];}).slice(0,36);
if(!keys.length){revSay('AI review: all texts on this page were already checked.');return;}
revBusy=true;revSay('AI review: checking '+keys.length+' texts with a second source…');
let st={checked:0,agreed:0,changed:0,src:{},model:''},i=0;
function next(){
if(i>=keys.length||cur!==code)return Promise.resolve();
const ch=keys.slice(i,i+12);i+=12;
return xpost('review',{from:'en',to:code,used:lastSrc.slice(0,300),items:ch.map((k) =>{return{s:k,t:cache[k]};})},90000).then((j) =>{
st.checked+=j.checked||0;st.agreed+=j.agreed||0;st.model=j.model||st.model;(j.sources||[]).forEach((x) =>{st.src[x]=1;});
(j.out||[]).forEach((v,k) =>{if(v&&typeof v==='string'){cache[ch[k]]=v;st.changed++;}});
ch.forEach((k) =>{done[k]=1;});
}).then(next);
}
next().then(() =>{
jset('ai_trv_'+code,done);saveCache();
if(st.changed&&cur===code){watch(false);revert();return pass(document.body).then(() =>{watch(true);});}
}).then(() =>{
revSay('AI review: '+st.checked+' texts checked'+(Object.keys(st.src).length?' against '+Object.keys(st.src).join(', '):'')+'; '+st.agreed+' agreed, '+st.changed+' improved'+(st.model?' by '+st.model:'')+'.');
if(st.changed)toast('🤖 AI improved '+st.changed+' translations','var(--accent)',3000);
}).catch((e) =>{revSay('AI review is not available right now ('+String((e&&e.message)||e).slice(0,60)+'). The translation above is unchanged.');}).then(() =>{revBusy=false;});
}
function setLang(code,quiet){
if(code==='en'){watch(false);revert();cur='en';store.set('ai_ui_lang','en');setDir('en');cache={};updBtn();if(!quiet)toast('Language: English');return Promise.resolve(true);}
lastErr='';
return (Promise.resolve(cur!=='en'?(watch(false),revert()):0)).then(() =>{loadCache(code);cur=code;return chromeEngine(code);}).then((ce) =>{
lastSrc=ce?'Chrome on-device translator':'';engine=combine(ce,serverEngine(code));
if(!quiet)toast('Translating to '+name(code,true)+'… this can take a while, please wait.','var(--accent)',6000);
watch(false);
return pass(document.body);
}).then(() =>{
const any=tracked.length>0;
if(!any&&!quiet){toast('This language could not be translated'+(lastErr?' ('+lastErr.slice(0,80)+')':'')+'. Try another language or try again later.','#ffaa00');cur='en';store.set('ai_ui_lang','en');setDir('en');updBtn();return false;}
store.set('ai_ui_lang',code);setDir(code);watch(true);updBtn();if(!quiet)toast('✓ '+name(code)+(lastSrc?' · '+lastSrc.slice(0,90):''),'var(--accent)',4500);setTimeout(() =>{aiReview(code);},1500);return true;
}).catch((e) =>{revert();cur='en';store.set('ai_ui_lang','en');setDir('en');updBtn();if(!quiet)toast('Translation failed. Check the internet connection and try again.','#ffaa00');return false;});
}
const body=mkPanel('v9Lang','🌐 Language');
body.parentNode.id='v9Lang';
const lw=el('div','v9-card');lw.style.cssText+=';border-color:#ffaa00;background:rgba(255,170,0,.08)';
lw.appendChild(el('b','','⚠️ Please note'));lw.appendChild(el('div','v9-note','⏳ Translating the whole site can take some time, from several seconds to a minute or more, because it is done by free services and AI models. The visible part is translated first. Please wait and do not close the page.'));lw.appendChild(el('div','v9-note','⚠️ The translation does not always succeed. It can be delayed, and sometimes you need to press the language again for it to translate successfully.'));
lw.appendChild(el('div','v9-note','Your language may have much longer words than English, so some buttons, icons and animations may not fit or may look cramped. Also, not everything can always be translated: some texts, names, web results and video titles stay in their original language.'));
body.appendChild(lw);
body.appendChild(el('div','v9-note','Choose the language of the site. The text is machine-translated and may contain mistakes. Your own text, web results and video titles are not changed.'));
const SRC22=['Chrome on-device translator (your browser)', 'LibreTranslate via our server (libretranslate.de)', 'LibreTranslate via our server (translate.terraprint.co)', 'LibreTranslate via our server (lt.vern.cc)', 'LibreTranslate via our server (translate.fedilab.app)', 'LibreTranslate via our server (translate.argosopentech.com)', 'LibreTranslate via our server (libretranslate.eownerdead.dedyn.io)', 'LibreTranslate via our server (translate.flossboxin.org.in)', 'LibreTranslate via our server (lt.blitzw.in)', 'LibreTranslate via our server (translate.cutie.dedyn.io)', 'Apertium via our server (apertium.org)', 'MyMemory via our server', 'AI m2m100 (Cloudflare Workers AI)', 'AI Gemma 4', 'AI Llama 3.1', 'AI Llama 3.2', 'AI Granite 4', 'AI Llama 4 Scout', 'AI GPT-OSS 20B', 'AI GPT-OSS 120B'];
const dt=document.createElement('details');dt.style.margin='8px 0';const dsm=document.createElement('summary');dsm.textContent=SRC22.length+' translation sources (tap to see)';dsm.style.cursor='pointer';dt.appendChild(dsm);const dol=document.createElement('ol');dol.style.cssText='margin:6px 0 0 18px;padding:0;font-size:12px;line-height:1.5';SRC22.forEach((x) =>{dol.appendChild(el('li','',x));});dt.appendChild(dol);dt.appendChild(el('div','v9-note','They are tried in this order. A source that does not answer is skipped for a few minutes. Some of them are free public services that may be busy or unavailable at times.'));body.appendChild(dt);
revNote=el('div','v9-note','AI review: after a language is chosen, a second source translates the same texts and an AI model approves one version of each text (or writes a better one). It runs in the background.');body.appendChild(revNote);
const q=el('input','v9-in');q.placeholder='Search a language…';q.setAttribute('aria-label','Search language');q.setAttribute('translate','no');q.style.marginBottom='10px';body.appendChild(q);
const list=el('div');body.appendChild(list);
let rows=null;
function build(){
rows=[{c:'en',n:'English (original)',e:'English'}].concat(CODES.map((c) =>{return{c,n:name(c),e:name(c,true)};}).filter((r) =>{return r.n&&r.e&&r.e!==r.c||/^(zh|hmn|ckb)/.test(r.c);}).sort((a,b) =>{return a.e.localeCompare(b.e);}));
}
function show(f){
f=(f||'').toLowerCase();list.textContent='';
if(!rows)build();
rows.forEach((r) =>{
if(f&&(r.n+' '+r.e+' '+r.c).toLowerCase().indexOf(f)===-1)return;
const b=el('button','',r.n+(r.n!==r.e&&r.c!=='en'?'  ·  '+r.e:''));b.type='button';b.setAttribute('translate','no');b.lang=r.c;
b.style.cssText='display:block;width:100%;text-align:start;padding:11px 12px;margin:5px 0;background:var(--bg2);color:var(--text);border:1.5px solid '+(r.c===cur?'var(--accent)':'var(--border2)')+';border-radius:10px;font-size:15px;cursor:pointer';
if(r.c===cur)b.style.background='var(--bg3)';
b.onclick=function(){closePanel('v9Lang');setLang(r.c).then((ok) =>{show(q.value);if(ok&&r.c!=='en')setTimeout(() =>{toast('⚠️ Some words may be too long for the buttons, and not everything can be translated.','#ffaa00',5000);},900);});};
list.appendChild(b);
});
if(!list.childNodes.length)list.appendChild(el('div','v9-note','No language found.'));
}
q.addEventListener('input',() =>{show(q.value);});

/* ---- v40: Translator panel (text + websites) ---- */
const trP=mkPanel('v9Tr','🌍 Translator');trP.parentNode.id='v9Tr';
const trTab=el('div');trTab.style.cssText='display:flex;gap:8px;margin-bottom:12px';
const tText=mkBtn('✍️ Text','pri'),tSite=mkBtn('🌐 Website','');
trTab.appendChild(tText);trTab.appendChild(tSite);trP.appendChild(trTab);
function optName(r){return r.c==='en'?'English':r.n+(r.n!==r.e?'  ·  '+r.e:'');}
function langSel(auto,def){
const sel=el('select','v9-in');sel.setAttribute('translate','no');if(!rows)build();
if(auto){const o0=document.createElement('option');o0.value='auto';o0.textContent='Auto-detect';sel.appendChild(o0);}
rows.forEach((r) =>{const o=document.createElement('option');o.value=r.c;o.textContent=optName(r);sel.appendChild(o);});
sel.value=def;if(sel.value!==def)sel.value=auto?'auto':'en';return sel;}
const navL=(navigator.language||'en').toLowerCase().split('-')[0];
const defTo=store.get('ai_trl_to')||(navL!=='en'?navL:'bg');
function split(t,max){let out=[],pi=0;String(t||'').replace(/\r/g,'').split(/\n/).forEach((p) =>{p=p.trim();if(!p){pi++;return;}
while(p.length>max){let cut=Math.max(p.lastIndexOf('. ',max),p.lastIndexOf('? ',max),p.lastIndexOf('! ',max),p.lastIndexOf('。',max));if(cut<max*0.4)cut=p.lastIndexOf(' ',max);if(cut<1)cut=max;out.push({t:p.slice(0,cut+1).trim(),p:pi});p=p.slice(cut+1).trim();}
if(p)out.push({t:p,p:pi});pi++;});return out;}
function trErr(e){const m=String(e&&e.message||e||'');return /needs-server/.test(m)?'No translator could be reached. Check the internet connection.':/timeout|abort/i.test(m)?'The translation took too long. Try a shorter text.':'Translation failed: '+m.slice(0,120);}
function runTr(pieces,from,to,onProg){
let out=new Array(pieces.length),k=0;
function next(){
if(k>=pieces.length)return Promise.resolve(out);
const a=k,batch=pieces.slice(k,k+30);k+=30;
return anyTr(batch.map((x) =>{return x.t;}),from,to).then((o) =>{
o.forEach((v,i) =>{out[a+i]=v||batch[i].t;});if(onProg)onProg(out);return next();});
}
return next();
}
function joinOut(pieces,out){let s='',lp=-1;pieces.forEach((p,i) =>{if(lp!==-1)s+=(p.p!==lp?'\n':' ');s+=out[i]||p.t;lp=p.p;});return s;}
function outBox(){const b=el('div');b.setAttribute('translate','no');b.className='notranslate';b.style.cssText='white-space:pre-wrap;word-break:break-word;background:var(--bg2);border:1.5px solid var(--border2);border-radius:10px;padding:12px;margin-top:10px;min-height:48px;display:none;line-height:1.55';return b;}
function dirOf(b,code){b.dir=RTL[code]?'rtl':'ltr';b.lang=code;}
/* text tab */
const pText=el('div');
const fromS=langSel(true,'auto'),toS=langSel(false,defTo);
const lr=el('div');lr.style.cssText='display:flex;gap:6px;align-items:center;margin-bottom:8px';
const sw=mkBtn('⇄','',() =>{const f=fromS.value,t=toS.value;if(f==='auto')return;fromS.value=t;toS.value=f;});sw.setAttribute('aria-label','Swap languages');sw.style.flex='0 0 auto';
fromS.style.flex='1';toS.style.flex='1';fromS.style.minWidth='0';toS.style.minWidth='0';
lr.appendChild(fromS);lr.appendChild(sw);lr.appendChild(toS);pText.appendChild(lr);
const ta=el('textarea','v9-in');ta.rows=5;ta.maxLength=5000;ta.placeholder='Type or paste text to translate…';ta.setAttribute('aria-label','Text to translate');ta.style.cssText='width:100%;resize:vertical;margin-bottom:8px';pText.appendChild(ta);
const go=mkBtn('Translate','pri',doText);go.style.width='100%';pText.appendChild(go);
const ob=outBox();pText.appendChild(ob);
const cp=mkBtn('📋 Copy','',() =>{try{navigator.clipboard.writeText(ob.textContent).then(() =>{toast('Copied','var(--accent)');});}catch(e){}});cp.style.cssText='margin-top:8px;display:none';pText.appendChild(cp);
function doText(){
const t=ta.value.trim();if(!t){ta.focus();return;}
const from=fromS.value,to=toS.value;if(from===to){toast('Choose two different languages','#ffaa00');return;}
store.set('ai_trl_to',to);go.disabled=true;go.textContent='Translating…';ob.style.display='block';dirOf(ob,to);ob.textContent='…';cp.style.display='none';
const pcs=split(t,800);
runTr(pcs,from,to,(o) =>{ob.textContent=joinOut(pcs,o);}).then((o) =>{ob.textContent=joinOut(pcs,o);cp.style.display='';}).catch((e) =>{ob.textContent=trErr(e);}).then(() =>{go.disabled=false;go.textContent='Translate';});
}
ta.addEventListener('keydown',(e) =>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();doText();}});
function langEn(c){if(!rows)build();const r=rows.filter((x) =>{return x.c===c;})[0];return r?r.e:'English';}
pText.appendChild(aiBlock('🤖 Translate with AI','translate_text',() =>{const t=ta.value.trim();if(!t){ta.focus();return 'Type or paste some text first.';}return{text:t.slice(0,5000),extra:{to:langEn(toS.value)}};},{hint:'Optional: an AI model translates instead of the free web translators. It can sound more natural, but it can also be wrong.'}));
trP.appendChild(pText);
/* website tab */
const pSite=el('div');pSite.style.display='none';
const ui=el('input','v9-in');ui.type='url';ui.placeholder='https://example.com/article';ui.setAttribute('aria-label','Web address');ui.setAttribute('autocapitalize','none');ui.setAttribute('autocorrect','off');ui.spellcheck=false;ui.style.cssText='width:100%;margin-bottom:8px';
const toS2=langSel(false,defTo);toS2.style.cssText='width:100%;margin-bottom:8px';toS2.setAttribute('aria-label','Translate into');
const go2=mkBtn('Translate the page','pri',doSite);go2.style.width='100%';
const st2=el('div','v9-note','');st2.style.margin='8px 0';
const ob2=outBox();
const lnk=el('div');lnk.style.marginTop='10px';
const aiL=el('label','v9-note');aiL.style.cssText='display:flex;gap:8px;align-items:center;margin:0 0 8px;cursor:pointer';const aiOn=document.createElement('input');aiOn.type='checkbox';aiOn.checked=jget('ai_v9_trsite_ai',true)!==false;aiOn.onchange=function(){jset('ai_v9_trsite_ai',aiOn.checked);};aiL.appendChild(aiOn);aiL.appendChild(document.createTextNode('🤖 AI manages the whole page: it reads the text and an AI model translates it (turn off to use the free web translators)'));
const aiM=mkModelRow();aiM.style.margin='0 0 8px';
pSite.appendChild(ui);pSite.appendChild(toS2);pSite.appendChild(aiL);pSite.appendChild(aiM);pSite.appendChild(go2);pSite.appendChild(st2);pSite.appendChild(ob2);pSite.appendChild(lnk);
pSite.appendChild(el('div','v9-note','The page text is read by a free text reader (the first part of long pages) and machine-translated by a free web translator. It may contain mistakes. Pages that need a login or block readers cannot be read.'));
trP.appendChild(pSite);
function readSite(u){
return apiFetch('https://r.jina.ai/'+u,{timeout:25000,headers:{Accept:'text/plain'}}).then((r) =>{if(!r.ok)throw new Error('http '+r.status);return r.text();}).then((t) =>{
const title=(/^Title:\s*(.+)$/m.exec(t)||[])[1]||'';
const body=t.replace(/^[\s\S]*?Markdown Content:\s*/,'').replace(/!\[[^\]]*\]\([^)]*\)/g,'').replace(/\[([^\]]*)\]\([^)]*\)/g,'$1').replace(/[#*_`>|]+/g,' ').replace(/[ \t]+/g,' ').replace(/\n\s*\n+/g,'\n').trim().slice(0,9000);
if(body.length<80)throw new Error('empty');
return{title,text:body,url:u,via:'reader'};
}).catch(() =>{return xget('article',{url:u},45000);});
}
function doSite(){
let u=ui.value.trim();if(!u){ui.focus();return;}
if(!/^https?:\/\//i.test(u))u='https://'+u;
const to=toS2.value;store.set('ai_trl_to',to);
go2.disabled=true;go2.textContent='Reading the page…';st2.textContent='';ob2.style.display='none';lnk.textContent='';
readSite(u).then((j) =>{
const title=j.title||'',text=String(j.text||'');
if(text.length<20)throw new Error('The page has no readable text.');
if(aiOn.checked){
go2.textContent='AI is translating…';st2.textContent='Read: '+(title||j.url)+'. The AI model is translating…';ob2.style.display='block';dirOf(ob2,to);ob2.textContent='…';
const lnk0=function(){lnk.textContent='';const a=el('a','v9-open','Open the original page ↗');a.href=safeUrl(j.url||u);a.target='_blank';a.rel='noopener noreferrer';lnk.appendChild(a);};
return aiAsk('translate_site',{text:(title?title+'\n':'')+text,extra:{to:langEn(to)}}).then((res) =>{
ob2.textContent=res.answer;st2.textContent='🤖 Translated by an AI model ('+aiShort(res.model)+'). It can be wrong.';lnk0();
const ot=mkBtn('🔁 Translate with another model','',() =>{const nx=AI_ALL[(AI_ALL.indexOf(res.model)+1)%AI_ALL.length];jset('ai_v9_model',nx);doSite();});ot.style.marginTop='8px';lnk.appendChild(document.createElement('br'));lnk.appendChild(ot);
}).catch((e) =>{
st2.textContent='The AI model could not translate ('+String((e&&e.message)||e).slice(0,100)+'). Using the free web translators instead…';
const pcs0=split((title?title+'\n':'')+text,700).slice(0,40);dirOf(ob2,to);
return runTr(pcs0,'auto',to,(o) =>{ob2.textContent=joinOut(pcs0,o);}).then((o) =>{ob2.textContent=joinOut(pcs0,o);lnk0();});
});
}
const pcs=split((title?title+'\n':'')+text,700).slice(0,40);
go2.textContent='Translating…';st2.textContent='Read: '+(title||j.url)+(j.via&&j.via!=='page'?' (from '+(j.via==='archive'?'a saved copy':'a text reader')+')':'');
ob2.style.display='block';dirOf(ob2,to);ob2.textContent='…';
return runTr(pcs,'auto',to,(o) =>{ob2.textContent=joinOut(pcs,o);}).then((o) =>{ob2.textContent=joinOut(pcs,o);
const a=el('a','v9-open','Open the original page ↗');a.href=safeUrl(j.url||u);a.target='_blank';a.rel='noopener noreferrer';lnk.appendChild(a);
});
}).catch((e) =>{ob2.style.display='none';st2.textContent=/needs-server/.test(String(e&&e.message))?trErr(e):(/^Translation failed|The page/.test(String(e&&e.message))?e.message:'Could not read or translate this page: '+String(e&&e.message||e).slice(0,140));
const g=el('a','v9-open','Open it in Google Translate ↗');g.href='https://translate.google.com/translate?sl=auto&tl='+encodeURIComponent(to)+'&u='+encodeURIComponent(u);g.target='_blank';g.rel='noopener noreferrer';lnk.textContent='';lnk.appendChild(g);
}).then(() =>{go2.disabled=false;go2.textContent='Translate the page';});
}
ui.addEventListener('keydown',(e) =>{if(e.key==='Enter'){e.preventDefault();doSite();}});
function tabTo(site){pText.style.display=site?'none':'';pSite.style.display=site?'':'none';tText.className='v9-btn'+(site?'':' pri');tSite.className='v9-btn'+(site?' pri':'');}
tText.onclick=function(){tabTo(false);};tSite.onclick=function(){tabTo(true);};
const trBtn=mkBtn('🌍 Translator','',() =>{openPanel('v9Tr');});trBtn.setAttribute('translate','no');
window.AI_TR={open(url){openPanel('v9Tr');if(url){tabTo(true);ui.value=url;doSite();}}};
var btn=mkBtn('🌐 Language','',() =>{openPanel('v9Lang');show(q.value);});
function updBtn(){btn.textContent='🌐 '+(cur==='en'?'Language':name(cur));btn.setAttribute('translate','no');}
btn.setAttribute('translate','no');
const bar=$('v9Bar');if(bar){bar.appendChild(trBtn);bar.appendChild(btn);}
updBtn();
window.AI_LANG={get(){return cur;},set:setLang};
if(cur!=='en'){setTimeout(() =>{setLang(cur,true).then((ok) =>{if(!ok){cur='en';store.set('ai_ui_lang','en');}});},900);}
}
