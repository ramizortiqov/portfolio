/* main.js — moving between the seven chapters. */
(function () {
  'use strict';
  const G = window.Garden, $ = G.$, $$ = G.$$, S = $$('.scene'), N = S.length;
  const AIR = ['', 'petals', 'motes', 'dust', 'none', 'none', 'none', 'motes'];
  G.at = 0; let moving = false, tl, endTl;

  /* pictures load one chapter ahead */
  function wake(n) { const s = S[n - 1]; if (!s || s.awake) return; s.awake = 1; $$('[data-srcset]', s).forEach(i => { i.srcset = i.dataset.srcset; }); $$('[data-src]', s).forEach(i => { i.src = i.dataset.src; }); }

  /* menu + progress */
  $('#menu-list').innerHTML = S.map((s, i) => `<li><button data-go="${i + 1}"><span>${i + 1}</span>${s.dataset.title}</button></li>`).join('');
  $('#buds').innerHTML = S.map(() => '<li></li>').join('');
  $('#menu-btn').onclick = () => { $$('#menu-list button').forEach((b, i) => i + 1 === G.at ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')); G.open($('#menu')); };
  $('#menu-btn').setAttribute('aria-label', 'Chapters and settings');
  $('#menu-list').onclick = e => { const b = e.target.closest('[data-go]'); if (b) { $('#menu').close(); G.go(+b.dataset.go); } };
  const still = $('#still'), showStill = () => { still.setAttribute('aria-pressed', G.calm); still.textContent = 'Calm mode: ' + (G.calm ? 'on' : 'off'); };
  still.onclick = () => { G.setCalm(!G.calm); G.memory.calm = G.calm; G.remember(); showStill(); if (G.at) enterScene(G.at); }; showStill();

  /* what happens when a chapter opens */
  function enterScene(n) {
    G.air.set(AIR[n]); G.butterfly(n);
    if (endTl) { endTl.kill(); endTl = null; }
    if (n === 4) $$('.plate.now').forEach(p => p.classList.remove('now'));
    if (n === 2) G.route();
    if (n === 5) G.sketchbook.enter();
    if (n === 6 && !G.calm) gsap.from('.polaroid', { y: 46, opacity: 0, duration: 1, stagger: .13, ease: 'power3.out', clearProps: 'transform,opacity' });
    if (n === 7) ending();
  }

  G.go = function (n) {
    n = Math.max(1, Math.min(N, n)); if (moving || n === G.at) return;
    const from = S[G.at - 1], to = S[n - 1], fwd = n > G.at; wake(n); wake(n + 1);
    $('#whisper').classList.remove('on');
    G.at = n; document.body.dataset.chapter = n; const sc = $('.scroller', to); if (sc) sc.scrollTop = 0;
    $('#where-title').textContent = to.dataset.title; $$('#buds li').forEach((b, i) => { b.className = i + 1 === n ? 'now' : i + 1 < n ? 'past' : ''; });
    $('#prev').disabled = n === 1; $('#next').disabled = n === N;
    try { history.replaceState(null, '', '#chapter-' + n); } catch (e) { /* fine */ }
    document.title = to.dataset.title + ' · The Garden Between Us';
    S.forEach(s => { s.inert = s !== to; });
    const done = () => { moving = false; if (from) { from.classList.remove('on'); gsap.set(from, { clearProps: 'all' }); } gsap.set(to, { clearProps: 'all' }); };
    to.classList.add('on'); enterScene(n);
    if (from) $('h1,h2', to).focus({ preventScroll: true });
    if (!from || G.calm) return done();
    moving = true; tl = gsap.timeline({ onComplete: done });
    /* the camera walks forward (or steps back) */
    gsap.set(to, { zIndex: fwd ? 1 : 3 }); gsap.set(from, { zIndex: fwd ? 3 : 1 });
    if (fwd) tl.fromTo(to, { scale: .94, opacity: 1 }, { scale: 1, duration: 1.25, ease: 'power2.out' }, 0).to(from, { scale: 1.16, opacity: 0, duration: 1.05, ease: 'power2.in' }, 0);
    else tl.fromTo(to, { scale: 1.12, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.1, ease: 'power2.out' }, 0).to(from, { scale: .95, duration: 1.1, ease: 'power2.out' }, 0);
  };
  $('#prev').onclick = () => G.go(G.at - 1); $('#next').onclick = () => G.go(G.at + 1);

  /* into the garden: the camera leans toward the rose until everything is dark */
  function through() {
    if (moving || G.at !== 1) return; if (G.calm) return G.go(2);
    moving = true; wake(2); G.air.wind(4); G.air.burst(innerWidth * .6, innerHeight * .4, 22, 300); const tall = innerWidth / innerHeight < .8;
    gsap.timeline({ onComplete() { moving = false; const keep = G.calm; G.calm = true; G.go(2); G.calm = keep; G.setCalm(keep); enterScene(2);
      gsap.set(['.hero', '.invite', '.vol-note'], { clearProps: 'all' }); gsap.to('#veil', { opacity: 0, duration: 2.2, ease: 'power1.out' }); gsap.fromTo('.sky-text > *', { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 1.8, stagger: .5, delay: .9, ease: 'power2.out' }); } })
      .to('.invite, .vol-note', { opacity: 0, duration: 1, ease: 'power1.in' }, 0)
      .to('.hero', { scale: 3.1, transformOrigin: tall ? '48% 41%' : '58% 50%', duration: 3.1, ease: 'power2.in' }, .1)
      .to('#veil', { opacity: 1, duration: 1.3, ease: 'power1.in' }, 1.9);
  }
  $('#enter').onclick = through;
  const next = () => G.at === 1 ? through() : G.go(G.at + 1);

  /* ---------- the ending ---------- */
  const L = $$('#ending-lines p'), main = $('#ending-main'), last = $('#ending-last'), skip = $('#skip'), roses = $('#final-roses'), props = $('.night-props');
  function ending() {
    G.nightProps(); gsap.killTweensOf([main, last, roses, props, ...main.children, ...last.children]);
    gsap.set(L, { opacity: 0, y: 0 }); gsap.set([main, last], { visibility: 'hidden', opacity: 1 }); gsap.set([...main.children, ...last.children], { opacity: 1, y: 0 }); gsap.set(roses, { opacity: 0, y: 60 }); gsap.set(props, { opacity: 1 });
    skip.hidden = false; skip.textContent = 'Skip ahead';
    if (G.calm) return endCalm();
    endTl = gsap.timeline({ onComplete: showMain }); const hold = [2.6, 3, 4.8, 4];
    L.forEach((p, i) => endTl.fromTo(p, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 1.7, ease: 'power2.out' }, i ? '+=.25' : 1.2).to(p, { opacity: 0, duration: 1.2, ease: 'power1.in' }, '+=' + hold[i]));
  }
  /* calm mode: one line at a time, turned by the visitor */
  let line = 0; function endCalm() { line = 0; gsap.set(L[0], { opacity: 1 }); skip.textContent = 'Next line'; }
  skip.onclick = () => { if (G.calm && line < L.length - 1) { gsap.set(L[line++], { opacity: 0 }); gsap.set(L[line], { opacity: 1 }); return; } if (endTl) { endTl.kill(); endTl = null; } showMain(); };
  function showMain() { skip.hidden = true; const d = G.calm ? 0 : 1; gsap.to(L, { opacity: 0, duration: .5 * d }); gsap.set(main, { visibility: 'visible' }); if (d) gsap.fromTo(main.children, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 2, stagger: .8, delay: .5, ease: 'power2.out' }); }
  $('#bloom').onclick = () => {
    if (G.calm) { gsap.set(main, { visibility: 'hidden' }); gsap.set(last, { visibility: 'visible' }); gsap.set(roses, { opacity: 1, y: 0 }); gsap.set(props, { opacity: 0 }); $('#again').focus(); return; }
    G.air.burst(innerWidth / 2, innerHeight * .45, 34, 340);
    endTl = gsap.timeline().to(main, { opacity: 0, duration: 1.2 }).set(main, { visibility: 'hidden' })
      .to(props, { opacity: 0, duration: 2 }, .2).to(roses, { opacity: 1, y: 0, duration: 5, ease: 'power2.out' }, .9)
      .set(last, { visibility: 'visible' }, 3).fromTo(last.children, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 2.4, stagger: 2, ease: 'power1.out' }, 3);
  };
  $('#again').onclick = () => G.go(1);

  /* ---------- keys, swipe, wheel ---------- */
  addEventListener('keydown', e => { if ($('dialog[open]') || e.altKey || e.ctrlKey || e.metaKey || e.target.type === 'range') return; if (e.key === 'ArrowRight' || e.key === 'PageDown') next(); if (e.key === 'ArrowLeft' || e.key === 'PageUp') G.go(G.at - 1); });
  G.swipe($('#world'), d => d > 0 ? next() : G.go(G.at - 1));
  let sum = 0, quiet = 0; addEventListener('wheel', e => {
    if ($('dialog[open]') || e.ctrlKey) return; const now = Date.now(), s = $('.scroller', S[G.at - 1]) || S[G.at - 1]; if (moving) { quiet = now + 700; return; } if (now < quiet) { quiet = now + 180; return; }
    const room = e.deltaY > 0 ? s.scrollHeight - s.clientHeight - s.scrollTop > 2 : s.scrollTop > 2; if (room) { sum = 0; return; }
    sum = Math.sign(sum) === Math.sign(e.deltaY) ? sum + e.deltaY : e.deltaY; if (Math.abs(sum) > 160) { quiet = now + 1500; const d = sum; sum = 0; d > 0 ? next() : G.go(G.at - 1); }
  }, { passive: true });
  addEventListener('hashchange', () => { const n = +location.hash.replace(/\D/g, ''); if (n) G.go(n); });

  const start = Math.max(1, Math.min(N, +location.hash.replace(/\D/g, '') || 1)); wake(start); G.go(start);
  if (start === 1 && !G.calm) { gsap.set('#veil', { opacity: 1 }); gsap.to('#veil', { opacity: 0, duration: 2.6, ease: 'power1.out', delay: .2 }); gsap.from('.hero', { scale: 1.12, duration: 6, ease: 'power2.out', clearProps: 'transform' }); gsap.from('.vol-note', { opacity: 0, duration: 2, delay: .8 }); gsap.from('.invite > *', { opacity: 0, y: 14, duration: 1.9, stagger: .45, delay: 1.1, ease: 'power2.out' }); }
})();
