/* La Perku · app */
{
const BASE=[
 {id:'repe',name:'Repe',short:'Repe',color:'#d7261e',lvl:.85,strokes:[{n:'Normal',l:'dot'},{n:'Fuerte',l:'acc'}]},
 {id:'caja',name:'Caja',short:'Caja',color:'#e8760a',lvl:.55,strokes:[{n:'Normal',l:'dot'},{n:'Fuerte',l:'acc'}]},
 {id:'zurdo',name:'Zurdo',short:'Zurdo',color:'#3a2a8c',lvl:1,strokes:[{n:'Abierto',l:'dot'},{n:'Apagado',l:'mute'}]},
 {id:'contra',name:'Contra',short:'Contra',color:'#6b4bd0',lvl:.9,strokes:[{n:'Abierto',l:'dot'},{n:'Apagado',l:'mute'}]},
 {id:'cort',name:'Cortadores',short:'Cort.',color:'#2a76cf',lvl:.8,strokes:[{n:'Abierto',l:'dot'},{n:'Apagado',l:'mute'}]},
 {id:'tamb',name:'Tamborines',short:'Tamb.',color:'#c99a00',lvl:.825,strokes:[{n:'Abierto',l:'dot'},{n:'Apagado',l:'mute'}]},
 {id:'choc',name:'Chocalho',short:'Choc.',color:'#2f9e7a',lvl:.7,strokes:[{n:'Normal',l:'dot'},{n:'Fuerte',l:'acc'}]}
];
let INST=BASE.map(b=>Object.assign({},b,{base:b.id,strokes:b.strokes.map(x=>Object.assign({},x))}));
const BASEN={repe:'Repe',caja:'Caja',zurdo:'Zurdo',contra:'Contra',cort:'Cortador',tamb:'Tamborín',choc:'Chocalho'};
function applyInst(list){let L=Array.isArray(list)&&list.length?list:BASE.filter(b=>b.id!=='choc').map(b=>({id:b.id}));if(!L.some(e=>(e.base||e.id)==='choc')&&typeof me!=='undefined'&&me&&me.role==='admin')L=L.concat({id:'choc'});INST=L.map(e=>{const d=BASE.find(b=>b.id===(e.base||e.id))||BASE[0];return {id:e.id,name:e.name||d.name,short:e.short||(e.name?e.name.slice(0,6):d.short),color:d.color,lvl:d.lvl,base:d.id,strokes:d.strokes.map(x=>Object.assign({},x))}})}
function instList(){return INST.map(i=>({id:i.id,name:i.name,short:i.short,base:i.base}))}
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,9);

const CH={'.':0,'o':1,'n':1,'F':2,'x':2,'m':3};
function pat(o,steps){const t={};INST.forEach(i=>{const s=o[i.id]||'';t[i.id]=Array.from({length:steps},(_,k)=>CH[s[k]]||0)});return t}
let state={songs:[],samples:{},credits:{},vol:{}};
const cur={song:0,sec:0,view:'grid',mode:'sel',sel:null};
const mute=new Set(),solo=new Set();
let hist=[],isDirty=false,samplesDirty=false,instDirty=false,instEdit=null,instAdd=null;
const deleted=new Set();

let isAdmin=false,canUsers=false,me=null,users=[],loadErr='';
const ROLE={admin:'Admin',director:'Director',jefa:'Jefa',viewer:'Músico'};
const instName=id=>{const i=INST.find(x=>x.id===id);return i?i.name:'Sin asignar'};
function ini(n){n=(n||'?').trim();const p=n.split(/\s+/);return ((p[0]||'?')[0]+(p[1]?p[1][0]:(p[0][1]||''))).toUpperCase()}
function myName(){return me?(me.display||me.name):''}
const norm=s=>String(s||'').trim().toLowerCase();
const CFG=window.LAPERKU_CONFIG||{};
const DOMAIN='laperku.app';
const EMAIL=u=>u+'@'+DOMAIN, PASS=u=>'laperku:'+u;
const CK='laperku-cache';
let sb=null;
try{if(window.supabase&&CFG.url&&CFG.anonKey&&!/TU[-_]/.test(CFG.url+CFG.anonKey))sb=window.supabase.createClient(CFG.url,CFG.anonKey,{auth:{persistSession:true,autoRefreshToken:true,storageKey:'laperku-auth'}})}catch(e){}
function setNet(off){$('#net').hidden=!off}
const VIEWS={lib:'',songs:'cancion',agenda:'agenda',sounds:'sonidos',users:'usuarios',me:'perfil'};
const TABI={lib:0,songs:0,agenda:1,sounds:2,users:3,me:4};let songOpen=false;
function go(v,fromHash){if(!VIEWS.hasOwnProperty(v))v='lib';if(v==='lib')setTimeout(renderLib,0);if(v==='songs'&&!state.songs.length)v='lib';if(v==='sounds'&&!isAdmin)v='lib';if(v==='users'&&!canUsers)v='lib';if(v==='agenda'&&!feat('calendar'))v='lib';if(v==='agenda')setTimeout(()=>{renderAgenda();loadAgenda()},0);if(v!=='songs'&&v!=='lib'&&playing)stop();if(v==='songs'&&document.body.dataset.view==='lib'&&playing&&false)stop();closeSheet();
 const prev=document.body.dataset.view||'lib';if(prev!==v){const d=TABI[v]-TABI[prev]||(v==='songs'?1:prev==='songs'&&v==='lib'?-1:0);document.body.classList.remove('slide-l','slide-r');void document.body.offsetWidth;if(d)document.body.classList.add(d>0?'slide-r':'slide-l');clearTimeout(go.t);go.t=setTimeout(()=>document.body.classList.remove('slide-l','slide-r'),320)}
 if(v==='songs')songOpen=true;else if(v==='lib')songOpen=false;
 document.body.dataset.view=v;document.querySelectorAll('.tab').forEach(b=>{const on=TABI[b.dataset.tab]===TABI[v];b.classList.toggle('on',on);if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 if(v==='users')loadUsers();if(v==='me')renderMe();
 if(!fromHash){const h=VIEWS[v];if(('#'+h)!==location.hash&&!(h===''&&!location.hash)){try{history.pushState(null,'',h?'#'+h:location.pathname+location.search)}catch(e){location.hash=h}}}
 window.scrollTo(0,0);setTimeout(topCalc,0)}
function fromHash(){const h=location.hash.slice(1);if(/^bolo=/.test(h)){ag.deep=decodeURIComponent(h.slice(5));try{history.replaceState(null,'','#agenda')}catch(e){}go('agenda',true);agDeep();return}const v=Object.keys(VIEWS).find(k=>VIEWS[k]===h&&h)||'lib';go(v,true)}
function openMenu(on){if(!$('#drawer'))return;const d=$('#drawer');d.hidden=!on;$('#menuBtn').setAttribute('aria-expanded',on);if(on){$('#dWho').textContent=$('#whoName').textContent;const f=d.querySelector('.ditem.on')||d.querySelector('.ditem');setTimeout(()=>f&&f.focus(),30)}else $('#menuBtn').focus()}
window.addEventListener('popstate',fromHash);
let topLimit=120;
function topCalc(){}
function topCheck(){}
window.addEventListener('scroll',()=>{topCheck();closeColMenu()},{passive:true});document.addEventListener('scroll',e=>{if(e.target&&e.target.classList&&e.target.classList.contains('scroll'))closeColMenu()},{passive:true,capture:true});document.addEventListener('keydown',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.cue!=null&&(e.key==='Enter'||e.key===' ')){e.preventDefault();t.click()}if(e.key==='Escape'){closeColMenu();closeSheet()}});window.addEventListener('resize',topCalc,{passive:true});
document.addEventListener('contextmenu',e=>{if(!canEdit()&&!feat('loop'))return;const c=e.target.closest&&e.target.closest('#editorBox .cell[data-s],#editorBox [data-cue]');if(!c)return;e.preventDefault();
 const k=c.dataset.cue!=null?+c.dataset.cue:+c.dataset.s;colLi=c.dataset.li!=null?+c.dataset.li:null;if(c.dataset.si!=null&&+c.dataset.si!==cur.sec){cur.sec=+c.dataset.si;renderTabs()}openColMenu(c,k)});
document.addEventListener('pointerdown',e=>{if(gsel&&!e.shiftKey&&e.target.closest&&e.target.closest('.cell[data-i]')){gsel=null;paintSel()}const p=e.target.closest('[data-pad]');if(!p)return;e.preventDefault();recTap(+p.dataset.pad,p)});
const tmo=(p,ms)=>Promise.race([p,new Promise((_,r)=>setTimeout(()=>r(new Error('Sin respuesta del servidor')),ms))]);
function offlineEnter(){const c=readCache();if(!(c&&c.me&&c.songs))return false;me=c.me;useData(c);setNet(true);enter();setStatus('Sin conexión: usando la última copia guardada en este dispositivo');return true}
const DK='laperku-draft';
function keepDraft(){try{localStorage.setItem(DK,JSON.stringify({id:me.id,songs:state.songs,samples:samplesDirty?state.samples:null,deleted:[...deleted]}))}catch(e){}}
function takeDraft(){let d=null;try{d=JSON.parse(localStorage.getItem(DK)||'null')}catch(e){}if(!d||!me||d.id!==me.id||me.role!=='admin')return;try{localStorage.removeItem(DK)}catch(e){}state.songs=d.songs;if(d.samples){state.samples=d.samples;samplesDirty=true;bufs={};if(ctx)Object.keys(state.samples).forEach(loadBuf)}(d.deleted||[]).forEach(x=>deleted.add(x));clamp();dirty();render();setStatus('Recuperados tus cambios sin guardar: dale a Guardar')}
function readCache(){try{return JSON.parse(localStorage.getItem(CK)||'null')}catch(e){return null}}
function writeCache(){try{localStorage.setItem(CK,JSON.stringify({me,songs:state.songs,samples:state.samples,credits:state.credits,vol:state.vol,instruments:state.instruments||null}))}catch(e){try{localStorage.setItem(CK,JSON.stringify({me,songs:state.songs,credits:state.credits,vol:state.vol,instruments:state.instruments||null}))}catch(e2){}}}
function useData(d){state.instruments=d.instruments||null;applyInst(state.instruments);instDirty=false;state.songs=d.songs||[];state.samples=d.samples||{};state.credits=d.credits||{};state.vol=Object.assign({},d.vol||{});if(state.vol._v!==2&&state.vol.tamb!=null)state.vol.tamb=state.vol.tamb/1.5;bufs={};if(ctx)Object.keys(state.samples).forEach(loadBuf);hist=[];isDirty=false;samplesDirty=false;deleted.clear();fixStrokes();clamp0();takeSnap()}
function clamp0(){cur.song=Math.max(0,Math.min(cur.song,state.songs.length-1));cur.sec=0;cur.rows=[];cur.mode='song'}
let editors={};
function whenTxt(d){try{const x=new Date(d),L=(window.LP_LANG&&LP_LANG.get()==='ca')?'ca-ES':'es-ES';return x.toLocaleDateString(L,{day:'numeric',month:'short'})+', '+x.toLocaleTimeString(L,{hour:'2-digit',minute:'2-digit'})}catch(e){return ''}}
async function loadEditors(){if(!sb)return;try{const r=await sb.rpc('song_editors');if(r.error)return;editors={};(r.data||[]).forEach(x=>{editors[x.song_id]=x});renderLastEdit()}catch(e){}}
function renderLastEdit(){const el=$('#lastEdit');if(!el)return;const so=state.songs.length&&song(),x=so&&editors[so.id];el.textContent=x&&x.editor?`Última edición: ${x.editor} · ${whenTxt(x.updated_at)}`:'';}
async function openHistory(){if(!sb||!canEdit())return;const so=song(),box=$('#histList');box.innerHTML='<p class="note">Cargando…</p>';openModal('#histModal',true);
 try{const r=await sb.rpc('song_history',{sid:so.id});if(r.error)throw r.error;const L=r.data||[];
  box.innerHTML=L.length?L.map(v=>`<div class="hrow"><div><b>${esc(whenTxt(v.edited_at||v.saved_at))}</b><span>${v.editor?esc(v.editor):'—'}${v.name!==so.name?' · '+esc(v.name):''}</span></div><button type="button" class="btn" data-hver="${v.id}">Recuperar</button></div>`).join(''):'<p class="note">Todavía no hay versiones anteriores. Se irán guardando cada vez que alguien guarde cambios.</p>'}
 catch(e){box.innerHTML='<p class="note">No se pudo cargar el historial. Si es la primera vez, falta ejecutar versiones.sql en Supabase.</p>'}}
async function restoreVersion(id){try{const r=await sb.from('song_versions').select('name,data').eq('id',id).single();if(r.error)throw r.error;const so=song(),d=r.data.data||{};
  edit(()=>{const keep=so.id;Object.keys(so).forEach(k=>{if(k!=='id')delete so[k]});Object.assign(so,d,{id:keep,name:r.data.name})});
  openModal('#histModal',false);cur.sec=0;cur.edSec=null;render();setStatus('Versión recuperada: dale a Guardar para quedártela, o Deshacer')}
 catch(e){setStatus('No se pudo recuperar esa versión')}}
async function load(){
 const [s,t]=await tmo(Promise.all([sb.from('songs').select('id,name,position,data').order('position'),sb.from('settings').select('key,value')]),8000);
 if(s.error)throw s.error;if(t.error)throw t.error;
 const set=Object.fromEntries(t.data.map(r=>[r.key,r.value]));
 useData({songs:s.data.map(r=>Object.assign({id:r.id,name:r.name},r.data)),samples:set.samples,credits:set.credits,vol:set.vol,instruments:set.instruments});
 writeCache();setNet(false);loadEditors();loadSndChanges();loadAgenda();
}
function enter(){editing=false;document.body.classList.remove('editing');document.body.dataset.view='lib';setTimeout(fromHash,0);isAdmin=me.role==='admin'||me.role==='director';canUsers=me.role==='admin'||me.role==='jefa';document.body.classList.add('in');document.body.classList.toggle('is-admin',isAdmin);document.body.classList.toggle('can-users',canUsers);document.body.classList.toggle('is-root',me.role==='admin');document.body.classList.toggle('has-cal',feat('calendar'));renderMe();$('#editBtn').setAttribute('aria-pressed','false');$('#editLbl').textContent='Editar';render();if(canUsers)loadUsers()}
function renderLang(){let l='ca';try{l=localStorage.getItem('laperku-lang')||'ca'}catch(e){}document.querySelectorAll('[data-lang]').forEach(b=>{b.classList.toggle('on',b.dataset.lang===l);b.setAttribute('aria-pressed',b.dataset.lang===l)})}
function renderMe(){if(!me)return;renderLang();updVer();renderPush();$('#meBig').textContent=ini(myName());$('#meName').textContent=myName();$('#meUser').textContent='@'+me.name;$('#meRole').textContent=ROLE[me.role]||me.role;$('#meInst').textContent=instName(me.instrument)}
async function membership(){const {data,error}=await tmo(sb.rpc('claim_membership'),5000);if(error)throw error;return data}
async function startSession(user){
 let m;try{m=await membership()}catch(e){const c=readCache();if(c&&c.me&&c.me.id===user.id){me=c.me;useData(c);setNet(true);enter();setStatus('Sin conexión: usando la última copia guardada en este dispositivo');return true}throw e}
 if(!m){await sb.auth.signOut();return false}
 me={id:user.id,name:m.username,role:m.role,mustChange:!!m.must_change,display:m.display_name||'',instrument:m.instrument||''};
 loadErr='';try{await load()}catch(e){const c=readCache();if(c&&c.songs){useData(c);setNet(true)}else loadErr='No se pudieron cargar las canciones ('+((e&&e.message)||'error')+').'}
 enter();takeDraft();if(me.mustChange)openPw(true);return true;
}
async function leave(){if(playing)stop();document.body.dataset.view='lib';try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}try{await sb.auth.signOut()}catch(e){}try{localStorage.removeItem(CK)}catch(e){}me=null;isAdmin=false;canUsers=false;users=[];useData({});closeModals();document.body.classList.remove('in','is-admin','can-users','is-root');$('#lu').value='';$('#lpw').value='';$('#lerr').textContent=''}
async function loadUsers(){if(!canUsers||!sb)return;
 let [m,i]=await Promise.all([sb.from('members').select('user_id,username'),sb.from('invites').select('username,role,must_change,display_name,instrument').order('username')]);if(i.error){dbOld=true;i=await sb.from('invites').select('username,role').order('username')}else dbOld=false;
 if(m.error||i.error){$('#users').innerHTML='<p class="empty">No se pudo cargar la lista de usuarios.</p>';return}
 const act=new Set(m.data.map(x=>x.username));users=i.data.map(x=>({username:x.username,role:x.role,mc:!!x.must_change,display:x.display_name||'',instrument:x.instrument||'',active:act.has(x.username)}));renderUsers()}
let uOpen=-1,uDraft=null,dbOld=false;
function canTouch(u){return me&&(me.role==='admin'||(me.role==='jefa'&&u.role!=='admin'))}
function uChanged(){const u=users[uOpen];return !!(u&&uDraft&&(uDraft.role!==u.role||uDraft.instrument!==u.instrument||uDraft.display!==u.display))}
function renderUsers(){const box=$('#users');if(!box)return;box.innerHTML=users.map((u,k)=>{const mine=me&&u.username===me.name,st=mine?'tú':!u.active?'aún no ha entrado':u.mc?'tiene que cambiar la contraseña':'';const open=uOpen===k,d=open?uDraft:u,ch=open&&uChanged();
 const roles=['viewer','director','jefa','admin'].filter(r=>r!=='admin'||me.role==='admin');
 return `<div class="urow${open?' open':''}${!mine&&(!u.active||u.mc)?' pending':''}" style="--c:${u.role==='admin'?'var(--red)':u.role==='viewer'?'var(--line2)':'var(--ink)'}"><div class="uline"><span class="uav">${ini(u.display||u.username)}</span><span class="uwho"><b>${esc(u.display||u.username)}</b><span>${u.display?'@'+esc(u.username)+' · ':''}${ROLE[u.role]||u.role}${u.instrument?' · '+instName(u.instrument):''}${st?' · '+st:''}</span></span>${canTouch(u)?`<button type="button" class="btn${ch?' primary':''}" data-uedit="${k}" aria-expanded="${open}">${open?(ch?'Guardar':'Cerrar'):'Editar'}</button>`:''}</div>${open?`<div class="uedit">
  <label class="ufield">Nombre visible<input type="text" maxlength="30" data-uname value="${esc(d.display)}" placeholder="${esc(u.username)}"></label>
  <div class="ufield"><span>Rol</span><div class="seg2" role="group" aria-label="Rol">${roles.map(r=>`<button type="button" data-urole="${r}" class="${d.role===r?'on':''}" aria-pressed="${d.role===r}">${ROLE[r]}</button>`).join('')}</div></div>
  <div class="ufield"><span>Instrumento</span><div class="chipopts" role="group" aria-label="Instrumento"><button type="button" data-uinst="" class="${!d.instrument?'on':''}">Ninguno</button>${INST.map(i=>`<button type="button" data-uinst="${i.id}" class="${d.instrument===i.id?'on':''}" aria-pressed="${d.instrument===i.id}">${i.name}</button>`).join('')}</div></div>
  <div class="uacts"><button type="button" class="btn" data-ureset="${k}">Restablecer contraseña</button>${mine?'':`<button type="button" class="btn danger" data-urm="${k}">Quitar</button>`}${ch?`<button type="button" class="btn" data-ucancel="1">Descartar cambios</button>`:''}</div>
 </div>`:''}</div>`}).join('')}
async function saveUser(){const u=users[uOpen];if(!u||!uDraft)return;
 const {error}=await sb.rpc('admin_update_user',{uname:u.username,new_role:uDraft.role,new_instrument:uDraft.instrument||'',new_name:uDraft.display||''});
 if(error){umsg(/function|schema|column/i.test(error.message)?'Falta actualizar la base de datos (roles.sql)':error.message);return false}
 umsg('Cambios de '+(uDraft.display||u.username)+' guardados');if(me&&u.username===me.name){me.role=uDraft.role;me.instrument=uDraft.instrument;me.display=uDraft.display;enter()}uOpen=-1;uDraft=null;loadUsers();return true}
async function boot(){try{if(localStorage.getItem('laperku-remember')==='0'&&!sessionStorage.getItem('laperku-alive')){localStorage.removeItem('laperku-auth');localStorage.removeItem(CK)}sessionStorage.setItem('laperku-alive','1')}catch(e){}
 if(!sb){if(offlineEnter())return;$('#lerr').textContent=window.supabase?'Falta configurar Supabase en js/config.js':'Sin conexión con el servidor. Prueba en un rato.';return}
 let sess=null;try{sess=(await tmo(sb.auth.getSession(),5000)).data.session}catch(e){if(offlineEnter())return}
 if(sess&&sess.user){try{if(await startSession(sess.user))return}catch(e){}}
 setTimeout(()=>{try{$('#lu').focus()}catch(e){}},50);
}
const song=()=>state.songs[cur.song];
const sec=()=>song().sections[cur.sec];
let flashT=null,snap=null,editing=false;
const canEdit=()=>isAdmin&&editing;
function updSave(flash){const b=$('#savebar');const show=isAdmin&&(isDirty||!!flash);b.hidden=!show;b.classList.toggle('flash',!isDirty);document.body.classList.toggle('sbar',show);
 $('#undo').disabled=!hist.length;$('#discard').disabled=!isDirty;$('#save').disabled=!isDirty}
function setStatus(t){$('#status').textContent=t;if(!isDirty&&isAdmin){updSave(true);clearTimeout(flashT);flashT=setTimeout(()=>updSave(false),2500)}else updSave()}
function takeSnapVol(){if(!snap)return;const d=JSON.parse(snap);d.vol=state.vol;snap=JSON.stringify(d)}
function takeSnap(){snap=JSON.stringify({songs:state.songs,samples:state.samples,credits:state.credits,vol:state.vol,instruments:state.instruments||null})}
let swPending=false;
function setEditing(on){editing=!!on&&isAdmin;if(!editing&&swPending&&!isDirty){location.reload();return}document.body.classList.toggle('editing',editing);$('#editBtn').setAttribute('aria-pressed',editing);$('#editLbl').textContent=editing?'Listo':'Editar';if(state.songs.length)render()}
function dirty(){if(!isAdmin)return;isDirty=true;setStatus('Sin guardar')}
function edit(fn){hist.push(JSON.stringify(state.songs));if(hist.length>80)hist.shift();fn();dirty()}
function undo(){if(!hist.length)return;state.songs=JSON.parse(hist.pop());clamp();dirty();render()}
function fixStrokes(){state.songs.forEach(so=>so.sections.forEach(x=>INST.forEach(i=>{const tr=x.tracks[i.id];if(tr)for(let k=0;k<tr.length;k++)if(tr[k]>i.strokes.length)tr[k]=1})))}
function clamp(){cur.song=Math.max(0,Math.min(cur.song,state.songs.length-1));if(!state.songs.length){cur.sec=0;return}cur.sec=Math.max(0,Math.min(cur.sec,song().sections.length-1))}
function confirm2(btn,fn){if(btn.dataset.armed){delete btn.dataset.armed;btn.textContent=btn.dataset.t;fn()}else{btn.dataset.t=btn.textContent;btn.dataset.armed=1;btn.textContent='¿Seguro? Toca otra vez';setTimeout(()=>{if(btn.dataset.armed){delete btn.dataset.armed;btn.textContent=btn.dataset.t}},2600)}}

