let RANKS=[['Iron','#8a8d91',0,'▪'],['Bronze','#b9763a',500,'▲'],['Silver','#c7ccd4',1500,'◆'],['Gold','#e5b93c',3000,'★'],['Platinum','#8ecbff',5000,'✦'],['Diamond','#22e0e6',8000,'❖'],['Elite','#a66bff',12000,'⬢'],['Master','#ff453a',17000,'✪'],['Grandmaster','#a3121d',23000,'♛'],['Legend','#ffd84d',30000,'☀']].map(([nom,couleur,seuil,ico])=>({nom,couleur,seuil,ico,actif:true}));
const MUS={pec:['Pectoraux',/développé (couché|incliné)|pompes|écarté|dips/i],abd:['Abdominaux',/crunch|gainage|relevés? de jambes|abdo/i],ep:['Épaules',/militaire|latérales|oiseau|épaule/i],bi:['Biceps',/^(?!leg).*(curl|marteau)/i],tri:['Triceps',/triceps|dips/i],av:['Avant-bras',/poignet|avant-bras/i],tra:['Trapèzes',/rowing|shrug|trap/i],dor:['Grand dorsal',/traction|tirage|rowing/i],lom:['Lombaires',/soulevé|lombaire/i],qua:['Quadriceps',/squat|presse à cuisses|fentes|leg extension/i],isc:['Ischio-jambiers',/leg curl|roumain|ischio/i],mol:['Mollets',/mollet/i],fes:['Fessiers',/hip thrust|fessier|squat|fentes/i]};
const EP='M70 71C56 72 48 82 50 100C60 96 66 88 74 76Z',AV='M43 143C35 160 30 182 29 202L39 204C46 186 54 166 56 146C52 140 46 140 43 143Z';
const FRONT={tra:'M89 56L90 68 70 70Z',ep:EP,pec:'M99 72L78 74C68 84 66 100 74 108C84 114 94 112 99 106Z',bi:'M50 103C44 116 42 130 45 138C55 135 61 121 63 103C58 98 54 99 50 103Z',av:AV,abd:'M99 115L87 116 88 132H99ZM99 135H88L89 152H99ZM99 155H89L91 174 99 180ZM83 118L75 112 78 166 86 174Z',qua:'M76 196C68 225 70 262 78 292L87 296C96 270 98 240 96 214Z',mol:'M78 316C72 334 76 356 82 372L89 340 87 316Z'};
const BACK={tra:'M99 52L90 62 70 71 86 86 99 126Z',ep:EP,tri:'M50 103C43 116 42 132 46 141C57 135 63 120 63 104Z',av:AV,dor:'M97 130L85 90 70 93C68 118 77 143 90 160Z',lom:'M99 134L92 162 88 182H99Z',fes:'M99 186C84 180 72 192 72 212C78 229 92 229 99 220Z',isc:'M74 232C72 256 74 276 80 296H92C98 272 98 250 96 232Q85 238 74 232Z',mol:'M78 312C68 330 74 352 82 364C94 354 98 330 92 312Z'};
let selM='',ranksLoaded=false,dist='';
function muscles(h){h.sets.length&&Object.entries(MUS).forEach(([k,[,re]])=>{const x=h.sets.filter(y=>re.test(y.ex));if(!x.length)return;const m=S.mus[k]||={n:0,vol:0};m.n++;m.vol+=vol(x);m.last=h.date})}
function mus(){if(!S.mus){S.mus={};S.hist.forEach(muscles)}return S.mus}
finish=(old=>function(){const L=S.live;mus();old();if(L&&!S.live){muscles(S.hist.at(-1));save()}})(finish);
const list=()=>RANKS.filter(r=>r.actif).sort((a,c)=>a.seuil-c.seuil);
const rank=xp=>list().filter(r=>xp>=r.seuil).pop()||list()[0];

function figure(paths,label){const half=Object.entries(paths).map(([k,d])=>'<path class="m '+(mus()[k]?'t ':'')+(selM===k?'sel':'')+'" d="'+d+'" onclick="selM=\''+k+'\';render()"><title>'+MUS[k][0]+'</title></path>').join('');
 const h='<path fill="#2a2a30" d="M101 48L90 50 88 62C70 66 52 70 48 88L42 130 34 170 26 206 30 220 40 218 44 204 54 168 66 112 74 170C68 200 68 250 76 300C70 330 72 350 80 384L76 404H96L94 384 97 300 101 215Z"/>'+half;
 return '<svg viewBox="20 8 160 400" role="img" aria-label="'+label+'"><circle cx="100" cy="30" r="18" fill="#2a2a30"/><g>'+h+'</g><g transform="matrix(-1 0 0 1 200 0)">'+h+'</g></svg>'}

