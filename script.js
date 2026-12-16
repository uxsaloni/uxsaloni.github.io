/* =========================================================
   ✏️  EDIT YOUR GAME HERE
   Each round has 3 statements. Mark the lie with lie: true.
   ========================================================= */
const ROUNDS = [
  [
    { text: "I led the teaser trailer production for a Bollywood film." },
    { text: "I was a founding designer before I even graduated." },
    { text: "I've never burnt a single dish in my life.", lie: true },
  ],
  [
    { text: "I own a lovely grey sweater I wear all the time.", lie: true },
    { text: "I built a design system with 300+ component variants." },
    { text: "I write my own philosophical theories on Substack." },
  ],
  [
    { text: "I co-founded a design agency while still in college." },
    { text: "I review the films I watch on Letterboxd." },
    { text: "I prefer coffee over chai.", lie: true },
  ],
];
/* ✏️  SPLIT-FLAP BOARD — each phrase is [line 1, line 2], max 14 letters per line */
const FLAP_PHRASES = [
  ["MAKING COMPLEX", "FEEL SIMPLE"],
  ["DESIGNING 0→1", "PRODUCTS"],
  ["SIPPING", "CUTTING CHAI"],
  ["RATING FILMS", "ON LETTERBOXD"],
  ["WRITING ODD", "THEORIES"],
  ["COOKING", "SOMETHING GOOD"],
];
const FLAP_INTRO = "HI, I'M SALONI";

const RIGHT = ["You read me well 👀", "Okay, you're good at this.", "Spot on. We'd get along."];
const WRONG = ["Ha! That one's actually true.", "Nope — that's real, I promise.", "Gotcha. That one's 100% true."];

/* ========================================================= */

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
// Landing page moves one full screen per scroll on computers (like a slideshow); phones scroll normally
const SLIDES = !!document.getElementById('hi') && !reduced
  && window.matchMedia('(min-width: 900px) and (min-height: 560px) and (hover: hover)').matches;
if (SLIDES) document.body.classList.add('slides');

// The home page always opens at the top ("hello"), even after a reload or from a link ending in #work
if (document.getElementById('hi')) {
  // keep #work / #hi only when coming from one of my own pages (e.g. "Work" in the menu on About)
  let fromMySite = false;
  try { fromMySite = !!document.referrer && new URL(document.referrer).host === location.host; } catch (e) {}
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if (location.hash && !fromMySite) history.replaceState(null, '', location.pathname + location.search);
  if (!location.hash) {
    window.scrollTo(0, 0);
    window.addEventListener('pageshow', () => window.scrollTo(0, 0));
  }
}

// Nav background on scroll
const nav = $('#nav');
if (nav) {
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 20);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* ---------- In-page links (See my work, Work, dots) glide smoothly ---------- */
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"], a[href^="index.html#"]');
  if (!a || e.defaultPrevented) return;
  const id = a.getAttribute('href').split('#')[1];
  const target = id && document.getElementById(id);
  if (!target) return;
  e.preventDefault();
  if (SLIDES && window.slideGo) { window.slideGo(id); return; }
  const y = id === 'top' ? 0 : target.getBoundingClientRect().top + window.scrollY;
  window.scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' });
  if (!document.getElementById('hi')) history.replaceState(null, '', '#' + id);
});

// Reveal on scroll
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
}, { threshold: 0.12 });
$$('.reveal').forEach((el) => io.observe(el));

// Footer year
$$('.year').forEach((el) => { el.textContent = new Date().getFullYear(); });

/* ---------- Side dots ---------- */
const dotLinks = $$('.dots a');
if (dotLinks.length && !SLIDES) {
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) dotLinks.forEach((a) => a.classList.toggle('active', a.dataset.for === e.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  dotLinks.forEach((a) => { const s = document.getElementById(a.dataset.for); if (s) spy.observe(s); });
}

/* ---------- Endless slider ---------- */
const track = $('.slider-track');
if (track) [...track.children].forEach((c) => { const d = c.cloneNode(true); d.setAttribute('aria-hidden', 'true'); d.tabIndex = -1; track.appendChild(d); });

/* ---------- Typewriter heading ---------- */
$$('.typed').forEach((el) => {
  const text = el.dataset.text;
  if (reduced) return;
  el.setAttribute('aria-label', text);
  el.innerHTML = '<span class="t" aria-hidden="true"></span><span class="caret" aria-hidden="true"></span>';
  const t = $('.t', el);
  const accent = el.dataset.accent || '';
  const obs = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    obs.disconnect();
    let i = 0;
    const tick = () => {
      i++;
      const k = accent ? text.indexOf(accent) : -1;
      t.innerHTML = (k > -1 && i > k) ? text.slice(0, k) + '<em>' + text.slice(k, i) + '</em>' : text.slice(0, i);
      if (i < text.length) setTimeout(tick, 55 + Math.random() * 60);
    };
    tick();
  }, { threshold: 0.6 });
  obs.observe(el);
});

/* ---------- Slashed zeros in codes (the web fonts don't ship one, so we draw the slash) ---------- */
const slashZeros = (str) => String(str).replace(/0/g, '<span class="z">0</span>');
document.querySelectorAll('.r-sub').forEach((el) => {
  const walk = (node) => [...node.childNodes].forEach((c) => {
    if (c.nodeType === 3 && c.textContent.includes('0')) { const t = document.createElement('span'); t.innerHTML = slashZeros(c.textContent.replace(/[&<>]/g, (x) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[x]))); c.replaceWith(...t.childNodes); }
    else if (c.nodeType === 1 && !c.classList.contains('z')) walk(c);
  });
  walk(el);
});