/* ---------- render ---------- */
function render(){
 renderLib();
 if(!state.songs.length){document.body.classList.add('nosongs');$('#songSel').innerHTML='';$('#songTitle').textContent='Sin canciones';$('#songList').innerHTML='';updSave();$('#songName').value='';$('#editorBox').innerHTML='<p class="empty">'+esc(loadErr||('Todavía no hay canciones.'+(isAdmin?' Crea la primera con «Nueva canción».':'')))+'</p>';renderMixer();renderSounds();renderUsers();return}
 document.body.classList.remove('nosongs');renderSongBar();if($('#pkParts'))renderPick();renderTabs();renderEditor();renderMixer();renderArr();renderSpeed();renderSounds();renderUsers()}
function renderSongBar(){renderLastEdit();const ss=$('#songSoon');if(ss&&state.songs.length)ss.checked=!!song().soon;
 $('#songSel').innerHTML=state.songs.map((s,k)=>`<option value="${k}"${k===cur.song?' selected':''}>${esc(s.name)}</option>`).join('');
 $('#songName').value=song().name;$('#songTitle').textContent=song().name;
 $('#songList').innerHTML=state.songs.map((s,k)=>`<button type="button" class="songitem" data-song="${k}" aria-current="${k===cur.song}">${esc(s.name)}<small>${s.sections.length} partes · ${s.bpm} BPM</small></button>`).join('');
 updSave();setTimeout(topCalc,0);
}
function renderTabs(){
 {const L=new Set(playList());const sh=$('#sheet');if(sh)sh.dataset.v=cur.view;
 $('#secTabs').innerHTML=(editing?`<button type="button" data-secall="1" class="${cur.edSec==null?'on':''}">Lo que escuchas</button>`:'')+song().sections.map((s,k)=>editing?`<button type="button" data-sec="${k}" class="${cur.edSec===k?'on':''}">${esc(s.name)}</button>`:'').join('')+`<button type="button" id="newSec" class="edit-only">+ Sección</button>`;}
 const sc=sec(),bp=BPB(sc),bt=sc.steps/sc.sub;$('#secName').value=sc.name;$('#secMeter').value=bp+'-'+sc.sub;
 $('#durBars').value=Math.floor(bt/bp);$('#durBeats').value=bt%bp;$('#durBeats').max=bp-1;
 document.querySelectorAll('#viewSeg button').forEach(b=>b.classList.toggle('on',b.dataset.view===cur.view));renderSel();
}
const GL={dot:'<i></i>',acc:'<i>&gt;</i>',mute:'<i>×</i>',hand:'<i>m</i>'};
let edKey='';
let followHold=0,progAt=0;
function canFollow(){return performance.now()>followHold}
function holdFollow(){followHold=performance.now()+3500}
function autoScroll(sc,x){progAt=performance.now();sc.scrollLeft=Math.max(0,x)}
['wheel','touchstart','touchmove','pointerdown'].forEach(ev=>document.addEventListener(ev,e=>{if(e.target.closest&&e.target.closest('#editorBox .scroll'))holdFollow()},{passive:true,capture:true}));
document.addEventListener('scroll',e=>{const t=e.target;if(t&&t.classList&&t.classList.contains('scroll')&&t.closest&&t.closest('#editorBox')&&performance.now()-progAt>150)holdFollow()},{passive:true,capture:true});
function renderEditor(){const box=$('#editorBox'),old=box.querySelector('.scroll'),GL0=gridList(),key=cur.song+'|'+(GL0?'L'+GL0.join(','):cur.sec)+'|'+cur.view,x=old&&key===edKey?old.scrollLeft:0;
 const f=document.activeElement&&box.contains(document.activeElement)&&document.activeElement.dataset?{i:document.activeElement.dataset.i,s:document.activeElement.dataset.s,li:document.activeElement.dataset.li}:null;
 const wy=window.scrollY,bh=box.offsetHeight;box.style.minHeight=bh+'px';
 box.innerHTML=cur.view==='grid'?gridHTML():scoreSVG();edKey=key;const n=box.querySelector('.scroll');if(n&&x){progAt=performance.now();n.scrollLeft=x}
 if(Math.abs(window.scrollY-wy)>1)window.scrollTo(window.scrollX,wy);
 requestAnimationFrame(()=>{box.style.minHeight='';const m=box.querySelector('.scroll');if(m&&x&&Math.abs(m.scrollLeft-x)>1){progAt=performance.now();m.scrollLeft=x}if(Math.abs(window.scrollY-wy)>1)window.scrollTo(window.scrollX,wy)});
 if(f&&f.i!=null){const c=(f.li!=null&&box.querySelector(`[data-i="${f.i}"][data-s="${f.s}"][data-li="${f.li}"]`))||box.querySelector(`[data-i="${f.i}"][data-s="${f.s}"]`);if(c&&c.focus)try{c.focus({preventScroll:true})}catch(e){}}paintSel();paintLoop();renderLoop()}
function gridList(){const l=displayList();return l}
function cwNow(L){const so=song(),s0=so.sections[L[0]]||sec(),bb=s0.sub*BPB(s0),z=cur.zoom==null?1:cur.zoom;if(z>0)return [0,20,28,38][z];const W=Math.min(($('#accBody')&&$('#accBody').clientWidth)||innerWidth,innerWidth)-4;return Math.max(6,Math.floor((W-66)/(4*bb)))}
function gridAllHTML(L){const so=song(),segs=L.map((si,li)=>({si,li,s:so.sections[si]})).filter(x=>x.s);const n=segs.reduce((a,x)=>a+x.s.steps,0),cnt={},cw=cwNow(L),tiny=cw<18,multi=segs.length>1;
 let h=`<div class="scroll gridwrap all${tiny?' tiny':''}" style="--cw:${cw}px"><div class="grid" style="grid-template-columns:var(--hw) repeat(${n},var(--cw))">`;
 if(multi){h+=`<div class="corner"></div>`;segs.forEach((x,j)=>{const a=j>0&&segs[j-1].si===x.si?cnt.a+1:1;cnt.a=a;let tot=a;while(segs[j+tot-a+1]&&segs[j+tot-a+1].si===x.si)tot++;h+=`<div class="seglab" style="grid-column:span ${x.s.steps}"><span>${esc(x.s.name)}${tot>1?' · '+a+'/'+tot:''}</span></div>`})}
 const all=!solo.size;h+=`<button type="button" class="corner allbtn${all?' on':''}" data-soloall="1" aria-pressed="${all}">Todos</button>`;
 segs.forEach(({si,li,s})=>{const b=s.sub,bb=b*BPB(s);for(let k=0;k<s.steps;k++){const bar=k%bb===0,beat=k%b===0,cu=cue&&cue.id===s.id&&cue.step===k&&(cue.li==null||cue.li===li);h+=`<div class="num${bar?' b':''}${k===0&&multi&&li>0?' s0':''}${cu?' cue':''}" data-cue="${k}" data-si="${si}" data-li="${li}" role="button" tabindex="0" aria-label="${esc(s.name)}, columna ${k+1}">${cu?'▶':bar?(tiny?(k/bb+1):'c'+(k/bb+1)):(beat&&!tiny)?(k%bb)/b+1:''}</div>`}});
 INST.forEach((ins,i)=>{const on=all||solo.has(ins.id),mine=me&&me.instrument===ins.id,col=mine?'var(--red)':'var(--dotc)',alt=i%2?' alt':'';
  h+=`<button type="button" class="rh${on?'':' off'}${alt}${mine?' mine':''}" style="--c:${col}" data-soloins="${ins.id}" aria-pressed="${!all&&solo.has(ins.id)}" aria-label="${ins.name}: ${!all&&solo.has(ins.id)?'quitar de los que suenan':'escuchar solo este'}"><span class="nm">${ins.short}</span></button>`;
  segs.forEach(({si,li,s})=>{const b=s.sub,bb=b*BPB(s),tr=s.tracks[ins.id]||[];for(let k=0;k<s.steps;k++){const v=tr[k],st=v?ins.strokes[v-1]:null;
   h+=`<button type="button" class="cell${st?' '+st.l:''}${k%b===0?' bt':''}${k%bb===0?' bar':''}${k===0&&multi&&li>0?' s0':''}${on?'':' off'}${alt}" style="--c:${col}" data-i="${i}" data-s="${k}" data-si="${si}" data-li="${li}" aria-label="${esc(s.name)}, ${ins.name} paso ${k+1}: ${st?st.n:'vacío'}">${st?GL[st.l]:''}</button>`}});
 });
 return h+'</div></div>';
}
function gridHTML(){return gridAllHTML(displayList())}
function gridHTML_old(){

 {const L=gridList();if(L)return gridAllHTML(L)}
 const s=sec(),n=s.steps,b=s.sub,bb=b*BPB(s);
 let h=`<div class="scroll gridwrap"><div class="grid" style="grid-template-columns:var(--hw) repeat(${n},minmax(34px,1fr))"><div class="corner"></div>`;
 for(let k=0;k<n;k++){const bar=k%bb===0,beat=k%b===0,cu=cue&&cue.id===s.id&&cue.step===k;h+=`<div class="num${bar?' b':''}${cu?' cue':''}" data-cue="${k}" role="button" tabindex="0" aria-label="Columna ${k+1}${cu?', aquí empieza a sonar':''}">${cu?'▶':bar?'c'+(k/bb+1):beat?(k%bb)/b+1:'·'}</div>`}
 INST.forEach((ins,i)=>{
  h+=`<div class="rh" style="--c:${ins.color}"><span class="nm"><b>${ins.name}</b><i>${ins.short}</i></span>${msBtns(ins)}<button type="button" class="ms edit-only" data-clr="${i}" aria-label="Vaciar fila de ${ins.name}">×</button></div>`;
  const tr=s.tracks[ins.id];
  for(let k=0;k<n;k++){const v=tr[k],st=v?ins.strokes[v-1]:null;
   h+=`<button type="button" class="cell${st?' '+st.l:''}${k%b===0?' bt':''}${k%bb===0?' bar':''}" style="--c:${ins.color}" data-i="${i}" data-s="${k}" aria-label="${ins.name} paso ${k+1}: ${st?st.n:'vacío'}">${st?GL[st.l]:''}</button>`}
 });
 return h+'</div></div>';
}
const tool={len:0,stk:1,del:false};
function durs(sub){return sub===3?[{n:'Negra',d:'1 tiempo',l:3},{n:'Corchea de tresillo',d:'⅓ de tiempo',l:1}]:[{n:'Negra',d:'1 tiempo',l:4},{n:'Corchea',d:'½ tiempo',l:2},{n:'Semicorchea',d:'¼ de tiempo',l:1}]}
function palHTML(s){const ds=durs(s.sub);if(!tool.len||!ds.some(x=>x.l===tool.len))tool.len=ds[0].l;
 return `<div class="pal"><div class="palg"><span>Figura</span>${ds.map(x=>`<button type="button" class="palb" data-tlen="${x.l}" aria-pressed="${!tool.del&&tool.len===x.l}">${x.n}<small>${x.d}</small></button>`).join('')}<button type="button" class="palb del" data-tdel="1" aria-pressed="${tool.del}">Silencio<small>borra</small></button></div>
 <div class="palg"><span>Golpe</span>${[[1,'Normal / abierto'],[2,'Fuerte / apagado'],[3,'Mano (repe)']].map(([v,n])=>`<button type="button" class="palb" data-tstk="${v}" aria-pressed="${tool.stk===v}">${n}</button>`).join('')}</div>
 <p class="palnote">Toca encima de la línea del instrumento, en el tiempo donde quieras la figura.</p></div>`}
function scoreSVG(){
 const so=song(),Ls=displayList(),segs=Ls.map((si,li)=>({si,li,s:so.sections[si]})).filter(x=>x.s),multi=segs.length>1;
 const n=segs.reduce((a,x)=>a+x.s.steps,0),L=96,SW=30,RH=64,T=multi?30:10,W=L+n*SW+16,H=T+INST.length*RH+8,ink='currentColor';
 let g=(canEdit()?palHTML(sec()):'')+`<div class="scroll svgwrap"><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Partitura">`;
 let off=0;const offs=segs.map(x=>{const o=off;off+=x.s.steps;return o});
 segs.forEach(({li,s},j)=>{for(let k=0;k<s.steps;k++)g+=`<rect class="ph" data-li="${li}" data-s="${k}" x="${L+(offs[j]+k)*SW}" y="0" width="${SW}" height="${H}"/>`;
  if(multi){const x0=L+offs[j]*SW;g+=`<line x1="${x0-2}" x2="${x0-2}" y1="4" y2="${H-4}" stroke="var(--red)" stroke-width="${j?2.5:0}"/><text x="${x0+4}" y="18" font-size="12" font-weight="800" fill="var(--red)">${esc(s.name)}</text>`}});
 INST.forEach((ins,i)=>{const y=T+i*RH+40;
  const icol=me&&me.instrument===ins.id?'var(--red)':'currentColor';g+=`<text x="8" y="${y+5}" font-size="13" font-weight="500" fill="${icol}">${ins.short}</text>`;
  g+=`<line x1="${L-6}" x2="${W-12}" y1="${y}" y2="${y}" stroke="${ink}" stroke-width="1.2" opacity=".55"/>`;
  segs.forEach(({si,s},j)=>{const n2=s.steps,b=s.sub,bb=b*BPB(s),tr=s.tracks[ins.id]||[],X=k=>L+(offs[j]+k)*SW;
   for(const k of [...Array(Math.floor(n2/bb)+1).keys()].map(q=>q*bb).concat(n2%bb?[n2]:[]))g+=`<line x1="${X(k)-2}" x2="${X(k)-2}" y1="${y-16}" y2="${y+16}" stroke="${ink}" stroke-width="${k===0||k===n2?2:1.2}" opacity=".7"/>`;
   for(let gs=0;gs<n2;gs+=b){
    const idx=[];for(let k=gs;k<gs+b&&k<n2;k++)if(tr[k])idx.push(k);
    const sx=k=>X(k)+SW/2+5.5;
    if(!idx.length){const cx=X(gs)+b*SW/2;g+=`<path d="M${cx-3} ${y-12} l6 6 l-5 5 l5 6 c-5 -2 -8 1 -4 5" fill="none" stroke="${ink}" stroke-width="2.2" stroke-linecap="round" opacity=".75"/>`;continue}
    idx.forEach(k=>{const v=tr[k],st=ins.strokes[v-1]||ins.strokes[0],l=st.l,x=X(k)+SW/2;
     g+=`<g class="nh" data-li="${segs[j].li}" data-s="${k}">`;if(l==='mute')g+=`<path d="M${x-5} ${y-4.5} L${x+5} ${y+4.5} M${x-5} ${y+4.5} L${x+5} ${y-4.5}" stroke="${icol}" stroke-width="2"/>`;
     else g+=`<ellipse cx="${x}" cy="${y}" rx="6" ry="4.4" transform="rotate(-20 ${x} ${y})" fill="${icol}" stroke="${icol}" stroke-width="1.8"/>`;g+='</g>';
     g+=`<line x1="${x+5.5}" x2="${x+5.5}" y1="${y-1}" y2="${y-28}" stroke="${ink}" stroke-width="1.5"/>`;
     if(l==='acc')g+=`<path d="M${x-4} ${y-39} L${x+4} ${y-35.5} L${x-4} ${y-32}" fill="none" stroke="${icol}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>`;
    });
   if(idx.length>1){const a=sx(idx[0])-.75,z=sx(idx[idx.length-1])+.75;g+=b===3?`<rect x="${a}" y="${y-29}" width="${z-a}" height="3.6" fill="${ink}"/><text x="${(a+z)/2}" y="${y+17}" font-size="11" font-weight="800" text-anchor="middle" fill="${ink}">3</text>`:`<rect x="${a}" y="${y-29}" width="${z-a}" height="3.6" fill="${ink}"/>${idx.some(k=>(k-gs)%2===1)?`<rect x="${a}" y="${y-23.5}" width="${z-a}" height="3.6" fill="${ink}"/>`:''}`}
    else if(idx[0]!==gs){const x=sx(idx[0]),two=b!==3&&(idx[0]-gs)%2===1;g+=`<path d="M${x} ${y-28} q2 6 8 9${two?` M${x} ${y-22} q2 6 8 9`:''}" fill="none" stroke="${ink}" stroke-width="2"/>`}
   }
   for(let k=0;k<n2;k++)g+=`<rect class="hit" data-i="${i}" data-s="${k}" data-si="${si}" x="${X(k)}" y="${y-30}" width="${SW}" height="48" rx="4"><title>${ins.name} paso ${k+1}</title></rect>`;
  });
 });
 return g+'</svg></div>';
}
const BPB=s=>s.bpb||2;
function stepSec(s,bpm){return 60/bpm/s.sub}
function renderArr(){
 const so=song(),by=Object.fromEntries(so.sections.map(s=>[s.id,s])),can=canEdit();
 $('#arr').innerHTML=so.arr.length?so.arr.map((a,k)=>{const s=by[a.s];if(!s)return'';return `<div class="chip arow" data-row-i="${k}"><span class="apick"><b>${esc(s.name)}</b><span class="x">${a.r} ${a.r===1?'vez':'veces'}</span><span class="eq" aria-hidden="true"><i></i><i></i><i></i></span></span>${can?`<span class="actl"><button type="button" data-ar="${k}" data-op="-" aria-label="Una vez menos">−</button><button type="button" data-ar="${k}" data-op="+" aria-label="Una vez más">+</button><button type="button" data-ar="${k}" data-op="l" aria-label="Subir">↑</button><button type="button" data-ar="${k}" data-op="r" aria-label="Bajar">↓</button><button type="button" data-ar="${k}" data-op="x" aria-label="Quitar">✕</button></span>`:''}</div>`}).join(''):'<p class="empty">La estructura está vacía. Añade partes abajo.</p>';
 $('#arrAdd').hidden=!can;$('#addLbl').textContent='Añadir parte a la estructura';
 $('#addOpts').innerHTML=so.sections.map(s=>`<button type="button" class="addopt" data-add="${esc(s.id)}">${esc(s.name)}</button>`).join('');
 let t=0;so.arr.forEach(a=>{const s=by[a.s];if(s)t+=s.steps*a.r*stepSec(s,bpmNow())});$('#dur').textContent='Duración de la canción completa: '+fmt(t);
 markRow();
}
function markRow(){const r=playing&&pos&&pos.rows?pos.rows[pos.li]:-1;document.querySelectorAll('#arr .arow').forEach(x=>x.classList.toggle('playing',+x.dataset.rowI===r))}
const LOCKED=['Bisbal','Mascletà','Cáscaras'],CARDC=['c-lime','c-yel','c-red','c-gry'];
const IC_PLAY='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg>',IC_PAUSE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.5v14H7zm6.5 0H17v14h-3.5z"/></svg>',IC_GO='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.3 5.3 8 6.6l5.4 5.4L8 17.4l1.3 1.3 6.7-6.7z"/></svg>',IC_LOCK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a5 5 0 0 0-5 5v3H5.5v12h13V10H17V7a5 5 0 0 0-5-5zm-3 5a3 3 0 0 1 6 0v3H9z"/></svg>';
function songLen(so){let t=0;const by=Object.fromEntries(so.sections.map(x=>[x.id,x]));so.arr.forEach(a=>{const x=by[a.s];if(x)t+=x.steps*a.r*stepSec(x,so.bpm)});return t}
function renderLib(){const L=$('#libList');if(!L)return;let ci=0;
 const cards=state.songs.map((so,k)=>{const t=songLen(so),lock=!!so.soon,on=k===cur.song&&playing;
  if(lock&&!isAdmin)return `<div class="scard locked"><div class="sc-top"><b class="sc-name">${esc(so.name)}</b><span class="sc-go">${IC_LOCK}</span></div><p class="sc-meta">Próximamente</p></div>`;
  const c=lock?'locked':CARDC[ci++%CARDC.length];
  return `<div class="scard ${c}" data-open="${k}" role="link" tabindex="0" aria-label="Abrir ${esc(so.name)}"><div class="sc-top"><b class="sc-name">${esc(so.name)}</b><span class="sc-go">${lock?IC_LOCK:IC_GO}</span></div><p class="sc-meta">${lock?'Próximamente':so.bpm+' bpm<span class="dot"></span>'+fmt(t)}</p>${lock?'':`<div class="sc-strip"><button type="button" class="qplay${on?' on':''}" data-qplay="${k}" aria-label="${on?'Parar':'Escuchar'} ${esc(so.name)}">${on?IC_PAUSE:IC_PLAY}</button><span class="qbar" data-k="${k}" role="slider" aria-label="Posición en ${esc(so.name)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${resumeAt&&resumeAt.song===k&&listTotal(playList())?Math.round(timeAt(resumeAt.li,resumeAt.step)/listTotal(playList())*100):0}%"></i></span><span class="qtime">${fmt(t)}</span></div>`}</div>`}).join('');
 const have=new Set(state.songs.map(x=>x.name.trim().toLowerCase()));
 const ph=LOCKED.filter(n=>!have.has(n.toLowerCase())).map(n=>isAdmin?`<div class="scard locked" data-newlocked="${esc(n)}" role="button" tabindex="0" aria-label="Crear ${esc(n)}"><div class="sc-top"><b class="sc-name">${esc(n)}</b><span class="sc-go">${IC_LOCK}</span></div><p class="sc-meta">Próximamente</p></div>`:`<div class="scard locked"><div class="sc-top"><b class="sc-name">${esc(n)}</b><span class="sc-go">${IC_LOCK}</span></div><p class="sc-meta">Próximamente</p></div>`).join('');
 const add=isAdmin?`<button type="button" class="scard addcard" data-newsong="1"><span class="addplus" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"/></svg></span><span>Nueva canción</span></button>`:'';
 L.innerHTML=(cards+ph)?(cards+ph+add):(add||'<p class="empty">'+esc(loadErr||'Todavía no hay canciones.')+'</p>')}
