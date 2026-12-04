/* app.js : logique du site (animations, sons, 3D, interactions) */
class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { filter: 'all', openName: null, dark: false, snd: true };
  }
  componentDidMount() {
    this.initClock();
    this.initPaint();
    this.initTrail();
    this.initAudio();
    this.initFx();
    this.initStar();
    this.initPieces();
    this.initDrag();
    this.initVideos();
    this.initSway();
    this.initLx();
    this.initBook();
    this.initVx();
    this.initVh();
    this.initEyes();
    this.initEyes2();
    this.initFloat();
    this.initLulu();
    this.initEar();
    try {
      if (!window.__introMo) {
        window.__introMo = 1;
        const ST = 'assets/8aef20d3c1f6149043b87233e1ebd7a6.webp'; const freeze = (root) => { if (!root.querySelectorAll) return; root.querySelectorAll('.hero-logo,.hero-img').forEach((n) => { n.style.animation = 'none'; }); root.querySelectorAll('.hero-cami').forEach((n) => { if (n.getAttribute('src') !== ST) n.setAttribute('src', ST); }); };
        const done = () => { window.__introDone = 1; document.documentElement.classList.add('intro-done'); freeze(document); };
        const mo = new MutationObserver((ms) => { if (!window.__introDone) return; ms.forEach((m) => m.addedNodes.forEach((n) => { if (n.nodeType === 1 && !window.__introDone === false) { const has = (n.matches && n.matches('.hero-cami')) || (n.querySelector && n.querySelector('.hero-cami')); if (has) { window.__introDone = 0; document.documentElement.classList.remove('intro-done'); clearTimeout(window.__introT); window.__introT = setTimeout(done, 3400); } } })); });
        mo.observe(document.body || document.documentElement, { childList: true, subtree: true });
        window.__introT = setTimeout(done, 3400);
      }
    } catch (e) {}
    if (this.scanRv) this.scanRv();
    let saved = null;
    try { saved = localStorage.getItem('cami-theme'); } catch (_) {}
    if (saved === 'dark' || saved === 'light') this.setState({ dark: saved === 'dark' });
    else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) this.setState({ dark: true });
  }
  componentWillUnmount() { this.stop3d = true; }
  initFx() {
    if (this.fx) return;
    this.fx = true;
    const root = document.documentElement;
    const reduce = false;
    root.classList.add('js-rv');
    const io = window.IntersectionObserver ? new IntersectionObserver((en) => {
      en.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target;
        el.classList.add('in');
        io.unobserve(el);
        if (el.classList.contains('card') && this.sfx) {
          const d = parseFloat(getComputedStyle(el).getPropertyValue('--d')) || 0;
          const idx = Array.prototype.indexOf.call(el.parentNode.children, el);
          setTimeout(() => this.sfx('pop', idx), d * 1000 + 250);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }) : null;
    this.scanRv = () => {
      document.querySelectorAll('.rv:not([data-rv])').forEach((el) => {
        el.setAttribute('data-rv', '1');
        if (io && !reduce) io.observe(el); else el.classList.add('in');
      });
    };
    /* Filet de sécurité : les navigateurs récents calculent l'IntersectionObserver en tenant compte
       du clip-path de l'élément (iris, veil, clip…), qui vaut 0 au départ : l'élément ne serait jamais
       révélé. On vérifie donc aussi la position à l'écran, toutes les 200 ms. */
    const geoReveal = () => {
      const vh = window.innerHeight || 800, vw = window.innerWidth || 1200;
      document.querySelectorAll('.rv[data-rv]:not(.in):not(.card)').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (!r.width && !r.height) return;
        const seen = Math.min(r.bottom, vh * 0.94) - Math.max(r.top, 0);
        if (seen >= Math.min(r.height * 0.12, 60) && r.right > 0 && r.left < vw) {
          el.classList.add('in');
          if (io) io.unobserve(el);
        }
      });
    };
    setInterval(geoReveal, 200);
    let tick = false;
    const upd = () => {
      tick = false;
      const hero = document.getElementById('hero');
      const sheet = document.querySelector('.sheet');
      if (hero && sheet && !reduce) {
        const hh = hero.getBoundingClientRect().height;
        const top = sheet.getBoundingClientRect().top;
        const p = Math.min(1, Math.max(0, (hh - 32 - top) / Math.max(1, hh - 32)));
        root.style.setProperty('--hp', p.toFixed(4));
        if (this.lastTop !== undefined && Math.abs(top - this.lastTop) > 90 && performance.now() - (this.lastW || 0) > 800) { this.lastW = performance.now(); if (this.sfx) this.sfx('whoosh'); }
        this.lastTop = top;
      }
      if (!reduce) {
        const vh = window.innerHeight || 800;
        document.querySelectorAll('.card').forEach((cd, i) => {
          const r = cd.getBoundingClientRect();
          if (r.bottom < -200 || r.top > vh + 200) return;
          const k = ((r.top + r.height / 2) - vh / 2) / vh;
          cd.style.setProperty('--py', (k * (i % 2 ? -34 : 34)).toFixed(1) + 'px');
        });
      }
      const mq = document.getElementById('mq');
      if (mq && !reduce) root.style.setProperty('--mq', (mq.getBoundingClientRect().top * -0.45).toFixed(1));
    };
    const onScroll = () => { if (!tick) { tick = true; requestAnimationFrame(upd); } };
    window.addEventListener('scroll', onScroll, true);
    window.addEventListener('resize', onScroll);
    upd();
    // inclinaison 3D des vignettes de projet
    if (!reduce) {
      document.addEventListener('pointermove', (e) => {
        const t = e.target && e.target.closest ? e.target.closest('.card') : null;
        if (this.tilted && this.tilted !== t) { this.tilted.style.setProperty('--rx', '0deg'); this.tilted.style.setProperty('--ry', '0deg'); }
        this.tilted = t;
        if (!t || e.pointerType === 'touch') return;
        const r = t.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        t.style.setProperty('--ry', (x * 10).toFixed(2) + 'deg');
        t.style.setProperty('--rx', (-y * 10).toFixed(2) + 'deg');
      });
    }
  }
  initStar() {
    if (this.starOn) return;
    const el = document.getElementById('starfly');
    const lg = document.getElementById('lge');
    if (!el || !lg) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    this.starOn = true;
    const R = 27;
    let x = 0, y = 0, vx = 0, vy = 0, rot = 0, lastS = window.scrollY || 0, lastT = 0, free = false, dir = 1, user = false, away = false, drag = false, imp = 0, lastAct = 0, rx = null, ry = 0, px = 0, py = 0, ox = 0, oy = 0, hist = [];
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    el.addEventListener('pointerdown', (e) => {
      drag = true; user = true; free = true; hist = [];
      px = e.clientX; py = e.clientY; ox = x - px; oy = y - py;
      el.classList.add('dr');
      try { el.setPointerCapture(e.pointerId); } catch (_) {}
      e.preventDefault();
      if (this.sfx) this.sfx('open');
    });
    el.addEventListener('pointermove', (e) => { if (drag) { px = e.clientX; py = e.clientY; } });
    const drop = () => {
      if (!drag) return;
      drag = false; el.classList.remove('dr');
      const n = hist.length;
      if (n > 1) {
        const a = hist[0], b = hist[n - 1], k = Math.max(16, b.t - a.t);
        vx = clamp((b.x - a.x) / k * 16.67 * 0.6, -13, 13); vy = clamp((b.y - a.y) / k * 16.67 * 0.6, -13, 13);
      } else { vx = 0; vy = 0; }
    };
    el.addEventListener('pointerup', drop);
    el.addEventListener('pointercancel', drop);
    window.addEventListener('pointermove', () => { lastAct = lastT; }, { passive: true });
    window.addEventListener('wheel', () => { lastAct = lastT; }, { passive: true });
    const loop = (t) => {
      const dt = Math.min(2.2, lastT ? (t - lastT) / 16.67 : 1); lastT = t;
      const vh = window.innerHeight || 800, vw = window.innerWidth || 1200;
      const r = lg.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const s = window.scrollY || document.documentElement.scrollTop || 0;
      const sv = s - lastS; lastS = s; if (Math.abs(sv) > 0.5 || drag) lastAct = t;
      const sz = r.width || 96; if (sz !== this.starSz) { this.starSz = sz; el.style.width = el.style.height = sz + 'px'; el.style.margin = (-sz / 2) + 'px 0 0 ' + (-sz / 2) + 'px'; }
      const hd = lg.closest('header'), c0 = document.querySelector('.card'), ge = c0 && c0.parentElement;
      const hr = hd ? hd.getBoundingClientRect() : { top: 0 }, gr = ge ? ge.getBoundingClientRect() : { bottom: vh };
      const bT = Math.max(0, hr.top), bB = Math.min(vh, gr.bottom + 16), okB = bB - bT > 2 * R + 6;
      if (user && s > 200) away = true;
      if (user && away && s < 30 && !drag) { user = false; away = false; }
      const vis = okB && !!c0 && !document.querySelector('[role="dialog"][aria-modal="true"]') && (user || cy < vh + 60);
      if (drag) {
        const nx = px + ox, ny = py + oy;
        hist.push({ x: nx, y: ny, t }); if (hist.length > 6) hist.shift();
        x = clamp(nx, R, vw - R); y = clamp(ny, bT + R, Math.max(bT + R, bB - R)); vx = 0; vy = 0; free = true;
      } else if (cy >= vh * 0.62 && !user) {
        free = false; x = cx; y = cy; vx = 0; vy = 0;
      } else if (free && t - lastAct > 1800 && Math.hypot(vx, vy) < 0.35) {
        vx = 0; vy = 0; imp = 0;
      } else {
        if (!free) { free = true; vx = 1.3 * dir; vy = -1.2; dir = -dir; }
        const up = sv < 0;
        vy += (up ? 0.06 : 0.17) * dt;
        if (up) { vy += sv * 0.04; imp += sv * 0.6; } else vy -= sv * 0.015;
        { const k = imp * 0.14 * dt; y += k; imp -= k; }
        if (vy > 6.5) vy = 6.5;
        x += vx * dt; y += vy * dt;
        if (x < R) { x = R; vx = Math.abs(vx); }
        if (x > vw - R) { x = vw - R; vx = -Math.abs(vx); }
        if (y > bB - R) { y = bB - R; vy = -Math.abs(vy) * 0.72 - (vy > 2 ? 1.2 : 0); if (vy < -1) vx += (Math.random() - 0.5) * 0.6; }
        if (y < bT + R) { y = bT + R; vy = Math.abs(vy) * 0.5; }
        const cards = document.querySelectorAll('.card > .cs > div');
        for (let i = 0; i < cards.length; i++) {
          const q = cards[i].getBoundingClientRect();
          if (q.bottom < -20 || q.top > vh + 20) continue;
          const nx = clamp(x, q.left, q.right), ny = clamp(y, q.top, q.bottom);
          let dx = x - nx, dy = y - ny; const d2 = dx * dx + dy * dy;
          if (d2 < R * R) {
            if (d2 === 0) { const l = x - q.left, rr = q.right - x, tp = y - q.top, bt = q.bottom - y; const m = Math.min(l, rr, tp, bt); dx = m === l ? -1 : m === rr ? 1 : 0; dy = m === tp ? -1 : m === bt ? 1 : 0; if (!dx && !dy) dy = -1; }
            const d = Math.sqrt(dx * dx + dy * dy) || 1; const nxn = dx / d, nyn = dy / d;
            const pen = d2 === 0 ? R : R - d;
            x += nxn * pen; y += nyn * pen;
            const vn = vx * nxn + vy * nyn;
            if (vn < 0) { vx -= 1.6 * vn * nxn; vy -= 1.6 * vn * nyn; if (Math.abs(vx) < 0.9) vx += (Math.random() < .5 ? -1 : 1) * 1.1; }
          }
        }
        vx *= Math.pow(0.988, dt); vy *= Math.pow(0.993, dt);
        const idle = t - lastAct > 1800;
        if (idle) { const dm = Math.pow(0.9, dt); vx *= dm; vy *= dm; } else if (Math.abs(vx) < 0.7) vx += (vx < 0 ? -1 : 1) * 0.02 * dt;
      }
      const tilt = free ? clamp(vx * 5, -18, 18) : 0; rot += (tilt - rot) * (1 - Math.pow(0.93, dt));
      const von = vis && (!this.state || this.state.filter === 'all');
      el.style.opacity = von ? '1' : '0'; el.style.pointerEvents = von ? 'auto' : 'none';
      if (rx === null || !free) { rx = x; ry = y; } else { const a = 1 - Math.pow(1 - (drag ? 0.5 : 0.3), dt); rx += (x - rx) * a; ry += (y - ry) * a; }
      el.style.transform = 'translate3d(' + rx.toFixed(2) + 'px,' + ry.toFixed(2) + 'px,0) rotate(' + rot.toFixed(2) + 'deg)';
      lg.style.opacity = von ? '0' : '1';
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
  initPieces() {
    document.querySelectorAll('.hs:not([data-pc])').forEach((st) => { st.setAttribute('data-pc', '1'); this.setupPieces(st); });
    if (!this.pcMo && window.MutationObserver) {
      this.pcMo = new MutationObserver(() => { if (document.querySelector('.hs:not([data-pc])')) this.initPieces(); if (this.scanRv && document.querySelector('.rv:not([data-rv])')) this.scanRv(); });
      this.pcMo.observe(document.body, { childList: true, subtree: true });
    }
  }
  setupPieces(st) {
    const yel = st.getAttribute('data-set') === 'yellow';
    const IW = yel ? 1920 : 1366, IH = yel ? 838 : 768, PX = yel ? 0.72 : 0.5;
    const P = (yel ? [{ id: 'hp-hat', x: 974, y: 164, w: 431, h: 561 }, { id: 'hp-ear1', x: 1374, y: 78, w: 167, h: 210 }, { id: 'hp-ear2', x: 1313, y: 658, w: 132, h: 185 }]
      : [{ id: 'hp-scarf', x: 99, y: 16, w: 259, h: 330 }, { id: 'hp-glasses2', x: 940, y: 574, w: 271, h: 154 }])
      .map((d) => Object.assign(d, { el: st.querySelector('.' + d.id), dx: 0, dy: 0, tilt: 0, vx: 0, vy: 0 }));
    if (P.some((p) => !p.el)) return;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    let sc = 1;
    const layout = () => {
      const w = st.offsetWidth || 1, h = st.offsetHeight || 1;
      sc = Math.max(w / IW, h / IH);
      const ox = (w - IW * sc) * PX, oy = (h - IH * sc) / 2;
      P.forEach((p) => {
        p.dx = clamp(p.dx, -p.x - p.w * 0.5, IW - p.x - p.w * 0.5);
        p.dy = clamp(p.dy, -p.y - p.h * 0.5, IH - p.y - p.h * 0.5);
        p.el.style.width = (p.w * sc) + 'px'; p.el.style.height = (p.h * sc) + 'px';
        p.el.style.left = (ox + (p.x + p.dx) * sc) + 'px'; p.el.style.top = (oy + (p.y + p.dy) * sc) + 'px';
        p.el.style.rotate = p.tilt.toFixed(1) + 'deg';
      });
    };
    layout();
    window.addEventListener('resize', layout);
    if (window.ResizeObserver) new ResizeObserver(layout).observe(st);
    P.forEach((p) => {
      let drag = false, lx = 0, ly = 0, raf = 0;
      const settle = () => {
        p.dx += p.vx; p.dy += p.vy; p.vx *= 0.9; p.vy *= 0.9; p.tilt += (0 - p.tilt) * 0.12;
        layout();
        raf = (Math.abs(p.vx) + Math.abs(p.vy) > 0.05 || Math.abs(p.tilt) > 0.3) ? requestAnimationFrame(settle) : 0;
      };
      p.el.addEventListener('pointerdown', (e) => {
        drag = true; cancelAnimationFrame(raf); raf = 0; lx = e.clientX; ly = e.clientY;
        p.el.classList.add('dr', 'moved'); p.vx = 0; p.vy = 0;
        try { p.el.setPointerCapture(e.pointerId); } catch (_) {}
        e.preventDefault();
        if (this.sfx) this.sfx('open');
      });
      p.el.addEventListener('pointermove', (e) => {
        if (!drag) return;
        const k = (st.getBoundingClientRect().width / (st.offsetWidth || 1)) || 1;
        const ddx = (e.clientX - lx) / (sc * k), ddy = (e.clientY - ly) / (sc * k);
        lx = e.clientX; ly = e.clientY;
        p.dx += ddx; p.dy += ddy; p.vx = ddx * 0.8; p.vy = ddy * 0.8; p.tilt = clamp(ddx * 1.2, -14, 14);
        layout();
      });
      const up = () => { if (!drag) return; drag = false; p.el.classList.remove('dr'); if (!raf) raf = requestAnimationFrame(settle); };
      p.el.addEventListener('pointerup', up);
      p.el.addEventListener('pointercancel', up);
      p.el.addEventListener('dblclick', () => {
        p.el.style.transition = 'left .7s cubic-bezier(.34,1.5,.5,1), top .7s cubic-bezier(.34,1.5,.5,1), filter .3s';
        p.dx = 0; p.dy = 0; p.tilt = 0; p.vx = 0; p.vy = 0; layout();
        setTimeout(() => { p.el.style.transition = ''; }, 800);
      });
    });
  }
  initSway() {
    if (this._sway) return; this._sway = true;
    let te = 0, tx = 0, ty = 0, e = 0, ox = 0, oy = 0, run = false, off = null, dis = null;
    const tick = () => {
      off = off && off.isConnected ? off : document.getElementById('ffOff');
      dis = dis && dis.isConnected ? dis : document.getElementById('ffDis');
      te *= 0.975; tx *= 0.98; ty *= 0.98;
      e += (te - e) * 0.07; ox += (tx - ox) * 0.06; oy += (ty - oy) * 0.06;
      if (off && dis) {
        dis.setAttribute('scale', (4 + e * 9).toFixed(2));
        off.setAttribute('dx', ox.toFixed(2)); off.setAttribute('dy', oy.toFixed(2));
      }
      const busy = te > 0.004 || e > 0.004 || Math.abs(tx) > 0.05 || Math.abs(ox) > 0.05 || Math.abs(ty) > 0.05 || Math.abs(oy) > 0.05;
      if (busy) requestAnimationFrame(tick); else { run = false; if (dis) dis.setAttribute('scale', '4'); if (off) { off.setAttribute('dx', '0'); off.setAttribute('dy', '0'); } }
    };
    let lx = null, ly = null;
    document.addEventListener('pointermove', (ev) => {
      const el = ev.target && ev.target.closest ? ev.target.closest('[data-sway]') : null;
      if (!el) { lx = null; return; }
      const mx = lx === null ? 0 : ev.clientX - lx, my = ly === null ? 0 : ev.clientY - ly;
      lx = ev.clientX; ly = ev.clientY;
      te = Math.min(1, te + Math.hypot(mx, my) / 120);
      tx = Math.max(-22, Math.min(22, tx + mx * 0.3)); ty = Math.max(-22, Math.min(22, ty + my * 0.3));
      if (!run) { run = true; requestAnimationFrame(tick); }
    }, { passive: true });
  }
  initLx() {
    if (this._lx) return; this._lx = true;
    const ss = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
    let mx = 0, my = 0, cx = 0, cy = 0, el = null, st = null, layers = null, caps = null, lastNear = -1;
    document.addEventListener('pointermove', (ev) => {
      const s = ev.target && ev.target.closest ? ev.target.closest('.lx-st') : null;
      if (!s) { mx = 0; my = 0; return; }
      const r = s.getBoundingClientRect();
      mx = ((ev.clientX - r.left) / r.width - 0.5) * 2; my = ((ev.clientY - r.top) / r.height - 0.5) * 2;
    }, { passive: true });
    const frame = () => {
      requestAnimationFrame(frame);
      if (!el || !el.isConnected) {
        el = document.querySelector('[data-lx]');
        if (!el) return;
        st = el.querySelector('.lx-st'); layers = [...el.querySelectorAll('.lx-l')].map((L) => [...L.querySelectorAll('.lx-k')]); caps = [...el.querySelectorAll('.lx-cap span')]; lastNear = -1;
      }
      const r = el.getBoundingClientRect(), vh = window.innerHeight;
      if (r.bottom < -50 || r.top > vh + 50) return;
      const range = Math.max(1, r.height - st.offsetHeight);
      const p = Math.max(0, Math.min(1, (vh * 0.04 - r.top) / range));
      const q = p * 3;
      cx += (mx - cx) * 0.06; cy += (my - cy) * 0.06;
      const near = Math.max(0, Math.min(2, Math.floor(q)));
      if (near !== lastNear) { lastNear = near; caps.forEach((c, i) => c.classList.toggle('on', i === near)); }
      layers.forEach((cards, i) => {
        cards.forEach((K, k) => {
          const d = q - (i + 0.5) - (k - 1) * 0.1;
          const w = ss(1 - Math.abs(d) * 1.55);
          K.style.opacity = w.toFixed(3);
          K.style.filter = w > 0.995 ? 'none' : 'blur(' + ((1 - w) * 18).toFixed(1) + 'px)';
          const side = (k - 1) * (1 - w);
          K.style.transform = 'translate3d(' + (cx * 14 + side * 60).toFixed(1) + 'px,' + (-d * 120 + cy * 8).toFixed(1) + 'px,0) rotateY(' + (cx * 7 - side * 14).toFixed(2) + 'deg) rotateX(' + (-cy * 5).toFixed(2) + 'deg) scale(' + (0.84 + 0.16 * w).toFixed(3) + ')';
          const im = K.querySelector('img'); if (im) { im.style.setProperty('--px', (-cx * 12).toFixed(1)); im.style.setProperty('--py', (-cy * 8).toFixed(1)); }
        });
      });
    };
    requestAnimationFrame(frame);
  }
  initVideos() {
    const start = (v) => { try { v.muted = true; v.defaultMuted = true; v.playsInline = true; const p = v.play(); if (p && p.catch) p.catch(() => {}); } catch (_) {} };
    const io = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) start(e.target); else { try { e.target.pause(); } catch (_) {} } }), { threshold: 0.1 }) : null;
    const seen = new WeakSet();
    const scan0 = () => document.querySelectorAll('video').forEach((v) => {
      if (seen.has(v)) return;
      seen.add(v);
      if (v.closest('.vf')) v.addEventListener('click', snd);
      v.addEventListener('loadeddata', () => { if (v.paused) start(v); });
      if (io) io.observe(v); else start(v);
    });
    const snd = (e) => {
      const f = e.currentTarget.closest('.vf');
      if (!f) return;
      const v = e.currentTarget;
      const on = v.muted;
      document.querySelectorAll('.vf video').forEach((o) => { o.muted = true; const g = o.closest('.vf'); if (g) g.classList.remove('snd'); });
      if (on) { v.muted = false; f.classList.add('snd'); }
      if (v.paused) { try { v.play(); } catch (_) {} }
    };
    const tilt = () => {
      const vh = window.innerHeight || 800;
      document.querySelectorAll('.av, .pa, .rg').forEach((a) => {
        const r = a.getBoundingClientRect();
        const s = Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / (vh / 2)));
        a.style.setProperty('--s', s.toFixed(3));
      });
    };
    const stage = () => {
      const vh = window.innerHeight || 800;
      document.querySelectorAll('.gs').forEach((g) => {
        const its = g.querySelectorAll('.gs-it'), N = its.length;
        const r = g.getBoundingClientRect();
        const p = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - vh)));
        const t = p * N;
        let cur = 0;
        its.forEach((el, i) => {
          let d = t - (i + 0.5);
          if (i === 0 && t < 0.5) d = 0;
          if (i === N - 1 && t > N - 0.5) d = 0;
          const o = Math.max(0, Math.min(1, 1 - (Math.abs(d) - 0.2) / 0.3));
          if (o > 0.5) cur = i;
          el.style.setProperty('--o', o.toFixed(3));
          el.style.setProperty('--k', Math.max(-1, Math.min(1, d / 0.5)).toFixed(3));
        });
        g.querySelectorAll('.gs-dots i').forEach((x, i) => x.classList.toggle('on', i === cur));
      });
    };
    const pack = () => {
      const vh = window.innerHeight || 800;
      document.querySelectorAll('.pk').forEach((g) => {
        const r = g.getBoundingClientRect();
        const p = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - vh)));
        g.style.setProperty('--p', p.toFixed(3));
      });
    };
    let raf = 0;
    const kick = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; tilt(); stage(); pack(); }); };
    document.addEventListener('scroll', kick, true);
    window.addEventListener('resize', kick);
    const scan = () => { scan0(); kick(); };
    scan();
    try { new MutationObserver(scan).observe(document.body, { childList: true, subtree: true }); } catch (_) {}
    document.addEventListener('pointerdown', () => document.querySelectorAll('video').forEach((v) => { if (v.paused) start(v); }), { passive: true });
  }

  initBook() {
    if (this.bkOn) return;
    this.bkOn = true;
    const N = 14, BEND = 3.4;
    const mk = (c, p) => { const e = document.createElement('div'); e.className = c; if (p) p.appendChild(e); return e; };
    const build = (st) => {
      const sl = Array.from(st.querySelectorAll('.bk-s'));
      if (!sl.length) return;
      const b = st.closest('.bk');
      const L = sl.map((x) => x.querySelector('.bk-l img').src), R = sl.map((x) => x.querySelector('.bk-r img').src), T = sl.map((x) => x.dataset.t);
      const baseL = mk('bk-pg bk-bl', st), baseR = mk('bk-pg bk-br', st), shL = mk('bk-shl', st), shR = mk('bk-shr', st), leaf = mk('bk-leaf', st);
      const sp = []; let par = leaf;
      for (let k = 0; k < N; k++) {
        const e = mk(k ? 'bk-sp' : 'bk-sp bk-sp0', par);
        const ff = mk('bk-f', e), fb = mk('bk-f bk-fb', e);
        ff.style.backgroundPosition = (k / (N - 1) * 100) + '% 0';
        fb.style.backgroundPosition = ((N - 1 - k) / (N - 1) * 100) + '% 0';
        const sF = mk('bk-shd', ff), sB = mk('bk-shd', fb);
        sp.push({ e, ff, fb, sF, sB }); par = e;
      }
      const S = { st, b, L, R, T, idx: 0, mode: 'f', pair: [0, 1], p: 0, v: 0, target: 0, dir: 1, drag: null, run: false, n: sl.length };
      st._bk = S;
      const url = (u) => 'url("' + u + '")';
      const setPair = (a, c) => {
        S.pair = [a, c];
        baseL.style.backgroundImage = url(L[a]); baseR.style.backgroundImage = url(R[c]);
        sp.forEach((x) => { x.ff.style.backgroundImage = url(R[a]); x.fb.style.backgroundImage = url(L[c]); });
      };
      const render = () => {
        const p = S.p, th = -180 * p, sn = Math.sin(Math.PI * p), d = S.dir * BEND * sn;
        leaf.style.transform = 'rotateY(' + th.toFixed(2) + 'deg)';
        sp.forEach((x, k) => {
          if (k) x.e.style.transform = 'rotateY(' + d.toFixed(2) + 'deg)';
          const phi = (th + k * d) * Math.PI / 180, o = (0.3 * Math.abs(Math.sin(phi))).toFixed(3);
          x.sF.style.opacity = o; x.sB.style.opacity = o;
        });
        shR.style.opacity = (0.9 * sn * (1 - p)).toFixed(3); shL.style.opacity = (0.9 * sn * p).toFixed(3);
      };
      const label = () => { const lab = b.querySelector('.bk-n'); if (lab) lab.textContent = T[S.idx] + ' · ' + (S.idx + 1) + ' / ' + S.n; };
      const rest = () => {
        const nx = (S.idx + 1) % S.n;
        S.mode = 'f'; S.p = 0; S.v = 0; S.target = 0; S.dir = 1; setPair(S.idx, nx); render(); label();
      };
      const settle = () => {
        if (S.mode === 'f' && S.target === 1) S.idx = S.pair[1];
        else if (S.mode === 'b' && S.target === 0) S.idx = S.pair[0];
        rest();
      };
      const tick = () => {
        if (!S.run) return;
        S.v += (S.target - S.p) * 0.09; S.v *= 0.74; S.p += S.v;
        S.p = Math.max(0, Math.min(1, S.p));
        render();
        if (!S.drag && Math.abs(S.target - S.p) < 0.002 && Math.abs(S.v) < 0.0015) { S.run = false; S.p = S.target; render(); settle(); return; }
        requestAnimationFrame(tick);
      };
      const start = () => { if (!S.run) { S.run = true; requestAnimationFrame(tick); } };
      S.flip = (d) => {
        if (S.run) return;
        if (d > 0) { S.mode = 'f'; setPair(S.idx, (S.idx + 1) % S.n); S.p = 0; S.target = 1; S.dir = 1; }
        else { const pv = (S.idx - 1 + S.n) % S.n; S.mode = 'b'; setPair(pv, S.idx); S.p = 1; S.target = 0; S.dir = -1; }
        S.v = 0; render(); if (this.sfx) this.sfx('open'); start();
      };
      S.down = (e) => { if (S.run) return false; S.drag = { x: e.clientX, w: st.getBoundingClientRect().width / 2, moved: false, id: e.pointerId }; return true; };
      S.move = (e) => {
        const g = S.drag; if (!g) return;
        const dx = e.clientX - g.x;
        if (!g.moved) {
          if (Math.abs(dx) < 8) return;
          g.moved = true; this.bkMoved = true;
          if (dx < 0) { S.mode = 'f'; setPair(S.idx, (S.idx + 1) % S.n); S.p = 0; S.dir = 1; }
          else { const pv = (S.idx - 1 + S.n) % S.n; S.mode = 'b'; setPair(pv, S.idx); S.p = 1; S.dir = -1; }
          S.v = 0; render(); if (this.sfx) this.sfx('open');
          try { st.setPointerCapture(g.id); } catch (_) {}
          start();
        }
        const cl = (v) => Math.max(-1, Math.min(1, v));
        S.target = S.mode === 'f' ? Math.acos(cl(1 + Math.min(0, dx) / g.w)) / Math.PI : Math.acos(cl(-1 + Math.max(0, dx) / g.w)) / Math.PI;
      };
      S.up = () => {
        const g = S.drag; if (!g) return;
        S.drag = null;
        if (g.moved) { S.target = S.mode === 'f' ? (S.target > 0.3 ? 1 : 0) : (S.target < 0.7 ? 0 : 1); start(); setTimeout(() => { this.bkMoved = false; }, 80); }
      };
      rest();
    };
    const scan = () => document.querySelectorAll('.bk-st:not(.js)').forEach((st) => { st.classList.add('js'); build(st); });
    scan();
    try { new MutationObserver(() => requestAnimationFrame(scan)).observe(document.body, { childList: true, subtree: true }); } catch (_) {}
    const stOf = (e) => (e.target && e.target.closest ? e.target.closest('.bk-st') : null);
    document.addEventListener('pointerdown', (e) => {
      const st = stOf(e); if (!st || !st._bk || (e.pointerType === 'mouse' && e.button !== 0)) return;
      this.bkMoved = false; this.bkCur = st._bk; st._bk.down(e);
    });
    document.addEventListener('pointermove', (e) => { if (this.bkCur) this.bkCur.move(e); });
    const up = () => { if (this.bkCur) { const c = this.bkCur; this.bkCur = null; c.up(); } };
    document.addEventListener('pointerup', up);
    document.addEventListener('pointercancel', up);
    const close = () => { const o = document.querySelector('.bk-lb'); if (!o) return; o.classList.remove('on'); setTimeout(() => o.remove(), 360); };
    document.addEventListener('click', (e) => {
      const t = e.target;
      if (!t || !t.closest) return;
      const nav = t.closest('[data-bk-d]');
      if (nav) { const st = nav.closest('.bk') && nav.closest('.bk').querySelector('.bk-st'); if (st && st._bk) st._bk.flip(parseInt(nav.dataset.bkD, 10)); return; }
      const st = t.closest('.bk-st');
      if (st && st._bk) {
        const S = st._bk;
        if (this.bkMoved || S.run || S.p !== 0) return;
        const r = st.getBoundingClientRect();
        const src = (e.clientX - r.left < r.width / 2) ? S.L[S.idx] : S.R[S.idx];
        close();
        const o = document.createElement('div'); o.className = 'bk-lb';
        const im = document.createElement('img'); im.src = src; im.alt = '';
        o.appendChild(im); document.body.appendChild(o);
        requestAnimationFrame(() => o.classList.add('on'));
        return;
      }
      if (t.closest('.bk-lb')) close();
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  }


  initVx() {
    if (this.vxOn) return;
    this.vxOn = true;
    const IM = ["assets/0191b699320e4ff2ad2ab6f8befdbeed.webp", "assets/af1892e18838efeb1aec4c5354a4df71.webp", "assets/8155d1917833575689fa51ed92ab1e07.webp", "assets/ab06c0d4de81088d345859c7e83b86bf.webp", "assets/64d351eb026fcbe6782aea26a3c19c15.webp", "assets/7223d958cf727f7b214690825d0c90f5.webp", "assets/d82546a9a80876202d1825e36114efb8.webp", "assets/b6b116cf3e422055646f40577defc909.webp", "assets/7aefe44be80d1dc08b3a25c6a34091fc.webp", "assets/430884593c7438ffde1f8173e6eb7a9f.webp", "assets/92d95490737dbbbd12b50776d0cd8737.webp"];
    const AR = [0.798, 1.0004, 1.5003, 1.0, 1.5003, 0.667, 0.8001, 0.8001, 0.75, 0.8382, 1.0];
    const N = IM.length, TAU = Math.PI * 2;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const S = { list: [] };
    const setup = () => {
      document.querySelectorAll('.vx:not([data-ok])').forEach((el) => {
        el.setAttribute('data-ok', '1');
        const sc = el.querySelector('.vx-sc'), st = el.querySelector('.vx-st');
        const cards = IM.map((src, i) => {
          const c = document.createElement('div'); c.className = 'vx-c';
          const im = document.createElement('img'); im.src = src; im.alt = ''; im.draggable = false; im.loading = 'eager';
          c.appendChild(im); sc.appendChild(c); c.dataset.src = src;
          return c;
        });
        const o = { el, sc, st, cards, tx: 0, ty: 0, cx: 0, cy: 0, sp: 0, on: true, hint: el.querySelector('.vx-h') };
        if ('IntersectionObserver' in window) new IntersectionObserver((e) => { o.on = e[0].isIntersecting; }, { rootMargin: '100px' }).observe(el);
        st.addEventListener('pointermove', (e) => { const r = st.getBoundingClientRect(); o.tx = ((e.clientX - r.left) / r.width - .5); o.ty = ((e.clientY - r.top) / r.height - .5); });
        st.addEventListener('click', (e) => {
          const c = e.target.closest && e.target.closest('.vx-c'); if (!c) return;
          const old = document.querySelector('.bk-lb'); if (old) old.remove();
          const lb = document.createElement('div'); lb.className = 'bk-lb';
          const im = document.createElement('img'); im.src = c.dataset.src; im.alt = '';
          lb.appendChild(im); document.body.appendChild(lb);
          requestAnimationFrame(() => lb.classList.add('on'));
        });
        S.list.push(o);
      });
      S.list = S.list.filter((o) => document.body.contains(o.el));
    };
    let t0 = performance.now();
    const frame = (now) => {
      requestAnimationFrame(frame);
      const t = (now - t0) / 1000;
      for (const o of S.list) {
        if (!o.on) continue;
        const r = o.el.getBoundingClientRect();
        /* hauteur de la scène mesurée (stable) : window.innerHeight bouge avec la barre d'adresse du téléphone */
        const vh = o.st.clientHeight || window.innerHeight, vw = o.st.clientWidth || window.innerWidth;
        const narrow = vw < 600;
        const prog = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - vh)));
        const target = prog * 2.2 + (reduce ? 0 : t * 0.018);
        o.sp += (target - o.sp) * (reduce ? 1 : 0.09);
        o.cx += (o.tx - o.cx) * 0.06; o.cy += (o.ty - o.cy) * 0.06;
        const R = Math.min(vw * (narrow ? 0.42 : 0.34), 440), H = Math.min(vh * (narrow ? 0.32 : 0.36), 330);
        o.sc.style.transform = 'rotateX(' + (-8 + o.cy * -10) + 'deg) rotateY(' + (o.cx * 14) + 'deg)';
        o.cards.forEach((c, i) => {
          let u = (i / N + o.sp) % 1; if (u < 0) u += 1;
          const a = u * TAU * 1.6 + i * 0.7;
          const rad = R * (0.55 + 0.45 * Math.sin(u * Math.PI));
          const x = Math.sin(a) * rad, z = Math.cos(a) * rad - 120;
          const y = (u - 0.5) * vh * 1.25;
          const h = H, w = Math.min(h * AR[i], vw * (narrow ? 0.5 : 0.6));
          const wob = Math.sin(a * 2 + i) * 9;
          const al = sm(0, 0.1, u) * sm(1, 0.9, u);
          const dep = (Math.cos(a) + 1) / 2;
          c.style.width = w + 'px'; c.style.height = h + 'px';
          c.style.transform = 'translate(-50%,-50%) translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,' + z.toFixed(1) + 'px) rotateY(' + (a * 57.2958).toFixed(1) + 'deg) rotateZ(' + wob.toFixed(1) + 'deg)';
          c.style.opacity = al.toFixed(3);
          c.style.pointerEvents = al > 0.5 ? 'auto' : 'none';
          if (!narrow) c.firstChild.style.filter = 'brightness(' + (0.5 + 0.5 * dep).toFixed(2) + ')';  /* filtre trop lourd sur téléphone */
          c.style.zIndex = Math.round(z + 1000);
        });
        if (o.hint) o.hint.style.opacity = prog > 0.03 ? 0 : 1;
      }
    };
    setInterval(setup, 300);
    requestAnimationFrame(frame);
  }


  initEyes() {
    if (this.eyesOn) return;
    this.eyesOn = true;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const E = [];
    let mx = null, my = null;
    window.addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; }, { passive: true });
    const setup = () => {
      document.querySelectorAll('.cg-eyes:not([data-ok])').forEach((el) => {
        el.setAttribute('data-ok', '1');
        const o = { el, p: [...el.querySelectorAll('.cg-pu')], on: true, x: [0, 0], y: [0, 0] };
        if ('IntersectionObserver' in window) new IntersectionObserver((e) => { o.on = e[0].isIntersecting; }, { rootMargin: '50px' }).observe(el);
        E.push(o);
      });
    };
    const cs = [[949.2, 921.6], [1697.5, 924.7]];
    const tick = () => {
      for (let k = E.length - 1; k >= 0; k--) {
        const o = E[k];
        if (!o.el.isConnected) { E.splice(k, 1); continue; }
        if (!o.on) continue;
        const r = o.el.getBoundingClientRect(), sc = r.width / 2744;
        o.p.forEach((p, i) => {
          let tx = 0, ty = 0;
          if (mx !== null && !reduce) {
            const ex = r.left + cs[i][0] * sc, ey = r.top + cs[i][1] * sc;
            const dx = mx - ex, dy = my - ey, d = Math.hypot(dx, dy) || 1;
            const k2 = Math.tanh(d / (r.width * 1.1)) * 78 * sc;
            tx = dx / d * k2; ty = dy / d * k2;
          }
          o.x[i] += (tx - o.x[i]) * 0.14; o.y[i] += (ty - o.y[i]) * 0.14;
          p.style.transform = 'translate(' + o.x[i].toFixed(2) + 'px,' + o.y[i].toFixed(2) + 'px)';
        });
      }
      requestAnimationFrame(tick);
    };
    setInterval(setup, 300); setup(); requestAnimationFrame(tick);
  }

  initEyes2() {
    if (this.eyes2On) return;
    this.eyes2On = true;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const E = [];
    let mx = null, my = null;
    window.addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; }, { passive: true });
    const setup = () => {
      document.querySelectorAll('.cg-ph:not([data-ok])').forEach((el) => {
        el.setAttribute('data-ok', '1');
        const o = { el, p: [...el.querySelectorAll('.cg-pp')], on: true, x: [0, 0], y: [0, 0] };
        if ('IntersectionObserver' in window) new IntersectionObserver((e) => { o.on = e[0].isIntersecting; }, { rootMargin: '50px' }).observe(el);
        E.push(o);
      });
    };
    const tick = () => {
      for (let k = E.length - 1; k >= 0; k--) {
        const o = E[k];
        if (!o.el.isConnected) { E.splice(k, 1); continue; }
        if (!o.on) continue;
        const r = o.el.getBoundingClientRect(), sc = r.width / 1600;
        o.p.forEach((p, i) => {
          let tx = 0, ty = 0;
          if (mx !== null && !reduce) {
            const ex = r.left + (+p.dataset.cx) * sc, ey = r.top + (+p.dataset.cy) * sc;
            const dx = mx - ex, dy = my - ey, d = Math.hypot(dx, dy) || 1;
            const k2 = Math.tanh(d / (r.width * 0.9)) * 17 * sc;
            tx = dx / d * k2; ty = dy / d * k2;
          }
          o.x[i] += (tx - o.x[i]) * 0.14; o.y[i] += (ty - o.y[i]) * 0.14;
          p.style.transform = 'translate(' + o.x[i].toFixed(2) + 'px,' + o.y[i].toFixed(2) + 'px)';
        });
      }
      requestAnimationFrame(tick);
    };
    setInterval(setup, 300); setup(); requestAnimationFrame(tick);
  }

  initFloat() {
    if (this.floatOn) return;
    this.floatOn = true;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const L = [];
    const setup = () => {
      document.querySelectorAll('.rc-fl:not([data-ok])').forEach((el) => {
        el.setAttribute('data-ok', '1');
        const o = { el, on: true, cur: null };
        if ('IntersectionObserver' in window) new IntersectionObserver((e) => { o.on = e[0].isIntersecting; }, { rootMargin: '120px' }).observe(el);
        L.push(o);
      });
    };
    const tick = () => {
      const vh = window.innerHeight || 800;
      for (let k = L.length - 1; k >= 0; k--) {
        const o = L[k];
        if (!o.el.isConnected) { L.splice(k, 1); continue; }
        if (!o.on) continue;
        const r = o.el.getBoundingClientRect();
        let p = ((r.top + r.height / 2) - vh / 2) / (vh / 2 + r.height / 2);
        p = Math.max(-1.2, Math.min(1.2, p));
        if (reduce || window.innerWidth < 700) p = 0;   /* téléphone : pas d'effet de flottement au scroll */
        o.cur = o.cur === null ? p : o.cur + (p - o.cur) * 0.12;
        o.el.style.setProperty('--rp', o.cur.toFixed(3));
        o.el.style.setProperty('--ra', Math.abs(o.cur).toFixed(3));
      }
      requestAnimationFrame(tick);
    };
    setInterval(setup, 300); setup(); requestAnimationFrame(tick);
  }

  initLulu() {
    if (this.luOn) return;
    this.luOn = true;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const L = [];
    const open = (src) => {
      const lb = document.createElement('div'); lb.className = 'lu-lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-label', 'Agrandissement');
      const im = document.createElement('img'); im.src = src; im.alt = ''; lb.appendChild(im); document.body.appendChild(lb);
      requestAnimationFrame(() => lb.classList.add('on'));
      const close = () => { document.removeEventListener('keydown', key, true); lb.classList.remove('on'); setTimeout(() => lb.remove(), 300); if (this.sfx) this.sfx('close'); };
      const key = (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
      document.addEventListener('keydown', key, true); lb.addEventListener('click', close);
      if (this.sfx) this.sfx('open');
    };
    const norm = (a) => ((a % 360) + 540) % 360 - 180;
    const setup = () => {
      document.querySelectorAll('.lu-st:not([data-lu])').forEach((el) => {
        el.setAttribute('data-lu', '1');
        const sc = el.querySelector('.lu-sc'), ob = el.querySelector('.lu-ob'), A = el.querySelector('.lu-A'), SH = el.querySelector('.lu-sh');
        const o = { el, sc, ob, A, SH, ry: -38, rx: 14, vy: 0, vx: 0, a: 0, at: 0, va: 0, mode: 'turn', drag: false, moved: 0, lx: 0, ly: 0, hx: 0, hy: 0 };
        const toggle = () => { o.at = o.at > 90 ? 0 : 180; if (this.sfx) this.sfx(o.at ? 'open' : 'close'); };
        sc.addEventListener('pointerdown', (e) => {
          o.drag = true; o.moved = 0; o.lx = e.clientX; o.ly = e.clientY; o.vy = 0; o.vx = 0; o.va = 0;
          o.mode = e.target.closest && e.target.closest('.lu-A') ? 'fold' : 'turn';
          sc.classList.add('dg');
          try { sc.setPointerCapture(e.pointerId); } catch (_) {}
        });
        sc.addEventListener('pointermove', (e) => {
          const r = sc.getBoundingClientRect();
          o.hx = ((e.clientX - r.left) / r.width - 0.5) * 2; o.hy = ((e.clientY - r.top) / r.height - 0.5) * 2;
          if (!o.drag) return;
          const dx = e.clientX - o.lx, dy = e.clientY - o.ly; o.lx = e.clientX; o.ly = e.clientY;
          o.moved += Math.abs(dx) + Math.abs(dy);
          if (o.mode === 'fold') {
            const sign = Math.abs(norm(o.ry)) > 90 ? -1 : 1;
            const d = -dx * sign * 180 / (r.width / 2 * 1.1);
            o.a = Math.max(0, Math.min(180, o.a + d)); o.va = d; o.at = o.a;
          } else {
            o.ry += dx * 0.5; o.rx = Math.max(-38, Math.min(38, o.rx - dy * 0.3));
            o.vy = dx * 0.5; o.vx = -dy * 0.3;
          }
        });
        const up = () => {
          if (!o.drag) return; o.drag = false; sc.classList.remove('dg');
          if (o.moved < 6) { toggle(); return; }
          if (o.mode === 'fold') { o.at = (o.a + o.va * 8) > 90 ? 180 : 0; if (this.sfx) this.sfx(o.at ? 'open' : 'close'); }
        };
        sc.addEventListener('pointerup', up); sc.addEventListener('pointercancel', up);
        sc.addEventListener('pointerleave', () => { o.hx = 0; o.hy = 0; });
        sc.addEventListener('keydown', (e) => {
          if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); o.vy = e.key === 'ArrowLeft' ? -16 : 16; }
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
        });
        const bt = el.querySelector('.lu-bt');
        if (bt) bt.addEventListener('click', () => open(sc.getAttribute(o.a > 90 ? 'data-in' : 'data-out')));
        L.push(o);
      });
    };
    const tick = () => {
      for (let k = L.length - 1; k >= 0; k--) {
        const o = L[k];
        if (!o.el.isConnected) { L.splice(k, 1); continue; }
        const rp = parseFloat(o.el.style.getPropertyValue('--rp')) || 0;
        if (!o.drag) {
          o.ry += o.vy; o.vy *= 0.94;
          o.rx += o.vx; o.vx *= 0.9;
          const near = Math.round(o.ry / 180) * 180;
          o.ry += (near - o.ry) * (Math.abs(o.vy) < 3 ? 0.09 : 0.012);
          o.rx += ((reduce ? 0 : o.hy * -6) - o.rx) * 0.07;
          const dA = o.at - o.a;
          if (Math.abs(dA) < 0.15) o.a = o.at; else o.a += dA * 0.11 + Math.sign(dA) * 0.35;
          if (Math.abs(o.at - o.a) < 0.4) o.a = o.at;
        }
        const op = o.a / 180;
        const ryv = o.ry + (reduce ? 0 : o.hx * 6) + rp * -14, rxv = o.rx + rp * 8;
        o.ob.style.transformOrigin = (75 - 25 * op).toFixed(2) + '% 50%';
        o.ob.style.transform = 'translate3d(' + (-25 * (1 - op)).toFixed(2) + '%,0,0) rotateX(' + rxv.toFixed(2) + 'deg) rotateY(' + ryv.toFixed(2) + 'deg)';
        o.A.style.transform = 'translate3d(0,0,3px) rotateY(' + (-o.a).toFixed(2) + 'deg)';
        const sn = Math.sin(o.a * Math.PI / 180);
        const st = o.sc.style;
        st.setProperty('--sa', (sn * 0.32).toFixed(3));
        st.setProperty('--cs', (sn * 0.85).toFixed(3));
        st.setProperty('--iv', Math.min(1, op * 1.4).toFixed(3));
        st.setProperty('--g', Math.sin((o.ry + o.hx * 10) * Math.PI / 180).toFixed(3));
        const c = Math.abs(Math.cos(o.ry * Math.PI / 180));
        st.setProperty('--sw', (0.35 + 0.65 * c).toFixed(3));
        st.setProperty('--so', (0.45 + 0.55 * c).toFixed(3));
        const sl = (27 - 19 * op).toFixed(2) + '%';
        o.SH.style.left = sl; o.SH.style.right = sl;
      }
      requestAnimationFrame(tick);
    };
    setInterval(setup, 300); setup(); requestAnimationFrame(tick);
  }

  initEar() {
    if (this.earOn) return;
    this.earOn = true;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const S = { el: null, cv: null, ctx: null, th: 0, om: 0, last: 0, raf: 0, lx: null, ly: null, ok: false };
    const PX = 212, PY = 27;
    const setup = () => {
      const el = document.querySelector('.hc-ear');
      if (!el || el === S.el) return;
      S.el = el; S.ok = false; S.th = 0; S.om = 0;
      const ready = () => {
        try {
          const cv = document.createElement('canvas'); cv.width = el.naturalWidth; cv.height = el.naturalHeight;
          const cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(el, 0, 0);
          cx.getImageData(0, 0, 1, 1); S.cv = cv; S.ctx = cx; S.ok = true;
        } catch (_) { S.ok = false; }
      };
      if (el.complete && el.naturalWidth) ready(); else el.addEventListener('load', ready, { once: true });
    };
    const hit = (px, py) => {
      const el = S.el; if (!el || !el.isConnected) return false;
      const inn = el.parentNode.getBoundingClientRect(); const s = inn.width / 1920;
      if (!s) return false;
      const pvx = inn.left + 1322 * s, pvy = inn.top + 622 * s;
      let rx = px - pvx, ry = py - pvy;
      const c = Math.cos(-S.th), n = Math.sin(-S.th);
      const ux = (rx * c - ry * n) / s + PX, uy = (rx * n + ry * c) / s + PY;
      if (ux < -6 || uy < -6 || ux > el.naturalWidth + 6 || uy > el.naturalHeight + 6) return false;
      if (!S.ok) return ux >= 0 && uy >= 0 && ux <= el.naturalWidth && uy <= el.naturalHeight;
      for (let dx = -5; dx <= 5; dx += 5) for (let dy = -5; dy <= 5; dy += 5) {
        const x = Math.round(ux + dx), y = Math.round(uy + dy);
        if (x < 0 || y < 0 || x >= S.cv.width || y >= S.cv.height) continue;
        if (S.ctx.getImageData(x, y, 1, 1).data[3] > 40) return true;
      }
      return false;
    };
    const tick = (now) => {
      S.raf = 0;
      const dt = Math.min(0.033, (now - (S.last || now)) / 1000) || 0.016; S.last = now;
      const k = 20, cdamp = 1.5;
      S.om += (-k * S.th - cdamp * S.om) * dt;
      S.th += S.om * dt;
      if (S.th > 0.75) { S.th = 0.75; S.om *= -0.4; } else if (S.th < -0.75) { S.th = -0.75; S.om *= -0.4; }
      if (S.el) S.el.style.transform = 'rotate(' + S.th.toFixed(4) + 'rad)';
      if (Math.abs(S.th) > 0.0008 || Math.abs(S.om) > 0.01) S.raf = requestAnimationFrame(tick);
      else { S.th = 0; S.om = 0; S.last = 0; if (S.el) S.el.style.transform = ''; }
    };
    window.addEventListener('pointermove', (e) => {
      if (reduce || !S.el) { return; }
      const ly = S.ly, lx = S.lx; S.lx = e.clientX; S.ly = e.clientY;
      if (ly === null || ly === undefined) return;
      const dy = e.clientY - ly, dx = e.clientX - lx;
      if (!hit(e.clientX, e.clientY)) return;
      S.om += -dy * 0.07 + dx * 0.012;
      S.om = Math.max(-9, Math.min(9, S.om));
      if (!S.raf) { S.last = 0; S.raf = requestAnimationFrame(tick); }
    }, { passive: true });
    setInterval(setup, 400); setup();
  }
  initVh() {
    if (this.vhOn) return;
    this.vhOn = true;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const L = [];
    /* téléphone : pas de glisser ni de rotation automatique, mais des flèches ‹ › */
    const isMob = () => (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) || window.innerWidth < 700;
    const setup = () => {
      document.querySelectorAll('.vh:not([data-ok])').forEach((el) => {
        el.setAttribute('data-ok', '1');
        const st = el.querySelector('.vh-st'), sc = el.querySelector('.vh-sc');
        const o = { el, st, sc, on: true, sp: 0, extra: 0, down: false, moved: 0, lx: 0, last: 0, tx: 0, cx: 0, mob: isMob(), idx: 0, tgt: null };
        if ('IntersectionObserver' in window) new IntersectionObserver((e) => { o.on = e[0].isIntersecting; }, { rootMargin: '100px' }).observe(el);
        if (o.mob) {
          el.classList.add('vh-mob');
          const mk = (cls, label, txt, d) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'vh-btn ' + cls; b.setAttribute('aria-label', label); b.textContent = txt; b.addEventListener('click', (e) => { e.stopPropagation(); go(d); }); st.appendChild(b); return b; };
          const cnt = document.createElement('div'); cnt.className = 'vh-cnt'; st.appendChild(cnt);
          const go = (d) => { const N = sc.children.length; if (!N) return; o.idx = ((o.idx + d) % N + N) % N; o.tgt = o.idx; };
          mk('vh-prev', 'Image précédente', '‹', -1); mk('vh-next', 'Image suivante', '›', 1);
          o.cnt = cnt; o.tgt = 0;
        }
        st.addEventListener('pointerdown', (e) => { if (o.mob) return; o.down = true; o.moved = 0; o.lx = e.clientX; o.extra = 0; st.classList.add('dg'); try { st.setPointerCapture(e.pointerId); } catch (_) {} });
        st.addEventListener('pointermove', (e) => {
          const r = st.getBoundingClientRect(); o.tx = (e.clientX - r.left) / r.width - .5;
          if (!o.down) return;
          const dx = e.clientX - o.lx; o.lx = e.clientX; o.moved += Math.abs(dx);
          o.sp += dx; o.extra = dx * 0.9;
        });
        const up = () => { o.down = false; st.classList.remove('dg'); };
        st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up);
        st.addEventListener('wheel', (e) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { o.extra = Math.max(-60, Math.min(60, o.extra - e.deltaX * 0.25)); } }, { passive: true });
        st.addEventListener('click', (e) => {
          if (o.moved > 6) return;
          const c = e.target.closest && e.target.closest('.vh-c'); if (!c) return;
          const old = document.querySelector('.bk-lb'); if (old) old.remove();
          const lb = document.createElement('div'); lb.className = 'bk-lb';
          const im = document.createElement('img'); im.src = c.src; im.alt = '';
          lb.appendChild(im); document.body.appendChild(lb);
          requestAnimationFrame(() => lb.classList.add('on'));
        });
        L.push(o);
      });
      for (let i = L.length - 1; i >= 0; i--) if (!document.body.contains(L[i].el)) L.splice(i, 1);
    };
    let lastT = 0;
    const frame = (now) => {
      requestAnimationFrame(frame);
      const dt = Math.min(3, lastT ? (now - lastT) / 16.67 : 1); lastT = now;
      for (const o of L) {
        if (!o.on) continue;
        const cards = o.sc.children, N = cards.length; if (!N) continue;
        const vh = o.st.clientHeight || window.innerHeight, vw = o.st.clientWidth || window.innerWidth;
        const narrow = vw < 600;   /* téléphone : cartes plus petites pour qu'on en voie plusieurs */
        const H = narrow ? Math.min(vh * 0.64, vw * 1.0, 520) : Math.min(vh * 0.7, 660), gap = narrow ? 18 : Math.max(28, vw * 0.035);
        const ws = [], cs = []; let acc = 0;
        for (let i = 0; i < N; i++) {
          const c = cards[i];
          const ar = (c.naturalWidth && c.naturalHeight) ? c.naturalWidth / c.naturalHeight : 1;
          const w = Math.min(H * ar, vw * (narrow ? 0.6 : 0.8)); ws.push(w); cs.push(acc + w / 2); acc += w + gap;
        }
        const T = acc;
        const step = Math.PI * 2 / N, avgW = acc / N;
        const R = Math.max(vw * 0.36, (avgW - gap * 0.5) * N / (Math.PI * 2) / 1.5);
        if (o.mob) {
          if (o.tgt !== null) { const want = o.tgt / N * T; let d = want - o.sp; d = ((d + T / 2) % T + T) % T - T / 2; o.sp += d * Math.min(1, 0.14 * dt); if (Math.abs(d) < 0.2) o.sp = want; }
          if (o.cnt) o.cnt.textContent = (o.idx + 1) + ' / ' + N;
        } else
        if (!o.down) { o.extra *= Math.pow(0.94, dt); o.sp += (reduce ? 0 : 0.9 * dt) + o.extra * dt; }
        o.sp = ((o.sp % T) + T) % T;
        o.cx += (o.tx - o.cx) * 0.05;
        o.sc.style.transform = 'rotateY(' + (o.cx * -5).toFixed(2) + 'deg)';
        const base = o.sp / T * Math.PI * 2;
        for (let i = 0; i < N; i++) {
          const c = cards[i];
          let th = base - i * step; th = ((th + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI; th = th + 0.35 * Math.sin(th);
          const cs_ = Math.cos(th), sn = Math.sin(th);
          const al = 0.62 + 0.38 * sm(-0.2, 0.6, cs_);
          const vis = al > 0.003;
          c.style.display = vis ? '' : 'none';
          if (!vis) continue;
          const w = Math.min(ws[i], R * step * 1.5 * 0.92 - gap * 0.3);
          c.style.width = w.toFixed(0) + 'px'; c.style.height = H.toFixed(0) + 'px';
          c.style.transform = 'translate(-50%,-50%) translate3d(' + (R * sn).toFixed(1) + 'px,0,' + (R * cs_ - R).toFixed(1) + 'px) rotateY(' + (Math.sin(th) * 0.8 * 57.2958).toFixed(2) + 'deg) scale(' + (0.42 + 0.58 * sm(-0.6, 0.75, cs_)).toFixed(3) + ')';
          c.style.opacity = al.toFixed(3);
          c.style.filter = 'blur(' + (sm(0.06, 1.15, Math.abs(th)) * (narrow ? 0 : 4.5)).toFixed(2) + 'px) brightness(' + (0.72 + 0.28 * cs_).toFixed(2) + ')';
          c.style.zIndex = Math.round(1000 + cs_ * 500);
          c.style.pointerEvents = cs_ > 0.5 ? 'auto' : 'none';
        }
      }
    };
    setInterval(setup, 300);
    requestAnimationFrame(frame);
  }

  initDrag() {
    if (this.dgOn) return;
    this.dgOn = true;
    let cur = null;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    document.addEventListener('pointerdown', (e) => {
      const t = e.target && e.target.closest ? e.target.closest('.dg') : null;
      if (!t || (e.pointerType === 'mouse' && e.button !== 0)) return;
      cur = { t, x: e.clientX, y: e.clientY, bx: parseFloat(t.dataset.tx) || 0, by: parseFloat(t.dataset.ty) || 0, lx: e.clientX, moved: false, id: e.pointerId };
    });
    document.addEventListener('pointermove', (e) => {
      if (!cur) return;
      const dx = e.clientX - cur.x, dy = e.clientY - cur.y;
      if (!cur.moved) {
        if (Math.hypot(dx, dy) < 5) return;
        cur.moved = true;
        cur.t.classList.add('dragging');
        cur.t.style.transition = 'none';
        this.dgz = (this.dgz || 5) + 1;
        cur.t.style.zIndex = String(this.dgz);
        try { cur.t.setPointerCapture(cur.id); } catch (_) {}
        if (this.sfx) this.sfx('open');
      }
      e.preventDefault();
      const tx = cur.bx + dx, ty = cur.by + dy;
      cur.t.dataset.tx = tx; cur.t.dataset.ty = ty;
      cur.t.style.setProperty('--tx', tx.toFixed(1) + 'px'); cur.t.style.setProperty('--ty', ty.toFixed(1) + 'px');
      cur.t.style.rotate = clamp((e.clientX - cur.lx) * 0.9, -7, 7).toFixed(1) + 'deg';
      cur.lx = e.clientX;
    }, { passive: false });
    const end = () => {
      if (!cur) return;
      const t = cur.t;
      if (cur.moved) {
        t.classList.remove('dragging');
        t.style.transition = 'rotate .5s cubic-bezier(.34,1.6,.5,1)';
        t.style.rotate = '0deg';
        setTimeout(() => { t.style.transition = ''; }, 600);
      }
      cur = null;
    };
    document.addEventListener('pointerup', end);
    document.addEventListener('pointercancel', end);
    document.addEventListener('dblclick', (e) => {
      const t = e.target && e.target.closest ? e.target.closest('.dg') : null;
      if (!t) return;
      t.style.transition = 'translate .7s cubic-bezier(.34,1.5,.5,1)';
      t.dataset.tx = 0; t.dataset.ty = 0;
      t.style.setProperty('--tx', '0px'); t.style.setProperty('--ty', '0px');
      setTimeout(() => { t.style.transition = ''; }, 800);
    });
  }
  initClock() {
    const el = document.getElementById('clk');
    if (!el || this.clk) return;
    this.clk = true;
    let tz = 'Europe/Paris';
    try { const z = Intl.DateTimeFormat().resolvedOptions().timeZone; if (z) { new Intl.DateTimeFormat('fr-FR', { timeZone: z }); tz = z; } } catch (e) {}
    const city = (tz.split('/').pop() || 'Paris').replace(/_/g, ' ');
    try { el.parentNode.setAttribute('aria-label', 'Date et heure à ' + city); } catch (e) {}
    const f = new Intl.DateTimeFormat('fr-FR', { timeZone: tz, weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
    const short = new Intl.DateTimeFormat('fr-FR', { timeZone: tz, day: 'numeric', month: 'short' });
    const tick = () => {
      const now = new Date();
      const p = {};
      f.formatToParts(now).forEach((x) => { p[x.type] = x.value; });
      const one = '<span class="it"><span class="dl">' + city + ' · ' + p.weekday + ' ' + p.day + ' ' + p.month + '</span><span class="ds">' + short.format(now) + '</span><span class="sep">·</span><b>' + p.hour + '<i>:</i>' + p.minute + '<i>:</i><em>' + p.second + '</em></b><i class="st"></i></span>';
      el.innerHTML = one.repeat(16);
    };
    tick();
    setInterval(tick, 1000);
  }
  initTrail() {
    if (this.tr) return;
    this.tr = true;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches)) return;
    const c = document.createElement('canvas');
    c.setAttribute('aria-hidden', 'true');
    c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999';
    document.body.appendChild(c);
    const g = c.getContext('2d');
    let W = 0, H = 0, dpr = 1, raf = 0, lx = -99, ly = -99;
    const size = () => { dpr = Math.min(window.devicePixelRatio || 1, 2); W = window.innerWidth; H = window.innerHeight; c.width = W * dpr; c.height = H * dpr; };
    size();
    window.addEventListener('resize', size);
    const ps = [];
    const cols = ['#B6F500', '#FF8FC8', '#FFE066', '#8FD3FF', '#FFFFFF'];
    const star = (x, y, r, rot) => {
      g.save(); g.translate(x, y); g.rotate(rot); g.beginPath();
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? r * 0.38 : r; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
      g.closePath(); g.fill(); g.restore();
    };
    const loop = (now) => {
      raf = 0;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, H);
      for (let i = ps.length - 1; i >= 0; i--) {
        const p = ps[i], a = (now - p.t) / p.life;
        if (a >= 1) { ps.splice(i, 1); continue; }
        p.x += p.vx; p.y += p.vy; p.vy += 0.03;
        g.globalAlpha = 1 - a;
        g.fillStyle = p.c;
        star(p.x, p.y, p.r * (1 - a * 0.5), p.rot + a * 3);
      }
      g.globalAlpha = 1;
      if (ps.length) raf = requestAnimationFrame(loop);
    };
    document.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const dx = e.clientX - lx, dy = e.clientY - ly;
      if (dx * dx + dy * dy < 24 * 24) return;
      lx = e.clientX; ly = e.clientY;
      for (let k = 0; k < 2; k++) {
        ps.push({ x: e.clientX + (Math.random() - 0.5) * 10, y: e.clientY + (Math.random() - 0.5) * 10, vx: (Math.random() - 0.5) * 0.9, vy: Math.random() * 0.6 - 0.4, r: 3 + Math.random() * 4.5, c: cols[Math.floor(Math.random() * cols.length)], t: performance.now(), life: 600 + Math.random() * 500, rot: Math.random() * 3 });
      }
      if (ps.length > 90) ps.splice(0, ps.length - 90);
      if (!raf) raf = requestAnimationFrame(loop);
    });
  }
  initPaint() {
    const c = document.getElementById('paint');
    if (!c || c.__p) return;
    c.__p = true;
    // Coloriage au crayon : grain de crayon de couleur, le tracé s'efface en douceur après ~10 s.
    c.width = 1440; c.height = 540;
    const g = c.getContext('2d');
    const buckets = [];
    const HOLD = 10000, FADE = 2500, WIN = 400;
    let down = false, hue = Math.random() * 360, acc = 0, prev = null, raf = 0;
    const bucketFor = (now) => {
      let b = buckets[buckets.length - 1];
      if (!b || now - b.t > WIN) {
        const cv = document.createElement('canvas'); cv.width = c.width; cv.height = c.height;
        b = { t: now, cv, g: cv.getContext('2d') }; buckets.push(b);
      }
      return b;
    };
    const loop = (now) => {
      raf = 0;
      g.clearRect(0, 0, c.width, c.height);
      for (let i = buckets.length - 1; i >= 0; i--) if (now - buckets[i].t > HOLD + FADE) buckets.splice(i, 1);
      buckets.forEach((b) => {
        const age = now - b.t;
        g.globalAlpha = age > HOLD ? Math.max(0, 1 - (age - HOLD) / FADE) : 1;
        g.drawImage(b.cv, 0, 0);
      });
      for (let i = sparks.length - 1; i >= 0; i--) if (now - sparks[i].t > HOLD + FADE) sparks.splice(i, 1);
      sparks.forEach((p) => {
        const age = now - p.t, al = age > HOLD ? Math.max(0, 1 - (age - HOLD) / FADE) : 1;
        const tw = Math.max(0, Math.sin(now / 130 + p.ph));
        if (tw < 0.25 || al <= 0) return;
        g.globalAlpha = al * tw; g.fillStyle = '#fff';
        const r = p.s * (0.5 + tw);
        g.beginPath();
        for (let q = 0; q < 8; q++) { const a = q * Math.PI / 4, rr = q % 2 ? r * 0.2 : r * 2.2; g.lineTo(p.x + Math.cos(a) * rr, p.y + Math.sin(a) * rr); }
        g.closePath(); g.fill();
      });
      g.globalAlpha = 1;
      if (buckets.length) raf = requestAnimationFrame(loop);
    };
    const sparks = [];
    const pencil = (bg, x0, y0, x1, y1, k, h, now) => {
      // Crayon boule à facettes : petites tuiles-miroirs argentées teintées, qui scintillent.
      const dist = Math.hypot(x1 - x0, y1 - y0) || 0.01;
      const T = 2.6 * k, R = 7.2 * k;
      const n = Math.max(1, Math.ceil(dist / (T * 0.8)));
      for (let i = 0; i <= n; i++) {
        const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
        const gx0 = Math.floor((x - R) / T), gx1 = Math.ceil((x + R) / T), gy0 = Math.floor((y - R) / T), gy1 = Math.ceil((y + R) / T);
        for (let gx = gx0; gx <= gx1; gx++) for (let gy = gy0; gy <= gy1; gy++) {
          const cx = (gx + 0.5) * T, cy = (gy + 0.5) * T;
          const dd = Math.hypot(cx - x, cy - y);
          if (dd > R || Math.random() < 0.28) continue;
          const sat = Math.random() < 0.7 ? 0 : 8;
          const l = 42 + Math.random() * 54;
          const hh = 215;
          bg.fillStyle = 'hsla(' + hh.toFixed(0) + ',' + sat + '%,' + l.toFixed(0) + '%,0.96)';
          bg.fillRect(gx * T + 0.35 * k, gy * T + 0.35 * k, T - 0.7 * k, T - 0.7 * k);
          if (Math.random() < 0.18) { bg.fillStyle = 'rgba(255,255,255,0.85)'; bg.fillRect(gx * T + 0.35 * k, gy * T + 0.35 * k, (T - 0.7 * k) * 0.45, (T - 0.7 * k) * 0.45); }
        }
        if (Math.random() < 0.22) sparks.push({ x: x + (Math.random() - 0.5) * R * 1.6, y: y + (Math.random() - 0.5) * R * 1.6, s: (1.4 + Math.random() * 2.2) * k, ph: Math.random() * 6.28, t: now });
      }
    };
    const add = (e, conn) => {
      const now = performance.now();
      const r = c.getBoundingClientRect();
      const k = c.width / Math.max(1, r.width);
      const x = (e.clientX - r.left) * k, y = (e.clientY - r.top) * k;
      const b = bucketFor(now);
      if (prev && conn) {
        const d = Math.hypot(x - prev.x, y - prev.y) / k;
        acc += d; hue += d * 0.7;
        if (acc > 70) { acc = 0; if (this.sfx) this.sfx('spark'); }
        pencil(b.g, prev.x, prev.y, x, y, k, hue, now);
      } else {
        pencil(b.g, x, y, x, y, k, hue, now);
      }
      prev = { x, y };
      if (!raf) raf = requestAnimationFrame(loop);
    };
    c.addEventListener('pointerdown', (e) => {
      down = true; prev = null;
      try { c.setPointerCapture(e.pointerId); } catch (_) {}
      e.preventDefault();
      add(e, false);
    });
    c.addEventListener('pointermove', (e) => { if (down) add(e, true); });
    const up = () => { down = false; prev = null; };
    c.addEventListener('pointerup', up);
    c.addEventListener('pointercancel', up);
    c.addEventListener('dblclick', () => { buckets.length = 0; sparks.length = 0; g.clearRect(0, 0, c.width, c.height); });
  }
  initAudio() {
    if (this.au) return;
    this.au = true;
    let saved = null;
    try { saved = localStorage.getItem('cami-sound'); } catch (_) {}
    const on = saved !== 'off';
    if (!on) this.setState({ snd: false });
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const A = { ctx: null, master: null, fx: null, pad: null, on, last: 0 };
    const boot = () => {
      if (A.ctx) { if (A.ctx.state === 'suspended') A.ctx.resume(); return; }
      const ctx = A.ctx = new AC();
      const master = A.master = ctx.createGain();
      master.gain.value = A.on ? 0.5 : 0;
      master.connect(ctx.destination);
      const dl = ctx.createDelay(1); dl.delayTime.value = 0.27;
      const fb = ctx.createGain(); fb.gain.value = 0.38;
      const wet = ctx.createGain(); wet.gain.value = 0.35;
      dl.connect(fb); fb.connect(dl); dl.connect(wet); wet.connect(master);
      A.fx = dl;
      const conv = ctx.createConvolver();
      const ilen = Math.floor(ctx.sampleRate * 3), ib = ctx.createBuffer(2, ilen, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) { const d = ib.getChannelData(ch); for (let i = 0; i < ilen; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / ilen, 2.6); }
      conv.buffer = ib;
      const cw = ctx.createGain(); cw.gain.value = 0.6;
      conv.connect(cw); cw.connect(master);
      A.rev = conv;
      // musique d'ambiance : accords doux + notes de cloche aléatoires (pentatonique)
      const chords = [[146.83, 174.61, 220, 261.63, 329.63], [98, 174.61, 246.94, 329.63], [130.81, 164.81, 246.94, 293.66], [110, 164.81, 196, 246.94]];
      let ci = 0;
      const live = () => A.on && A.ctx && A.ctx.state === 'running' && !document.hidden;
      const chord = () => {
        if (live()) {
          chords[ci % chords.length].forEach((fr, k) => A.rhodes(fr, k * 0.045, 0.03, 4.6));
          ci++;
        }
        A.tc = setTimeout(chord, 6000);
      };
      const bell = () => {
        if (live()) A.pluck(261.63 * Math.pow(2, ([0, 2, 4, 7, 9][Math.floor(Math.random() * 5)] + 12 * (1 + Math.floor(Math.random() * 2))) / 12), 0, 0.035);
        A.tb = setTimeout(bell, 1300 + Math.random() * 2200);
      };
      setTimeout(chord, 400);
      setTimeout(bell, 3200);
    };
    ['pointerdown', 'keydown', 'touchstart'].forEach((ev) => document.addEventListener(ev, boot, { passive: true }));
    const note = (f, when, dur, type, vol, send) => {
      if (!A.ctx || !A.on || A.ctx.state !== 'running') return;
      const ctx = A.ctx, t = ctx.currentTime + (when || 0);
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol || 0.1, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + (dur || 0.4));
      o.connect(g); g.connect(A.master);
      if (send) { const sg = ctx.createGain(); sg.gain.value = send; g.connect(sg); sg.connect(A.fx); sg.connect(A.rev); }
      o.start(t); o.stop(t + (dur || 0.4) + 0.05);
    };
    const out = (g, send) => {
      g.connect(A.master);
      if (send) { const sg = A.ctx.createGain(); sg.gain.value = send; g.connect(sg); sg.connect(A.rev); sg.connect(A.fx); }
    };
    // piano électrique chaud (synthèse FM)
    A.rhodes = (f, when, vol, dur) => {
      if (!A.ctx || !A.on || A.ctx.state !== 'running') return;
      const ctx = A.ctx, t = ctx.currentTime + (when || 0), d = dur || 2.5;
      const car = ctx.createOscillator(), mod = ctx.createOscillator(), mg = ctx.createGain(), g = ctx.createGain();
      car.type = 'sine'; car.frequency.value = f;
      mod.type = 'sine'; mod.frequency.value = f * 14;
      mg.gain.setValueAtTime(f * 1.4, t); mg.gain.exponentialRampToValueAtTime(f * 0.04, t + 0.4);
      mod.connect(mg); mg.connect(car.frequency);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol || 0.05, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      car.connect(g); out(g, 0.8);
      car.start(t); mod.start(t); car.stop(t + d + 0.1); mod.stop(t + d + 0.1);
    };
    // pluck de synthé analogique (scie + filtre qui se ferme)
    A.pluck = (f, when, vol) => {
      if (!A.ctx || !A.on || A.ctx.state !== 'running') return;
      const ctx = A.ctx, t = ctx.currentTime + (when || 0);
      const lp = ctx.createBiquadFilter(), g = ctx.createGain();
      lp.type = 'lowpass'; lp.Q.value = 5;
      lp.frequency.setValueAtTime(3400, t); lp.frequency.exponentialRampToValueAtTime(420, t + 0.28);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol || 0.05, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
      [-7, 7].forEach((dt) => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = dt; o.connect(lp); o.start(t); o.stop(t + 0.6); });
      lp.connect(g); out(g, 0.7);
    };
    // voix « robot » : accord de scies passé dans un filtre à formant (voyelle qui s'ouvre)
    A.robot = (freqs, when, vol, up) => {
      if (!A.ctx || !A.on || A.ctx.state !== 'running') return;
      const ctx = A.ctx, t = ctx.currentTime + (when || 0);
      const bp = ctx.createBiquadFilter(), g = ctx.createGain();
      bp.type = 'bandpass'; bp.Q.value = 4;
      bp.frequency.setValueAtTime(up ? 400 : 1300, t); bp.frequency.exponentialRampToValueAtTime(up ? 1300 : 400, t + 0.55);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol || 0.06, t + 0.08);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
      freqs.forEach((fr) => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = fr; o.start(t); o.stop(t + 1); o.connect(bp); });
      bp.connect(g); out(g, 0.9);
    };
    const sc = [0, 2, 4, 7, 9];
    const hz = (deg, oct) => 261.63 * Math.pow(2, (sc[((deg % 5) + 5) % 5] + 12 * (Math.floor(deg / 5) + (oct || 0))) / 12);
    const whoosh = () => {
      if (!A.ctx || !A.on || A.ctx.state !== 'running') return;
      const ctx = A.ctx, t = ctx.currentTime;
      const len = Math.floor(ctx.sampleRate * 0.6), buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource(); src.buffer = buf;
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.2;
      bp.frequency.setValueAtTime(300, t); bp.frequency.exponentialRampToValueAtTime(2400, t + 0.5);
      const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.07, t + 0.18); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
      src.connect(bp); bp.connect(g); g.connect(A.master); src.start(t);
    };
    this.sfx = (k, a) => {
      const now = performance.now();
      if (k === 'hover') { if (now - A.last < 70) return; A.last = now; A.pluck(hz(a || 0, 1), 0, 0.05); }
      else if (k === 'tab') A.pluck(hz(a || 3, 2), 0, 0.04);
      else if (k === 'open') { A.robot([hz(0, 0), hz(2, 0), hz(4, 0)], 0, 0.05, true); [0, 2, 4, 7].forEach((d, i) => A.rhodes(hz(d, 1), 0.12 + i * 0.07, 0.05, 1.8)); }
      else if (k === 'close') { A.robot([hz(4, 0), hz(2, 0), hz(0, 0)], 0, 0.045, false); }
      else if (k === 'sun') { [0, 2, 4, 7, 9].forEach((d, i) => A.rhodes(hz(d, 1), i * 0.06, 0.05, 1.4)); }
      else if (k === 'moon') { [9, 7, 4, 2, 0].forEach((d, i) => A.rhodes(hz(d, 0), i * 0.08, 0.05, 1.8)); }
      else if (k === 'spark') { if (now - A.last < 45) return; A.last = now; note(hz(Math.floor(Math.random() * 10), 2) * (1 + Math.random() * 0.004), 0, 0.4, 'sine', 0.05, 0.85); }
      else if (k === 'pop') A.rhodes(hz(a || 0, 2), 0, 0.035, 1.2);
      else if (k === 'whoosh') whoosh();
    };
    this.setSound = (v) => {
      A.on = v;
      try { localStorage.setItem('cami-sound', v ? 'on' : 'off'); } catch (_) {}
      boot();
      if (A.master) A.master.gain.setTargetAtTime(v ? 0.5 : 0, A.ctx.currentTime, 0.15);
      if (v) setTimeout(() => this.sfx('sun'), 60);
    };
    document.addEventListener('pointerover', (e) => {
      if (e.pointerType === 'touch' || !e.target || !e.target.closest) return;
      const card = e.target.closest('.card');
      if (card) {
        if (this.hov === card) return;
        this.hov = card;
        this.sfx('hover', Array.prototype.indexOf.call(card.parentNode.children, card));
        return;
      }
      const tab = e.target.closest('.nav-f');
      if (tab) { if (this.hov === tab) return; this.hov = tab; this.sfx('tab', Array.prototype.indexOf.call(tab.parentNode.children, tab) + 2); return; }
      this.hov = null;
    });
  }
  renderVals() {
    const accent = this.props.accent ?? '#0B5FFF';
    const labels = { photo: 'Photographie', graph: 'Graphisme', film: 'Filmographie', edit: 'Édition' };
    // Catégories et formes à confirmer avec la propriétaire du site
    const projects = [
      {
        name: '6CLIC', d: ['photo', 'graph'], bg: '#F2D544', ink: '#141517', shape: 'square', img: 'assets/723d24149570a1c0e8ca986f83a66dd0.gif',
        rich: true, page: 'six',
        sub: 'Workshop · boucler la boucle',
        desc: [
          'Création d’une marque d’upcycling « 6clic ». Direction artistique inspirée de « Toilet Paper », basée sur des couleurs primaires et un univers décalé.',
          'Collection fabriquée à la main à partir de chutes de vêtements, comprenant un pull, un bob, une banane, une paire de boucles d’oreilles et une paire de lunettes.'
        ]
      },
      { name: 'Blue', d: 'graph', bg: '#C4483F', ink: '#FFFFFF', shape: 'stack', img: 'assets/8c0ca29070815694e706663c98b7aa5e.jpg', rich: true, page: 'blue' },
      { name: 'Balthazar', d: 'photo', bg: '#B98F68', ink: '#141517', shape: 'square', rich: true, page: 'photo', endImg: 'assets/14a47f78710570fabf6b633f737eb1c7.png', desc: ['Balthazar, bistro, cave, épicerie nantaise au cœur du quartier Graslin.\nPhotographe culinaire et graphiste.'], endText: 'Affiche pour « La Nuit des Tables de Nantes » 2023. Mettant en valeur les grillades de vache nantaise élevée par Nicolas Suteau & les vins de Mickael Salmon, à travers une dégustation.', img: 'assets/32f27861eb1196d746476a771fa360df.jpg', gallery: ['assets/d4e4903dab175da61066a6a817b5e343.webp', 'assets/3757cdfb1b48014423c540fe64d08e83.webp', 'assets/831ed74d354eb9c5a15ee5507e9fee77.webp', 'assets/de8c61fadd369dddf26115445a16f90b.webp', 'assets/27429368153d3b1bee9e0f78dc41a858.webp', 'assets/89a9212d49ea12ada8a21cdeeb9dc83d.webp', 'assets/c063a4fc5a7077766f526f37c5e14195.webp', 'assets/c2e32ee67aeb4bfdc5db4e74b8fe9ecb.webp', 'assets/63f917c28b3492069e17751c028dad89.webp', 'assets/f45b98fe3940a40ed344fa0f9772f7d9.webp', 'assets/be1700bf8ad42fc9025f3982f8986849.webp', 'assets/d441b1d1bca34a9279a76f16b6a64d79.webp', 'assets/466f24dafa1961e4da2d2d8d8921c01b.webp', 'assets/4e036aa5ae0f26b58e281b8ece16bbaf.webp', 'assets/ab7a27739280b1b6073c153b8a9ce57d.webp', 'assets/b2bc6b43cc8da9bb3afcfc99e8ec7a71.webp', 'assets/bac2a92780f12d30ce5b8bd7b29a06fb.webp', 'assets/b3a88fd6827702252aabdb6e37c0f5e9.webp', 'assets/b8f92ab8d0d831eaf989161781a59e6e.webp', 'assets/f8c550ef34f0fb7121db271e8690d09d.webp'] },
      { name: 'Nomade', d: 'graph', bg: '#6FA3D6', ink: '#141517', shape: 'quarter', img: 'assets/78ca17cc12421a364142ad60d9ae3b3d.webp', rich: true, page: 'nomade' },
      { name: 'Armani Caffè', d: 'film', bg: '#E4B9A8', ink: '#141517', shape: 'square', img: 'assets/bb0739c213dfb1375144fc49699969d2.jpg', rich: true, page: 'armani' },
      { name: 'Peinture', d: 'graph', bg: '#141517', ink: '#FFFFFF', shape: 'quatre', img: 'assets/a71a28b00197f914d84e9d7ae4632092.webp', rich: true, page: 'paint' },
      { name: 'Run', d: 'photo', bg: '#1F2A33', ink: '#FFFFFF', shape: 'square', img: 'assets/28f8a322297a89e7546d66f789af39a9.webp', rich: true, page: 'run' },
      { name: 'Colgate', oy: 0, d: 'graph', bg: '#D9B3C6', ink: '#141517', shape: 'stack', img: 'assets/f20caf1bf3f4f79052b0ebef1e12d668.webp', rich: true, page: 'colgate' },
      { name: 'Fleurs-feuilles-ciseaux', d: 'graph', bg: '#D9D4C4', ink: '#141517', shape: 'square', img: 'assets/caf97c6afdc814c43d4d4c53504ebed6.webp', rich: true, page: 'fleurs' },
      { name: 'Pommery', d: ['photo', 'graph'], lab: ['edit'], bg: '#9B6FB5', ink: '#141517', shape: 'quarter', img: 'assets/63adc04410dce10e7e5136cb450643bb.jpg', rich: true, page: 'pommery' },
      { name: 'Ricoré', d: 'graph', bg: '#2B59FF', ink: '#FFFFFF', shape: 'square', img: 'assets/d87f128e54eb45a9f28f46ae3b3d6291.jpg', layers: ['assets/839de5510a8177408a7c78cf57770bbe.webp', 'assets/5b73d80b4b8e68dd659c1d0dc21dbf1b.webp'], rich: true, page: 'ricore' },
      { name: 'Lulu’s', d: 'graph', lab: ['edit'], bg: '#BDA58F', ink: '#141517', shape: 'quatre', img: 'assets/4eaed454367857910109ccaca8c95487.jpg', rich: true, page: 'lulus' }
    ];
    const shapes = {
      square: '',
      stack: 'clip-path: url(#c-stack);',
      quatre: 'clip-path: url(#c-quatre);',
      quarter: 'border-radius: 0 60% 0 60%;'
    };
    const filter = this.state.filter;
    const gOrder = ['Fleurs-feuilles-ciseaux', 'Colgate', 'Nomade', 'Peinture', '6CLIC', 'Blue', 'Pommery'];
    const gRank = (n) => { const i = gOrder.indexOf(n); return i < 0 ? 99 : i; };
    const visible = projects
      .filter((p) => filter === 'all' || [].concat(p.d).indexOf(filter) >= 0)
      .map((p, i) => ({ p, i }))
      .sort((x, y) => (filter === 'graph' ? gRank(x.p.name) - gRank(y.p.name) : 0) || x.i - y.i)
      .map((x) => x.p)
      .map((p, i) => ({
        delay: ((i % 3) * 0.09).toFixed(2) + 's',
        name: p.name,
        open: () => { if (this.sfx) this.sfx('open'); this.setState({ openName: p.name }); },
        sub: p.sub || '',
        desc: p.desc || [],
        endImg: p.endImg || '',
        endText: p.endText || '',
        page: p.page || '',
        gallery: (p.gallery || []).map((u, gi) => ({ src: u, fx: ['rise', 'left', 'pop', 'right', 'skew', 'clip'][gi % 6], st: '--d: ' + ((gi % 2) * 0.12).toFixed(2) + 's' })),
        rich: !!p.rich,
        label: (p.lab || [].concat(p.d)).map((k) => labels[k]).join(' · '),
        img: p.img || '',
        hasImg: !!p.img,
        noImg: !p.img,
        oy: (p.oy || 0) + 'px',
        layers: (p.layers || []).map((u, j) => ({ src: u, style: 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;--f:' + (j ? -4.2 : 5) + ';--ph:' + (j ? 1.6 : 0) + 's' })),
        boxStyle: 'position: relative; overflow: hidden; aspect-ratio: 1 / 1; max-width: 100%; box-sizing: border-box; display: flex; align-items: center; justify-content: center; background: ' + p.bg + '; color: ' + p.ink + '; ' + shapes[p.shape]
      }));
    const defs = [
      { key: 'all', label: 'tout' },
      { key: 'photo', label: 'photographie' },
      { key: 'graph', label: 'graphisme' },
      { key: 'film', label: 'filmographie' }
    ];
    const filters = defs.map((f) => {
      const on = filter === f.key;
      return {
        label: f.label,
        pressed: on ? 'true' : 'false',
        pick: () => { if (this.sfx) this.sfx('tab'); this.setState({ filter: f.key }); },
        cls: on ? 'nav-f is-on' : 'nav-f',
        style: 'cursor: pointer; min-height: 44px; padding: 0 22px; border: 0; border-radius: 0; background: transparent; font-size: 20px; font-weight: 400;'
      };
    });
    // Fiche projet ouverte (navigation précédent / suivant dans la liste filtrée)
    const names = visible.map((v) => v.name);
    const at = names.indexOf(this.state.openName);
    const emptyDesc = '[Description du projet : le contexte, ton rôle et les outils utilisés.]';
    let detail = { layers: [], on: false, name: '', label: '', img: '', hasImg: false, boxStyle: '', position: '', sub: '', hasSub: false, desc1: '', desc2: '', hasDesc2: false, rich: false, plain: true, gallery: [], hasGallery: false, endImg: '', hasEndImg: false, endText: '', hasEndText: false, isSix: false, isBlue: false, isPhoto: false, isNomade: false, isArmani: false, isPaint: false, isRun: false, isColgate: false, isFleurs: false, isRicore: false, isPommery: false, close: () => {}, prev: () => {}, next: () => {} };
    if (at >= 0) {
      const cur = visible[at];
      const go = (step) => () => { if (this.sfx) this.sfx('tab'); this.setState({ openName: names[(at + step + names.length) % names.length] }); const top = () => { const d = document.querySelector('[role="dialog"][aria-modal="true"]'); if (d) { d.scrollTop = 0; } }; top(); setTimeout(top, 30); setTimeout(top, 200); };
      detail = {
        on: true,
        name: cur.name,
        label: cur.label,
        img: cur.img,
        hasImg: cur.hasImg,
        boxStyle: cur.boxStyle,
        layers: cur.layers,
        sub: cur.sub,
        hasSub: !!cur.sub,
        desc1: cur.desc[0] || emptyDesc,
        desc2: cur.desc[1] || '',
        hasDesc2: !!cur.desc[1],
        rich: cur.rich,
        plain: !cur.rich,
        gallery: cur.gallery,
        hasGallery: cur.gallery.length > 0, galPlain: cur.gallery.length > 0 && cur.page !== 'photo', galVx: cur.gallery.length > 0 && cur.page === 'photo',
        endImg: cur.endImg,
        hasEndImg: !!cur.endImg,
        endText: cur.endText,
        hasEndText: !!cur.endText,
        isSix: cur.page === 'six',
        isBlue: cur.page === 'blue',
        isPhoto: cur.page === 'photo',
        isNomade: cur.page === 'nomade',
        isArmani: cur.page === 'armani',
        isPaint: cur.page === 'paint',
        isRun: cur.page === 'run',
        isColgate: cur.page === 'colgate',
        isFleurs: cur.page === 'fleurs',
        isRicore: cur.page === 'ricore',
        isPommery: cur.page === 'pommery',
        isLulus: cur.page === 'lulus',
        position: String(at + 1).padStart(2, '0') + ' / ' + String(names.length).padStart(2, '0'),
        close: () => { if (this.sfx) this.sfx('close'); this.setState({ openName: null }); },
        prev: go(-1),
        next: go(1)
      };
    }
    const dark = this.state.dark;
    const toggleTheme = () => {
      const next = !this.state.dark;
      try { localStorage.setItem('cami-theme', next ? 'dark' : 'light'); } catch (_) {}
      if (this.sfx) this.sfx(next ? 'moon' : 'sun');
      this.setState({ dark: next });
    };
    const snd = this.state.snd;
    const toggleSound = () => { const next = !this.state.snd; this.setState({ snd: next }); if (this.setSound) this.setSound(next); };
    return { accent, visible, isFilm: filter === 'film', notFilm: filter !== 'film' && filter !== 'photo', isPhotoF: filter === 'photo', filters, detail, dark, light: !dark, themeCls: dark ? 'th-dark' : 'th-light', themeLabel: dark ? 'Passer en mode clair' : 'Passer en mode sombre', toggleTheme, snd, muted: !snd, sndLabel: snd ? 'Couper le son' : 'Activer le son', toggleSound };
  }
}

/* ---- Démarrage ---- */
DC.mount(Component, { root: '#app', template: '#app-template', props: { accent: '#0B5FFF' } });

/* Clic sur le logo cämi : retour en haut + l'animation d'intro se rejoue */
(function () {
  var animSrc = null;
  function hero() { return document.querySelector('.hero-cami'); }
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[href="#haut"]');
    if (!a) return;
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    var img = hero();
    if (!img) return;
    if (!animSrc) animSrc = window.__heroAnimSrc || img.getAttribute('src');
    document.querySelectorAll('.hero-logo,.hero-img').forEach(function (n) { n.style.animation = ''; });
    var fresh = img.cloneNode(false);
    fresh.setAttribute('src', animSrc);
    img.replaceWith(fresh);   /* nouveau noeud : déclenche le rejeu d'intro (voir componentDidMount) */
  });
  var first = hero();
  if (first) window.__heroAnimSrc = first.getAttribute('src');
})();
