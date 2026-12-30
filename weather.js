/* AI INFORMATION - weather.js
   Weather Scout and the automatic theme.
   Only function declarations: they are called later by app.js (loaded last). */

function wmo(c){const w=WMO[c]||['🌡️','Unknown'];return{i:w[0],t:w[1]};}
function atMode(){let m='off';try{m=localStorage.getItem('ai_v9_autotheme')||'off';}catch(e){}return m==='time'||m==='weather'?m:'off';}
function atIsDay(){
try{if(wxData&&wxData.daily&&wxData.daily.sunrise&&wxData.utc_offset_seconds!=null){const nowL=new Date(Date.now()+wxData.utc_offset_seconds*1000).toISOString().slice(0,16),dayS=nowL.slice(0,10),i=wxData.daily.time.indexOf(dayS);if(i>=0){return wxData.daily.sunrise[i]<=nowL&&nowL<wxData.daily.sunset[i];}}}catch(e){}
try{if(wxData&&wxData.current&&wxData.current.is_day!=null)return wxData.current.is_day===1;}catch(e){}
const h=new Date().getHours();return h>=7&&h<19;}
function atDecide(){const m=atMode(),day=atIsDay(),place=(wxData&&wxLoc&&wxLoc.name)||'';
if(!day)return{light:false,why:'it is night'+(place?' in '+place:'')};
if(m==='weather'&&wxData&&wxData.current){const c=wxData.current;if(c.weather_code>=45)return{light:false,why:'the weather is gloomy ('+wmo(c.weather_code).t.toLowerCase()+')'+(place?' in '+place:'')};if(c.cloud_cover>=90)return{light:false,why:'the sky is heavily clouded'+(place?' in '+place:'')};return{light:true,why:'it is a bright day'+(place?' in '+place:'')};}
return{light:true,why:'it is day'+(place?' in '+place:'')};}
function wxLoad(){
const chip=$('wxChip');
if(!wxLoc||wxLoc.lat==null){wxData=null;if(chip){chip.textContent='📍 Unknown location';chip.title='Unknown location. Open the weather to choose a place.';}if(wxPanelBody&&$('v9Weather')&&$('v9Weather').classList.contains('open'))wxRender();return Promise.resolve();}
const u='https://api.open-meteo.com/v1/forecast?latitude='+wxLoc.lat+'&longitude='+wxLoc.lon+'&current=temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m,is_day&hourly=temperature_2m,precipitation_probability,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_sum,uv_index_max&timezone=auto&forecast_days=7';
return fetch(u).then((r) =>{if(!r.ok)throw new Error('http');return r.json();}).then((j) =>{
wxData=j;const c=j&&j.current,w=c?wmo(c.weather_code):{i:'🌡️',t:'Unknown'};
if(chip&&c){chip.textContent='';chip.appendChild(document.createTextNode(w.i+' '+Math.round(c.temperature_2m)+'°C'));chip.title=wxLoc.name+' · '+w.t;}
try{AI_AUTOTHEME_APPLY();}catch(e){}
if(wxPanelBody&&$('v9Weather')&&$('v9Weather').classList.contains('open'))wxRender();
}).catch(() =>{if(chip)chip.textContent='🌡️ --°';});
}
function wxRender(){
const b=wxPanelBody;b.textContent='';const j=wxData;
const row=el('div','v9-row'),inp=el('input','v9-in');inp.placeholder='Search a city…';inp.setAttribute('aria-label','City');
const list=el('div');
function search(){const q=inp.value.trim();if(q.length<2)return;list.textContent='…';
fetch('https://geocoding-api.open-meteo.com/v1/search?count=6&language='+'en'+'&name='+encodeURIComponent(q)).then((r) =>{return r.json();}).then((d) =>{
list.textContent='';(d.results||[]).forEach((c) =>{const bt=mkBtn(c.name+(c.admin1?', '+c.admin1:'')+', '+(c.country||''),'',() =>{wxLoc={name:c.name,lat:c.latitude,lon:c.longitude,auto:0};jset('ai_wx_loc',wxLoc);logAct('weather','city '+c.name);wxLoad();});bt.style.margin='3px';list.appendChild(bt);});
if(!(d.results||[]).length)list.textContent='No city found';}).catch(() =>{list.textContent='Search unavailable here';});}
inp.onkeydown=function(e){if(e.key==='Enter')search();};row.appendChild(inp);row.appendChild(mkBtn('Search','pri',search));
const msg=el('div','v9-note');msg.id='wxMsg';msg.textContent=wxNote;if(/preview window/.test(wxNote)){const ob=el('button','v9-btn','↗ Open the site in your browser');ob.type='button';ob.style.cssText='display:block;margin-top:8px';ob.onclick=function(){window.open(location.href,'_blank','noopener');};msg.appendChild(ob);}
const locBtn=mkBtn('📍 My location','',() =>{explainLocation(locGo);});
function locGo(){
let done=false,wd=null;
function say(t,keep){if(keep)wxNote=t;msg.textContent=t;}
function use(name,lat,lon,why){wxLoc={name,lat,lon,auto:1};if(wxKeep())jset('ai_wx_loc',wxLoc);say(why||'',true);locBtn.disabled=false;wxLoad();}
function approx(why){
if(API.geo&&API.geo.lat!=null){logAct('weather','approximate location');use((API.geo.city||'Approximate location')+' (approximate)',API.geo.lat,API.geo.lon,why+' Using your approximate location from your network instead.');return;}
say(why+' Trying an approximate location from your network…');
fetch('https://ipwho.is/?fields=success,city,latitude,longitude').then((r) =>{return r.json();}).then((g) =>{
if(!g||!g.success||g.latitude==null)throw 0;logAct('weather','approximate location (ip)');use((g.city||'Approximate location')+' (approximate)',g.latitude,g.longitude,why+' Used an approximate location from your network (city level, found with ipwho.is).');
}).catch(() =>{locBtn.disabled=false;say(why+' Search for your city above instead.',true);});
}
function finish(fn){if(done)return;done=true;clearTimeout(wd);fn();}
locBtn.disabled=true;say('Asking your device for its location… (allow it if the browser asks)');
wd=setTimeout(() =>{finish(() =>{approx('Your browser gave no answer (location may be blocked in this window).'+(embedded?'':' '+how()));if(embedded)openOut();});},11000);
var embedded=false;try{embedded=window.top!==window;}catch(e){embedded=true;}
var ios=/iPhone|iPad|iPod/i.test(navigator.userAgent);
function openOut(){}
function how(){return ios?'On iPhone: Settings → Privacy & Security → Location Services → Safari Websites → While Using, then reload.':'On Android: tap the lock icon in the address bar → Permissions → Location → Allow, then reload.';}
if(!window.isSecureContext){finish(() =>{approx('Phones only allow location on secure (https://) pages, and this page is not secure.');});return;}
if(!navigator.geolocation){finish(() =>{approx('This browser has no location access.');});return;}
try{
navigator.geolocation.getCurrentPosition((p) =>{finish(() =>{logAct('weather','geolocation');use('My location',p.coords.latitude,p.coords.longitude,'Finding your city…');
const la=p.coords.latitude,lo=p.coords.longitude;
fetch('https://api.bigdatacloud.net/data/reverse-geocode-client?localityLanguage=en&latitude='+la+'&longitude='+lo).then((r) =>{return r.json();}).then((g) =>{
const city=g&&(g.city||g.locality||g.principalSubdivision);if(!city)throw 0;const nm=city+(g.countryName?', '+g.countryName:'');
if(wxLoc&&wxLoc.lat===la&&wxLoc.lon===lo){wxLoc={name:nm,lat:la,lon:lo,auto:1};if(wxKeep())jset('ai_wx_loc',wxLoc);}
say('Your location was found automatically: '+nm+' (city name looked up with bigdatacloud.net).',true);try{wxRender();}catch(e){}
}).catch(() =>{say('Location found. The city name could not be looked up.',true);});});},
(e) =>{finish(() =>{approx(e&&e.code===1?(embedded?'This preview window is not allowed to ask for your location, so the browser shows no permission prompt.':'Location permission is blocked for this site. '+how()):'Your device could not provide a location (turn on GPS/Location Services and try again).');if(embedded)openOut();});},{timeout:9000,maximumAge:600000,enableHighAccuracy:false});
}catch(e){finish(() =>{approx('Location is blocked in this window.');});}
}
row.appendChild(locBtn);
b.appendChild(row);b.appendChild(msg);b.appendChild(list);
const kl=el('label','v9-note');kl.style.cssText='display:flex;gap:8px;align-items:flex-start;margin:10px 0;cursor:pointer';const kc=document.createElement('input');kc.type='checkbox';kc.checked=wxKeep();kc.style.marginTop='3px';
kc.onchange=function(){if(kc.checked){store.set('ai_wx_keep','1');if(wxLoc&&wxLoc.lat!=null){jset('ai_wx_loc',wxLoc);}else{msg.textContent='No place yet. Search a city above, or press “My location” and allow the location access.';}}else{store.set('ai_wx_keep','0');if(wxLoc&&wxLoc.auto!==0&&wxLoc.lat!=null)toast('The automatic place will be forgotten when you reload the page','var(--accent)',4000);}};
kl.appendChild(kc);kl.appendChild(el('span','','Remember my automatic place (the one found by “My location”). The weather then loads by itself. If you turn this off, the automatic place stays until you reload the page and is then forgotten.'));b.appendChild(kl);
b.appendChild(el('div','v9-note','A city you choose yourself (search above) is always remembered, with or without this box, until you press “Clear saved place”. Saving needs storage to be allowed in Cookie settings.'));const clr=mkBtn('🗑️ Clear saved place','',() =>{try{localStorage.removeItem('ai_wx_loc');}catch(e){}try{jset('ai_wx_loc',null);localStorage.removeItem('ai_wx_loc');}catch(e){}wxLoc=WX_UNKNOWN;wxData=null;wxLoad();toast('The saved place is cleared','var(--accent)',2500);});clr.style.margin='8px 0';b.appendChild(clr);
if(!wxLoc||wxLoc.lat==null){b.appendChild(el('h3','','Unknown location'));b.appendChild(el('div','v9-note','The place is unknown. Search a city above or press “My location”.'));return;}
if(!j){b.appendChild(el('div','v9-note','Weather is loading, or this viewer cannot reach the weather service.'));return;}
const c=j.current,w=wmo(c.weather_code);
b.appendChild(el('h3','',wxLoc.name));
const big=el('div','wx-big');big.appendChild(el('span','',w.i));big.appendChild(el('span','',Math.round(c.temperature_2m)+'°C'));const d=el('span','',w.t);d.style.cssText='font-size:18px;font-weight:normal';big.appendChild(d);b.appendChild(big);
const g=el('div','wx-grid');
[['Feels like',Math.round(c.apparent_temperature)+'°C'],['Humidity',c.relative_humidity_2m+'%'],['Wind',Math.round(c.wind_speed_10m)+' km/h '+compass(c.wind_direction_10m)],['Pressure',Math.round(c.pressure_msl)+' hPa'],['Cloud cover',c.cloud_cover+'%'],['Precipitation',c.precipitation+' mm'],['Sunrise',(j.daily.sunrise[0]||'').slice(11)],['Sunset',(j.daily.sunset[0]||'').slice(11)],['UV index (max)',j.daily.uv_index_max[0]]].forEach((p) =>{const x=el('div');x.appendChild(el('b','',p[0]));x.appendChild(document.createTextNode(p[1]));g.appendChild(x);});
b.appendChild(g);
b.appendChild(el('b','','Next 24 hours'));const st=el('div','wx-strip'),now=new Date().toISOString().slice(0,13);const start=Math.max(0,j.hourly.time.findIndex((t) =>{return t.slice(0,13)>=now.slice(0,13);}));
for(let i=start;i<start+24&&i<j.hourly.time.length;i++){const x=el('div');x.appendChild(el('div','',j.hourly.time[i].slice(11,16)));x.appendChild(el('div','',wmo(j.hourly.weather_code[i]).i));x.appendChild(el('b','',Math.round(j.hourly.temperature_2m[i])+'°'));x.appendChild(el('div','v9-note','💧'+(j.hourly.precipitation_probability[i]||0)+'%'));st.appendChild(x);}
b.appendChild(st);b.appendChild(el('div','',' '));
b.appendChild(el('b','','7 days'));const dy=el('div','wx-strip');
j.daily.time.forEach((t,i) =>{const x=el('div');x.appendChild(el('div','',new Date(t).toLocaleDateString('en',{weekday:'short'})));x.appendChild(el('div','',wmo(j.daily.weather_code[i]).i));x.appendChild(el('b','',Math.round(j.daily.temperature_2m_max[i])+'° / '+Math.round(j.daily.temperature_2m_min[i])+'°'));x.appendChild(el('div','v9-note','💧'+j.daily.precipitation_sum[i]+' mm'));dy.appendChild(x);});
b.appendChild(dy);
const src=el('div','v9-note');src.appendChild(document.createTextNode('Source: '));const a=el('a','','Open-Meteo.com');a.href='https://open-meteo.com/en/docs';a.target='_blank';a.rel='noopener noreferrer';src.appendChild(a);src.appendChild(document.createTextNode(' · '+'updated '+(c.time||'').replace('T',' ')));src.style.marginTop='14px';b.appendChild(src);
const scoutTxt=function(){const d=j.daily,cc=j.current,t=[];t.push('Now: '+wmo(cc.weather_code).t+', '+Math.round(cc.temperature_2m)+'°C (feels '+Math.round(cc.apparent_temperature)+'°C), wind '+Math.round(cc.wind_speed_10m)+' km/h, humidity '+cc.relative_humidity_2m+'%, rain '+cc.precipitation+' mm.');
for(let k=0;k<3&&d&&k<d.time.length;k++)t.push(d.time[k]+': '+wmo(d.weather_code[k]).t+', '+Math.round(d.temperature_2m_min[k])+'..'+Math.round(d.temperature_2m_max[k])+'°C'+(d.precipitation_sum?', rain '+d.precipitation_sum[k]+' mm':'')+'.');return t.join('\n');};
const scout=aiBlock('🛰️ AI Weather Scout','weather',() =>{return{text:scoutTxt(),extra:{place:wxLoc.name.replace(/\s*\(approximate\)\s*$/i,'')}};},{hint:'AI + location: the AI model takes the place shown above and today\'s numbers, the site searches the internet for news and warnings about that place, and the AI writes a short briefing. Only the place name and these numbers are sent, not your exact coordinates.'});
scout.style.marginTop='14px';b.appendChild(scout);
}
function compass(d){return['N','NE','E','SE','S','SW','W','NW'][Math.round((d%360)/45)%8];}
function wxGeoInit(){}