function libProg(p){const b=document.querySelector(`.qplay[data-qplay="${cur.song}"]`);if(!b)return;const i=b.parentNode.querySelector('.qbar i');if(i)i.style.width=Math.round(p*100)+'%'}
const IC_ON='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 5V4L7 9zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4z"/></svg>';
const IC_OFF='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 5V4L7 9zm13-.6 1.4-1.4 2.1 2.1 2.1-2.1 1.4 1.4-2.1 2.1 2.1 2.1-1.4 1.4-2.1-2.1-2.1 2.1-1.4-1.4 2.1-2.1z"/></svg>';
const IC_SOLO='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0-9 9v7a2 2 0 0 0 2 2h3v-8H5v-1a7 7 0 0 1 14 0v1h-3v8h3a2 2 0 0 0 2-2v-7a9 9 0 0 0-9-9z"/></svg>';
function msBtns(ins){const m=mute.has(ins.id),s=solo.has(ins.id);return `<button type="button" class="ms${m?' on':''}" data-m="${ins.id}" aria-pressed="${m}" aria-label="${m?'Activar':'Silenciar'} ${ins.name}" title="${m?'Activar':'Silenciar'}">${m?IC_OFF:IC_ON}</button><button type="button" class="ms${s?' on s':''}" data-so="${ins.id}" aria-pressed="${s}" aria-label="Escuchar solo ${ins.name}" title="Escuchar solo">${IC_SOLO}</button>`}
const LVK='laperku-vol';let myVol={};try{myVol=JSON.parse(localStorage.getItem(LVK)||'{}')||{}}catch(e){}
const VOL=id=>myVol[id]!=null?myVol[id]:(state.vol&&state.vol[id]!=null?state.vol[id]:1);
function saveMyVol(){try{localStorage.setItem(LVK,JSON.stringify(myVol))}catch(e){}}
try{if(!localStorage.getItem('laperku-volmig2')){if(myVol.tamb!=null){myVol.tamb=Math.round(myVol.tamb/1.5*20)/20;saveMyVol()}localStorage.setItem('laperku-volmig2','1')}}catch(e){}
function renderMixer(){$('#mixer').innerHTML=INST.map(i=>{const v=Math.round(VOL(i.id)*100);return `<div class="mx"><span>${i.name}</span><input type="range" min="0" max="150" step="5" value="${v}" style="--pct:${v/1.5}%" data-vol="${i.id}" aria-label="Volumen de ${i.name}"><output>${v}%</output>${msBtns(i)}</div>`}).join('')}
let sndChanges={},sndOpen=null,sndList=null;
async function loadSndChanges(){if(!sb||!isAdmin)return;try{const r=await sb.rpc('sound_changes');if(r.error)return;sndChanges={};(r.data||[]).forEach(x=>{sndChanges[x.skey]=x});renderSounds()}catch(e){}}
function sndHistHTML(key){const c=sndChanges[key],open=sndOpen===key;
 let h='';
 if(open){h+='<div class="shlist">'+(sndList==null?'<p class="note">Cargando…</p>':sndList.err?'<p class="note">No se pudo cargar. Si es la primera vez, falta ejecutar sonidos-historial.sql en Supabase.</p>':sndList.length?sndList.map(v=>`<div class="hrow"><div><b>${esc(whenTxt(v.edited_at||v.saved_at))}</b><span>${v.editor?esc(v.editor):'—'} · ${v.kb} KB</span></div><span class="hbtns"><button type="button" class="btn" data-sverplay="${v.id}" aria-label="Escuchar">▶</button><button type="button" class="btn" data-sverget="${v.id}">Recuperar</button></span></div>`).join(''):'<p class="note">Todavía no hay grabaciones anteriores de este sonido.</p>')+'</div>'}
 return h}
async function openSndHist(key){if(sndOpen===key){sndOpen=null;renderSounds();return}sndOpen=key;sndList=null;renderSounds();
 try{const r=await sb.rpc('sound_history',{sk:key});if(r.error)throw r.error;if(sndOpen===key){sndList=r.data||[];renderSounds()}}catch(e){if(sndOpen===key){sndList={err:1};renderSounds()}}}
async function sndVerData(id){const r=await sb.from('sound_versions').select('skey,data').eq('id',id).single();if(r.error)throw r.error;return r.data}
async function playSndVer(id){try{ensureAudio();const v=await sndVerData(id),bin=atob(v.data),u=new Uint8Array(bin.length);for(let k=0;k<bin.length;k++)u[k]=bin.charCodeAt(k);const b=await new Promise((res,rej)=>ctx.decodeAudioData(u.buffer,res,rej));const s=ctx.createBufferSource();s.buffer=b;s.connect(master);s.start()}catch(e){setStatus('No se pudo reproducir esa grabación')}}
async function getSndVer(id){try{const v=await sndVerData(id);state.samples[v.skey]=v.data;delete bufs[v.skey];samplesDirty=true;loadBuf(v.skey);dirty();sndOpen=null;renderSounds();setStatus('Grabación recuperada: dale a Guardar para que la tenga todo el grupo');setTimeout(()=>{const [i,n]=v.skey.split('.');preview(i,+n)},150)}catch(e){setStatus('No se pudo recuperar esa grabación')}}
function renderSounds(){
 const cr=Object.values(state.credits||{});$('#credits').textContent=cr.length?'Sonidos de Freesound. '+cr.join(' · '):'';const ed=isAdmin;
 const baseBtns=(sel,attr)=>BASE.map(b=>`<button type="button" ${attr}="${b.id}" class="${sel===b.id?'on':''}" aria-pressed="${sel===b.id}">${BASEN[b.id]}</button>`).join('');
 $('#sounds').innerHTML=INST.map(ins=>{const open=ed&&instEdit&&instEdit.id===ins.id;
  return `<div class="si${open?' editing':''}" style="--c:${ins.color}"><div class="sih"><h3>${esc(ins.name)}</h3>${ed?`<button type="button" class="sie" data-iedit="${ins.id}">${open?'Cerrar':'Editar'}</button>`:''}</div>${open?`<div class="ief"><label class="ufield">Nombre<input type="text" maxlength="24" data-iname value="${esc(instEdit.name)}"></label><label class="ufield">Nombre corto (en el gráfico)<input type="text" maxlength="7" data-ishort value="${esc(instEdit.short)}"></label><div class="ufield"><span>Suena como</span><div class="chipopts">${baseBtns(instEdit.base,'data-ibase')}</div></div><div class="uacts"><button type="button" class="btn primary" data-isave="1">Aplicar</button><button type="button" class="btn danger" data-idel="${ins.id}">Quitar instrumento</button></div></div>`:''}${ins.strokes.map((st,k)=>{const key=ins.id+'.'+(k+1),smp=state.samples[key];
  return `<div class="st"><span class="lbl">${st.n}</span><span class="sbtns"><button type="button" data-try="${key}">Probar</button><label class="admin-only">Cargar<input type="file" accept="audio/*" data-key="${key}"></label>${smp?`<button type="button" class="admin-only" data-rm="${key}">Quitar</button>`:''}${ed?`<button type="button" class="admin-only obtn" data-shist="${key}" aria-expanded="${sndOpen===key}">${sndOpen===key?'Cerrar':'Anteriores'}</button>`:''}</span><small class="sz">${smp?'Grabación · '+Math.round(smp.length*.75/1024)+' KB':'Sonido sintético'}${ed&&sndChanges[key]&&sndChanges[key].editor?' · Último cambio: '+esc(sndChanges[key].editor)+' · '+esc(whenTxt(sndChanges[key].updated_at)):''}</small>${ed?sndHistHTML(key):''}</div>`}).join('')}</div>`}).join('')
 +(ed?(instAdd?`<div class="si addinst open"><div class="sih"><h3>Nuevo instrumento</h3></div><div class="ief"><label class="ufield">Nombre<input type="text" maxlength="24" data-aname value="${esc(instAdd.name)}" placeholder="Ej.: Timbal"></label><label class="ufield">Nombre corto (en el gráfico)<input type="text" maxlength="7" data-ashort value="${esc(instAdd.short)}" placeholder="Timb."></label><div class="ufield"><span>Suena como (hasta que cargues sus grabaciones)</span><div class="chipopts">${baseBtns(instAdd.base,'data-abase')}</div></div><div class="uacts"><button type="button" class="btn primary" data-acreate="1">Añadir instrumento</button><button type="button" class="btn" data-acancel="1">Cancelar</button></div></div></div>`:`<button type="button" class="si addinst" data-ainit="1"><span class="addplus" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"/></svg></span><span>Añadir instrumento</span></button>`):'');
}
function instChanged(){state.instruments=instList();instDirty=true;dirty();render();renderSounds();if(typeof renderMixer==='function')renderMixer();applyGains()}

/* ---------- audio ---------- */
let ctx=null,master,gains={},noiseBuf,bufs={};
let silentEl=null;
function silentUrl(){const n=4000,b=new ArrayBuffer(44+n),v=new DataView(b),w=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))};w(0,'RIFF');v.setUint32(4,36+n,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);w(36,'data');v.setUint32(40,n,true);for(let i=0;i<n;i++)v.setUint8(44+i,128);return URL.createObjectURL(new Blob([b],{type:'audio/wav'}))}
function playThroughSilent(){try{if(navigator.audioSession){if(navigator.audioSession.type!=='playback')navigator.audioSession.type='playback';return}}catch(e){}
 try{if(!silentEl){silentEl=document.createElement('audio');silentEl.setAttribute('playsinline','');silentEl.loop=true;silentEl.preload='auto';silentEl.src=silentUrl()}const p=silentEl.play();if(p&&p.catch)p.catch(()=>{})}catch(e){}}
let audioStale=false,audioRetry=false;
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!playing&&ctx)audioStale=true});
window.addEventListener('pageshow',e=>{if(e.persisted&&ctx&&!playing)audioStale=true});
function resetAudio(){try{if(ctx&&ctx.state!=='closed')ctx.close()}catch(e){}ctx=null;gains={};bufs={};audioStale=false}
function ensureAudio(){
 playThroughSilent();
 if(ctx&&(audioStale||ctx.state==='closed'||ctx.state==='interrupted'))resetAudio();
 if(!ctx){
  ctx=new (window.AudioContext||window.webkitAudioContext)();
  const comp=ctx.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=4;
  master=ctx.createGain();master.gain.value=.8;master.connect(comp);comp.connect(ctx.destination);
  INST.forEach(i=>{const g=ctx.createGain();g.connect(master);gains[i.id]=g});
  noiseBuf=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);const d=noiseBuf.getChannelData(0);for(let k=0;k<d.length;k++)d[k]=Math.random()*2-1;
  applyGains();Object.keys(state.samples).forEach(loadBuf);
 }
 if(ctx.state!=='running'){const c0=ctx;ctx.resume().catch(()=>{});if(!audioRetry)setTimeout(()=>{if(ctx===c0&&c0.state!=='running'&&playing){audioRetry=true;stop();resetAudio();start();setTimeout(()=>{audioRetry=false},1500);if(ctx&&ctx.state!=='running')setStatus('Toca otra vez reproducir para activar el sonido')}},700)}
}
function gainFor(id){if(!gains[id]&&ctx){const g=ctx.createGain();g.connect(master);gains[id]=g;const i=INST.find(x=>x.id===id);g.gain.value=i?i.lvl*VOL(id):.8}return gains[id]}
function synFor(id){const i=INST.find(x=>x.id===id);return SYN[(i&&i.base)||id]||SYN.repe}
function applyGains(){if(!ctx)return;INST.forEach(i=>{const on=solo.size?solo.has(i.id):!mute.has(i.id);gainFor(i.id).gain.setTargetAtTime(on?i.lvl*VOL(i.id):0,ctx.currentTime,.01)})}
function loadBuf(key){const b64=state.samples[key];if(!b64||!ctx)return;try{const bin=atob(b64),u=new Uint8Array(bin.length);for(let k=0;k<bin.length;k++)u[k]=bin.charCodeAt(k);ctx.decodeAudioData(u.buffer,b=>{bufs[key]=b},()=>{})}catch(e){}}
function env(g,t,peak,dec){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+.003);g.gain.exponentialRampToValueAtTime(.0001,t+dec)}
function tone(t,f0,f1,drop,dec,type,peak,dest){const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+drop);env(g,t,peak,dec);o.connect(g);g.connect(dest);o.start(t);o.stop(t+dec+.05)}
function chb(t,type,f,q,att,dec,peak,dest){const s=ctx.createBufferSource(),fl=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noiseBuf;fl.type=type;fl.frequency.value=f;fl.Q.value=q;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+att);g.gain.exponentialRampToValueAtTime(.0001,t+att+dec);s.connect(fl);fl.connect(g);g.connect(dest);s.start(t,Math.random()*.5);s.stop(t+att+dec+.05)}
function noise(t,type,f,q,dec,peak,dest){const s=ctx.createBufferSource(),fl=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noiseBuf;fl.type=type;fl.frequency.value=f;fl.Q.value=q;env(g,t,peak,dec);s.connect(fl);fl.connect(g);g.connect(dest);s.start(t,Math.random()*.5);s.stop(t+dec+.05)}
function surdo(f,open,t,d){tone(t,f*1.8,f,.07,open?1.1:.17,'sine',1,d);tone(t,f*3.1,f*2.2,.03,open?.3:.08,'sine',.22,d);noise(t,'lowpass',700,.7,.035,.4,d)}
const SYN={
 repe:(t,v,d)=>{if(v===1){tone(t,520,400,.02,.15,'triangle',.55,d);noise(t,'highpass',3500,.7,.05,.25,d)}
  else if(v===2){tone(t,570,410,.02,.24,'triangle',.95,d);tone(t,1500,900,.01,.05,'square',.16,d);noise(t,'bandpass',2600,.9,.13,.75,d)}
  else{tone(t,370,300,.03,.2,'sine',.5,d);noise(t,'lowpass',2200,.7,.03,.22,d)}},
 caja:(t,v,d)=>{const a=v===2;noise(t,'highpass',a?1700:2600,.6,a?.22:.08,a?.95:.3,d);noise(t,'bandpass',5200,1.2,a?.12:.04,a?.45:.12,d);tone(t,330,190,.03,a?.09:.04,'triangle',a?.5:.14,d)},
 zurdo:(t,v,d)=>surdo(52,v===1,t,d),
 contra:(t,v,d)=>surdo(66,v===1,t,d),
 cort:(t,v,d)=>surdo(84,v===1,t,d),
 choc:(t,v,d)=>{const a=v===2;chb(t,'bandpass',7800,1.1,.02,a?.12:.075,a?.45:.2,d);chb(t+.015,'highpass',9500,.7,.005,a?.06:.035,a?.2:.08,d);for(let i=0,n=a?5:3;i<n;i++)chb(t+.02+Math.random()*(a?.06:.04),'bandpass',9000*(.85+Math.random()*.3),3,.001,.006+Math.random()*.008,(a?.2:.1)*(.5+Math.random()*.5),d)},
 tamb:(t,v,d)=>{if(v===1){tone(t,1080,840,.015,.09,'triangle',.6,d);noise(t,'highpass',5000,.8,.025,.35,d)}else{tone(t,920,760,.01,.035,'triangle',.4,d);noise(t,'bandpass',3000,1,.02,.2,d)}}
};
function hit(id,v,t){const key=id+'.'+v,b=bufs[key],d=gainFor(id);if(b){const s=ctx.createBufferSource();s.buffer=b;s.connect(d);s.start(t)}else synFor(id)(t,v,d)}
function preview(id,v){ensureAudio();const d=gainFor(id),on=solo.size?solo.has(id):!mute.has(id);if(!on){const g=ctx.createGain();g.gain.value=INST.find(i=>i.id===id).lvl*VOL(id);g.connect(master);const key=id+'.'+v;if(bufs[key]){const s=ctx.createBufferSource();s.buffer=bufs[key];s.connect(g);s.start()}else synFor(id)(ctx.currentTime+.01,v,g)}else hit(id,v,ctx.currentTime+.01)}

/* ---------- transport ---------- */
let cue=null,colK=-1,colLi=null;
function cueSi(){if(!cue)return -1;return song().sections.findIndex(x=>x.id===cue.id)}
function setCue(k,cli){resumeAt=null;const id=sec().id;cli=cli==null?null:cli;cue=(cue&&cue.id===id&&cue.step===k&&cue.li===cli)?null:{id,step:k,li:cli};if(cue&&playing&&pos&&pos.list.join()!==playList().join()){stop();start();renderEditor();return}if(cue&&playing&&pos){const si=cueSi();let li=cue.li!=null&&pos.list[cue.li]===si?cue.li:pos.list[pos.li]===si?pos.li:pos.list.indexOf(si);if(li>=0){q=[];pos.li=li;pos.step=cue.step;endAt=0;nextT=ctx.currentTime+.05;lastStart={key:lsKey(),li,step:cue.step}}}if(cue&&!playing)start();renderEditor()}
function closeColMenu(){const m=$('#colMenu');if(m)m.hidden=true;colK=-1}
function openColMenu(el,k){const m=$('#colMenu');colK=k;const on=cue&&cue.id===sec().id&&cue.step===k&&cue.li===colLi;m.querySelector('[data-col="play"]').textContent=on?'Quitar el inicio de aquí':'▶ Reproducir desde aquí';m.querySelector('[data-col="del"]').disabled=sec().steps<=1;m.querySelectorAll('.editit').forEach(b=>b.hidden=!canEdit());const lo=feat('loop');m.querySelectorAll('.loopit').forEach(b=>b.hidden=!lo);m.querySelector('[data-col="lx"]').hidden=!lo||!loopOk();m.hidden=false;const r=el.getBoundingClientRect(),w=m.offsetWidth,h=m.offsetHeight;let x=Math.min(Math.max(8,r.left+r.width/2-w/2),innerWidth-w-8),y=r.bottom+6;if(y+h>innerHeight-8)y=Math.max(8,r.top-h-6);m.style.left=x+'px';m.style.top=y+'px'}
function colOp(k,op){const s=sec();if(op==='del'&&s.steps<=1)return;edit(()=>{INST.forEach(i=>{const a=s.tracks[i.id]||(s.tracks[i.id]=new Array(s.steps).fill(0));if(op==='del')a.splice(k,1);else a.splice(op==='after'?k+1:k,0,0)});s.steps+=op==='del'?-1:1});if(cue&&cue.id===s.id){if(op==='del'&&cue.step===k)cue=null;else if(op==='del'&&cue.step>k)cue.step--;else if(op==='before'&&cue.step>=k)cue.step++;else if(op==='after'&&cue.step>k)cue.step++;if(cue&&cue.step>=s.steps)cue=null}renderTabs();renderEditor();renderArr();setStatus(op==='del'?'Columna borrada':'Columna de silencio añadida')}
let startT=0,playing=false,timer=null,nextT=0,pos=null,q=[],endAt=0;
let imId=null;
function closeInsMenu(){const m=$('#insMenu');if(m)m.hidden=true}
function openInsMenu(el,id){imId=id;const m=$('#insMenu'),on=solo.size&&solo.has(id);m.querySelector('[data-im="solo"]').textContent=on?'Quitar de los que suenan':'Escuchar solo este';m.hidden=false;const r=el.getBoundingClientRect(),w=m.offsetWidth,h=m.offsetHeight;let x=Math.min(Math.max(8,r.right+6),innerWidth-w-8),y=r.top;if(y+h>innerHeight-8)y=Math.max(8,innerHeight-h-8);m.style.left=x+'px';m.style.top=y+'px'}
let bpIns=null;
function bpSecObj(){return song().sections[+$('#bpSec').value]}
function bpInfo(){const s=bpSecObj();if(!s)return null;const bb=s.sub*BPB(s),nb=Math.ceil(s.steps/bb),num=(id,d)=>{const v=parseInt($(id).value,10);return Number.isFinite(v)?v:d};
 let A=Math.min(Math.max(1,num('#bpA',1)),nb),B=Math.min(Math.max(A,num('#bpB',A)),nb),C=Math.min(Math.max(1,num('#bpC',B+1)),nb),len=B-A+1,N=Math.max(1,num('#bpN',1));
 if($('#bpEnd').checked)N=Math.max(1,Math.ceil((nb-C+1)/len));const last=C-1+N*len;return {s,bb,nb,A,B,C,N,len,last}}
function bpHint(){const x=bpInfo(),ins=INST.find(i=>i.id===bpIns);if(!x||!ins)return;$('#bpN').disabled=$('#bpEnd').checked;if($('#bpEnd').checked)$('#bpN').value=x.N;
 const to=Math.min(x.last,x.nb);let t=x.C>x.nb?'':`Se escribirá ${x.len>1?'del compás '+x.A+' al '+x.B:'el compás '+x.A} en los compases ${x.C}${to>x.C?' a '+to:''} de ${ins.name}, reemplazando lo que haya.`;
 if(x.last>x.nb)t+=` La sección termina en el compás ${x.nb}: lo que no quepa se queda fuera.`;$('#bpHint').textContent=t}
function openBarPanel(id){const ins=INST.find(i=>i.id===id);if(!ins)return;bpIns=id;const so=song(),L=displayList(),si=cur.edSec!=null?cur.edSec:(L.includes(cur.sec)?cur.sec:L[0]);
 $('#bpT').textContent='Copiar y pegar compases · '+ins.name;$('#bpSec').innerHTML=so.sections.map((s,k)=>`<option value="${k}"${k===si?' selected':''}>${esc(s.name)}</option>`).join('');$('#bpSecW').hidden=so.sections.length<2;
 $('#bpA').value=1;$('#bpB').value=1;$('#bpC').value=2;$('#bpN').value=1;$('#bpEnd').checked=false;$('#barPanel').hidden=false;bpHint()}
function bpApply(){const x=bpInfo(),ins=INST.find(i=>i.id===bpIns);if(!x||!ins||!canEdit())return;const {s,bb}=x;
 edit(()=>{const tr=s.tracks[ins.id]||(s.tracks[ins.id]=new Array(s.steps).fill(0)),src=[];for(let j=0;j<x.len*bb;j++)src.push(tr[(x.A-1)*bb+j]||0);
  for(let r=0;r<x.N;r++)for(let j=0;j<src.length;j++){const k=(x.C-1)*bb+r*src.length+j;if(k<s.steps)tr[k]=src[j]}});
 $('#barPanel').hidden=true;renderEditor();setStatus('Compases pegados en '+ins.name)}
document.addEventListener('input',e=>{if(e.target.closest&&e.target.closest('#barPanel'))bpHint()});
document.addEventListener('change',e=>{if(e.target.closest&&e.target.closest('#barPanel'))bpHint()});
function arrSecs(){const so=song(),seen=new Set(),out=[];so.arr.forEach(a=>{const i=so.sections.findIndex(x=>x.id===a.s);if(i>=0&&!seen.has(i)){seen.add(i);out.push(i)}});if(!out.length)so.sections.forEach((x,i)=>out.push(i));return out}
function edPlay(){return editing&&cur.edSec!=null&&!!song().sections[cur.edSec]}
function pkStr(){return (cur.pick||[]).join(',')+(edPlay()?'#'+cur.edSec:'')}
let lastStart=null;function lsKey(){return cur.song+'|'+cur.mode+'|'+pkStr()}
function rowsList(){const so=song(),out=[];if(edPlay())return [{si:cur.edSec,row:-1}];
 if(cur.mode!=='song'&&cur.pick&&cur.pick.length){cur.pick.forEach(id=>{const i=so.sections.findIndex(x=>x.id===id);if(i>=0)out.push({si:i,row:-1})});if(out.length)return out}
 so.arr.forEach((a,k)=>{const i=so.sections.findIndex(x=>x.id===a.s);if(i>=0)for(let r=0;r<a.r;r++)out.push({si:i,row:k})});return out}
