/* =========================================================
   Pranay Kumar — Portfolio 2026
   Plain JS, no dependencies. Edit the DATA section to fill in
   your hero words, journey milestones and books.
   ========================================================= */

/* ------------------------- DATA ------------------------- */

// Hero: each stage = one big word + one of your sketches.
const STAGES = [
  { key: 'engineer',  img: 'assets/engineer.webp',  lines: ['ENGI', 'NEER'], note: 'built with logic',  tags: ['Build', 'Break', 'Debug', 'Repeat'],         theme: 'light' },
  { key: 'reader',    img: 'assets/reader.webp',    lines: ['REA', 'DER'],   note: 'one more chapter',  tags: ['Stories', 'Ideas', 'Margins', 'Late Nights'],       theme: 'dark'  },
  { key: 'thinker',   img: 'assets/thinker.webp',   lines: ['THIN', 'KER'],  note: 'lost in thought',   tags: ['Questions', 'First Principles', 'Design', 'Daydreams'], theme: 'light' },
  { key: 'developer', img: 'assets/developer.webp', lines: ['DEVE', 'LOPER'],note: 'ships at 2 a.m.',   tags: ['JavaScript', 'Python', 'C', 'The Web'],             theme: 'dark'  },
];

// Journey: left empty on purpose — fill these in later.
// Any field left as '' shows a dashed placeholder on the site.
const JOURNEY = [
  { year: '', kicker: '', title: '', desc: '', note: '' },
  { year: '', kicker: '', title: '', desc: '', note: '' },
  { year: '', kicker: '', title: '', desc: '', note: '' },
  { year: '', kicker: '', title: '', desc: '', note: '' },
  { year: '', kicker: '', title: '', desc: '', note: '' },
  { year: '', kicker: '', title: '', desc: '', note: '' },
  { year: '', kicker: '', title: '', desc: '', note: '' },
  { year: '', kicker: '', title: '', desc: '', note: '' },
];

// Projects: left empty on purpose. Add an image path, title, short description,
// tags and links for each one. Empty fields show a blank frame / dashed lines.
const PROJECTS = Array.from({ length: 6 }, () => ({
  img: '',        // e.g. 'assets/projects/simulator.webp'
  title: '',
  desc: '',
  tags: [],       // e.g. ['Python', 'OS']
  github: '',
  live: '',
}));

// Bookshelf: replace with the books you've read.
const BOOKS = Array.from({ length: 22 }, (_, i) => ({
  title: '',          // e.g. 'Atomic Habits'
  author: '',         // e.g. 'James Clear'
  why: '',            // one or two lines on why it stayed with you
}));

