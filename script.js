const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const rnd=(a,b)=>a+Math.random()*(b-a);

/* ===== Data peran ===== */
const ROLES=[
 {id:'umum',tab:'tugas',name:'Koordinator',icon:'📋',color:'#E5484D',pos:[50,34],verbs:['Menyusun jadwal…','Membagi tugas…']},
 {id:'tulis',tab:'tulis',name:'Penulis',icon:'✍️',color:'#3A7BD5',pos:[20,68],verbs:['Menyusun dokumen…','Menyunting naskah…']},
 {id:'riset',tab:'riset',name:'Peneliti',icon:'🔎',color:'#2E9E7F',pos:[80,30],verbs:['Menelusuri referensi…','Memeriksa sumber…']},
 {id:'data',tab:'data',name:'Analis Data',icon:'🧮',color:'#F6C945',pos:[78,70],verbs:['Menghitung angka…','Merapikan data…']}];
const PROPS=[{e:'🗄️',l:'Arsip',p:[10,26]},{e:'🗓️',l:'Papan jadwal',p:[30,12]},{e:'🖨️',l:'Printer',p:[48,86]},{e:'📚',l:'Perpustakaan',p:[92,50]}];
const byId=Object.fromEntries(ROLES.map(r=>[r.id,r]));

/* ===== Tab ===== */
function show(tab){
  $$('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.tab===tab));
  $$('.view').forEach(v=>v.classList.toggle('on',v.id===tab));
  $$('.desk').forEach(d=>d.classList.toggle('on',d.dataset.tab===tab));
}
$$('#nav button').forEach(b=>b.onclick=()=>show(b.dataset.tab));

/* ===== Panggung & robot ===== */
const stage=$('#stage');
const svg=c=>`<svg viewBox="0 0 60 80" aria-hidden="true"><line x1="30" y1="4" x2="30" y2="14" stroke="#17332F" stroke-width="3"/><circle cx="30" cy="4" r="4" fill="#E5484D"/>
<rect x="12" y="14" width="36" height="26" rx="9" fill="${c}" stroke="#17332F" stroke-width="3"/><circle cx="23" cy="26" r="5" fill="#fff"/><circle cx="37" cy="26" r="5" fill="#fff"/><circle cx="24" cy="27" r="2.3" fill="#17332F"/><circle cx="38" cy="27" r="2.3" fill="#17332F"/>
<rect x="15" y="42" width="30" height="22" rx="7" fill="${c}" stroke="#17332F" stroke-width="3"/><rect x="4" y="44" width="9" height="16" rx="4" fill="${c}" stroke="#17332F" stroke-width="3"/><rect x="47" y="44" width="9" height="16" rx="4" fill="${c}" stroke="#17332F" stroke-width="3"/>
<rect x="19" y="65" width="8" height="12" rx="3" fill="#17332F"/><rect x="33" y="65" width="8" height="12" rx="3" fill="#17332F"/></svg>`;
PROPS.forEach(p=>{const d=document.createElement('div');d.className='prop';d.style.left=p.p[0]+'%';d.style.top=p.p[1]+'%';d.innerHTML=`<b>${p.e}</b>${p.l}`;stage.append(d)});
ROLES.forEach(r=>{
  const d=document.createElement('button');d.className='desk';d.dataset.tab=r.tab;d.style.left=r.pos[0]+'%';d.style.top=r.pos[1]+'%';
  d.innerHTML=`<b>${r.icon}</b>${r.name}`;d.onclick=()=>show(r.tab);stage.append(d);
  const b=document.createElement('button');b.className='bot';b.setAttribute('aria-label',r.name);
  r.home=[r.pos[0],Math.min(r.pos[1]+17,92)];r.cur=[...r.home];
  b.style.left=r.cur[0]+'%';b.style.top=r.cur[1]+'%';
  b.innerHTML=`<span class="bubble"></span>${svg(r.color)}<span class="nm">${r.name}</span>`;
  b.onclick=()=>{show(r.tab);say(r,'Halo! Ada yang bisa dibantu?')};
  r.el=b;stage.append(b);
});
function say(r,t,ms=3200){const b=r.el.querySelector('.bubble');b.textContent=t;b.classList.add('show');clearTimeout(r.bt);r.bt=setTimeout(()=>b.classList.remove('show'),ms)}
function go(r,x,y,after){
  const W=stage.clientWidth,H=stage.clientHeight;
  const dist=Math.hypot((x-r.cur[0])*W/100,(y-r.cur[1])*H/100),dur=Math.max(.8,dist/150);
  r.el.classList.toggle('left',x<r.cur[0]-.5);
  r.el.style.transitionDuration=dur+'s';r.el.classList.add('run');
  r.el.style.left=x+'%';r.el.style.top=y+'%';r.cur=[x,y];r.moving=true;
  setTimeout(()=>{r.el.classList.remove('run');r.moving=false;after&&after()},dur*1000+50);
}
function celebrate(r,t){say(r,t,3500);r.el.classList.add('jump');setTimeout(()=>r.el.classList.remove('jump'),1100)}

/* ===== Perilaku: robot mencari & bekerja ===== */
const hot={}; const nudge=id=>hot[id]=Date.now()+8000;
function busy(r){
  return tasks.some(t=>t.who===r.id&&t.s!=='selesai')||hot[r.id]>Date.now()||(r.id==='umum'&&tasks.some(t=>t.s==='baru'));
}
function atHome(r){return r.cur[0]===r.home[0]&&r.cur[1]===r.home[1]}
function act(r){
  if(r.moving)return;
  if(busy(r)){
    if(atHome(r)&&Math.random()<.8){
      const p=PROPS[Math.floor(Math.random()*PROPS.length)];
      say(r,'Mencari di '+p.l.toLowerCase()+'…');
      go(r,Math.min(Math.max(p.p[0]+rnd(-5,5),6),94),Math.min(p.p[1]+10,92),()=>setTimeout(()=>{
        go(r,...r.home,()=>say(r,r.verbs[Math.floor(Math.random()*2)]))},900));
    }else if(atHome(r)){say(r,r.verbs[Math.floor(Math.random()*2)])}
    else go(r,...r.home);
  }else if(Math.random()<.35){
    go(r,rnd(10,90),rnd(25,90),()=>Math.random()<.4&&say(r,'Siap membantu'));
  }else if(!atHome(r)&&Math.random()<.6)go(r,...r.home);
}

/* ===== Koordinator: tugas ===== */
let tasks=load('rk_tugas',[]);
const COLS=[['baru','Belum dimulai'],['proses','Sedang dikerjakan'],['selesai','Selesai']];
const NEXT={baru:['proses','Mulai'],proses:['selesai','Selesai']};
function drawTasks(){
  save('rk_tugas',tasks);
  const today=new Date().toISOString().slice(0,10);
  $('#board').innerHTML=COLS.map(([s,l])=>{
    const it=tasks.filter(t=>t.s===s);
    return `<section class="col" data-s="${s}"><h3>${l} (${it.length})</h3><div class="list">${it.length?it.map(t=>`
      <div class="ticket ${t.due&&t.due<today&&s!=='selesai'?'late':''}"><span>${esc(t.t)}<small>${byId[t.who].name}${t.due?' · tenggat '+t.due:''}</small></span>
      <span>${NEXT[s]?`<button data-go="${t.id}">${NEXT[s][1]}</button>`:''}<button data-del="${t.id}">Hapus</button></span></div>`).join(''):'<p class="empty">Tidak ada tugas</p>'}</div></section>`}).join('');
}
$('#taskForm').onsubmit=e=>{e.preventDefault();
  const t={id:Date.now(),t:$('#taskText').value.trim(),who:$('#taskWho').value,due:$('#taskDue').value,s:'baru'};
  tasks.push(t);e.target.reset();drawTasks();say(byId.umum,'Tugas dicatat, dibagikan ke '+byId[t.who].name);
};
$('#board').onclick=e=>{
  const g=e.target.dataset.go,d=e.target.dataset.del;
  if(g){const t=tasks.find(t=>t.id==g);t.s=NEXT[t.s][0];const r=byId[t.who];
    t.s==='selesai'?celebrate(r,'Selesai: '+t.t):say(r,'Mulai: '+t.t)}
  if(d)tasks=tasks.filter(t=>t.id!=d);
  drawTasks();
};
drawTasks();

/* ===== Penulis ===== */
const ed=$('#editor');ed.value=load('rk_draf','');
const tpls={
 email:'Yth. Bapak/Ibu ...,\n\nDengan hormat,\nMelalui surat ini saya ingin ...\n\nDemikian disampaikan. Atas perhatian Bapak/Ibu, saya ucapkan terima kasih.\n\nHormat saya,\n...',
 laporan:'LAPORAN SINGKAT\nTanggal: \n\n1. Latar belakang\n\n2. Pekerjaan yang telah dilakukan\n\n3. Kendala\n\n4. Rencana tindak lanjut\n',
 notulen:'NOTULEN RAPAT\nTanggal/Waktu: \nPeserta: \n\nAgenda:\n- \n\nKeputusan:\n- \n\nTindak lanjut (penanggung jawab, kegiatan, tenggat):\n- '};
function stat(){
  const t=ed.value,w=(t.trim().match(/\S+/g)||[]).length;
  $('#stat').textContent=`${w} kata · ${t.length} karakter · ${Math.max(w?1:0,Math.round(w/200))} menit baca`;save('rk_draf',t);
}
ed.oninput=()=>{stat();nudge('tulis')};stat();
$('#tpl').onchange=e=>{if(e.target.value&&(!ed.value||confirm('Ganti isi dokumen dengan templat?'))){ed.value=tpls[e.target.value];stat();nudge('tulis')}e.target.value=''};
$('#copyTxt').onclick=async e=>{try{await navigator.clipboard.writeText(ed.value);e.target.textContent='Tersalin'}catch{ed.select();e.target.textContent='Tekan Ctrl+C'}setTimeout(()=>e.target.textContent='Salin',1500)};
$('#dlTxt').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([ed.value],{type:'text/plain'}));a.download='dokumen.txt';a.click()};
$('#clrTxt').onclick=()=>{if(confirm('Kosongkan dokumen?')){ed.value='';stat()}};