function displayList(){if(editing&&cur.edSec!=null&&song().sections[cur.edSec])return [cur.edSec];const l=playList();return l.length?l:[cur.sec]}
function setRows(r){cur.rows=[];cur.pick=[];cur.mode='song'}
function setPick(ids){cur.pick=ids;cur.mode=ids.length?'sel':'song';cur.edSec=null}
function selList(){return rowsList().map(x=>x.si)}
function playList(){return rowsList().map(x=>x.si)}
let resumeAt=null;
function pause(){if(playing&&pos)resumeAt={song:cur.song,mode:cur.mode,pick:pkStr(),li:pos.li,step:pos.step};stop();if(resumeAt){const t=listTotal(playList()),done=timeAt(resumeAt.li,resumeAt.step);setProg(t?done/t:0,0);libProg(t?done/t:0)}}
function timeAt(li,step){const so=song(),L=playList();let t=0;for(let i=0;i<li&&i<L.length;i++){const x=so.sections[L[i]];if(x)t+=x.steps*stepSec(x,bpmNow())}const x=so.sections[L[li]];if(x)t+=step*stepSec(x,bpmNow());return t}
function posAt(frac){const so=song(),L=playList(),tot=listTotal(L);let t=Math.max(0,Math.min(.999,frac))*tot;for(let i=0;i<L.length;i++){const x=so.sections[L[i]];if(!x)continue;const d=x.steps*stepSec(x,bpmNow());if(t<d)return {li:i,step:Math.floor(t/stepSec(x,bpmNow()))};t-=d}return {li:0,step:0}}
function seekTo(frac){const p=posAt(frac);if(playing&&pos){q=[];pos.li=p.li;pos.step=p.step;endAt=0;nextT=ctx.currentTime+.05}else{resumeAt={song:cur.song,mode:cur.mode,pick:pkStr(),li:p.li,step:p.step}}const t=listTotal(playList());setProg(t?timeAt(p.li,p.step)/t:0,0);libProg(t?timeAt(p.li,p.step)/t:0)}
function mediaMeta(){try{if(!('mediaSession' in navigator))return;const so=song();navigator.mediaSession.metadata=new MediaMetadata({title:so?so.name:'La Perku',artist:'La Perku',album:'La Perku App',artwork:[{src:'icons/icon-192.png',sizes:'192x192',type:'image/png'},{src:'icons/icon-512.png',sizes:'512x512',type:'image/png'}]});
 if(!mediaMeta.h){mediaMeta.h=1;const A=(a,f)=>{try{navigator.mediaSession.setActionHandler(a,f)}catch(e){}};A('play',()=>{if(!playing)start()});A('pause',()=>{if(playing)pause()});A('stop',()=>{if(playing)stop()});A('previoustrack',()=>{const b=$('#prev');b&&b.click()});A('nexttrack',()=>{const b=$('#next');b&&b.click()})}}catch(e){}}
function mediaState(on){try{if('mediaSession' in navigator)navigator.mediaSession.playbackState=on?'playing':'paused'}catch(e){}}
function cuePos(list){const c=cuePos0(list);if(loopOk()&&(lpBefore(c.li,c.step)||lpPast(c.li,c.step)))return {li:loop.a.li,step:loop.a.step};return c}
function cuePos0(list){const si=cueSi();if(si<0)return {li:0,step:0};const li=cue.li!=null&&list[cue.li]===si?cue.li:list.indexOf(si);if(li>=0&&cue.step<song().sections[si].steps)return {li,step:cue.step};return {li:0,step:0}}
function start(){ensureAudio();const list=playList();if(!list.length){setStatus('Añade secciones a la estructura para tocar la canción completa');return}
 pos={list,li:0,step:0,rows:rowsList().map(x=>x.row)};{const c=cuePos(list);pos.li=c.li;pos.step=c.step}if(resumeAt&&resumeAt.song===cur.song&&resumeAt.mode===cur.mode&&resumeAt.pick===pkStr()&&list[resumeAt.li]!=null){pos.li=resumeAt.li;pos.step=resumeAt.step}resumeAt=null;lastStart={key:lsKey(),li:pos.li,step:pos.step};endAt=0;nextT=ctx.currentTime+.08;startT=nextT;playing=true;timer=setInterval(tick,25);tick();requestAnimationFrame(draw);setPlay(true);mediaMeta();mediaState(true)}
function stop(){playing=false;try{if(silentEl)silentEl.pause()}catch(e){}clearInterval(timer);q=[];document.querySelectorAll('.now').forEach(e=>e.classList.remove('now'));document.querySelectorAll('.tabs .playing,.arow.playing').forEach(e=>e.classList.remove('playing'));setPlay(false);setProg(0,0);mediaState(false)}
let loop=null;
function loopKey(){return cur.song+'|'+playList().join(',')}
function loopOk(){return loop&&loop.key===loopKey()}
function lpPast(li,step){return li>loop.b.li||(li===loop.b.li&&step>loop.b.step)}
function lpBefore(li,step){return li<loop.a.li||(li===loop.a.li&&step<loop.a.step)}
function barOf(li,k){const L=displayList(),s=song().sections[L[li]];if(!s)return null;const bb=s.sub*BPB(s),b0=Math.floor(k/bb)*bb;return {li,a:b0,b:Math.min(s.steps-1,b0+bb-1),n:Math.floor(k/bb)+1,name:s.name}}
function setLoop(which,k,li){if(li==null)li=Math.max(0,displayList().indexOf(cur.sec));const bar=barOf(li,k);if(!bar)return;
 if(!loopOk())loop={key:loopKey(),a:{li,step:bar.a,n:bar.n},b:{li,step:bar.b,n:bar.n}};
 else if(which==='a')loop.a={li,step:bar.a,n:bar.n};else loop.b={li,step:bar.b,n:bar.n};
 if(lpPast(loop.a.li,loop.a.step)){const t=loop.a;loop.a={li:loop.b.li,step:loop.b.step-(loop.b.step%(song().sections[displayList()[loop.b.li]].sub*BPB(song().sections[displayList()[loop.b.li]]))),n:loop.b.n};const bt=barOf(t.li,t.step);loop.b={li:t.li,step:bt.b,n:bt.n}}
 renderLoop();paintLoop();if(playing&&pos&&(lpPast(pos.li,pos.step)||lpBefore(pos.li,pos.step))){q=[];pos.li=loop.a.li;pos.step=loop.a.step;endAt=0;nextT=ctx.currentTime+.05}}
function clearLoop(){loop=null;renderLoop();paintLoop()}
function loopLabel(){const L=displayList(),S=song().sections,na=S[L[loop.a.li]].name,nb=S[L[loop.b.li]].name;
 if(loop.a.li===loop.b.li)return `${na} · ${loop.a.n===loop.b.n?'compás '+loop.a.n:'compases '+loop.a.n+'–'+loop.b.n}`;return `${na} c. ${loop.a.n} → ${nb} c. ${loop.b.n}`}
function renderLoop(){const p=$('#loopPill');if(!p)return;const on=loopOk();p.hidden=!on;if(on)$('#loopTxt').textContent='⟲ Bucle: '+loopLabel()}
function paintLoop(){document.querySelectorAll('#editorBox .inloop').forEach(x=>x.classList.remove('inloop'));if(!loopOk())return;
 document.querySelectorAll('#editorBox [data-li]').forEach(x=>{const li=+x.dataset.li,k=+(x.dataset.s!=null?x.dataset.s:x.dataset.cue);if(isNaN(k))return;if(!lpBefore(li,k)&&!lpPast(li,k))x.classList.add('inloop')})}
function tick(){
 if(!playing)return;const so=song();
 while(!endAt&&nextT<ctx.currentTime+.12){
  if(loopOk()&&lpPast(pos.li,pos.step)){pos.li=loop.a.li;pos.step=loop.a.step}
  const si=pos.list[pos.li],s=so.sections[si];if(!s){stop();return}
  if(pos.step>=s.steps){pos.step=0;pos.li++;if(pos.li>=pos.list.length){if(cur.mode==='song'&&!edPlay()){endAt=nextT;break}const c=cuePos(pos.list);pos.li=c.li;pos.step=c.step}continue}
  INST.forEach(i=>{const tr=s.tracks[i.id];const v=tr&&tr[pos.step];if(v)hit(i.id,v,nextT)});
  q.push({t:nextT,si,step:pos.step,li:pos.li});nextT+=stepSec(s,bpmNow());pos.step++;
 }
 if(endAt&&ctx.currentTime>endAt+.3)stop();
}
function fmt(t){t=Math.max(0,Math.round(t));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')}
function listTotal(l){const so=song();let t=0;(l||[]).forEach(i=>{const s=so.sections[i];if(s)t+=s.steps*stepSec(s,bpmNow())});return t}
function songTotal(){return listTotal(playList())}
function setPlay(on){const b=$('#play');b.classList.toggle('on',on);b.setAttribute('aria-label',on?'Parar':'Tocar')}
function setProg(p,el){const pc=(Math.min(1,Math.max(0,p))*100)+'%';$('#prog').style.setProperty('--p',pc);$('#play').style.setProperty('--p',pc);if(document.body.dataset.view==='lib')libProg(Math.min(1,Math.max(0,p)));const tot=state.songs.length?listTotal(playing&&pos?pos.list:playList()):0;$('#ptime').textContent=fmt(el)+' / '+fmt(tot)}
function progress(e){const so=song();if(!pos||!pos.list)return;let done=0;for(let k=0;k<e.li;k++){const s=so.sections[pos.list[k]];if(s)done+=s.steps*stepSec(s,bpmNow())}const s=so.sections[e.si];done+=e.step*stepSec(s,bpmNow());const tot=listTotal(pos.list);setProg(tot?done/tot:0,done)}
function renderNow(){if(!state.songs.length)return;const so=song();$('#nowSong').textContent=so.name;
 const what=cur.mode==='song'?'Canción completa':(cur.pick||[]).map(id=>{const x=so.sections.find(y=>y.id===id);return x?x.name:''}).filter(Boolean).join(' + ')+' · en bucle';const pl=$('#pickLbl');if(pl)pl.textContent=cur.mode==='song'?'Canción completa':(cur.pick||[]).map(id=>{const x=so.sections.find(y=>y.id===id);return x?x.name:''}).filter(Boolean).join(' + ');
 $('#nowSec').textContent=what;if(!playing)setProg(0,0)}
function renderSel(){renderNow()}
let pkDraft=null;
function openPick(){}
function renderPick(){const so=song(),full=cur.mode==='song',P=$('#pkParts'),sel=new Set(cur.pick||[]);$('#pkFull').checked=full&&!pkOpen;$('#pickPanel').classList.toggle('open',pkOpen||!full);P.hidden=full&&!pkOpen;
 const pk=(cur.pick||[]).filter(id=>so.sections.some(x=>x.id===id)),many=pk.length>1,rest=arrSecs().map(i=>so.sections[i]).filter(x=>!sel.has(x.id));
 const chip=(x,n)=>`<span class="pkitem${n?' sel':''}"><label class="pkrow"><input type="checkbox" data-pk="${esc(x.id)}"${n?' checked':''}>${n&&many?`<b class="pkn">${n}</b>`:''}<span>${esc(x.name)}</span></label>${n&&many?`<button type="button" class="pkmv" data-pkmv="${esc(x.id)}" data-d="-1" aria-label="Mover ${esc(x.name)} antes"${n===1?' disabled':''}>‹</button><button type="button" class="pkmv" data-pkmv="${esc(x.id)}" data-d="1" aria-label="Mover ${esc(x.name)} después"${n===pk.length?' disabled':''}>›</button>`:''}</span>`;
 P.innerHTML=pk.map((id,k)=>chip(so.sections.find(x=>x.id===id),k+1)).join('')+rest.map(x=>chip(x,0)).join('')+(many?'<p class="pkhint">Suena en este orden. Usa ‹ › para cambiarlo.</p>':'')}
let pkOpen=false;
function applyPick(ids){const was=playing;setPick(ids);if(ids.length){const i=song().sections.findIndex(x=>x.id===ids[0]);if(i>=0)cur.sec=i}cue=null;if(was){stop();start()}renderPick();renderNow();renderTabs();renderEditor()}
function refreshPlaying(){if(!playing||!pos)return;const old=pos.list[pos.li];pos.list=playList();pos.rows=rowsList().map(x=>x.row);if(!pos.list.length){stop();return}const n=pos.list.indexOf(old);if(n<0){pos.li=0;pos.step=0;q=[];nextT=ctx.currentTime+.05}else pos.li=n}
function linkEd(){if(!state.songs.length)return;const l=playList();if(!playing&&l.length&&!l.includes(cur.sec))cur.sec=l[0];renderTabs();renderEditor()}
const APPV='103';
/* Funciones en pruebas: solo las ve el rol admin hasta que se pasan a todos.
   Para pasar una a todos ("pro"), se quita su nombre de BETA. */
const BETA=new Set(['loop','calendar','formation','chocalho']);
function feat(k){return !BETA.has(k)||(me&&me.role==='admin')}
function openPw(forced){$('#pwErr').textContent='';$('#pw1').value='';$('#pw2').value='';$('#pwUser').value=me?me.name:'';
 $('#pwHelp').textContent=forced?'Es la primera vez que entras (o te han restablecido la contraseña). Elige una contraseña nueva de al menos 6 caracteres para seguir.':'Elige una contraseña nueva de al menos 6 caracteres.';
 $('#pwModal').dataset.forced=forced?'1':'';$('#pwX').hidden=!!forced;$('#pwOut').hidden=!forced;openModal('#pwModal',true)}
async function savePw(){const a=$('#pw1').value,b=$('#pw2').value,er=$('#pwErr');er.textContent='';
 if(a.length<6){er.textContent='Tiene que tener al menos 6 caracteres';return}
 if(a!==b){er.textContent='Las dos contraseñas no coinciden';return}
 if(me&&norm(a)===me.name){er.textContent='No puede ser igual que tu usuario';return}
 const btn=$('#pwSave');btn.disabled=true;
 try{const r=await tmo(sb.auth.updateUser({password:a}),10000);if(r.error){er.textContent=/same|different/i.test(r.error.message)?'Tiene que ser distinta de la anterior':'No se pudo cambiar: '+r.error.message;return}
  try{await sb.rpc('password_changed')}catch(e){}
  if(me)me.mustChange=false;$('#pwModal').hidden=true;setStatus('Contraseña cambiada ✓');alertLite('Contraseña cambiada')}
 catch(e){er.textContent='Sin conexión. Prueba otra vez'}finally{btn.disabled=false}}
function parseSongText(txt){const out={secs:[],arr:null,bpm:null},sym={'.':0,'-':0,o:'dot','>':'acc',x:'mute',m:'hand'};let cs=null;
 const key=t=>t.toLowerCase().replace(/[^a-záéíóúñ]/g,'');
 const insBy={};INST.forEach(i=>{insBy[key(i.name)]=i;insBy[key(i.short)]=i;insBy[key(i.id)]=i});insBy.cortador=insBy.cortadores||insBy.cort;insBy.tamborin=insBy.tamb;insBy.tamborines=insBy.tamb;
 txt.replace(/\r/g,'').split('\n').forEach((raw,ln)=>{const l=raw.trim();if(!l)return;
  let m=l.match(/·\s*(\d{2,3})\s*bpm/i);if(m&&!cs){out.bpm=+m[1];return}
  if(/^estructura\s*:/i.test(l)){const body=l.replace(/^estructura\s*:/i,'').trim();if(body&&!/vac/i.test(body))out.arr=body.split(',').map(x=>{const mm=x.trim().match(/^(.*?)\s*[×x]\s*(\d+)$/i);return mm?{name:mm[1].trim(),r:+mm[2]}:{name:x.trim(),r:1}}).filter(a=>a.name);return}
  if(/^leyenda/i.test(l))return;
  m=l.match(/^\[(.+?)\]\s*(.*)$/);if(m){const rest=m[2];const bpm=rest.match(/(\d)\s*\/\s*4/);const sub=/semicorch/i.test(rest)?4:/tresill/i.test(rest)?3:(rest.match(/\((\d)\s*casillas/)||[])[1];cs={name:m[1].trim(),bpb:bpm?+bpm[1]:4,sub:+(sub||4),rows:{}};out.secs.push(cs);return}
  m=l.match(/^([A-Za-zÁÉÍÓÚáéíóúñÑ.]+)\s+(\|.*)$/);if(m&&cs){const ins=insBy[key(m[1])];if(!ins)throw new Error('Línea '+(ln+1)+': no reconozco el instrumento "'+m[1]+'"');
   const cells=[...m[2].replace(/[|\s]/g,'')];const arr=cells.map(c=>{const v=sym[c.toLowerCase()];if(v===undefined)throw new Error('Línea '+(ln+1)+': símbolo "'+c+'" desconocido');if(!v)return 0;let k=ins.strokes.findIndex(s=>s.l===v);if(k<0&&v==='mute')k=ins.strokes.findIndex(s=>s.l==='acc');if(k<0)k=0;return k+1});cs.rows[ins.id]=arr;return}
 });
 out.secs=out.secs.filter(x=>Object.keys(x.rows).length);if(!out.secs.length&&!out.arr&&!out.bpm)throw new Error('No encontré ninguna sección en el texto');return out}
function applySongText(txt){const p=parseSongText(txt),so=song(),ch=[];
 edit(()=>{if(p.bpm&&p.bpm!==so.bpm){ch.push('bpm '+so.bpm+' → '+p.bpm);so.bpm=p.bpm}
  p.secs.forEach(x=>{const steps=Math.max(...Object.values(x.rows).map(r=>r.length));let s=so.sections.find(y=>y.name.trim().toLowerCase()===x.name.toLowerCase());const isNew=!s;
   if(!s){s={id:uid(),name:x.name,steps,sub:x.sub,bpb:x.bpb,tracks:{}};so.sections.push(s)}
   const diff=[];if(!isNew&&(s.steps!==steps||s.sub!==x.sub||BPB(s)!==x.bpb))diff.push('duración');
   s.steps=steps;s.sub=x.sub;s.bpb=x.bpb;
   INST.forEach(i=>{const old=(s.tracks[i.id]||[]).join(',');const nw=x.rows[i.id]?x.rows[i.id].slice(0,steps):(isNew?[]:(s.tracks[i.id]||[]).slice(0,steps));while(nw.length<steps)nw.push(0);if(!isNew&&old!==nw.join(','))diff.push(i.short);s.tracks[i.id]=nw});
   if(isNew)ch.push('nueva sección «'+x.name+'»');else if(diff.length)ch.push('«'+x.name+'»: '+diff.join(', '));});
  if(p.arr){const by=n=>so.sections.find(y=>y.name.trim().toLowerCase()===n.toLowerCase());const miss=p.arr.filter(a=>!by(a.name)).map(a=>a.name);if(miss.length)throw new Error('La estructura nombra secciones que no existen: '+miss.join(', '));
   const na=p.arr.map(a=>({s:by(a.name).id,r:Math.max(1,Math.min(32,a.r))}));if(JSON.stringify(na)!==JSON.stringify(so.arr)){so.arr=na;ch.push('estructura')}}
 });
 clamp();render();return ch}
function songText(){const so=song();if(!so)return '';const by=Object.fromEntries(so.sections.map(x=>[x.id,x]));
 const sym={dot:'o',acc:'>',mute:'x'};const L=[];
 L.push(so.name+' · '+so.bpm+' bpm');
 L.push('Estructura: '+(so.arr.length?so.arr.map(a=>by[a.s]?by[a.s].name+' ×'+a.r:'').filter(Boolean).join(', '):'(vacía)'));
 L.push('Leyenda: . vacío · o normal/abierto · > fuerte · x apagado · | compás · espacio = tiempo');
 so.sections.forEach(x=>{const bp=BPB(x),bb=bp*x.sub,bt=x.steps/x.sub;
  L.push('');L.push('['+x.name+'] '+bp+'/4 '+(x.sub===3?'tresillos':'semicorcheas')+' · '+Math.floor(bt/bp)+' compases'+(bt%bp?' y '+(bt%bp)+' tiempos':'')+' ('+x.sub+' casillas por tiempo)');
  INST.forEach(i=>{const tr=x.tracks[i.id]||[];let r='|';for(let k=0;k<x.steps;k++){const v=tr[k];r+=v?sym[i.strokes[v-1].l]||'o':'.';if((k+1)%bb===0)r+='|';else if((k+1)%x.sub===0)r+=' '}if(x.steps%bb)r+='|';L.push((i.short+'      ').slice(0,7)+r)})});
 return L.join('\n')}
async function copySong(){const t=songText();let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch(e){}
 if(!ok){const a=document.createElement('textarea');a.value=t;a.setAttribute('readonly','');a.style.cssText='position:fixed;top:0;left:0;opacity:0';document.body.appendChild(a);a.select();a.setSelectionRange(0,t.length);try{ok=document.execCommand('copy')}catch(e){}a.remove()}
 setStatus(ok?'Canción copiada en texto: pégala en el chat':'No se pudo copiar');if(!isAdmin)alertLite(ok?'Canción copiada: pégala donde quieras':'No se pudo copiar')}
function alertLite(m){let el=$('#toast');if(!el){el=document.createElement('div');el.id='toast';el.className='toast';document.body.appendChild(el)}el.textContent=m;el.classList.add('show');clearTimeout(alertLite.t);alertLite.t=setTimeout(()=>el.classList.remove('show'),2500)}
function toggleRow(k){const r=(cur.rows||[]).slice(),i=r.indexOf(k);if(i>=0)r.splice(i,1);else{r.push(k);r.sort((a,b)=>a-b)}
 const was=cur.mode;setRows(r);if(playing){if(was!==cur.mode){stop();start()}else refreshPlaying()}
 if(!playing&&r.length){const a=song().arr[r[r.length-1]];const i=a?song().sections.findIndex(x=>x.id===a.s):-1;if(i>=0)cur.sec=i}
 renderArr();renderNow();linkEd()}
function toggleSel(){}
function skip(d){const so=song();
 if(playing&&pos&&pos.list){let li=pos.li;const curSi=pos.list[li];if(d>0){while(li<pos.list.length&&pos.list[li]===curSi)li++;if(li>=pos.list.length){if(cur.mode==='song'&&!edPlay()){stop();return}li=0}}else{while(li>0&&pos.list[li-1]===curSi)li--;li=Math.max(0,li-1);const s=pos.list[li];while(li>0&&pos.list[li-1]===s)li--}
  q=[];pos.li=li;pos.step=0;endAt=0;nextT=ctx.currentTime+.05;cur.sec=pos.list[li];renderTabs();renderEditor();return}
 cur.sec=(cur.sec+d+so.sections.length)%so.sections.length;renderTabs();renderEditor()}
const EDK='laperku-editor';
function setEd(open){}
function openAcc(v){const body=$('#accBody');if(cur.acc===v){cur.acc=null;body.hidden=true}else{cur.acc=v;cur.view=v;body.hidden=false;const b=document.querySelector(`.acchead[data-h="${v}"]`);b.after(body)}
 document.querySelectorAll('.acchead').forEach(h=>h.classList.toggle('open',h.dataset.h===cur.acc));
 document.querySelectorAll('[data-acc]').forEach(b=>b.setAttribute('aria-expanded',b.dataset.acc===cur.acc));body.dataset.v=cur.view;if(cur.acc){renderTabs();renderEditor()}}
function helpHTML(){const e=canEdit();return cur.view==='score'?`<p>Es la misma música que el gráfico, escrita en pentagrama: una línea por instrumento.</p><ul><li>Cabeza negra = golpe normal o abierto; × = apagado; &gt; encima = fuerte.</li><li>Las barras unen los golpes de un mismo tiempo; el 3 indica tresillo.</li><li>Arriba aparece el nombre de cada parte de lo que estás escuchando.</li>${e?'<li>Para editar: elige una figura en la paleta y toca encima de la línea. «Silencio» borra.</li>':''}</ul>`
 :`<p>Cada fila es un instrumento y cada casilla un trozo de tiempo. Las líneas gruesas separan compases y las finas, tiempos.</p><ul><li>Toca <b>Todos</b> para escuchar todos los instrumentos, o el nombre de uno (o varios) para escuchar solo esos.</li><li>Toca un número de arriba para que empiece a sonar desde ahí.</li><li>Con − y + haces el gráfico más pequeño o más grande.</li>${e?'<li>Para editar: toca una casilla para cambiar el golpe (vacío → normal → fuerte…). En los números de arriba también puedes añadir o borrar columnas.</li>':''}</ul>${e&&editing?'<div class="pconly"><p class="pchead">En el ordenador</p><ul><li>El primer clic selecciona la casilla y el segundo cambia el golpe.</li><li>Flechas: moverte por las casillas.</li><li>Mayúsculas + flechas o Mayúsculas + clic: seleccionar un bloque.</li><li>Ctrl+C copiar, Ctrl+X cortar y Ctrl+V pegar (Cmd en Mac).</li><li>Retroceso o Suprimir: vaciar la selección.</li><li>Ctrl+Z: deshacer.</li><li>Esc: quitar la selección.</li><li>Clic derecho en una casilla: añadir silencio o reproducir desde aquí.</li></ul></div>':''}`}
function openSheet(){if(!state.songs.length)return;const sh=$('#sheet');if(!sh.hidden)return;sh.hidden=false;document.body.classList.add('sheet-open');renderNow();renderTabs();renderEditor();requestAnimationFrame(()=>sh.classList.add('up'))}
function closeSheet(){const sh=$('#sheet');if(!sh||sh.hidden)return;sh.classList.remove('up');document.body.classList.remove('sheet-open');closeColMenu&&closeColMenu();setTimeout(()=>{if(!sh.classList.contains('up'))sh.hidden=true},220)}
function draw(){
 if(!playing)return;
 while(q.length&&q[0].t<=ctx.currentTime){const e=q.shift();
  const all=!!document.querySelector('#editorBox [data-li]');
  if(e.si!==cur.sec){cur.sec=e.si;renderTabs();if(!all)renderEditor()}
  document.querySelectorAll('.now').forEach(x=>x.classList.remove('now'));
  if(all){const cs=document.querySelectorAll(`.cell[data-li="${e.li}"][data-s="${e.step}"]`);cs.forEach(x=>x.classList.add('now'));const c=cs[0],sc=c&&c.closest('.scroll');if(c&&sc&&!$('#accBody').hidden&&canFollow()){const rh=sc.querySelector('.rh'),hw=rh?rh.getBoundingClientRect().width:0,r=c.getBoundingClientRect(),s=sc.getBoundingClientRect(),rel=r.left-s.left;if(rel<hw+2||rel+r.width>s.width-2)autoScroll(sc,sc.scrollLeft+rel-hw-34)}}
  {document.querySelectorAll(`#editorBox .nh[data-li="${e.li}"][data-s="${e.step}"]`).forEach(x=>x.classList.add('now'));const ph=document.querySelector(`#editorBox .ph[data-li="${e.li}"][data-s="${e.step}"]`);if(ph){ph.classList.add('now');const sc=ph.closest('.scroll'),x=+ph.getAttribute('x');if(sc&&canFollow()&&(x<sc.scrollLeft+110||x+30>sc.scrollLeft+sc.clientWidth))autoScroll(sc,x-130)}}
  document.querySelectorAll('.tabs [data-sec]').forEach(x=>x.classList.toggle('playing',+x.dataset.sec===e.si));
  markRow();
  progress(e);
 }
 requestAnimationFrame(draw);
}

/* ---------- samples upload ---------- */
function wav(data,sr){const b=new ArrayBuffer(44+data.length*2),v=new DataView(b),w=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))};
 w(0,'RIFF');v.setUint32(4,36+data.length*2,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,data.length*2,true);
 for(let i=0;i<data.length;i++){const s=Math.max(-1,Math.min(1,data[i]));v.setInt16(44+i*2,s<0?s*32768:s*32767,true)}return new Uint8Array(b)}
