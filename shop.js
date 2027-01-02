// PRYSM : couronne, cadres et citations à débloquer avec les Coins
(() => {
  const OBJETS = [
    ['couronne', 'Couronne', 500], ['cadre-or', 'Cadre doré', 300, '#e5b93c'], ['cadre-neon', 'Cadre néon', 400, '#22e0e6'],
    ['cit1', 'Une série de plus que ton excuse.', 50], ['cit2', 'Lourd aujourd’hui, fort demain.', 50],
    ['cit3', 'La régularité bat la motivation.', 50], ['cit4', 'Ton seul rival, c’est ta dernière séance.', 100],
    ['cit5', 'Construis en silence, soulève avec bruit.', 100],
  ];
  const type = (id) => (id.startsWith('cit') ? 'cit' : id.startsWith('cadre') ? 'cadre' : 'couronne');
  const deco = () => S.deco || {};

  window.equiper = async (id) => {
    const o = OBJETS.find((x) => x[0] === id);
    if (!S.owned.includes(id)) {
      if (S.coins < o[2]) return alert('Pas assez de Coins.');
      if (typeof me !== 'undefined' && me) {
        await run(db.rpc('buy', { item: id }));
        await pull();
      } else {
        S.coins -= o[2];
        S.owned = [...S.owned, id];
      }
    }
    S.deco = { ...deco(), [type(id)]: deco()[type(id)] === id ? '' : id };
    save();
    render();
  };

  function badge() {
    const d = deco();
    if (!d.cit && !d.cadre && !d.couronne) return '';
    const cadre = OBJETS.find((x) => x[0] === d.cadre)?.[3] || 'transparent';
    const cit = OBJETS.find((x) => x[0] === d.cit)?.[1];
    return card('<div style="text-align:center"><div style="font-size:24px;height:28px">' + (d.couronne ? '👑' : '') + '</div>' +
      '<div style="width:64px;height:64px;margin:auto;border-radius:50%;border:3px solid ' + cadre + ';box-shadow:0 0 14px ' + cadre + ';display:grid;place-items:center;background:#ffffff12;font-size:24px">P</div>' +
      (cit ? '<p class="mu">« ' + cit + ' »</p>' : '') + '</div>');
  }

  const boutique = views.shop;
  views.shop = () => boutique() + badge() + OBJETS.map(([id, nom, prix]) => {
    const a = S.owned.includes(id);
    const titre = type(id) === 'cit' ? (a ? '« ' + nom + ' »' : 'Citation à débloquer') : nom;
    return card('<div class="row"><b>' + titre + '</b>' + b(deco()[type(id)] === id ? 'Retirer' : a ? 'Équiper' : prix + ' Coins', "equiper('" + id + "')") + '</div>');
  }).join('');

  const afficher = render;
  render = function () {
    afficher();
    if (!S.live && (tab === 'home' || tab === 'social')) $('app').insertAdjacentHTML('afterbegin', badge());
  };
})();
