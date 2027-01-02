let cDur=90,cEnd=0,cLeft=90,audio;
function cSet(n){if(!(n>0))return;audio||=new (window.AudioContext||window.webkitAudioContext)();cDur=cLeft=n;cEnd=Date.now()+n*1000;cShow()}
function cPause(){if(cEnd){cLeft=Math.max(0,(cEnd-Date.now())/1000);cEnd=0}else if(cLeft>0)cEnd=Date.now()+cLeft*1000}
function cReset(){cEnd=0;cLeft=cDur;cShow()}
function cShow(){const n=Math.ceil(cEnd?Math.max(0,(cEnd-Date.now())/1000):cLeft);document.getElementById('ct').textContent=fmt(n);document.getElementById('fab').textContent=cEnd?fmt(n):'Minuteur'}
setInterval(()=>{if(cEnd&&Date.now()>=cEnd){cEnd=0;cLeft=0;navigator.vibrate?.(500);if(audio){const o=audio.createOscillator();o.connect(audio.destination);o.start();o.stop(audio.currentTime+.4)}}cShow()},300);

/* Progression compacte : sa taille reste limitée */
function add(h){const names=[...new Set(h.sets.map(x=>x.ex))];names.forEach(n=>{
 const sets=h.sets.filter(x=>x.ex===n),top=sets.reduce((a,x)=>x.w>a.w||(x.w===a.w&&x.r>a.r)?x:a);
 const pts=S.prog[n]||=[];pts.push([h.date,top.w,top.r]);if(pts.length>60)S.prog[n]=pts.filter((_,i)=>i%2||i>30);
 const best=S.best[n]||={w:0,est:0};sets.forEach(x=>{best.w=Math.max(best.w,x.w);best.est=Math.max(best.est,orm(x))});
 S.last[n]=sets.map(x=>[x.w,x.r])})}
function prog(){if(!S.prog){S.prog={};S.best={};S.last={};S.hist.forEach(add)}return S.prog}
records=()=>{prog();return S.best};
const oldFinish=finish;
finish=function(){const L=S.live;prog();oldFinish();if(L&&!S.live){add(S.hist.at(-1));S.hist=S.hist.slice(-200);save()}};

const row=(e={n:'',s:3,r:10,w:0,rest:90})=>'<div class="ex"><input data-k="n" placeholder="Nom de l’exercice" value="'+esc(e.n)+'"><div class="grid">'+[['s','Séries'],['r','Reps'],['w','Kg'],['rest','Repos (s)']].map(([k,l])=>'<label>'+l+'<input data-k="'+k+'" type="number" inputmode="decimal" min="0" step="any" value="'+e[k]+'"></label>').join('')+'</div><div class="row"><button onclick="const x=this.closest(\'.ex\');x.previousElementSibling?.classList.contains(\'ex\')&&x.previousElementSibling.before(x)">Monter</button><button onclick="this.closest(\'.ex\').remove()">Retirer</button></div></div>';
const oldSeances=views.seances;
views.seances=()=>{if(edit===null)return oldSeances();const x=S.seances[edit];
 return '<h1>Séance</h1><input id="nom" placeholder="Nom de la séance" value="'+esc(x?.nom||'')+'"><div id="rows">'+(x?x.ex.map(e=>row(e)).join(''):row())+'</div>'+b('Ajouter un exercice','addRow()')+'<p class="row">'+b('Annuler',"go('seances')")+b('Enregistrer','saveSeance()','p')+'</p>'};
function addRow(){document.getElementById('rows').insertAdjacentHTML('beforeend',row())}
saveSeance=function(){const nom=$('nom').value.trim(),ex=[...document.querySelectorAll('#rows>.ex')].map(el=>{const v=k=>el.querySelector('[data-k='+k+']').value;return{n:v('n').trim(),s:Math.round(+v('s'))||3,r:Math.round(+v('r'))||10,w:+v('w')||0,rest:Math.round(+v('rest'))||90}}).filter(e=>e.n);
 if(!nom||!ex.length)return alert('Ajoute un nom et au moins un exercice.');
 const old=S.seances[edit];if(old)Object.assign(old,{nom,ex});else S.seances.push({id:'s'+Date.now(),nom,ex});save();go('seances')};

let pick='';
function graph(pts,k,title){const v=pts.map(p=>p[k]),min=Math.min(...v),max=Math.max(...v),x=i=>pts.length>1?10+i*300/(pts.length-1):160,y=n=>max===min?60:105-(n-min)*90/(max-min);
 return card('<b>'+title+'</b><div class="mu">de '+min+' à '+max+', dernière : '+v.at(-1)+'</div><svg class="graph" viewBox="0 0 320 120"><polyline fill="none" stroke="var(--ac)" stroke-width="2.5" points="'+v.map((n,i)=>x(i)+','+y(n)).join(' ')+'"/>'+v.map((n,i)=>'<circle r="3.5" fill="var(--ac)" cx="'+x(i)+'" cy="'+y(n)+'"/>').join('')+'</svg>')}
views.prog=()=>{const names=Object.keys(prog());if(!names.length)return '<h1>Courbes</h1>'+card('Termine une séance pour voir ta première courbe.');
 if(!names.includes(pick))pick=names[0];const pts=S.prog[pick];
 return '<h1>Courbes</h1><select id="pick" onchange="pick=this.value;render()">'+names.map(n=>'<option value="'+esc(n)+'" '+(n===pick?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select>'+graph(pts,1,'Charge la plus lourde (kg)')+graph(pts,2,'Répétitions à cette charge')};

const oldRender=render;
render=function(){
 oldRender();
 document.getElementById('fab').hidden=!!S.live;if(S.live)document.getElementById('chrono').hidden=true;
 if(S.live&&!S.live.warm){prog();const e=S.live.ex[S.live.i],prev=S.last[e.n];if(!prev)return;
  const done=S.live.sets.filter(x=>x.ex===e.n),k=done.length,[w,r]=prev[k]||prev.at(-1),jour=done.at(-1),input=document.getElementById('w');
  input.value=jour?jour.w:w;document.getElementById('r').value=jour?jour.r:r;
  input.closest('.c').insertAdjacentHTML('afterbegin','<p>Dernière fois : <b>'+w+' kg × '+r+'</b>. Essaie '+(r+1)+' répétitions, ou un peu plus lourd si c’était facile.</p>')}
};

/* Supabase : pas d’envoi pendant la séance, puis un envoi groupé */
const oldSync=window.onSave;
if(oldSync)window.onSave=()=>{if(!S.live)oldSync()};
render();
