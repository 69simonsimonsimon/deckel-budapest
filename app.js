'use strict';
const $=i=>document.getElementById(i),el=(t,k,x)=>{const e=document.createElement(t);if(k)e.className=k;if(x!=null)e.textContent=x;return e};
const LS={hol(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},setz(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const G='#d8efe7',svg=x=>`<svg viewBox="0 0 24 24" aria-hidden="true">${x}</svg>`,gl=(d,extra='')=>`<path d="${d}" fill="none" stroke="${G}" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/>${extra}`;
const ART={
 bier:{n:'Bier',m:'Bier',e:'ein Bier',i:svg(`<path d="M5 8h10v12.5H5z" fill="var(--bier)"/><path d="M4 7.5a2.6 2.6 0 0 1 2.4-3.6 3.6 3.6 0 0 1 6.6-.3 2.8 2.8 0 0 1 3 3.9z" fill="#fffaf0"/>`+gl('M5 8v11.6a1.4 1.4 0 0 0 1.4 1.4h7.2a1.4 1.4 0 0 0 1.4-1.4V8M15 10.5h2.6a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H15'))},
 mische:{n:'Mische',m:'Mischen',e:'eine Mische',i:svg(`<path d="M6.6 9h10.8l-1 12H7.6z" fill="var(--mische)"/><rect x="8.6" y="11" width="3.4" height="3.4" rx=".8" fill="#ffd3de"/><rect x="12" y="14.4" width="3.2" height="3.2" rx=".8" fill="#ffd3de"/>`+gl('M6 5.5h12L16.6 20a1.2 1.2 0 0 1-1.2 1H8.6a1.2 1.2 0 0 1-1.2-1zM13 13l3-11 3-.6'))},
 shot:{n:'Shot',m:'Shots',e:'einen Shot',i:svg(`<path d="M7.4 11h9.2l-.9 7H8.3z" fill="var(--shot)"/>`+gl('M6.5 6.5h11L16 20.5H8z'))},
 wein:{n:'Wein',m:'Wein',e:'einen Wein',i:svg(`<path d="M6.8 8.5h10.4a5.2 5.2 0 0 1-10.4 0z" fill="var(--wein)"/>`+gl('M7.4 3h9.2l.6 5.2a5.2 5.2 0 0 1-10.4 0zM12 13.6V21M8.5 21h7'))},
 prosecco:{n:'Prosecco',m:'Prosecco',e:'einen Prosecco',i:svg(`<path d="M9 7h6l-.5 5.2a2.5 2.5 0 0 1-5 0z" fill="var(--prosecco)"/><circle cx="11.2" cy="11.4" r=".8" fill="#fff"/><circle cx="12.9" cy="9.2" r=".8" fill="#fff"/>`+gl('M8.6 2.5h6.8l-.8 9.6a2.6 2.6 0 0 1-5.2 0zM12 14.8V21M8.8 21h6.4'))},
 cocktail:{n:'Cocktail',m:'Cocktails',e:'einen Cocktail',i:svg(`<path d="M6 7h12l-6 6.6z" fill="var(--cocktail)"/><circle cx="18.4" cy="4.6" r="2.5" fill="var(--shot)"/>`+gl('M3.5 4.5h17L12 13.8zM12 13.8V21M8.5 21h7'))},
 wasser:{n:'Wasser',m:'Wasser',e:'ein Wasser',i:svg(`<path d="M12 3s6.5 7 6.5 11.5a6.5 6.5 0 0 1-13 0C5.5 10 12 3 12 3z" fill="var(--wasser)"/><path d="M8.6 14.6a3.5 3.5 0 0 0 2.8 3.4" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/>`)}};
const AK=Object.keys(ART);
const PKT={bier:1,mische:3,shot:3,wein:2,prosecco:1,cocktail:3,wasser:0},pkt=n=>n===1?'1 Punkt':n+' Punkte';
// ---------- Zustand: p = Leute, e = Getränke. Zusammenführen geht in jeder Reihenfolge.
let raum=null,Z={p:{},e:{}},ich=null,wahl='h',fuer=null,key,topf;
const uid=()=>[...crypto.getRandomValues(new Uint8Array(9))].map(b=>(b%36).toString(36)).join('');
let geraet=LS.hol('geraet');if(!geraet)LS.setz('geraet',geraet=uid());
function misch(N){const neu=[];if(!N||typeof N!=='object')return neu;
 for(const[id,p]of Object.entries(N.p||{})){if(!Array.isArray(p)||typeof p[0]!=='string'||!Number.isFinite(p[1]))continue;const a=Z.p[id];if(!a||p[1]>a[1])Z.p[id]=[p[0].slice(0,16),p[1],p[2]?1:0]}
 for(const[id,e]of Object.entries(N.e||{})){if(!Array.isArray(e)||!ART[e[1]]||!Number.isFinite(e[2]))continue;const a=Z.e[id];if(!a){Z.e[id]=[String(e[0]),e[1],e[2],e[3]?1:0];if(!e[3])neu.push(Z.e[id])}else if(e[3])a[3]=1}
 return neu}
const leute=()=>Object.entries(Z.p).filter(([,p])=>!p[2]).map(([id,p])=>({id,n:p[0]}));
// Ein Abend geht von 6 Uhr bis 6 Uhr
const abend=t=>{const d=new Date(t);d.setHours(d.getHours()-6);return d.toDateString()};
const zaehl=(pid,w=wahl)=>{const r={},h=abend(Date.now());for(const e of Object.values(Z.e))if(!e[3]&&(pid?e[0]===pid:Z.p[e[0]]&&!Z.p[e[0]][2])&&(w==='r'||abend(e[2])===h))r[e[1]]=(r[e[1]]||0)+1;return r};
const alk=r=>AK.reduce((a,k)=>a+(k==='wasser'?0:r[k]||0),0);
const punkte=r=>AK.reduce((a,k)=>a+PKT[k]*(r[k]||0),0);
const sichern=()=>raum&&LS.setz('raum:'+raum,Z);
function geaendert(){sichern();zeig();senden()}
// ---------- Live: verschlüsselt über zwei öffentliche Verteiler. Der Schlüssel steckt nur im Link.
const SERVER=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'];
let netz=[],sT;
const sha=async t=>new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)));
async function verbinden(){
 netz.forEach(c=>c.end(true));netz=[];const r=raum;
 topf='deckel/'+[...(await sha('topf:'+r)).slice(0,16)].map(b=>b.toString(16).padStart(2,'0')).join('');
 key=await crypto.subtle.importKey('raw',await sha('key:'+r),'AES-GCM',false,['encrypt','decrypt']);
 if(r!==raum)return;const M=mqtt.default||mqtt;
 netz=SERVER.map(u=>{const c=M.connect(u,{clientId:'d'+uid(),clean:true,keepalive:30,reconnectPeriod:3000,connectTimeout:9000});
  c.on('connect',()=>{c.subscribe(topf+'/+',{qos:1});status();setTimeout(()=>senden(),1500)});
  ['close','offline'].forEach(x=>c.on(x,status));c.on('error',()=>{});
  c.on('message',async(t,d)=>{if(t===topf+'/'+geraet||d.length<29)return;try{
   const b=new Uint8Array(d),k=await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},key,b.slice(12));if(r!==raum)return;
   const vor=JSON.stringify(Z),neu=misch(JSON.parse(new TextDecoder().decode(k)));if(JSON.stringify(Z)===vor)return;sichern();
   const f=neu.filter(e=>Date.now()-e[2]<60000&&e[0]!==ich&&Z.p[e[0]]);
   if(f.length===1)toast(`${Z.p[f[0][0]][0]} hatte gerade ${ART[f[0][1]].e}`);else if(f.length>1)toast(`${f.length} neue Getränke von den anderen`);
   zeig()}catch(e){}});
  return c})}
