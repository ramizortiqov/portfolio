/* gallery.js — sketchbook, polaroids and the enlarged view. Originals are only displayed, never edited. */
(function () {
  'use strict';
  const G = window.Garden, $ = G.$, esc = s => String(s || '').replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));

  /* ---------- lightbox ---------- */
  const box = $('#lightbox'), media = $('#lb-media'); let set = [], at = 0;
  function show(i) {
    at = (i + set.length) % set.length; const it = set[at]; media.innerHTML = '';
    let m;
    if (it.video) { m = document.createElement('video'); Object.assign(m, { src: it.video, poster: it.poster || '', controls: true, loop: true, muted: true, playsInline: true }); m.setAttribute('playsinline', ''); m.setAttribute('aria-label', it.alt || ''); if (!G.calm) m.autoplay = true; }
    else { m = new Image(); m.src = it.src; m.alt = it.alt || ''; }
    m.onerror = () => { media.innerHTML = '<div class="missing">This picture could not be opened.</div>'; };
    media.appendChild(m); $('#lb-cap').textContent = it.caption || it.note || ''; $('#lb-count').textContent = (at + 1) + ' of ' + set.length;
    G.$$('.lb-nav button', box).forEach(b => { b.hidden = set.length < 2; });
    if (!G.calm) gsap.fromTo(m, { opacity: 0, scale: .97 }, { opacity: 1, scale: 1, duration: .5, ease: 'power2.out' });
  }
  G.lightbox = (items, i) => { set = items; show(i); G.open(box); };
  $('#lb-prev').onclick = () => show(at - 1); $('#lb-next').onclick = () => show(at + 1);
  box.addEventListener('keydown', e => { if (e.target.tagName === 'VIDEO') return; if (e.key === 'ArrowLeft') show(at - 1); if (e.key === 'ArrowRight') show(at + 1); });
  box.addEventListener('close', () => { media.innerHTML = ''; });
  G.swipe(box, d => show(at + d));

  /* ---------- sketchbook ---------- */
  const D = ASSETS.eyeDrawings || [], page = $('#sketch-page'), leaf = $('#leaf'); let cur = 0, busy = false; const revealed = {};
  const inner = (d, i, live) => `<${live ? 'button' : 'div'} class="sketch" ${live ? `aria-label="Enlarge drawing ${i + 1}: ${esc(d.alt)}"` : ''}><span class="tape a"></span><span class="tape b"></span><span class="sketch-frame" style="display:block;aspect-ratio:${d.crop || 1}"><img src="${esc(d.src)}" alt="${live ? esc(d.alt) : ''}" style="object-position:${d.focus || '50% 50%'}" draggable="false"></span></${live ? 'button' : 'div'}>` + (d.note ? `<p class="hand sketch-note">${esc(d.note)}</p>` : '');
  function pencil() { /* paper is rubbed away in pencil strokes; the drawing beneath is untouched */
    const f = $('.sketch-frame', page), img = f && $('img', f); if (!img || revealed[cur] || G.calm) { revealed[cur] = 1; return; } revealed[cur] = 1;
    const cv = document.createElement('canvas'), w = cv.width = f.clientWidth, h = cv.height = f.clientHeight, c = cv.getContext('2d'); if (!w) return;
    c.fillStyle = '#ddcfb5'; c.fillRect(0, 0, w, h); f.appendChild(cv);
    const pts = [], n = 26; for (let i = 0; i <= n; i++) { const o = i / n * (w + h); pts.push(i % 2 ? [Math.min(w, o) + 14, Math.max(0, o - w) - 14] : [Math.max(0, o - h) - 14, Math.min(h, o) + 14]); }
    c.globalCompositeOperation = 'destination-out'; c.lineWidth = (w + h) / n * 1.5; c.lineCap = 'round'; let done = 0; const o = { t: 0 };
    const go = () => gsap.to(o, { t: n, duration: 2.8, ease: 'sine.inOut', onUpdate() { while (done < o.t - .001) { const a = Math.floor(done), e = Math.min(o.t, a + 1), p = pts[a], q = pts[a + 1], L = k => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k], A = L(done - a), B = L(e - a); c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); c.stroke(); done = e; } }, onComplete() { cv.remove(); } });
    img.complete ? go() : (img.onload = go);
  }
  function lay() {
    if (!D.length) { page.innerHTML = '<div class="missing">This page is waiting for a drawing.<br><span class="small">Add one in js/config.js, under eyeDrawings.</span></div>'; $('.turner').hidden = true; return; }
    page.innerHTML = inner(D[cur], cur, true); const b = $('.sketch', page), im = $('img', b);
    im.onerror = () => { page.innerHTML = `<div class="missing">This drawing is missing.<br><span class="small">${esc(D[cur].src)}</span></div>`; };
    b.onclick = () => G.lightbox(D, cur); fit(page);
    $('#draw-count').textContent = (cur + 1) + ' of ' + D.length; $('#draw-prev').disabled = cur === 0; $('#draw-next').disabled = cur === D.length - 1;
  }
  function fit(p) { const s = $('.sketch', p), f = $('.sketch-frame', p); if (!s) return; const cs = getComputedStyle(p), w = p.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), h = p.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom); if (w > 0) s.style.width = Math.min(w, h * parseFloat(f.style.aspectRatio)) + 'px'; }
  addEventListener('resize', () => fit(page));
  function turn(dir) {
    const to = cur + dir; if (busy || to < 0 || to >= D.length) return;
    if (G.calm) { cur = to; lay(); return; }
    busy = true; const front = $('.leaf-front', leaf);
    front.innerHTML = inner(D[dir > 0 ? cur : to], 0, false); gsap.set(leaf, { visibility: 'visible', rotateY: dir > 0 ? 0 : -178 }); fit(front);
    const end = () => { gsap.set(leaf, { visibility: 'hidden' }); busy = false; pencil(); };
    if (dir > 0) { cur = to; lay(); if (!revealed[cur]) $('.sketch-frame', page).style.filter = ''; gsap.to(leaf, { rotateY: -178, duration: 1.25, ease: 'power2.inOut', onComplete: end }); hide(); }
    else gsap.to(leaf, { rotateY: 0, duration: 1.25, ease: 'power2.inOut', onComplete() { cur = to; lay(); end(); } });
  }
  /* cover an unseen drawing with blank paper while the leaf is still turning */
  function hide() { if (revealed[cur]) return; const f = $('.sketch-frame', page), v = document.createElement('span'); v.style.cssText = 'position:absolute;inset:0;background:#ddcfb5'; f.appendChild(v); gsap.delayedCall(1.24, () => v.remove()); }
  $('#draw-prev').onclick = () => turn(-1); $('#draw-next').onclick = () => turn(1);
  G.swipe($('#book'), d => turn(d));
  G.sketchbook = { enter() { lay(); pencil(); } };

  /* ---------- polaroids ---------- */
  const A = ASSETS.photographs || [], album = $('#album');
  /* left%, top%, tilt for the wide album page */
  const spot = [[38, 11, -4], [61, 8, 3], [7, 46, -4], [35.5, 51, 3], [65, 48, -3], [80, 40, 5], [80, 6, -3], [20, 56, 3]];
  if (!A.length) album.innerHTML = '<li class="missing" style="position:relative;grid-column:1/-1">The album is waiting for its first photograph.</li>';
  A.forEach((p, i) => {
    const s = spot[i % spot.length], li = document.createElement('li'); li.className = 'polaroid'; li.style.cssText = `left:${s[0]}%;top:${s[1]}%;--tilt:${s[2]}deg`;
    li.innerHTML = `<button aria-label="Open photograph ${i + 1}: ${esc(p.alt)}"><span class="ph"><img loading="lazy" decoding="async" src="${esc(p.poster || p.src)}" alt="${esc(p.alt)}" draggable="false"${p.focus ? ` style="object-position:${p.focus}"` : ''}></span><span class="cap" dir="auto">${esc(p.caption)}</span></button>`;
    $('img', li).onerror = function () { this.closest('.ph').innerHTML = '<span class="missing" style="display:grid;place-items:center;height:100%">waiting for a photograph</span>'; };
    $('button', li).onclick = () => G.lightbox(A, i); album.appendChild(li);
  });
})();
