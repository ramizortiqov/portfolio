/* scenes.js — the route between two horizons, the lit chessboard, six flowers, the bouquet of light. */
(function () {
  'use strict';
  const G = window.Garden, $ = G.$, P = 'assets/images/photo/', n1 = v => Math.round(v * 10) / 10;

  /* ---------- 2 · one thread of light between two places ---------- */
  G.route = (function () {
    const make = (svg, d, id) => {
      svg.innerHTML = `<defs><filter id="${id}" x="-20%" y="-80%" width="140%" height="260%"><feGaussianBlur stdDeviation="7"/></filter></defs>
      <path class="r-glow" d="${d}" fill="none" stroke="#ffc978" stroke-width="6" stroke-opacity=".55" filter="url(#${id})"/><path class="r-line" d="${d}" fill="none" stroke="#ffe9bf" stroke-width="1.6"/>
      <g class="ends"></g><g class="r-seed"><circle r="26" fill="#ffc978" fill-opacity=".22"/><circle r="11" fill="#ffd998" fill-opacity=".5"/><circle r="4.5" fill="#fffaf0"/></g>`;
      const p = $('.r-line', svg), L = p.getTotalLength(), e = $('.ends', svg);
      [0, 1].forEach(t => { const q = p.getPointAtLength(L * t); e.innerHTML += `<g transform="translate(${n1(q.x)} ${n1(q.y)})"><circle r="16" fill="#ffc978" fill-opacity=".3"/><circle r="4" fill="#fff4dc"/></g>`; });
      return { svg, p, L };
    };
    const R = [make($('.route-wide'), 'M600 930C820 700 1360 690 1650 985', 'ga'), make($('.route-tall'), 'M400 1560C190 1420 230 1230 640 1120', 'gb')]; let tl;
    return () => {
      if (tl) tl.kill();
      const at = (r, t) => { const q = r.p.getPointAtLength(r.L * t); $('.r-seed', r.svg).setAttribute('transform', `translate(${q.x} ${q.y})`); };
      if (G.calm) { R.forEach(r => { at(r, .5); gsap.set([$('.r-glow', r.svg), $('.r-line', r.svg)], { strokeDasharray: 'none' }); }); return; }
      tl = gsap.timeline();
      R.forEach(r => {
        const o = { t: 0 }, l = [$('.r-glow', r.svg), $('.r-line', r.svg)]; at(r, 0); gsap.set(l, { strokeDasharray: r.L, strokeDashoffset: r.L });
        tl.to(l, { strokeDashoffset: 0, duration: 5, ease: 'power1.inOut' }, 1.2).to(o, { t: 1, duration: 5, ease: 'power1.inOut', onUpdate: () => at(r, o.t) }, 1.2).to(o, { t: 0, duration: 11, ease: 'sine.inOut', repeat: 40, yoyo: true, onUpdate: () => at(r, o.t) }, 7);
      });
    };
  })();

  /* ---------- 3 · five pieces, five pools of light (positions in % of the picture) ---------- */
  const HOT = { knight: [22.3, 41, 67], pawn: [32.2, 53, 75], queen: [45.1, 23, 56], bishop: [65.7, 30, 62], rook: [77.8, 41, 68] };
  const board = $('#board');
  Object.keys(HOT).forEach(k => {
    const h = HOT[k]; board.insertAdjacentHTML('beforeend', `<img class="lit" data-k="${k}" data-src="${P}chess-${k}.webp" alt=""><button class="piece" data-kind="${k}" aria-label="White ${k}" style="left:${h[0]}%;top:${h[1]}%;height:${h[2] - h[1]}%;width:10.5%"></button>`);
  });

  /* ---------- 4 · flowers ---------- */
  G.FLOWERS = [
    ['rose', 'Rose', 'I looked for a word like you. The rose spoke first.'],
    ['peony', 'Peony', 'Your tenderness makes even silence bloom.'],
    ['tulip', 'Tulip', 'Tulips open after long winters. So did I.'],
    ['lavender', 'Lavender', 'Thinking of you is my quiet.'],
    ['daisy', 'Daisy', 'I ask its petals nothing. Just smile.'],
    ['forgetmenot', 'Forget-me-not', 'You entered my thoughts without knocking.']
  ];
  $('#plates').innerHTML = G.FLOWERS.map(f => `<button class="plate" data-f="${f[0]}" aria-label="${f[1]}, still in the dark"><img data-src="${P}flower-${f[0]}.webp" alt=""><span>${f[1]}</span></button>`).join('');

  /* left%, top%, width%, focus — each photograph is one bloom of the bouquet */
  const LAY = { lavender: [-6, -2, 62, '40% 35%', -14], tulip: [48, -6, 52, '50% 44%', 10], daisy: [19, -9, 56, '50% 41%', -4], peony: [-8, 28, 72, '62% 40%', -6], forgetmenot: [46, 42, 60, '60% 50%', 8], rose: [20, 26, 76, '52% 50%', 0] };
  G.bouquet = have => Object.keys(LAY).filter(k => have.includes(k)).map(k => { const l = LAY[k]; return `<div class="bq" style="left:${l[0]}%;top:${l[1]}%;width:${l[2]}%;aspect-ratio:1;rotate:${l[4]}deg"><img src="${P}flower-${k}.webp" alt="" style="object-position:${l[3]}"></div>`; }).join('');

  $('#pressed').innerHTML = `<img data-src="${P}flower-forgetmenot.webp" alt="">`;
  G.nightProps = () => { $('#night-bouquet').innerHTML = G.bouquet(G.memory.flowers); };
})();