function senden(){clearTimeout(sT);sT=setTimeout(async()=>{if(!key||!netz.some(c=>c.connected))return;
 const iv=crypto.getRandomValues(new Uint8Array(12)),k=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(JSON.stringify(Z)))),d=new Uint8Array(12+k.length);d.set(iv);d.set(k,12);
 netz.forEach(c=>c.connected&&c.publish(topf+'/'+geraet,mqtt.Buffer?mqtt.Buffer.from(d):d,{retain:true,qos:1}))},250)}
function status(){const an=netz.some(c=>c.connected);$('live').className=an?'an':'';$('live').lastElementChild.textContent=an?'Live':'Offline'}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&raum){netz.forEach(c=>c.connected||c.reconnect());zeig()}});
// ---------- Anzeige
const arten=r=>AK.filter(k=>r[k]).map(k=>{const s=el('span','art');s.innerHTML=ART[k].i;s.append(r[k]);s.title=ART[k].n;return s});
let letzteWahl='';
function zeig(){
 if(!raum||!ich||!Z.p[ich]||Z.p[ich][2])return start();
 $('start').hidden=true;$('app').hidden=$('theke').hidden=false;
 const L=leute().map(p=>{const r=zaehl(p.id);return{...p,r,a:alk(r),s:punkte(r)}}).sort((a,b)=>b.s-a.s||a.n.localeCompare(b.n)),ges=zaehl(null),A=alk(ges),max=Math.max(1,...L.map(p=>p.a+(p.r.wasser||0)));
 $('gesamt').textContent=A;$('gtext').textContent=(A===1?'Getränk':'Getränke')+(wahl==='h'?' heute':' auf der Reise');$('mix').replaceChildren(...arten(ges));
 // Glas: Schichten nach Sorte, wird mit jedem Getränk voller und läuft nie über
 const S=$('schichten'),voll=A?Math.min(1,.12+.88*(1-Math.exp(-A/18))):0;let y=153;
 AK.filter(k=>k!=='wasser').forEach((k,i)=>{let q=S.children[i];if(!q){q=document.createElementNS('http://www.w3.org/2000/svg','rect');q.setAttribute('width',128);q.style.fill=`var(--${k})`;q.style.y='153px';q.style.height='0px';S.append(q)}
  const h=A?(ges[k]||0)/A*voll*128:0;y-=h;q.style.y=y+'px';q.style.height=(h?h+.6:0)+'px'});
 document.querySelectorAll('.wahl button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.w===wahl));
 $('leute').replaceChildren(...L.map(p=>{const b=el('button','mensch'),n=el('span','n',p.n);if(p.id===ich)n.append(el('small','','du'));if(p.s&&p.s===L[0].s){const k=el('span','krone');k.innerHTML=svg('<path d="M3 7l4.6 4L12 4l4.4 7L21 7l-1.8 12H4.8z" fill="var(--akz)"/>');n.prepend(k)}
  const d=el('span','d');arten(p.r).forEach(x=>d.append(x));if(!d.children.length){d.textContent='Noch nichts';d.classList.add('leise')}
  const k=el('span','balken');AK.forEach(a=>{if(p.r[a]){const i=el('i');i.style.cssText=`width:${p.r[a]/max*100}%;background:var(--${a})`;k.append(i)}});
  const z=el('span','z',p.s);z.append(el('small','',p.s===1?'Punkt':'Punkte'));b.append(n,z,d,k);b.setAttribute('aria-label',`${p.n}, ${pkt(p.s)}, ${p.a} Getränke, bearbeiten`);b.onclick=()=>mensch(p.id);return b}));
 if(fuer!=='alle'&&!L.some(p=>p.id===fuer))fuer=ich;
 const chips=[[ich,'Ich'],...(L.length>1?[['alle','Runde für alle']]:[]),...leute().filter(p=>p.id!==ich).sort((a,b)=>a.n.localeCompare(b.n)).map(p=>[p.id,p.n])],sig=JSON.stringify([chips,fuer]);
 if(sig!==letzteWahl){letzteWahl=sig;const x=$('fuer').scrollLeft;$('fuer').replaceChildren(...chips.map(([id,n])=>{const c=el('button','chip',n);c.setAttribute('aria-pressed',id===fuer);c.onclick=()=>{fuer=id;zeig()};return c}));$('fuer').scrollLeft=x}
 const E=Object.values(Z.e).filter(e=>!e[3]&&Z.p[e[0]]&&!Z.p[e[0]][2]).sort((a,b)=>b[2]-a[2]).slice(0,12);
 $('zuletzt').hidden=!E.length;$('zuletzt').lastElementChild.replaceChildren(...E.map(e=>{const l=el('li');l.innerHTML=ART[e[1]].i;l.append(el('span','',`${Z.p[e[0]][0]}, ${ART[e[1]].n}`),el('span','leise',new Date(e[2]).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})));return l}));
}
AK.forEach(k=>{const b=el('button');b.innerHTML=ART[k].i;b.append(el('span','',ART[k].n),el('small','',PKT[k]?'+'+PKT[k]:'0'));b.onclick=()=>{b.classList.remove('getippt');void b.offsetWidth;b.classList.add('getippt');trink(k)};$('arten').append(b)});
function trink(k){const P=fuer==='alle'?leute().map(p=>p.id):[fuer],ids=P.map(p=>{const i=uid();Z.e[i]=[p,k,Date.now(),0];return i});
 navigator.vibrate&&navigator.vibrate(25);const A=ART[k],wer=fuer==='alle'?'alle':fuer===ich?'dich':Z.p[fuer][0];
 fuer=ich;geaendert();const n=alk(zaehl(P[0],'h'));
 toast(P.length===1&&P[0]===ich&&k!=='wasser'&&n%5===0?`Nummer ${n}. Jetzt mal ein Wasser?`:`${A.n} für ${wer}`+(PKT[k]?`: +${pkt(PKT[k])}`:' notiert'),()=>{ids.forEach(i=>Z.e[i][3]=1);geaendert()})}