function b64(u){let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)}
async function loadFile(key,file){
 ensureAudio();setStatus('Procesando sonido…');
 try{
  const src=await new Promise((res,rej)=>file.arrayBuffer().then(a=>ctx.decodeAudioData(a,res,rej)).catch(rej));
  const ch=src.getChannelData(0);let pk=0;for(let k=0;k<ch.length;k++)pk=Math.max(pk,Math.abs(ch[k]));
  let st=0;while(st<ch.length&&Math.abs(ch[st])<pk*.04)st++;
  const off0=Math.max(0,st/src.sampleRate-.004),len=Math.min(1.4,src.duration-off0),SR=22050;
  const off=new (window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,Math.ceil(len*SR),SR);
  const bs=off.createBufferSource();bs.buffer=src;bs.connect(off.destination);bs.start(0,off0,len);
  const out=await off.startRendering(),d=out.getChannelData(0);let p=0;for(let k=0;k<d.length;k++)p=Math.max(p,Math.abs(d[k]));
  const gn=p>0?.95/p:1,fade=Math.floor(SR*.04);for(let k=0;k<d.length;k++){d[k]*=gn;const r=d.length-k;if(r<fade)d[k]*=r/fade}
  state.samples[key]=b64(wav(d,SR));samplesDirty=true;loadBuf(key);dirty();renderSounds();setStatus('Sonido cargado. Guarda para que lo tenga todo el grupo');
  setTimeout(()=>{const [id,v]=key.split('.');preview(id,+v)},150);
 }catch(e){setStatus('No se pudo leer ese archivo de audio')}
}

/* ---------- save ---------- */
async function save(){
 if(!isAdmin||!sb)return;setStatus('Guardando…');
 let ok=null;try{ok=(await tmo(sb.auth.getSession(),6000)).data.session;if(!ok)ok=(await tmo(sb.auth.refreshSession(),6000)).data.session}catch(e){}
 if(!ok||!ok.user||ok.user.id!==me.id){keepDraft();setStatus('Tu sesión ha caducado. Sal (menú → Salir) y vuelve a entrar: tus cambios se guardan en este dispositivo y se recuperan al entrar');return}
 try{
  const rows=state.songs.map((s,i)=>({id:s.id,name:s.name,position:i,data:Object.assign({bpm:s.bpm,sections:s.sections,arr:s.arr},s.soon?{soon:true}:{}),updated_by:me.id,updated_at:new Date().toISOString()}));
  if(rows.length){const r=await sb.from('songs').upsert(rows);if(r.error)throw r.error}
  if(deleted.size){const r=await sb.from('songs').delete().in('id',[...deleted]);if(r.error)throw r.error}
  const set=[{key:'credits',value:state.credits||{}}];if(samplesDirty)set.push({key:'samples',value:state.samples||{}});if(instDirty)set.push({key:'instruments',value:state.instruments||instList()});
  const r2=await sb.from('settings').upsert(set);if(r2.error)throw r2.error;
  isDirty=false;samplesDirty=false;instDirty=false;deleted.clear();hist=[];takeSnap();writeCache();setNet(false);try{localStorage.removeItem(DK)}catch(e){}setStatus('Guardado para todo el grupo ✓');loadEditors();loadSndChanges();return true;
 }catch(e){setStatus(navigator.onLine===false?'Sin conexión: no se ha podido guardar. Prueba cuando tengas internet':'No se pudo guardar: '+((e&&e.message)||'error'))}
}
function discard(){if(!snap)return;if(playing)stop();const d=JSON.parse(snap);state.songs=d.songs;state.samples=d.samples||{};state.credits=d.credits||{};state.vol=d.vol||{};state.instruments=d.instruments||null;applyInst(state.instruments);instDirty=false;bufs={};if(ctx)Object.keys(state.samples).forEach(loadBuf);hist=[];isDirty=false;samplesDirty=false;deleted.clear();clamp();applyGains();render();setStatus('Se deshicieron todos los cambios')}


/* ---------- velocidad y modales ---------- */
const SPEEDS=[{k:'slow',n:'Lento',f:.75},{k:'normal',n:'Normal',f:1},{k:'fast',n:'Rápido',f:1.15}];
let speed='normal',customBpm=null;
function bpmNow(){if(!state.songs.length)return 100;const b=song().bpm||100;if(speed==='custom'&&customBpm)return customBpm;const s=SPEEDS.find(x=>x.k===speed)||SPEEDS[1];return Math.round(b*s.f)}
function renderSpeed(){if(!state.songs.length)return;const b=song().bpm||100;
 $('#speeds').innerHTML=SPEEDS.map(s=>`<button type="button" class="spd" role="radio" aria-checked="${speed===s.k}" data-speed="${s.k}">${s.n}<small>${Math.round(b*s.f)} BPM</small></button>`).join('');
 const lbl=speed==='custom'?bpmNow()+' BPM':(SPEEDS.find(x=>x.k===speed)||SPEEDS[1]).n;$('#speedLbl').textContent=lbl;$('#speedBtn').classList.toggle('alt',speed!=='normal');
 $('#bpmOut').textContent=bpmNow();if(!playing)setProg(0,0)}
function setSpeed(k,bpm){speed=k;if(k==='custom')customBpm=bpm;renderSpeed()}
let lastFocus=null;
function openModal(id,on){const m=$(id);if(on){lastFocus=document.activeElement;m.hidden=false;const f=m.querySelector('[aria-checked=true],input,button');setTimeout(()=>f&&f.focus(),30)}else{m.hidden=true;if(lastFocus)try{lastFocus.focus()}catch(e){}}}
function closeModals(){recCancel();document.querySelectorAll('.modal:not([hidden])').forEach(m=>{if(m.id==='pwModal'&&m.dataset.forced)return;m.hidden=true});if(lastFocus)try{lastFocus.focus()}catch(e){}}


/* ---------- grabar tocando ---------- */
const rec={inst:'tamb',meter:'4-3',bpm:100,taps:[],run:false,timer:null,t0:0,next:0,k:0,last:0,res:null,metro:true,back:new Set(),bn:0,bnext:0};
function recOpen(){if(!canEdit()||!state.songs.length)return;if(playing)stop();const s=sec();rec.meter=(s.bpb||2)+'-'+s.sub;rec.bpm=Math.round((song().bpm||100)*.75);recShow('setup');recRenderSetup();openModal('#recModal',true)}
function recShow(w){$('#recSetup').hidden=w!=='setup';$('#recLive').hidden=w!=='live';$('#recRes').hidden=w!=='res'}
function recCompat(){const s=sec(),[bpb,sub]=rec.meter.split('-').map(Number);return s.sub===sub&&(s.bpb||2)===bpb}
function recRenderBack(){const s=sec(),ok=recCompat(),has=INST.filter(i=>s.tracks[i.id]&&s.tracks[i.id].some(v=>v));
 $('#recBack').innerHTML=`<button type="button" class="selc" data-rmetro="1" aria-pressed="${rec.metro}"><i></i>Metrónomo</button>`+(ok?has.map(i=>`<button type="button" class="selc" data-rback="${i.id}" aria-pressed="${rec.back.has(i.id)}" style="--c:${i.color}"><i></i>${i.name}</button>`).join(''):'');
 $('#recBackNote').textContent=!ok?`«${s.name}» usa otro compás: solo puede sonar el metrónomo.`:has.length?`Los instrumentos suenan con lo que ya tiene «${s.name}», en bucle.`:`«${s.name}» todavía está vacía: solo puede sonar el metrónomo.`}
function recRenderSetup(){$('#recInst').innerHTML=INST.map(i=>`<button type="button" class="selc" data-rinst="${i.id}" aria-pressed="${rec.inst===i.id}" style="--c:${i.color}"><i></i>${i.name}</button>`).join('');$('#recMeter').value=rec.meter;$('#recBpmOut').textContent=rec.bpm;recRenderBack()}
function recDims(){const [bpb,sub]=rec.meter.split('-').map(Number),beat=60/rec.bpm;return {bpb,sub,beat,step:beat/sub,barSteps:bpb*sub,bar:beat*bpb}}
function click(t,acc){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=acc?1760:1100;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(acc?.5:.3,t+.002);g.gain.exponentialRampToValueAtTime(.0001,t+.05);o.connect(g);g.connect(master);o.start(t);o.stop(t+.06)}
function recStart(){ensureAudio();const d=recDims(),ins=INST.find(i=>i.id===rec.inst);
 $('#padA').textContent=ins.strokes[0].n;$('#padB').textContent=(ins.strokes[1]||ins.strokes[0]).n;$('#recLive').style.setProperty('--c',ins.color);
 $('#recBeats').innerHTML=Array.from({length:d.bpb},()=>'<i></i>').join('');
 rec.taps=[];rec.last=0;rec.run=true;rec.t0=ctx.currentTime+.3+2*d.bar;rec.k=-2*d.bpb;rec.next=rec.t0-2*d.bar;rec.bn=-2*d.barSteps;rec.bnext=rec.t0-2*d.bar;const bk=recCompat()?[...rec.back]:[],bs=sec();recShow('live');
 rec.timer=setInterval(()=>{const d=recDims(),now=ctx.currentTime;while(rec.next<now+.12){if(rec.metro||rec.k<0)click(rec.next,((rec.k%d.bpb)+d.bpb)%d.bpb===0);rec.k++;rec.next+=d.beat}
  if(bk.length)while(rec.bnext<now+.12){const k=((rec.bn%bs.steps)+bs.steps)%bs.steps;bk.forEach(id=>{const v=(bs.tracks[id]||[])[k];if(v)hit(id,v,rec.bnext)});rec.bn++;rec.bnext+=d.step}
  const t=now-rec.t0;if(rec.taps.length&&now-rec.last>d.bar*1.25&&t>0)recFinish();else if(t>d.bar*16)recFinish()},25);requestAnimationFrame(recDraw)}
function recDraw(){if(!rec.run)return;const d=recDims(),t=ctx.currentTime-rec.t0,b=Math.floor(t/d.beat);
 if(t<0){const c=2*d.bpb+b;$('#recBar').textContent=c>=0?`Entrada ${Math.floor(c/d.bpb)+1}/2 · ${c%d.bpb+1}`:'Prepárate…'}else $('#recBar').textContent='Compás '+(Math.floor(b/d.bpb)+1);
 const cb=((b%d.bpb)+d.bpb)%d.bpb;document.querySelectorAll('#recBeats i').forEach((x,i)=>{x.classList.toggle('on',i===cb);x.classList.toggle('d',i===0)});requestAnimationFrame(recDraw)}
function recTap(v,el){if(!rec.run)return;const now=ctx.currentTime;if(rec.lastPad&&rec.lastPad.v===v&&now-rec.lastPad.t<.06)return;rec.lastPad={v,t:now};const lat=(ctx.outputLatency||0)+(ctx.baseLatency||0);hit(rec.inst,v,now);rec.taps.push({t:now-lat,v});rec.last=now;el.classList.add('hit');setTimeout(()=>el.classList.remove('hit'),90)}
function recStopRun(){rec.run=false;clearInterval(rec.timer)}
function recCancel(){if(rec.run)recStopRun();pvStop()}
function recFinish(){recStopRun();const d=recDims();const on=new Map(),raw=[];
 rec.taps.forEach(tp=>{const x=(tp.t-rec.t0)/d.step,k=x>=-.6?Math.max(0,Math.round(x)):-1;if(k>=0){on.set(k,Math.max(on.get(k)||0,tp.v));raw.push({x:Math.max(0,x),v:tp.v})}});
 if(!on.size){recShow('setup');$('#recTitle').textContent='Grabar tocando';return}
 const maxK=Math.max(...on.keys()),bars=Math.max(1,Math.ceil((maxK+1)/d.barSteps));let P=bars;
 for(let p=1;p<bars&&p<=8;p++){const L=(bars-p)*d.barSteps,off=p*d.barSteps;let m=0,u=0;for(let k=0;k<L;k++){const a=on.has(k),b=on.has(k+off);if(a||b)u++;if(a&&b)m++}if(u>=2&&m/u>=.7){P=p;break}}
 rec.res={on,raw,bars,P,d};recBuild();recShow('res')}
function recBuild(){pvStop();const {raw,bars,P,d}=rec.res,len=P*d.barSteps,reps=Math.ceil(bars/P),val=new Array(len).fill(0);
 // agrupa los toques de todas las vueltas que caen casi en el mismo sitio (evita golpes dobles)
 const xs=raw.map(r=>({p:((r.x%len)+len)%len,v:r.v})).sort((a,b)=>a.p-b.p),cl=[];
 xs.forEach(x=>{const c=cl[cl.length-1];if(c&&x.p-c.last<.75){c.ps.push(x.p);c.v=Math.max(c.v,x.v);c.last=x.p}else cl.push({ps:[x.p],v:x.v,last:x.p})});
 if(cl.length>1){const a=cl[0],z=cl[cl.length-1];if(a.ps[0]+len-z.last<.75){a.ps.push(...z.ps.map(p=>p-len));a.v=Math.max(a.v,z.v);cl.pop()}}
 const th=reps>=3?2:1;
 cl.forEach(c=>{if(c.ps.length<th)return;const m=c.ps.reduce((s,p)=>s+p,0)/c.ps.length,k=((Math.round(m)%len)+len)%len;val[k]=Math.max(val[k],c.v)});
 rec.res.pattern=val;
 const n=P===1?'1 compás':P+' compases';$('#recLen').textContent=n;
 $('#recMsg').textContent=P<bars?`Patrón de ${n}: lo tocaste ${Math.floor(bars/P)} ${Math.floor(bars/P)===1?'vez':'veces'} (${bars} compases grabados).`:`No encontré una repetición clara, así que uso los ${bars} compases grabados. Ajusta el largo si hace falta.`;
 const ins=INST.find(i=>i.id===rec.inst),pat=rec.res.pattern;
 $('#recPrev').innerHTML=`<div class="grid" style="grid-template-columns:repeat(${len},minmax(24px,1fr))">${pat.map((v,k)=>{const st=v?ins.strokes[v-1]:null;return `<div class="cell${st?' '+st.l:''}${k%d.sub===0?' bt':''}${k%d.barSteps===0?' bar':''}" style="--c:${ins.color}">${st?GL[st.l]:''}</div>`}).join('')}</div>`;
 const s=sec(),same=s.sub===d.sub;$('#recPut').textContent=`Poner en «${s.name}» (${ins.name})`;$('#recPut').disabled=!same;
 $('#recPutNote').textContent=same?`Se repite hasta llenar «${s.name}» y reemplaza lo que tenía ${ins.name}.`:`«${s.name}» usa otra subdivisión: crea una sección nueva.`}
const pv={run:false,timer:null,n:0,next:0};
function pvStop(){if(!pv.run)return;pv.run=false;clearInterval(pv.timer);const b=$('#recPlay');if(b)b.textContent='Escuchar'}
function recPlay(){if(pv.run){pvStop();return}ensureAudio();const {pattern,d}=rec.res,sd=60/(song().bpm||100)/d.sub;pv.run=true;pv.n=0;pv.next=ctx.currentTime+.1;$('#recPlay').textContent='Parar';
 pv.timer=setInterval(()=>{const now=ctx.currentTime;while(pv.next<now+.12){const k=pv.n%pattern.length,v=pattern[k];if(v)hit(rec.inst,v,pv.next);pv.n++;pv.next+=sd}},25)}
function recApply(newSec){pvStop();const {pattern,d}=rec.res,len=pattern.length;
 if(newSec){const ins=INST.find(i=>i.id===rec.inst);edit(()=>{const t=pat({},len);t[rec.inst]=pattern.slice();song().sections.push({id:uid(),name:ins.name+' grabado',steps:len,sub:d.sub,bpb:d.bpb,tracks:t});cur.sec=song().sections.length-1})}
 else{const s=sec();if(s.sub!==d.sub)return;edit(()=>{s.tracks[rec.inst]=Array.from({length:s.steps},(_,k)=>pattern[k%len])})}
 closeModals();setEd(true);render()}

