/* audio.js — her song, playing behind every chapter. The recording itself is never altered. */
(function () {
  'use strict';
  const G = window.Garden, $ = G.$, btn = $('#sound'), conf = ASSETS.song || {}, files = conf.files || [];
  const el = document.createElement('audio'); el.loop = true; el.preload = 'auto';
  const full = conf.volume == null ? 1 : conf.volume; let on = false;

  const lines = v => ['M2 7v6M8 3v14M14 6v8M20 2v16M26 7v6', 'M2 9.5v1M8 9.5v1M14 9.5v1M20 9.5v1M26 9.5v1'][v ? 0 : 1];
  function show() {
    const t = 'Song: ' + (on ? 'on' : 'off'); btn.setAttribute('aria-pressed', on); btn.setAttribute('aria-label', t); btn.lastElementChild.textContent = t;
    G.$$('path', btn).forEach((p, i) => p.setAttribute('d', i ? '' : lines(on)));
  }
  function play() {
    const p = el.play(); el.volume = 0; const o = { v: 0 }; gsap.killTweensOf(el); gsap.to(o, { v: full, duration: 3, onUpdate() { if (on) el.volume = o.v; } });
    if (p) p.catch(() => { on = false; show(); });
  }
  function turn(v) { on = v; show(); v ? play() : el.pause(); }

  if (!files.length) btn.hidden = true;
  files.forEach(f => { const s = document.createElement('source'); s.src = f.src; if (f.type) s.type = f.type; el.appendChild(s); });
  if (el.lastElementChild) el.lastElementChild.addEventListener('error', () => { if (el.networkState === 3) { on = false; btn.hidden = true; const n = $('.vol-note'); if (n) n.hidden = true; } });

  btn.addEventListener('click', () => { turn(!on); G.memory.song = on; G.remember(); });
  /* Browsers forbid sound before the first touch, so the song begins with it, wherever it lands. */
  const first = e => {
    ['click', 'keydown'].forEach(k => removeEventListener(k, first, true));
    if (on || G.memory.song === false || (e.target.closest && e.target.closest('#sound'))) return; /* the visitor's own choice wins */
    turn(true);
  };
  ['click', 'keydown'].forEach(k => addEventListener(k, first, true));
  /* silent while the phone is locked or another tab is open, then on from the same place */
  document.addEventListener('visibilitychange', () => { if (on) document.hidden ? el.pause() : play(); });
  show();
  /* try right at launch; where the browser refuses, the first touch above starts it */
  if (files.length && G.memory.song !== false) { el.volume = 0; const p = el.play(); if (p) p.then(() => { if (!on) turn(true); }).catch(() => { /* waiting for the touch */ }); }
  G.song = { el, get on() { return on; } };
})();
