/* animations.js — motion helpers shared by every chapter. */
(function () {
  'use strict';
  const G = window.Garden = window.Garden || {};
  G.$ = (s, r) => (r || document).querySelector(s);
  G.$$ = (s, r) => Array.from((r || document).querySelectorAll(s));

  /* what the visitor has found: kept for this visit only */
  const memory = { flowers: [], wings: 0, calm: null };
  try { Object.assign(memory, JSON.parse(sessionStorage.getItem('garden') || '{}')); } catch (e) { /* private mode: fine */ }
  G.memory = memory;
  G.remember = () => { try { sessionStorage.setItem('garden', JSON.stringify(memory)); } catch (e) { /* fine */ } };

  /* calm mode = prefers-reduced-motion, or the visitor's own choice */
  const mq = matchMedia('(prefers-reduced-motion: reduce)');
  G.calm = memory.calm == null ? mq.matches : memory.calm;
  G.setCalm = on => {
    G.calm = on; document.documentElement.classList.toggle('calm', on); document.documentElement.classList.toggle('motion', !on);
    if (G.air) G.air.refresh();
  };
  mq.addEventListener && mq.addEventListener('change', e => { if (memory.calm == null) G.setCalm(e.matches); });
  document.documentElement.classList.toggle('calm', G.calm); document.documentElement.classList.toggle('motion', !G.calm);

  /* short poetic line at the bottom of the screen */
  let wt;
  G.whisper = (text, ms) => {
    const w = G.$('#whisper'); w.textContent = text; w.classList.add('on');
    clearTimeout(wt); wt = setTimeout(() => w.classList.remove('on'), ms || 5200);
  };

  /* ---------- the air: petals, motes, fireflies on one light canvas ---------- */
  G.air = (function () {
    const cv = G.$('#air'), c = cv.getContext('2d');
    let W, H, mode = 'none', P = [], raf = 0, last = 0, gust = 0;
    /* petals are cut from the photographed roses */
    const sprites = [], roses = new Image(); roses.onload = () => {
      [[742, 452, 78], [1035, 640, 84], [835, 512, 70], [1180, 500, 80]].forEach((q, i) => {
        const s = document.createElement('canvas'); s.width = 46; s.height = 58; const x = s.getContext('2d');
        x.beginPath(); x.moveTo(23, 57); x.bezierCurveTo(2, 46, -5, 14, 14, 4); x.quadraticCurveTo(22, i % 2 ? 9 : 3, 30, 3); x.bezierCurveTo(52, 14, 44, 46, 23, 57); x.clip();
        x.drawImage(roses, q[0], q[1], q[2], q[2] * 1.26, 0, 0, 46, 58); const g = x.createLinearGradient(0, 0, 46, 58); g.addColorStop(0, 'rgba(255,190,180,.22)'); g.addColorStop(.55, 'rgba(60,0,10,.12)'); g.addColorStop(1, 'rgba(20,0,6,.6)'); x.fillStyle = g; x.fillRect(0, 0, 46, 58); sprites.push(s);
      });
    }; roses.src = 'assets/images/photo/roses.webp';
    const R = Math.random;
    /* a soft glow, drawn once and reused */
    const glow = document.createElement('canvas'); glow.width = glow.height = 48;
    const g = glow.getContext('2d'), gr = g.createRadialGradient(24, 24, 0, 24, 24, 24);
    gr.addColorStop(0, 'rgba(255,246,210,1)'); gr.addColorStop(.16, 'rgba(246,212,138,.85)'); gr.addColorStop(.45, 'rgba(226,176,84,.22)'); gr.addColorStop(1, 'rgba(226,176,84,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 48, 48);

    function size() {
      const d = Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight;
      cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
    }
    const amount = { petals: 11, motes: 12, dust: 16, fireflies: 16, none: 0 };
    function make(kind, anywhere) {
      if (kind === 'petals') return { k: 'p', x: R() * W * 1.2 - W * .1, y: anywhere ? R() * H : -30, s: .35 + R() * R() * .95, a: R() * 6.3, va: (R() - .5) * .9, vx: 8 + R() * 16, vy: 20 + R() * 24, f: R() * 6.3, c: Math.floor(R() * 4) };
      if (kind === 'fireflies') return { k: 'g', x: R() * W, y: H * (.42 + R() * .52), s: 5 + R() * 8, vx: (R() - .5) * 16, vy: (R() - .5) * 10, f: R() * 6.3, sp: .5 + R() * .9 };
      return { k: 'g', x: R() * W, y: R() * H, s: 2.5 + R() * 4, vx: 3 + R() * 6, vy: -4 - R() * 7, f: R() * 6.3, sp: .3 + R() * .5 };
    }
    function set(m) {
      mode = m; const small = innerWidth < 700 ? .65 : 1;
      P = P.filter(p => p.burst); const n = Math.round((amount[m] || 0) * small);
      for (let i = 0; i < n; i++) P.push(make(m, true)); refresh();
    }
    function burst(x, y, n, spread) {
      if (G.calm) return;
      for (let i = 0; i < n; i++) { const a = R() * 6.3, v = (.3 + R()) * (spread || 160); P.push({ k: 'p', burst: 1, life: 3.2 + R() * 1.6, x, y, s: .35 + R() * .7, a: R() * 6.3, va: (R() - .5) * 4, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, f: R() * 6.3, c: Math.floor(R() * 4) }); }
      refresh();
    }
    function frame(t) {
      raf = 0; const dt = Math.min(.05, (t - last) / 1000 || .016); last = t;
      c.clearRect(0, 0, W, H); gust *= .985;
      for (let i = P.length - 1; i >= 0; i--) {
        const p = P[i]; p.f += dt * (p.sp || 1.1);
        if (p.burst) { p.vx *= .972; p.vy = p.vy * .972 + 26 * dt; p.life -= dt; if (p.life <= 0) { P.splice(i, 1); continue; } }
        p.x += (p.vx * (1 + gust) + Math.sin(p.f) * 14) * dt; p.y += (p.vy + Math.cos(p.f * .8) * 6) * dt;
        if (!p.burst) {
          if (p.y > H + 30) Object.assign(p, make(mode, false)); if (p.y < -30 && p.vy < 0) { p.y = H + 10; p.x = R() * W; }
          if (p.x > W + 40) p.x = -30; if (p.x < -40) p.x = W + 30;
        }
        if (p.k === 'p') {
          p.a += p.va * dt; c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.scale(p.s, p.s * (.45 + .55 * Math.abs(Math.sin(p.f))));
          c.globalAlpha = p.burst ? Math.min(1, p.life) : .92; if (sprites[p.c]) c.drawImage(sprites[p.c], -13, -16, 26, 33); c.restore();
        } else { c.globalAlpha = .25 + .75 * Math.pow(.5 + .5 * Math.sin(p.f * 1.7), 2); c.drawImage(glow, p.x - p.s, p.y - p.s, p.s * 2, p.s * 2); }
      }
      c.globalAlpha = 1; if (P.length && !document.hidden && !G.calm) raf = requestAnimationFrame(frame);
    }
    function refresh() {
      if (G.calm || !P.length) { cancelAnimationFrame(raf); raf = 0; c.clearRect(0, 0, W, H); if (G.calm) P = P.filter(p => !p.burst); return; }
      if (!raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); }
    }
    size(); addEventListener('resize', size); document.addEventListener('visibilitychange', refresh);
    return { set, burst, refresh, wind: v => { gust = v; } };
  })();

  /* ---------- gentle parallax for the painted layers ---------- */
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
    let tx = 0, ty = 0, x = 0, y = 0, on = 0;
    const step = () => {
      x += (tx - x) * .06; y += (ty - y) * .06;
      G.$$('.scene.on [data-depth]').forEach(el => { const d = +el.dataset.depth; el.style.setProperty('margin-left', (-x * d).toFixed(2) + 'px'); el.style.setProperty('margin-top', (-y * d * .7).toFixed(2) + 'px'); });
      on = Math.abs(tx - x) + Math.abs(ty - y) > .004 ? requestAnimationFrame(step) : 0;
    };
    addEventListener('pointermove', e => { if (G.calm) return; tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; if (!on) on = requestAnimationFrame(step); }, { passive: true });
  }

  /* sideways swipe: calls back with +1 (forward) or -1 (back) */
  G.swipe = (el, cb) => {
    let a = null;
    el.addEventListener('touchstart', e => { a = e.touches.length === 1 && !e.target.closest('input') ? [e.touches[0].clientX, e.touches[0].clientY] : null; if (el.id !== 'world') e.stopPropagation(); }, { passive: true });
    el.addEventListener('touchend', e => { if (!a) return; const t = e.changedTouches[0], x = t.clientX - a[0], y = t.clientY - a[1]; a = null; if (Math.abs(x) > 60 && Math.abs(x) > Math.abs(y) * 1.8) cb(x < 0 ? 1 : -1); }, { passive: true });
  };

  /* dialogs: one way to open, close button, click outside */
  G.open = d => { if (!d.open) d.showModal(); if (!G.calm) gsap.fromTo(d, { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: .55, ease: 'power3.out', clearProps: 'transform,opacity' }); };
  document.addEventListener('click', e => {
    const x = e.target.closest('[data-close]'); if (x) x.closest('dialog').close();
    if (e.target.tagName === 'DIALOG') e.target.close();
  });
})();