/* ---------- events ---------- */
function setDur(bt){const s=sec();bt=Math.max(1,Math.min(256,Math.round(bt)));if(bt*s.sub===s.steps){renderTabs();return}edit(()=>resize(s,bt*s.sub,s.sub));renderTabs();renderEditor();renderArr()}
function resize(s,steps,sub){const os=s.sub;INST.forEach(i=>{const a=s.tracks[i.id]||[],o=new Array(steps).fill(0);a.forEach((v,k)=>{if(!v)return;const j=k*sub/os;if(Number.isInteger(j)&&j<steps)o[j]=v});s.tracks[i.id]=o});s.steps=steps;s.sub=sub}
function emptySec(name){return {id:uid(),name,steps:48,sub:3,bpb:4,tracks:pat({},48)}}
document.addEventListener('click',e=>{
 if(!$('#addMenu').hidden&&!e.target.closest('#arrAdd')){$('#addMenu').hidden=true;$('#addToggle').setAttribute('aria-expanded','false')}
 {const cb=e.target.closest('[data-col]');if(cb){const k=colK,op=cb.dataset.col;closeColMenu();if(k<0)return;if(op==='play')setCue(k,colLi);else if(op==='la'||op==='lb')setLoop(op==='la'?'a':'b',k,colLi);else if(op==='lx')clearLoop();else if(canEdit())colOp(k,op);return}
  if(!e.target.closest('#colMenu'))closeColMenu();}
 {const im=e.target.closest('[data-im]');if(im){const id=imId;closeInsMenu();if(im.dataset.im==='solo'){solo.has(id)?solo.delete(id):solo.add(id);if(solo.size===INST.length)solo.clear();applyGains();renderEditor();renderMixer()}else openBarPanel(id);return}
  if(!e.target.closest('#insMenu'))closeInsMenu();
  if(e.target.closest('[data-bpclose]')||e.target.id==='barPanel'){$('#barPanel').hidden=true;return}
  if(e.target.closest('#bpGo')){bpApply();return}
  const cq=e.target.closest('[data-cue]');if(cq){const k=+cq.dataset.cue;colLi=cq.dataset.li!=null?+cq.dataset.li:null;if(cq.dataset.si!=null&&+cq.dataset.si!==cur.sec){cur.sec=+cq.dataset.si;renderTabs()}if(canEdit()||feat('loop'))openColMenu(cq,k);else setCue(k,colLi);return}}
 if(e.target.closest('.qbar'))return;const t=e.target.closest('button,[data-i],label,[data-close],[data-mclose],[data-open],[data-newlocked]');if(!t)return;
 if(t.dataset.dur){if(!canEdit())return;const sc=sec(),bp=BPB(sc),bt=sc.steps/sc.sub;setDur(bt+(+t.dataset.d)*(t.dataset.dur==='bar'?bp:1));return}
 if(t.matches('.cell[data-i][data-s]')&&editing&&e.detail>0&&lastPtr!=='touch'&&lastPtr!=='pen'){const key=cellKey(t);if(e.shiftKey&&gActKey){const box=t.closest('.grid'),a=box&&box.querySelector(cellSel(gActKey));if(a){gsel={a:gPos(box,a),h:gPos(box,t)};paintSel();return}}if(gActKey!==key){gActKey=key;gsel=null;paintSel();try{t.focus({preventScroll:true})}catch(_){}return}}
 if(t.matches('[data-i][data-s]')){const i=+t.dataset.i,k=+t.dataset.s,ins=INST[i];{const x=sec(),tt=x&&(t.dataset.si!=null?song().sections[+t.dataset.si]:x);if(tt&&!tt.tracks[ins.id])tt.tracks[ins.id]=new Array(tt.steps).fill(0)}if(t.dataset.si!=null&&+t.dataset.si!==cur.sec){cur.sec=+t.dataset.si;renderTabs()}
  if(!canEdit()){const v=sec().tracks[ins.id][k];if(v)preview(ins.id,v);return}
  if(cur.view==='score'){const L=tool.len||1,st=Math.floor(k/L)*L,stk=Math.min(tool.stk,ins.strokes.length);
   edit(()=>{const tr=sec().tracks[ins.id];if(tool.del){for(let q=st;q<st+L&&q<tr.length;q++)tr[q]=0}else{tr[st]=stk;for(let q=st+1;q<st+L&&q<tr.length;q++)tr[q]=0}});
   renderEditor();if(!tool.del)preview(ins.id,stk);return}
  edit(()=>{const tr=sec().tracks[ins.id];tr[k]=(tr[k]+1)%(ins.strokes.length+1)});
  const v=sec().tracks[ins.id][k];renderEditor();if(v)preview(ins.id,v);return}
 if(t.dataset.tlen){tool.len=+t.dataset.tlen;tool.del=false;renderEditor();return}
 if(t.dataset.tdel){tool.del=true;renderEditor();return}
 if(t.dataset.tstk){tool.stk=+t.dataset.tstk;tool.del=false;renderEditor();return}
 if(t.id==='play'){playing?pause():start();return}
 if(t.id==='prev'&&lastStart&&lastStart.key===lsKey()){const L=playList();if(L[lastStart.li]!=null){if(playing&&pos&&pos.list.join()===L.join()){q=[];pos.li=lastStart.li;pos.step=lastStart.step;endAt=0;nextT=ctx.currentTime+.05}else{if(playing)stop();resumeAt={song:cur.song,mode:cur.mode,pick:pkStr(),li:lastStart.li,step:lastStart.step};start()}return}}if(t.id==='prev'||t.id==='next'){if(state.songs.length)skip(t.id==='next'?1:-1);return}
 if(t.dataset.mode){cur.mode=t.dataset.mode;document.querySelectorAll('#modeSeg button').forEach(b=>b.classList.toggle('on',b===t));renderSel();renderArr();if(playing){stop();start()}linkEd();return}
 if(t.dataset.sel){toggleSel(t.dataset.sel);return}
 if(t.dataset.full){if(cur.mode!=='song'){cur.mode='song';document.querySelectorAll('#modeSeg button').forEach(x=>x.classList.toggle('on',x.dataset.mode==='song'));renderSel();renderArr();if(playing){stop();start()}linkEd()}return}
 if(t.dataset.secall){cur.edSec=null;renderTabs();renderEditor();return}
 if(t.dataset.soloall){solo.clear();applyGains();renderEditor();renderMixer();return}
 if(t.dataset.soloins&&canEdit()&&!t.closest('#insMenu')){openInsMenu(t,t.dataset.soloins);return}
 if(t.dataset.soloins){const id=t.dataset.soloins;solo.has(id)?solo.delete(id):solo.add(id);if(solo.size===INST.length)solo.clear();applyGains();renderEditor();renderMixer();return}
 if(t.dataset.acc){openAcc(t.dataset.acc);return}
 if(t.dataset.zoom){const z0=cur.zoom==null?1:cur.zoom,z=Math.max(0,Math.min(3,z0+(+t.dataset.zoom)));if(z!==z0){cur.zoom=z;if(!cur.acc||cur.view!=='grid')openAcc('grid');else renderEditor()}return}
 if(t.id==='closeSheet'){closeSheet();return}
 if(t.dataset.row!==undefined){toggleRow(+t.dataset.row);return}
 if(t.id==='clearSel'){const was=cur.mode;setRows([]);if(playing&&was!=='song'){stop();start()}renderArr();renderNow();linkEd();return}
 if(t.dataset.open!==undefined){const k=+t.dataset.open;if(state.songs[k]&&state.songs[k].soon&&!isAdmin)return;if(k!==cur.song){if(playing)stop();cur.song=k;cur.sec=0;speed='normal';customBpm=null}setPick([]);cur.edSec=null;cur.acc=null;$('#accBody').hidden=true;document.querySelectorAll('[data-acc]').forEach(b=>b.setAttribute('aria-expanded','false'));pkOpen=false;if(editing)setEditing(false);render();renderPick();go('songs');return}
 if(t.dataset.view){cur.view=t.dataset.view;renderTabs();renderEditor();return}
 if(t.dataset.sec!==undefined){const k=+t.dataset.sec;cur.sec=k;if(editing){cur.edSec=k;renderTabs();renderEditor();return}const L=gridList();
  if(L&&L.includes(k)){renderTabs();const c=document.querySelector(`#editorBox .num[data-si="${k}"]`),sc=c&&c.closest('.scroll');if(sc){sc.scrollLeft=Math.max(0,c.offsetLeft-sc.querySelector('.rh').offsetWidth)}document.querySelectorAll('#editorBox .seglab').forEach(x=>x.classList.remove('on'));return}
  renderTabs();renderEditor();return}
 if(t.id==='newSec'){edit(()=>{song().sections.push(emptySec('Sección '+(song().sections.length+1)));cur.sec=song().sections.length-1});render();return}
 if(t.id==='dupSec'){edit(()=>{const c=JSON.parse(JSON.stringify(sec()));c.id=uid();c.name+=' (copia)';song().sections.splice(cur.sec+1,0,c);cur.sec++});render();return}
 if(t.id==='delSec'){if(song().sections.length<2){setStatus('Una canción necesita al menos una sección');return}
  confirm2(t,()=>{edit(()=>{const id=sec().id;song().sections.splice(cur.sec,1);song().arr=song().arr.filter(a=>a.s!==id);clamp()});if(playing)stop();render()});return}
 if(t.dataset.m){const id=t.dataset.m;mute.has(id)?mute.delete(id):mute.add(id);applyGains();renderEditor();renderMixer();return}
 if(t.dataset.so){const id=t.dataset.so;solo.has(id)?solo.delete(id):solo.add(id);applyGains();renderEditor();renderMixer();return}
 if(t.dataset.clr){const ins=INST[+t.dataset.clr];edit(()=>{sec().tracks[ins.id].fill(0)});renderEditor();return}
 if(t.dataset.ar){const k=+t.dataset.ar,op=t.dataset.op;const f=a=>{if(op==='+')a[k].r=Math.min(32,a[k].r+1);if(op==='-')a[k].r=Math.max(1,a[k].r-1);if(op==='l'&&k>0)[a[k-1],a[k]]=[a[k],a[k-1]];if(op==='r'&&k<a.length-1)[a[k+1],a[k]]=[a[k],a[k+1]];if(op==='x')a.splice(k,1)};
  if(!canEdit())return;edit(()=>f(song().arr));setRows([]);
  refreshPlaying();renderArr();renderNow();linkEd();return}
 if(t.id==='addToggle'){const open=$('#addMenu').hidden;$('#addMenu').hidden=!open;t.setAttribute('aria-expanded',open);return}
 if(t.dataset.add){const id=t.dataset.add;if(!canEdit())return;edit(()=>song().arr.push({s:id,r:1}));refreshPlaying();const keep=!$('#addMenu').hidden;renderArr();renderNow();linkEd();if(keep){$('#addMenu').hidden=false;$('#addToggle').setAttribute('aria-expanded','true');const b=document.querySelector(`.addopt[data-add="${CSS.escape(id)}"]`);if(b){b.classList.add('added');b.focus()}}return}
 if(t.id==='newSong'||t.dataset.newsong){closeModals();if(playing)stop();setEditing(true);edit(()=>{const s=emptySec('Groove');state.songs.push({id:uid(),name:'Canción nueva',bpm:160,sections:[s],arr:[{s:s.id,r:4}]});cur.song=state.songs.length-1;cur.sec=0});setRows([]);render();go('songs');$('#songName').focus();$('#songName').select();return}
 if(t.id==='delSong'){if(state.songs.length<2){setStatus('Tiene que quedar al menos una canción');return}
  confirm2(t,()=>{if(playing)stop();edit(()=>{deleted.add(song().id);state.songs.splice(cur.song,1);cur.sec=0;clamp()});setRows([]);render();go('lib')});return}
 if(t.id==='recBtn'){recOpen();return}
 if(t.dataset.rinst){rec.inst=t.dataset.rinst;recRenderSetup();return}
 if(t.dataset.rmetro){rec.metro=!rec.metro;recRenderBack();return}
 if(t.dataset.rback){const id=t.dataset.rback;rec.back.has(id)?rec.back.delete(id):rec.back.add(id);recRenderBack();return}
 if(t.dataset.rbpm){rec.bpm=Math.max(40,Math.min(220,rec.bpm+(+t.dataset.rbpm)));$('#recBpmOut').textContent=rec.bpm;return}
 if(t.id==='recGo'){rec.meter=$('#recMeter').value;recStart();return}
 if(t.id==='recStop'){if(rec.taps.length)recFinish();else{recStopRun();recShow('setup')}return}
 if(t.dataset.rlen){const r=rec.res;r.P=Math.max(1,Math.min(r.bars,r.P+(+t.dataset.rlen)));recBuild();return}
 if(t.id==='recPlay'){recPlay();return}
 if(t.id==='recAgain'){pvStop();recStart();return}
 if(t.id==='recNew'){recApply(true);return}
 if(t.id==='recPut'){recApply(false);return}
 if(t.dataset.pad)return;
 if(t.hasAttribute('data-mclose')){closeModals();return}
 if(t.id==='volBtn'){$('#volNote').textContent='Estos volúmenes son solo para ti, en este dispositivo.';openModal('#volModal',true);return}
 if(t.id==='volReset'){myVol={};saveMyVol();applyGains();renderMixer();$('#volNote').textContent='Vuelves a tener los volúmenes del grupo.';return}
 if(t.id==='volShare'){if(!isAdmin||!sb)return;confirm2(t,async()=>{const v={_v:2};INST.forEach(i=>v[i.id]=VOL(i.id));const r=await sb.from('settings').upsert({key:'vol',value:v});if(r.error){$('#volNote').textContent='No se pudo guardar: '+r.error.message;return}state.vol=v;myVol={};saveMyVol();takeSnapVol();writeCache();renderMixer();$('#volNote').textContent='Guardado: ahora son los volúmenes de todo el grupo.'});return}
 if(t.id==='speedBtn'){renderSpeed();openModal('#speedModal',true);return}
 if(t.dataset.speed){setSpeed(t.dataset.speed);setTimeout(closeModals,150);return}
 if(t.dataset.bpmstep){setSpeed('custom',Math.max(40,Math.min(240,bpmNow()+(+t.dataset.bpmstep))));return}
 if(t.id==='setNormal'){if(!isAdmin||!state.songs.length)return;const v=bpmNow();edit(()=>song().bpm=v);setSpeed('normal');renderArr();setStatus('Tempo normal de «'+song().name+'»: '+v+' BPM. Guarda para el grupo.');return}
 if(t.hasAttribute('data-close')){openMenu(false);return}
 if(t.dataset.go){go(t.dataset.go);openMenu(false);return}
 if(t.id==='logout'){confirm2(t,()=>leave());return}
  if(t.id==='pwBtn'){if(me&&sb)openPw(false);return}
 if(t.dataset.pwclose!==undefined){if(!$('#pwModal').dataset.forced)$('#pwModal').hidden=true;return}
 if(t.id==='pwOut'){$('#pwModal').hidden=true;leave();return}
 if(t.dataset.urole!==undefined&&uDraft){uDraft.role=t.dataset.urole;renderUsers();return}
 if(t.dataset.uinst!==undefined&&uDraft){uDraft.instrument=t.dataset.uinst;renderUsers();return}
 if(t.dataset.ucancel){const u=users[uOpen];uDraft={role:u.role,instrument:u.instrument,display:u.display};renderUsers();return}
 if(t.dataset.ureset!==undefined){const u=users[+t.dataset.ureset];if(!u)return;confirm2(t,async()=>{const {error}=await sb.rpc('admin_reset_password',{uname:u.username});if(error)umsg(/function|schema/i.test(error.message)?'Falta actualizar la base de datos (roles.sql)':error.message);else{umsg('Listo: la contraseña de '+u.username+' vuelve a ser 1234 y tendrá que cambiarla al entrar');loadUsers()}});return}
 if(t.dataset.uedit!==undefined){const k=+t.dataset.uedit;if(uOpen===k){if(uChanged()){saveUser();return}uOpen=-1;uDraft=null}else{const u=users[k];uOpen=k;uDraft={role:u.role,instrument:u.instrument,display:u.display}}renderUsers();return}
 if(t.dataset.tab){go(t.dataset.tab==='lib'&&songOpen&&document.body.dataset.view!=='songs'?'songs':t.dataset.tab);return}
 if(t.dataset.iedit){if(!isAdmin)return;const i=INST.find(x=>x.id===t.dataset.iedit);instEdit=instEdit&&instEdit.id===i.id?null:{id:i.id,name:i.name,short:i.short,base:i.base};renderSounds();return}
 if(t.dataset.ibase&&instEdit){instEdit.base=t.dataset.ibase;renderSounds();return}
 if(t.dataset.isave&&instEdit){const n=(document.querySelector('[data-iname]').value||'').trim(),sh=(document.querySelector('[data-ishort]').value||'').trim();if(!n){setStatus('Ponle un nombre al instrumento');return}const i=INST.find(x=>x.id===instEdit.id);i.name=n;i.short=sh||n.slice(0,6);if(i.base!==instEdit.base){const d=BASE.find(b=>b.id===instEdit.base);i.base=d.id;i.color=d.color;i.lvl=d.lvl;i.strokes=d.strokes.map(x=>Object.assign({},x))}instEdit=null;instChanged();return}
 if(t.dataset.idel){const id=t.dataset.idel;confirm2(t,()=>{INST=INST.filter(x=>x.id!==id);instEdit=null;solo.delete(id);mute.delete(id);instChanged()});return}
 if(t.dataset.ainit){instAdd={name:'',short:'',base:'repe'};renderSounds();return}
 if(t.dataset.abase&&instAdd){instAdd.name=(document.querySelector('[data-aname]')||{}).value||'';instAdd.short=(document.querySelector('[data-ashort]')||{}).value||'';instAdd.base=t.dataset.abase;renderSounds();return}
 if(t.dataset.acancel){instAdd=null;renderSounds();return}
 if(t.dataset.acreate&&instAdd){const n=(document.querySelector('[data-aname]').value||'').trim(),sh=(document.querySelector('[data-ashort]').value||'').trim();if(!n){setStatus('Ponle un nombre al instrumento');return}const d=BASE.find(b=>b.id===instAdd.base);INST.push({id:'i'+uid(),name:n,short:sh||n.slice(0,6),base:d.id,color:d.color,lvl:d.lvl,strokes:d.strokes.map(x=>Object.assign({},x))});instAdd=null;instChanged();setStatus('Instrumento añadido. Carga sus sonidos y guarda para que lo tenga todo el grupo');return}
 if(t.dataset.qplay!==undefined){const k=+t.dataset.qplay;if(k===cur.song&&playing){pause();renderLib();libProg(resumeAt&&listTotal(playList())?timeAt(resumeAt.li,resumeAt.step)/listTotal(playList()):0);return}if(playing)stop();if(k!==cur.song){resumeAt=null;cur.song=k;cur.sec=0;speed='normal';customBpm=null;setPick([])}start();renderLib();return}
 if(t.dataset.newlocked){if(!isAdmin)return;const n=t.dataset.newlocked;if(playing)stop();setEditing(true);edit(()=>{const x=emptySec('Groove');state.songs.push({id:uid(),name:n,bpm:160,soon:true,sections:[x],arr:[{s:x.id,r:4}]});cur.song=state.songs.length-1;cur.sec=0});setPick([]);render();go('songs');return}
 if(t.dataset.lang){try{localStorage.setItem('laperku-lang',t.dataset.lang)}catch(x){}renderLang();if(window.LP_LANG)LP_LANG.set(t.dataset.lang);return}
 if(t.dataset.help){$('#helpBody').innerHTML=helpHTML();openModal('#helpModal',true);return}
 if(t.id==='copyTxt'){openMenu(false);if(state.songs.length)copySong();return}
 if(t.id==='histBtn'){openHistory();return}
 if(t.dataset.hver){restoreVersion(+t.dataset.hver);return}
 if(t.id==='importTxt'){openMenu(false);if(!isAdmin||!state.songs.length)return;$('#impErr').textContent='';$('#impText').value='';openModal('#impModal',true);return}
 if(t.id==='impApply'){const v=$('#impText').value;if(!v.trim()){$('#impErr').textContent='Pega primero el texto';return}try{if(!editing)setEditing(true);const ch=applySongText(v);closeModals();setStatus(ch.length?'Importado ('+ch.join(' · ')+'). Revisa y dale a Guardar':'El texto no cambia nada de la canción')}catch(e){$('#impErr').textContent=e.message}return}
 if(t.dataset.urm!==undefined){const u=users[+t.dataset.urm];if(!u)return;if(me&&u.username===me.name){umsg('No puedes quitarte a ti mismo');return}if(!canTouch(u)){umsg('No tienes permiso para quitar a este usuario');return}if(u.role==='admin'&&users.filter(x=>x.role==='admin').length<2){umsg('Tiene que quedar al menos un admin');return}
  confirm2(t,async()=>{const a=await sb.from('invites').delete().eq('username',u.username);const b=await sb.from('members').delete().eq('username',u.username);umsg(a.error||b.error?'No se pudo quitar el usuario':u.username+' ya no puede entrar');loadUsers()});return}
 if(!isAdmin&&/^(undo|save|discard|newSong)$/.test(t.id))return;
 if(!canEdit()&&/^(delSong|newSec|dupSec|delSec)$/.test(t.id))return;
 if(t.id==='editBtn'){if(editing&&isDirty){t.disabled=true;save().then(ok=>{t.disabled=false;if(ok)setEditing(false)});return}setEditing(!editing);return}
 if(t.id==='songPick'){renderSongBar();openModal('#songModal',true);return}
 if(t.dataset.song!==undefined){const k=+t.dataset.song;closeModals();if(k!==cur.song){if(playing)stop();cur.song=k;cur.sec=0;cur.rows=[];cur.mode='song';speed='normal';customBpm=null;render()}return}
 if(t.id==='undo'){undo();return}
 if(t.id==='save'){save();return}
 if(t.id==='discard'){discard();return}
 if(t.dataset.try){const [id,v]=t.dataset.try.split('.');preview(id,+v);return}
 if(t.dataset.pkmv){const ids=[...(cur.pick||[])],a=ids.indexOf(t.dataset.pkmv),b=a+(+t.dataset.d);if(a<0||b<0||b>=ids.length)return;[ids[a],ids[b]]=[ids[b],ids[a]];applyPick(ids);return}
 if(t.id==='loopX'){clearLoop();return}
 if(t.dataset.shist){openSndHist(t.dataset.shist);return}
 if(t.dataset.sverplay){playSndVer(+t.dataset.sverplay);return}
 if(t.dataset.sverget){getSndVer(+t.dataset.sverget);return}
 if(t.dataset.rm){delete state.samples[t.dataset.rm];delete bufs[t.dataset.rm];samplesDirty=true;dirty();renderSounds();return}
});
document.addEventListener('input',e=>{const t=e.target;if(t.matches('[data-uname]')&&uDraft){uDraft.display=t.value.trim();const b=document.querySelector(`[data-uedit="${uOpen}"]`);if(b){const ch=uChanged();b.textContent=ch?'Guardar':'Cerrar';b.classList.toggle('primary',ch)}}});
document.addEventListener('change',e=>{const t=e.target;
 if(t.id==='songSoon'){if(!canEdit())return;edit(()=>{if(t.checked)song().soon=true;else delete song().soon});renderLib();return}
 if(t.id==='pkFull'){if(t.checked){pkOpen=false;applyPick([])}else{pkOpen=true;renderPick()}return}
 if(t.dataset.pk){const on=new Set([...document.querySelectorAll('[data-pk]')].filter(x=>x.checked).map(x=>x.dataset.pk)),ids=(cur.pick||[]).filter(id=>on.has(id));on.forEach(id=>{if(!ids.includes(id))ids.push(id)});if(ids.length){pkOpen=false;applyPick(ids)}else{pkOpen=true;applyPick([]);}return}
 if(t.id==='recMeter'){rec.meter=t.value;recRenderBack();return}
 if(t.matches('input[type=file][data-key]')&&t.files[0]){loadFile(t.dataset.key,t.files[0]);t.value='';return}
 if(t.id==='songSel'){if(playing)stop();cur.song=+t.value;cur.sec=0;cur.rows=[];cur.mode='song';speed='normal';customBpm=null;render();return}
 if(t.id==='songName'){const v=t.value.trim()||'Sin nombre';edit(()=>song().name=v);renderSongBar();return}
 if(t.id==='secName'){const v=t.value.trim()||'Sección';edit(()=>sec().name=v);renderTabs();renderArr();return}
 if(t.id==='secMeter'){const [bp,sb]=t.value.split('-').map(Number);edit(()=>{const s=sec(),bt=s.steps/s.sub;resize(s,bt*sb,sb);s.bpb=bp});renderTabs();renderEditor();renderArr();return}
 if(t.id==='durBars'||t.id==='durBeats'){const bp=BPB(sec());setDur((+$('#durBars').value||0)*bp+Math.max(0,Math.min(bp-1,+$('#durBeats').value||0)));return}
});
document.addEventListener('input',e=>{const t=e.target;if(!t.dataset||!t.dataset.vol)return;myVol[t.dataset.vol]=+t.value/100;saveMyVol();t.style.setProperty('--pct',(t.value/1.5)+'%');t.nextElementSibling.textContent=t.value+'%';applyGains()});
document.addEventListener('change',e=>{if(e.target.dataset&&e.target.dataset.vol){const [id]=[e.target.dataset.vol];const i=INST.find(x=>x.id===id);if(!playing)preview(id,i.strokes.length>1&&id!=='zurdo'&&id!=='contra'&&id!=='cort'&&id!=='tamb'?2:1)}});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&document.querySelector('.modal:not([hidden])')){closeModals();return}
 
 if(e.key==='Escape'&&!$('#addMenu').hidden){$('#addMenu').hidden=true;$('#addToggle').setAttribute('aria-expanded','false');$('#addToggle').focus();return}
 if(e.key==='Escape'&&!$('#barPanel').hidden){$('#barPanel').hidden=true;return}
 if(e.key==='Escape'){closeColMenu();closeInsMenu()}
 if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;
 if(gridKey(e))return;
 if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();playing?stop():start()}
 if(isAdmin&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();undo()}
});
let gsel=null,gclip=null,gActKey=null,lastPtr='mouse';
document.addEventListener('pointerdown',e=>{lastPtr=e.pointerType||'mouse'},{capture:true,passive:true});
function cellKey(c){return [c.dataset.i,c.dataset.s,c.dataset.li||'',c.dataset.si||''].join('|')}
function cellSel(k){const [i,s,li,si]=k.split('|');return `.cell[data-i="${i}"][data-s="${s}"]`+(li?`[data-li="${li}"]`:'')+(si?`[data-si="${si}"]`:'')}
function gBox(){const a=document.activeElement;return (a&&a.closest&&a.closest('#editorBox .grid'))||document.querySelector('#editorBox .grid')}
function gRowsI(box){return [...new Set([...box.querySelectorAll('.cell[data-i]')].map(x=>+x.dataset.i))]}
function gRow(box,i){return [...box.querySelectorAll(`.cell[data-i="${i}"]`)]}
function gPos(box,c){const R=gRowsI(box);return {r:R.indexOf(+c.dataset.i),k:gRow(box,c.dataset.i).indexOf(c)}}
function gCell(box,r,k){const R=gRowsI(box);if(r<0||r>=R.length)return null;return gRow(box,R[r])[k]||null}
function gRect(){if(!gsel)return null;const {a,h}=gsel;return {r0:Math.min(a.r,h.r),r1:Math.max(a.r,h.r),k0:Math.min(a.k,h.k),k1:Math.max(a.k,h.k)}}
function paintSel(){const box=gBox();document.querySelectorAll('.cell.gsel,.cell.gact').forEach(x=>x.classList.remove('gsel','gact'));if(gActKey&&editing){const a=document.querySelector('#editorBox '+cellSel(gActKey));if(a)a.classList.add('gact')}if(!box||!gsel)return;const q=gRect();for(let r=q.r0;r<=q.r1;r++)for(let k=q.k0;k<=q.k1;k++){const c=gCell(box,r,k);if(c)c.classList.add('gsel')}}
function gSec(c){return c.dataset.si!=null?song().sections[+c.dataset.si]:sec()}
function gGet(c){const s=gSec(c),id=INST[+c.dataset.i].id,tr=s&&s.tracks[id];return tr?(tr[+c.dataset.s]||0):0}
function gSet(c,v){const s=gSec(c);if(!s)return;const id=INST[+c.dataset.i].id;if(!s.tracks[id])s.tracks[id]=new Array(s.steps).fill(0);s.tracks[id][+c.dataset.s]=v}
function gArea(box,c){const q=gRect();if(q)return q;const p=gPos(box,c);return {r0:p.r,r1:p.r,k0:p.k,k1:p.k}}
function gridKey(e){const c=e.target.closest&&e.target.closest('.cell[data-i]');if(!c||e.altKey)return false;holdFollow();const box=c.closest('.grid');if(!box)return false;
 const mod=e.ctrlKey||e.metaKey,key=e.key.toLowerCase();
 if(mod&&(key==='c'||key==='x')){e.preventDefault();const q=gArea(box,c),data=[];for(let r=q.r0;r<=q.r1;r++){const row=[];for(let k=q.k0;k<=q.k1;k++){const x=gCell(box,r,k);row.push(x?gGet(x):0)}data.push(row)}gclip=data;
  if(key==='x'&&canEdit()){edit(()=>{for(let r=q.r0;r<=q.r1;r++)for(let k=q.k0;k<=q.k1;k++){const x=gCell(box,r,k);if(x)gSet(x,0)}});renderEditor();setStatus('Cortado: '+data.length+' × '+data[0].length)}else setStatus('Copiado: '+data.length+' × '+data[0].length);return true}
 if(mod&&key==='v'){e.preventDefault();if(!gclip){setStatus('Primero copia algo con Ctrl+C');return true}if(!canEdit())return true;const q=gArea(box,c),R=gclip.length,K=gclip[0].length;
  edit(()=>{for(let r=0;r<R;r++)for(let k=0;k<K;k++){const x=gCell(box,q.r0+r,q.k0+k);if(x)gSet(x,gclip[r][k])}});
  gsel={a:{r:q.r0,k:q.k0},h:{r:q.r0+R-1,k:q.k0+K-1}};renderEditor();setStatus('Pegado');return true}
 if(mod)return false;
 if((e.key==='Backspace'||e.key==='Delete')&&canEdit()){e.preventDefault();const q=gArea(box,c);edit(()=>{for(let r=q.r0;r<=q.r1;r++)for(let k=q.k0;k<=q.k1;k++){const x=gCell(box,r,k);if(x)gSet(x,0)}});renderEditor();return true}
 if(e.key==='Escape'&&gsel){gsel=null;paintSel();return true}
 const D={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[-1,0],ArrowDown:[1,0]}[e.key];if(!D)return false;e.preventDefault();
 const p=gPos(box,c);let from=p;
 if(e.shiftKey){if(!gsel)gsel={a:p,h:p};from=gsel.h}else gsel=null;
 const R=gRowsI(box).length,K=gRow(box,c.dataset.i).length,n={r:Math.max(0,Math.min(R-1,from.r+D[0])),k:Math.max(0,Math.min(K-1,from.k+D[1]))};
 if(e.shiftKey)gsel.h=n;const t=gCell(box,n.r,n.k);if(t)gActKey=cellKey(t);if(t&&t!==c){t.focus({preventScroll:true});t.scrollIntoView({block:'nearest',inline:'nearest'})}paintSel();return true}
