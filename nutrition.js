// PRYSM : suivi des calories (données dans S.nut, donc sauvegardées avec le compte)
(() => {
  const CATS = ['Petit-déjeuner', 'Déjeuner', 'Collation', 'Dîner'];
  // [kcal pour 100 g, poids d'une portion en g] : valeurs moyennes indicatives
  const ALIMENTS = { 'Riz cuit': [130, 180], 'Pâtes cuites': [150, 200], 'Pain': [265, 50], 'Flocons d’avoine': [370, 50], 'Pomme de terre cuite': [85, 200], 'Blanc de poulet': [150, 120], 'Steak haché 5 %': [140, 100], 'Saumon': [200, 120], 'Thon au naturel': [110, 100], 'Œuf': [145, 55], 'Lait demi-écrémé': [46, 200], 'Yaourt nature': [60, 125], 'Fromage blanc': [75, 100], 'Emmental': [370, 30], 'Banane': [90, 120], 'Pomme': [52, 150], 'Légumes verts': [30, 200], 'Huile d’olive': [900, 10], 'Beurre': [745, 10], 'Amandes': [600, 30], 'Chocolat noir': [570, 20], 'Pizza': [260, 300], 'Frites': [300, 150], 'Whey': [390, 30] };
  let jour = null;
  const N = () => (S.nut ||= { goal: 0, days: {} });
  const date = () => jour || key(Date.now());
  const items = (d) => N().days[d]?.items || [];
  const total = (d) => Math.round(items(d).reduce((a, x) => a + x.k, 0));
  const ecrire = (d, l) => { N().days[d] = { t: Date.now(), items: l }; save(); render(); };
  const connu = (nom) => {
    const a = Object.entries(ALIMENTS).find(([n]) => n.toLowerCase() === nom.trim().toLowerCase());
    return a?.[1];
  };

  window.nutGoal = (v) => { N().goal = Math.max(0, Math.round(+v) || 0); save(); render(); };
  window.nutJour = (d) => { jour = d && d !== key(Date.now()) ? d : null; render(); };
  window.nutCalc = () => {
    const a = connu($('nn').value), q = +$('nq').value;
    if (a && q > 0) $('nk').value = Math.round((a[0] * q * ($('nu').value === 'g' ? 1 : a[1])) / 100);
  };
  window.nutAdd = () => {
    const n = $('nn').value.trim(), q = +$('nq').value, k = +$('nk').value;
    if (!n || !(q > 0) || $('nk').value === '' || !(k >= 0)) return alert('Renseigne le nom, la quantité et les calories.');
    ecrire(date(), [...items(date()), { id: Date.now(), c: $('nc').value, n, q, u: $('nu').value, k }]);
  };
  window.nutDel = (id) => ecrire(date(), items(date()).filter((x) => x.id !== id));

  function cercle(eaten, goal) {
    const over = goal && eaten > goal, ok = goal && eaten >= goal && !over;
    const couleur = over ? '#ff453a' : ok ? '#30d158' : 'var(--ac)';
    const C = 2 * Math.PI * 90, p = goal ? Math.min(1, eaten / goal) : 0;
    const txt = (y, s, t, f = 'currentColor') => '<text x="100" y="' + y + '" text-anchor="middle" font-size="' + s + '" fill="' + f + '">' + t + '</text>';
    return '<svg viewBox="0 0 200 200" style="width:100%;max-width:280px;display:block;margin:auto" role="img" aria-label="' + eaten + ' kcal sur ' + goal + '">' +
      '<circle cx="100" cy="100" r="90" fill="none" stroke="#ffffff1a" stroke-width="12"/>' +
      (p ? '<circle cx="100" cy="100" r="90" fill="none" stroke="' + couleur + '" stroke-width="12" stroke-linecap="round" transform="rotate(-90 100 100)" stroke-dasharray="' + C * p + ' ' + C + '" style="transition:stroke-dasharray .4s"/>' : '') +
      txt(92, 36, eaten) + txt(112, 12, goal ? 'sur ' + goal + ' kcal' : 'kcal consommées') +
      (goal ? txt(136, 13, over ? 'Dépassé de ' + (eaten - goal) : ok ? 'Objectif atteint' : 'Restantes : ' + (goal - eaten), couleur) : '') + '</svg>';
  }

  views.nutri = () => {
    const d = date(), goal = N().goal;
    const sept = [6, 5, 4, 3, 2, 1, 0].map((i) => { const x = new Date(); x.setHours(12); x.setDate(x.getDate() - i); return [x, total(key(x.getTime()))]; });
    const saisis = sept.filter((x) => x[1]);
    const moy = saisis.length ? Math.round(saisis.reduce((a, x) => a + x[1], 0) / saisis.length) : 0;
    const max = Math.max(goal, ...sept.map((x) => x[1]), 1);
    return '<h1>Nutrition</h1><input type="date" aria-label="Jour affiché" value="' + d + '" max="' + key(Date.now()) + '" onchange="nutJour(this.value)">' +
      card(cercle(total(d), goal)) +
      card('<label>Objectif quotidien (kcal)<input type="number" min="0" inputmode="numeric" value="' + (goal || '') + '" placeholder="À toi de choisir" onchange="nutGoal(this.value)"></label>') +
      card('<b>Ajouter un aliment</b><select id="nc" aria-label="Repas">' + CATS.map((c) => '<option>' + c + '</option>').join('') + '</select>' +
        '<input id="nn" list="alim" placeholder="Aliment ou plat" aria-label="Aliment" oninput="nutCalc()"><datalist id="alim">' + Object.keys(ALIMENTS).map((n) => '<option value="' + n + '">').join('') + '</datalist>' +
        '<div class="row"><input id="nq" type="number" min="0" inputmode="decimal" placeholder="Quantité" aria-label="Quantité" oninput="nutCalc()"><select id="nu" aria-label="Unité" onchange="nutCalc()"><option value="g">grammes</option><option value="p">portions</option></select></div>' +
        '<input id="nk" type="number" min="0" inputmode="numeric" placeholder="Calories (kcal)" aria-label="Calories"><p>' + b('Ajouter', 'nutAdd()', 'p') + '</p>') +
      CATS.map((c) => { const l = items(d).filter((x) => x.c === c); return l.length ? card('<b>' + c + '</b>' + l.map((x) => '<div class="line"><span>' + esc(x.n) + ' <span class="mu">' + x.q + (x.u === 'g' ? ' g' : ' portion(s)') + '</span></span><span>' + x.k + ' kcal ' + b('×', 'nutDel(' + x.id + ')') + '</span></div>').join('')) : ''; }).join('') +
      card('<b>7 derniers jours</b><div class="mu">Moyenne : ' + moy + ' kcal' + (goal && moy ? ' (' + (moy > goal ? '+' : '') + (moy - goal) + ' vs objectif)' : '') + '</div>' +
        sept.map(([x, k]) => '<div class="line" onclick="nutJour(\'' + key(x.getTime()) + '\')"><span>' + x.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric' }) + '</span><span>' + k + ' kcal</span></div><progress max="' + max + '" value="' + k + '"></progress>').join('')) +
      card('<b>Historique</b>' + (Object.keys(N().days).filter((x) => total(x)).sort().reverse().slice(0, 60).map((x) => '<div class="line" onclick="nutJour(\'' + x + '\')"><span>' + x.split('-').reverse().join('/') + '</span><span class="mu">' + total(x) + (goal ? ' / ' + goal : '') + ' kcal</span></div>').join('') || '<div class="mu">Aucun jour enregistré</div>'));
  };

  const unir = fusion;
  window.fusion = (cloud, uid) => {
    const a = S.nut, c = cloud.nut;
    unir(cloud, uid);
    if (!a && !c) return;
    const days = { ...a?.days };
    Object.entries(c?.days || {}).forEach(([d, v]) => { if (!days[d] || v.t > days[d].t) days[d] = v; });
    S.nut = { goal: S.nut?.goal || c?.goal || a?.goal || 0, days };
  };
})();
