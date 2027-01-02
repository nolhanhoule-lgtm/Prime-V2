(()=>{
const before=render;
const group=els=>{if(!els.length)return;const g=document.createElement('div');g.className='group';els[0].before(g);g.append(...els)};
render=function(){
 before();
 if(S.accent==='#e8380d')document.documentElement.style.setProperty('--ac','var(--tx)');
 if(S.live)return;
 const app=document.getElementById('app');
 if(tab==='plan')group([...app.querySelectorAll('.c')]);
 if(tab==='seances'){
  const cards=[...app.querySelectorAll('.c:not(.lib)')];
  cards.forEach(c=>{const row=c.querySelector('p.row');if(!row)return;
   const [play,...others]=row.children;play.textContent='▶';play.className='play';play.setAttribute('aria-label','Commencer');
   const d=document.createElement('details');d.innerHTML='<summary>Options</summary><p class="row"></p>';d.lastChild.append(...others);
   c.classList.add('item');c.append(play,d);row.remove()});
  group(cards);group([...app.querySelectorAll('.lib')]);
 }
};
views.home=()=>{
 const week=S.hist.filter(h=>h.date>=monday()),goal=Object.values(S.plan).filter(Boolean).length||3,today=(new Date().getDay()+6)%7;
 const done=new Set(week.map(h=>(new Date(h.date).getDay()+6)%7));
 const i=S.seances.findIndex(x=>x.id===S.plan[today]),x=S.seances[i];
 let on=false;try{on=!!me}catch(e){}
 return '<div class="mu">'+new Date().toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})+'</div><h1>PRYSM</h1>'
 +'<div class="hero">'+week.length+'<small> / '+goal+' séances</small></div><div class="days">'+J.map((j,d)=>'<span class="'+(done.has(d)?'done':'')+(d===today?' today':'')+'"><i></i>'+j[0]+'</span>').join('')+'</div>'
 +card('<div class="mu">Aujourd’hui</div><h2 style="margin:2px 0 8px">'+(x?esc(x.nom):'Repos')+'</h2>'+(x?x.ex.map(e=>'<div class="line"><span>'+esc(e.n)+'</span><span class="mu">'+e.s+' × '+e.r+'</span></div>').join(''):'<div class="mu">Aucune séance prévue</div>')+'<p>'+(x?b('Commencer','start('+i+')','p'):b('Choisir une séance',"go('seances')",'p'))+'</p>')
 +card('<div class="line"><span>Niveau '+(Math.floor(S.xp/500)+1)+'</span><span class="mu">'+S.coins+' Coins</span></div><progress max="500" value="'+(S.xp%500)+'"></progress>')
 +(on?'':b('Se connecter pour sauvegarder','compte()'));
};
render();
})();
