/* AI INFORMATION - welcome.js
   welcome screen, tutorial, greeting.
   Only function declarations: they are called later by app.js (loaded last). */

/* ---- welcome (shown once) + greeting ---- */
function hasCookie(n){return document.cookie.split(';').some(function(c){return c.trim().indexOf(n+'=')===0;});}
function greetText(){
var h=new Date().getHours();
if(h>=5&&h<11)return 'Good morning! Have a great day!';
if(h>=11&&h<14)return 'Good day! Welcome!';
if(h>=14&&h<18)return 'Good afternoon! Welcome!';
if(h>=18&&h<23)return 'Good evening! Enjoy your evening!';
return 'Good night! Welcome, you are up late.';
}
function showGreeting(){
var g=$('greetCard');if(!g)return;g.textContent='👋 '+greetText();g.style.display='block';
setTimeout(function(){g.style.display='none';},9000);
}
function welcomeSeen(){return welcomeSession||!!(CONS&&CONS.w);}
function tutorialDone(){welcomeSession=true;if(CONS){CONS.w=1;consSave();}}
function v9WelcomeNext(){tutorialDone();var w=$('v9Welcome');if(w)w.style.display='none';showGreeting();}
function openTutorial(){var w=$('v9Welcome');if(w){w.style.display='flex';tutorialRender('choose');}}
function tutorialTry(mode,index){var actions=[
function(){openPanel('v9Std');},
function(){openScam('url');$('scamLabBar').scrollIntoView({behavior:'smooth',block:'start'});},
function(){openScam('text');$('scamLabBar').scrollIntoView({behavior:'smooth',block:'start'});},
function(){var x=$('fakeFileInput');if(x)x.click();},
function(){$('breakingNewsBar').scrollIntoView({behavior:'smooth',block:'start'});},
function(){openChat();},
function(){openTip();},
function(){openWeekly();},
function(){try{$('feedBar').scrollIntoView({behavior:'smooth',block:'start'});}catch(e){}},
function(){openPanel('v9Tr');},
function(){openPanel('v9Dict');},
function(){openPanel('v9Tools');},
function(){openPanel('v9Weather');},
function(){openPanel('v9Age');},
function(){openPanel('v9A11y');},
function(){openPanel('v9Color');},
function(){try{$('feedBar').scrollIntoView({behavior:'smooth',block:'start'});}catch(e){}},
function(){openPanel('v9Clear');},
function(){openPanel('v9Calc');},
function(){openPanel('v9Remind');},
function(){openPanel('v9Quiz');},
function(){openPanel('v9Lang');},
function(){openPanel('v9Share');},
function(){openPanel('v9Quote');},
function(){var x=$('lowBtn');if(x)x.click();},
function(){try{openFavs();}catch(e){openPanel('v9Favs');}},
function(){openPanel('v9Feat');},
function(){openPanel('v9Beta');},
function(){var bs=document.querySelectorAll('#v9Bar button'),k;for(k=0;k<bs.length;k++)if(/Install/.test(bs[k].textContent)){bs[k].click();return;}toast('Install is not offered by your browser now.','#ffaa00',3500);}
];tutorialDone();var w=$('v9Welcome');if(w)w.style.display='none';try{actions[index]();}catch(e){toast('Open this feature from its section on the page.','#ffaa00',3500);}}
function tutorialRender(page){var w=$('v9Welcome');if(!w)return;w.textContent='';var b=el('div','box');w.appendChild(b);
function btn(label,cls,fn){var x=mkBtn(label,cls,fn);x.style.cssText='width:100%;margin-top:9px;padding:12px;font-size:15px';b.appendChild(x);}
var gh=el('div','gHead');gh.appendChild(el('h2','',page==='choose'?'Welcome to AI INFORMATION':page==='read'?'A guide to the site':'Try the features'));
var gx=el('button','gX','✕');gx.type='button';gx.setAttribute('aria-label','Close the guide');gx.onclick=guideClose;gh.appendChild(gx);b.appendChild(gh);
if(page==='choose'){
b.appendChild(el('p','','Explore a search and safety toolkit with sources, news, media, language and everyday tools. Choose how you want to learn. You can skip now and reopen this guide any time with the ? button.'));
btn('📖 Read the guide','pri',function(){tutorialRender('read');});btn('🖱️ Interactive tour','',function(){tutorialRender('try');});btn('Skip for now','',v9WelcomeNext);
}else if(page==='read'){
b.appendChild(el('p','','A quick map of the site. Results come from public sources and AI models; compare them and check important claims at the original pages.'));
var groups=[
['Search and research','Classic search checks a broad directory of sources. Standard Mode (🔎 button) searches public sources, images and news with filters, AI language detection, relevance for pictures and an AI summary you can expand. You can compare two results, use “For you”, save favorites (⭐) and open Quote context to see the words around a quote. Example: search “renewable energy”, then compare two sources.'],
['Scam Lab and safety','URL Scanner and Text Analyzer check a link or a message. Fake Image Checker looks at picture signals (editing, hidden copy-move areas, photo data). Tools holds the password generator and quick password check, photo location, QR reader, translate from a photo and more. No automated check can guarantee that something is safe.'],
['News and discovery','Breaking news (LIVE RADAR), Trending, the Feed with the AI Finder and the AI summary of the day, the Weekly security report (it prepares itself in the background) and AI Tip. Example: open a headline, then save or share it.'],
['AI Chat and learning','AI Chat answers with open AI models run on the site’s own server and public sources; you can add a picture or a file. It never creates pictures or videos. The Security Quiz gives short lessons. Example: ask a factual question and open the cited source.'],
['Language and everyday tools','Translator, Dictionary, Language, Calculator, Reminders and Weather. Example: translate a short phrase or set a reminder.'],
['Your settings and privacy','The 🎛️ Features button switches whole parts of the site on or off (it asks before turning one off, and most panels also have a 🚫 Turn off button). Accessibility (text size, contrast, motion), the 🎨 Colour button and theme (also automatic), the 🛡️ Content filter, Low data, Quick clear, storage choices and Cookie settings are in the site. Favorites, My functions, Share, Export and a Session file keep your work. Install adds the site as an app.'+(window.AI_BETA?'':' Beta shows where new features are tried first.')]
];groups.forEach(function(g){b.appendChild(el('h3','',g[0]));b.appendChild(el('p','',g[1]));});
b.appendChild(el('p','v9-note','“No warning found” does not mean a link is guaranteed safe. AI answers and summaries can be wrong or incomplete; check the original sources. Nothing is sent for a feature you do not use.'));
btn('Start using the site','pri',v9WelcomeNext);btn('Back','',function(){tutorialRender('choose');});btn('Skip tutorial','',v9WelcomeNext);
}else{
b.appendChild(el('p','','Each card gives a sample use. Press Try to open that feature; the guide will close. Reopen it later with the ? button.'));
var lessons=[
['🔎 Search and compare','Search “climate change” across many sources; in Standard Mode select two results to compare, or try Random comparison.',0],
['🛡️ Check a link','Paste a suspicious URL and review the local and available safety checks.',1],
['📝 Check a message','Paste a suspicious SMS or email and inspect the warning signs.',2],
['🖼️ Check a picture','Choose a picture to inspect editing signals, copy-move areas and photo data.',3],
['📡 Read current news','Browse LIVE RADAR and the feed for recent stories.',4],
['🤖 Ask the helper','Ask a factual question; check the public sources it returns.',5],
['💡 Learn a tip','Open an AI Security, Privacy, Saving Money or Easier Life Digital Tip.',6],
['🛡️ Weekly report','Read the weekly security digest and its linked sources.',7],
['🤖 AI Finder','Open the AI Finder in the Feed: tell the AI what to read and it finds articles for you.',8],
['🌍 Translate','Translate text or a web page.',9],
['📖 Dictionary','Look up a word and its definitions.',10],
['🧰 Tools','Open Tools: password generator and quick password check, photo location, QR reader, translate from a photo, picture background and more.',11],
['🌤️ Weather','The place is “Unknown location” until you choose one. Tick “Remember my place” if you want the site to keep it.',12],
['🛡️ Content filter','Open the 🛡️ button at the top to see how the content filter works. The site does not ask for your age.',13],
['♿️ Accessibility','Set the text size with the bar (50% to 200%) or the A− / A+ buttons, and change contrast and motion.',14],
['🎨 Appearance','Open the 🎨 button at the top to change the accent colour, or use the 🌙 button for the theme. You can also upload your own background picture.',15],
['📰 Feed','Read the latest public posts and news; Auto Loading and the Load more buttons are at the end of the list.',16],
['🧹 Storage and consent','Review storage choices and clear saved data.',17],
['🧮 Calculator','Try a calculation.',18],
['⏰ Reminders','Create a reminder or export it to a calendar.',19],
['🎮 Security quiz','Try a short security knowledge quiz.',20],
['🌐 Language choice','Choose a language for supported parts of the site.',21],
['📤 Share and export','Use the page’s Share or Export controls after a search.',22],
['📶 Low data','Turn Low data on to load text and saved videos only.',24],
['⭐ Favorites','Open your saved sources, links and AI summaries.',25],
['🎛️ Features','Switch whole parts of the site on or off.',26],
['🧪 Beta','See what the Beta version is and open it.',27],
['📲 Install','Add the site to your device as an app (when your browser offers it).',28],
['🔎 Find quote context','Paste any word, phrase or sentence. Search public sources, then inspect readable results for matching wording and surrounding text. Short phrases may be less specific; open the original source for more context.',23]
];lessons.forEach(function(item){if(window.AI_BETA&&item[2]===27)return;var c=el('div','v9-card');c.style.margin='8px 0';c.appendChild(el('b','',item[0]));c.appendChild(el('p','',item[1]));var x=mkBtn('Try this','',function(){tutorialTry('try',item[2]);});x.style.cssText='padding:8px 14px';c.appendChild(x);b.appendChild(c);});
btn('Finish tutorial','pri',v9WelcomeNext);btn('Skip tutorial','',v9WelcomeNext);btn('Back','',function(){tutorialRender('choose');});
}
w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');w.setAttribute('aria-label','Guide');b.scrollTop=0;try{guideScroll(w,b);}catch(e){}}
/* close with the X: first visit = same as Skip (greeting); later visits just close */
function guideClose(){var first=!welcomeSeen();if(first){v9WelcomeNext();return;}tutorialDone();var w=$('v9Welcome');if(w)w.style.display='none';}
/* the page is locked while the guide is open, so the side handle moves the guide and not the page behind it */
function guideLock(){var w=$('v9Welcome');if(!w)return;var open=w.style.display==='flex';
if(open)document.documentElement.style.overflow='hidden';else if(!(typeof V9!=='undefined'&&V9.stack&&V9.stack.length))document.documentElement.style.overflow='';}
/* touch: scroll handle for the guide (same idea as in the panels). Standard = thin always-visible track you hold and drag; Quick = handle while scrolling. */
function guideScroll(w,box){
var touch=false;try{touch=!!(window.matchMedia&&matchMedia('(hover:none) and (pointer:coarse)').matches);}catch(e){}
if(!touch)return;
if(w._gth&&w._gth.parentNode)w._gth.parentNode.removeChild(w._gth);clearInterval(w._git);
var th=document.createElement('div');th.className='phT';th.setAttribute('aria-hidden','true');var i=document.createElement('i'),bb=document.createElement('b');th.appendChild(i);th.appendChild(bb);w.appendChild(th);w._gth=th;box.classList.add('has-ph');
var tm=0,drag=false,last=0;
function std(){try{return sbMode()==='standard';}catch(e){return false;}}
function upd(){var sh=box.scrollHeight,ch=box.clientHeight,need=sh>=ch*1.2;th.style.top=box.offsetTop+'px';th.style.height=ch+'px';th.style.right='auto';th.style.left=(box.offsetLeft+box.offsetWidth-26)+'px';
var mx=Math.max(1,sh-ch),y=Math.min(1,Math.max(0,box.scrollTop/mx));bb.style.transform='translateY('+Math.round(y*(ch-56))+'px)';
th.classList.toggle('std',std());th.classList.toggle('on',need&&(std()||drag||Date.now()-last<3500));}
function go(e){var r=th.getBoundingClientRect(),pp=(e.clientY-r.top-28)/Math.max(1,r.height-56);pp=pp<0?0:pp>1?1:pp;box.scrollTop=pp*(box.scrollHeight-box.clientHeight);upd();}
box.addEventListener('scroll',function(){last=Date.now();upd();clearTimeout(tm);tm=setTimeout(upd,3600);},{passive:true});
th.addEventListener('pointerdown',function(e){drag=true;th.classList.add('drag');try{th.setPointerCapture(e.pointerId);}catch(_){}e.preventDefault();go(e);});
th.addEventListener('pointermove',function(e){if(drag)go(e);});
function end(){if(!drag)return;drag=false;th.classList.remove('drag');last=Date.now();clearTimeout(tm);tm=setTimeout(upd,3600);upd();}
th.addEventListener('pointerup',end);th.addEventListener('pointercancel',end);
w._git=setInterval(function(){if(w.style.display==='flex')upd();},700);upd();}
function buildWelcome(){var w=el('div');w.id='v9Welcome';var header=document.querySelector('.header');if(header&&!$('tutorialBtn')){var help=mkBtn('? Guide','',openTutorial);help.id='tutorialBtn';help.setAttribute('aria-label','Open tutorial');(document.querySelector('.hdr-tools')||header).appendChild(help);}document.body.appendChild(w);tutorialRender('choose');try{new MutationObserver(guideLock).observe(w,{attributes:true,attributeFilter:['style']});}catch(e){}return w;}
/* ---- SHARE ---- */
function shareText(){
var lines=['AI Information'+(currentQuery?' – '+currentQuery:''),''];
if(typeof currentSources!=='undefined'&&currentSources.length){currentSources.slice(0,200).forEach(function(x){lines.push('• '+x.source+': '+x.url);});lines.push('');}
lines.push(location.href);return lines.join('\n');
}
function doShare(){
hideKeyboard();
var body=$('v9ShareBody');body.textContent='';
var mode=store.get('ai_share_mode')||'text';
body.appendChild(el('div','v9-note','Choose what to send:'));
var row=el('div','v9-row'),tb=el('button','v9-tab'+(mode==='text'?' on':''),'📝 As text'),fb=el('button','v9-tab'+(mode==='file'?' on':''),'📎 As a file');
tb.type=fb.type='button';
function setMode(m){mode=m;store.set('ai_share_mode',m);tb.classList.toggle('on',m==='text');fb.classList.toggle('on',m==='file');}
tb.onclick=function(){setMode('text');};fb.onclick=function(){setMode('file');};row.appendChild(tb);row.appendChild(fb);body.appendChild(row);
var ta=el('textarea','v9-in');ta.rows=7;ta.style.width='100%';ta.value=shareText();body.appendChild(ta);
var r2=el('div','v9-row');
r2.appendChild(mkBtn('📲 Share to apps…','pri',function(){
var t=ta.value,nav=navigator;
if(mode==='file'&&nav.canShare){
var f=new File([t],'ai-information.txt',{type:'text/plain'});
if(nav.canShare({files:[f]})){nav.share({files:[f],title:'AI Information'}).then(function(){logAct('share','file');}).catch(function(){});return;}
}
if(nav.share){nav.share({title:'AI Information',text:t,url:location.href}).then(function(){logAct('share','text');}).catch(function(){});return;}
toast('Your browser has no share menu. Use the buttons below.','#ffaa00',4000);
}));
r2.appendChild(mkBtn('🔗 Copy link','',function(){
if(navigator.clipboard)navigator.clipboard.writeText(location.href).then(function(){toast('Link copied');logAct('share','copy link');},function(){toast('Copy failed','#ff4444');});
}));
r2.appendChild(mkBtn('📋 Copy text','',function(){if(navigator.clipboard)navigator.clipboard.writeText(ta.value).then(function(){toast('Copied');});}));
r2.appendChild(mkBtn('⬇️ Download .txt','',function(){saveFile('ai-information-share.txt',ta.value,'text/plain');logAct('share','download');}));
body.appendChild(r2);
body.appendChild(el('div','v9-note','Or open a messenger directly (mobile):'));
var r3=el('div','v9-row'),enc=encodeURIComponent;
[['Viber',function(){return 'viber://forward?text='+enc(ta.value);}],['Messenger',function(){return 'fb-messenger://share/?link='+enc(location.href);}],['WhatsApp',function(){return 'https://wa.me/?text='+enc(ta.value);}],['Telegram',function(){return 'https://t.me/share/url?url='+enc(location.href)+'&text='+enc(ta.value.slice(0,500));}],['Email',function(){return 'mailto:?subject='+enc('AI Information')+'&body='+enc(ta.value);}]].forEach(function(a){
r3.appendChild(mkBtn(a[0],'',function(){window.location.href=a[1]();logAct('share',a[0]);}));});
body.appendChild(r3);
openPanel('v9Share');
}
/* ---- EXPORT NEW INFORMATION ---- */