function umsg(t){$('#umsg').textContent=t}
$('#loginForm').addEventListener('submit',async e=>{e.preventDefault();try{localStorage.setItem('laperku-remember',$('#lrem').checked?'1':'0');sessionStorage.setItem('laperku-alive','1')}catch(x){}const n=norm($('#lu').value),raw=$('#lpw').value,first=norm(raw)===n||raw.trim()==='1234',err=$('#lerr'),btn=e.submitter||$('#loginForm button');
 err.textContent='';if(!n||!raw){err.textContent='Usuario o contraseña incorrectos';return}
 if(!sb){err.textContent='Falta configurar Supabase en js/config.js';return}
 btn.disabled=true;const old=btn.textContent;btn.textContent='Entrando…';
 try{
  let r={error:{message:'invalid'}};
  if(raw.length>=6)r=await sb.auth.signInWithPassword({email:EMAIL(n),password:raw});
  if(r.error&&first){r=await sb.auth.signInWithPassword({email:EMAIL(n),password:PASS(n)});
   if(r.error&&/invalid/i.test(r.error.message||'')){const s=await sb.auth.signUp({email:EMAIL(n),password:PASS(n)});if(!s.error&&s.data.session)r={data:{user:s.data.user}};}}
  if(r.error||!r.data||!r.data.user){err.textContent=navigator.onLine===false?'Sin conexión. Para entrar la primera vez necesitas internet':'Usuario o contraseña incorrectos';return}
  if(!await startSession(r.data.user))err.textContent='Este usuario no tiene acceso a La Perku';
 }catch(x){err.textContent='No se pudo entrar. Revisa la conexión'}
 finally{btn.disabled=false;btn.textContent=old}
});
{let sx=0,sy=0,st=0,ok=false;
 const hscroll=el=>{for(let n=el;n&&n!==document.body;n=n.parentElement){if(n.scrollWidth>n.clientWidth+2&&/(auto|scroll)/.test(getComputedStyle(n).overflowX))return true}return false};
 document.addEventListener('touchstart',e=>{const t=e.target;ok=!!(me&&e.touches.length===1&&!editing&&!t.closest('.scroll,.tabs,.sectools,.pal,input,textarea,select,.modal:not([hidden]),.tabbar,.pkparts,[type=range],.qbar')&&!hscroll(t));if(!ok)return;sx=e.touches[0].clientX;sy=e.touches[0].clientY;st=Date.now()},{passive:true});
 document.addEventListener('touchend',e=>{if(!ok)return;ok=false;const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;if(Math.abs(dx)<70||Math.abs(dy)>Math.abs(dx)*.6||Date.now()-st>700)return;
  const order=['lib','agenda','sounds','users','me'].filter(v=>v==='sounds'?isAdmin:v==='users'?canUsers:v==='agenda'?feat('calendar'):true);let v=document.body.dataset.view;if(v==='songs'){if(dx>0){go('lib');return}v='lib'}
  const i=order.indexOf(v),j=i+(dx<0?1:-1);if(i>=0&&j>=0&&j<order.length)go(order[j])},{passive:true});}
{let drag=null;const fr=(bar,x)=>{const r=bar.getBoundingClientRect();return Math.max(0,Math.min(1,(x-r.left)/r.width))};
 document.addEventListener('pointerdown',e=>{const bar=e.target.closest('.qbar');if(!bar)return;e.preventDefault();const k=+bar.dataset.k;if(k!==cur.song){if(playing)stop();resumeAt=null;cur.song=k;cur.sec=0;speed='normal';customBpm=null;setPick([]);renderLib()}const b=document.querySelector(`.qbar[data-k="${k}"]`)||bar;drag=b;try{b.setPointerCapture(e.pointerId)}catch(x){}const f=fr(b,e.clientX);b.querySelector('i').style.width=f*100+'%'});
 document.addEventListener('pointermove',e=>{if(!drag)return;const f=fr(drag,e.clientX);drag.querySelector('i').style.width=f*100+'%'});
 document.addEventListener('pointerup',e=>{if(!drag)return;const f=fr(drag,e.clientX);drag=null;seekTo(f)});
 document.addEventListener('pointercancel',()=>{drag=null});}
$('#pwForm').addEventListener('submit',e=>{e.preventDefault();savePw()});
$('#addUser').addEventListener('submit',async e=>{e.preventDefault();if(!canUsers||!sb)return;if($('#nr').value==='admin'&&me.role!=='admin'){umsg('Solo un admin puede crear admins');return}const n=norm($('#nu').value);
 if(!/^[a-z0-9._ñ-]{3,20}$/.test(n)){umsg('El nombre debe tener de 3 a 20 letras o números, sin espacios');return}
 if(users.some(x=>x.username===n)){umsg('Ese usuario ya existe');return}
 const r=await sb.from('invites').insert({username:n,role:$('#nr').value});
 if(r.error){umsg('No se pudo añadir: '+r.error.message);return}
 $('#nu').value='';umsg(n+' ya puede entrar. La primera vez su contraseña es 1234 y tendrá que cambiarla');loadUsers()});
window.addEventListener('online',()=>{if(me&&!isDirty)load().then(render).catch(()=>{})});
window.addEventListener('offline',()=>setNet(true));
if('serviceWorker' in navigator&&location.protocol==='https:'){navigator.serviceWorker.register('sw.js').then(r=>{const up=()=>r.update().catch(()=>{});up();document.addEventListener('visibilitychange',()=>{if(!document.hidden)up()})}).catch(()=>{});
 let had=!!navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!had){had=true;return}if(isDirty||editing){swPending=true;if(isDirty)setStatus('Hay una versión nueva de la app: se pondrá al día cuando guardes y salgas de editar')}else location.reload()})}
/* Versión 1.X.B — X: versión oficial (lo que ven todos), B: pruebas (solo admin). */
const VER_X=0,VER_B=13;
function updVer(){const v=$('#dVer');if(v)v.textContent=me&&me.role==='admin'&&BETA.size?'Versión 1.'+VER_X+'.'+VER_B+' · pruebas':'Versión 1.'+VER_X}
/* ---------- agenda ---------- */
const ag={chg:{},events:[],att:{},people:{},err:null,loaded:false,open:null,form:null,showPast:false,prompted:false};
const AGL=()=>(window.LP_LANG&&LP_LANG.get()==='ca')?'ca-ES':'es-ES';
function isGigman(){return !!me&&['admin','jefa','director'].includes(me.role)}
function agDate(d,o){try{return new Date(d).toLocaleDateString(AGL(),o)}catch(e){return ''}}
function agTime(d){try{return new Date(d).toLocaleTimeString(AGL(),{hour:'2-digit',minute:'2-digit'})}catch(e){return ''}}
function evWhen(e,o){const d=new Date(e.starts_at);return agDate(d,o)+' · '+(e.time_tbd?'Hora por definir':agTime(d))}
function agUpcoming(){const now=Date.now()-3*3600e3;return ag.events.filter(e=>new Date(e.starts_at).getTime()>=now)}
function agPast(){const now=Date.now()-3*3600e3;return ag.events.filter(e=>new Date(e.starts_at).getTime()<now).reverse()}
/* Fecha límite: hasta el final de ese día */
function dlEnd(e){if(!e.deadline)return null;const d=new Date(e.deadline+'T23:59:59');return isNaN(d)?null:d}
function dlPassed(e){const d=dlEnd(e);return !!d&&Date.now()>d.getTime()}
function rawStatus(eid,uid){const s=ag.att[eid]&&ag.att[eid][uid||me.id];return s==='yes'||s==='no'?s:null}
function myStatus(eid){return rawStatus(eid)}
function effStatus(e,s){return s||(dlPassed(e)?'no':null)}
function agPending(){return me?agUpcoming().filter(e=>!myStatus(e.id)&&!dlPassed(e)):[]}
/* Lo visto en este dispositivo: versión del bolo y de la formación */
function agSeen(){try{return JSON.parse(localStorage.getItem('laperku-agseen')||'{}')}catch(e){return {}}}
function agSetSeen(eid,k,v){const s=agSeen();s[eid]=s[eid]||{};s[eid][k]=v;try{localStorage.setItem('laperku-agseen',JSON.stringify(s))}catch(e){}}
function evStamp(e){return e.updated_at||e.created_at||''}
function evNew(e){const s=agSeen()[e.id];return !s||!s.u||s.u<evStamp(e)}
function fmPub(e){const f=e.formation;if(!f)return null;if('pub' in f)return f.pub||null;return Object.keys(f.pos||{}).length?{pos:f.pos||{},inst:f.inst||{},at:e.formation_at||''}:null}
function fmDraft(e){const f=e.formation;return f?{pos:f.pos||{},inst:f.inst||{}}:{pos:{},inst:{}}}
function fmNew(e){const P=fmPub(e);if(!P||myStatus(e.id)!=='yes')return false;const at=P.at||e.formation_at||'';if(!at)return false;const s=agSeen()[e.id];return !s||!s.f||s.f<at}
function evAttention(e){return evNew(e)||fmNew(e)||(!myStatus(e.id)&&!dlPassed(e))}
async function loadAgenda(){
 if(!sb||!me||!feat('calendar'))return;
 try{
  const since=new Date(Date.now()-90*864e5).toISOString();
  const ev=await sb.from('events').select('*').gte('starts_at',since).order('starts_at');
  if(ev.error)throw ev.error;ag.events=ev.data||[];
  const ids=ag.events.map(e=>e.id);ag.att={};
  if(ids.length){const at=await sb.from('attendance').select('event_id,user_id,status').in('event_id',ids);if(at.error)throw at.error;(at.data||[]).forEach(a=>{(ag.att[a.event_id]=ag.att[a.event_id]||{})[a.user_id]=a.status})}
  ag.err=null;
 }catch(e){ag.err=/relation|does not exist|schema/i.test((e&&e.message)||'')?'sql':'net'}
 ag.loaded=true;if(ag.deep)ag.prompted=true;renderAgenda();agBadge();agPrompt();agDeep();setTimeout(()=>{pushRefresh();pushAsk()},1500);
}
function agBadge(){const b=$('#agBadge');if(!b)return;const n=agUpcoming().filter(evAttention).length;b.textContent=n>9?'9+':n;b.hidden=!n}

function dlLine(e,big){if(!e.deadline)return '';const d=dlEnd(e);if(dlPassed(e))return myStatus(e.id)?'':`<p class="evdl">No respondiste a tiempo: cuenta como que no vas.</p>`;
 return myStatus(e.id)&&!ag.chg[e.id]&&!big?'':`<p class="evdl">Responde antes del ${esc(agDate(d,{weekday:'long',day:'numeric',month:'long'}))}. Si no contestas, se asumirá que no vas.</p>`}
function rsvpBtns(e,cls){const s=myStatus(e.id),locked=dlPassed(e)&&!isGigman();
 if((s&&!ag.chg[e.id]&&cls!=='big')||locked){const v=effStatus(e,s);if(!v)return '';return `<div class="rsvps done"><span class="rsvp ${v} on">${v==='yes'?'Voy':'No voy'}</span>${locked?'':`<button type="button" class="rsvpchg" data-rsvpchg="${e.id}">Cambiar respuesta</button>`}</div>`}
 const B=(v,t)=>`<button type="button" class="rsvp ${v}${s===v?' on':''}" data-rsvp="${v}" data-eid="${e.id}" aria-pressed="${s===v}">${t}</button>`;
 return `<div class="rsvps ${cls||''}">${B('yes','Voy')}${B('no','No voy')}</div>`}
function counts(e){const P=ag.people[e.id];let y=0,n=0;Object.values(ag.att[e.id]||{}).forEach(v=>{if(v==='yes')y++;else if(v==='no')n++});return `<span class="cnt yes">✓ ${y}</span><span class="cnt no">✗ ${n}</span>`}
function evCard(e){const d=new Date(e.starts_at),open=ag.open===e.id,ppl=ag.people[e.id],dot=evNew(e)||(!myStatus(e.id)&&!dlPassed(e));
 let h=`<article class="evcard${open?' open':''}"><button type="button" class="evhead" data-evopen="${e.id}" aria-expanded="${open}"><span class="evdate"><b>${d.getDate()}</b><span>${esc(agDate(d,{month:'short'}))}</span></span><span class="evmain"><b class="evt">${esc(e.title)}${dot?'<i class="rdot" aria-label="Novedad"></i>':''}</b><span class="evsub">${esc(evWhen(e,{weekday:'long'}))}${e.place?' · '+esc(e.place):''}</span><span class="evcnt">${counts(e)}</span></span></button>${myInstLine(e)}${dlLine(e)}${rsvpBtns(e)}`;
 if(open){h+='<div class="evbody">';if(e.notes)h+=`<p class="evnotes">${esc(e.notes)}</p>`;
  if(!ppl)h+='<p class="note">Cargando…</p>';else{const st=p=>effStatus(e,p.status==='yes'||p.status==='no'?p.status:null)||'none';const G=(k,t)=>{const L=ppl.filter(p=>st(p)===k);return L.length?`<div class="pgrp"><span class="pgt">${t} (${L.length})</span><span class="pnames">${L.map(p=>esc(p.label)).join(', ')}</span></div>`:''};h+=G('yes','Vienen')+G('no','No vienen')+G('none','Sin responder')}
  h+='<div class="evacts">';if(feat('formation')&&(isGigman()||fmPub(e)))h+=`<button type="button" class="btn fbtn" data-form="${e.id}">${isGigman()?'Formación':'Ver formación'}${fmNew(e)?'<i class="rdot" aria-label="Novedad"></i>':''}</button>`;
  if(isGigman()){h+=`<button type="button" class="btn" data-evshare="${e.id}">Compartir</button>`;if(ppl&&!dlPassed(e)&&ppl.some(p=>p.status!=='yes'&&p.status!=='no'))h+=`<button type="button" class="btn" data-evnudge="${e.id}">Avisar a quien falta</button>`}
  if(isGigman())h+=`<button type="button" class="btn" data-evedit="${e.id}">Editar</button><button type="button" class="btn danger" data-evdel="${e.id}">Borrar</button>`;
  h+='</div></div>'}
 return h+'</article>'}
function myInstLine(e){const f=fmPub(e),mi=f&&f.inst&&f.inst[me.id];if(!mi||mi===(me.instrument||'')||myStatus(e.id)!=='yes')return '';const i=INST.find(x=>x.id===mi),p=INST.find(x=>x.id===me.instrument);return `<p class="evinst">En este bolo tocas ${esc(i?i.name:mi)}${p?' (en tu perfil: '+esc(p.name)+')':''}</p>`}
function evForm(){const f=ag.form;return `<div class="agform"><label class="ufield">Nombre del bolo<input type="text" maxlength="80" data-agf="title" value="${esc(f.title)}" placeholder="Ej.: Fiesta mayor de Gràcia"></label>
 <div class="agrow"><label class="ufield">Día<input type="date" data-agf="date" value="${esc(f.date)}"></label><label class="ufield">Hora<input type="time" data-agf="time" value="${esc(f.time)}"${f.tbd?' disabled':''}></label></div>
 <label class="lrem agtbd"><input type="checkbox" data-agtbd="1"${f.tbd?' checked':''}><span>Hora sin definir</span></label>
 <label class="ufield">Fecha límite para responder (opcional)<input type="date" data-agf="deadline" value="${esc(f.deadline||'')}"></label>
 <label class="ufield">Lugar<input type="text" maxlength="120" data-agf="place" value="${esc(f.place)}"></label>
 <label class="ufield">Notas<textarea rows="3" maxlength="1000" data-agf="notes">${esc(f.notes)}</textarea></label>
 <div class="uacts"><button type="button" class="btn primary" data-evsave="1">${f.id?'Guardar':'Crear bolo'}</button><button type="button" class="btn" data-evcancel="1">Cancelar</button></div></div>`}
function renderAgenda(){const box=$('#agBox');if(!box)return;if(!feat('calendar')){box.innerHTML='';return}
 let h='';
 if(!ag.loaded)h+='<p class="note">Cargando…</p>';
 else if(ag.err)h+=`<p class="note">${ag.err==='sql'?'Falta ejecutar agenda.sql en Supabase.':'No se pudo cargar la agenda. Revisa la conexión.'}</p>`;
 else{
  if(isGigman())h+=ag.form?evForm():'<button type="button" class="newsong agnew" data-evnew="1"><span class="addplus" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"/></svg></span>Nuevo bolo</button>';
  const up=agUpcoming(),past=agPast();
  h+=up.length?`<div class="evlist">${up.map(evCard).join('')}</div>`:'<p class="note">No hay bolos próximos.</p>';
  if(past.length){h+=`<button type="button" class="linkbtn agpast" data-agpast="1">${ag.showPast?'Ocultar bolos anteriores':'Ver bolos anteriores ('+past.length+')'}</button>`;if(ag.showPast)h+=`<div class="evlist past">${past.map(evCard).join('')}</div>`}
 }
 box.innerHTML=h}
async function agPeople(eid){try{const r=await sb.rpc('event_people',{eid});if(r.error)throw r.error;ag.people[eid]=r.data||[]}catch(e){ag.people[eid]=[]}renderAgenda();if(window.renderFormation)renderFormation()}
async function agRsvp(eid,v){if(!sb||!me)return;const prev=ag.att[eid]&&ag.att[eid][me.id];(ag.att[eid]=ag.att[eid]||{})[me.id]=v;renderAgenda();agBadge();
 try{const r=await sb.from('attendance').upsert({event_id:eid,user_id:me.id,status:v,updated_at:new Date().toISOString()},{onConflict:'event_id,user_id'});if(r.error)throw r.error;if(ag.people[eid])agPeople(eid)}
 catch(e){if(prev)ag.att[eid][me.id]=prev;else delete ag.att[eid][me.id];renderAgenda();agBadge();setStatus('No se pudo guardar tu respuesta')}}
