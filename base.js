const KEY='wiarmup', J=['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'];
const mk=(nom,t)=>({id:nom,nom,ex:parse(t)});
function parse(t){return t.split('\n').filter(l=>l.trim()).map(l=>{const [n,s,r,w,rest]=l.split(';').map(x=>x.trim());return{n,s:+s||3,r:+r||10,w:parseFloat((w||'0').replace(',','.'))||0,rest:+rest||90}})}
const base={seances:[
 mk('Push','Développé couché;4;10;40;90\nDéveloppé militaire;3;10;20;90\nExtensions triceps;3;12;15;60'),
 mk('Pull','Tirage vertical;4;10;40;90\nRowing barre;3;10;30;90\nCurl biceps;3;12;10;60'),
 mk('Legs','Squat;4;8;50;120\nSoulevé de terre roumain;3;10;40;90\nMollets debout;3;15;30;60')],
 hist:[],plan:{},coins:0,xp:0,owned:['#e8380d'],accent:'#e8380d',live:null};
let S=structuredClone(base), tab='home', edit=null;
try{S={...structuredClone(base),...JSON.parse(localStorage.getItem(KEY))}}catch(e){}
function save(){S.at=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){alert('Sauvegarde impossible sur ce navigateur')}window.onSave?.()}
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const $=id=>document.getElementById(id);
const b=(txt,fn,cls='')=>`<button class="${cls}" onclick="${fn}">${txt}</button>`;
const card=h=>`<div class="c">${h}</div>`;
const fmt=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
const vol=sets=>Math.round(sets.reduce((a,x)=>a+x.w*x.r,0));
const orm=x=>x.w*(1+x.r/30);
function records(){const m={};S.hist.forEach(h=>h.sets.forEach(x=>{const p=m[x.ex]||(m[x.ex]={w:0,est:0});p.w=Math.max(p.w,x.w);p.est=Math.max(p.est,orm(x))}));return m}
function monday(){const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);return +d}