/* ===== Peneliti ===== */
let engine='';
$$('#searchForm .btn').forEach(b=>b.onclick=()=>engine=b.dataset.e);
$('#searchForm').onsubmit=e=>{e.preventDefault();nudge('riset');say(byId.riset,'Menelusuri: '+$('#q').value);window.open(engine+encodeURIComponent($('#q').value),'_blank','noopener')};
let srcs=load('rk_referensi',[]);
function drawSrcs(){
  save('rk_referensi',srcs);
  $('#srcList').innerHTML=srcs.length?srcs.map((s,i)=>`<li><span>${s.u?`<a href="${esc(s.u)}" target="_blank" rel="noopener">${esc(s.t)}</a>`:`<b>${esc(s.t)}</b>`}<br><small>${esc(s.n)}</small></span><button data-i="${i}">Hapus</button></li>`).join(''):'<li class="empty">Belum ada referensi tersimpan.</li>';
}
$('#srcForm').onsubmit=e=>{e.preventDefault();srcs.unshift({t:$('#srcTitle').value,u:$('#srcUrl').value,n:$('#srcNote').value});e.target.reset();drawSrcs();celebrate(byId.riset,'Referensi tersimpan')};
$('#srcList').onclick=e=>{if(e.target.dataset.i){srcs.splice(e.target.dataset.i,1);drawSrcs()}};
drawSrcs();

