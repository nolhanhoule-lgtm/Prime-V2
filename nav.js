// PRYSM : 4 onglets en bas, le reste en sous-onglets
(() => {
  const css = document.createElement('style');
  css.textContent =
    'main{padding-bottom:180px}.sous{display:flex;gap:6px;margin-bottom:16px;overflow-x:auto}.sous button{flex:1;padding:8px 10px;font-size:14px;white-space:nowrap}.sous .on{background:var(--ac);color:#fff}';
  document.head.append(css);

  const ONGLETS = [
    ['Accueil', [['home', 'Accueil']]],
    ['Séances', [['seances', 'Séances'], ['plan', 'Planning']]],
    ['Nutrition', [['nutri', 'Nutrition']]],
    ['Progrès', [['prog', 'Courbes'], ['hist', 'Historique'], ['rank', 'Rang']]],
    ['Compte', [['social', 'Profil'], ['shop', 'Boutique']]],
  ];
  const ICONES = [
    'M3 11l9-8 9 8v10h-6v-6H9v6H3z',
    'M3 9v6M6 6v12M18 6v12M21 9v6M6 12h12',
    'M6 3v8a3 3 0 006 0V3M9 3v18M18 3c-3 2-3 9 0 10v8',
    'M3 17l6-6 4 4 8-9',
    'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c1-5 15-5 16 0',
  ];
  window.ouvrir = (t) => (t === 'social' ? compte() : go(t));

  const afficher = render;
  render = function () {
    afficher();
    if (S.live) return;
    const groupe = ONGLETS.find(([, pages]) => pages.some(([k]) => k === tab));
    const demandes = typeof D !== 'undefined' && D.recu?.length ? ' (' + D.recu.length + ')' : '';
    $('nav').innerHTML = ONGLETS.map(([nom, pages], i) =>
      b('<svg viewBox="0 0 24 24"><path d="' + ICONES[i] + '"/></svg>' + nom + (nom === 'Compte' ? demandes : ''),
        "ouvrir('" + pages[0][0] + "')", groupe?.[0] === nom ? 'on' : '')).join('');
    if (tab === 'home') $('app').querySelector('h1')?.remove(); // le logo affiche déjà PRYSM
    if (groupe && groupe[1].length > 1 && edit === null)
      $('app').insertAdjacentHTML('afterbegin', '<div class="sous">' +
        groupe[1].map(([k, l]) => b(l, "ouvrir('" + k + "')", k === tab ? 'on' : '')).join('') + '</div>');
  };
  render();
})();