/* ------------------------ HELPERS ----------------------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = t => 1 - Math.pow(1 - t, 3);
const easeIO = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
function rng(seed) { return () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const pad = n => String(n).padStart(2, '0');
const vh = () => window.innerHeight;
const vw = () => window.innerWidth;

/* ------------------------ CURSOR ------------------------ */
(() => {
  const c = $('.cursor');
  if (!c || matchMedia('(hover: none)').matches) return;
  let x = -100, y = -100, tx = -100, ty = -100;
  addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; });
  addEventListener('pointerover', e => c.classList.toggle('big', !!e.target.closest('a, button, .book, .dv-knob, .plug-handle')));
  (function loop() { x += (tx - x) * .22; y += (ty - y) * .22; c.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%)`; requestAnimationFrame(loop); })();
})();

/* ------------------------ LOADER ------------------------ */
// The loader video scans top → bottom. Under the scan line, "PRANAY" is built
// out of 0s and 1s that blend into the code. When the star used to glow,
// the digits light up (left → right) into the name, then glitch.
const Loader = (() => {
  const root = $('#loader'), video = $('.ld-video'), stage = $('.ld-stage');
  const cv = $('.ld-canvas'), ctx = cv.getContext('2d');
  const off = document.createElement('canvas'), octx = off.getContext('2d');   // digits (white)
  const glo = document.createElement('canvas'), gctx = glo.getContext('2d');   // digits tinted blue
  const SCAN = [[0.35, 0], [0.4, 28], [1, 113], [2, 276], [3, 446], [4, 607], [4.8, 711], [5.3, 720]];
  const T_LIT = 5.75, T_BURST = 7.15, T_DARK = 7.45, T_END = 8.4;
  const NAME = 'PRANAY', BLUE = '#2f5bff';
  let done = false, simStart = null, endAt = null, useSim = false, onDone = () => {};
  let W = 0, dpr = 1, cells = [], nameFont = '', digitFont = '', rowH = 0, frame = 0;

  const frontAt = t => {
    if (t <= SCAN[0][0]) return 0;
    for (let i = 1; i < SCAN.length; i++) {
      const [t1, y1] = SCAN[i], [t0, y0] = SCAN[i - 1];
      if (t <= t1) return (y0 + (y1 - y0) * (t - t0) / (t1 - t0)) / 720;
    }
    return 1;
  };

  function layout() {
    const S = stage.clientWidth;
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    W = Math.round(S * dpr);
    [cv, off, glo].forEach(c => { c.width = c.height = W; });
    const fontPx = Math.min(S * .15, innerWidth * .17) * dpr;
    nameFont = `${fontPx}px "Archivo Black", "Arial Black", Impact, sans-serif`;
    rowH = fontPx / 11;
    const fs = rowH * .86, cw = fs * .64;
    digitFont = `700 ${fs}px ui-monospace, "SF Mono", Menlo, Consolas, monospace`;
    // mask of the name
    const m = document.createElement('canvas'); m.width = m.height = W;
    const mc = m.getContext('2d');
    mc.font = nameFont; mc.textAlign = 'center'; mc.textBaseline = 'middle';
    mc.fillText(NAME, W / 2, W / 2);
    const data = mc.getImageData(0, 0, W, W).data;
    cells = [];
    for (let y = rowH / 2; y < W; y += rowH) {
      for (let x = cw / 2; x < W; x += cw) {
        if (data[(Math.round(y) * W + Math.round(x)) * 4 + 3] > 110)
          cells.push({ x, y, ch: Math.random() < .5 ? '0' : '1', d: Math.random() });
      }
    }
  }

  function draw(t, f) {
    frame++;
    const frontY = f * W, lit = clamp((t - T_LIT) / .9), burst = t >= T_BURST && t < T_DARK + .2;
    ctx.clearRect(0, 0, W, W);

    // 1. carve the name out of the background code (like the dark star)
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, W, frontY); ctx.clip();
    ctx.font = nameFont; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.globalAlpha = .62 + lit * .3; ctx.fillStyle = '#000';
    ctx.fillText(NAME, W / 2, W / 2);
    ctx.restore();

    // 2. the name, written in 0s and 1s
    octx.clearRect(0, 0, W, W);
    octx.font = digitFont; octx.textAlign = 'center'; octx.textBaseline = 'middle';
    for (const c of cells) {
      if (c.y > frontY) continue;
      if (Math.random() < (lit ? .05 : .025)) c.ch = c.ch === '0' ? '1' : '0';
      // highlight sweeps left → right
      const h = clamp((t - T_LIT - (c.x / W) * .55 - c.d * .12) / .3);
      const a = .38 + .14 * Math.sin(frame * .2 + c.d * 9) * (1 - h) + h * .62;
      const v = Math.round(170 + 85 * h);
      octx.fillStyle = `rgba(${v},${v + (h ? 0 : 8)},${Math.min(255, v + 22)},${a})`;
      octx.fillText(c.ch, c.x, c.y);
    }

    if (lit > 0) {
      // blue copy for glow + colour split
      gctx.clearRect(0, 0, W, W);
      gctx.globalCompositeOperation = 'source-over'; gctx.drawImage(off, 0, 0);
      gctx.globalCompositeOperation = 'source-in'; gctx.fillStyle = BLUE; gctx.fillRect(0, 0, W, W);
      gctx.globalCompositeOperation = 'source-over';
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.filter = `blur(${14 * dpr}px)`; ctx.globalAlpha = .95 * lit; ctx.drawImage(glo, 0, 0);
      ctx.filter = `blur(${4 * dpr}px)`; ctx.globalAlpha = .7 * lit; ctx.drawImage(off, 0, 0);
      ctx.filter = 'none'; ctx.globalAlpha = .9 * lit;
      const dx = (burst ? 9 : 3) * dpr;
      ctx.drawImage(glo, -dx, 0);
      ctx.restore();
    }
    ctx.drawImage(off, 0, 0);

    // 3. glitch slices
    if (lit > .3 && Math.random() < (burst ? .9 : .14)) {
      const n = burst ? 5 : 2;
      for (let i = 0; i < n; i++) {
        const y = W / 2 + (Math.random() - .5) * rowH * 12, h = rowH * (.6 + Math.random() * 2.5);
        const sx = (Math.random() - .5) * rowH * (burst ? 6 : 3);
        ctx.clearRect(0, y, W, h);
        ctx.drawImage(off, 0, y, W, h, sx, y, W, h);
        ctx.globalCompositeOperation = 'lighter';
        ctx.drawImage(glo, 0, y, W, h, sx - 4 * dpr, y, W, h);
        ctx.globalCompositeOperation = 'source-over';
      }
    }
  }

  function tick(now) {
    if (done) return;
    let t;
    if (useSim) { simStart ??= now; t = (now - simStart) / 1000; }
    else if (video.ended || (video.duration && video.currentTime >= video.duration - .02)) {
      endAt ??= now; t = (video.duration || 7.6) + (now - endAt) / 1000;
    } else t = video.currentTime;
    draw(t, frontAt(t));
    root.classList.toggle('burst', t >= T_BURST && t < T_DARK + .15);
    if (t >= T_DARK) video.style.opacity = '0';
    if (t >= T_END) return finish();
    requestAnimationFrame(tick);
  }

  function finish() {
    if (done) return; done = true;
    root.classList.add('out');
    document.body.classList.remove('is-loading');
    onDone();
    setTimeout(() => { root.classList.add('gone'); video.pause(); }, 1150);
  }

  function start(cb) {
    onDone = cb;
    history.scrollRestoration = 'manual';
    scrollTo(0, 0);
    $('.ld-skip').addEventListener('click', finish);
    layout();
    // re-measure once the real font is in, and on resize
    document.fonts?.load(`100px "Archivo Black"`).then(layout).catch(() => {});
    addEventListener('resize', () => { if (!done) layout(); });
    const go = () => requestAnimationFrame(tick);
    video.play().then(go).catch(() => { useSim = true; go(); });
    video.addEventListener('error', () => { useSim = true; });
    setTimeout(() => { if (!useSim && video.currentTime === 0) { useSim = true; video.style.opacity = '0'; } }, 2500);
  }
  return { start };
})();

/* ------------------- TORN PAPER EDGES ------------------- */
function tornMountain(seed) {
  const r = rng(seed), pts = [];
  const N = 70;
  for (let i = 0; i <= N; i++) {
    const x = (i / N) * 1000;
    const peak = 120 * Math.exp(-Math.pow((x - 500) / 230, 2));
    const roll = 18 * Math.sin(x / 90 + seed);
    const jag = (r() - .5) * (i % 3 === 0 ? 26 : 11);
    pts.push([x, 200 - (34 + peak + roll + jag)]);
  }
  const line = pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join(' L');
  const fill = `M0 200 L${line} L1000 200Z`;
  const fiber = 'M' + pts.map(([x, y]) => `${x.toFixed(1)} ${(y - 1.5 - r() * 3).toFixed(1)}`).join(' L');
  return { fill, fiber };
}

/* ------------------------- HERO ------------------------- */
const Hero = (() => {
  const section = $('#hero'), sticky = $('.hero-sticky');
  const stages = [];
  let intro = 0;

  STAGES.forEach((s, i) => {
    const el = document.createElement('div');
    el.className = `stage ${s.theme}`;
    const r = rng(i * 97 + 3);
    const chs = l => [...l].map(ch => `<span class="ch" style="--r:${((r() - .5) * 24).toFixed(1)}deg">${ch}</span>`).join('');
    const lines = s.lines.map(l => { const k = Math.ceil(l.length / 2); return `<div class="word-line">${chs(l.slice(0, k))}<span class="gap"></span>${chs(l.slice(k))}</div>`; }).join('');
    const edge = tornMountain(i * 13 + 5);
    el.innerHTML = `
      <div class="stage-word"><span class="stage-note">${s.note}</span>${lines}</div>
      <div class="stage-figure"><img src="${s.img}" alt="Sketch of Pranay — ${s.key}" ${i ? 'loading="lazy"' : ''}></div>
      <div class="mtn"><svg viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true"><path class="edge-fill" d="${edge.fill}"/><path class="edge-fiber" d="${edge.fiber}"/></svg></div>
      <div class="stage-tags">${s.tags.map(t => `<span>${t}</span>`).join('')}</div>`;
    sticky.appendChild(el);
    stages.push(el);
  });
  sticky.insertAdjacentHTML('beforeend', `
    <div class="hero-index"></div>
    <div class="hero-dots">${STAGES.map(() => '<i></i>').join('')}</div>
    <div class="scroll-hint">scroll ↓</div>`);
  const idx = $('.hero-index'), dots = $$('.hero-dots i'), hint = $('.scroll-hint');

  function update() {
    const rect = section.getBoundingClientRect();
    const total = section.offsetHeight - vh();
    const P = clamp(-rect.top / total, 0, 1) * STAGES.length; // 0..4
    const cur = Math.min(STAGES.length - 1, Math.floor(P));
    stages.forEach((el, i) => {
      const local = P - i;
      const visible = i === cur;
      el.style.visibility = visible ? 'visible' : 'hidden';
      if (!visible) return;
      const inn = i === 0 ? intro : ease(clamp(local / .28));
      const rise = easeIO(clamp((local - .56) / .44));
      el.style.setProperty('--in', inn.toFixed(3));
      el.style.setProperty('--rise', rise.toFixed(3));
    });
    idx.innerHTML = `<b>${pad(cur + 1)}</b> / ${pad(STAGES.length)} — ${STAGES[cur].key.toUpperCase()}`;
    dots.forEach((d, i) => d.classList.toggle('on', i === cur));
    hint.style.opacity = P < .08 && intro > .9 ? .7 : 0;
    hint.style.color = STAGES[cur].theme === 'dark' ? '#f2f1ed' : '#0b0b0c';
  }

  function playIntro() {
    const t0 = performance.now();
    (function step(now) {
      intro = ease(clamp((now - t0 - 250) / 1300));
      update();
      if (intro < 1) requestAnimationFrame(step);
    })(t0);
  }
  return { update, playIntro };
})();

/* ------------------------ JOURNEY ----------------------- */
const Journey = (() => {
  const section = $('#journey'), viewport = $('.jr-viewport'), track = $('.jr-track');
  const svg = $('.jr-svg'), path = $('.jr-path'), ghost = $('.jr-path-ghost');
  const itemsEl = $('.jr-items'), pillsEl = $('.jr-pills');
  let W = 0, H = 0, L = 1, xs = [], cards = [], jdots = [], pills = [];

  const ph = (val, n = 1) => val ? val : Array.from({ length: n }, () => '<span class="ph"></span>').join('');

  function build() {
    const mobile = vw() < 760;
    H = viewport.clientHeight;
    const gap = mobile ? vw() * .82 : Math.max(380, vw() * .34);
    const startX = mobile ? vw() * .12 : vw() * .14;
    W = startX + gap * (JOURNEY.length - 1) + vw() * (mobile ? .88 : .5);
    track.style.width = W + 'px';
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);

    const short = H < 330;
    const mid = H * (short ? .42 : .52), amp = H * (short ? .1 : mobile ? .1 : .17);
    const yAt = x => mid + amp * Math.sin((x - startX) / gap * Math.PI + Math.PI / 2) + amp * .25 * Math.sin(x / (gap * .37));
    let d = `M0 ${yAt(0).toFixed(1)}`;
    for (let x = 8; x <= W; x += 8) d += ` L${x} ${yAt(x).toFixed(1)}`;
    path.setAttribute('d', d); ghost.setAttribute('d', d);
    L = path.getTotalLength();
    path.style.strokeDasharray = L;

    itemsEl.innerHTML = ''; pillsEl.innerHTML = '';
    xs = []; cards = []; jdots = []; pills = [];
    JOURNEY.forEach((m, i) => {
      const x = startX + gap * i, y = yAt(x);
      xs.push(x);
      const dot = document.createElement('div');
      dot.className = 'jr-dot'; dot.style.left = x + 'px'; dot.style.top = y + 'px';
      itemsEl.appendChild(dot); jdots.push(dot);

      const above = i % 2 === 0;
      const card = document.createElement('div');
      card.className = 'jr-item jr-card';
      card.style.left = (x + 14) + 'px';
      card.style[above ? 'bottom' : 'top'] = above ? (H - y + 26) + 'px' : (y + 22) + 'px';
      card.innerHTML = `
        <div class="jr-yearrow"><span class="jr-num">${pad(i + 1)}</span><span class="jr-year">${m.year || '20__'}</span></div>
        <div class="jr-kicker">${ph(m.kicker)}</div>
        <div class="jr-name">${ph(m.title)}</div>
        <div class="jr-desc">${m.desc || ph('', 3)}</div>`;
      itemsEl.appendChild(card); cards.push(card);

      if (m.note) {
        const n = document.createElement('div');
        n.className = 'jr-note'; n.textContent = m.note;
        n.style.left = (x + gap * .45) + 'px';
        n.style.top = (yAt(x + gap * .45) + (above ? 30 : -50)) + 'px';
        itemsEl.appendChild(n);
      }

      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = `${pad(i + 1)} · ${m.year || '——'}`;
      b.addEventListener('click', () => {
        const total = section.offsetHeight - vh();
        const frac = clamp((x - vw() * .35) / (W - vw()));
        scrollTo({ top: section.offsetTop + frac * total, behavior: 'smooth' });
      });
      pillsEl.appendChild(b); pills.push(b);
    });
    update();
  }

  function update() {
    if (!W) return;
    const rect = section.getBoundingClientRect();
    const total = section.offsetHeight - vh();
    const p = clamp(-rect.top / total);
    const tx = p * (W - vw());
    track.style.transform = `translate3d(${-tx}px,0,0)`;
    const reveal = tx + vw() * (.62 + .4 * p);
    path.style.strokeDashoffset = L * (1 - clamp(reveal / W));
    let last = 0;
    xs.forEach((x, i) => {
      const on = x < reveal;
      jdots[i].classList.toggle('on', on);
      cards[i].classList.toggle('on', on);
      if (on) last = i;
    });
    pills.forEach((b, i) => b.classList.toggle('on', i === last));
  }
  return { build, update };
})();

/* ----------------------- PROJECTS ----------------------- */
// Gate: visitors type "hello world" (any language) to enter.
(() => {
  const gate = $('#pjGate'), grid = $('#pjGrid'), q = $('.gate-typed'), qWrap = $('.gate-q');
  const form = $('.gate-form'), input = $('.gate-input'), out = $('.gate-out'), box = $('.gate-box');
  const PROMPT = 'write hello world to enter the projects world';
  const esc = t => t.replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const r = rng(7);
  let fails = 0, typed = false;

  // cards
  grid.innerHTML = PROJECTS.map((p, i) => `
    <article class="pj-card" style="--i:${i};--rot:${((r() - .5) * 4).toFixed(2)}deg;--tape:${((r() - .5) * 10).toFixed(1)}deg">
      <span class="pj-tape"></span>
      <div class="pj-img">
        ${p.img ? `<img src="${p.img}" alt="${esc(p.title || 'Project')}" loading="lazy">`
               : `<span class="pj-empty"><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="m4 17 5-5 4 4 3-3 4 4"/></svg>image soon</span>`}
        <span class="pj-num">${pad(i + 1)}</span>
      </div>
      <div class="pj-body">
        <h3 class="pj-name">${p.title ? esc(p.title) : '<span class="ph"></span>'}</h3>
        <p class="pj-desc">${p.desc ? esc(p.desc) : '<span class="ph"></span><span class="ph"></span>'}</p>
        ${p.tags.length ? `<div class="pj-tags">${p.tags.map(t => `<span>${esc(t)}</span>`).join('')}</div>` : ''}
        ${(p.github || p.live) ? `<div class="pj-links">${p.github ? `<a href="${p.github}" target="_blank" rel="noopener">code ↗</a>` : ''}${p.live ? `<a href="${p.live}" target="_blank" rel="noopener">live ↗</a>` : ''}</div>` : ''}
      </div>
    </article>`).join('');

  function typeQ() {
    if (typed) return; typed = true;
    let i = 0;
    (function t() { q.textContent = '> ' + PROMPT.slice(0, i++); if (i <= PROMPT.length) setTimeout(t, 38); })();
  }
  new IntersectionObserver(([e]) => { if (e.isIntersecting) typeQ(); }, { threshold: .3 }).observe(gate);

  function open(instant) {
    gate.classList.add('opening');
    grid.classList.add('open');
    try { sessionStorage.setItem('pj-open', '1'); } catch (e) {}
    if (!instant) setTimeout(() => grid.scrollIntoView({ behavior: 'smooth', block: 'start' }), 650);
    setTimeout(() => { gate.style.display = 'none'; dispatchEvent(new Event('resize')); }, instant ? 0 : 950);
  }
  try { if (sessionStorage.getItem('pj-open')) open(true); } catch (e) {}

  const errors = [
    v => `SyntaxError: "${v}" is not a hello.`,
    v => `error: expected "hello world", found "${v}"`,
    () => `segmentation fault (core dumped)… kidding. say hello world.`,
    () => `404: greeting not found.`,
  ];
  form.addEventListener('submit', e => {
    e.preventDefault();
    const v = input.value.trim();
    if (!v) { input.focus(); return; }
    const ok = /hello[\s,_!.-]*world/i.test(v);
    if (ok) {
      out.innerHTML = `<span class="dim">$ ${esc(v)}</span><br><span>hello world</span><br><span class="ok">✓ access granted — welcome to the projects world</span>`;
      input.blur(); input.disabled = true;
      qWrap.classList.add('glitch-on');
      setTimeout(() => open(false), 1100);
    } else {
      fails++;
      const msg = errors[(fails - 1) % errors.length](esc(v.slice(0, 40)));
      out.innerHTML = `<span class="err">${msg}</span>${fails >= 2 ? '<br><span class="dim">psst — try: print("hello world")</span>' : ''}`;
      box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake');
      input.select();
    }
  });
})();

/* ----------------------- BOOKSHELF ---------------------- */
(() => {
  const wrap = $('.shelf-books'), detail = $('.shelf-detail');
  const styles = ['black', 'white', 'char', 'grey', 'black', 'white', 'blue', 'char', 'black', 'grey', 'white', 'black', 'char', 'white', 'grey', 'black', 'blue', 'white', 'char', 'black', 'grey', 'white'];
  const r = rng(42);
  let picked = null;
  $('.shelf-n').textContent = pad(BOOKS.length);

  BOOKS.forEach((b, i) => {
    const el = document.createElement('button');
    el.type = 'button';
    el.setAttribute('role', 'listitem');
    const label = b.title || `Vol. ${pad(i + 1)}`;
    el.className = `book ${styles[i % styles.length]}${r() < .3 ? ' serif' : ''}${i === 9 ? ' tilt' : ''}`;
    el.style.setProperty('--h', `${68 + Math.round(r() * 30)}%`);
    el.style.setProperty('--w', `${30 + Math.round(r() * 22)}px`);
    el.innerHTML = `<span>${label}</span>`;
    el.setAttribute('aria-label', `Open ${label}`);
    el.addEventListener('click', () => open(i, el));
    wrap.appendChild(el);
  });

  function open(i, el) {
    if (picked === el) return close();
    picked?.classList.remove('picked');
    picked = el; el.classList.add('picked');
    const b = BOOKS[i], cs = getComputedStyle(el);
    const cover = $('.sd-cover');
    cover.style.setProperty('--spine', cs.getPropertyValue('--spine'));
    cover.style.setProperty('--txt', cs.getPropertyValue('--txt'));
    $('.sd-cover-title').textContent = b.title || `Vol. ${pad(i + 1)}`;
    $('.sd-num').textContent = `${pad(i + 1)} / ${pad(BOOKS.length)}`;
    $('.sd-title').textContent = b.title || 'A book worth keeping';
    $('.sd-author').textContent = b.author || 'Author — add in main.js';
    $('.sd-why').textContent = b.why || 'A line or two on why this one stayed with me. (Fill this in from the BOOKS list in main.js.)';
    detail.classList.add('open');
  }
  function close() { picked?.classList.remove('picked'); picked = null; detail.classList.remove('open'); }
  $('.sd-close').addEventListener('click', close);
})();

/* ------------------------ CONTACT ----------------------- */
// The device is off until you drag the cable's plug into its port.
// The cable is a little rope simulation (verlet), so it swings and sags.
const Contact = (() => {
  const section = $('#contact'), device = $('.device'), port = $('.dv-port');
  const cv = $('.cable-canvas'), ctx = cv.getContext('2d'), handle = $('.plug-handle');
  const out = $('.dv-typed');

  /* typing on the screen (only while powered) */
  const lines = ["hey, i'm pranay.", 'engineer · reader · thinker.', "let's build something", 'press a button ↓'];
  let li = 0, ci = 0, del = false, override = null, timer = null;
  function step() {
    const target = override ?? lines[li];
    if (!del) {
      out.textContent = target.slice(0, ++ci);
      if (ci >= target.length) { del = true; timer = setTimeout(step, override ? 2600 : 1700); return; }
    } else {
      out.textContent = target.slice(0, --ci);
      if (ci <= 0) { del = false; if (override) override = null; else li = (li + 1) % lines.length; }
    }
    timer = setTimeout(step, del ? 28 : 62);
  }
  $$('.dv-btn').forEach(b => b.addEventListener('pointerenter', () => {
    if (!plugged) return;
    clearTimeout(timer); override = '> ' + b.dataset.say; ci = 0; del = false; step();
  }));

  /* copy email */
  $$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); } catch (e) {}
    clearTimeout(timer); override = '> copied ✓ ' + b.dataset.copy; ci = 0; del = false; step();
  }));

  /* 3D: drag to spin the device in space */
  const d3 = $('.dv3d');
  const LAYERS = 14;
  for (let i = 0; i < LAYERS; i++) {
    const l = document.createElement('div');
    const k = i / (LAYERS - 1);
    l.className = 'dv-layer' + (i > 0 && i < LAYERS - 1 ? ' mid' : '');
    l.style.transform = `translateZ(calc(var(--D) * ${(k - .5).toFixed(3)}))`;
    d3.insertBefore(l, d3.firstChild);
  }
  let rx = 0, ry = 0, vrx = 0, vry = 0, spinning = false, lastSpin = 0, sx = 0, sy = 0, hx = 0, hy = 0;
  const fine = matchMedia('(hover: hover)').matches;
  d3.addEventListener('pointerdown', e => {
    if (e.target.closest('a, button')) return;
    spinning = true; lastSpin = performance.now(); sx = e.clientX; sy = e.clientY; vrx = vry = 0;
    d3.setPointerCapture(e.pointerId); d3.classList.add('grabbing');
  });
  d3.addEventListener('pointermove', e => {
    if (!spinning) return;
    const dx = e.clientX - sx, dy = e.clientY - sy; sx = e.clientX; sy = e.clientY;
    vry = dx * .55; vrx = -dy * .4;
    ry += vry; rx = clamp(rx + vrx, -65, 65);
    lastSpin = performance.now();
  });
  const stopSpin = () => { spinning = false; d3.classList.remove('grabbing'); lastSpin = performance.now(); };
  d3.addEventListener('pointerup', stopSpin); d3.addEventListener('pointercancel', stopSpin);
  if (fine) addEventListener('pointermove', e => {
    if (!visible) return;
    const r = d3.getBoundingClientRect();
    hx = clamp((e.clientX - (r.left + r.width / 2)) / innerWidth, -.5, .5);
    hy = clamp((e.clientY - (r.top + r.height / 2)) / innerHeight, -.5, .5);
  });
  function spin(now) {
    const t = now / 1000;
    const swayY = Math.sin(t * .6) * 12 + hx * 30, swayX = Math.cos(t * .5) * 5 - hy * 20;
    if (!spinning) {
      ry += vry; rx = clamp(rx + vrx, -65, 65); vry *= .94; vrx *= .9;
      if (now - lastSpin > 1600 && Math.abs(vry) < .4) {
        const targetY = Math.round((ry - swayY) / 360) * 360 + swayY;
        ry += (targetY - ry) * .06; rx += (swayX - rx) * .06;
      }
    }
    d3.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(-3deg)`;
  }

  /* rope */
  const N = 26, ITER = 22, G = .55, DAMP = .986;
  let pts = [], seg = 0, W = 0, H = 0, dpr = 1, anchor = { x: 0, y: 0 }, floorY = 0;
  let dragging = false, target = null, plugged = false, visible = false;

  const portPos = () => {
    const s = section.getBoundingClientRect(), p = port.getBoundingClientRect();
    return { x: p.left + p.width / 2 - s.left, y: p.bottom - s.top };
  };

  function layout(reset) {
    const r = section.getBoundingClientRect();
    W = r.width; H = r.height; dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = W * dpr; cv.height = H * dpr;
    const pp = portPos();
    const dev = device.getBoundingClientRect();
    const hi = $('.say-hi').getBoundingClientRect();
    floorY = Math.min(H - 24, Math.max(hi.bottom - r.top + 60, dev.bottom - r.top + 150));
    anchor = { x: Math.max(30, pp.x - Math.min(W * .32, 360)), y: H + 30 };
    const reach = Math.hypot(pp.x - anchor.x, pp.y - anchor.y);
    seg = (reach * 1.35) / N;
    if (reset || !pts.length) {
      // lay the cable on the floor, plug resting to the right of the device
      pts = Array.from({ length: N + 1 }, (_, i) => {
        const k = i / N;
        const x = anchor.x + (pp.x + Math.min(W * .26, 230) - anchor.x) * k;
        const y = k < .25 ? anchor.y + (floorY - anchor.y) * (k / .25) : floorY;
        return { x, y, px: x, py: y };
      });
    }
  }

  function setPlugged(v) {
    if (plugged === v) return;
    plugged = v;
    device.classList.toggle('powered', v);
    section.classList.toggle('on', v);
    handle.setAttribute('aria-label', v ? 'Unplug the cable' : 'Plug the cable into the device');
    clearTimeout(timer);
    if (v) { li = 0; ci = 0; del = false; override = null; timer = setTimeout(step, 450); }
    else out.textContent = '';
  }

  function physics() {
    const last = pts[N], pp = portPos();
    for (let i = 1; i <= N; i++) {
      const p = pts[i];
      const vx = (p.x - p.px) * DAMP, vy = (p.y - p.py) * DAMP;
      p.px = p.x; p.py = p.y;
      p.x += vx; p.y += vy + G;
    }
    pts[0].x = pts[0].px = anchor.x; pts[0].y = pts[0].py = anchor.y;
    for (let k = 0; k < ITER; k++) {
      if (plugged) { last.x = pp.x; last.y = pp.y + 22; }
      else if (dragging && target) { last.x += (target.x - last.x) * .5; last.y += (target.y - last.y) * .5; }
      for (let i = 0; i < N; i++) {
        const a = pts[i], b = pts[i + 1];
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .001;
        const diff = (d - seg) / d * .5;
        if (i > 0) { a.x += dx * diff; a.y += dy * diff; } else { b.x -= dx * diff * 2; b.y -= dy * diff * 2; continue; }
        b.x -= dx * diff; b.y -= dy * diff;
      }
      pts[0].x = anchor.x; pts[0].y = anchor.y;
      for (let i = 1; i <= N; i++) { if (pts[i].y > floorY) pts[i].y = floorY; if (pts[i].x < 8) pts[i].x = 8; if (pts[i].x > W - 8) pts[i].x = W - 8; }
    }
    // snap into the port
    if (dragging && !plugged && Math.hypot(last.x - pp.x, last.y - (pp.y + 22)) < 46) {
      dragging = false; setPlugged(true);
    }
  }

  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    // cable
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const path = () => {
      ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < N; i++) {
        const mx = (pts[i].x + pts[i + 1].x) / 2, my = (pts[i].y + pts[i + 1].y) / 2;
        ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
      }
      ctx.lineTo(pts[N].x, pts[N].y);
    };
    path(); ctx.strokeStyle = '#000'; ctx.lineWidth = 11; ctx.stroke();
    path(); ctx.strokeStyle = '#d9d7d1'; ctx.lineWidth = 7; ctx.stroke();
    path(); ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.5; ctx.stroke();

    // plug, pointing along the cable (prongs forward)
    const a = pts[N], b = pts[N - 2];
    const ang = plugged ? -Math.PI / 2 : Math.atan2(a.y - b.y, a.x - b.x);
    ctx.save(); ctx.translate(a.x, a.y); ctx.rotate(ang + Math.PI / 2);
    ctx.fillStyle = '#f2f1ed'; ctx.strokeStyle = '#0b0b0c'; ctx.lineWidth = 2.5;
    // prongs
    ctx.fillStyle = plugged ? '#2f5bff' : '#8a8a90';
    ctx.fillRect(-8, -30, 5, 12); ctx.fillRect(3, -30, 5, 12);
    // body
    ctx.fillStyle = '#f2f1ed';
    ctx.beginPath(); ctx.roundRect(-15, -19, 30, 34, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#0b0b0c'; ctx.fillRect(-9, -4, 18, 2.5); ctx.fillRect(-9, 2, 18, 2.5);
    ctx.fillStyle = plugged ? '#2f5bff' : '#0b0b0c';
    ctx.beginPath(); ctx.arc(0, -12, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    handle.style.transform = `translate(${a.x}px, ${a.y}px)`;
  }

  function loop() {
    if (visible) { spin(performance.now()); physics(); draw(); }
    requestAnimationFrame(loop);
  }

  const toLocal = e => { const r = section.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  handle.addEventListener('pointerdown', e => {
    e.preventDefault();
    handle.setPointerCapture(e.pointerId);
    if (plugged) setPlugged(false);
    dragging = true; target = toLocal(e);
  });
  handle.addEventListener('pointermove', e => { if (dragging) target = toLocal(e); });
  const end = () => { dragging = false; target = null; };
  handle.addEventListener('pointerup', end);
  handle.addEventListener('pointercancel', end);
  handle.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setPlugged(!plugged); } });

  new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) layout(false); }, { rootMargin: '100px' }).observe(section);
  addEventListener('resize', () => layout(false));

  function init() { layout(true); requestAnimationFrame(loop); }
  return { init, relayout: () => layout(false) };
})();

/* ------------------------- BOOT ------------------------- */
let ticking = false;
function onScroll() {
  if (ticking) return; ticking = true;
  requestAnimationFrame(() => { Hero.update(); Journey.update(); ticking = false; });
}
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', () => { Journey.build(); Hero.update(); });

Journey.build();
Hero.update();
Contact.init();
Loader.start(() => Hero.playIntro());