/* ===== Analis Data ===== */
const fmt=n=>Number.isFinite(n)?n.toLocaleString('id-ID',{maximumFractionDigits:4}):'—';
$('#nums').oninput=e=>{
  nudge('data');
  const n=e.target.value.replace(/\./g,'').split(/[\s,;]+/).filter(x=>x!=='').map(Number).filter(Number.isFinite);
  if(!n.length){$('#numOut').innerHTML='';return}
  const sum=n.reduce((a,b)=>a+b,0),s=[...n].sort((a,b)=>a-b),m=s.length>>1,med=s.length%2?s[m]:(s[m-1]+s[m])/2;
  $('#numOut').innerHTML=[['Jumlah',sum],['Rata-rata',sum/n.length],['Median',med],['Terkecil',s[0]],['Terbesar',s.at(-1)],['Banyak data',n.length]].map(([l,v])=>`<div><b>${fmt(v)}</b>${l}</div>`).join('');
};
$('#calc').oninput=e=>{
  nudge('data');
  const x=e.target.value.replace(/,/g,'.').replace(/(\d+(?:\.\d+)?)%/g,'($1/100)');
  if(!x.trim()){$('#calcOut').textContent='=';return}
  if(!/^[\d+\-*/().\s]+$/.test(x)){$('#calcOut').textContent='Gunakan angka dan + - * / ( ) %';return}
  try{$('#calcOut').textContent='= '+fmt(Function('"use strict";return ('+x+')')())}catch{$('#calcOut').textContent='='}
};
function pct(){nudge('data');const a=+$('#pa').value,b=+$('#pb').value;$('#pOut').textContent=b?`${fmt(a/b*100)}%`:'—'}
$('#pa').oninput=$('#pb').oninput=pct;
show('tugas');

/* Mulai perilaku robot (setelah semua variabel siap) */
ROLES.forEach(r=>{(function loop(){act(r);setTimeout(loop,rnd(2200,4200))})()});