function pad2(n){return String(n).padStart(2,'0')}
function agEdit(e){if(e){const d=new Date(e.starts_at);ag.form={id:e.id,title:e.title,date:`${d.getFullYear()}-${pad2(d.getMonth()+1)}-${pad2(d.getDate())}`,time:e.time_tbd?'':`${pad2(d.getHours())}:${pad2(d.getMinutes())}`,place:e.place||'',notes:e.notes||'',tbd:!!e.time_tbd,deadline:e.deadline||''}}else ag.form={title:'',date:'',time:'',place:'',notes:'',tbd:false,deadline:''};renderAgenda();const i=document.querySelector('[data-agf="title"]');i&&i.focus()}
async function agSave(){const f=ag.form;if(!f.title.trim()||!f.date){setStatus('Pon al menos el nombre y el día del bolo');return}
 if(f.deadline&&f.deadline>f.date){setStatus('La fecha límite tiene que ser antes del bolo');return}
 const tbd=f.tbd||!f.time;const starts=new Date(f.date+'T'+(tbd?'12:00':f.time)).toISOString(),row={title:f.title.trim(),starts_at:starts,place:f.place.trim(),notes:f.notes.trim(),time_tbd:tbd,deadline:f.deadline||null};
 const run=async r=>{if(f.id){const x=await sb.from('events').update(r).eq('id',f.id);if(x.error)throw x.error;return f.id}const x=await sb.from('events').insert(r).select('id').single();if(x.error)throw x.error;return x.data.id};
 const prev=f.id&&ag.events.find(x=>x.id===f.id),changed=!prev||new Date(prev.starts_at).getTime()!==new Date(row.starts_at).getTime()||['title','place','notes','time_tbd','deadline'].some(k=>String(prev[k]??'')!==String(row[k]??''));
 try{let miss=false,id;try{id=await run(row)}catch(e){if(/time_tbd|deadline|column/.test((e&&e.message)||'')){delete row.time_tbd;delete row.deadline;id=await run(row);miss=true}else throw e}
  if(!f.id)notify({type:'new_event',event_id:id});else if(changed)notify({type:'event_changed',event_id:id,prev:prev?{title:prev.title,starts_at:prev.starts_at,time_tbd:!!prev.time_tbd,place:prev.place||'',notes:prev.notes||'',deadline:prev.deadline||null}:null});
  ag.form=null;await loadAgenda();setStatus(miss?'Guardado, pero falta ejecutar el SQL nuevo de la agenda en Supabase':f.id?'Bolo guardado':'Bolo creado')}
 catch(e){setStatus('No se pudo guardar el bolo: '+((e&&e.message)||''))}}
async function agDel(eid){try{const r=await sb.from('events').delete().eq('id',eid);if(r.error)throw r.error;ag.open=null;await loadAgenda();setStatus('Bolo borrado')}catch(e){setStatus('No se pudo borrar el bolo')}}
/* Pantalla completa: bolos sin confirmar al abrir la app */
function agPrompt(){if(ag.prompted||!feat('calendar'))return;let snooze=false;try{snooze=sessionStorage.getItem('laperku-agsnooze')==='1'}catch(e){}if(snooze)return;
 const p=agPending()[0],box=$('#agPrompt');if(!p||!box){if(box)box.hidden=true;return}
 const n=agPending().length;
 box.innerHTML=`<div class="agpcard" role="dialog" aria-modal="true" aria-labelledby="agpT"><p class="agpk">Te falta confirmar${n>1?` · 1 de ${n}`:''}</p><h2 id="agpT">${esc(p.title)}</h2><p class="agpd">${esc(evWhen(p,{weekday:'long',day:'numeric',month:'long'}))}</p>${p.place?`<p class="agpd">${esc(p.place)}</p>`:''}${p.notes?`<p class="agpn">${esc(p.notes)}</p>`:''}${dlLine(p,true)}<p class="agpq">¿Vienes?</p>${rsvpBtns(p,'big')}<button type="button" class="linkbtn" data-agsnooze="1">Ahora no</button></div>`;
 box.hidden=false;document.body.classList.add('agp-open');const f=box.querySelector('.rsvp');f&&f.focus()}
function agPromptClose(all){const box=$('#agPrompt');if(box)box.hidden=true;document.body.classList.remove('agp-open');if(all){ag.prompted=true;try{sessionStorage.setItem('laperku-agsnooze','1')}catch(e){}}}
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
 if(t.dataset.rsvpchg){ag.chg[t.dataset.rsvpchg]=true;renderAgenda();return}
 if(t.dataset.rsvp){delete ag.chg[t.dataset.eid];const inPrompt=!!t.closest('#agPrompt');agRsvp(t.dataset.eid,t.dataset.rsvp);if(inPrompt){if(agPending().length){ag.prompted=false;agPrompt()}else agPromptClose(true)}return}
 if(t.dataset.agsnooze){agPromptClose(true);return}
 if(t.dataset.evshare){evShare(t.dataset.evshare,false);return}
 if(t.dataset.evnudge){evShare(t.dataset.evnudge,true);return}
 if(t.dataset.evopen){const id=t.dataset.evopen,e=ag.events.find(x=>x.id===id);ag.open=ag.open===id?null:id;if(ag.open&&e)agSetSeen(id,'u',evStamp(e));renderAgenda();agBadge();if(ag.open)agPeople(id);return}
 if(t.dataset.evnew){agEdit(null);return}
 if(t.dataset.evedit){agEdit(ag.events.find(x=>x.id===t.dataset.evedit));return}
 if(t.dataset.evcancel){ag.form=null;renderAgenda();return}
 if(t.dataset.evsave){agSave();return}
 if(t.dataset.evdel){confirm2(t,()=>agDel(t.dataset.evdel));return}
 if(t.dataset.agpast){ag.showPast=!ag.showPast;renderAgenda();return}
});
document.addEventListener('change',e=>{if(e.target.dataset&&e.target.dataset.agtbd&&ag.form){ag.form.tbd=e.target.checked;if(e.target.checked)ag.form.time='';renderAgenda()}});
document.addEventListener('input',e=>{const a=e.target.dataset&&e.target.dataset.agf;if(a&&ag.form)ag.form[a]=e.target.value});

/* ---------- formación ---------- */
const fv={eid:null,pos:{},inst:{},dirty:false,sel:null,drag:null};
function fvEvent(){return ag.events.find(e=>e.id===fv.eid)}
function fvPeople(){const L=ag.people[fv.eid]||[];return L.filter(p=>p.status==='yes'||p.status==='maybe'||fv.pos[p.user_id])}
function fvInst(p){return fv.inst[p.user_id]!=null?fv.inst[p.user_id]:(p.instrument||'')}
function fvInstObj(id){return INST.find(i=>i.id===id)}
function fvAuto(){const P=fvPeople().filter(p=>p.status==='yes'||fv.pos[p.user_id]);const order=INST.map(i=>i.id).concat(['']);const rows=order.map(id=>P.filter(p=>fvInst(p)===id)).filter(r=>r.length);
 fv.pos={};const n=rows.length;rows.forEach((r,ri)=>{const y=n===1?.5:.1+ri*(.8/(n-1));r.forEach((p,k)=>{fv.pos[p.user_id]={x:r.length===1?.5:.1+k*(.8/(r.length-1)),y}})});fv.dirty=true;renderFormation()}
async function openFormation(eid){fv.eid=eid;const e=fvEvent();if(!e)return;const P0=fmPub(e);agSetSeen(eid,'f',(P0&&P0.at)||e.formation_at||new Date().toISOString());agBadge();renderAgenda();const f=isGigman()?fmDraft(e):(P0||{pos:{},inst:{}});fv.pos=JSON.parse(JSON.stringify(f.pos||{}));fv.inst=JSON.parse(JSON.stringify(f.inst||{}));fv.dirty=false;fv.sel=null;
 $('#formView').hidden=false;document.body.classList.add('fv-open');renderFormation();if(!ag.people[eid])await agPeople(eid);if(!Object.keys(fv.pos).length&&isGigman()){fvAuto();fv.dirty=false}renderFormation()}
function closeFormation(){if(fv.dirty&&isGigman()){const b=$('[data-fvclose]');if(!b.dataset.armed){b.dataset.armed=1;setStatus('Tienes cambios sin guardar en la formación: toca × otra vez para salir sin guardar');setTimeout(()=>{delete b.dataset.armed},3000);return}}$('#formView').hidden=true;document.body.classList.remove('fv-open');$('#fvMenu').hidden=true;fv.eid=null}
function renderFormation(){if(!fv.eid)return;const e=fvEvent(),ed=isGigman(),d=new Date(e.starts_at);$('#fvT').textContent='Formación · '+e.title;$('#fvSub').textContent=evWhen(e,{weekday:'short',day:'numeric',month:'short'})+(e.place?' · '+e.place:'');
 $('#fvSave').hidden=!ed;$('#fvSave').disabled=!fv.dirty;
 const P=fvPeople(),placed=P.filter(p=>fv.pos[p.user_id]),un=P.filter(p=>!fv.pos[p.user_id]);
 const cnt={};placed.forEach(p=>{const k=fvInst(p);cnt[k]=(cnt[k]||0)+1});
 $('#fvLegend').innerHTML=Object.keys(cnt).map(k=>{const i=fvInstObj(k);return `<span class="fvl"><i style="background:${i?i.color:'#999'}"></i>${esc(i?i.name:'Sin instrumento')} ${cnt[k]}</span>`}).join('')||'<span class="fvl">Nadie colocado todavía</span>';
 $('#fvStage').innerHTML=placed.map(p=>{const q=fv.pos[p.user_id],i=fvInstObj(fvInst(p)),mine=me&&p.user_id===me.id,changed=fv.inst[p.user_id]!=null&&fv.inst[p.user_id]!==(p.instrument||'');
  return `<button type="button" class="fvtok${mine?' mine':''}${p.status==='maybe'?' maybe':''}${fv.sel===p.user_id?' sel':''}" data-fvp="${p.user_id}" style="left:${(q.x*100).toFixed(2)}%;top:${(q.y*100).toFixed(2)}%;--c:${i?i.color:'#888'}" aria-label="${esc(p.label)}${i?', '+esc(i.name):''}"><span class="fvdot">${esc(i?i.short:'?')}${changed?'<em>•</em>':''}</span><span class="fvname">${esc(p.label)}</span></button>`}).join('');
 let b='';if(!ag.people[fv.eid])b='<p class="note">Cargando…</p>';
 else{if(ed){b+=`<div class="fvacts"><button type="button" class="btn" data-fvauto="1">Colocar automáticamente</button></div>`;
   if(un.length)b+=`<p class="fvunt">Sin colocar (toca para añadir):</p><div class="fvun">${un.map(p=>`<button type="button" class="fvchip${p.status==='maybe'?' maybe':''}" data-fvadd="${p.user_id}">${esc(p.label)}</button>`).join('')}</div>`;
   const P=fmPub(e),same=P&&JSON.stringify({p:P.pos,i:P.inst})===JSON.stringify({p:fv.pos,i:fv.inst});
   b+=`<div class="fvsend"><p class="fvst">${!P?'Todavía no se ha enviado a los músicos.':same&&!fv.dirty?'Enviada a los músicos'+(P.at?' el '+esc(agDate(new Date(P.at),{day:'numeric',month:'short'}))+' a las '+esc(agTime(new Date(P.at))):'')+'.':'Hay cambios que los músicos aún no ven.'}</p><button type="button" class="btn primary" data-fvsend="1"${same&&!fv.dirty?' disabled':''}>Enviar a los músicos</button></div>`;
   b+='<p class="note fvhelp">Arrastra a cada persona a su sitio y toca a alguien para cambiarle el instrumento solo para este bolo. «Guardar» lo deja guardado solo para las caps; los músicos lo ven cuando pulsas «Enviar a los músicos».</p>'}
  else if(!placed.length)b='<p class="note">Las jefas todavía no han preparado la formación de este bolo.</p>'}
 $('#fvBottom').innerHTML=b}
function fvMenu(uid,el){const p=(ag.people[fv.eid]||[]).find(x=>x.user_id===uid),m=$('#fvMenu');if(!p)return;fv.sel=uid;const cur0=fvInst(p);
 m.innerHTML=`<p class="fvmt">${esc(p.label)}</p><div class="chipopts">${INST.map(i=>`<button type="button" data-fvinst="${i.id}" class="${cur0===i.id?'on':''}" aria-pressed="${cur0===i.id}">${esc(i.name)}</button>`).join('')}</div>${p.instrument?`<p class="fvmh">Su instrumento habitual: ${esc((fvInstObj(p.instrument)||{}).name||p.instrument)}</p>`:''}<div class="fvmacts"><button type="button" class="btn" data-fvrm="1">Quitar de la formación</button><button type="button" class="btn" data-fvmclose="1">Listo</button></div>`;
 m.hidden=false;renderFormation()}
async function saveFormation(send){if(!isGigman())return;const e=fvEvent(),P=fmPub(e),draft={pos:fv.pos,inst:fv.inst};
 const pub=send?{pos:JSON.parse(JSON.stringify(fv.pos)),inst:JSON.parse(JSON.stringify(fv.inst)),at:new Date().toISOString()}:P,f=Object.assign({},draft,{pub:pub||null});
 try{const r=await sb.from('events').update({formation:f}).eq('id',fv.eid);if(r.error)throw r.error;
  if(send){const old0=(P&&P.inst)||{},chg=[...new Set(Object.keys(old0).concat(Object.keys(fv.inst)))].filter(u=>(old0[u]||'')!==(fv.inst[u]||''));notify({type:'formation',event_id:fv.eid,first:!P,changed:chg})}
  e.formation=f;fv.dirty=false;renderFormation();renderAgenda();setStatus(send?'Formación enviada a los músicos':'Formación guardada (solo la ven las caps)')}catch(x){setStatus('No se pudo guardar la formación')}}
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
 if(t.dataset.form){openFormation(t.dataset.form);return}
 if(!fv.eid)return;
 if(t.dataset.fvclose){closeFormation();return}
 if(t.id==='fvSave'){saveFormation(false);return}
 if(t.dataset.fvsend){saveFormation(true);return}
 if(t.dataset.fvauto){fvAuto();return}
 if(t.dataset.fvadd){fv.pos[t.dataset.fvadd]={x:.5,y:.5};fv.dirty=true;renderFormation();return}
 if(t.dataset.fvp&&isGigman()){if(fv.moved){fv.moved=false;return}fvMenu(t.dataset.fvp,t);return}
 if(t.dataset.fvinst){const p=(ag.people[fv.eid]||[]).find(x=>x.user_id===fv.sel);if(p){if(t.dataset.fvinst===(p.instrument||''))delete fv.inst[fv.sel];else fv.inst[fv.sel]=t.dataset.fvinst;fv.dirty=true;fvMenu(fv.sel,null)}return}
 if(t.dataset.fvrm){delete fv.pos[fv.sel];delete fv.inst[fv.sel];fv.sel=null;fv.dirty=true;$('#fvMenu').hidden=true;renderFormation();return}
 if(t.dataset.fvmclose){fv.sel=null;$('#fvMenu').hidden=true;renderFormation();return}
});
document.addEventListener('pointerdown',e=>{if(!fv.eid||!isGigman())return;const t=e.target.closest&&e.target.closest('.fvtok');if(!t)return;const st=$('#fvStage').getBoundingClientRect();fv.drag={uid:t.dataset.fvp,x0:e.clientX,y0:e.clientY,st,el:t,moved:false};fv.moved=false;try{t.setPointerCapture(e.pointerId)}catch(_){}});
document.addEventListener('pointermove',e=>{const d=fv.drag;if(!d)return;if(!d.moved&&Math.hypot(e.clientX-d.x0,e.clientY-d.y0)<6)return;d.moved=true;e.preventDefault();const x=Math.min(1,Math.max(0,(e.clientX-d.st.left)/d.st.width)),y=Math.min(1,Math.max(0,(e.clientY-d.st.top)/d.st.height));fv.pos[d.uid]={x:+x.toFixed(4),y:+y.toFixed(4)};d.el.style.left=(x*100)+'%';d.el.style.top=(y*100)+'%'},{passive:false});
document.addEventListener('pointerup',()=>{const d=fv.drag;if(!d)return;fv.drag=null;if(d.moved){fv.moved=true;fv.dirty=true;renderFormation();setTimeout(()=>{fv.moved=false},50)}});
/* ---------- notificaciones push ---------- */
const VAPID_PUBLIC='BFLjp3Tycyuowdx_4EgJK9PrAyuF7zsOFxoLZubH2-vH14Odf6bczXKTxpp562E7t2B5R7NP_XhnXA9ByD1kc6w';
function notify(body){try{if(sb&&sb.functions)sb.functions.invoke('notify',{body}).catch(()=>{})}catch(e){}}
function pushSupported(){return 'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window}
function isIOS(){return /iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)}
function isStandalone(){return matchMedia('(display-mode: standalone)').matches||navigator.standalone===true}
function b64u(s){const p='='.repeat((4-s.length%4)%4),b=atob((s+p).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(b,c=>c.charCodeAt(0))}
async function pushState(){if(!pushSupported())return isIOS()&&!isStandalone()?'install':'unsupported';if(Notification.permission==='denied')return 'denied';try{const r=await navigator.serviceWorker.ready,s=await r.pushManager.getSubscription();return s&&Notification.permission==='granted'?'on':'off'}catch(e){return 'off'}}
async function pushSave(sub){const j=sub.toJSON(),row={endpoint:j.endpoint,p256dh:j.keys.p256dh,auth:j.keys.auth,user_id:me.id,ua:navigator.userAgent.slice(0,200),updated_at:new Date().toISOString(),lang:(window.LP_LANG&&LP_LANG.get())||'ca'};let r=await sb.from('push_subs').upsert(row,{onConflict:'endpoint'});if(r.error&&/lang/.test(r.error.message||'')){delete row.lang;r=await sb.from('push_subs').upsert(row,{onConflict:'endpoint'})}if(r.error)throw r.error}
async function pushEnable(){try{const p=await Notification.requestPermission();if(p!=='granted'){setStatus(p==='denied'?'Has bloqueado las notificaciones: actívalas en los ajustes del navegador':'No se activaron las notificaciones');return false}
  const r=await navigator.serviceWorker.ready;let s=await r.pushManager.getSubscription();if(!s)s=await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64u(VAPID_PUBLIC)});await pushSave(s);setStatus('Notificaciones activadas ✓');return true}
 catch(e){setStatus(/push_subs|relation/.test((e&&e.message)||'')?'Falta ejecutar el SQL de notificaciones en Supabase':'No se pudieron activar las notificaciones');return false}finally{renderPush()}}
async function renderPush(){const b=$('#pushBtn');if(!b)return;if(!feat('calendar')){b.hidden=true;return}const st=await pushState();b.hidden=st==='on'||st==='unsupported';b.textContent=st==='denied'?'Notificaciones bloqueadas':st==='install'?'Notificaciones: instala la app':'Activar notificaciones';b.disabled=st==='denied'}
async function pushAsk(){if(!feat('calendar')||!me)return;let later=0;try{later=+localStorage.getItem('laperku-pushlater')||0}catch(e){}if(Date.now()<later)return;
 const st=await pushState();if(st==='on'||st==='denied'||st==='unsupported')return;
 if(st==='on')return;const m=$('#pushModal');if(!m)return;
 if(st==='install'){$('#pmTxt').textContent='Son importantes para avisarte de los bolos nuevos y de sus cambios. En iPhone, primero instala la app: en Safari toca Compartir → «Añadir a pantalla de inicio» y ábrela desde ahí.';$('#pmGo').hidden=true}
 else{$('#pmGo').hidden=false}
 if(!$('#agPrompt').hidden){setTimeout(pushAsk,4000);return}
 m.hidden=false;document.body.classList.add('agp-open')}
function pushClose(snoozeDays){const m=$('#pushModal');if(m)m.hidden=true;document.body.classList.remove('agp-open');if(snoozeDays)try{localStorage.setItem('laperku-pushlater',String(Date.now()+snoozeDays*864e5))}catch(e){}}
async function pushRefresh(){try{if(!pushSupported()||Notification.permission!=='granted'||!sb||!me)return;const r=await navigator.serviceWorker.ready,s=await r.pushManager.getSubscription();if(s)await pushSave(s)}catch(e){}}
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
 if(t.id==='pmGo'){pushEnable().then(ok=>{if(ok)pushClose(0)});return}
 if(t.id==='pmLater'){pushClose(3);return}
 if(t.id==='pushBtn'){pushState().then(st=>{if(st==='install'){try{localStorage.removeItem('laperku-pushlater')}catch(e){}pushAsk()}else pushEnable()});return}
});
/* ---------- compartir bolo ---------- */
const SHARE_BASE='https://la-perku.github.io/la-perku/';
function agDeep(){const id=ag.deep;if(!id||!ag.loaded)return;const e=ag.events.find(x=>x.id===id);ag.deep=null;if(!e){setStatus('Ese bolo ya no está en la agenda');return}
 ag.open=id;agSetSeen(id,'u',evStamp(e));renderAgenda();agBadge();agPeople(id);setTimeout(()=>{const b=document.querySelector(`[data-evopen="${id}"]`);if(b)b.scrollIntoView({block:'start',behavior:'smooth'})},120)}
async function evShare(id,nudge){const e=ag.events.find(x=>x.id===id);if(!e)return;const T=s=>(window.LP_LANG?LP_LANG.t(s):s),url=SHARE_BASE+'#bolo='+encodeURIComponent(id);
 const L=[e.title,'📅 '+evWhen(e,{weekday:'long',day:'numeric',month:'long'}).replace('Hora por definir',T('Hora por definir'))];if(e.place)L.push('📍 '+e.place);const dl=dlEnd(e);if(dl)L.push('⏳ '+T('Responde antes del')+' '+agDate(dl,{weekday:'long',day:'numeric',month:'long'}));
 if(e.notes&&!nudge)L.push('',e.notes);
 if(nudge){const ppl=ag.people[id]||[],miss=ppl.filter(p=>p.status!=='yes'&&p.status!=='no').map(p=>p.label);if(miss.length)L.push('',T('Falta que respondan:')+' '+miss.join(', '))}
 L.push('',T(nudge?'Responde aquí si vienes o no:':'Toda la info y confirmación aquí:'),url);const text=L.join('\n');
 try{if(navigator.share){await navigator.share({text});return}}catch(x){if(x&&x.name==='AbortError')return}
 try{await navigator.clipboard.writeText(text);setStatus('Texto copiado: pégalo en WhatsApp')}catch(x){window.open('https://wa.me/?text='+encodeURIComponent(text),'_blank')}}
updVer();
boot().finally(()=>document.body.classList.remove('booting'));

}
