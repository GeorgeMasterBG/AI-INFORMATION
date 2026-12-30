/* AI INFORMATION - webmcp.js (experimental, beta site only)
   Offers read-only tools to an AI agent in browsers that support WebMCP.
   Does nothing in other browsers or on the official site. */
(function(){
const h=location.hostname;
if(!(h==='beta-ai-information.pages.dev'||h.endsWith('.beta-ai-information.pages.dev')||h==='localhost'||h==='127.0.0.1'))return;
const mc=document.modelContext;
if(!mc||typeof mc.registerTool!=='function')return;
function text(v){return String(v==null?'':v).trim().slice(0,120);}
function add(t){try{const p=mc.registerTool(t);if(p&&p.catch)p.catch((e) =>{console.warn('WebMCP',t.name,e);});}catch(e){console.warn('WebMCP',t.name,e);}}
const str={type:'object',properties:{query:{type:'string',description:'Words to look for'}},required:['query']};
add({name:'find_sources',description:'Find information sources listed on AI INFORMATION by name, kind or site. Returns at most 10.',inputSchema:str,annotations:{readOnlyHint:true},
async execute(a){const q=text(a&&a.query).toLowerCase();if(!q)return'Give a query.';
return{sources:SRC_DATA.filter((s) =>{return(s[0]+' '+s[1]+' '+s[2]).toLowerCase().indexOf(q)>=0;}).slice(0,10).map((s) =>{return{name:s[0],kind:s[1],site:s[2]};})};}});
add({name:'search_on_page',description:'Run the AI INFORMATION search for a topic and show the results on the page for the visitor.',inputSchema:str,
async execute(a){const q=text(a&&a.query),i=document.getElementById('q');if(!q||!i)return'Give a query.';i.value=q;doSearch();return'The search for "'+q+'" is shown on the page.';}});
add({name:'latest_tech_news',description:'Get up to 10 newest technology headlines shown by the site.',inputSchema:{type:'object',properties:{}},annotations:{readOnlyHint:true,untrustedContentHint:true},
async execute(){try{const r=await apiFetch('/api/news',{timeout:8000});if(!r.ok)throw 0;const d=await r.json();
return{headlines:(d.items||[]).slice().sort((x,y) =>{return(y.a||0)-(x.a||0);}).slice(0,10).map((n) =>{return{title:String(n.t).slice(0,100),url:String(n.u).slice(0,200)};})};}catch(e){return'The news could not be loaded.';}}});
/* Every function of the site, through the same fixed list that AI Chat uses. Deleting data, exporting and cookie choices are left to the visitor. */
const keys=Object.keys(ACTIONS).filter((k) =>{return['quickclear','export','cookies'].indexOf(k)<0;});
add({name:'open_function',description:'Open a function of AI INFORMATION on the page for the visitor, optionally typing text into its first box. Some functions (translator, dictionary, quote, calculator) then run and send that text to the service they use. Functions: '+keys.map((k) =>{return k+' ('+ACTIONS[k].n+')';}).join(', ')+'.',
inputSchema:{type:'object',properties:{name:{type:'string','enum':keys},text:{type:'string',description:'Optional plain text for the first box'}},required:['name']},
async execute(a){const k=text(a&&a.name);if(keys.indexOf(k)<0)return'Unknown function.';const t=String(a.text||'').slice(0,400);const n=runAction(k,t);return n?n+' is open on the page.':'It could not be opened.';}});
})();