/* ---------- Say hi: chai-tapri receipt ---------- */
/* ✏️  RECEIPTS — title + line items (the last line is the total) */
const RECEIPTS = {
  work: { title: 'Designing complex systems that feel warm & simple.',
          items: [['fintech', 'x1'], ['healthcare', 'x1'], ['governance', 'x1'], ['TOTAL', '100%']] },
};
const receipt = document.getElementById('receipt');
if (receipt) {
  const r = RECEIPTS.work;
  document.getElementById('r-title').textContent = r.title;
  document.getElementById('r-items').innerHTML = r.items.map(([k, v], i) =>
    `<li${i === r.items.length - 1 ? ' class="total"' : ''}><span>${k}</span><b>${v}</b></li>`).join('');
  window.receiptPrint = () => {
    receipt.classList.remove('printing', 'tearing');
    receipt.style.translate = '';
    void receipt.offsetWidth;
    receipt.classList.add('printing');
  };
  /* New order: the old receipt tears off and falls, a fresh one prints */
  const stage = receipt.closest('.receipt-stage');
  const rno = document.getElementById('r-no');
  let orderNo = 1;
  stage.tabIndex = 0;
  stage.setAttribute('role', 'button');
  stage.dataset.cursor = 'New order';
  stage.dataset.noarrow = '1';
  const newOrder = () => {
    if (receipt.classList.contains('tearing')) return;
    receipt.classList.remove('printing');
    receipt.style.translate = '';
    receipt.classList.add('tearing');
    setTimeout(() => {
      orderNo += 1;
      rno.innerHTML = slashZeros(String(orderNo).padStart(2, '0'));
      receipt.classList.remove('tearing');
      window.receiptPrint();
    }, reduced ? 0 : 520);
  };
  stage.addEventListener('click', newOrder);
  stage.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); newOrder(); } });
  if (!reduced) {
    receipt.style.translate = '0 -105%';
    if (!SLIDES) new IntersectionObserver(([e], o) => {
      if (!e.isIntersecting) return;
      o.disconnect();
      window.receiptPrint();
    }, { threshold: .4 }).observe(receipt.parentElement);
  }
}

/* ---------- Psst eyes follow your cursor ---------- */
window.addEventListener('pointermove', (e) => {
  $$('.eye i').forEach((p) => {
    const r = p.parentElement.getBoundingClientRect();
    const a = Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2));
    const d = Math.min(r.width * 0.22, Math.hypot(e.clientX - r.left, e.clientY - r.top) / 20);
    p.style.transform = `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d}px)`;
  });
}, { passive: true });

/* ---------- The collage: drag cards, tooltips, stickers ---------- */
const stage = $('#stage');
if (stage) {
  const wide = window.matchMedia('(min-width: 761px)');
  const tip = document.createElement('div');
  tip.className = 'tip';
  stage.appendChild(tip);
  let z = 10;

  const makeDraggable = (el) => {
    let start = null;
    el.addEventListener('pointerenter', () => {
      if (!el.dataset.tip || start) return;
      tip.textContent = el.dataset.tip;
      tip.classList.add('show');
    });
    el.addEventListener('pointerleave', () => tip.classList.remove('show'));
    el.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || !wide.matches) return;
      if (e.target.closest('.nc a, textarea, button')) return; // let links, typing and buttons work normally
      start = { x: e.clientX, y: e.clientY, left: el.offsetLeft, top: el.offsetTop, tw: stage.clientWidth, th: stage.clientHeight, moved: false, px: Math.max(0, (el.getBoundingClientRect().width - el.offsetWidth) / 2), py: Math.max(0, (el.getBoundingClientRect().height - el.offsetHeight) / 2) };
      el.style.zIndex = ++z;
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointermove', (e) => {
      const r = stage.getBoundingClientRect();
      if (!start) {
        tip.style.left = `${e.clientX - r.left}px`;
        tip.style.top = `${e.clientY - r.top}px`;
        return;
      }
      const dx = e.clientX - start.x, dy = e.clientY - start.y;
      if (!start.moved && Math.hypot(dx, dy) < 5) return;
      start.moved = true;
      el.classList.add('dragging');
      tip.classList.remove('show');
      // invisible guard rail: keep the whole sticker inside the visible hello area (below the nav)
      const sec = stage.closest('section') || document.body;
      const sr = sec.getBoundingClientRect();
      const nav = document.querySelector('.nav');
      const navB = nav ? nav.getBoundingClientRect().bottom : 0;
      const MX = 16 + start.px, MY = 16 + start.py; // extra room for the sticker's tilt
      const minX = Math.max(sr.left, 0) + MX - r.left;
      const maxX = Math.min(sr.right, innerWidth) - MX - r.left - el.offsetWidth;
      const minY = Math.max(sr.top, navB, 0) + MY - r.top;
      const maxY = Math.min(sr.bottom, innerHeight) - MY - r.top - el.offsetHeight;
      const nx = Math.min(Math.max(start.left + dx, minX), Math.max(minX, maxX));
      const ny = Math.min(Math.max(start.top + dy, minY), Math.max(minY, maxY));
      el.style.left = `${(nx / start.tw) * 100}%`;
      el.style.top = `${(ny / start.th) * 100}%`;
    });
    const end = () => {
      if (!start) return;
      if (start.moved) el.addEventListener('click', (ev) => ev.preventDefault(), { once: true, capture: true });
      el.classList.remove('dragging');
      start = null;
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('dragstart', (e) => e.preventDefault());
  };
  $$('.nc, .doodle', stage).forEach(makeDraggable);

  // + add a sticky note → visitors can leave a little note (saved in their browser)
  const addNote = $('#add-note');
  if (addNote) {
    const COLORS = ['#C9B4EE', '#FBE48C', '#D8F6E2'];
    const SPOTS = [[2, 2], [4, 66], [27, 66], [86, 6], [82, 58], [44, 60], [18, 30], [56, 46]];
    const KEY = 'saloni-notes';
    let notes = [];
    try { notes = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { notes = []; }
    const save = () => {
      notes = $$('.vnote', stage).map((n) => ({
        text: $('textarea', n).value, left: n.style.left, top: n.style.top, color: n.style.getPropertyValue('--bg-c'), r: n.style.getPropertyValue('--r'),
      }));
      try { localStorage.setItem(KEY, JSON.stringify(notes)); } catch (e) { /* private mode */ }
    };
    const make = (data, focus) => {
      const n = document.createElement('div');
      n.className = 'vnote';
      n.style.left = data.left; n.style.top = data.top;
      n.style.setProperty('--bg-c', data.color);
      n.style.setProperty('--r', data.r);
      n.style.zIndex = ++z;
      n.innerHTML = '<textarea placeholder="write a little something…" aria-label="Your sticky note" maxlength="140"></textarea><button class="x" aria-label="Remove this note">✕</button>';
      const ta = $('textarea', n);
      ta.value = data.text || '';
      ta.addEventListener('input', save);
      $('.x', n).addEventListener('click', () => { n.classList.add('peel'); setTimeout(() => { n.remove(); save(); }, 350); });
      n.addEventListener('pointerup', () => setTimeout(save, 0));
      stage.appendChild(n);
      makeDraggable(n);
      if (focus) setTimeout(() => ta.focus({ preventScroll: true }), 350);
    };
    notes.forEach((d) => make(d));
    addNote.addEventListener('click', () => {
      const i = $$('.vnote', stage).length;
      const [x, y] = SPOTS[i % SPOTS.length];
      make({ left: `${x + Math.random() * 3}%`, top: `${y + Math.random() * 3}%`, color: COLORS[i % COLORS.length], r: `${Math.round(Math.random() * 8 - 4)}deg` }, true);
      save();
    });
  }
}