views.rank=()=>{const r=rank(S.xp),nx=list().find(x=>x.seuil>S.xp),m=mus()[selM];
 let info='<div class="mu">Touche un muscle pour voir ses statistiques.</div>';
 if(selM){const pr=Object.entries(records()).filter(([n])=>MUS[selM][1].test(n));
  info='<b>'+MUS[selM][0]+'</b><div class="mu">'+(m?m.n+' entraînements, '+Math.round(m.vol)+' kg soulevés, dernier le '+new Date(m.last).toLocaleDateString('fr-FR')+', niveau '+(1+Math.floor(m.n/5)):'Pas encore entraîné')+'</div>'+pr.map(([n,v])=>'<div class="line"><span>'+esc(n)+'</span><span>'+v.w+' kg</span></div>').join('')}
 let admin=false;try{admin=!!D.p?.is_admin}catch(e){}
 return '<h1>My Rank</h1><div class="c dark center" style="--rk:'+esc(r.couleur)+'"><div style="font-size:46px;color:var(--rk)">'+esc(r.ico)+'</div><h1 style="color:var(--rk)">'+esc(r.nom)+'</h1><div>'+S.xp+' XP</div><progress style="--ac:var(--rk)" max="'+(nx?nx.seuil-r.seuil:1)+'" value="'+(nx?S.xp-r.seuil:1)+'"></progress><div class="mu">'+(nx?'Encore '+(nx.seuil-S.xp)+' XP avant '+esc(nx.nom):'Rang maximal atteint')+'</div><div class="body '+(r.nom==='Legend'?'glow':'')+'">'+figure(FRONT,'Corps de face')+figure(BACK,'Corps de dos')+'</div>'+info+'</div>'
 +card('<b>Statistiques</b><div class="line"><span>Muscles entraînés</span><span>'+Object.keys(mus()).length+' / 13</span></div><div class="line"><span>Exercices avec record</span><span>'+Object.keys(records()).length+'</span></div>')
 +card('<b>Rangs débloqués</b>'+Object.entries(S.ranks||{}).map(([n,d])=>'<div class="line"><span>'+esc(n)+'</span><span class="mu">'+new Date(d).toLocaleDateString('fr-FR')+'</span></div>').join(''))
 +b('Ouvrir la boutique',"go('shop')")
 +(admin?'<h2>Administration des rangs</h2>'+[...RANKS,{nom:'',couleur:'#888888',seuil:0,ico:'◆',actif:false}].map(x=>'<div class="c adm"><div class="row"><input data-k="nom" placeholder="Nouveau rang" value="'+esc(x.nom)+'" '+(x.nom?'readonly':'')+'><input data-k="couleur" type="color" value="'+esc(x.couleur)+'"><input data-k="seuil" type="number" min="0" value="'+x.seuil+'"><label><input data-k="actif" type="checkbox" style="width:auto" '+(x.actif?'checked':'')+'> Actif</label></div></div>').join('')+b('Enregistrer les rangs','saveRanks()','p')+' '+b('Voir la répartition','spread()')+card(dist||'Répartition non chargée'):'')};

async function loadRanks(){try{const {data}=await db.from('ranks').select('*');if(data?.length){RANKS=data;render()}}catch(e){}}
async function saveRanks(){const rows=[...document.querySelectorAll('.adm')].map(el=>{const f=k=>el.querySelector('[data-k='+k+']');return{nom:f('nom').value.trim(),couleur:f('couleur').value,seuil:+f('seuil').value,actif:f('actif').checked,ico:RANKS.find(r=>r.nom===f('nom').value)?.ico||'◆'}}).filter(x=>x.nom);
 const {error}=await db.from('ranks').upsert(rows);if(error)return alert(error.message);await loadRanks();alert('Rangs enregistrés.')}
async function spread(){const {data,error}=await db.from('profiles').select('xp');if(error)return alert(error.message);const n={};data.forEach(u=>{const k=rank(u.xp).nom;n[k]=(n[k]||0)+1});dist=Object.entries(n).map(([k,v])=>esc(k)+' : '+v).join('<br>');render()}

render=(old=>function(){old();if(S.live)return;
 const r=rank(S.xp),first=!S.ranks;S.ranks||={};
 if(!S.ranks[r.nom]){S.ranks[r.nom]=Date.now();save();if(!first){document.body.insertAdjacentHTML('beforeend','<div id="up" role="alert" style="color:'+esc(r.couleur)+'"><b>'+esc(r.ico)+'</b><h1>Nouveau rang : '+esc(r.nom)+'</h1><button onclick="this.parentNode.remove()">Continuer</button></div>')}}})(render);
render();loadRanks();