// Theke ein- und ausfahren: tippen oder wischen, das Handy merkt es sich
let zu=!!LS.hol('zu');function theke(z){zu=z;LS.setz('zu',z);$('theke').classList.toggle('zu',z);$('app').classList.toggle('weit',z);$('innen').inert=z;$('griff').setAttribute('aria-expanded',!z);$('griff').firstElementChild.textContent=z?'Getränk eintragen':'Einklappen'}
theke(zu);$('griff').onclick=()=>theke(!zu);
let wy=null,wx;$('theke').addEventListener('touchstart',e=>{wy=e.touches.length===1?e.touches[0].clientY:null;wx=e.touches[0].clientX},{passive:true});
$('theke').addEventListener('touchend',e=>{if(wy===null)return;const t=e.changedTouches[0],d=t.clientY-wy;if(Math.abs(d)>40&&Math.abs(d)>Math.abs(t.clientX-wx)*1.3){e.preventDefault();theke(d>0)}wy=null});
let zurueck,tT;function toast(t,f){const o=$('toast');o.firstElementChild.textContent=t;o.lastElementChild.hidden=!f;zurueck=f;o.classList.add('an');clearTimeout(tT);tT=setTimeout(()=>o.classList.remove('an'),f?5000:3500)}
$('toast').lastElementChild.onclick=()=>{zurueck&&zurueck();zurueck=null;$('toast').classList.remove('an')};
document.querySelectorAll('.wahl button').forEach(b=>b.onclick=()=>{wahl=b.dataset.w;zeig()});
// ---------- Leute
function anlegen(n){const id=uid();Z.p[id]=[n.slice(0,16),Date.now(),0];return id}
$('dazu').onclick=()=>{$('nName').value='';$('nInfo').textContent='';$('dNeu').showModal()};
$('nForm').onsubmit=e=>{e.preventDefault();const n=$('nName').value.trim();if(!n)return;if(leute().some(p=>p.n.toLowerCase()===n.toLowerCase())){$('nInfo').textContent=n+' ist schon dabei.';return}
 anlegen(n);geaendert();$('nName').value='';$('nInfo').textContent=n+' ist dabei. Noch jemand?';$('nName').focus()};