/* ---------- Split-flap boards ---------- */
const FLAP_CHARS = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789,'.!&→-";
function makeBoard(el, rows) {
  const cols = +el.dataset.cols || 14;
  el.style.setProperty('--cols', cols);
  const tiles = [];
  for (let i = 0; i < cols * rows; i++) {
    const t = document.createElement('span');
    t.className = 'flap blank';
    t.innerHTML = '<span>&nbsp;</span>';
    el.appendChild(t);
    tiles.push({ el: t, inner: t.firstChild, ch: ' ', timer: null });
  }
  const setTile = (tile, ch) => {
    tile.ch = ch;
    tile.inner.textContent = ch === ' ' ? ' ' : ch;
    tile.el.classList.toggle('blank', ch === ' ');
    tile.inner.classList.toggle('z', ch === '0'); // slashed zero
    tile.el.classList.remove('tick'); void tile.el.offsetWidth; tile.el.classList.add('tick');
  };
  // show lines of text; each tile flips through a few letters before landing
  const show = (lines) => new Promise((done) => {
    const text = lines.map((l) => l.toUpperCase().padEnd(cols).slice(0, cols)).join('').padEnd(cols * rows);
    let pending = 0;
    tiles.forEach((tile, i) => {
      const target = text[i];
      clearTimeout(tile.timer);
      if (tile.ch === target) return;
      if (reduced) { setTile(tile, target); return; }
      pending++;
      let steps = 3 + Math.floor(Math.random() * 7);
      const tick = () => {
        if (steps-- > 0) {
          setTile(tile, FLAP_CHARS[1 + Math.floor(Math.random() * 26)]);
          tile.timer = setTimeout(tick, 55);
        } else {
          setTile(tile, target);
          if (--pending === 0) done();
        }
      };
      tile.timer = setTimeout(tick, (i % cols) * 28 + Math.floor(i / cols) * 60);
    });
    if (!pending) done();
  });
  return { show };
}

// the board on the white card: cycles phrases, hover flips to the next one
const fb = $('#flapboard');
if (fb) {
  const board = makeBoard(fb, 2);
  let k = 0, timer = null, busy = false;
  const next = async () => {
    if (busy) return;
    busy = true;
    clearTimeout(timer);
    const p = FLAP_PHRASES[k++ % FLAP_PHRASES.length];
    fb.setAttribute('aria-label', p.join(' ').toLowerCase());
    await board.show(p);
    busy = false;
    timer = setTimeout(next, 4200);
  };
  const card = fb.closest('.nc');
  card.addEventListener('pointerenter', () => { if (!busy) next(); });
  // start after the intro (or right away)
  window.addEventListener('intro-done', () => setTimeout(next, 500), { once: true });
}

// first-visit intro: "HI, I'M SALONI"
const intro = $('#intro');
if (intro) {
  const finish = () => {
    intro.classList.add('done');
    document.body.classList.remove('intro-on');
    window.dispatchEvent(new Event('intro-done'));
  };
  let seen = false;
  try { seen = sessionStorage.getItem('saloni-intro') === '1'; } catch (e) {}
  if (seen || reduced) { finish(); }
  else {
    try { sessionStorage.setItem('saloni-intro', '1'); } catch (e) {}
    intro.classList.add('show');
    document.body.classList.add('intro-on');
    const ib = makeBoard($('#intro-board'), 1);
    let ended = false;
    const end = () => { if (!ended) { ended = true; finish(); } };
    intro.addEventListener('click', end);
    setTimeout(() => ib.show([FLAP_INTRO]).then(() => setTimeout(end, 900)), 250);
  }
}

/* ---------- Work cards fly in when you arrive ---------- */
const wkRow = $('#wk-row');
if (wkRow) {
  if (reduced) wkRow.classList.add('in');
  else if (!SLIDES) new IntersectionObserver(([e], o) => { if (e.isIntersecting) { wkRow.classList.add('in'); o.disconnect(); } }, { threshold: 0.25 }).observe(wkRow);
}

/* ---------- "View case study" cursor over the work cards ---------- */
if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && $$('.wk, .receipt-stage').length) {
  const vc = document.createElement('div');
  vc.className = 'view-cursor';
  vc.setAttribute('aria-hidden', 'true');
  vc.innerHTML = 'View case study <span>↗</span>';
  document.body.appendChild(vc);
  let x = 0, y = 0, cx = 0, cy = 0, raf = null;
  const follow = () => {
    cx += (x - cx) * 0.25; cy += (y - cy) * 0.25;
    vc.style.transform = `translate(${cx}px, ${cy}px)`;
    raf = Math.abs(x - cx) + Math.abs(y - cy) > 0.3 ? requestAnimationFrame(follow) : null;
  };
  $$('.wk, .receipt-stage').forEach((card) => {
    card.addEventListener('pointerenter', (e) => { vc.innerHTML = (card.dataset.cursor || 'View case study') + (card.dataset.noarrow ? '' : ' <span>↗</span>'); cx = x = e.clientX; cy = y = e.clientY; follow(); vc.classList.add('show'); });
    card.addEventListener('pointermove', (e) => { x = e.clientX; y = e.clientY; if (!raf) raf = requestAnimationFrame(follow); });
    card.addEventListener('pointerleave', () => vc.classList.remove('show'));
  });
}

