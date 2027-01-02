// Colle ici les deux valeurs de ton projet Supabase
const URL_SB='https://kbtsczetvfozopfebjpt.supabase.co', CLE='sb_publishable_c6Anl0leNqTGKSPadq4zYQ_lVta97jz';

const db=URL_SB.startsWith('http')?supabase.createClient(URL_SB,CLE):null;
let me=null, D={}, metric='xp', amis=false, timerSync, ready=false;
const run=async q=>{const {data,error}=await q;if(error){alert(error.message);throw error}return data};
const LIB={Pectoraux:['Développé couché','Développé incliné','Pompes','Écartés'],Dos:['Tractions','Tirage vertical','Rowing barre','Soulevé de terre'],Épaules:['Développé militaire','Élévations latérales','Oiseau'],Biceps:['Curl biceps','Curl marteau'],Triceps:['Extensions triceps','Dips'],'Avant-bras':['Flexions des poignets'],Abdominaux:['Crunch','Relevés de jambes','Gainage'],Quadriceps:['Squat','Presse à cuisses','Fentes'],'Ischio-jambiers':['Leg curl','Soulevé de terre roumain'],Fessiers:['Hip thrust','Pont fessier'],Mollets:['Mollets debout','Mollets assis']};


const baseSeances=views.seances;
views.seances=()=>baseSeances()+(edit===null?`<h2>Bibliothèque d’exercices</h2><input placeholder="Chercher un exercice ou un muscle" oninput="document.querySelectorAll('.lib').forEach(e=>e.hidden=!e.textContent.toLowerCase().includes(this.value.toLowerCase()))"><select id="cible">${S.seances.map((s,i)=>`<option value="${i}">Ajouter à : ${esc(s.nom)}</option>`).join('')}</select>`+Object.entries(LIB).flatMap(([m,l])=>l.map(n=>`<div class="c row lib"><span>${n}<div class="mu">${m}</div></span>${b('Ajouter',`addEx('${n}',this)`)}</div>`)).join(''):'');
function addEx(n,el){const s=S.seances[$('cible').value];if(!s)return;if(s.ex.some(e=>e.n===n)){el.textContent='Déjà présent';return}s.ex.push({n,s:3,r:10,w:0,rest:90});save();el.textContent='Ajouté'}

window.onSave=()=>{if(!me||!ready)return;clearTimeout(timerSync);timerSync=setTimeout(()=>db.from('saves').upsert({id:me.id,data:S}).then(),1000)};

async function pull(){
 const [p,w]=await Promise.all([run(db.from('profiles').select('*').eq('id',me.id).single()),run(db.from('wallet').select('*').eq('id',me.id).single())]);
 D.p=p;S.xp=p.xp;S.coins=w.coins;S.owned=w.owned;save();
}
async function flush(){
 for(const x of [...(S.pending||[])]){
  const {error}=await db.rpc('log_session',x);
  if(error){console.warn('Séance non synchronisée, nouvel essai plus tard',error.message);continue}
  S.pending=S.pending.filter(y=>y.cle!==x.cle);save()}
 await pull();
}
async function login(u){
 if(me?.id===u.id)return;me=u;
 const c=await run(db.from('saves').select('data').eq('id',u.id).maybeSingle());
 if(S.uid&&S.uid!==u.id)S=structuredClone(base);
 if(document.readyState!=='complete')await new Promise(r=>addEventListener('load',r));if(c?.data)fusion(c.data,u.id);
 S.uid=u.id;ready=true;save();await flush();await load();render();
}
const baseFinish=finish;
finish=function(){const L=S.live;baseFinish();if(L&&!S.live&&db){(S.pending||=[]).push({cle:L.t,titre:L.nom,sets:L.sets});save();if(me)flush()}};
const baseBuy=buy;
buy=async function(c,p){if(!me)return baseBuy(c,p);if(!S.owned.includes(c)){await run(db.rpc('buy',{item:c}));await pull()}S.accent=c;save();render()};

async function load(){
 if(!me)return;
 const f=await run(db.from('friends').select('*'));
 const ids=f.map(x=>x.a===me.id?x.b:x.a);
 const noms=Object.fromEntries((await run(db.from('profiles').select('id,pseudo').in('id',ids))).map(p=>[p.id,p.pseudo]));
 D.f=f.map(x=>({...x,id:x.a===me.id?x.b:x.a})).map(x=>({...x,nom:noms[x.id]||'Profil privé'}));
 D.recu=D.f.filter(x=>!x.ok&&x.b===me.id);
 D.top=await run(db.rpc('classement',{m:metric,amis}));
 D.fil=ids.length?await run(db.from('sessions').select('*').in('id',ids).order('le',{ascending:false}).limit(10)):[];
 D.noms=noms;
 D.users=D.p?.is_admin?await run(db.from('profiles').select('*').order('pseudo')):[];
}
async function openSocial(){tab='social';await load();render()}