function go(t){tab=t;edit=null;render()}
function render(){
 document.documentElement.style.setProperty('--ac',S.accent);
 $('nav').style.display=S.live?'none':'flex';
 $('app').innerHTML=S.live?focus():views[tab]();
 tick();
}
const views={
home(){
 const week=S.hist.filter(h=>h.date>=monday()).length, today=S.seances.find(s=>s.id===S.plan[(new Date().getDay()+6)%7]);
 const goal=Object.values(S.plan).filter(Boolean).length||3;
 return `<h1>PRYSM</h1>`
 +card(`<b>${week} / ${goal} séances cette semaine</b><progress max="${goal}" value="${week}"></progress><div class="mu">${S.hist.length} au total, ${Object.keys(records()).length} exercices avec record</div>`)
 +card(`Niveau ${Math.floor(S.xp/500)+1}<progress max="500" value="${S.xp%500}"></progress><div class="mu">${S.xp%500} / 500 XP, ${S.coins} Coins</div>`)
 +(today?card(`<b>Aujourd’hui : ${esc(today.nom)}</b><p>${b('Commencer en mode Focus',`start(${S.seances.indexOf(today)})`,'p')}</p>`):b('Choisir une séance',"go('seances')",'p'));
},
seances(){
 if(edit!==null){const s=S.seances[edit]||{nom:'',ex:[]};
  return `<h1>Séance</h1><input id="nom" placeholder="Nom" value="${esc(s.nom)}">
  <p class="mu">Un exercice par ligne : nom ; séries ; répétitions ; kg ; repos en secondes</p>
  <textarea id="ex" rows="8">${esc(s.ex.map(e=>[e.n,e.s,e.r,e.w,e.rest].join(';')).join('\n'))}</textarea>
  <p class="row">${b('Annuler',"go('seances')")}${b('Enregistrer','saveSeance()','p')}</p>`}
 return `<h1>Mes séances</h1>`+S.seances.map((s,i)=>card(`<b>${esc(s.nom)}</b><div class="mu">${s.ex.map(e=>esc(e.n)).join(', ')}</div><p class="row">${b('Commencer',`start(${i})`,'p')}${b('Modifier',`edit=${i};render()`)}${b('Copier',`dup(${i})`)}${b('Supprimer',`del(${i},this)`)}</p>`)).join('')+b('Nouvelle séance','edit=-1;render()','p');
},
plan(){return `<h1>Planning</h1><p class="mu">Semaine type. Laisse « Repos » les jours sans séance.</p>`+J.map((j,d)=>card(`<div class="row"><b>${j}</b><select onchange="S.plan[${d}]=this.value;save()"><option value="">Repos</option>${S.seances.map(s=>`<option value="${esc(s.id)}" ${S.plan[d]===s.id?'selected':''}>${esc(s.nom)}</option>`).join('')}</select></div>`)).join('')},
hist(){const r=Object.entries(records());
 return `<h1>Historique</h1>`+(r.length?'<h2>Records</h2>'+card(r.map(([n,p])=>`<div><b>${esc(n)}</b> : ${p.w} kg max, 1RM estimé ${Math.round(p.est)} kg</div>`).join(''))+'<h2>Séances</h2>':card('Termine une séance pour voir tes progrès ici.'))
 +[...S.hist].reverse().map(h=>card(`<b>${esc(h.nom)}</b><div class="mu">${new Date(h.date).toLocaleDateString('fr-FR')}, ${fmt(h.dur)}, ${vol(h.sets)} kg soulevés</div>${h.sets.map(x=>`<div class="mu">${esc(x.ex)} : ${x.w} kg × ${x.r}</div>`).join('')}`)).join('');
},
shop(){return `<h1>Boutique</h1><p>${S.coins} Coins</p>`+[['#e8380d','Classique',0],['#0a84ff','Bleu',100],['#30a14e','Vert',150],['#bf5af2','Violet',200]].map(([c,n,p])=>card(`<div class="row"><b style="color:${p?c:'inherit'}">Thème ${n}</b>${b(S.accent===c?'Équipé':S.owned.includes(c)?'Équiper':p+' Coins',`buy('${c}',${p})`)}</div>`)).join('')}
};
function saveSeance(){const nom=$('nom').value.trim(),ex=parse($('ex').value);if(!nom||!ex.length||ex.some(e=>!e.n))return alert('Ajoute un nom et au moins un exercice.');
 const old=S.seances[edit];if(old)Object.assign(old,{nom,ex});else S.seances.push({id:'s'+Date.now(),nom,ex});save();go('seances')}
function dup(i){const s=S.seances[i];S.seances.push({...structuredClone(s),id:'s'+Date.now(),nom:s.nom+' (copie)'});save();render()}
function del(i,el){if(el.textContent!=='Confirmer'){el.textContent='Confirmer';return}S.seances.splice(i,1);save();render()}
function buy(c,p){if(!S.owned.includes(c)){if(S.coins<p)return alert('Pas assez de Coins.');S.coins-=p;S.owned.push(c)}S.accent=c;save();render()}

