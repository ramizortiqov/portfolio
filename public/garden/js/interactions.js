/* interactions.js — chess words, flowers and bouquet, and the things that are hidden. */
(function () {
  'use strict';
  const G = window.Garden, $ = G.$, M = G.memory;

  /* ---------- chess: the light moves to the piece you touch ---------- */
  const SAID = {
    pawn: 'One small step toward you takes all my courage.',
    knight: 'You came the way a knight moves: from where I was not looking.',
    bishop: 'Every long line leads to you.',
    rook: 'Some things I would rather guard than win.',
    queen: 'When she moves, the whole board holds its breath.'
  };
  const word = $('#piece-word');
  G.$$('.piece').forEach(p => p.addEventListener('click', () => {
    const k = p.dataset.kind; p.classList.add('read');
    G.$$('.board .lit').forEach(i => i.classList.toggle('on', i.dataset.k === k));
    word.innerHTML = `<h3>${k[0].toUpperCase() + k.slice(1)}</h3><p class="said">${SAID[k]}</p>`;
    if (G.calm) return;
    gsap.fromTo(word.children, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 1.3, stagger: .2, delay: .3, ease: 'power2.out' });
    if (k === 'queen') { const b = p.getBoundingClientRect(); G.air.burst(b.left + b.width / 2, b.top + b.height * .2, 20, 230); }
  }));
  $('#hidden-star').onclick = () => G.whisper('One star stayed to watch you play.');

  /* ---------- flowers ---------- */
  const say = $('#feeling-word'), N = G.FLOWERS.length;
  function tally() { const n = M.flowers.length; $('#gather-count').textContent = n === N ? 'See your bouquet' : n ? n + ' of 6, see bouquet' : '0 of 6'; $('#open-bouquet').disabled = !n; }
  function openFlower(b, quiet) {
    const f = G.FLOWERS.find(x => x[0] === b.dataset.f); b.classList.add('open'); b.setAttribute('aria-label', f[1]); if (quiet) return;
    G.$$('.plate').forEach(p => p.classList.toggle('now', p === b)); say.textContent = f[2]; if (!G.calm) gsap.fromTo(say, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 1.5, ease: 'power2.out' });
    if (!M.flowers.includes(f[0])) { M.flowers.push(f[0]); G.remember(); tally(); }
    if (M.flowers.length === N && !M.shown) { M.shown = 1; G.remember(); gsap.delayedCall(G.calm ? .1 : 5.5, () => { if (G.at === 4 && !document.querySelector('dialog[open]')) showBouquet(); }); }
  }
  function showBouquet() {
    $('#bouquet-body').innerHTML = G.bouquet(M.flowers); $('#bouquet-line').textContent = M.flowers.length === N ? 'All six, and you are still the loveliest.' : 'Yours, so far.';
    G.open($('#bouquet-dialog')); if (!G.calm) gsap.from('#bouquet-body .bq', { opacity: 0, scale: .8, duration: 2, stagger: .28, ease: 'power2.out' });
  }
  $('#open-bouquet').onclick = showBouquet;
  G.$$('.plate').forEach(b => { b.addEventListener('click', () => openFlower(b)); if (M.flowers.includes(b.dataset.f)) openFlower(b, true); }); tally();

  /* ---------- the secret letter ---------- */
  $('#envelope').onclick = () => {
    const L = LETTER, body = $('#letter-body'); body.innerHTML = ''; const all = [L.greeting].concat(L.paragraphs || [], L.signature).filter(Boolean);
    if (!all.length) all.push('This page is still waiting for its words.');
    all.forEach(t => { const p = document.createElement('p'); p.dir = 'auto'; p.textContent = t; body.appendChild(p); }); body.toggleAttribute('data-long', all.join('').length > 420);
    G.open($('#letter')); if (!G.calm) gsap.from(body.children, { opacity: 0, y: 6, duration: 1.1, stagger: .35, delay: .35 });
  };

  /* ---------- pressed flower, folded note, golden spark ---------- */
  const note = (html) => { $('#note-body').innerHTML = html; G.open($('#note')); };
  $('#pressed').onclick = () => note('<img src="assets/images/photo/flower-forgetmenot.webp" alt="Forget-me-nots"><p>So this page never forgets you.</p>');
  $('#folded-note').onclick = () => note('<p dir="rtl" lang="ar-DZ" style="font-size:2rem">راكي في بالي</p><p>Someone far away is smiling.</p>');
  $('#spark').onclick = () => { const back = M.flowers.length < N; G.go(back ? 4 : 7); G.whisper(back ? 'The light leads back to the flowers. Some are still waiting for you.' : 'The light knows the way.'); };

  /* ---------- the golden light ---------- */
  const bf = $('#butterfly'); let plan, away;
  const hide = () => { clearTimeout(away); gsap.killTweensOf(bf); bf.hidden = true; };
  G.butterfly = ch => {
    clearTimeout(plan); hide(); if (M.wings >= 3 || ch === 1) return;
    plan = setTimeout(function land() {
      if (document.querySelector('dialog[open]')) { plan = setTimeout(land, 6000); return; }
      const W = innerWidth, H = innerHeight, left = Math.random() < .5, x = left ? W * .06 : W * .94 - 54, y = H * (.2 + Math.random() * .16); bf.hidden = false;
      if (G.calm) { gsap.set(bf, { x, y, opacity: 1 }); return; }
      gsap.set(bf, { x: left ? -60 : W + 20, y: y + 90, opacity: 1 });
      gsap.timeline().to(bf, { x, duration: 3.4, ease: 'sine.out' }, 0).to(bf, { y, duration: 3.4, ease: 'sine.inOut' }, 0).to(bf, { y: y - 14, x: x + (left ? 12 : -12), duration: 2.4, ease: 'sine.inOut', yoyo: true, repeat: 5 });
      away = setTimeout(() => gsap.to(bf, { y: -80, x: x + (left ? 160 : -160), duration: 3, ease: 'sine.in', onComplete: hide }), 16000);
    }, G.calm ? 1500 : 5000 + Math.random() * 5000);
  };
  bf.onclick = () => {
    M.wings++; G.remember(); clearTimeout(away); gsap.killTweensOf(bf); const r = bf.getBoundingClientRect(); G.air.burst(r.left + 27, r.top + 27, 5, 60);
    if (M.wings >= 3) G.whisper('You found the light three times. يعطيك الصحة', 8000); else G.whisper(M.wings === 1 ? 'It will be back.' : 'Once more.', 3600);
    if (G.calm) hide(); else gsap.to(bf, { y: -90, x: '+=' + (r.left < innerWidth / 2 ? 220 : -220), duration: 2.2, ease: 'sine.in', onComplete: hide });
  };
})();