document.querySelectorAll('[data-zu]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
let M;
function mensch(id){M=id;$('mName').value=Z.p[id][0];$('mTitel').textContent=Z.p[id][0]+(wahl==='h'?' heute':' auf der Reise');$('mWeg').textContent='Entfernen';mZ();$('dMensch').showModal()}
function mZ(){const r=zaehl(M);$('mZeilen').replaceChildren(...AK.map(k=>{const z=el('div','zeile');z.innerHTML=ART[k].i;const m=el('button','','−'),p=el('button','','+');m.setAttribute('aria-label',ART[k].n+' weniger');p.setAttribute('aria-label',ART[k].n+' mehr');m.disabled=!r[k];
 m.onclick=()=>{const h=abend(Date.now()),x=Object.values(Z.e).filter(e=>!e[3]&&e[0]===M&&e[1]===k&&(wahl==='r'||abend(e[2])===h)).sort((a,b)=>b[2]-a[2])[0];if(x)x[3]=1;geaendert();mZ()};
 p.onclick=()=>{Z.e[uid()]=[M,k,Date.now(),0];geaendert();mZ()};z.append(el('span','',ART[k].n),m,el('b','',r[k]||0),p);return z}))}
$('mForm').onsubmit=e=>{e.preventDefault();$('dMensch').close()};
$('dMensch').onclose=()=>{const n=$('mName').value.trim();if(Z.p[M]&&!Z.p[M][2]&&n&&n!==Z.p[M][0]){Z.p[M]=[n,Date.now(),0];geaendert()}};
$('mWeg').onclick=()=>{if($('mWeg').textContent==='Entfernen'){$('mWeg').textContent='Wirklich?';return}Z.p[M]=[Z.p[M][0],Date.now(),1];$('dMensch').close();geaendert()};
// ---------- Start, Raum, Einladen
$('logo').innerHTML=ART.bier.i;
function start(){$('start').hidden=false;$('app').hidden=$('theke').hidden=true;const da=raum?leute():[];
 $('sTitel').textContent=raum?'Du bist eingeladen':'Budapest trinkt';$('sText').textContent=raum?(da.length?'Tipp auf deinen Namen oder trag dich neu ein.':'Trag deinen Namen ein, dann geht’s los.'):'Jeder zählt auf seinem Handy, alle sehen es live.';
 $('sLos').textContent=raum?'Mitmachen':'Runde starten';$('sLink').hidden=!!raum;
 $('schonda').replaceChildren(...da.map(p=>{const c=el('button','chip',p.n);c.onclick=()=>binich(p.id);return c}))}
function binich(id){ich=fuer=id;LS.setz('ich:'+raum,id);zeig()}
$('sForm').onsubmit=async e=>{e.preventDefault();const n=$('sName').value.trim();if(!n){$('sName').focus();return}
 if(!raum)await betreten([...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,'0')).join(''));
 const da=leute().find(p=>p.n.toLowerCase()===n.toLowerCase());binich(da?da.id:anlegen(n));geaendert()};
