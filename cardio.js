// PRYSM : cardio en fin de séance
(() => {
  const en = () => S.live && !S.live.warm && S.live.ex[S.live.i].cardio;
  const lancer = start;
  start = function (i) {
    lancer(i);
    document.body.insertAdjacentHTML('beforeend', '<div id="qc" style="position:fixed;inset:0;z-index:50;background:#000a;display:grid;place-items:center;padding:24px">' +
      card('<h2>Allez-vous faire du cardio ?</h2><p class="row">' + b('Non', 'choixCardio(0)') + b('Oui', 'choixCardio(1)', 'p') + '</p>') + '</div>');
  };
  window.choixCardio = (oui) => {
    $('qc').remove();
    if (oui) { S.live.ex.push({ n: 'Cardio', s: 1, r: 0, w: 0, rest: 0, cardio: true }); save(); render(); }
  };
  const valider = valid;
  valid = function () {
    if (!en()) return valider();
    const w = parseFloat($('w').value), r = parseFloat($('r').value);
    if (!(w > 0 && r > 0)) return alert('Vérifie la vitesse et la distance.');
    S.live.sets.push({ ex: 'Cardio', w, r, cardio: true });
    delete S.live.draft;
    timer(0);
  };
  const afficher = render;
  render = function () {
    afficher();
    if (en()) {
      $('w').parentNode.firstChild.textContent = 'Vitesse (km/h)';
      $('r').parentNode.firstChild.textContent = 'Distance (km)';
      $('r').step = '0.01';
      $('r').min = 0;
      if (!+$('r').value) $('r').value = '';
      if (!+$('w').value) $('w').value = '';
      const c = $('w').closest('.c');
      c.querySelector('button').textContent = 'Valider le cardio';
      c.querySelectorAll('div.mu').forEach((d) => (d.textContent = d.textContent.replace(/: ([\d.]+) kg × ([\d.]+)/, ': $2 km à $1 km/h')));
    }
    if (!S.live && tab === 'hist') {
      const l = S.hist.filter((h) => h.cardio).reverse();
      if (l.length) $('app').insertAdjacentHTML('beforeend', card('<b>Cardio : ' + +l.flatMap((h) => h.cardio).reduce((a, c) => a + c[0], 0).toFixed(2) + ' km au total</b>' +
        l.slice(0, 15).map((h) => h.cardio.map(([km, v]) => '<div class="line"><span>' + new Date(h.date).toLocaleDateString('fr-FR') + ' · ' + esc(h.nom) + '</span><span class="mu">' + km + ' km à ' + v + ' km/h</span></div>').join('')).join('')));
    }
  };
  const terminer = finish;
  finish = function () {
    const L = S.live;
    const cardio = L?.sets.filter((x) => x.cardio) || [];
    if (!cardio.length) return terminer();
    const muscu = L.sets.filter((x) => !x.cardio);
    if (!muscu.length) return alert('Valide au moins une série de musculation.');
    L.sets = muscu;
    terminer();
    S.hist.at(-1).cardio = cardio.map((x) => [x.r, x.w]);
    save();
    $('app').insertAdjacentHTML('beforeend', card(cardio.map((x) => 'Cardio : ' + x.r + ' km à ' + x.w + ' km/h').join('<br>')));
  };
})();