views.social=()=>{
 if(!db)return '<h1>Social</h1>'+card('Ajoute l’adresse et la clé Supabase au début de social.js.');
 if(!me)return `<h1>Connexion</h1><input id="mail" type="email" placeholder="E-mail"><input id="mdp" type="password" placeholder="Mot de passe (8 caractères minimum)"><input id="pseudo" placeholder="Pseudo (pour l’inscription)"><p class="row">${b('Se connecter','auth(0)','p')}${b('Créer un compte','auth(1)')}</p>${b('Mot de passe oublié','forgot()')}`;
 const p=D.p;if(!p)return '<h1>Chargement</h1>';
 const badges=[[p.seances>=1,'Première séance'],[p.seances>=10,'10 séances'],[p.seances>=25,'25 séances'],[p.seances>=50,'50 séances'],[p.prs>=1,'Premier PR'],[p.prs>=10,'10 PR']].filter(x=>x[0]).map(x=>x[1]);
 const week=S.hist.filter(h=>h.date>=monday()).length;
 return `<h1>${esc(p.pseudo)}</h1>`+card(`<div class="mu">Badges : ${badges.join(', ')||'aucun pour l’instant'}</div><div class="mu">Défi de la semaine : ${Math.min(week,3)} / 3 séances</div><p><input id="np" value="${esc(p.pseudo)}"><label><input id="vis" type="checkbox" style="width:auto" ${p.visible?'checked':''}> Profil public</label></p>${b('Enregistrer','profil()')} ${b('Changer le mot de passe','newPass()')} ${b('Se déconnecter','logout()')}`)
 +'<h2>Amis</h2>'+card(`<div class="row"><input id="q" placeholder="Pseudo exact d’un profil public">${b('Ajouter','addFriend()')}</div>`+(D.f||[]).map(x=>`<div class="row"><span>${esc(x.nom)}${x.ok?'':x.b===me.id?' (demande reçue)':' (envoyée)'}</span>${!x.ok&&x.b===me.id?b('Accepter',`accept('${x.a}')`):''}${b(x.ok?'Retirer':x.b===me.id?'Refuser':'Annuler',`remove('${x.a}','${x.b}')`)}</div>`).join(''))
 +`<h2>Classement</h2><div class="row"><select onchange="metric=this.value;openSocial()">${[['xp','XP'],['seances','Séances'],['prs','PR'],['semaine','7 derniers jours'],['mois','30 derniers jours']].map(([v,l])=>`<option value="${v}" ${v===metric?'selected':''}>${l}</option>`).join('')}</select>${b(amis?'Entre amis':'Mondial','amis=!amis;openSocial()')}</div>`+card((D.top||[]).map((x,i)=>`<div>${['🥇','🥈','🥉'][i]||i+1+'.'} ${esc(x.pseudo)} : ${x.score}</div>`).join(''))
 +'<h2>Activité des amis</h2>'+card((D.fil||[]).map(s=>`<div>${esc(D.noms[s.id])} a terminé ${esc(s.nom)}, le ${new Date(s.le).toLocaleDateString('fr-FR')}</div>`).join('')||'Rien pour l’instant.')
 +(p.is_admin?`<h2>Administration (${D.users.length} comptes)</h2>`+D.users.map(u=>card(`<b>${esc(u.pseudo)}</b><div class="mu">${u.seances} séances${u.disabled?', bloqué':''}</div><div class="row">${b(u.disabled?'Débloquer':'Bloquer',`admin('${u.id}',${!u.disabled},0)`)}${b('+50 Coins',`admin('${u.id}',${u.disabled},50)`)}${b('−50 Coins',`admin('${u.id}',${u.disabled},-50)`)}</div>`)).join(''):'');
};
async function auth(neuf){const email=$('mail').value.trim(),password=$('mdp').value;
 const r=await run(neuf?db.auth.signUp({email,password,options:{data:{pseudo:$('pseudo').value}}}):db.auth.signInWithPassword({email,password}));
 if(!r.session)alert('Vérifie tes e-mails pour confirmer le compte.')}
async function forgot(){await run(db.auth.resetPasswordForEmail($('mail').value.trim(),{redirectTo:location.href}));alert('E-mail envoyé.')}
async function newPass(){const password=prompt('Nouveau mot de passe');if(password){await run(db.auth.updateUser({password}));alert('Mot de passe modifié.')}}
async function logout(){await run(db.from('saves').upsert({id:me.id,data:S}));ready=false;await db.auth.signOut();localStorage.removeItem(KEY);location.reload()}
async function profil(){await run(db.rpc('set_profile',{p:$('np').value,v:$('vis').checked}));await pull();openSocial()}
async function addFriend(){const u=await run(db.from('profiles').select('id').eq('pseudo',$('q').value.trim()).maybeSingle());if(!u)return alert('Aucun profil public à ce pseudo.');await run(db.from('friends').insert({a:me.id,b:u.id}));openSocial()}
async function accept(a){await run(db.from('friends').update({ok:true}).eq('a',a).eq('b',me.id));openSocial()}
async function remove(a,z){await run(db.from('friends').delete().eq('a',a).eq('b',z));openSocial()}
async function admin(cible,bloque,delta){await run(db.rpc('admin_set',{cible,bloque,delta}));openSocial()}

db?.auth.onAuthStateChange((ev,s)=>setTimeout(()=>{if(ev==='PASSWORD_RECOVERY')newPass();if(s)login(s.user)}));
render();