const ausLink=t=>{const m=/#r=([0-9a-f]{32})/.exec(t);return m&&m[1]};
$('sLink').onsubmit=e=>{e.preventDefault();const r=ausLink($('sUrl').value);if(r)betreten(r);else toast('Das ist kein gültiger Einladungslink')};
async function betreten(r){raum=r;LS.setz('raum',r);history.replaceState(null,'','#r='+r);const x=LS.hol('raum:'+r);Z={p:{},e:{}};misch(x);ich=fuer=LS.hol('ich:'+r);status();zeig();try{await verbinden()}catch(e){status()}}
$('einladen').onclick=async()=>{const u=location.href.split('#')[0]+'#r='+raum;try{if(navigator.share)await navigator.share({title:'Deckel Budapest',text:'Trag deine Getränke ein, wir sehen alle live mit:',url:u});else{await navigator.clipboard.writeText(u);toast('Link kopiert')}}catch(e){if(e.name!=='AbortError')prompt('Link zum Weiterschicken:',u)}};
addEventListener('hashchange',()=>{const r=ausLink(location.hash);if(r&&r!==raum)betreten(r)});
// iPhone: ohne Manifest merkt sich das Symbol auf dem Startbildschirm den ganzen Link samt Runde
if(/iP(hone|ad|od)/.test(navigator.userAgent)||navigator.maxTouchPoints>1&&/Mac/.test(navigator.userAgent))$('mani').remove();
const r0=ausLink(location.hash)||LS.hol('raum');if(r0)betreten(r0);else zeig();
// Neue Fassung online? Dann einmal neu laden, beim Öffnen und beim Zurückkommen
const FASSUNG=(/v=(\d+)/.exec((document.querySelector('script[src^="app.js"]')||{}).src)||[])[1];let gT=0;
async function neuer(){if(Date.now()-gT<20000)return;gT=Date.now();try{const t=await(await fetch('index.html?frisch='+Date.now(),{cache:'no-store'})).text(),v=(/app\.js\?v=(\d+)/.exec(t)||[])[1];
 if(!v||+v<=+FASSUNG||sessionStorage.getItem('neu')===v||document.querySelector('dialog[open]')||document.activeElement.tagName==='INPUT')return;sessionStorage.setItem('neu',v);sichern();location.reload()}catch(e){}}
setTimeout(neuer,1500);document.addEventListener('visibilitychange',()=>{if(!document.hidden)neuer()});
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();
