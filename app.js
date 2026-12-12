const API='https://ponto-api.rececaoparaiso1995.workers.dev';
if(window.top!==window.self){document.documentElement.remove();throw 0}
const $=document.getElementById('app');
const h=(t,p={},...k)=>{const e=document.createElement(t);for(const[a,v]of Object.entries(p))a.startsWith('on')?e.addEventListener(a.slice(2),v):e.setAttribute(a,v);e.append(...k.flat().filter(x=>x!=null&&x!==false));return e};
const btn=(t,f)=>h('button',{type:'button',onclick:async()=>{try{await f()}catch(x){alert(x.message)}}},t);
let PAGE='',LASTPAGE='';
const show=(...k)=>{$.replaceChildren(...k);const el=$.firstElementChild;if(el&&PAGE!==LASTPAGE){LASTPAGE=PAGE;el.classList.add('enter');setTimeout(()=>el.classList.remove('enter'),400)}};
let U_NAV=null,U_MAIN=null,U_BADGE=null,A_NAV=null,A_MAIN=null,A_BADGE=null;
const live=el=>!!el&&document.contains(el);
const tabTo=(nav,key)=>{if(nav)nav.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b.dataset.page===key))};
const revealTab=nav=>{if(!nav||nav.scrollWidth<=nav.clientWidth)return;const b=nav.querySelector('button.active');if(!b)return;const r=nav.getBoundingClientRect(),q=b.getBoundingClientRect();nav.scrollTo({left:Math.max(0,nav.scrollLeft+q.left-r.left),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})};
const swapMain=(old,m)=>{old.replaceWith(m);m.classList.add('enter');setTimeout(()=>m.classList.remove('enter'),400)};
const brand=()=>h('div',{class:'brand'},h('b',{},'Ponto'));
const IP={clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',doc:'<path d="M6 2h8l5 5v15H6z"/><path d="M14 2v6h5M9 13h7M9 17h7"/>',cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/>',grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',list:'<path d="M8 6h13M8 12h13M8 18h13"/><path d="M3 6h.01M3 12h.01M3 18h.01"/>'};
const ico=n=>{const s=document.createElement('span');s.className='ico';s.setAttribute('aria-hidden','true');s.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${IP[n]}</svg>`;return s};
const hm=t=>new Date(t).toLocaleTimeString('pt-PT',{timeZone:'Europe/Lisbon',hour:'2-digit',minute:'2-digit'});
let tok=sessionStorage.getItem('t'),me=null,PRE={};const PERF=location.hash==='#perf';
async function api(p,body,raw){if(!body&&!raw&&p in PRE){const v=PRE[p];delete PRE[p];return v}
 const fd=body instanceof FormData;
 const t0=performance.now(),r=await fetch(`${API}/api/${p}`,{method:body?'POST':'GET',headers:{...(tok&&{Authorization:'Bearer '+tok}),...(body&&!fd&&{'Content-Type':'application/json'})},body:body?(fd?body:JSON.stringify(body)):undefined});
 if(PERF)console.log(p,Math.round(performance.now()-t0)+' ms',r.headers.get('Server-Timing'));
 if(r.status===401&&tok){out();throw Error('Sessão expirada')}
 if(raw&&r.ok)return r.blob();const d=await r.json().catch(()=>({}));if(!r.ok)throw Error(d.e||'Erro');return d}
function out(){sessionStorage.clear();tok=me=null;login()}
/* Fila otimista: o ecrã atualiza já e as operações seguem para o servidor em lote. */
const OQ={ops:[],timer:null,sending:false};
const opid=()=>crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2);
const qop=(path,body)=>new Promise((res,rej)=>{OQ.ops.push({id:opid(),path,body,res,rej});clearTimeout(OQ.timer);OQ.timer=setTimeout(flushOps,900)});
async function flushOps(){
 if(OQ.sending||!OQ.ops.length)return;OQ.sending=true;const batch=OQ.ops.splice(0,50);
 try{const d=await api('batch',{ops:batch.map(x=>({id:x.id,path:x.path,body:x.body}))}),m=new Map((d.r||[]).map(x=>[x.id,x]));for(const op of batch){const r=m.get(op.id);if(r&&r.ok)op.res();else op.rej(Error(r&&r.e||'Erro ao guardar'))}}
 catch(x){for(const op of batch)op.rej(x)}
 finally{OQ.sending=false;if(OQ.ops.length){clearTimeout(OQ.timer);OQ.timer=setTimeout(flushOps,900)}}
}
addEventListener('pagehide',()=>{if(!OQ.ops.length||OQ.sending||!tok)return;const b=OQ.ops.splice(0,50);fetch(`${API}/api/batch`,{method:'POST',headers:{Authorization:'Bearer '+tok,'Content-Type':'application/json'},body:JSON.stringify({ops:b.map(x=>({id:x.id,path:x.path,body:x.body}))}),keepalive:true}).catch(()=>{})});
/* Topo: wordmark + quem está autenticado + ações (DeskFlow topbar) */
const head=()=>h('header',{class:'top'},h('div',{class:'who'},brand(),h('div',{class:'who-txt'},h('div',{class:'user-name'},me.name),h('div',{class:'user-sub'},me.role==='admin'?'Administrador • Todos os departamentos':(me.chief?'Chefe • ':'Colaborador • ')+(me.dn||'Sem departamento')))),h('div',{class:'top-extra'},btn('Mudar password',()=>pw(start)),btn('Legal',()=>window.PontoLegal&&window.PontoLegal.abrir()),btn('Sair',async()=>{await api('logout',{}).catch(()=>{});out()})));
const pwf=e=>h('div',{class:'pw'},e,h('button',{type:'button',onclick:ev=>{const s=e.type==='password';e.type=s?'text':'password';ev.target.textContent=s?'Ocultar':'Mostrar'}},'Mostrar')),
 gen=()=>{const A='abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';return [...crypto.getRandomValues(new Uint8Array(12))].map(x=>A[x%A.length]).join('')};
function pw(back){PAGE='pw';const o=h('input',{type:'password',placeholder:'Password atual',autocomplete:'current-password',required:''}),n=h('input',{type:'password',placeholder:'Nova (mín. 8)',minlength:8,maxlength:200,required:'',autocomplete:'new-password'}),n2=h('input',{type:'password',placeholder:'Repetir nova',required:'',autocomplete:'new-password'});
 show(head(),h('h3',{},'Mudar password'),h('form',{onsubmit:async e=>{e.preventDefault();if(n.value!==n2.value)return alert('Passwords diferentes');try{await api('password',{old:o.value,new:n.value});alert('Password alterada');back()}catch(x){alert(x.message)}}},pwf(o),pwf(n),pwf(n2),h('button',{},'Guardar')),btn('Voltar',back))}
function login(){PAGE='auth';document.body.className='';const c=h('input',{placeholder:'Código de 6 dígitos',inputmode:'numeric',maxlength:7,autocomplete:'one-time-code',hidden:''});const u=h('input',{placeholder:'Utilizador',autocomplete:'username',required:'',maxlength:40}),p=h('input',{type:'password',placeholder:'Password',autocomplete:'current-password',required:'',maxlength:200});
 show(h('div',{class:'auth'},brand(),h('h1',{},'Bem-vindo de volta'),h('p',{class:'auth-sub'},'Entre com a sua conta de trabalho.'),h('form',{onsubmit:async e=>{e.preventDefault();try{const d=await api('login',{username:u.value,password:p.value,code:c.value});if(d.need2fa){c.hidden=false;c.focus();return}tok=d.token;sessionStorage.setItem('t',tok);me=d.user;sessionStorage.setItem('u',JSON.stringify(me));start()}catch(x){alert(x.message)}}},u,pwf(p),c,h('button',{class:'primary wide',type:'submit'},'Entrar')),h('a',{class:'auth-legal',href:'legal.html',target:'_blank',rel:'noopener'},'Documentos legais')))}
function activate(t){PAGE='activate';const p=h('input',{type:'password',placeholder:'Nova password (mín. 8)',minlength:8,maxlength:200,required:'',autocomplete:'new-password'}),p2=h('input',{type:'password',placeholder:'Repetir',required:'',autocomplete:'new-password'});
 show(h('div',{class:'auth'},brand(),h('h1',{},'Definir password'),h('p',{class:'auth-sub'},'Escolha a password da sua conta.'),h('form',{onsubmit:async e=>{e.preventDefault();if(p.value!==p2.value)return alert('Passwords diferentes');try{await api('activate',{token:t,password:p.value});alert('Password definida. Faça login.');login()}catch(x){alert(x.message)}}},pwf(p),pwf(p2),h('button',{class:'primary wide',type:'submit'},'Guardar'))))}
const wd=(a,b,ho={})=>{let n=0;for(let t=Date.parse(a);t<=Date.parse(b);t+=864e5){const d=new Date(t).getUTCDay();if(d>0&&d<6&&!ho[new Date(t).toISOString().slice(0,10)])n++}return n},vs=s=>s?`Férias ${new Date().getFullYear()}: ${s.tot} dias · gozados ${s.used} · marcados ${s.plan} · restantes ${s.tot-s.used-s.plan}`:'',fmt=m=>`${Math.floor(m/60)}h${String(m%60).padStart(2,'0')}`,td0=()=>new Date().toLocaleDateString('sv-SE'),WD='Seg Ter Qua Qui Sex Sáb Dom'.split(' '),mins=x=>{const[a,b]=x.split(':');return a*60+ +b},dt=t=>new Date(t).toLocaleString('pt-PT',{timeZone:'Europe/Lisbon'}),safe=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\w.-]+/g,'_').slice(0,60);
const saveAs=(b,n)=>{const u=URL.createObjectURL(b),a=h('a',{href:u,download:n});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),9e3)};
const viewBlob=async p=>{const u=URL.createObjectURL(await p);document.body.append(h('img',{class:'ph',src:u,onclick:e=>{e.target.remove();URL.revokeObjectURL(u)}}))};
const crc=(()=>{const t=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return b=>{let c=-1;for(const x of b)c=t[(c^x)&255]^(c>>>8);return(c^-1)>>>0}})();
async function zip(files){const E=new TextEncoder(),parts=[],cen=[];let off=0;for(const f of files){const n=E.encode(f.name),d=new Uint8Array(await f.blob.arrayBuffer()),c=crc(d),l=new DataView(new ArrayBuffer(30)),k=new DataView(new ArrayBuffer(46));
 l.setUint32(0,0x04034b50,true);l.setUint16(4,20,true);l.setUint16(6,0x0800,true);l.setUint32(14,c,true);l.setUint32(18,d.length,true);l.setUint32(22,d.length,true);l.setUint16(26,n.length,true);parts.push(l,n,d);
 k.setUint32(0,0x02014b50,true);k.setUint16(4,20,true);k.setUint16(6,20,true);k.setUint16(8,0x0800,true);k.setUint32(16,c,true);k.setUint32(20,d.length,true);k.setUint32(24,d.length,true);k.setUint16(28,n.length,true);k.setUint32(42,off,true);cen.push(k,n);off+=30+n.length+d.length}
 const e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cen.reduce((s,x)=>s+x.byteLength,0),true);e.setUint32(16,off,true);return new Blob([...parts,...cen,e],{type:'application/zip'})}
const ics=L=>{const z=new Date().toISOString().replace(/[-:]|\.\d+/g,''),e=s=>String(s||'').replace(/[\\;,]/g,c=>'\\'+c),d=(a,t)=>a.replace(/-/g,'')+(t?'T'+t.replace(':','')+'00':'');return 'BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Ponto//PT\r\n'+L.map(x=>`BEGIN:VEVENT\r\nUID:t${x.id}@ponto\r\nDTSTAMP:${z}\r\n`+(x.start?`DTSTART:${d(x.day,x.start)}\r\nDTEND:${d(x.day,x.end||x.start)}\r\n`:`DTSTART;VALUE=DATE:${d(x.day)}\r\n`)+`SUMMARY:${e(x.title)}\r\n`+(x.place?`LOCATION:${e(x.place)}\r\n`:'')+'END:VEVENT\r\n').join('')+'END:VCALENDAR\r\n'};
async function shrink(f){const b=await createImageBitmap(f),s=Math.min(1,1280/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=b.width*s;c.height=b.height*s;c.getContext('2d').drawImage(b,0,0,c.width,c.height);return new Promise(r=>c.toBlob(r,'image/jpeg',.6))}
/* Design System secção 3.4: vista de 5 dias corridos (utilizador)
   Design System secção 4.3: vista de 7 dias compactos (admin, detalhe do utilizador)
   Navegação ‹ › avança/recua STEP dias. Mantém toda a lógica: faltas, atrasos,
   justificações, feriados, horas por dia, edição admin, fotos. */
function cal(uid,adm){const box=h('div'),td=new Date().toLocaleDateString('sv-SE'),mq=matchMedia('(max-width: 480px)'),STEP=()=>adm?7:(mq.matches?4:5);
 let start=td;
 if(adm){const w=new Date(td+'T00:00:00');w.setDate(w.getDate()-w.getDay());start=w.toLocaleDateString('sv-SE')}
 const label=()=>{const A=new Date(start+'T00:00:00'),B=new Date(A);B.setDate(B.getDate()+STEP()-1);
  const f=d=>d.getDate()+' '+d.toLocaleDateString('pt-PT',{month:'short'}).replace('.','');
  return f(A)+' – '+f(B)+' '+B.getFullYear()};
 const go=n=>{const d=new Date(start+'T00:00:00');d.setDate(d.getDate()+n*STEP());start=d.toLocaleDateString('sv-SE');box.load()};
 const just=ds=>{const i=h('input',{type:'file',accept:'image/*',onchange:async()=>{try{const f=i.files[0];if(!f)return;const fd=new FormData();fd.append('day',ds);fd.append('file',await shrink(f),'j.jpg');await api('justify',fd);box.load()}catch(x){alert(x.message)}}});i.click()};
 const photo=async id=>{const u=URL.createObjectURL(await api('justif/'+id,null,true));document.body.append(h('img',{class:'ph',src:u,onclick:e=>{e.target.remove();URL.revokeObjectURL(u)}}))};
 const edit=async(ds,p)=>{const cur=[];for(let i=0;i<p.length;i+=2)cur.push(hm(p[i].ts)+'-'+(p[i+1]?hm(p[i+1].ts):''));
   const v=prompt(`Marcações de ${ds}: entrada-saída (ex: 09:00-13:00 14:00-18:00). Vazio apaga tudo.`,cur.join(' '));if(v===null)return;
   const list=[];for(const pr of v.trim().split(/\s+/).filter(Boolean)){const[e,x]=pr.split('-');list.push({kind:'in',time:e});if(x)list.push({kind:'out',time:x})}
   await api('punches/'+uid,{day:ds,p:list});box.load()};
 box.load=async()=>{try{const days=[];{const d0=new Date(start+'T00:00:00');for(let i=0;i<STEP();i++){const d=new Date(d0);d.setDate(d.getDate()+i);days.push(d.toLocaleDateString('sv-SE'))}}
  const months=[...new Set(days.map(x=>x.slice(0,7)))];
  const res=await Promise.all(months.map(m=>api(`month/${uid}?m=${m}`)));
  const D={s:{},p:[],j:{},ho:{},hr:{w:{},i:[]}};
  res.forEach(x=>{Object.assign(D.s,x.s||{});D.p.push(...(x.p||[]));Object.assign(D.j,x.j||{});Object.assign(D.ho,x.ho||{});const H=x.hr||{};Object.assign(D.hr.w,H.w||{});D.hr.i.push(...(H.i||[]))});
  const hr0=res[0].hr||{mt:0,mx:0,b:0},hs0=res[0].hs||{esc:0,done:0};
  const g=h('div',{class:adm?'cal-7dias':(mq.matches?'cal-4dias':'cal-5dias')});
  for(const ds of days){const s=D.s[ds],p=D.p.filter(x=>x.day===ds),j=D.j[ds],miss=s&&s.type==='T'&&ds<td&&!p.length,late=!!(s&&s.type==='T'&&s.start&&p[0]&&p[0].kind==='in'&&mins(hm(p[0].ts))-mins(s.start)>5);
   const dt=new Date(ds+'T00:00:00'),st=(miss?(j?'J':'X'):late?(j?'J':'L'):'')+(ds===td?' now':'');
   g.append(h('div',{class:(adm?'dia-compacto':'dia-semana')+(D.ho[ds]?' H':'')+(st?' '+st:'')},
    h('div',{class:adm?'dia-nome-compacto':'dia-semana-nome'},['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'][dt.getDay()]),
    h('div',{class:adm?'dia-num-compacto':'dia-num'},dt.getDate()),
    D.ho[ds]&&h('small',{class:'hol'},'Feriado: '+D.ho[ds]),
    h('div',{class:(adm?'dia-turno-compacto':'dia-turno')+' '+(s?(s.type==='T'?'t':s.type==='V'?'v':'f'):'f')},s?(s.type==='T'?(s.start||'')+'-'+(s.end||''):s.type==='F'?'Folga':'Férias'):'—'),
    ...p.map(x=>h('span',{class:'marcacao'+(adm?'-compacta':'')+' '+(x.kind==='in'?'in':'out')},(x.kind==='in'?'E ':'S ')+hm(x.ts))),
    D.hr.w[ds]!=null&&h('small',{},`⏱ ${fmt(D.hr.w[ds])}`+(D.hr.w[ds]>480?` (+${fmt(D.hr.w[ds]-480)})`:'')),
    D.hr.i.includes(ds)&&h('small',{},'⚠ sem saída'),
    (s&&s.type==='T'&&ds>td&&!p.length)&&h('small',{},'Sem marcação'),
    adm&&btn('✎',()=>edit(ds,p)),
    miss&&(j?(adm?btn('Ver foto',()=>photo(j)):h('small',{},'Justificada')):(adm?h('small',{},'Falta'):btn('Justificar',()=>just(ds)))),
    late&&(j?(adm?btn('Ver foto (atraso)',()=>photo(j)):h('small',{},'Atraso justificado')):(adm?h('small',{},'⚠ Atraso'):btn('Justificar atraso',()=>just(ds))))))}
  box.replaceChildren(h('p',{class:'sum'},`Este mês: ${fmt(hr0.mt)} trabalhadas · ${fmt(hr0.mx)} extra · Banco de horas: ${fmt(hr0.b)} · Feriados ${new Date().getFullYear()}: ${hs0.esc} a trabalhar, ${hs0.done} trabalhados`),
   h('div',{class:adm?'semana-header-compacta':'semana-header'},h('button',{class:adm?'btn-seta-compacto':'btn-seta',id:adm?'btn7-ant':'btn5-ant',type:'button',onclick:()=>go(-1)},'‹'),h('div',{class:adm?'semana-label-compacta':'semana-label'},label()),h('button',{class:adm?'btn-seta-compacto':'btn-seta',id:adm?'btn7-prox':'btn5-prox',type:'button',onclick:()=>go(1)},'›')),
   g)}catch(x){alert(x.message)}};
 const onMq=()=>{if(box.isConnected)box.load()};
 mq.addEventListener?mq.addEventListener('change',onMq):mq.addListener(onMq);
 box.load();return box}
async function autoSchedPanel(dept,name,m,reload){
 const box=h('div'),msg=h('small',{class:'auto-msg'});
 let B=null,G=null,manual=false;
 const step1=h('section',{class:'auto-step'}),step2=h('section',{class:'auto-step'}),step3=h('section',{class:'auto-step'}),prevWrap=h('div');
 const steps=h('div',{class:'auto-steps'},...[['1','Cobertura'],['2','Equipa'],['3','Confirmar']].map(([n,t],i)=>h('span',{class:i===0?'on':'',onclick:()=>{[step1,step2,step3][i].scrollIntoView({block:'start'});setStep(i+1)}},`${n}. ${t}`)));
 let teamInputs=[];
 const setStep=n=>[...steps.children].forEach((x,i)=>x.classList.toggle('on',i===n-1));
 const num=(v,extra={})=>h('input',{type:'number',min:0,max:20,value:v,...extra});
 const syncCoverage=()=>{const v={};step1.querySelectorAll('input[data-wd]').forEach(i=>{v[i.dataset.shift+':'+i.dataset.wd]=+i.value||0});B.rules=[];for(const s of B.shifts){if(s.extra)continue;for(let wd=0;wd<7;wd++)B.rules.push({wd,shift:s.id,need:v[s.id+':'+wd]??0})}};
 const drawCoverage=()=>{
  const R=Object.fromEntries(B.rules.map(r=>[r.wd+':'+r.shift,r.need]));
  const rows=B.shifts.filter(s=>!s.extra).map(s=>h('tr',{},h('td',{},h('b',{},s.name),h('small',{},` ${s.start}-${s.end}`)),...WD.map((_,wd)=>h('td',{},num(R[wd+':'+s.id]??0,{'data-wd':wd,'data-shift':s.id})))));
  const table=h('table',{class:'tb auto-rules'},h('tr',{},h('th',{},'Turno'),...WD.map(x=>h('th',{},x))),...rows);
  const extraSel=h('select',{class:'auto-extra-select'},h('option',{value:''},'Nenhum'),...B.shifts.map(s=>h('option',{value:s.id},`${s.name} (${s.start}-${s.end})`)));
  extraSel.value=String((B.shifts.find(s=>s.extra)||{}).id||'');
  extraSel.onchange=()=>{syncCoverage();const id=Number(extraSel.value)||0;B.shifts.forEach(s=>s.extra=s.id===id);drawCoverage()};
  const fill=(v,all)=>step1.querySelectorAll('input[data-wd]').forEach(i=>{if(all||+i.dataset.wd<=4)i.value=v});
  const save=btn('Guardar cobertura',async()=>{await saveRules();msg.textContent='Cobertura guardada.'});
  step1.replaceChildren(h('div',{class:'auto-step-head'},h('b',{},'1'),h('h4',{},'Quem precisas em cada turno?')),h('p',{class:'auto-lead'},'Indica quantas pessoas são necessárias em cada turno, em cada dia. Usa 0 nos dias em que o turno não funciona. O turno complementar só entra para completar os dias mínimos.'),...(B.shifts.length?[h('div',{class:'sc'},table),h('div',{class:'auto-extra'},h('b',{},'Turno complementar'),h('small',{},'Só entra para completar os dias mínimos de trabalho. Normalmente é o Intermédio.'),h('label',{class:'auto-check'},'Turno: ',extraSel)),h('div',{class:'auto-actions'},btn('Preencher 1 em Seg–Sex',()=>fill(1)),btn('Limpar',()=>fill(0,true)),save)]:[h('p',{class:'X'},'Cria primeiro os turnos do departamento (abaixo).')]));
 };
 const drawTeam=()=>{
  manual=false;
  const manualCb=h('input',{type:'checkbox'});
  teamInputs=B.users.map(u=>{
   const days=num(u.work_days??22);days.min=0;days.max=31;
   const cycle=h('input',{type:'date',value:''});cycle.disabled=true;
   const status=h('small',{class:'auto-status'});
   const upd=()=>status.textContent=manual?(cycle.value?'Fixa desde '+new Date(cycle.value+'T00:00:00').toLocaleDateString('pt-PT'):'Manual — escolhe a data'):'Automática (continua a anterior)';
   cycle.addEventListener('change',upd);upd();
   return {id:u.id,days,cycle,status,upd,tr:h('tr',{},h('td',{},h('b',{},u.name)),h('td',{},days),h('td',{},cycle),h('td',{},status))};
  });
  const all=h('input',{type:'number',min:0,max:31,value:22});
  const table=h('table',{class:'tb auto-team'},h('tr',{},h('th',{},'Colaborador'),h('th',{},'Dias mínimos/mês'),h('th',{},'Início da escala'),h('th',{},'Estado')),...teamInputs.map(x=>x.tr));
  manualCb.onchange=()=>{manual=manualCb.checked;teamInputs.forEach(x=>{x.cycle.disabled=!manual;if(!manual)x.cycle.value='';x.upd()})};
  step2.replaceChildren(h('div',{class:'auto-step-head'},h('b',{},'2'),h('h4',{},'Dias mínimos e escala')),h('p',{class:'auto-lead'},'A escala é distribuída automaticamente a partir do horário do mês anterior. Podes fixar uma data manualmente se precisares.'),...(B.users.length?[h('div',{class:'sc'},table),h('div',{class:'auto-actions'},h('span',{class:'auto-bulk'},'Definir todos para',all,btn('Aplicar a todos',()=>teamInputs.forEach(x=>x.days.value=all.value))),btn('Guardar equipa',async()=>{await saveTeam();msg.textContent='Equipa guardada.'})),h('label',{class:'auto-check'},manualCb,'Definir manualmente o início da escala'),h('small',{class:'auto-note'},'Automática: continua a escala do mês anterior e distribui as fases para cobrir melhor os turnos. Manual: fixa o 1.º dia de trabalho de cada escala.'),h('small',{class:'auto-note'},'O colaborador marcado como chefe e o turno “Chefe” não entram na geração automática.')]:[h('p',{class:'X'},'Este departamento ainda não tem colaboradores ativos.')]));
 };
 const saveRules=async()=>api(`autorules/${dept}`,{rules:[...step1.querySelectorAll('input[data-wd]')].map(i=>({wd:+i.dataset.wd,shift:+i.dataset.shift,need:+i.value||0})),extra:B.shifts.filter(s=>s.extra).map(s=>s.id),cfg:{min_days:Number(B.cfg.min_days)||22,rest:2,max_consec:6,include_chief:false,rotate:true}});
 const saveTeam=async()=>api(`autoteam/${dept}`,{users:teamInputs.map(x=>({id:x.id,days:+x.days.value,cycle:manual?(x.cycle.value||null):null}))});
 const apply=async()=>{if(!confirm('Substituir os turnos e folgas deste mês? As férias são mantidas.'))return;await api(`autosched/${dept}`,{m});alert('Horário aplicado');prevWrap.replaceChildren();await reload()};
 const mkApply=()=>{const b=btn('Aplicar este horário ao mês',apply);b.className='primary';return b};
 const drawPreview=()=>{
  if(!G)return;
  const chips=h('div',{class:'auto-chips'},h('span',{},`${G.days.length} dias`),h('span',{},`${G.users.length} colaboradores`),h('span',{},`${G.warnings.length} aviso(s)`));
  const warn=G.warnings.length?h('div',{class:'auto-warn'},h('b',{},'Antes de aplicar'),...G.warnings.slice(0,12).map(x=>h('p',{},x)),...(G.warnings.length>12?[h('p',{},`… e mais ${G.warnings.length-12} aviso(s).`)]:[])):h('p',{class:'auto-ok'},'Sem avisos. O horário está pronto a aplicar.');
  const sum=h('div',{class:'sc'},h('table',{class:'tb'},h('tr',{},...['Colaborador','Escala','Dias','Manhãs','Tardes','Intermédio','Mínimo','Horas'].map(x=>h('th',{},x))),...G.users.map(u=>h('tr',{},h('td',{},u.name),h('td',{},manual?(u.anchor?new Date(u.anchor+'T00:00:00').toLocaleDateString('pt-PT'):'Manual'):'Continua a anterior'),h('td',{},u.days),h('td',{},u.manha??0),h('td',{},u.tarde??0),h('td',{},u.inter??0),h('td',{},u.target),h('td',{},fmt(u.min))))));
  const rows=G.days.map(d=>{const by={};for(const a of d.a)(by[a.shift]=by[a.shift]||[]).push(a.name);
   const off=G.users.filter(u=>!d.a.some(a=>a.uid===u.id)&&!d.v.some(v=>v.uid===u.id)).map(u=>u.name);
   return h('tr',{},h('td',{},new Date(d.day+'T00:00:00').toLocaleDateString('pt-PT',{day:'2-digit',month:'2-digit'})),h('td',{},WD[d.wd]+(d.hol?' · '+d.hol:'')),h('td',{},Object.entries(by).map(([k,v])=>`${k}: ${v.join(', ')}`).join(' · ')||'—'),h('td',{},d.v.map(v=>v.name).join(', ')||'—'),h('td',{},off.join(', ')||'—'))});
  const details=h('details',{class:'auto-details'},h('summary',{},`Ver horário dia a dia (${G.days.length} dias)`),h('div',{class:'sc'},h('table',{class:'tb'},h('tr',{},...['Dia','Semana','Turnos','Férias','Folgas'].map(x=>h('th',{},x))),...rows)));
  prevWrap.replaceChildren(h('div',{class:'auto-preview-head'},h('h4',{},`Pré-visualização — ${m}`),...(G.ready?[mkApply()]:[])),chips,warn,h('small',{class:'auto-note'},manual?'Início da escala definido manualmente.':'Início da escala calculado automaticamente a partir do horário do mês anterior.'),h('p',{},'Dias e horas por colaborador:'),sum,details,...(G.ready?[h('p',{},mkApply())]:[h('small',{},'Define pelo menos uma necessidade de cobertura maior que 0 para poder aplicar.')]));
 };
 const generate=async()=>{msg.textContent='A guardar e a gerar…';try{await saveRules();await saveTeam();G=await api(`autosched/${dept}?m=${m}`);drawPreview();setStep(3);msg.textContent='';step3.scrollIntoView({behavior:'smooth',block:'start'})}catch(x){msg.textContent=x.message;throw x}};
 const gen=btn('Gerar pré-visualização',generate);gen.className='primary';
 step3.replaceChildren(h('div',{class:'auto-step-head'},h('b',{},'3'),h('h4',{},'Ver e aplicar')),h('p',{class:'auto-lead'},'A app gera uma proposta para o mês. Vê os avisos e aplica quando estiver bem. As férias aprovadas são mantidas.'),h('p',{},gen,msg),prevWrap);
 box.append(h('div',{class:'auto-head'},h('h3',{},'Gerar horário do mês'),h('small',{},`Mês ${m}`)),steps,step1,step2,step3);
 try{B=await api(`autorules/${dept}`);drawCoverage();drawTeam()}catch(x){box.append(h('p',{class:'X'},x.message))}
 return box;
}
function dcal(id,name,noTitle){const box=h('div'),ed=h('div'),auto=h('div'),td=new Date().toLocaleDateString('sv-SE'),sn=h('input',{placeholder:'Turno (ex: Manhã)',maxlength:30}),s1=h('input',{type:'time'}),s2=h('input',{type:'time'}),b1=h('input',{type:'time'}),b2=h('input',{type:'time'});let m=td.slice(0,7),D={r:[],sh:[],us:[]};
 const go=n=>{const[y,mo]=m.split('-').map(Number),d=new Date(y,mo-1+n,1);m=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');box.load()};
 const edit=ds=>{
 const rows=D.r.filter(x=>x.day===ds),vac=new Set(rows.filter(x=>x.type==='V').map(x=>x.uid)),avByUser={},cell=box.querySelector('.d[data-day="'+ds+'"]');
 const isChiefShift=s=>String(s.name).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().includes('chefe');
 for(const a of D.av||[])if(a.d1<=ds&&a.d2>=ds)(avByUser[a.uid]=avByUser[a.uid]||[]).push(a);
 const custom=rows.filter(x=>x.type==='T'&&!D.sh.some(s=>s.start===x.start&&s.end===x.end)).map(x=>(D.us.find(u=>u.id===x.uid)||{}).name).filter(Boolean);
 const target={};
 for(const x of rows)if(x.type==='T'){const u=D.us.find(u=>u.id===x.uid);if(!u)continue;const m=D.sh.filter(s=>s.start===x.start&&s.end===x.end),pick=u.chief?(m.find(isChiefShift)||m.find(s=>!isChiefShift(s))):m.find(s=>!isChiefShift(s));if(pick&&target[u.id]==null)target[u.id]=pick.id}
 const boxes={},shiftRows=[],folga=h('p',{class:'sum'}),avNote=h('div'),status=h('small',{class:'auto-status'},'Guardado automaticamente');
 let timer=null,lastKey='',chain=Promise.resolve();
 const refresh=()=>{
  const assigned=new Set();
  for(const sr of shiftRows)for(const b of sr.boxes)if(b.cb.checked)assigned.add(b.uid);
  const off=D.us.filter(u=>!vac.has(u.id)&&!assigned.has(u.id)).map(u=>u.name),fer=D.us.filter(u=>vac.has(u.id)).map(u=>u.name);
  folga.textContent='Folga automática: '+(off.length?off.join(', '):'—')+(fer.length?' · Férias: '+fer.join(', '):'');
  const warns=[];
  for(const u of D.us){if(vac.has(u.id)||u.chief)continue;for(const a of avByUser[u.id]||[]){
   if(a.sh==null)warns.push(`${u.name}: pediu folga`);
   else{const sr=shiftRows.find(x=>x.shift.id===a.sh);if(sr&&sr.boxes.some(b=>b.uid===u.id&&b.cb.checked))warns.push(`${u.name}: não pode ${sr.shift.name}`)}
  }}
  avNote.replaceChildren(...(warns.length?[h('small',{class:'X'},'⚠ '+warns.join(' · '))]:[]),...(custom.length?[h('small',{class:'X'},'⚠ Turnos personalizados sem correspondência nos turnos definidos: '+custom.join(', ')+'. Ao guardar, ficam de folga.')]:[]));
  syncCell();
 };
 for(const s of D.sh){
  const chiefShift=isChiefShift(s),people=chiefShift?D.us.filter(u=>u.chief):D.us,sr={shift:s,boxes:[]};
  for(const u of people){
   if(vac.has(u.id))continue;
   const cb=h('input',{type:'checkbox'});
   cb.checked=target[u.id]===s.id;
   cb.onchange=()=>{if(cb.checked)(boxes[u.id]||[]).forEach(x=>{if(x!==cb)x.checked=false});refresh();queue()};
   (boxes[u.id]=boxes[u.id]||[]).push(cb);
   sr.boxes.push({uid:u.id,cb});
  }
  shiftRows.push(sr);
 }
 const payload=()=>{const a=[];for(const sr of shiftRows)for(const b of sr.boxes)if(b.cb.checked)a.push({uid:b.uid,shift:sr.shift.id});return a};
 const saveNow=()=>{chain=chain.catch(()=>{}).then(async()=>{const k=JSON.stringify(payload());if(k===lastKey)return;status.textContent='A guardar…';try{await api('deptday/'+id,{day:ds,a:payload()});lastKey=k;status.textContent='Guardado automaticamente'}catch(x){status.textContent='Erro ao guardar: '+x.message;throw x}});return chain};
 const queue=()=>{clearTimeout(timer);timer=setTimeout(()=>{saveNow().catch(()=>{})},350)};
 const flush=async()=>{clearTimeout(timer);await saveNow()};
 const syncCell=()=>{
  if(!cell)return;
  const items=payload().map(x=>{const sh=D.sh.find(s=>s.id===x.shift),u=D.us.find(u=>u.id===x.uid);return sh&&u?{sh,u}:null}).filter(Boolean).sort((a,b)=>a.sh.start.localeCompare(b.sh.start)||a.u.name.localeCompare(b.u.name));
  const shifts=new Set(items.map(x=>x.sh.start+'-'+x.sh.end)),k=shifts.size,warn=!!((items.length+vac.size)&&k<2);
  cell.classList.toggle('X',warn);
  cell.replaceChildren(h('b',{},Number(ds.slice(8))),...(warn?[h('small',{},k?'⚠ Só 1 turno':'⚠ Sem turnos')]:[]),...items.map(x=>h('small',{class:'T'},`${x.u.name} ${x.sh.start||''}-${x.sh.end||''}`)),...D.us.filter(u=>vac.has(u.id)).map(u=>h('small',{class:'V'},'Férias: '+u.name)));
 };
 lastKey=JSON.stringify(payload());
 const shiftsEl=h('div',{class:'edit-shifts'},...shiftRows.map(sr=>h('div',{class:'edit-shift'},h('div',{class:'edit-shift-name'},h('b',{},sr.shift.name),` ${sr.shift.start}-${sr.shift.end}`),h('div',{class:'edit-people'},...(sr.boxes.length?sr.boxes.map(b=>{const u=D.us.find(x=>x.id===b.uid),bad=!u.chief&&(avByUser[u.id]||[]).some(a=>a.sh===sr.shift.id||a.sh==null);return h('label',{class:'edit-person'+(bad?' X':'')},b.cb,u.name)}):[h('small',{class:'auto-status'},isChiefShift(sr.shift)?'Sem chefe definido':'Sem colaboradores')])))));
 ed.replaceChildren(h('h4',{},`Dia ${ds}`),D.sh.length?shiftsEl:h('p',{},'Crie primeiro os turnos do departamento (abaixo).'),...(D.sh.length?[folga]:[]),avNote,h('p',{},status,btn('Fechar',async()=>{await flush();ed.replaceChildren()})));
 refresh();
};
box.load=async()=>{try{D=await api(`deptmonth/${id}?m=${m}`);const by={};D.r.forEach(x=>(by[x.day]=by[x.day]||[]).push(x));const[y,mo]=m.split('-').map(Number),n=new Date(y,mo,0).getDate(),f=(new Date(y,mo-1,1).getDay()+6)%7;
   const g=h('div',{class:'g w'},...'Seg Ter Qua Qui Sex Sáb Dom'.split(' ').map(x=>h('b',{},x)),...Array(f).fill(0).map(()=>h('i')));
   const bad=[];for(let i=1;i<=n;i++){const ds=`${m}-${String(i).padStart(2,'0')}`,L=by[ds]||[],k=new Set(L.filter(x=>x.type==='T').map(x=>(x.start||'')+'-'+(x.end||''))).size,w=!!(L.length&&k<2);if(w)bad.push(i);
    g.append(h('div',{class:'d dd'+(w?' X':'')+(ds===td?' now':''),'data-day':ds,onclick:()=>edit(ds)},h('b',{},i),w&&h('small',{},k?'⚠ Só 1 turno':'⚠ Sem turnos'),...L.filter(x=>x.type==='T').map(x=>h('small',{class:'T'},`${x.name} ${x.start||''}-${x.end||''}`)),...L.filter(x=>x.type==='V').map(x=>h('small',{class:'V'},`Férias: ${x.name}`))))}
   ed.replaceChildren();
   box.replaceChildren(...(noTitle?[]:[h('h3',{},name)]),h('div',{class:'semana-header'},h('button',{class:'btn-seta',type:'button',onclick:()=>go(-1)},'‹'),h('div',{class:'semana-label'},m),h('button',{class:'btn-seta',type:'button',onclick:()=>go(1)},'›')),...(bad.length?[h('p',{class:'X'},`⚠ ${bad.length} dia(s) com cobertura insuficiente (menos de 2 turnos): ${bad.join(', ')}`)]:[]),h('div',{class:'sc'},g),h('small',{},'Clique num dia para atribuir turnos. Quem não for atribuído fica de folga; as férias não são alteradas.'),h('div',{class:'auto-open'},h('button',{class:'primary',type:'button',onclick:async()=>{if(auto.firstChild)auto.replaceChildren();else auto.append(await autoSchedPanel(id,name,m,box.load));auto.scrollIntoView({block:'start'})}},'Gerar horário automático')),ed,
    h('div',{},h('b',{},'Turnos: '),...D.sh.map(x=>h('span',{},`${x.name} ${x.start}-${x.end}${x.brk_s?` (intervalo ${x.brk_s}-${x.brk_e})`:''} `,btn('✕',async()=>{await api(`shifts/${x.id}/del`,{});box.load()}),' ')),h('p',{},sn,'Início ',s1,' Fim ',s2,' Intervalo de descanso (opcional): ',b1,' até ',b2,btn('Adicionar turno',async()=>{await api('shifts',{dept:id,name:sn.value,start:s1.value,end:s2.value,bs:b1.value||null,be:b2.value||null});sn.value=s1.value=s2.value=b1.value=b2.value='';box.load()}))),
    h('div',{},btn('Regras do horário automático',async()=>{if(auto.firstChild)auto.replaceChildren();else auto.append(await autoSchedPanel(id,name,m,box.load))}),auto))}catch(x){alert(x.message)}};
 box.load();return box}
function certs(uid,adm){const box=h('div'),t=h('input',{placeholder:'Título (ex: Formação HACCP)',maxlength:80}),f=h('input',{type:'file',accept:'image/*,application/pdf'});
 const open=async x=>{const u=URL.createObjectURL(await api('cert/'+x.id,null,true));if(x.mime==='application/pdf'){const a=h('a',{href:u,download:'certificado.pdf'});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),9e3)}else document.body.append(h('img',{class:'ph',src:u,onclick:e=>{e.target.remove();URL.revokeObjectURL(u)}}))};
 const ld=async()=>{const d=await api('certs/'+uid);box.replaceChildren(h('h3',{},'Certificados de formação'),...d.r.map(x=>h('div',{},new Date(x.ts).toLocaleDateString('pt-PT')+' · '+x.title+' ',btn('Abrir',()=>open(x)),btn('Apagar',async()=>{if(confirm('Apagar?')){await api(`cert/${x.id}/del`,{});ld()}}))),...(adm?[]:[h('p',{},t,f,btn('Enviar',async()=>{const file=f.files[0];if(!file||!t.value.trim())throw Error('Indique título e ficheiro');
   let bl=file;if(file.type==='application/pdf'){if(file.size>5e5)throw Error('PDF até 500KB')}else bl=await shrink(file);
   const fd=new FormData();fd.append('title',t.value);fd.append('file',bl,file.type==='application/pdf'?'c.pdf':'c.jpg');await api('certs',fd);t.value='';f.value='';ld()}))]))};
 ld().catch(x=>alert(x.message));return box}
const pos=()=>new Promise((ok,no)=>navigator.geolocation?navigator.geolocation.getCurrentPosition(p=>ok(p.coords),()=>no(Error('Ative a localização no telemóvel/browser para marcar ponto')),{enableHighAccuracy:true,timeout:15000,maximumAge:0}):no(Error('Localização indisponível')));
const BUFFER_MIN=10;
let UP='ponto';
/* Design System secção 3.1: tabs com data-page e classe .active */
const utabs=()=>{const b=h('b',{hidden:''});U_BADGE=b;api('unread').then(d=>{b.textContent=d.c||'';b.hidden=!d.c}).catch(()=>{});return h('nav',{class:'tabs'},...[['ponto','Ponto'],['form','Formações'],['av','Pedidos'],['rec','Recados'],...(me.chief?[['mg','Gestão']]:[])].map(([k,t])=>h('button',{class:k===UP?'active':'','data-page':k,onclick:()=>{if(k==='mg'){AP='inicio';admin()}else{UP=k;user()}}},ico({ponto:'clock',form:'doc',av:'cal',rec:'doc',mg:'grid'}[k]),t,k==='rec'?b:null)))};
async function pRec(m){const d=await api('msgs');m.append(h('h2',{},'Recados da direção'),...(d.r.length?d.r.map(x=>h('div',{class:'card'+(x.seen?'':' J')},h('b',{},x.title),h('small',{},' '+dt(x.ts)),h('p',{class:'pre'},x.body))):[h('p',{},'Sem recados.')]));if(d.r.some(x=>!x.seen)){if(U_BADGE){U_BADGE.textContent='';U_BADGE.hidden=true}qop('msgs/readall',{}).catch(()=>{})}}
/* Design System secção 3.1/3.3: main + section + botão fixo .fixo-bottom
   Botão: ▶ Registar Entrada (verde, data-k="in") / ◼ Registar Saída (vermelho, data-k="out") */
const b64uToU8=s=>{const p='='.repeat((4-s.length%4)%4),b=atob((s+p).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(b,c=>c.charCodeAt(0))};
function notifCard(){
 const box=h('div',{class:'card'}),body=h('div');
 const draw=async()=>{
  const supported='serviceWorker'in navigator&&'PushManager'in window&&'Notification'in window,standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
  if(/iPhone|iPad|iPod/.test(navigator.userAgent)&&!standalone){body.replaceChildren(h('p',{},'No iPhone/iPad, adiciona primeiro a app ao ecrã principal (Partilhar → Adicionar ao ecrã principal) para ativar notificações.'));return}
  if(!supported){body.replaceChildren(h('p',{},'Este dispositivo/browser não suporta notificações push.'));return}
  const reg=await navigator.serviceWorker.ready.catch(()=>null),sub=reg?await reg.pushManager.getSubscription().catch(()=>null):null,perm=Notification.permission;
  const activate=btn('Ativar notificações',async()=>{
   if(perm==='denied')throw Error('As notificações estão bloqueadas. Ativa-as nas definições do browser.');
   const p=await Notification.requestPermission();if(p!=='granted')throw Error('Permissão recusada');
   const key=await api('pushkey');if(!key.key)throw Error('Notificações ainda não estão disponíveis');
   const reg=await navigator.serviceWorker.ready;let s=await reg.pushManager.getSubscription();if(!s)s=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64uToU8(key.key)});
   await api('push/sub',{sub:s.toJSON()});draw();
  });
  activate.className='primary';
  body.replaceChildren(...[
   h('p',{},'Recebe avisos 5 minutos antes do turno, se faltar marcar o ponto, novos recados e formações.'),
   h('p',{},'Estado: ',h('b',{},perm==='granted'&&sub?'Ativas':perm==='denied'?'Bloqueadas':'Desativadas')),
   perm==='denied'?h('small',{class:'X'},'As notificações estão bloqueadas nas definições do browser.'):null,
   (!standalone&&/iPhone|iPad|iPod/.test(navigator.userAgent))?h('small',{},'No iPhone/iPad, adiciona primeiro a app ao ecrã principal (Partilhar → Adicionar ao ecrã principal) para ativar notificações.'):null,
   perm==='granted'&&sub?h('p',{},btn('Enviar teste',async()=>{await api('push/test',{});alert('Notificação de teste enviada')}),btn('Desativar notificações',async()=>{await api('push/unsub',{endpoint:sub.endpoint}).catch(()=>{});await sub.unsubscribe();draw()})):activate
  ].filter(x=>x!=null&&x!==false));
  if(perm==='granted'&&sub)api('push/sub',{sub:sub.toJSON()}).catch(()=>{});
 };
 box.append(h('b',{},'Notificações'),body);draw().catch(x=>body.replaceChildren(h('p',{class:'X'},x.message)));return box;
}
function pPonto(m){const st=h('p',{class:'today-status'}),c=cal(me.id,false),b=h('button',{class:'big',type:'button','data-k':'in',onclick:async()=>{const kind=b.dataset.k,now=new Date(),temp={kind,ts:now.toISOString(),pending:true};punches.push(temp);render();b.classList.add('confirmed');setTimeout(()=>b.classList.remove('confirmed'),700);try{const g=await pos();let at=null;try{const td=now.toLocaleDateString('sv-SE');const d=await api(`month/${me.id}?m=${td.slice(0,7)}`);const s=d.s?.[td];if(s&&s.type==='T'){if(kind==='in'&&s.start){const sh=new Date(td+'T'+s.start+':00');if(Math.abs(now-sh)<=BUFFER_MIN*60000)at=sh.toISOString();}if(kind==='out'&&s.end){const sh=new Date(td+'T'+s.end+':00');if(Math.abs(now-sh)<=BUFFER_MIN*60000)at=sh.toISOString();}}}catch{}await qop('punch',{kind,lat:g.latitude,lng:g.longitude,acc:g.accuracy,...(at?{at}:{})});await t();c.load()}catch(x){punches=punches.filter(p=>p!==temp);render();alert(x.message)}}});
 let punches=[];
 function render(){st.textContent=punches.map(x=>(x.kind==='in'?'E ':'S ')+hm(x.ts)+(x.pending?' (a guardar)':'')).join(' · ')||'Sem marcações hoje';const l=punches.at(-1),k=l&&l.kind==='in'?'out':'in';b.dataset.k=k;b.textContent=k==='in'?'▶ Registar Entrada':'◼ Registar Saída'}
 async function t(){const d=await api('today');punches=d.p||[];render()}
 const vr=h('div'),a=h('input',{type:'date'}),z=h('input',{type:'date'});
 let vrData={r:[],s:null};
 const drawVr=()=>vr.replaceChildren(h('p',{class:'sum'},vs(vrData.s)),...vrData.r.map(x=>h('div',{},`${x.d1} → ${x.d2}: ${{pend:'pendente',ok:'aprovado',no:'recusado',can:'cancelado'}[x.st]}${x.pending?' (a guardar)':''} `,x.st==='pend'&&!x.pending?btn('Cancelar',async()=>{const old=x.st;x.st='can';drawVr();try{await qop(`vr/${x.id}/cancel`,{});await lv()}catch(e){x.st=old;drawVr();alert(e.message)}}):null)));
 async function lv(){vrData=await api('vr');drawVr()}
 const jd=h('input',{type:'date',max:td0()}),jfile=h('input',{type:'file',accept:'image/*'}),jmsg=h('small'),jf=h('p',{},jd,jfile,btn('Enviar justificação',async()=>{if(!jd.value||!jfile.files[0])throw Error('Escolha o dia e a foto');jmsg.textContent='A enviar justificação…';try{const fd=new FormData();fd.append('day',jd.value);fd.append('file',await shrink(jfile.files[0]),'j.jpg');await api('justify',fd);jfile.value='';jmsg.textContent='Justificação enviada';await c.load()}catch(e){jmsg.textContent='Erro: '+e.message;throw e}}),jmsg);
 m.append(h('section',{class:'active'},st,c,h('div',{class:'cal-actions'},h('button',{type:'button',class:'mm-open',onclick:()=>deptMonth(me.dept,me.dn||'Departamento')},'Ver mês completo do departamento')),notifCard(),h('h3',{},'Justificar falta ou atraso'),jf,h('h3',{},'Pedir férias'),h('p',{},a,z,btn('Pedir',async()=>{const from=a.value,to=z.value||a.value;if(!from)throw Error('Escolha a data de início');if(to<from)throw Error('Datas inválidas');const temp={id:'tmp-'+opid(),d1:from,d2:to,st:'pend',pending:true};vrData={...vrData,r:[temp,...vrData.r]};drawVr();a.value=z.value='';try{await qop('vr',{from,to});await lv()}catch(x){vrData={...vrData,r:vrData.r.filter(r=>r!==temp)};drawVr();alert(x.message)}})),vr),h('div',{class:'fixo-bottom'},b));t().catch(()=>{});lv().catch(()=>{})}
function user(){const changed=PAGE!=='u:'+UP;PAGE='u:'+UP;document.body.className='';let m=U_MAIN;if(!live(U_NAV)||!live(m)){U_NAV=utabs();U_MAIN=h('main',{class:'app-main'});show(head(),U_NAV,U_MAIN);m=U_MAIN}else{m=h('main',{class:'app-main'});swapMain(U_MAIN,m);U_MAIN=m}tabTo(U_NAV,UP);if(changed){revealTab(U_NAV);scrollTo(0,0)}U_BADGE&&(U_BADGE.hidden=!U_BADGE.textContent);if(UP==='ponto')pPonto(m);else(UP==='form'?pForm(m,false):UP==='av'?pAv(m):pRec(m)).catch(x=>alert(x.message))}
const link=t=>prompt('Envie este link ao utilizador (válido 48h):',location.origin+location.pathname+'#invite='+t);
let AP='inicio',TM=0;
/* Design System secção 4.1/4.2: admin com tabs horizontais, sem sidebar,
   sem botão fixo. Conteúdo em .admin-main. */
function admin(){clearInterval(TM);const A=me.role==='admin';if(!A&&!me.chief)return user();document.body.className='wide';
 const items=A?[['inicio','Início'],['users','Utilizadores'],['depts','Departamentos'],['ferias','Pedidos de férias'],['just','Justificações'],['form','Formações'],['av','Pedidos de folga/turno'],['res','Resumo mensal'],['mapa','Mapa de trabalho'],['fer','Feriados'],['rec','Recados'],['seg','Segurança']]:[['inicio','Início'],['dept','Horário do departamento'],['just','Justificações'],['av','Pedidos de folga/turno'],['res','Resumo mensal'],['_me','Área pessoal']];
 if(!items.some(i=>i[0]===AP))AP='inicio';const changed=PAGE!=='a:'+AP;PAGE='a:'+AP;
 let main=A_MAIN;
 if(!live(A_NAV)||!live(main)){
  A_BADGE=h('b',{hidden:''});
  A_NAV=h('nav',{class:'side-nav',id:'adminTabs'},...items.map(([k,t])=>h('button',{class:k===AP?'active':'','data-page':k,onclick:()=>{if(k==='_me'){UP='ponto';user()}else{AP=k;admin()}}},ico(k==='_me'?'clock':'list'),t,k==='ferias'?A_BADGE:null)));
  A_MAIN=h('div',{class:'admin-main',id:'adminMain'});main=A_MAIN;
  show(h('div',{class:'shell'},h('aside',{class:'side'},h('div',{class:'side-brand'},brand()),A_NAV,h('div',{class:'side-foot'},h('div',{class:'user-name'},me.name),h('div',{class:'user-sub'},me.role==='admin'?'Administrador':(me.chief?'Chefe • ':'Colaborador • ')+(me.dn||'Sem departamento')),h('div',{class:'side-actions'},btn('Mudar password',()=>pw(start)),btn('Legal',()=>window.PontoLegal&&window.PontoLegal.abrir()),btn('Sair',async()=>{await api('logout',{}).catch(()=>{});out()})))),h('div',{class:'main-col'},main)));
 }else{
  main=h('div',{class:'admin-main',id:'adminMain'});
  swapMain(A_MAIN,main);A_MAIN=main;
 }
 tabTo(A_NAV,AP);if(changed){revealTab(A_NAV);scrollTo(0,0)}
 ({inicio:pInicio,users:pUsers,depts:pDepts,ferias:pFerias,just:pJust,form:m=>pForm(m,true),av:pAvail,res:pResumo,mapa:pMapa,fer:pFer,rec:pRecados,seg:pSeg,dept:async m=>{m.append(dcal(me.dept,me.dn||'Departamento'))}})[AP](main).catch(x=>alert(x.message));
 if(A)api('vr/all').then(d=>{A_BADGE.textContent=d.r.length?d.r.length:'';A_BADGE.hidden=!d.r.length}).catch(()=>{});
 if(AP==='inicio')TM=setInterval(()=>{if(!document.hidden)admin()},60000)}
async function pInicio(m){const d=await api('onduty');
 m.append(h('div',{class:'section-head'},h('h2',{},'Em serviço agora'),h('span',{},`Atualizado às ${hm(Date.now())} `,btn('Atualizar',()=>admin()))),
  ...d.d.map(x=>{const n=x.u.filter(u=>u.st==='in').length;return h('div',{class:'card'+(n?'':' X')},h('h3',{},`${x.name}: ${n} em serviço`),x.u.length?h('table',{},...x.u.map(u=>h('tr',{},h('td',{},u.st==='in'?h('span',{class:'live','aria-hidden':'true'}):null,u.name),h('td',{},u.st==='in'?`Em serviço desde ${hm(u.ts)}`:`⚠ Escalado ${u.start}-${u.end}, ainda sem entrada`)))):h('p',{},'Ninguém em serviço'))}))}
async function pUsers(m){const[d,e]=await Promise.all([api('users'),api('depts')]),ds=e.r,list=h('div'),det=h('div'),nm=h('input',{placeholder:'Nome',maxlength:60}),un=h('input',{placeholder:'utilizador',maxlength:30});
 const opts=u=>{const s=h('select',{onchange:async()=>{try{await api(`users/${u.id}/dept`,{dept:s.value?Number(s.value):null});ref()}catch(x){alert(x.message)}}},h('option',{value:''},'Sem departamento'),...ds.map(x=>h('option',{value:x.id},x.name)));s.value=u.dept||'';return s};
 const row=u=>h('tr',{},h('td',{},`${u.name} (${u.username})`+(u.role==='admin'?' ★':'')+(u.chief?' [chefe]':'')+(u.pending?' [pendente]':'')+(u.active?'':' [inativo]')),
  h('td',{},btn('Ver',()=>sel(u)),u.role==='user'&&btn('Convite/Repor',async()=>link((await api(`users/${u.id}/invite`,{})).token)),u.role==='user'&&btn(u.active?'Desativar':'Ativar',async()=>{await api(`users/${u.id}/active`,{active:u.active?0:1});ref()}),u.role==='user'&&btn('Apagar',async()=>{const c=prompt(`Apagar PERMANENTEMENTE ${u.name}?\nIsto apaga marcações, horários, férias, justificações e certificados, e não se pode desfazer.\nPode haver obrigação legal de conservar os registos de tempo de trabalho: se tiver dúvidas, use Desativar.\n\nPara confirmar, escreva o nome de utilizador: ${u.username}`);if(c===null)return;await api(`users/${u.id}/delete`,{confirm:c});det.replaceChildren();ref()}),opts(u)));
 const draw=us=>list.replaceChildren(...[...ds.map(x=>[x.name,us.filter(u=>u.dept===x.id)]),['Sem departamento',us.filter(u=>!u.dept)]].filter(g=>g[1].length).map(([t,l])=>h('div',{class:'sc'},h('h4',{},`${t} (${l.length})`),h('table',{},...l.map(row)))));
 const ref=async()=>draw((await api('users')).users);
 function sel(u){const f=h('input',{type:'file',accept:'.csv,.txt'}),a=h('input',{type:'date'}),z=h('input',{type:'date'}),a2=h('input',{type:'date'}),z2=h('input',{type:'date'}),vd=h('input',{type:'number',min:0,max:60,value:u.vac_days??22}),wdd=h('input',{type:'number',min:0,max:31,value:u.work_days??22}),cs=h('input',{type:'date',value:u.cycle_start||''}),inum=h('input',{placeholder:'Nº empregado',maxlength:20,value:u.num||''}),icat=h('input',{placeholder:'Categoria',maxlength:60,value:u.cat||''}),icp=h('input',{placeholder:'Nº carteira prof. (opcional)',maxlength:20,value:u.cp||''}),np=h('input',{type:'password',placeholder:'Nova password (mín. 8)',maxlength:200,autocomplete:'off'}),ve=h('p',{class:'sum'}),trh=h('p',{class:'sum'});
  api('vacsum/'+u.id).then(r=>{ve.textContent=vs(r)}).catch(()=>{});
  api('trainhours/'+u.id).then(d=>{const t=d.r&&d.r[0];trh.textContent='Horas de formação (com certificado): '+(t?fmt(t.min):'0h00')+' · '+(t?t.n:0)+' formação(ões)'}).catch(()=>{trh.textContent='Horas de formação (com certificado): —'});
  det.replaceChildren(h('h3',{},u.name),cal(u.id,true),certs(u.id,true),
   h('p',{},h('b',{},'Horário (CSV: data,tipo,inicio,fim — tipo T/F/V): '),f,btn('Enviar',async()=>{if(!f.files[0]||f.files[0].size>2e5)throw Error('Ficheiro inválido');
    const L=(await f.files[0].text()).replace(/^\uFEFF/,'').split(/\r?\n/).filter(l=>l.trim()),rows=L.map(l=>l.split(/[;,\t]/).map(x=>x.trim())).map(r=>{const m=r[0].match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/);if(m)r[0]=`${m[3]}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`;return r}).filter(r=>/^\d{4}-\d{2}-\d{2}$/.test(r[0])).map(([day,type,start,end])=>({day,type:(type||'').toUpperCase(),start:start||null,end:end||null}));
    if(!rows.length)throw Error('Nenhuma linha válida no ficheiro');for(let i=0;i<rows.length;i+=400)await api('schedule/'+u.id,{rows:rows.slice(i,i+400)});alert(rows.length+' de '+L.length+' linhas gravadas');sel(u)})),
   h('p',{},h('b',{},'Férias: '),a,z,btn('Marcar',async()=>{const d=await api('vacation/'+u.id,{from:a.value,to:z.value});alert(d.n+' dias de férias');sel(u)})),
   ve,trh,u.role==='user'?h('p',{},h('b',{},'Definir password: '),pwf(np),btn('Gerar',()=>{np.value=gen();np.type='text'}),btn('Guardar',async()=>{if(!np.value)throw Error('Escreva a password');const p=np.value;await api(`users/${u.id}/password`,{password:p});np.value='';np.type='password';alert(`Password definida para ${u.name}:\n${p}\nO colaborador pode mudá-la em "Mudar password".`)})):null,u.role==='user'?h('p',{},h('b',{},'Mapa de trabalho: '),inum,icat,icp,btn('Guardar',async()=>{await api(`users/${u.id}/profile`,{num:inum.value,cat:icat.value,cp:icp.value});u.num=inum.value||null;u.cat=icat.value||null;u.cp=icp.value||null;alert('Guardado')})):null,u.role==='user'?h('p',{},h('b',{},'Chefe do departamento: '),btn(u.chief?'Sim (remover)':'Não (tornar chefe)',async()=>{await api(`users/${u.id}/chief`,{chief:u.chief?0:1});u.chief=u.chief?0:1;sel(u)})):null,h('p',{},h('b',{},'Dias de férias por ano: '),vd,btn('Guardar',async()=>{await api(`users/${u.id}/vacdays`,{days:Number(vd.value)});u.vac_days=Number(vd.value);sel(u)})),...(u.role==='user'&&!u.chief?[h('p',{},h('b',{},'Dias de trabalho por mês: '),wdd,btn('Guardar',async()=>{await api(`users/${u.id}/workdays`,{days:Number(wdd.value)});u.work_days=Number(wdd.value);sel(u)})),h('p',{},h('b',{},'Início da escala 4-2-4-1 (1.º dia de trabalho): '),cs,btn('Guardar',async()=>{await api(`users/${u.id}/cyclestart`,{day:cs.value||null});u.cycle_start=cs.value||null;sel(u)}),btn('Limpar',async()=>{await api(`users/${u.id}/cyclestart`,{day:null});u.cycle_start=null;cs.value='';sel(u)}))]:[]),
   h('p',{},h('b',{},'Remover férias (para alterar, remove e marca de novo): '),a2,z2,btn('Remover',async()=>{if(!confirm('Remover as férias neste intervalo?'))return;const d=await api(`vacation/${u.id}/clear`,{from:a2.value,to:z2.value});alert(d.n+' dia(s) de férias removidos');sel(u)})))}
 const dsel=h('select',{},h('option',{value:''},'Sem departamento'),...ds.map(x=>h('option',{value:x.id},x.name))),ck=h('input',{type:'checkbox'}),ip=h('input',{type:'password',placeholder:'Password inicial (mín. 8)',maxlength:200,autocomplete:'off'});
 draw(d.users);m.append(h('h2',{},'Utilizadores'),h('div',{},nm,un,dsel,h('label',{},ck,' Chefe do departamento'),pwf(ip),btn('Gerar',()=>{ip.value=gen();ip.type='text'}),btn('Criar',async()=>{const uname=un.value,pwd=ip.value,d=await api('users',{name:nm.value,username:uname,dept:dsel.value||null,chief:ck.checked,password:pwd||undefined});nm.value=un.value=ip.value='';ip.type='password';ck.checked=false;if(d.set)alert(`Utilizador criado.\nUtilizador: ${uname.toLowerCase()}\nPassword inicial: ${pwd}\nO colaborador pode mudá-la em "Mudar password".`);else link(d.token);ref()})),list,det)}
function openDept(id,name){
 const back=h('div',{class:'modal-backdrop',role:'presentation'}),modal=h('div',{class:'modal',role:'dialog','aria-modal':'true','aria-label':'Horário do departamento '+name});
 const close=()=>{back.remove();document.body.classList.remove('modal-open');removeEventListener('keydown',esc)};
 const esc=e=>{if(e.key==='Escape')close()};
 modal.append(h('div',{class:'modal-head'},h('h3',{},name),h('button',{type:'button',class:'modal-close',onclick:close,'aria-label':'Fechar'},'✕')),dcal(id,name,true));
 back.append(modal);back.addEventListener('click',e=>{if(e.target===back)close()});addEventListener('keydown',esc);document.body.classList.add('modal-open');document.body.append(back);
}
function deptMonth(id,name){
 const back=h('div',{class:'modal-backdrop',role:'presentation'}),modal=h('div',{class:'modal',role:'dialog','aria-modal':'true','aria-label':'Horário do mês de '+name}),body=h('div');
 let m=new Date().toLocaleDateString('sv-SE').slice(0,7);
 const close=()=>{back.remove();document.body.classList.remove('modal-open');removeEventListener('keydown',esc)};
 const esc=e=>{if(e.key==='Escape')close()};
 const label=()=>{const[y,mo]=m.split('-').map(Number),s=new Date(y,mo-1,1).toLocaleDateString('pt-PT',{month:'long',year:'numeric'});return s.charAt(0).toUpperCase()+s.slice(1)};
 const go=n=>{const[y,mo]=m.split('-').map(Number),d=new Date(y,mo-1+n,1);m=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');load()};
 const isChiefShift=s=>/chefe/i.test(s.name.normalize('NFD').replace(/[\u0300-\u036f]/g,''));
 const load=async()=>{
  const D=await api(`deptview/${id}?m=${m}`),by={};D.r.forEach(x=>(by[x.day]=by[x.day]||[]).push(x));
  const td=new Date().toLocaleDateString('sv-SE'),[y,mo]=m.split('-').map(Number),n=new Date(y,mo,0).getDate(),f=(new Date(y,mo-1,1).getDay()+6)%7;
  const shifts=[...D.sh].sort((a,b)=>String(a.start).localeCompare(String(b.start))),usById={};D.us.forEach(u=>usById[u.id]=u);
  const rowsFor=L=>{
   const vac=L.filter(x=>x.type==='V').map(x=>x.name),group=shifts.map(()=>[]),extra=[];
   for(const x of L){if(x.type!=='T')continue;const u=usById[x.uid],chief=!!(u&&u.chief);
    let idx=shifts.findIndex(s=>s.start===x.start&&s.end===x.end&&(chief?isChiefShift(s):!isChiefShift(s)));
    if(idx<0)idx=shifts.findIndex(s=>s.start===x.start&&s.end===x.end);
    if(idx>=0)group[idx].push(x.name);else extra.push(`${x.name} ${x.start||''}-${x.end||''}`)}
   const rows=[];shifts.forEach((s,i)=>{if(group[i].length)rows.push(h('small',{class:'mm-shift'},h('span',{},s.name),group[i].join(', ')))});
   if(extra.length)rows.push(h('small',{class:'mm-shift'},'Turno ',extra.join(', ')));
   return {rows,vac};
  };
  const nav=h('div',{class:'semana-header'},h('button',{class:'btn-seta',type:'button',onclick:()=>go(-1),'aria-label':'Mês anterior'},'‹'),h('div',{class:'semana-label'},label()),h('button',{class:'btn-seta',type:'button',onclick:()=>go(1),'aria-label':'Mês seguinte'},'›'));
  const legend=h('div',{class:'mm-legend'},...shifts.map(s=>h('span',{},h('b',{},s.name),' ',s.start,'–',s.end)));
  let view;
  if(matchMedia('(max-width: 480px)').matches){
   const list=h('div',{class:'mm-list'});
   for(let i=1;i<=n;i++){
    const ds=`${m}-${String(i).padStart(2,'0')}`,{rows,vac}=rowsFor(by[ds]||[]),dt=new Date(ds+'T00:00:00');
    list.append(h('div',{class:'mm-day'+(ds===td?' now':'')},h('div',{class:'mm-daynum'},h('b',{},i),h('small',{},['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'][dt.getDay()])),h('div',{class:'mm-daybody'},...(rows.length?rows:[h('small',{class:'mm-empty'},'Sem horário')]),...(vac.length?[h('small',{class:'mm-vac'},'Férias: '+vac.join(', '))]:[]))));
   }
   view=list;
  }else{
   const g=h('div',{class:'g w'},...'Seg Ter Qua Qui Sex Sáb Dom'.split(' ').map(x=>h('b',{},x)),...Array(f).fill(0).map(()=>h('i')));
   for(let i=1;i<=n;i++){
    const ds=`${m}-${String(i).padStart(2,'0')}`,{rows,vac}=rowsFor(by[ds]||[]);
    g.append(h('div',{class:'d'+(ds===td?' now':'')},h('b',{},i),...rows,...(vac.length?[h('small',{class:'mm-vac'},'Férias: '+vac.join(', '))]:[])));
   }
   view=h('div',{class:'sc'},g);
  }
  body.replaceChildren(nav,legend,view);
 };
 modal.append(h('div',{class:'modal-head'},h('h3',{},name),h('button',{type:'button',class:'modal-close',onclick:close,'aria-label':'Fechar'},'✕')),body);
 back.append(modal);back.addEventListener('click',e=>{if(e.target===back)close()});addEventListener('keydown',esc);document.body.classList.add('modal-open');document.body.append(back);
 load().catch(x=>alert(x.message));
}
async function pDepts(m){const[d,e]=await Promise.all([api('users'),api('depts')]),dn=h('input',{placeholder:'Novo departamento',maxlength:40}),list=h('div');
 const draw=(ds,us)=>list.replaceChildren(...ds.map(x=>h('div',{class:'card'},h('b',{},`${x.name} (${us.filter(u=>u.dept===x.id).length} utilizadores) `),btn('Ver horário',()=>openDept(x.id,x.name)),btn('Apagar dept.',async()=>{if(confirm('Apagar departamento? Os utilizadores ficam sem departamento.')){await api(`depts/${x.id}/del`,{});ref()}}))));
 const ref=async()=>{const[a,b]=await Promise.all([api('users'),api('depts')]);draw(b.r,a.users)};
 draw(e.r,d.users);m.append(h('h2',{},'Departamentos'),h('div',{},dn,btn('Criar departamento',async()=>{await api('depts',{name:dn.value});dn.value='';ref()})),list)}
async function pFerias(m){const box=h('div'),lp=async()=>{const d=await api('vr/all');box.replaceChildren(h('h2',{},`Pedidos de férias (${d.r.length})`),...d.r.map(x=>h('div',{class:'card'},`${x.name}: ${x.d1} → ${x.d2} · ${wd(x.d1,x.d2,d.ho||{})} dia(s) útil(eis)${x.rem!=null?` · restantes ${x.rem}${wd(x.d1,x.d2,d.ho||{})>x.rem?' ⚠ excede o saldo':''}`:''} `,btn('Aprovar',async()=>{await api(`vr/${x.id}/decide`,{ok:1});lp()}),btn('Recusar',async()=>{await api(`vr/${x.id}/decide`,{ok:0});lp()}))))};await lp();m.append(box)}
async function pJust(m){const mi=h('input',{type:'month',value:new Date().toLocaleDateString('sv-SE').slice(0,7)}),box=h('div');let L=[];
 const nm=x=>`${x.day}_${x.id}_${safe(x.name)}_${x.tp==='A'?'atraso':'falta'}.jpg`,fx=x=>api('justif/'+x.id,null,true);
 const load=async()=>{L=(await api('justlist?m='+mi.value)).r;box.replaceChildren(h('p',{},`${L.length} justificação(ões)`),...L.map(x=>h('div',{class:'card'},`${x.day} · ${x.name} · ${x.tp==='A'?'Atraso':'Falta'} `,btn('Ver',()=>viewBlob(fx(x))),btn('Descarregar',async()=>saveAs(await fx(x),nm(x))))))};
 m.append(h('h2',{},'Justificações de faltas e atrasos'),h('p',{},mi,btn('Mostrar',load),btn('Descarregar todas (ZIP)',async()=>{if(!L.length)throw Error('Nada para descarregar');const f=[];for(const x of L.slice(0,100))f.push({name:nm(x),blob:await fx(x)});saveAs(await zip(f),`justificacoes_${mi.value}.zip`)})),box);await load()}
const openCert=async c=>{const b=await api('cert/'+c.id,null,true);c.mime==='application/pdf'?saveAs(b,`certificado_${c.id}.pdf`):viewBlob(Promise.resolve(b))};
async function showCerts(det,id,title){const L=(await api('trcerts/'+id)).r,nm=c=>`${safe(title)}_${c.id}_${safe(c.name)}.${c.mime==='application/pdf'?'pdf':'jpg'}`,fx=c=>api('cert/'+c.id,null,true);
 det.replaceChildren(...(L.length?[h('p',{},btn('Descarregar todos (ZIP)',async()=>{const f=[];for(const c of L.slice(0,100))f.push({name:nm(c),blob:await fx(c)});saveAs(await zip(f),`${safe(title)}.zip`)}))]:[h('p',{},'Sem certificados.')]),...L.map(c=>h('div',{},`${c.name} · ${new Date(c.ts).toLocaleDateString('pt-PT')} `,btn('Ver',()=>openCert(c)),btn('Descarregar',async()=>saveAs(await fx(c),nm(c))))))}
async function pForm(m,adm){const td=new Date().toLocaleDateString('sv-SE');let mo=td.slice(0,7),D=[],MY=[];const box=h('div'),ed=h('div'),thWrap=h('div'),ds=adm?(await api('depts')).r:[],dn=Object.fromEntries(ds.map(x=>[x.id,x.name])),orph=h('div'),
 go=n=>{const[y,k]=mo.split('-').map(Number),d=new Date(y,k-1+n,1);mo=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');load()},
 when=x=>x.start?x.start+(x.end?'-'+x.end:'')+' ':'',
 thCard=d=>{if(!d)return null;if(adm){const rows=d.r.map(x=>h('tr',{},h('td',{},x.name),h('td',{},x.dn||'—'),h('td',{},fmt(x.min)),h('td',{},x.n+(x.nod?` (+${x.nod} sem duração)`:'')) ,h('td',{},x.last?new Date(x.last+'T00:00:00').toLocaleDateString('pt-PT'):'—')));
   return h('div',{class:'card'},h('b',{},'Horas de formação acumuladas (com certificado)'),h('p',{},h('small',{},'Só contam formações com certificado enviado. O total é de sempre e não reinicia no início do mês.')),h('div',{class:'sc'},h('table',{class:'tb'},h('tr',{},...['Colaborador','Departamento','Total','Formações','Última'].map(x=>h('th',{},x))),...rows,h('tr',{class:'tot'},h('td',{},'Total'),h('td',{},''),h('td',{},fmt(d.tot.min)),h('td',{},d.tot.n),h('td',{},'')))),btn('Descarregar CSV',()=>{const L=[['Colaborador','Departamento','Minutos','Horas','Formações','Última'],...d.r.map(x=>[x.name,x.dn||'',x.min,fmt(x.min),x.n,x.last||''])];saveAs(new Blob(['\uFEFF'+L.map(r=>r.map(csvc).join(';')).join('\r\n')],{type:'text/csv'}),'horas_formacao.csv')}))}
  return h('div',{class:'card'},h('b',{},'Horas de formação acumuladas: '+fmt(d.tot.min)),h('p',{},`${d.tot.n} formação(ões) com certificado${d.tot.nod?` · ${d.tot.nod} sem duração definida`:''}. O total é de sempre e não reinicia no início do mês.`),...(d.list&&d.list.length?[h('div',{class:'sc'},h('table',{class:'tb'},h('tr',{},...['Data','Formação','Duração'].map(x=>h('th',{},x))),...d.list.map(x=>h('tr',{},h('td',{},new Date(x.day+'T00:00:00').toLocaleDateString('pt-PT')),h('td',{},x.title+(x.place?` @ ${x.place}`:'')),h('td',{},x.min?fmt(x.min):'—')))))]:[]))},
 refreshTH=async()=>{try{const d=await api('trainhours');thWrap.replaceChildren(...(thCard(d)?[thCard(d)]:[]))}catch{thWrap.replaceChildren()}},
 reload=async()=>{if(!adm)MY=(await api('certs/'+me.id)).r;await load();await refreshTH()},
 add=day=>{const t=h('input',{placeholder:'Título',maxlength:80}),pl=h('input',{placeholder:'Local',maxlength:60}),dd=h('input',{type:'date',value:day}),a=h('input',{type:'time'}),z=h('input',{type:'time'}),s=h('select',{},h('option',{value:''},'Toda a staff'),...ds.map(x=>h('option',{value:x.id},x.name)));
  ed.replaceChildren(h('h4',{},'Nova formação'),h('p',{},t,dd,a,z,pl,s,btn('Criar formação',async()=>{await api('trainings',{day:dd.value,title:t.value,place:pl.value,start:a.value||null,end:z.value||null,dept:s.value||null});load()})),btn('Fechar',()=>ed.replaceChildren()))},
 at=x=>{const det=h('div');return h('div',{class:'card'},h('b',{},`${x.day} ${when(x)}${x.title}`),` · ${x.dept?dn[x.dept]||'Departamento':'Toda a staff'}${x.place?' @ '+x.place:''} `,btn(`Certificados (${x.nc})`,async()=>{if(det.firstChild)det.replaceChildren();else await showCerts(det,x.id,x.title)}),btn('Apagar',async()=>{if(confirm('Apagar formação? Os certificados ficam em "sem formação".')){await api(`trainings/${x.id}/del`,{});reload()}}),det)},
 ut=x=>{const f=h('input',{type:'file',accept:'image/*,application/pdf'}),mine=MY.filter(c=>c.tr===x.id),pending=h('div');return h('div',{class:'card'},h('b',{},`${x.day} ${when(x)}${x.title}`),x.place?` @ ${x.place}`:'',
  ...mine.map(c=>{const row=h('div',{},`Certificado enviado em ${new Date(c.ts).toLocaleDateString('pt-PT')} `,btn('Abrir',()=>openCert(c)),btn('Apagar',async()=>{if(!confirm('Apagar certificado?'))return;row.remove();try{await qop(`cert/${c.id}/del`,{});await reload()}catch(e){alert(e.message);reload()}}));return row}),
  x.day<=td?h('p',{},f,btn('Enviar certificado',async()=>{const file=f.files[0];if(!file)throw Error('Escolha o ficheiro');let bl=file;if(file.type==='application/pdf'){if(file.size>5e5)throw Error('PDF até 500KB')}else bl=await shrink(file);const fd=new FormData();fd.append('tr',x.id);fd.append('file',bl,file.type==='application/pdf'?'c.pdf':'c.jpg');const msg=h('p',{},'A enviar certificado…');pending.append(msg);try{await api('certs',fd);f.value='';await reload()}catch(e){msg.remove();alert(e.message)}})):h('small',{},'O envio do certificado abre no dia da formação.'),pending)},
 load=async()=>{D=(await api(`trainings?m=${mo}`)).r;const[y,k]=mo.split('-').map(Number),n=new Date(y,k,0).getDate(),f=(new Date(y,k-1,1).getDay()+6)%7,g=h('div',{class:'g'},...WD.map(x=>h('b',{},x)),...Array(f).fill(0).map(()=>h('i')));
  for(let i=1;i<=n;i++){const day=`${mo}-${String(i).padStart(2,'0')}`;g.append(h('div',{class:'d'+(adm?' dd':'')+(day===td?' now':''),onclick:()=>{if(adm)add(day)}},h('b',{},i),...D.filter(x=>x.day===day).map(x=>h('small',{class:'V'},when(x)+x.title))))}
  ed.replaceChildren();box.replaceChildren(...[h('div',{class:'semana-header'},h('button',{class:'btn-seta',type:'button',onclick:()=>go(-1)},'‹'),h('div',{class:'semana-label'},mo),h('button',{class:'btn-seta',type:'button',onclick:()=>go(1)},'›')),g,btn('Descarregar calendário (.ics)',()=>saveAs(new Blob([ics(D)],{type:'text/calendar'}),`formacoes_${mo}.ics`)),adm?btn('Nova formação',()=>add(td)):null,ed,h('h3',{},'Formações do mês'),...(D.length?D.map(adm?at:ut):[h('p',{},'Sem formações neste mês.')]),adm?h('p',{},h('small',{},'Clique num dia do calendário para criar uma formação.')):null,adm?h('p',{},btn('Certificados sem formação associada',async()=>{if(orph.firstChild)orph.replaceChildren();else await showCerts(orph,'none','sem_formacao')}),orph):null].filter(x=>x!=null&&x!==false))};
 m.append(h('h2',{},'Formações e certificados'),thWrap,box);await reload()}
const csvc=v=>{let s=String(v);if(/^[=+\-@\t\r]/.test(s))s="'"+s;return /[;"\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};
async function pResumo(m){const mi=h('input',{type:'month',value:td0().slice(0,7)}),fd=h('select',{onchange:()=>draw()}),box=h('div');let D={rows:[],depts:[]};
 const cols=[['Horas',o=>fmt(o.hw)],['Extra',o=>fmt(o.he)],['Dias trab.',o=>o.dt],['Folgas',o=>o.fo],['Férias',o=>o.fe],['Feriados trab./esc.',o=>`${o.fhe}/${o.fh}`],['Faltas (just.)',o=>`${o.fa} (${o.faj})`],['Atrasos (just.)',o=>`${o.at} (${o.atj})`],['Banco total',o=>fmt(o.b)]],
 sum=L=>L.reduce((a,o)=>{for(const k in o)if(typeof o[k]==='number'&&k!=='id'&&k!=='dept')a[k]=(a[k]||0)+o[k];return a},{}),
 groups=()=>{const f=fd.value;return [...D.depts.map(x=>[x.name,x.id,D.rows.filter(o=>o.dept===x.id)]),['Sem departamento',0,D.rows.filter(o=>!o.dept)]].filter(g=>g[2].length&&(f===''||String(g[1])===f))},
 draw=()=>box.replaceChildren(...groups().map(([t,,L])=>h('div',{class:'sc'},h('h3',{},t),h('table',{class:'tb'},h('tr',{},h('th',{},'Colaborador'),...cols.map(c=>h('th',{},c[0]))),...L.map(o=>h('tr',{},h('td',{},o.name),...cols.map(c=>h('td',{},String(c[1](o)))))),h('tr',{class:'tot'},h('td',{},'Total'),...cols.map(c=>h('td',{},String(c[1](sum(L))))))))));
 const load=async()=>{D=await api('summary?m='+mi.value);fd.replaceChildren(h('option',{value:''},'Todos os departamentos'),...D.depts.map(x=>h('option',{value:x.id},x.name)),h('option',{value:'0'},'Sem departamento'));draw()};
 m.append(h('h2',{},'Resumo mensal'),h('p',{},mi,fd,btn('Mostrar',load),btn('Descarregar CSV',()=>{const L=groups().flatMap(([t,,l])=>l.map(o=>[t,o.name,...cols.map(c=>c[1](o))]));saveAs(new Blob(['\uFEFF'+[['Departamento','Colaborador',...cols.map(c=>c[0])],...L].map(r=>r.map(csvc).join(';')).join('\r\n')],{type:'text/csv'}),`resumo_${mi.value}.csv`)})),h('small',{},'Faltas: dias com turno já passados sem marcação (entre parêntesis, as justificadas). Atrasos: entrada mais de 5 min depois do início do turno.'),box);await load()}
async function pAv(m){const d=await api('av'),a=h('input',{type:'date',min:td0()}),z=h('input',{type:'date',min:td0()}),s=h('select',{},h('option',{value:''},'Dia todo (não posso trabalhar)'),...d.sh.map(x=>h('option',{value:x.id},`Não posso fazer o turno ${x.name} (${x.start}-${x.end})`))),n=h('input',{placeholder:'Motivo (opcional)',maxlength:200}),list=h('div'),L={pend:'pendente',ok:'aprovado',no:'recusado',can:'cancelado'},shById=Object.fromEntries(d.sh.map(x=>[x.id,x]));
 let avData={r:d.r||[]};
 const draw=()=>list.replaceChildren(...avData.r.map(x=>h('div',{class:'card'},`${x.d1} → ${x.d2} · ${x.sh?'Turno '+x.sn:'Dia todo'} · ${L[x.st]}${x.pending?' (a guardar)':''}${x.note?' · '+x.note:''} `,x.st==='pend'&&!x.pending?btn('Cancelar',async()=>{const old=x.st;x.st='can';draw();try{await qop(`av/${x.id}/cancel`,{});await load()}catch(e){x.st=old;draw();alert(e.message)}}):null)));
 async function load(){avData=await api('av');draw()}
 draw();m.append(h('h2',{},'Pedidos de folga ou de turno'),h('p',{},'Indica os dias em que não podes trabalhar, ou turnos que não podes fazer (por exemplo, para o mês seguinte). A direção aprova ou recusa.'),h('p',{},a,z,s,n,btn('Enviar pedido',async()=>{const from=a.value,to=z.value||a.value,sh=s.value||null,note=n.value;if(!from)throw Error('Escolha a data');if(to<from)throw Error('Datas inválidas');const temp={id:'tmp-'+opid(),d1:from,d2:to,sh:sh?Number(sh):null,sn:sh?((shById[sh]||{}).name||''):'',note,st:'pend',pending:true};avData={...avData,r:[temp,...avData.r]};draw();a.value=z.value=n.value='';s.value='';try{await qop('av',{from,to,sh,note});await load()}catch(e){avData={...avData,r:avData.r.filter(r=>r!==temp)};draw();alert(e.message)}})),list)}
async function pAvail(m){const box=h('div');
 const load=async()=>{const d=await api('avall'),row=x=>`${x.name}${x.dn?' ('+x.dn+')':''}: ${x.d1} → ${x.d2} · ${x.sh?'Turno '+x.sn:'Dia todo'}${x.note?' · '+x.note:''} `,P=d.r.filter(x=>x.st==='pend'),A=d.r.filter(x=>x.st==='ok');
  box.replaceChildren(h('h3',{},`Pendentes (${P.length})`),...P.map(x=>h('div',{class:'card'},row(x),btn('Aprovar',async()=>{await api(`av/${x.id}/decide`,{ok:1});load()}),btn('Recusar',async()=>{await api(`av/${x.id}/decide`,{ok:0});load()}))),h('h3',{},'Aprovados (próximos)'),...(A.length?A.map(x=>h('div',{class:'card'},row(x))):[h('p',{},'Nenhum.')]))};
 m.append(h('h2',{},'Pedidos de folga e de turno'),h('small',{},'Os pedidos aprovados aparecem como aviso ⚠ no calendário do departamento, quando atribuís turnos.'),box);await load()}
const ACT={'login.fail':'Falha de login','login.admin':'Login do admin','user.create':'Utilizador criado','user.invite':'Convite / reposição','user.activate':'Utilizador ativado','user.deactivate':'Utilizador desativado','user.delete':'Utilizador APAGADO','user.profile':'Ficha do utilizador alterada','user.password':'Password definida pelo admin','mapa.cfg':'Dados do mapa alterados','user.chief':'Chefe alterado','user.vacdays':'Dias de férias definidos','password.change':'Password alterada','totp.on':'2FA ativado','totp.off':'2FA desativado','vr.decide':'Férias decididas','av.decide':'Pedido de folga/turno decidido','schedule.upload':'Horário carregado','vacation.set':'Férias marcadas','vacation.clear':'Férias removidas','punches.edit':'Marcações editadas','dept.day':'Turnos atribuídos','msg.send':'Recado enviado','training.add':'Formação criada','holiday.add':'Feriado criado','holiday.del':'Feriado apagado'};
async function pSeg(m){const[d,t]=await Promise.all([api('logs'),api('totp')]),pw=h('input',{type:'password',placeholder:'Password atual',autocomplete:'current-password'}),cd=h('input',{placeholder:'Código de 6 dígitos',inputmode:'numeric',maxlength:6}),tz=h('div');
 const draw=on=>tz.replaceChildren(h('p',{},'Autenticação em dois passos: ',h('b',{},on?'ATIVA':'desativada')),on?h('p',{},pw,cd,btn('Desativar',async()=>{await api('totp/off',{password:pw.value,code:cd.value});pw.value=cd.value='';draw(false)})):h('p',{},pw,btn('Ativar',async()=>{const s=await api('totp/start',{password:pw.value});pw.value='';tz.replaceChildren(h('p',{},'Na app de autenticação (Google Authenticator, Microsoft Authenticator, Authy…) escolhe "Introduzir chave de configuração" e escreve esta chave (tipo: baseado no tempo):'),h('p',{class:'sum'},s.secret.match(/.{1,4}/g).join(' ')),h('p',{},cd,btn('Confirmar',async()=>{await api('totp/confirm',{code:cd.value});cd.value='';draw(true)})))})));
 draw(t.on);m.append(h('h2',{},'Segurança'),h('p',{class:d.f?'card X':'card'},`Falhas de login nas últimas 24 h: ${d.f}`),h('h3',{},'Conta do admin'),tz,h('h3',{},'Últimas ações (200)'),h('div',{class:'sc'},h('table',{class:'tb'},h('tr',{},...['Data','Ação','Quem','Sobre','Info'].map(x=>h('th',{},x))),...d.r.map(x=>h('tr',{},h('td',{},dt(x.ts)),h('td',{},ACT[x.act]||x.act),h('td',{},x.an||'—'),h('td',{},x.tn||x.target||''),h('td',{},x.info||''))))))}
const MK=[['empregador','Firma/empregador'],['sede','Sede'],['atividade','Atividade'],['nif','NIF'],['cae','CAE'],['irct','IRCT aplicável'],['estab','Nome do estabelecimento (por defeito)'],['local','Local de trabalho (por defeito)']],dm=d=>d.slice(8)+'/'+d.slice(5,7);
const mapaInfo=D=>{const c=D.c||{},id=D.dept.id,g=k=>c[k+'_'+id]||c[k]||'',hh=t=>String(t).replace(':','h');
 return {head:[`Firma/empregador: ${c.empregador||''}`,`Sede: ${c.sede||''}`,`Nome do estabelecimento: ${g('estab')}`,`Atividade: ${c.atividade||''}       NIF: ${c.nif||''}       CAE: ${c.cae||''}`,`Local de trabalho: ${g('local')}`,D.dept.hf||'',`Instrumento de regulamentação Coletiva de Trabalho (IRCT) aplicável: ${c.irct||''}`],week:`${dm(D.days[0])} a ${dm(D.days[6])}`,th:['Nº empregado','Nome do trabalhador','Nº da carteira profissional','Categoria'],dn:['2ª','3ª','4ª','5ª','6ª','Sáb','Dom'],obs:c['obs_'+id]||'',
  leg:[...D.legend.map(l=>[l.l,`Das ${hh(l.start)} às ${hh(l.end)}`,l.bs?`${l.bs} às ${l.be}`:'-',l.known?'':'Horário sem turno definido']),['X','Descanso semanal / folga','',''],['F','Férias','','']],date:new Date().toLocaleDateString('pt-PT')}};
const mapaEl=D=>{const I=mapaInfo(D),td=(t,c)=>h('td',{class:c||''},t),th=(t,a)=>h('th',a||{},t);
 return h('div',{class:'mapa'},h('h2',{},'HORÁRIO DE TRABALHO'),...I.head.map(x=>h('p',{class:'ln'},x)),
  h('div',{class:'sc'},h('table',{class:'tb'},h('tr',{},th(I.th[0],{rowspan:3}),th(I.th[1],{rowspan:3}),th(I.th[2],{rowspan:3}),th(I.th[3],{rowspan:3}),th('Horário e descanso semanal',{colspan:7})),h('tr',{},th(I.week,{colspan:7})),h('tr',{},...I.dn.map(x=>th(x))),...D.rows.map(r=>h('tr',{},td(r.num),td(r.name,'l'),td(r.cp),td(r.cat,'l'),...r.cells.map(x=>td(x)))))),
  h('p',{class:'ln'},'Observações: ',h('span',{class:'nb'},I.obs)),
  h('table',{class:'tb lg'},h('tr',{},...['Letra do horário','Especificação do horário','Refeições (a)','Observações (b)'].map(x=>th(x))),...I.leg.map(r=>h('tr',{},...r.map((x,i)=>td(x,i===1||i===3?'l':''))))),
  h('p',{class:'ln'},'a) Horário das refeições, com início e termo;'),h('p',{class:'ln'},'b) Isenções de horário de trabalho e outras observações'),h('p',{class:'ft'},h('b',{},'DATA: '),I.date,h('b',{class:'ger'},'A Gerência')))};
const xe=s=>String(s??'').replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
async function mapaXlsx(D){const I=mapaInfo(D),G={},M=[],H={1:30},L=c=>String.fromCharCode(65+c),
 put=(r,c,v,s)=>{(G[r]=G[r]||{})[c]=[v,s]},mg=(r1,c1,r2,c2,v,s)=>{for(let r=r1;r<=r2;r++)for(let c=c1;c<=c2;c++)put(r,c,r===r1&&c===c1?v:'',s);if(r1!==r2||c1!==c2)M.push(`${L(c1)}${r1}:${L(c2)}${r2}`)};
 mg(1,0,1,10,'HORÁRIO DE TRABALHO',1);
 [[3,6],[4,6],[5,6],[6,2],[7,8],[8,6],[9,11]].forEach(([r,c],i)=>mg(r,0,r,c,I.head[i],2));
 for(let c=0;c<4;c++)mg(11,c,13,c,I.th[c],3);mg(11,4,11,10,'Horário e descanso semanal',3);mg(12,4,12,10,I.week,4);I.dn.forEach((x,i)=>put(13,4+i,x,5));
 let r=14;for(const e of D.rows){put(r,0,e.num,6);put(r,1,e.name,7);put(r,2,e.cp,6);put(r,3,e.cat,7);e.cells.forEach((x,i)=>put(r,4+i,x,6));r++}
 r++;put(r,0,'Observações:',8);mg(r,1,r,10,I.obs,9);r+=2;
 ['Letra do horário','Especificação do horário','Refeições (a)','Observações (b)'].forEach((x,i)=>put(r,i,x,8));r++;
 for(const l of I.leg){l.forEach((x,i)=>put(r,i,x,i===1||i===3?7:6));r++}
 r++;put(r,0,'a) Horário das refeições, com início e termo; ',10);r++;put(r,0,'b) Isenções de horário de trabalho e outras observações',10);r++;
 put(r,3,'DATA: ',11);mg(r,4,r,5,I.date,12);mg(r,7,r,8,'A Gerência',13);
 const sd=Object.keys(G).map(Number).sort((a,b)=>a-b).map(n=>`<row r="${n}" ht="${H[n]||19.5}" customHeight="1">`+Object.keys(G[n]).map(Number).sort((a,b)=>a-b).map(c=>`<c r="${L(c)}${n}" s="${G[n][c][1]}" t="inlineStr"><is><t xml:space="preserve">${xe(G[n][c][0])}</t></is></c>`).join('')+'</row>').join('');
 const X='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',NS='xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"',al=(h,w)=>`<alignment horizontal="${h}" vertical="center"${w?' wrapText="1"':''}/>`,
 xf=(f,fl,b,a)=>`<xf numFmtId="0" fontId="${f}" fillId="${fl}" borderId="${b}" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">${a}</xf>`,
 xfs=[xf(0,0,0,al('left')),xf(1,2,0,al('center')),xf(1,0,0,al('left')),xf(3,2,1,al('center',1)),xf(1,0,1,al('center')),xf(2,2,1,al('center')),xf(2,0,1,al('center')),xf(2,0,1,al('left')),xf(3,2,1,al('center')),xf(0,0,0,al('left')),xf(3,0,0,al('left')),xf(1,0,0,al('right')),xf(0,0,0,al('center')),xf(1,0,0,al('center'))];
 const files=[['[Content_Types].xml',`${X}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`],
 ['_rels/.rels',`${X}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
 ['xl/workbook.xml',`${X}<workbook ${NS} xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="${xe(String(D.dept.name).replace(/[\[\]:*?\/\\]/g,' ').slice(0,31)||'Mapa')}" sheetId="1" r:id="rId1"/></sheets></workbook>`],
 ['xl/_rels/workbook.xml.rels',`${X}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
 ['xl/styles.xml',`${X}<styleSheet ${NS}><fonts count="4"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font><font><sz val="10"/><name val="Calibri"/></font><font><b/><sz val="10"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFF2F2F2"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left style="thin"><color auto="1"/></left><right style="thin"><color auto="1"/></right><top style="thin"><color auto="1"/></top><bottom style="thin"><color auto="1"/></bottom><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="${xfs.length}">${xfs.join('')}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`],
 ['xl/worksheets/sheet1.xml',`${X}<worksheet ${NS}><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><cols><col min="1" max="1" width="18.3" customWidth="1"/><col min="2" max="2" width="72.7" customWidth="1"/><col min="3" max="3" width="21.6" customWidth="1"/><col min="4" max="4" width="43.3" customWidth="1"/><col min="5" max="11" width="7.7" customWidth="1"/><col min="12" max="12" width="9.1" customWidth="1"/></cols><sheetData>${sd}</sheetData><mergeCells count="${M.length}">${M.map(x=>`<mergeCell ref="${x}"/>`).join('')}</mergeCells><pageMargins left="0.7" right="0.7" top="0.75" bottom="0.75" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="0"/></worksheet>`]];
 const z=await zip(files.map(([name,t])=>({name,blob:new Blob([t])})));return new Blob([z],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})}
async function pMapa(m){const d=await api('mapcfg'),c=d.c||{},ins=Object.fromEntries(MK.map(([k,l])=>{const e=h(k==='irct'?'textarea':'input',{placeholder:l,maxlength:k==='irct'?300:150,rows:2});e.value=c[k]||'';return[k,e]})),
 mk=(ph,v,n)=>{const e=h('input',{placeholder:ph,maxlength:n});e.value=v||'';return e},
 dep=d.d.map(x=>[x,{hf:mk('Ex.: Aberto às 8 horas e encerramento às 22 horas',x.hf,200),estab:mk('Nome do estabelecimento (se diferente do por defeito)',c['estab_'+x.id],150),local:mk('Local de trabalho (se diferente do por defeito)',c['local_'+x.id],150),obs:mk('Observações (ex.: Empregados nº 4 e 7 em lay-off)',c['obs_'+x.id],300)}]),
 ds=h('select',{},...d.d.map(x=>h('option',{value:x.id},x.name))),wk=h('input',{type:'date',value:td0()}),out=h('div');let D=null;
 const gen=async()=>{if(!ds.value)throw Error('Crie primeiro um departamento');D=await api(`mapa/${ds.value}?w=${wk.value}`);out.replaceChildren(mapaEl(D))};
 m.append(h('h2',{class:'noprint'},'Mapa de trabalho'),h('div',{class:'noprint'},h('h3',{},'Dados da empresa (iguais em todos os mapas)'),h('div',{class:'compose'},...MK.map(([k,l])=>h('label',{},l,ins[k])),btn('Guardar dados',async()=>{await api('mapcfg',Object.fromEntries(MK.map(([k])=>[k,ins[k].value])));alert('Guardado')})),
  h('h3',{},'Dados de cada departamento / estabelecimento'),...dep.map(([x,e])=>h('div',{class:'card compose'},h('b',{},x.name),...Object.values(e),btn('Guardar',async()=>{await api(`depts/${x.id}/hf`,{hf:e.hf.value,estab:e.estab.value,local:e.local.value,obs:e.obs.value});alert('Guardado')}))),
  h('h3',{},'Gerar mapa semanal'),h('p',{},ds,wk,btn('Pré-visualizar',gen),btn('Imprimir / PDF',async()=>{await gen();window.print()}),btn('Descarregar Excel',async()=>{await gen();saveAs(await mapaXlsx(D),`horario_${safe(D.dept.name)}_${D.days[0]}.xlsx`)})),h('small',{},'Escolhe qualquer dia da semana: o mapa vai de segunda a domingo. Para PDF, em "Imprimir" escolhe "Guardar como PDF".')),out)}
async function pFer(m){const yi=h('input',{type:'number',min:2020,max:2100,value:new Date().getFullYear()}),box=h('div'),dd=h('input',{type:'date'}),nm=h('input',{placeholder:'Nome (ex: feriado municipal)',maxlength:60});
 const load=async()=>{const d=await api('holidays?y='+yi.value);box.replaceChildren(...d.r.map(x=>h('div',{class:'card'},`${x.day} · ${x.name} `,x.custom?h('span',{},'(adicionado) ',btn('Apagar',async()=>{await api('holidaysdel',{day:x.day});load()})):'(nacional)')))};
 m.append(h('h2',{},'Feriados'),h('p',{},'Ano: ',yi,btn('Mostrar',load)),h('p',{},dd,nm,btn('Adicionar feriado',async()=>{await api('holidays',{day:dd.value,name:nm.value});load()})),box);await load()}
async function pRecados(m){const[u,dp]=await Promise.all([api('users'),api('depts')]),t=h('input',{placeholder:'Assunto',maxlength:80}),b=h('textarea',{placeholder:'Mensagem (máx. 1000 caracteres)',maxlength:1000,rows:4}),to=h('select',{},h('option',{value:'all'},'Toda a staff'),h('option',{value:'dept'},'Departamentos…'),h('option',{value:'users'},'Utilizadores específicos…')),pick=h('div'),hist=h('div');
 const chk=(l,v)=>h('label',{class:'chk'},h('input',{type:'checkbox',value:v}),' '+l);
 to.addEventListener('change',()=>pick.replaceChildren(...(to.value==='dept'?dp.r.map(x=>chk(x.name,x.id)):to.value==='users'?u.users.filter(x=>x.role==='user'&&x.active).map(x=>chk(x.name,x.id)):[])));
 const lh=async()=>{const d=await api('msgsent');hist.replaceChildren(h('h3',{},'Enviados'),...d.r.map(x=>h('div',{class:'card'},h('b',{},x.title),h('small',{},` ${dt(x.ts)} · lido por ${x.r}/${x.n} `),btn('Apagar',async()=>{if(confirm('Apagar recado?')){await api(`msgs/${x.id}/del`,{});lh()}}),h('p',{class:'pre'},x.body))))};
 m.append(h('h2',{},'Recados da direção'),h('div',{class:'compose'},t,b,to,pick,btn('Enviar',async()=>{const ids=[...pick.querySelectorAll('input:checked')].map(i=>Number(i.value)),d=await api('msgs',{title:t.value,body:b.value,to:to.value,ids});alert(`Enviado a ${d.n} pessoa(s)`);t.value=b.value='';lh()})),hist);await lh()}
async function start(){if(window.PontoLegal&&!window.PontoLegal.aceitou(me.id))return window.PontoLegal.gate(me.id,start);const tab=new URLSearchParams(location.search).get('tab');if(tab&&/^(ponto|form|av|rec)$/.test(tab))UP=tab;const k='h:'+me.id,snap=sessionStorage.getItem(k),go=()=>{if(tab&&me.role!=='admin'){UP=tab;user()}else me.role==='admin'?admin():user();PRE={}};
 if(snap){try{PRE=JSON.parse(snap)}catch{PRE={}}go()}
 try{const f=await api(me.role==='admin'?'adminhome':'home?m='+new Date().toLocaleDateString('sv-SE').slice(0,7)),j=JSON.stringify(f);if(f.who){Object.assign(me,f.who);sessionStorage.setItem('u',JSON.stringify(me))}
  if(j!==snap){sessionStorage.setItem(k,j);const a=document.activeElement;if(!snap||!(a&&/INPUT|SELECT|TEXTAREA/.test(a.tagName))){PRE=f;go()}}}catch(x){if(!snap)alert(x.message)}}
if('serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
(async()=>{const m=location.hash.match(/^#invite=([\w-]{20,})$/);if(m){history.replaceState(null,'',location.pathname);return activate(m[1])}
 if(tok){try{me=JSON.parse(sessionStorage.getItem('u'))}catch{}if(!me||!me.role)try{me=await api('me')}catch{me=null}if(me)return start()}login()})();
