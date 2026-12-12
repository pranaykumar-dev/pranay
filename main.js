/* =========================================================
   Pranay Kumar — Portfolio 2026
   Plain JS, no dependencies. Edit the DATA section to fill in
   your hero words, journey milestones and books.
   ========================================================= */

/* ------------------------- DATA ------------------------- */

// Hero: each stage = one big word + one of your sketches.
const STAGES = [
  { key: 'engineer',  img: 'assets/engineer.webp',  lines: ['ENGI', 'NEER'], note: 'built with logic',  tags: ['Systems', 'Circuits', 'Logic', 'Curiosity'],         theme: 'light' },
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
  addEventListener('pointerover', e => c.classList.toggle('big', !!e.target.closest('a, button, .book, .dv-knob')));
  (function loop() { x += (tx - x) * .22; y += (ty - y) * .22; c.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%)`; requestAnimationFrame(loop); })();
})();

/* ------------------------ LOADER ------------------------ */
// The loader video scans top → bottom; the name is revealed under the scan
// line, then lights up and glitches — same timing as the original star.
const Loader = (() => {
  const root = $('#loader'), video = $('.ld-video'), wrap = $('.ld-name-wrap');
  const SCAN = [[0.35, 0], [0.4, 28], [1, 113], [2, 276], [3, 446], [4, 607], [4.8, 711], [5.3, 720]];
  const T_LIT = 5.8, T_BURST = 7.15, T_DARK = 7.45, T_END = 8.2;
  let done = false, simStart = null, endAt = null, useSim = false, onDone = () => {};

  const frontAt = t => {
    if (t <= SCAN[0][0]) return 0;
    for (let i = 1; i < SCAN.length; i++) {
      const [t1, y1] = SCAN[i], [t0, y0] = SCAN[i - 1];
      if (t <= t1) return (y0 + (y1 - y0) * (t - t0) / (t1 - t0)) / 720;
    }
    return 1;
  };

  function tick(now) {
    if (done) return;
    let t;
    if (useSim) { simStart ??= now; t = (now - simStart) / 1000; }
    else if (video.ended || (video.duration && video.currentTime >= video.duration - .02)) {
      endAt ??= now; t = (video.duration || 7.6) + (now - endAt) / 1000;
    } else t = video.currentTime;
    const f = frontAt(t);
    wrap.style.clipPath = `inset(0 0 ${(1 - f) * 100}% 0)`;
    root.classList.toggle('lit', t >= T_LIT);
    root.classList.toggle('burst', t >= T_BURST && t < T_DARK + .15);
    if (t >= T_DARK) video.style.opacity = '0';
    if (t >= T_END) return finish();
    requestAnimationFrame(tick);
  }

  function finish() {
    if (done) return; done = true;
    root.classList.add('lit', 'out');
    document.body.classList.remove('is-loading');
    onDone();
    setTimeout(() => { root.classList.add('gone'); video.pause(); }, 1150);
  }

  function start(cb) {
    onDone = cb;
    history.scrollRestoration = 'manual';
    scrollTo(0, 0);
    $('.ld-skip').addEventListener('click', finish);
    const go = () => requestAnimationFrame(tick);
    const fallback = () => { if (!useSim && video.currentTime === 0) { useSim = true; video.style.opacity = '.0'; } };
    video.play().then(go).catch(() => { useSim = true; go(); });
    video.addEventListener('error', () => { useSim = true; });
    setTimeout(fallback, 2500);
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

    const mid = H * .52, amp = H * (mobile ? .1 : .17);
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
(() => {
  const out = $('.dv-typed');
  const lines = ["hey, i'm pranay.", 'engineer · reader · thinker.', "let's build something", 'press a button ↓'];
  let li = 0, ci = 0, del = false, override = null, timer;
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
  step();
  $$('.dv-btn').forEach(b => b.addEventListener('pointerenter', () => {
    clearTimeout(timer); override = '> ' + b.dataset.say; ci = 0; del = false; step();
  }));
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
Loader.start(() => Hero.playIntro());
