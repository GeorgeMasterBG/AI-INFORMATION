/* AI INFORMATION - tools.js
   Tools: password generator, PDF details, photo location, QR, translate from photo, calculator, colours, age, clear data.
   Only function declarations: they are called later by app.js (loaded last). */

function initTools(){
const body=mkPanel('v9Tools','🧰 Tools');
const tabs=el('div','v9-row'),pane=el('div');pane.style.marginTop='14px';
body.appendChild(tabs);body.appendChild(pane);
let cur='';
function tab(id,label,fn){var b=mkBtn(label,'',() =>{cur=id;[].forEach.call(tabs.children,(x) =>{x.classList.remove('on');x.setAttribute('aria-pressed','false');});b.classList.add('on');b.setAttribute('aria-pressed','true');pane.textContent='';fn(pane);});b.setAttribute('aria-pressed','false');tabs.appendChild(b);return b;}
function field(){const i=document.createElement('input');i.style.cssText='width:100%;box-sizing:border-box;padding:12px;background:var(--bg2);border:1px solid var(--border2);border-radius:10px;color:var(--text);font-size:15px';return i;}
function note(t){const n=el('div','v9-note',t);n.style.marginTop='10px';return n;}
// ---------- 1. password generator ----------
function gen(p){
const sets={lower:'abcdefghijkmnopqrstuvwxyz',upper:'ABCDEFGHJKLMNPQRSTUVWXYZ',digits:'23456789',symbols:'!@#$%^&*()-_=+[]{};:,.?'};
const full={lower:'abcdefghijklmnopqrstuvwxyz',upper:'ABCDEFGHIJKLMNOPQRSTUVWXYZ',digits:'0123456789',symbols:sets.symbols};
let opt={lower:true,upper:true,digits:true,symbols:true,clear:true},len=20;
const out=el('div','');out.style.cssText='font-family:monospace;font-size:17px;word-break:break-all;background:var(--bg3);border:1px solid var(--border2);border-radius:10px;padding:14px;min-height:24px';
out.setAttribute('aria-live','polite');
const meta=el('div','v9-note','');meta.style.marginTop='8px';
function rnd(n){const lim=Math.floor(4294967296/n)*n,a=new Uint32Array(1);do{crypto.getRandomValues(a);}while(a[0]>=lim);return a[0]%n;}
function make(){
const src=opt.clear?sets:full,pools=['lower','upper','digits','symbols'].filter((k) =>{return opt[k];});
if(!pools.length){out.textContent='Choose at least one kind of character.';meta.textContent='';return;}
const all=pools.map((k) =>{return src[k];}).join(''),chars=[];
pools.forEach((k) =>{chars.push(src[k].charAt(rnd(src[k].length)));});
while(chars.length<len)chars.push(all.charAt(rnd(all.length)));
for(let i=chars.length-1;i>0;i--){const j=rnd(i+1),t=chars[i];chars[i]=chars[j];chars[j]=t;}
out.textContent=chars.join('');
const bits=Math.round(len*Math.log(all.length)/Math.LN2);
meta.textContent=bits+' bits of randomness · '+(bits>=100?'excellent':bits>=75?'strong':bits>=55?'okay':'weak');
}
const lr=el('div','');lr.style.cssText='display:flex;align-items:center;gap:10px;margin:12px 0';
const ll=el('label','','Length: '+len);const sl=document.createElement('input');sl.type='range';sl.min=8;sl.max=64;sl.value=len;sl.style.flex='1';sl.setAttribute('aria-label','Password length');
sl.oninput=function(){len=Number(sl.value);ll.textContent='Length: '+len;make();};lr.appendChild(ll);lr.appendChild(sl);
const row=el('div','');row.style.cssText='display:flex;flex-wrap:wrap;gap:12px;margin-bottom:12px';
[['lower','a-z'],['upper','A-Z'],['digits','0-9'],['symbols','!@#'],['clear','No look-alikes (0/O, 1/l)']].forEach((o) =>{
const l=el('label','');l.style.cssText='display:flex;align-items:center;gap:6px;font-size:13px';const c=document.createElement('input');c.type='checkbox';c.checked=opt[o[0]];c.onchange=function(){opt[o[0]]=c.checked;make();};l.appendChild(c);l.appendChild(document.createTextNode(o[1]));row.appendChild(l);});
const br=el('div','v9-row');
br.appendChild(mkBtn('↻ New','',make));
br.appendChild(mkBtn('⧉ Copy','',() =>{const t=out.textContent;if(!t||/^Choose/.test(t))return;if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(() =>{toast('Copied');},() =>{toast('Could not copy. Select the text and copy it.','#ff4444');});else toast('Could not copy. Select the text and copy it.','#ff4444');}));
p.appendChild(out);p.appendChild(meta);p.appendChild(lr);p.appendChild(row);p.appendChild(br);
const pwBox=el('div','v9-card');pwBox.style.cssText='margin:10px 0;padding:10px';p.appendChild(pwBox);
pwBox.appendChild(el('b','','🔎 Rate my password with AI'));
pwBox.appendChild(el('div','v9-note','Type a password to rate. The password itself is never sent: only its length and shape (how many lowercase, uppercase, digits, symbols, repeats and simple sequences) go to the AI. A stronger one is then made in your browser.'));
const pwi=document.createElement('input');pwi.type='password';pwi.autocomplete='off';pwi.setAttribute('aria-label','Password to rate');pwi.style.cssText='flex:1;min-width:0;padding:8px';const pwRow=el('div','');pwRow.style.cssText='display:flex;gap:6px;align-items:center;margin-top:8px';pwRow.appendChild(pwi);const eye=el('button','v9-btn','👁');eye.type='button';eye.setAttribute('aria-label','Show the password');eye.setAttribute('aria-pressed','false');eye.title='Show / hide what you typed';eye.onclick=function(){const s=pwi.type==='password';pwi.type=s?'text':'password';eye.textContent=s?'🙈':'👁';eye.setAttribute('aria-label',s?'Hide the password':'Show the password');eye.setAttribute('aria-pressed',s?'true':'false');};pwRow.appendChild(eye);pwBox.appendChild(pwRow);
const pwLoc=el('div','v9-note');pwLoc.setAttribute('aria-live','polite');pwLoc.style.marginTop='6px';pwBox.appendChild(pwLoc);
pwi.addEventListener('input',() =>{const w=pwi.value;pwLoc.textContent='';if(!w)return;
try{if(typeof FASTLAB==='undefined'||!FASTLAB.ex||!FASTLAB.pw)return;const r=FASTLAB.pw(w),b=Math.round(r.bits);
const lab=b<28?'very weak':b<40?'weak':b<60?'fair':b<80?'strong':'very strong';
const why=[];if(r.flags&1)why.push('contains a very common word or number');if(r.flags&2)why.push('has simple sequences');if(r.flags&4)why.push('has repeated characters');if(r.flags&8)why.push('only digits');if(r.flags&16)why.push('only letters');if(r.flags&32)why.push('shorter than 8 characters');if(r.flags&64)why.push('looks like ordinary words, which are easier to guess than random letters');
pwLoc.textContent='Quick check in your browser (nothing is sent): about '+b+' bits, '+lab+(why.length?' — '+why.join('; ')+'.':'.')+' This is a rough estimate. It cannot know if the password was leaked.';}catch(e){}});
function pwShape(w){const c={lower:0,upper:0,digit:0,symbol:0};for(let i=0;i<w.length;i++){const ch=w[i];if(/[a-z]/.test(ch))c.lower++;else if(/[A-Z]/.test(ch))c.upper++;else if(/[0-9]/.test(ch))c.digit++;else c.symbol++;}
let rp=0,seq=0;for(let j=1;j<w.length;j++){if(w[j]===w[j-1])rp++;if(Math.abs(w.charCodeAt(j)-w.charCodeAt(j-1))===1)seq++;}
const uniq=new Set(w.split('')).size;const m=w.slice(0,64).replace(/[a-z]/g,'l').replace(/[A-Z]/g,'U').replace(/[0-9]/g,'d').replace(/[^lUd]/g,'s');
return 'Length: '+w.length+'. Lowercase: '+c.lower+', uppercase: '+c.upper+', digits: '+c.digit+', symbols: '+c.symbol+'. Distinct characters: '+uniq+'. Repeated neighbours: '+rp+'. Neighbouring sequence steps: '+seq+'. Shape (l=lowercase, U=uppercase, d=digit, s=symbol): '+m+'. Starts with an uppercase letter: '+(/^[A-Z]/.test(w)?'yes':'no')+'. Ends with digits: '+(/[0-9]+$/.test(w)?'yes':'no')+'.';}
const pwOut=el('div','');
pwBox.appendChild(aiBlock('🔎 Rate with AI','pw_rate',() =>{const w=pwi.value;if(!w)return 'Type a password first.';return{text:pwShape(w)};},{hint:'AI mode: only the shape described above is sent, never the password. The AI cannot know if it was leaked or is a common word; never reuse a password you rate here.',render(out,res,redraw){aiRiskRender(out,res,redraw);const b=mkBtn('✨ Make a stronger one for me','pri',() =>{let cs='abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!@#$%^&*-_=+',o='';for(let i=0;i<18;i++)o+=cs[rnd(cs.length)];pwOut.textContent='';const t=el('div','');t.style.cssText='font-family:monospace;word-break:break-all;margin:8px 0';t.textContent=o;pwOut.appendChild(t);pwOut.appendChild(mkBtn('⧉ Copy','',() =>{if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(o).then(() =>{toast('Copied');},() =>{toast('Could not copy. Select it by hand.');});}));pwOut.appendChild(el('div','v9-note','Made in your browser with the secure random generator (18 characters). Save it in a password manager.'));});b.type='button';out.appendChild(b);}}));
pwBox.appendChild(pwOut);
p.appendChild(aiBlock('🤖 Ask AI for memorable passphrases','passphrase',() =>{return{text:'Make five passphrases.'};},{hint:'AI mode: nothing about your passwords is sent. The AI only writes example passphrases from common words. AI text is not truly random, so for important accounts use the generator above.'}));
p.appendChild(note('Made in your browser with the secure random generator. Nothing is sent or saved anywhere. Use a different password for every account and keep them in a password manager.'));
make();
}
// ---------- 3. PDF metadata ----------
function pdfStr(raw){
let s;
if(raw.charAt(0)==='('){
s=raw.slice(1,-1).replace(/\\([nrtbf()\\]|[0-7]{1,3}|\r?\n)/g,(m,c) =>{if(c==='n')return'\n';if(c==='r')return'\r';if(c==='t')return'\t';if(c==='b')return'\b';if(c==='f')return'\f';if(/^[0-7]/.test(c))return String.fromCharCode(parseInt(c,8)&255);if(/^\r?\n$/.test(c))return'';return c;});
}else{
let h=raw.slice(1,-1).replace(/\s+/g,'');if(h.length%2)h+='0';s='';for(let i=0;i<h.length;i+=2)s+=String.fromCharCode(parseInt(h.slice(i,i+2),16));
}
if(s.charCodeAt(0)===254&&s.charCodeAt(1)===255){let o='';for(let k=2;k+1<s.length;k+=2)o+=String.fromCharCode((s.charCodeAt(k)<<8)|s.charCodeAt(k+1));return o;}
return s;
}
function pdfDate(v){const m=/^D:(\d{4})(\d\d)?(\d\d)?(\d\d)?(\d\d)?(\d\d)?/.exec(v);if(!m)return v;return m[1]+'-'+(m[2]||'01')+'-'+(m[3]||'01')+(m[4]?' '+m[4]+':'+(m[5]||'00'):'');}
function inspectPdf(txt,size){
const info={},keys=['Title','Author','Subject','Keywords','Creator','Producer','CreationDate','ModDate'];
let re=/\/(Title|Author|Subject|Keywords|Creator|Producer|CreationDate|ModDate)\s*(\((?:\\[\s\S]|[^\\)])*\)|<[0-9A-Fa-f\s]*>)/g,m;
while((m=re.exec(txt)))info[m[1]]=pdfStr(m[2]);   // the last one wins (edits are appended)
const xmp=function(tag){const r=new RegExp('<'+tag+'[^>]*>([\\s\\S]{0,400}?)</'+tag+'>').exec(txt);return r?r[1].replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim():'';};
const x={creatorTool:xmp('xmp:CreatorTool'),producer:xmp('pdf:Producer'),author:xmp('dc:creator'),created:xmp('xmp:CreateDate'),modified:xmp('xmp:ModifyDate')};
const flags=[];
if(/\/(JavaScript|JS)\b/.test(txt))flags.push(['high','Contains JavaScript','PDF scripts can run actions when opened. Only open this from a source you trust.']);
if(/\/Launch\b/.test(txt))flags.push(['high','Can launch other programs','A /Launch action is rarely needed in a normal document.']);
if(/\/OpenAction\b/.test(txt))flags.push(['med','Runs something when opened','An /OpenAction is set.']);
if(/\/EmbeddedFile\b/.test(txt))flags.push(['med','Has attached files inside','The PDF carries other files.']);
if(/\/Encrypt\b/.test(txt))flags.push(['info','Encrypted','Some details may be hidden from this check.']);
const pages=(txt.match(/\/Type\s*\/Page(?![A-Za-z])/g)||[]).length;
return{info,x,flags,pages,version:(/^%PDF-(\d\.\d)/.exec(txt)||[])[1]||''};
}
function pdfTab(p){
p.appendChild(el('div','v9-note','See what a PDF reveals about you before you share it: author name, the software used and dates. The file is read in your browser and never uploaded.'));
const f=document.createElement('input');f.type='file';f.accept='application/pdf,.pdf';f.style.cssText='margin-top:12px;width:100%';f.setAttribute('aria-label','Choose a PDF');
const res=el('div','');res.style.marginTop='12px';res.setAttribute('aria-live','polite');
f.onchange=function(){
const file=f.files&&f.files[0];res.textContent='';if(!file)return;
if(file.size>30*1048576){res.textContent='This file is too large to check here (max 30 MB).';return;}
res.textContent='⏳ Reading…';
const rd=new FileReader();rd.onerror=function(){res.textContent='Could not read this file.';};
rd.onload=function(){
const txt=rd.result;
if(!/^%PDF-/.test(txt.slice(0,1024))){res.textContent='This does not look like a PDF file.';return;}
const r=inspectPdf(txt,file.size);res.textContent='';
const rows=[['Title',r.info.Title],['Author',r.info.Author||r.x.author],['Subject',r.info.Subject],['Keywords',r.info.Keywords],['Created with',r.info.Creator||r.x.creatorTool],['PDF software',r.info.Producer||r.x.producer],['Created',r.info.CreationDate?pdfDate(r.info.CreationDate):r.x.created],['Last modified',r.info.ModDate?pdfDate(r.info.ModDate):r.x.modified],['Pages (approx.)',r.pages?String(r.pages):''],['PDF version',r.version],['File',String(file.name).slice(0,80)+' · '+fmtBytes(file.size)]];
let shown=0,tb=document.createElement('table');tb.style.cssText='width:100%;border-collapse:collapse;font-size:13px';
rows.forEach((x) =>{if(!x[1])return;shown++;const tr=document.createElement('tr');const a=document.createElement('td'),b=document.createElement('td');a.textContent=x[0];b.textContent=String(x[1]).slice(0,200);a.style.cssText='padding:6px;border-bottom:1px solid var(--border2);opacity:.7;white-space:nowrap;vertical-align:top';b.style.cssText='padding:6px;border-bottom:1px solid var(--border2);word-break:break-word';tr.appendChild(a);tr.appendChild(b);tb.appendChild(tr);});
res.appendChild(tb);
const personal=r.info.Author||r.x.author||r.info.Creator||r.info.Producer;
const _pf=rows.filter((x) =>{return x[1];}).map((x) =>{return x[0]+': '+String(x[1]).slice(0,200);}).concat(r.flags.map((g) =>{return 'Flag: '+g[1]+' - '+g[2];}));
if(r.flags.length){const ul=el('ul','rep-list');r.flags.forEach((g) =>{const li=el('li','rep-item sev-info');li.appendChild(el('b','',g[1]));li.appendChild(el('div','',g[2]));ul.appendChild(li);});res.appendChild(ul);}
res.appendChild(aiRisk('pdf',() =>{return{text:_pf.join('\n').slice(0,5000)};}));
res.appendChild(el('div','rep-note','To remove personal details: open the PDF, choose Print, then "Save as PDF" (this writes a new file with fresh details), or use "Sanitize" in a PDF editor. Some PDFs store details in compressed sections that a browser check cannot read, so a clean result is not a guarantee.'));
};
rd.readAsText(file.size>12*1048576?file.slice(0,6*1048576):file,'latin1');
};
p.appendChild(f);p.appendChild(res);
}
// ---------- 4. photo location ----------
function exifFind(b){
let i,len,m;
if(b[0]===0xFF&&b[1]===0xD8){
i=2;
while(i+4<b.length){
if(b[i]!==0xFF){i++;continue;}
m=b[i+1];
if(m===0xD8||m===0x01||(m>=0xD0&&m<=0xD7)){i+=2;continue;}
if(m===0xD9||m===0xDA)break;
len=(b[i+2]<<8)|b[i+3];
if(m===0xE1&&String.fromCharCode(b[i+4],b[i+5],b[i+6],b[i+7])==='Exif')return i+10;
i+=2+len;
}
return -1;
}
if(b[0]===0x89&&b[1]===0x50&&b[2]===0x4E&&b[3]===0x47){
const dv=new DataView(b.buffer,b.byteOffset,b.byteLength);i=8;
while(i+12<=b.length){len=dv.getUint32(i);const ty=String.fromCharCode(b[i+4],b[i+5],b[i+6],b[i+7]);if(ty==='eXIf')return i+8;if(ty==='IEND')break;i+=12+len;}
return -1;
}
if(b[0]===0x52&&b[1]===0x49&&b[2]===0x46&&b[3]===0x46&&b[8]===0x57&&b[9]===0x45&&b[10]===0x42&&b[11]===0x50){
i=12;
while(i+8<=b.length){const t=String.fromCharCode(b[i],b[i+1],b[i+2],b[i+3]),l=(b[i+4]|(b[i+5]<<8)|(b[i+6]<<16)|(b[i+7]<<24))>>>0,d=i+8;
if(t==='EXIF')return String.fromCharCode(b[d],b[d+1],b[d+2],b[d+3])==='Exif'?d+6:d;
i=d+l+(l&1);}
return -1;
}
return -2;
}
function exifRead(b,off){
const le=b[off]===0x49&&b[off+1]===0x49;
if(!le&&!(b[off]===0x4D&&b[off+1]===0x4D))return null;
const dv=new DataView(b.buffer,b.byteOffset,b.byteLength);
function u16(o){return dv.getUint16(o,le);}
function u32(o){return dv.getUint32(o,le);}
if(u16(off+2)!==42)return null;
const SZ={1:1,2:1,3:2,4:4,5:8,7:1,9:4,10:8};
function ifd(o){const n=Math.min(u16(o),300),r=[];for(let i=0;i<n;i++){const e=o+2+i*12;if(e+12>b.length)break;r.push({tag:u16(e),type:u16(e+2),count:u32(e+4),e});}return r;}
function ptr(en){const sz=(SZ[en.type]||1)*en.count;return sz>4?off+u32(en.e+8):en.e+8;}
function str(en){let p=ptr(en),s='';for(let k=0;k<Math.min(en.count,128);k++){const c=b[p+k];if(!c)break;s+=String.fromCharCode(c);}return s.trim();}
function rats(en){const p=ptr(en),r=[];for(let k=0;k<Math.min(en.count,3);k++){const d=u32(p+k*8+4);r.push(d?u32(p+k*8)/d:0);}return r;}
function find(list,tag){for(let i=0;i<list.length;i++)if(list[i].tag===tag)return list[i];return null;}
let out={},i0=ifd(off+u32(off+4)),t;
if((t=find(i0,0x010F)))out.make=str(t);
if((t=find(i0,0x0110)))out.model=str(t);
if((t=find(i0,0x0131)))out.software=str(t);
if((t=find(i0,0x8769))){const ex=ifd(off+u32(t.e+8));
if((t=find(ex,0x9003)))out.taken=str(t);
if((t=find(ex,0xA430)))out.owner=str(t);
if((t=find(ex,0xA431)))out.serial=str(t);
if((t=find(ex,0xA434)))out.lens=str(t);
}
if((t=find(i0,0x8825))){const g=ifd(off+u32(t.e+8)),la=find(g,2),lo=find(g,4),lr=find(g,1),or=find(g,3),al=find(g,6),ar=find(g,5),gd=find(g,29);
if(la&&lo&&la.count>=3&&lo.count>=3){
let a=rats(la),o=rats(lo),lat=a[0]+a[1]/60+a[2]/3600,lon=o[0]+o[1]/60+o[2]/3600;
if(lr&&str(lr).charAt(0)==='S')lat=-lat;
if(or&&str(or).charAt(0)==='W')lon=-lon;
if(isFinite(lat)&&isFinite(lon)&&Math.abs(lat)<=90&&Math.abs(lon)<=180&&(lat!==0||lon!==0))out.gps={lat,lon};
}
if(al){const p2=ptr(al),d2=u32(p2+4);if(d2){out.alt=u32(p2)/d2*(ar&&b[ar.e+8]===1?-1:1);}}
if(gd)out.gpsDate=str(gd);
out.hasGpsBlock=true;
}
return out;
}
function photoTab(p){
p.appendChild(el('div','v9-note','See what a photo reveals before you share it: the place it was taken, the camera and the date. The photo is read in your browser and never uploaded.'));
const f=dualPick(p,'Choose a photo');
const res=el('div','');res.style.marginTop='12px';res.setAttribute('aria-live','polite');
p.appendChild(res);
let run=0;
f.onchange=function(){
const file=f.files&&f.files[0];if(!file)return;
const my=++run;res.textContent='⏳ Reading…';
if(!/^image\//.test(file.type)){res.textContent='Please choose an image file.';return;}
file.slice(0,Math.min(file.size,6*1048576)).arrayBuffer().then((ab) =>{return(typeof FASTLAB!=='undefined'&&FASTLAB.ready?FASTLAB.ready:Promise.resolve()).then(() =>{return ab;},() =>{return ab;});}).then((ab) =>{
if(my!==run)return;
let b=new Uint8Array(ab),off,ex=null;
try{if(typeof FASTLAB!=='undefined'&&FASTLAB.ex&&FASTLAB.exif){const rr=FASTLAB.exif(b);off=rr.off;ex=rr.ex;}else{off=exifFind(b);if(off>=0)ex=exifRead(b,off);}}
catch(e){try{off=exifFind(b);ex=off>=0?exifRead(b,off):null;}catch(e2){off=-1;ex=null;}}
const items=[],gps=ex&&ex.gps;
if(gps){
const c=gps.lat.toFixed(5)+', '+gps.lon.toFixed(5);
items.push({sev:'high',title:'Location found: '+c,detail:'Anyone who gets this file can see where it was taken, often to within a few metres.'});
if(ex.alt!=null&&isFinite(ex.alt))items.push({sev:'low',title:'Altitude: '+Math.round(ex.alt)+' m',detail:''});
}else if(off===-2){
items.push({sev:'info',title:'This format cannot be read here',detail:'Only JPEG, PNG and WebP are checked. Photos in HEIC format often carry a location too; export or share them as JPEG to check.'});
}else{
items.push({sev:'ok',title:'No location data found',detail:off<0?'The file has no embedded metadata block.':'The photo carries no GPS position.'});
}
if(ex){
if(ex.make||ex.model)items.push({sev:'info',title:'Camera: '+camName(ex.make,ex.model),detail:'The device model is stored in the file.'});
if(ex.taken)items.push({sev:'info',title:'Taken: '+ex.taken,detail:'The date and time the photo was shot.'});
if(ex.gpsDate&&!ex.taken)items.push({sev:'info',title:'GPS date: '+ex.gpsDate,detail:''});
if(ex.owner)items.push({sev:'med',title:'Owner name: '+ex.owner,detail:'A personal name is stored in the file.'});
if(ex.serial)items.push({sev:'med',title:'Camera serial number: '+ex.serial,detail:'A serial number can link photos to one device.'});
if(ex.lens)items.push({sev:'info',title:'Lens: '+ex.lens,detail:''});
if(ex.software)items.push({sev:'info',title:'Software: '+ex.software,detail:''});
}
const risky=!!(gps||(ex&&(ex.owner||ex.serial)));
const rep={level:gps?'high':risky?'medium':'low',headline:gps?'📍 This photo contains the location where it was taken':risky?'⚠️ This photo contains personal details':off===-2?'❔ This format cannot be checked here':'✅ No location in this photo',score:null,items,nodes:[],links:[],
note:'Messengers and social networks usually remove this data, but email, cloud links and some websites send the file as it is. A copy without any metadata is the safe way to share.'};
if(gps)rep.links.push({label:'Open this spot on OpenStreetMap',url:'https://www.openstreetmap.org/?mlat='+gps.lat.toFixed(5)+'&mlon='+gps.lon.toFixed(5)+'#map=16/'+gps.lat.toFixed(5)+'/'+gps.lon.toFixed(5)});
if(off!==-2){
const box=el('div','');box.style.marginTop='12px';
var bt=mkBtn('⬇️ Download a copy without location data','',() =>{
if(file.size>40*1048576){toast('This photo is too large to clean in the browser','#ff4444');return;}
bt.disabled=true;
createImageBitmap(file).then((bm) =>{
const cv=document.createElement('canvas');cv.width=bm.width;cv.height=bm.height;cv.getContext('2d').drawImage(bm,0,0);
const type=file.type==='image/png'?'image/png':'image/jpeg';
return new Promise((r) =>{cv.toBlob(r,type,0.92);}).then((bl) =>{
if(!bl)throw new Error('encode');
const base=String(file.name||'photo').replace(/\.[^.]+$/,'').replace(/[^A-Za-z0-9._-]+/g,'_').slice(0,60)||'photo';
const u=URL.createObjectURL(bl),a=document.createElement('a');a.href=u;a.download=base+'-clean.'+(type==='image/png'?'png':'jpg');document.body.appendChild(a);a.click();a.remove();setTimeout(() =>{URL.revokeObjectURL(u);},3000);
toast('Saved a copy with no metadata');
});
}).catch(() =>{toast('Could not make a clean copy of this file','#ff4444');}).then(() =>{bt.disabled=false;});
});
box.appendChild(bt);
box.appendChild(el('div','rep-note','The clean copy is re-drawn from the pixels, so location, camera and date data are all left out. It is saved on your device only.'));
rep.nodes.push(box);
}
if(my!==run)return;
rep.aiTask='photo';rep.aiText=rep.headline+'\n'+(rep.items||[]).map((x) =>{return x.title+(x.detail?': '+x.detail:'');}).join('\n');
renderReport(res,rep);
}).catch(() =>{res.textContent='Could not read this file.';});
};
}
// ---------- 5. QR code from a photo ----------
function loadJsQR(){
return window.jsQR?Promise.resolve(window.jsQR):new Promise((res,rej) =>{
const s=document.createElement('script');s.src='/jsqr.js';s.onload=function(){window.jsQR?res(window.jsQR):rej(new Error('qr'));};s.onerror=function(){rej(new Error('qr'));};document.head.appendChild(s);
});
}
function qrDecode(file){
return createImageBitmap(file).then((bm) =>{
let det=null;try{if(window.BarcodeDetector)det=new BarcodeDetector({formats:['qr_code']});}catch(e){det=null;}
const first=det?det.detect(bm).then((r) =>{return(r&&r[0]&&r[0].rawValue)||'';}).catch(() =>{return '';}):Promise.resolve('');
return first.then((v) =>{
if(v)return v;
return loadJsQR().then((jsQR) =>{
let sizes=[1600,1100,700,450],last='';
for(let i=0;i<sizes.length;i++){
const sc=Math.min(1,sizes[i]/Math.max(bm.width,bm.height)),w=Math.max(1,Math.round(bm.width*sc)),h=Math.max(1,Math.round(bm.height*sc)),key=w+'x'+h;
if(key===last)continue;last=key;
const cv=document.createElement('canvas');cv.width=w;cv.height=h;
const cx=cv.getContext('2d',{willReadFrequently:true});cx.drawImage(bm,0,0,w,h);
const d=cx.getImageData(0,0,w,h),r=jsQR(d.data,w,h,{inversionAttempts:'attemptBoth'});
if(r&&r.data)return r.data;
}
return '';
});
});
});
}
function dualPick(p,label){
const f={files:null,onchange:null},row=el('div','');row.style.cssText='display:flex;flex-wrap:wrap;gap:8px;margin-top:12px';
function mk(txt,cam){const i=document.createElement('input');i.type='file';i.accept='image/*';if(cam)i.setAttribute('capture','environment');i.style.display='none';i.setAttribute('aria-label',label+(cam?' (camera)':' (file)'));
i.onchange=function(){f.files=i.files;if(f.onchange)f.onchange();};
const b=mkBtn(txt,'',() =>{i.value='';i.click();});b.type='button';row.appendChild(i);row.appendChild(b);}
mk('📷 Take a photo',true);mk('🖼️ Choose a file',false);p.appendChild(row);return f;}
function ocrTab(p){
p.appendChild(el('div','v9-note','Take or choose a photo of printed text (sign, menu, label, document). An AI model reads the text and translates it. When you press the button, a smaller copy of the photo is sent to an AI model run by Cloudflare. Handwriting, blur and dark photos may be read wrongly.'));
const f=dualPick(p,'Photo with text');
const sel=document.createElement('select');sel.setAttribute('aria-label','Translate into');sel.style.cssText='margin:10px 0;width:100%;padding:8px';
['Bulgarian','English','German','French','Spanish','Italian','Russian','Turkish','Greek','Romanian','Serbian','Ukrainian','Polish','Dutch','Portuguese','Arabic','Chinese','Japanese'].forEach((n) =>{const o=document.createElement('option');o.value=n;o.textContent=n;sel.appendChild(o);});
sel.value=aiLang();if(!sel.value)sel.value='English';
const holder=el('div','');const img=document.createElement('img');img.alt='';img.style.cssText='display:none;max-width:100%;max-height:220px;border-radius:8px;margin-top:6px';
p.appendChild(el('div','v9-note','Translate into:'));p.appendChild(sel);p.appendChild(img);p.appendChild(holder);
let url=null;
f.onchange=function(){holder.textContent='';if(url){URL.revokeObjectURL(url);url=null;}const file=f.files&&f.files[0];if(!file)return;url=URL.createObjectURL(file);img.src=url;img.style.display='block';
holder.appendChild(aiBlock('🔤 Read and translate','photo_text',() =>{return imgToDataUrl(file).then((d) =>{return{image:d,question:'Read the text in this photo and translate it.',extra:{to:sel.value}};});},{auto:true,hint:'AI mode: a smaller copy of the photo is sent to an AI model when the check starts. Check names, prices, doses and legal text at the original.'}));};
}
function qrTab(p){
p.appendChild(el('div','v9-note','Take or choose a photo of a QR code. The code is read in your browser and the photo is never uploaded. You see what is inside before anything opens.'));
const f=dualPick(p,'Photo of a QR code');
const res=el('div','');res.style.marginTop='12px';res.setAttribute('aria-live','polite');
p.appendChild(res);
let run=0;
f.onchange=function(){
const file=f.files&&f.files[0];if(!file)return;
const my=++run;res.textContent='⏳ Reading the code…';
if(!/^image\//.test(file.type)){res.textContent='Please choose an image file.';return;}
if(file.size>25*1048576){res.textContent='This photo is too large (max 25 MB).';return;}
qrDecode(file).then((text) =>{
if(my!==run)return;
if(!text){res.textContent='';res.appendChild(el('div','rep-badge lvl-unknown','❔ No QR code found'));res.appendChild(el('div','rep-note','Try again with the code filling most of the photo, sharp and evenly lit. Do not use a photo of a screen with glare.'));return;}
let raw=String(text).slice(0,2000),rep,nodes=[];
const box=el('div','');box.style.cssText='margin-top:10px;padding:10px;border:1px dashed var(--border2);border-radius:10px;background:var(--bg3);font-family:monospace;font-size:13px;word-break:break-all;white-space:pre-wrap';
box.textContent=raw;
const cap=el('div','rep-note','Exact content of the code:');
nodes.push(cap);nodes.push(box);
if(/^https?:\/\//i.test(raw)||/^[a-z0-9.-]+\.[a-z]{2,}(\/|$)/i.test(raw)&&!/\s/.test(raw)){
const url=/^https?:\/\//i.test(raw)?raw:'https://'+raw;
rep=analyzeUrl(url)||{level:'unknown',headline:'Link',score:null,items:[],links:[],note:''};
rep.headline='🔗 This code opens a web link. '+rep.headline;
rep.nodes=nodes;

}else{
let kind='Plain text',sev='info',level='low',detail='This code only holds text.';
if(/^WIFI:/i.test(raw)){const ssid=(raw.match(/S:((?:\\.|[^;])*)/i)||[])[1]||'';kind='Wi-Fi login'+(ssid?' for "'+ssid.replace(/\\(.)/g,'$1').slice(0,40)+'"':'');level='medium';sev='med';detail='Scanning it can join your phone to that network. Only join networks you trust.';}
else if(/^(tel|sms|smsto|mms):/i.test(raw)){kind='Phone call or text message';level='medium';sev='med';detail='It can start a call or fill in a message. Premium-rate numbers and text scams use this.';}
else if(/^mailto:/i.test(raw)){kind='New email';level='low';detail='It fills in an email for you to send. Read it before sending.';}
else if(/^(bitcoin|ethereum|litecoin|monero|ripple|solana):/i.test(raw)){kind='Crypto payment';level='high';sev='high';detail='A payment request. Crypto transfers cannot be reversed, so check the address and amount yourself.';}
else if(/^BEGIN:VCARD/i.test(raw)){kind='Contact card';detail='It adds a contact to your phone.';}
else if(/^(geo):/i.test(raw)){kind='Map location';detail='A place on the map.';}
else if(/^(MECARD|BEGIN:VEVENT|BEGIN:VCALENDAR)/i.test(raw)){kind='Contact or calendar entry';detail='It adds an entry to your phone.';}
else if(/^[a-z][a-z0-9+.-]*:\/\//i.test(raw)){kind='Link of another type ('+raw.split(':')[0]+')';level='medium';sev='med';detail='This is not a normal web address. It may open an app. Do not continue unless you know what it is.';}
rep={level,headline:'📄 '+kind,score:null,items:[{sev,title:kind,detail}],links:[],nodes,note:'The code may also contain text that looks like instructions. Never follow instructions found in a QR code without checking where they came from.'};
}
rep.aiTask='qr';rep.aiText='QR code content: '+String(raw).slice(0,1500)+'\nKind: '+rep.headline;
renderReport(res,rep);
}).catch(() =>{if(my===run)res.textContent='Could not read this photo. Try another one.';});
};
}
const t1=tab('gen','🔑 Password generator',gen);tab('pdf','📄 PDF details',pdfTab);tab('photo','📍 Photo location',photoTab);tab('qr','▦ QR from photo',qrTab);tab('ocr','🔤 Translate from photo',ocrTab);
labCard('🧰','Tools',() =>{if(!cur)t1.click();openPanel('v9Tools');},'rgba(160,100,255,0.16)');
}
function initClear(){
const body=mkPanel('v9Clear','🧹 Quick clear');
const SEARCH=/^(ai_v9_(recent|snaps|feedsum|saved|live|act|chat|mem|tips|weekly|weekly_ai|uploads|fyp_.*)|ai_tip_(cur|last)|ai_favorites|ai_fav_sources|ai_fav_links|ai_remind|ai_quiz_(best|seen)|ai_weekly_seen|ai_tr_.*|ai_trv_.*)$/;
const PLACE=/^ai_wx_/;
const LOOK=/^(ai_info_theme|ai_accent|ai_bgimg|ai_a11y|ai_ui_lang|ai_v9_(anim|autotheme)|ai_xmas_.*)$/;
function keys(){const o=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.indexOf('ai_')===0)o.push(k);}}catch(e){}return o;}
function groups(){const g={search:[],place:[],look:[],settings:[]};keys().forEach((k) =>{g[SEARCH.test(k)?'search':PLACE.test(k)?'place':LOOK.test(k)?'look':'settings'].push(k);});return g;}
function cacheFiles(){if(!window.caches)return Promise.resolve({names:[],n:0});return caches.keys().then((ns) =>{ns=ns.filter((n) =>{return n.indexOf('aiinfo-')!==0;});return Promise.all(ns.map((n) =>{return caches.open(n).then((c) =>{return c.keys();}).then((k) =>{return k.length;}).catch(() =>{return 0;});})).then((a) =>{return{names:ns,n:a.reduce((x,y) =>{return x+y;},0)};});}).catch(() =>{return{names:[],n:0};});}
let chk={},armed=false,armT=0,go,status;
function render(){
body.textContent='';armed=false;clearTimeout(armT);
body.appendChild(el('div','v9-note','Removes data this site saved on this device. Nothing is sent anywhere. Pick what to clear, then confirm.'));
const g=groups();
cacheFiles().then((cf) =>{
const num=function(n,w){return n+' '+w+(n===1?'':'s');};
const rows=[
['search','Chats, searches and saved items','AI Chat history and memory, recent searches, saved results, favourites, reminders, tips, weekly report, quiz results, translations and the activity log.',num(g.search.length,'saved item')],
['place','Weather place','The saved city or location, and the choice to remember it.',num(g.place.length,'saved item')],
['look','Appearance and language','Theme, colour, your picture background, accessibility, language and the Christmas version.',num(g.look.length,'setting')],
['settings','Other settings','Cookie choice, content filter, Features switches, AI model and style, and the welcome screen.',num(g.settings.length,'setting')],
['video','Temporary files','Files the site cached while you used it. They load again when needed.',num(cf.n,'cached file')]
];
rows.forEach((r) =>{
if(chk[r[0]]===undefined)chk[r[0]]=true;
const l=el('label','');l.style.cssText='display:flex;gap:10px;align-items:flex-start;padding:12px;margin-top:10px;background:var(--bg2);border:1px solid var(--border2);border-radius:12px;cursor:pointer';
const c=document.createElement('input');c.type='checkbox';c.checked=chk[r[0]];c.style.marginTop='3px';c.onchange=function(){chk[r[0]]=c.checked;};
const t=el('div','');const h=el('div','',r[1]);h.style.fontWeight='bold';const d=el('div','',r[2]);d.style.cssText='font-size:12px;opacity:.85;margin-top:2px;line-height:1.5';const n=el('div','',r[3]);n.style.cssText='font-size:12px;margin-top:4px;color:var(--accent)';
t.appendChild(h);t.appendChild(d);t.appendChild(n);l.appendChild(c);l.appendChild(t);body.appendChild(l);
});
go=mkBtn('🧹 Clear selected','',() =>{
if(!chk.search&&!chk.place&&!chk.look&&!chk.settings&&!chk.video){status.textContent='Choose at least one item.';return;}
if(!armed){armed=true;go.textContent='⚠️ Tap again to confirm';go.classList.add('on');status.textContent='This cannot be undone.';armT=setTimeout(() =>{armed=false;go.textContent='🧹 Clear selected';go.classList.remove('on');status.textContent='';},5000);return;}
clearTimeout(armT);go.disabled=true;status.textContent='⏳ Clearing…';
let gg=groups(),removed=0;
['search','place','look','settings'].forEach((k) =>{if(chk[k])gg[k].forEach((key) =>{try{localStorage.removeItem(key);removed++;}catch(e){}});});
let p=Promise.resolve(0);
if(chk.video&&window.caches){p=cacheFiles().then((cf) =>{return Promise.all(cf.names.map((n) =>{return caches.delete(n);})).then(() =>{return cf.n;});}).catch(() =>{return 0;});}
p.then((files) =>{
status.textContent='✅ Done: '+removed+' saved item'+(removed===1?'':'s')+(chk.video?' and '+files+' cached file'+(files===1?'':'s'):'')+' removed. Reloading…';
setTimeout(() =>{try{location.reload();}catch(e){}},1400);
});
});
go.style.marginTop='16px';
status=el('div','');status.style.cssText='margin-top:10px;font-size:13px';status.setAttribute('aria-live','polite');
body.appendChild(go);body.appendChild(status);
body.appendChild(el('div','v9-note','The page keeps its own offline copy so it still opens without a connection.'));
});
}
const btn=el('button','','🧹 Quick clear');btn.type='button';btn.onclick=function(){render();openPanel('v9Clear');};
const bar=$('v9Bar');if(bar)bar.appendChild(btn);
}
function initCalc(){
const body=mkPanel('v9Calc','🧮 Calculator');body.parentNode.id='v9Calc';
let deg=true,hist=[];
function fmt(x){if(!isFinite(x))throw new Error('Not a number');const r=parseFloat(x.toPrecision(12));return String(r);}
function evalExpr(src){
const s=String(src).toLowerCase().replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-').replace(/√/g,'sqrt').replace(/π/g,'pi').replace(/,/g,'.').replace(/\s+/g,'');
if(!s)throw new Error('Type something');if(s.length>200)throw new Error('Too long');
const t=s.match(/\d*\.?\d+(?:e[+-]?\d+)?|[a-z]+|[-+*/^%()!]/g);if(!t||t.join('')!==s)throw new Error('Unknown symbol');
let i=0;function peek(){return t[i];}function nx(){return t[i++];}
const F={sqrt:Math.sqrt,abs:Math.abs,ln:Math.log,log:Math.log10,exp:Math.exp,floor:Math.floor,ceil:Math.ceil,round:Math.round,
sin(x){return Math.sin(deg?x*Math.PI/180:x);},cos(x){return Math.cos(deg?x*Math.PI/180:x);},tan(x){return Math.tan(deg?x*Math.PI/180:x);},
asin(x){const r=Math.asin(x);return deg?r*180/Math.PI:r;},acos(x){const r=Math.acos(x);return deg?r*180/Math.PI:r;},atan(x){const r=Math.atan(x);return deg?r*180/Math.PI:r;}};
function expr(){let v=term();while(peek()==='+'||peek()==='-'){const o=nx(),r=term();v=o==='+'?v+r:v-r;}return v;}
function term(){let v=pow();for(;;){const p=peek();if(p==='*'||p==='/'){nx();const r=pow();v=p==='*'?v*r:v/r;}else if(p&&(/^[\d.(]/.test(p)||(/^[a-z]/.test(p)&&p!=='e'||p==='e'&&false))){const r2=pow();v=v*r2;}else break;}return v;}
function pow(){const b=unary();if(peek()==='^'){nx();return b**pow();}return b;}
function unary(){if(peek()==='-'){nx();return -unary();}if(peek()==='+'){nx();return unary();}return post();}
function post(){let v=prim();for(;;){if(peek()==='%'){nx();v=v/100;}else if(peek()==='!'){nx();if(v<0||v>170||Math.floor(v)!==v)throw new Error('Bad factorial');let f=1;for(let k=2;k<=v;k++)f*=k;v=f;}else break;}return v;}
function prim(){const x=nx();if(x===undefined)throw new Error('Unfinished');
if(x==='('){const v=expr();if(nx()!==')')throw new Error('Missing )');return v;}
if(/^[\d.]/.test(x)){const n=parseFloat(x);if(isNaN(n))throw new Error('Bad number');return n;}
if(x==='pi')return Math.PI;if(x==='e')return Math.E;
if(F[x]){if(nx()!=='(')throw new Error('Use '+x+'( )');const a=expr();if(nx()!==')')throw new Error('Missing )');return F[x](a);}
throw new Error('Unknown: '+x);}
const res=expr();if(i<t.length)throw new Error('Unexpected '+t[i]);return res;}
const disp=document.createElement('input');disp.className='age-in';disp.style.cssText='font-size:24px;text-align:right;font-family:ui-monospace,monospace';disp.setAttribute('aria-label','Expression');disp.setAttribute('autocomplete','off');disp.setAttribute('inputmode','none');disp.readOnly=true;disp.placeholder='0';
const out=el('div','v9-note','');out.style.cssText='text-align:right;min-height:22px;font-size:15px';out.setAttribute('aria-live','polite');
body.appendChild(disp);body.appendChild(out);
function preview(){const v=disp.value.trim();if(!v){out.textContent='';return;}try{out.textContent='= '+fmt(evalExpr(v));out.style.color='';}catch(e){out.textContent='';}}
disp.addEventListener('input',preview);
function equals(){try{const r=fmt(evalExpr(disp.value));hist.unshift(disp.value+' = '+r);hist=hist.slice(0,6);disp.value=r;out.textContent='';showHist();}catch(e){out.textContent=e.message;out.style.color='#ff6b6b';}}
disp.addEventListener('keydown',(e) =>{if(e.key==='Enter'){e.preventDefault();equals();}});
const grid=el('div','');grid.style.cssText='display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin:10px 0';
const keys=[['C','clr'],['(','('],[')',')'],['⌫','bk'],['÷','÷'],['sin','sin('],['7','7'],['8','8'],['9','9'],['×','×'],['cos','cos('],['4','4'],['5','5'],['6','6'],['−','-'],['tan','tan('],['1','1'],['2','2'],['3','3'],['+','+'],['√','sqrt('],['0','0'],['.','.'],['%','%'],['=','eq'],['x²','^2'],['π','pi'],['e','e'],['^','^'],['ln','ln('],['log','log(']];
keys.forEach((k) =>{const b=mkBtn(k[0],k[1]==='eq'?'pri':'',() =>{const a=k[1];if(a==='clr'){disp.value='';out.textContent='';}else if(a==='bk'){disp.value=disp.value.slice(0,-1);preview();}else if(a==='eq')equals();else{disp.value+=a;preview();}if(!disp.readOnly)disp.focus();});b.style.cssText='padding:14px 0;font-size:17px;min-width:0';b.setAttribute('aria-label',k[0]);grid.appendChild(b);});
body.appendChild(grid);
var kbBtn=mkBtn('⌨ Phone keyboard: off','',() =>{disp.readOnly=!disp.readOnly;disp.setAttribute('inputmode',disp.readOnly?'none':'decimal');kbBtn.textContent='⌨ Phone keyboard: '+(disp.readOnly?'off':'on');if(!disp.readOnly)disp.focus();else disp.blur();});kbBtn.style.marginRight='8px';body.appendChild(kbBtn);
var dg=mkBtn('Angles: degrees','',() =>{deg=!deg;dg.textContent='Angles: '+(deg?'degrees':'radians');preview();});body.appendChild(dg);
var hh=el('div','v9-note','');hh.style.marginTop='12px';body.appendChild(hh);
function showHist(){hh.textContent='';hist.forEach((h) =>{const d=el('div','',h);d.style.cssText='cursor:pointer;padding:3px 0';d.onclick=function(){disp.value=h.split(' = ').pop();preview();};hh.appendChild(d);});}
body.appendChild(el('div','v9-note','The calculator works offline and nothing you type is sent anywhere, unless you press the AI button below. Tap the buttons, or turn on the phone keyboard above.'));
const aq=el('input','v9-in');aq.placeholder='Or ask in words: e.g. 15% of 240, or a word problem…';aq.maxLength=400;aq.setAttribute('aria-label','Maths question for the AI');aq.style.cssText='width:100%;margin-top:10px';body.appendChild(aq);
body.appendChild(aiBlock('🤖 Solve with AI','calc',() =>{const t=(aq.value.trim()||disp.value.trim());if(!t){aq.focus();return 'Type a question above, or an expression in the display.';}return{text:t.slice(0,400)};},{hint:'AI mode: only the text above is sent to an AI model (when you press the button). AI can make arithmetic mistakes, so check the result with the keys above.'}));
const btn=mkBtn('🧮 Calculator','',() =>{openPanel('v9Calc');});
const bar=$('v9Bar');if(bar)bar.appendChild(btn);
window.AI_CALC=evalExpr;
}
function initColor(){
const C=[['Green',null,null],['Red','#ff5c5c','#b3261e'],['Orange','#ff9f43','#a65200'],['Yellow','#ffd93d','#8a6d00'],['Blue','#4da3ff','#0b57d0'],['Indigo','#8a8cff','#3f3fbf'],['Violet','#c084fc','#7b2fbf']];
const st=document.createElement('style');st.id='accStyle';document.head.appendChild(st);
let timer=0,idx=0;
function paint(i){const c=C[i];st.textContent=c[1]?'body{--accent:'+c[1]+';--text2:'+c[1]+'}body.light-theme{--accent:'+c[2]+';--text2:'+c[2]+'}':'';}
function stop(){clearInterval(timer);timer=0;}
function set(v){stop();store.set('ai_accent',String(v));
if(v==='auto'){idx=0;paint(0);timer=setInterval(() =>{if(document.hidden)return;idx=(idx+1)%C.length;paint(idx);},7000);if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches){stop();}}
else paint(parseInt(v,10)||0);mark();}
const body=mkPanel('v9Color','🎨 Accent colour');body.parentNode.id='v9Color';
body.appendChild(el('p','lg-p','Choose the colour used for buttons, borders and highlights. The background does not change.'));
const row=el('div','');row.style.cssText='display:flex;flex-wrap:wrap;gap:10px;margin:12px 0';body.appendChild(row);
var btns=[];
function sw(label,bg,val,lt){const b=el('button','v9-btn',label);if(bg&&bg!=='rainbow'){b.classList.add('v9-sw');b.style.setProperty('--sw',bg);b.style.setProperty('--swl',lt||bg);}b.type='button';b.setAttribute('aria-label',label);b.style.cssText='min-width:96px;padding:12px;border:2px solid '+(bg||'var(--accent)')+';';if(bg&&bg!=='rainbow')b.style.background='color-mix(in srgb,'+bg+' 22%,var(--bg2))';if(bg==='rainbow')b.style.background='linear-gradient(90deg,#ff5c5c33,#ffd93d33,#4da3ff33,#c084fc33)';b.onclick=function(){set(val);};b.dataset.v=String(val);row.appendChild(b);btns.push(b);}
C.forEach((c,i) =>{sw((i?'':'● ')+c[0],c[1]||'#00ff88',i,c[2]||'#006644');});
sw('🌈 Auto','rainbow','auto');
function mark(){const cur=store.get('ai_accent')||'0';btns.forEach((b) =>{b.style.outline=b.dataset.v===cur?'3px solid var(--text)':'none';});}
body.appendChild(el('p','v9-note','“Auto” slowly goes through all the colours of the rainbow (it stays still if your device asks for reduced motion). Your choice is remembered if you allowed preferences.'));
body.appendChild(mkBtn('Reset to green','',() =>{set(0);}));
body.appendChild(el('p','v9-note','Reset to green does not change the picture below.'));
const bgBox=el('div','v9-card');bgBox.style.cssText='margin:14px 0;padding:12px';body.appendChild(bgBox);
bgBox.appendChild(el('b','','🖼️ Picture background'));bgBox.appendChild(el('p','v9-note','Upload your own picture from this device. It is not sent anywhere and no AI is used for it.'));
const bgSt=el('div','v9-note','');bgSt.setAttribute('role','status');bgSt.style.marginTop='8px';
function bgShow(u){let L=document.getElementById('aiBgLayer');if(!u){if(L)L.remove();return;}if(!L){L=document.createElement('div');L.id='aiBgLayer';L.setAttribute('data-ft','aibg');L.setAttribute('aria-hidden','true');document.body.insertBefore(L,document.body.firstChild);}L.style.backgroundImage='url("'+u+'")';}
const btnRow=el('div','');btnRow.style.cssText='display:flex;flex-wrap:wrap;gap:8px;margin:4px 0';
const rm=mkBtn('Remove picture','',() =>{bgShow('');try{store.set('ai_bgimg','');}catch(e){}bgSt.textContent='Removed.';});
const upIn=document.createElement('input');upIn.type='file';upIn.accept='image/*';upIn.style.display='none';upIn.setAttribute('aria-label','Choose your own background picture');
upIn.onchange=function(){const f=upIn.files&&upIn.files[0];upIn.value='';if(!f)return;if(!/^image\//.test(f.type)){bgSt.textContent='Please choose a picture file.';return;}
bgSt.textContent='Preparing your picture…';const u=URL.createObjectURL(f),im=new Image();
im.onload=function(){try{const M=1600,w=im.naturalWidth,h=im.naturalHeight,k=Math.min(1,M/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));const g=c.getContext('2d');g.drawImage(im,0,0,c.width,c.height);const d=c.toDataURL('image/jpeg',0.82);URL.revokeObjectURL(u);
if(!/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(d))throw 0;bgShow(d);let saved=true;try{store.set('ai_bgimg',d);if(store.get('ai_bgimg')!==d)saved=false;}catch(e){saved=false;}
bgSt.textContent='Done. Your picture stays on this device only and was not sent anywhere.'+(saved?'':' It could not be saved (storage is off or full), so it will be gone after you close the page.');}catch(e){bgSt.textContent='This picture could not be used. Try another one.';}};
im.onerror=function(){URL.revokeObjectURL(u);bgSt.textContent='This picture could not be read. Try a JPG, PNG or WebP file.';};im.src=u;};
const up=mkBtn('📁 Upload my own picture','pri',() =>{upIn.click();});
bgBox.appendChild(upIn);
[up,rm].forEach((x) =>{x.style.margin='0';btnRow.appendChild(x);});bgBox.appendChild(btnRow);bgBox.appendChild(bgSt);
try{const sv=store.get('ai_bgimg');if(sv&&/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(sv))bgShow(sv);}catch(e){}
const hb=document.querySelector('.hdr-tools');const cb=el('button','hdr-chip','🎨');cb.id='colorBtn';cb.type='button';cb.setAttribute('aria-label','Accent colour');cb.onclick=function(){mark();openPanel('v9Color');};
if(hb)hb.appendChild(cb);
const v=store.get('ai_accent');if(v)set(v);else mark();
}