/* ---------- Two truths & a lie (built on every page with a Psst button) ---------- */
const psst = $('#psst');
if (psst) {
  document.body.insertAdjacentHTML('beforeend', `
  <div class="game" id="game" role="dialog" aria-modal="true" aria-labelledby="game-title" hidden>
    <div class="game-inner">
      <button class="game-close" id="game-close" aria-label="Close game">✕</button>
      <p class="note">ready for a game?</p>
      <h2 id="game-title">Two truths &amp; <em>a lie.</em></h2>
      <p class="game-sub" id="game-sub"></p>
      <div class="cards" id="cards"></div>
      <p class="game-result" id="game-result" aria-live="polite"></p>
      <div class="game-actions"><button class="btn btn-primary" id="game-next" hidden></button></div>
      <p class="round" id="game-round"></p>
    </div>
  </div>`);

  const game = $('#game'), cardsEl = $('#cards'), resultEl = $('#game-result'),
        nextBtn = $('#game-next'), roundEl = $('#game-round'), subEl = $('#game-sub');
  let round = 0, score = 0, lastFocus = null;

  const renderRound = () => {
    cardsEl.innerHTML = '';
    resultEl.textContent = '';
    nextBtn.hidden = true;
    subEl.textContent = 'One of these is a lie. Can you spot it?';
    roundEl.textContent = `Round ${round + 1} of ${ROUNDS.length}`;
    ROUNDS[round].forEach((s, i) => {
      const b = document.createElement('button');
      b.className = 'card';
      b.style.setProperty('--i', i);
      b.innerHTML = `<span>${s.text}</span><em class="stamp" aria-hidden="true"></em>`;
      b.addEventListener('click', () => guess(i));
      cardsEl.appendChild(b);
    });
  };

  const guess = (i) => {
    const st = ROUNDS[round];
    const right = !!st[i].lie;
    if (right) score++;
    [...cardsEl.children].forEach((c, j) => {
      c.disabled = true;
      const isLie = !!st[j].lie;
      c.classList.add(isLie ? 'is-lie' : 'is-true');
      if (j === i) c.classList.add('picked');
      $('.stamp', c).textContent = isLie ? 'Lie!' : 'True';
    });
    const pool = right ? RIGHT : WRONG;
    resultEl.textContent = pool[Math.floor(Math.random() * pool.length)];
    nextBtn.hidden = false;
    nextBtn.innerHTML = round < ROUNDS.length - 1 ? 'Next round <span class="arrow">→</span>' : 'See how you did <span class="arrow">→</span>';
    nextBtn.focus();
  };

  const finish = () => {
    cardsEl.innerHTML = '';
    nextBtn.hidden = true;
    roundEl.textContent = '';
    subEl.textContent = '';
    const verdict = score === ROUNDS.length ? "You know me better than my friends do." :
                    score >= 2 ? "Not bad at all — we'd be good friends." :
                    "Looks like we need to talk more. I'll bring the chai.";
    const home = document.getElementById('hi') ? '#hi' : 'index.html#hi';
    resultEl.innerHTML = `<span class="final">${score}/${ROUNDS.length}</span>${verdict}<br><a class="btn btn-primary" href="${home}" id="game-talk">Let's talk <span class="arrow">→</span></a>`;
    $('#game-talk').addEventListener('click', closeGame);
  };

  nextBtn.addEventListener('click', () => {
    if (round < ROUNDS.length - 1) { round++; renderRound(); cardsEl.firstChild.focus(); } else finish();
  });

  function openGame() {
    lastFocus = document.activeElement;
    round = 0; score = 0;
    renderRound();
    game.hidden = false;
    requestAnimationFrame(() => game.classList.add('open'));
    document.body.style.overflow = 'hidden';
    $('#game-close').focus();
  }
  function closeGame() {
    game.classList.remove('open');
    document.body.style.overflow = '';
    setTimeout(() => { game.hidden = true; }, 350);
    if (lastFocus) lastFocus.focus();
  }
  psst.addEventListener('click', openGame);
  $('#game-close').addEventListener('click', closeGame);
  game.addEventListener('click', (e) => { if (e.target === game) closeGame(); });
  document.addEventListener('keydown', (e) => {
    if (game.hidden) return;
    if (e.key === 'Escape') closeGame();
    if (e.key === 'Tab') { // keep focus inside the game
      const f = $$('button:not([hidden]), a[href]', game).filter((x) => !x.disabled);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
}

/* ---------- Shelf dropdown (Notes, Films) ---------- */
$$('.shelf').forEach((shelf) => {
  const btn = $('.shelf-btn', shelf);
  const set = (open) => { shelf.classList.toggle('open', open); btn.setAttribute('aria-expanded', open); };
  const hover = window.matchMedia('(hover: hover)');
  let t;
  shelf.addEventListener('pointerenter', () => { if (hover.matches) { clearTimeout(t); set(true); } });
  shelf.addEventListener('pointerleave', () => { if (hover.matches) t = setTimeout(() => set(false), 180); });
  btn.addEventListener('click', (e) => set(e.detail === 0 || !hover.matches ? !shelf.classList.contains('open') : true));
  document.addEventListener('click', (e) => { if (!shelf.contains(e.target)) set(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && shelf.classList.contains('open')) { set(false); btn.focus(); } });
});

/* =========================================================
   SLIDES — one scroll = one screen (computers only)
   Leaving screen: its pieces scatter outward off the edges.
   Arriving screen: hello pieces fly back in, work cards fly in
   from the right, the chai receipt prints from its rail.
   ========================================================= */
if (SLIDES) {
  const order = ['top', 'work', 'hi'];
  const sections = order.map((id) => document.getElementById(id));
  const PIECES = {
    top: '.stage > .nc, .stage > .doodle, .hello-cta',
    work: '.wk, .wk-more',
    hi: '.hi-copy, .hi-art, .hi-foot',
  };
  const dots = $$('.dots a');
  let cur = Math.max(0, order.indexOf(location.hash.slice(1)));
  let busy = false;

  // where each piece flies to: straight out from the middle of the screen, a little bigger, tilted
  const scatter = (el) => {
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2 - innerWidth / 2;
    const cy = r.top + r.height / 2 - innerHeight / 2;
    const len = Math.hypot(cx, cy) || 1;
    const push = Math.max(innerWidth, innerHeight) * 0.75;
    const dx = cx + (cx / len) * push;
    const dy = cy * 0.6 + (cy / len) * push * 0.5;
    const rot = (cx >= 0 ? 1 : -1) * (12 + Math.random() * 16);
    return `translate(${dx}px, ${dy}px) rotate(${rot}deg) scale(1.15)`;
  };
  const pieces = (i) => $$(PIECES[order[i]], sections[i]);

  const setDots = () => {
    dots.forEach((a) => a.classList.toggle('active', a.dataset.for === order[cur]));
    /* address bar stays clean so a copied link always opens on hello */
  };

  const enter = (i, from) => {
    const sec = sections[i];
    sec.classList.add('is-active');
    if (order[i] === 'work') {
      // replay the original fly-in from the right (hover stays exactly as before)
      wkRow.classList.remove('in'); void wkRow.offsetWidth; wkRow.classList.add('in');
      $$('.wk-more', sec).forEach((el) => el.animate(
        [{ transform: 'translateY(40px)', opacity: 0 }, { transform: 'none', opacity: 1 }],
        { duration: 700, delay: 450, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
    } else if (order[i] === 'hi') {
      $$('.hi-copy, .hi-foot', sec).forEach((el, k) => el.animate(
        [{ transform: 'translateY(40px)', opacity: 0 }, { transform: 'none', opacity: 1 }],
        { duration: 700, delay: 120 + k * 120, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
      if (window.receiptPrint) setTimeout(window.receiptPrint, 200);
    } else {
      // hello: pieces fly back in from where they scattered; the overlapping cards fade as one group
      $$('.stage', sec).forEach((st) => st.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
      pieces(i).forEach((el, k) => el.animate(
        [{ transform: scatter(el) }, { transform: 'none' }],
        { duration: 850, delay: k * 25, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
    }
  };

  const leave = (i) => new Promise((done) => {
    const sec = sections[i];
    sec.classList.add('is-leaving');
    sec.classList.remove('is-active');
    // overlapping landing cards move on their own but fade together (one opacity on the stage)
    const group = order[i] === 'top';
    const anims = pieces(i).map((el, k) => el.animate(
      group ? [{ transform: 'none' }, { transform: scatter(el) }]
            : [{ transform: 'none', opacity: 1 }, { transform: scatter(el), opacity: 0 }],
      { duration: 650, delay: k * 18, easing: 'cubic-bezier(.55,0,.75,.3)', fill: 'forwards' }));
    if (group) $$('.stage', sec).forEach((st) => anims.push(st.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 650, easing: 'cubic-bezier(.55,0,.75,.3)', fill: 'forwards' })));
    setTimeout(() => {
      sec.classList.remove('is-leaving');
      anims.forEach((a) => a.cancel());
      done();
    }, 720);
  });

  window.slideGo = (target) => {
    const i = typeof target === 'number' ? target : order.indexOf(target);
    if (i < 0 || i === cur || busy) return;
    busy = true;
    const prev = cur;
    cur = i;
    setDots();
    leave(prev).then(() => { busy = false; });
    setTimeout(() => enter(i, prev), 380);
  };
  const step = (d) => window.slideGo(Math.min(order.length - 1, Math.max(0, cur + d)));

  // start on the right screen (e.g. a link to #work)
  sections.forEach((s, k) => s.classList.toggle('is-active', k === cur));
  setDots();
  if (order[cur] === 'work') wkRow.classList.add('in');
  if (order[cur] === 'hi' && window.receiptPrint) window.receiptPrint();

  const blocked = () => document.body.classList.contains('intro-on')
    || ($('#game') && !$('#game').hidden) || ($('.reader') && !$('.reader').hidden);

  // wheel / trackpad: one gesture = one screen (ignores the trackpad's leftover glide)
  let lastNav = 0, lastWheel = 0, glide = false;
  window.addEventListener('wheel', (e) => {
    if (blocked()) return;
    e.preventDefault();
    const now = performance.now();
    if (now - lastWheel > 180) glide = false;
    lastWheel = now;
    if (glide || busy || now - lastNav < 800 || Math.abs(e.deltaY) < 6) return;
    lastNav = now; glide = true;
    step(e.deltaY > 0 ? 1 : -1);
  }, { passive: false });

  window.addEventListener('keydown', (e) => {
    if (blocked() || e.target.closest('input, textarea, [contenteditable]')) return;
    if (['ArrowDown', 'PageDown', ' '].includes(e.key) && !e.target.closest('button, a')) { e.preventDefault(); step(1); }
    else if (['ArrowDown', 'PageDown'].includes(e.key)) { e.preventDefault(); step(1); }
    else if (['ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); step(-1); }
    else if (e.key === 'Home') { e.preventDefault(); window.slideGo(0); }
    else if (e.key === 'End') { e.preventDefault(); window.slideGo(order.length - 1); }
  });

  let touchY = null;
  window.addEventListener('touchstart', (e) => { touchY = e.touches[0].clientY; }, { passive: true });
  window.addEventListener('touchend', (e) => {
    if (touchY === null || blocked()) return;
    const dy = touchY - e.changedTouches[0].clientY;
    if (Math.abs(dy) > 50) step(dy > 0 ? 1 : -1);
    touchY = null;
  }, { passive: true });
}

/* ---------- Work card picture pan: how far the picture can travel ---------- */
const setPan = () => $$('.wk-img img.pan').forEach((img) => {
  const box = img.parentElement.clientHeight;
  img.style.setProperty('--over', Math.max(0, img.offsetHeight - box) + 'px');
});
// re-measure whenever a card's picture changes size (also when its screen first becomes visible)
if ('ResizeObserver' in window) { const ro = new ResizeObserver(setPan); $$('.wk-img img.pan').forEach((img) => { ro.observe(img); ro.observe(img.parentElement); }); }
$$('.wk-img img.pan').forEach((img) => img.addEventListener('load', setPan));
setPan();

/* ---------- Carvaan-style radio: plays music across the site ----------
   window.saloniRadio.play(song, queue) is used by the playlist on About. */
(() => {
  const DEFAULT = { id: '6W4MOy1bqS6hm0a9ViBdon', title: 'Banda Kaam Ka', artist: 'Chaar Diwaari, Sanjith Hegde' };
  const KEY = 'saloni-radio-sp';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const save = (o) => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} };

  const wrap = document.createElement('div');
  wrap.className = 'radio-wrap';
  wrap.innerHTML = `
    <div class="radio-player" aria-hidden="true"><div id="radio-sp"></div></div>
    <span class="radio-tip" aria-hidden="true">play me ♪</span>
    <button class="radio-ctl" type="button" aria-label="Play Banda Kaam Ka">
      <svg class="i-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>
      <svg class="i-pause" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4.2" height="14" rx="1.2"/><rect x="13.8" y="5" width="4.2" height="14" rx="1.2"/></svg>
    </button>
    <button class="radio" type="button" aria-pressed="false">
      <span class="radio-notes" aria-hidden="true"><i>♪</i><i>♫</i><i>♪</i></span>
      <svg viewBox="0 0 168 128" aria-hidden="true">
        <defs>
          <pattern id="rg" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="3.5" cy="3.5" r="1.6" fill="#282724"/></pattern>
          <clipPath id="rdial"><rect x="88" y="42" width="58" height="20" rx="4"/></clipPath>
        </defs>
        <path d="M40 34 V18 Q40 8 52 8 H116 Q128 8 128 18 V34" fill="none" stroke="#282724" stroke-width="6" stroke-linecap="round"/>
        <rect x="14" y="32" width="148" height="90" rx="16" fill="#282724"/>
        <rect x="8" y="26" width="148" height="90" rx="16" fill="#FBE48C" stroke="#282724" stroke-width="3"/>
        <g class="r-speaker">
          <rect x="18" y="38" width="62" height="66" rx="12" fill="#FDFCFA" stroke="#282724" stroke-width="2.5"/>
          <rect x="24" y="44" width="50" height="54" rx="8" fill="url(#rg)"/>
        </g>
        <rect x="86" y="40" width="62" height="24" rx="6" fill="#FDFCFA" stroke="#282724" stroke-width="2.5"/>
        <g clip-path="url(#rdial)"><text class="r-text" x="90" y="56" font-size="10" font-weight="700" fill="#282724" font-family="Inter, sans-serif"></text></g>
        <line class="r-needle" x1="100" y1="41" x2="100" y2="63" stroke="#4A3A6E" stroke-width="2"/>
        <g class="r-knob" style="transform-origin:102px 88px"><circle cx="102" cy="88" r="11" fill="#C9B4EE" stroke="#282724" stroke-width="2.5"/><line x1="102" y1="88" x2="102" y2="79" stroke="#282724" stroke-width="2.5" stroke-linecap="round"/></g>
        <g class="r-knob r-knob2" style="transform-origin:132px 88px"><circle cx="132" cy="88" r="11" fill="#D8F6E2" stroke="#282724" stroke-width="2.5"/><line x1="132" y1="88" x2="132" y2="79" stroke="#282724" stroke-width="2.5" stroke-linecap="round"/></g>
        <circle class="r-led" cx="146" cy="108" r="3" fill="#282724" opacity=".25"/>
      </svg>
    </button>`;
  document.body.appendChild(wrap);
  const btn = wrap.querySelector('.radio');
  const dial = wrap.querySelector('.r-text');
  const ctl = wrap.querySelector('.radio-ctl');

  const st0 = load();
  // only Banda Kaam Ka plays; an old saved song from the playlist is ignored
  const same = st0.song && st0.song.id === DEFAULT.id;
  let song = DEFAULT, queue = null;
  if (!same) { st0.t = 0; save({ ...st0, song: DEFAULT, queue: null, t: 0 }); }
  let player = null, ready = false, wantOn = false, saver = null, userPaused = false;

  const label = () => {
    dial.textContent = `${song.title} · ${song.artist} · `;
    btn.setAttribute('aria-label', (wantOn ? 'Pause ' : 'Play ') + `${song.title} by ${song.artist}`);
  };
  const emit = () => document.dispatchEvent(new CustomEvent('radio:change', { detail: { song, playing: wantOn } }));
  const setUI = (on) => {
    wrap.classList.toggle('on', on);
    btn.setAttribute('aria-pressed', on);
    ctl.setAttribute('aria-label', (on ? 'Pause' : 'Play') + ' Banda Kaam Ka');
    label(); emit();
  };
  let pos = 0, dur = 0, paused = true;
  const persist = () => save({ on: wantOn, song, queue, t: pos });
  const next = () => {
    if (!queue || queue.length < 2) { player.seek(0); player.resume(); return; }
    const i = queue.findIndex((q) => q.id === song.id);
    start(queue[(i + 1) % queue.length], queue);
  };

  // Spotify's own embed player, kept out of sight; the radio is its remote control
  const makePlayer = () => new Promise((res) => {
    const go = (API) => {
      API.createController(document.getElementById('radio-sp'), { uri: `spotify:track:${song.id}`, width: 300, height: 80 }, (c) => {
        player = c;
        c.addListener('ready', () => { ready = true; res(); });
        c.addListener('playback_update', (e) => {
          const d = e.data; paused = d.isPaused; pos = d.position / 1000; dur = d.duration / 1000;
          if (!d.isPaused && !d.isBuffering) { wrap.classList.remove('blocked'); if (userPaused) { player.pause(); return; } if (!wantOn) { wantOn = true; setUI(true); } }
          if (d.isPaused && wantOn && dur && d.position > 0 && d.position >= d.duration - 600) next();
        });
      });
    };
    if (window.SpotifyIframeApi) return go(window.SpotifyIframeApi);
    window.onSpotifyIframeApiReady = (API) => { window.SpotifyIframeApi = API; go(API); };
    const sc = document.createElement('script'); sc.src = 'https://open.spotify.com/embed/iframe-api/v1'; sc.async = true; document.head.appendChild(sc);
  });

  const play = async () => {
    userPaused = false; wantOn = true; setUI(true);
    if (!player) { await makePlayer(); player.play(); const t = load().t; if (t > 2) setTimeout(() => player.seek(t), 700); }
    else player.resume();
    clearInterval(saver); saver = setInterval(persist, 1000);
    persist();
  };
  const pause = () => {
    userPaused = true; wantOn = false; setUI(false); wrap.classList.remove('blocked');
    if (player && ready) player.pause();
    clearInterval(saver); persist();
  };
  // switch to another song (from the playlist)
  const start = async (s, q) => {
    if (q) queue = q;
    if (song.id === s.id && player) { if (!wantOn) play(); return; }
    song = s; pos = 0; save({ ...load(), song, queue, t: 0 });
    wantOn = true; setUI(true);
    if (!player) await makePlayer();
    player.loadUri(`spotify:track:${s.id}`);
    setTimeout(() => player.play(), 400);
    clearInterval(saver); saver = setInterval(persist, 1000);
    persist();
  };

  // the "play me" hint only shows on the home page's first screen
  const hello = document.getElementById('hi') && document.getElementById('top');
  wrap.classList.add('no-tip');
  if (hello) {
    const check = () => {
      const r = hello.getBoundingClientRect();
      const onTop = r.top > -innerHeight * 0.4 && r.top < innerHeight * 0.25 && r.bottom > innerHeight * 0.5;
      wrap.classList.toggle('no-tip', !onTop);
    };
    new IntersectionObserver(check, { threshold: [0, .25, .5, .75, 1] }).observe(hello);
    addEventListener('scroll', check, { passive: true });
    addEventListener('resize', check);
    check();
  }

  window.saloniRadio = { play: start, pause, resume: play, toggle: () => (wantOn ? pause() : play()), state: () => ({ song, playing: wantOn }) };
  btn.addEventListener('click', () => (wantOn ? pause() : play()));
  ctl.addEventListener('click', () => (wantOn ? pause() : play()));
  window.addEventListener('pagehide', persist);
  label();

  // Was it playing on the previous page? Pick up where it left off.
  if (st0.on) {
    play().then(() => setTimeout(() => {
      if (wantOn && paused) {
        wrap.classList.add('blocked');
        // browsers need one tap/click before sound can start on a new page
        const resume = (e) => { if (wrap.contains(e.target)) return; if (wantOn) player.resume(); };
        document.addEventListener('pointerdown', resume, { once: true });
        document.addEventListener('keydown', resume, { once: true });
      }
    }, 2500));
  }
})();

/* ---------- About: Spotify-style playlist (plays on the radio) ---------- */
(() => {
  const box = document.getElementById('playlist');
  if (!box || !window.PLAYLIST || !window.saloniRadio) return;
  const { name, songs } = window.PLAYLIST;
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const byId = Object.fromEntries(songs.map((s) => [s.id, s.cover]));
  const thumb = (id) => byId[id] || '';
  const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const total = songs.reduce((t, s) => t + (s.secs || 0), 0);
  const covers = [0, 1, 2, 3].map((i) => songs[i % songs.length]);
  const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>';
  const PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4.2" height="14" rx="1.2"/><rect x="13.8" y="5" width="4.2" height="14" rx="1.2"/></svg>';

  box.innerHTML = `
    <div class="sp-hero">
      <div class="sp-cover ${songs.length < 4 ? 'one' : ''}">${(songs.length < 4 ? covers.slice(0, 1) : covers).map((s) => `<img src="${thumb(s.id)}" alt="" loading="lazy">`).join('')}</div>
      <div class="sp-meta">
        <small>Public playlist</small>
        <h2>${esc(name)}</h2>
        <p><b>Saloni</b> · ${songs.length} song${songs.length > 1 ? 's' : ''}${total ? `, ${Math.round(total / 60)} min` : ''}</p>
      </div>
    </div>
    <div class="sp-bar">
      <button class="sp-big" type="button" aria-label="Play playlist">${PLAY}</button>
      <span class="sp-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
      <span class="sp-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg></span>
      <span class="sp-ic" aria-hidden="true">•••</span>
    </div>
    <div class="sp-table" role="list">
      <div class="sp-th" aria-hidden="true"><span>#</span><span>Title</span><span class="sp-alb">Album</span><span><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7v5l3 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></span></div>
      ${songs.map((s, i) => `
      <button class="sp-row" type="button" role="listitem" data-i="${i}" aria-label="Play ${esc(s.title)} by ${esc(s.artist)}">
        <span class="sp-n"><i class="num">${i + 1}</i><i class="pl">${PLAY}</i><i class="eq" aria-hidden="true"><b></b><b></b><b></b><b></b></i></span>
        <span class="sp-t"><img src="${thumb(s.id)}" alt="" loading="lazy"><span><b>${esc(s.title)}</b><small>${esc(s.artist)}</small></span></span>
        <span class="sp-alb">${esc(s.album || '')}</span>
        <span class="sp-d">${s.secs ? mmss(s.secs) : ''}</span>
      </button>`).join('')}
    </div>`;

  const big = box.querySelector('.sp-big');
  const rows = [...box.querySelectorAll('.sp-row')];
  const sync = () => {
    const { song, playing } = window.saloniRadio.state();
    const ix = songs.findIndex((s) => s.id === song.id);
    rows.forEach((r, i) => { r.classList.toggle('cur', i === ix); r.classList.toggle('playing', i === ix && playing); });
    const on = playing && ix > -1;
    big.innerHTML = on ? PAUSE : PLAY;
    big.setAttribute('aria-label', on ? 'Pause playlist' : 'Play playlist');
  };
  rows.forEach((r) => r.addEventListener('click', () => {
    const s = songs[+r.dataset.i];
    const { song, playing } = window.saloniRadio.state();
    if (song.id === s.id && playing) window.saloniRadio.pause();
    else window.saloniRadio.play(s, songs);
  }));
  big.addEventListener('click', () => {
    const { song, playing } = window.saloniRadio.state();
    const inList = songs.some((s) => s.id === song.id);
    if (playing && inList) window.saloniRadio.pause();
    else window.saloniRadio.play(inList ? song : songs[0], songs);
  });
  document.addEventListener('radio:change', sync);
  sync();
})();

/* ---------- About: flip-through photo stack ---------- */
(() => {
  const stack = document.getElementById('ab-stack');
  if (!stack) return;
  const cards = [...stack.querySelectorAll('.fl-card')];
  const counter = document.getElementById('ab-n');
  let order = cards.map((_, i) => i); // order[0] is on top
  const POSE = [{ x: 0, y: 0, r: -2 }, { x: 16, y: 8, r: 4 }, { x: -14, y: 10, r: -5 }, { x: 10, y: 14, r: 3 }];
  const layout = () => {
    order.forEach((ci, pos) => {
      const c = cards[ci], p = POSE[Math.min(pos, POSE.length - 1)];
      c.style.setProperty('--x', p.x + 'px'); c.style.setProperty('--y', p.y + 'px'); c.style.setProperty('--r', p.r + 'deg');
      c.style.zIndex = cards.length - pos;
      c.classList.toggle('top', pos === 0);
      c.tabIndex = pos === 0 ? 0 : -1;
      c.setAttribute('aria-hidden', pos === 0 ? 'false' : 'true');
    });
    counter.textContent = `${order[0] + 1} / ${cards.length}`;
  };
  // the top photo flies off to one side, then tucks in at the back
  const flip = (dir = 1) => {
    const c = cards[order[0]];
    c.style.setProperty('--x', `${dir * 115}%`); c.style.setProperty('--y', '-4%'); c.style.setProperty('--r', `${dir * 16}deg`);
    setTimeout(() => { order.push(order.shift()); c.style.zIndex = 0; layout(); }, 260);
  };
  layout();

  // yellow "Flip" cursor
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const cur = document.createElement('div');
  cur.className = 'flip-cursor'; cur.setAttribute('aria-hidden', 'true'); cur.textContent = 'Flip';
  if (fine) document.body.appendChild(cur);
  const move = (e) => { cur.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`; };

  let drag = null;
  stack.addEventListener('pointerenter', (e) => { move(e); cur.classList.add('show'); });
  stack.addEventListener('pointerleave', () => cur.classList.remove('show', 'down'));
  stack.addEventListener('pointerdown', (e) => {
    const c = e.target.closest('.fl-card');
    if (!c || !c.classList.contains('top')) return;
    drag = { c, x0: e.clientX, y0: e.clientY, dx: 0, dy: 0 };
    c.classList.add('dragging'); c.setPointerCapture(e.pointerId);
    cur.classList.add('down');
  });
  addEventListener('pointermove', (e) => {
    move(e);
    if (!drag) return;
    drag.dx = e.clientX - drag.x0; drag.dy = e.clientY - drag.y0;
    drag.c.style.setProperty('--x', drag.dx + 'px'); drag.c.style.setProperty('--y', drag.dy * 0.4 + 'px'); drag.c.style.setProperty('--r', (-2 + drag.dx / 14) + 'deg');
  });
  const end = () => {
    if (!drag) return;
    const { c, dx, dy } = drag; drag = null;
    c.classList.remove('dragging'); cur.classList.remove('down');
    if (Math.abs(dx) > 70) flip(Math.sign(dx));
    else if (Math.abs(dx) < 6 && Math.abs(dy) < 6) flip(1); // a click
    else layout(); // not far enough: spring back
  };
  addEventListener('pointerup', end);
  addEventListener('pointercancel', end);
  stack.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') { e.preventDefault(); flip(1); requestAnimationFrame(() => cards[order[0]].focus()); }
  });
  stack.addEventListener('click', (e) => e.preventDefault());

  // flips on its own every few seconds; pauses while hovered, dragged, off screen or in a hidden tab
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const EVERY = 3500;
    let hover = false, seen = true, last = Date.now();
    stack.addEventListener('pointerenter', () => { hover = true; });
    stack.addEventListener('pointerleave', () => { hover = false; last = Date.now(); });
    stack.addEventListener('pointerdown', () => { last = Date.now(); });
    stack.addEventListener('keydown', () => { last = Date.now(); });
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(stack);
    setInterval(() => {
      if (hover || drag || !seen || document.hidden) { if (hover || drag) last = Date.now(); return; }
      if (Date.now() - last >= EVERY) { last = Date.now(); flip(1); }
    }, 250);
  }
})();

/* ---------- About: journey dropdowns open and close smoothly ---------- */
(() => {
  const items = [...document.querySelectorAll('details.jx')];
  if (!items.length) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const EASE = 'cubic-bezier(.2,.8,.2,1)';
  items.forEach((d) => {
    d.removeAttribute('name');               // we handle "one open at a time" ourselves
    const body = d.querySelector('.jx-body');
    const wrap = document.createElement('div');
    wrap.className = 'jx-wrapin';
    body.before(wrap); wrap.appendChild(body);
    d._wrap = wrap;
    d.classList.toggle('is-open', d.open);
  });
  const run = (d, opening) => {
    const w = d._wrap;
    if (d._anim) d._anim.cancel();
    d.classList.toggle('is-open', opening);
    if (calm) { d.open = opening; return; }
    if (opening) d.open = true;
    const h = w.scrollHeight;
    const a = w.animate(
      opening ? [{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }]
              : [{ height: h + 'px', opacity: 1 }, { height: '0px', opacity: 0 }],
      { duration: opening ? 420 : 320, easing: EASE });
    d._anim = a;
    a.onfinish = () => { d._anim = null; if (!opening) d.open = false; };
  };
  items.forEach((d) => {
    d.querySelector('summary').addEventListener('click', (e) => {
      e.preventDefault();
      if (d.classList.contains('is-open')) { run(d, false); return; }
      items.forEach((o) => { if (o !== d && o.open) run(o, false); });
      run(d, true);
    });
  });
})();
