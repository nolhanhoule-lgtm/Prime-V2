const key=d=>new Date(d).toLocaleDateString('sv');
function days(){
 if(!S.days){S.days=[...new Set([...S.hist.map(h=>h.date),...Object.values(S.prog||{}).flat().map(p=>p[0])].map(key))].sort()}
 return new Set(S.days)}
const conf=()=>S.widget||={on:true,n:30,body:true};
const back=n=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-n);return key(d)};
function streak(){const set=days();let i=set.has(back(0))?0:1,n=0;while(set.has(back(i++)))n++;return n}
function setW(k,v){conf()[k]=v;save();render()}
function widget(home){const c=conf(),set=days(),r=rank(S.xp),n=streak();
 const opts='<details><summary>Personnaliser</summary><label><input type="checkbox" style="width:auto;min-height:0" '+(c.on?'checked':'')+' onchange="setW(\'on\',this.checked)"> Afficher sur le profil</label><br><label><input type="checkbox" style="width:auto;min-height:0" '+(c.home?'checked':'')+' onchange="setW(\'home\',this.checked)"> Afficher sur l’accueil</label><br><label><input type="checkbox" style="width:auto;min-height:0" '+(c.body?'checked':'')+' onchange="setW(\'body\',this.checked)"> Afficher le corps</label><select onchange="setW(\'n\',+this.value)">'+[14,30,90,365].map(v=>'<option value="'+v+'" '+(v===c.n?'selected':'')+'>'+v+' derniers jours</option>').join('')+'</select></details>';
 if(!home&&!c.on)return card(opts);
 const cells=Array.from({length:c.n},(_,i)=>{const d=back(c.n-1-i),ok=set.has(d),text=new Date(d+'T12:00').toLocaleDateString('fr-FR')+(ok?' : séance faite':' : pas de séance');return '<i class="'+(ok?'on ':'')+(i===c.n-1?'now':'')+'" title="'+text+'"></i>'}).join('');
 return '<div class="c reg" style="--rk:'+esc(r.couleur)+'">'+(c.body?'<div class="body">'+figure(FRONT,'Muscles de face')+figure(BACK,'Muscles de dos')+'</div>':'')
 +'<div class="line"><div><b style="color:var(--rk);font-size:24px">'+esc(r.ico)+' '+esc(r.nom)+'</b><div class="mu">Rank '+(list().indexOf(r)+1)+' sur '+list().length+', '+S.xp+' XP</div></div><div class="center"><b style="font-size:28px">🔥 '+n+'</b><div class="mu">'+(n>1?'jours':'jour')+' d’affilée</div></div></div>'
 +'<div class="cells" role="img" aria-label="'+n+' jours d’affilée">'+cells+'</div><div class="line mu"><span>Il y a '+(c.n-1)+' jours</span><span>Aujourd’hui</span></div>'+opts+'</div>'}

finish=(old=>function(){const L=S.live;days();old();if(L&&!S.live){const t=key(Date.now());if(!S.days.includes(t))S.days=[...S.days,t].slice(-400);save();$('app').insertAdjacentHTML('beforeend',widget())}})(finish);

views.social=(old=>()=>{const h=old(),w=widget();return h.includes('id="mdp"')?h+'<p id="msg" role="alert"></p>'+w:h.replace('</h1>','</h1>'+w)})(views.social);

const ERR=[[/signups? (are|is) disabled|signups not allowed/i,'Les inscriptions sont fermées pour le moment. Préviens l’administrateur.'],[/invalid login/i,'E-mail ou mot de passe incorrect.'],[/already registered/i,'Un compte existe déjà avec cet e-mail.'],[/not confirmed/i,'Confirme d’abord ton e-mail (regarde les indésirables).'],[/rate limit|seconds/i,'Trop d’essais. Attends un peu puis réessaie.'],[/valid.*email|email.*invalid/i,'Cette adresse e-mail n’est pas valide.'],[/fetch|network/i,'Pas de connexion au serveur.']];
auth=async function(neuf){const out=$('msg'),say=t=>out.textContent=t,email=$('mail').value.trim(),password=$('mdp').value;
 if(!email||!password)return say('Saisis ton e-mail et ton mot de passe.');
 if(neuf&&password.length<8)return say('Choisis un mot de passe d’au moins 8 caractères.');
 say('Un instant…');
 const {data,error}=await db.auth[neuf?'signUp':'signInWithPassword'](neuf?{email,password,options:{data:{pseudo:$('pseudo').value}}}:{email,password});
 if(error)return say(ERR.find(([re])=>re.test(error.message))?.[1]||'Erreur : '+error.message);
 say(data.session?'Connecté.':'Compte créé. Confirme ton adresse depuis l’e-mail reçu.')};
views.home=(old=>()=>old()+(conf().home?widget(true):''))(views.home);
render();