/* ===================== v47: age check for the whole site ===================== */
function initAge(){
function save(g){window.AI_AGE=g;try{if(CONS)localStorage.setItem('ai_age',JSON.stringify({g,t:new Date().toISOString()}));}catch(e){}}
function apply(){document.body.classList.toggle('age-lite',ageG()==='13-15');if(ageG()==='u13')window.AI_SHOWBLOCK();}
const body=mkPanel('v9Age','🛡️ Content filter');body.parentNode.id='v9Age';
function build(){
body.textContent='';
body.appendChild(el('p','lg-p','Content filter. The site does not ask for your age.'));
const fcb=document.createElement('input');fcb.type='checkbox';fcb.checked=kidsOn();fcb.id='ageFilterCb';
const fl=el('label','lg-p','');fl.style.cssText='display:block;margin:14px 0';fl.appendChild(fcb);fl.appendChild(document.createTextNode(' Content filter: hide adult, violent, drug and gambling content and insults or swear words (recommended)'));
const fn=el('span','v9-note','');fn.style.display='block';fn.textContent='It is on by default. The site cannot check anyone\'s age, so you decide here. If a child uses this device, keep it on.';fl.appendChild(fn);
fcb.onchange=function(){store.set('ai_kids',fcb.checked?'1':'0');if(window.AI_FEED_REFRESH)window.AI_FEED_REFRESH();};
body.appendChild(fl);
if(false){const t=el('label','lg-p','');const cb=document.createElement('input');cb.type='checkbox';cb.checked=kidsOn();cb.onchange=function(){store.set('ai_kids',cb.checked?'1':'0');if(window.AI_FEED_REFRESH)window.AI_FEED_REFRESH();};t.appendChild(cb);t.appendChild(document.createTextNode(' Hide adult, violent, drug and gambling content (recommended)'));t.style.display='block';t.style.margin='14px 0';body.appendChild(t);}
body.appendChild(el('p','v9-note','No filter is perfect: Wikimedia Commons and the Internet Archive do not filter adult material themselves, so this site filters it by category and by words.'));
}
const hb=document.querySelector('.hdr-tools');const ab=el('button','hdr-chip','🛡️');ab.id='ageBtn';ab.type='button';ab.setAttribute('aria-label','Content filter');ab.onclick=function(){build();openPanel('v9Age');};
if(hb)hb.appendChild(ab);else document.querySelector('.header').appendChild(ab);
apply();
window.AI_ASKAGE=function(){};
}