function start(i){const s=structuredClone(S.seances[i]);S.live={nom:s.nom,ex:s.ex,i:0,sets:[],t:Date.now(),end:0,pause:0,warm:true};save();render()}
function focus(){
 const L=S.live;
 if(L.warm)return `<h1>Échauffement</h1><p class="mu">Pour ${esc(L.nom)}</p>`+['5 min de cardio léger','Rotations des épaules, hanches et chevilles (10 de chaque)','Activation : 15 squats à vide et 10 pompes faciles',`2 séries légères de ${esc(L.ex[0].n)} (10 puis 5 répétitions)`].map(t=>card(`<label><input type="checkbox" style="width:auto"> ${t}</label>`)).join('')+b('Passer aux séries','S.live.warm=false;save();render()','p')+' '+b('Abandonner','quit(this)');
 const e=L.ex[L.i],done=L.sets.filter(x=>x.ex===e.n),last=done.at(-1),total=L.ex.reduce((a,x)=>a+x.s,0);
 return `<div class="row mu"><span>${esc(L.nom)}</span><span id="time" style="text-align:right"></span></div>
 <progress max="${total}" value="${L.sets.length}"></progress>
 <h1>${esc(e.n)}</h1><p class="mu">Exercice ${L.i+1} sur ${L.ex.length}, série ${done.length+1} (prévu : ${e.s} × ${e.r})</p>`
 +card(`<div class="row"><label>Poids (kg)<input id="w" type="number" step="0.5" min="0" value="${last?last.w:e.w}"></label><label>Répétitions<input id="r" type="number" min="1" value="${last?last.r:e.r}"></label></div><p>${b('Valider la série','valid()','p')}</p>${done.map((x,k)=>`<div class="mu">Série ${k+1} : ${x.w} kg × ${x.r}</div>`).join('')}${done.length?b('Corriger la dernière série','undo()'):''}`)
 +card(`<div class="big" id="rest">0:00</div><div class="row">${[30,60,90,120].map(s=>b(s+' s',`timer(${s})`)).join('')}</div><p class="row">${b(L.pause?'Reprendre':'Pause','pauseT()')}${b('Terminer le repos','timer(0)')}</p>`)
 +`<p class="row">${b('Précédent','move(-1)')}${b('Suivant','move(1)')}</p><p class="row">${b('Abandonner','quit(this)')}${b('Terminer et enregistrer','finish()','p')}</p>`;
}
function timer(s){S.live.pause=0;S.live.end=s?Date.now()+s*1000:0;save();render()}
function pauseT(){const L=S.live;if(L.pause){L.end=Date.now()+L.pause;L.pause=0}else if(L.end>Date.now()){L.pause=L.end-Date.now();L.end=0}save();render()}
function valid(){const L=S.live,e=L.ex[L.i],w=parseFloat($('w').value),r=parseInt($('r').value);if(!(w>=0&&r>0))return alert('Vérifie le poids et les répétitions.');L.sets.push({ex:e.n,w,r});timer(e.rest)}
function undo(){const L=S.live,k=L.sets.map(x=>x.ex).lastIndexOf(L.ex[L.i].n);L.sets.splice(k,1);save();render()}
function move(d){S.live.i=Math.max(0,Math.min(S.live.ex.length-1,S.live.i+d));save();render()}
function quit(el){if(el.textContent!=='Confirmer'){el.textContent='Confirmer';return}S.live=null;save();render()}
function finish(){const L=S.live;if(!L||!L.sets.length)return alert('Valide au moins une série.');
 const old=records(),dur=Math.round((Date.now()-L.t)/1000);
 const pr=[...new Set(L.sets.filter(x=>old[x.ex]&&x.w>old[x.ex].w).map(x=>x.ex))];
 S.hist.push({date:Date.now(),nom:L.nom,dur,sets:L.sets});S.coins+=50;S.xp+=100;S.live=null;save();tab='home';render();
 $('app').innerHTML=`<h1>Séance terminée</h1>`+card(`<p>Durée : ${fmt(dur)}</p><p>Séries : ${L.sets.length}</p><p>Volume : ${vol(L.sets)} kg</p><p>Records battus : ${pr.length?pr.map(esc).join(', '):'aucun cette fois'}</p><b>+50 Coins, +100 XP</b>`)+b('Retour à l’accueil',"go('home')",'p')}
function tick(){const L=S.live;if(!L||L.warm)return;const left=Math.ceil((L.pause||Math.max(0,L.end-Date.now()))/1000);
 $('rest').textContent=fmt(left);$('time').textContent=fmt(Math.floor((Date.now()-L.t)/1000));
 if(L.end&&Date.now()>=L.end){L.end=0;save();navigator.vibrate?.(400)}}
setInterval(tick,500);
render();
