const defWarm=ex=>['5 min de cardio léger','Rotations des épaules, hanches et chevilles (10 de chaque)','2 séries légères de '+(ex||'ton premier exercice')+' (10 puis 5 répétitions)'].join('\n');

const editView=views.seances;
views.seances=()=>{const h=editView();if(edit===null)return h;const x=S.seances[edit];
 return h.replace('<div id="rows">','<div class="ex"><b>Échauffement</b><div class="mu">Une étape par ligne. Laisse vide pour ne pas en avoir.</div><textarea id="warm" rows="5">'+esc(x?.warm??defWarm(x?.ex[0]?.n))+'</textarea></div><div id="rows">').replaceAll('closest(\'.ex\')','closest(\'#rows>.ex\')')};

saveSeance=(old=>function(){const txt=$('warm').value.trim(),i=edit;old();
 if(edit===null){(S.seances[i]||S.seances.at(-1)).warm=txt;save()}})(saveSeance);

start=(old=>function(i){old(i);S.live.warmup=S.seances[i].warm;save();render()})(start);

focus=(old=>function(){const L=S.live;if(!L.warm)return old();
 const steps=(L.warmup??defWarm(L.ex[0].n)).split('\n').filter(t=>t.trim());
 return '<h1>Échauffement</h1><p class="mu">Pour '+esc(L.nom)+'</p>'+steps.map(t=>card('<label><input type="checkbox" style="width:auto;min-height:0"> '+esc(t)+'</label>')).join('')+b('Passer aux séries','S.live.warm=false;save();render()','p')+' '+b('Abandonner','quit(this)')})(focus);
render();
