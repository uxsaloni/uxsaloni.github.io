const TOUCH = window.matchMedia('(hover: none)').matches;
/* Builds the Films log and the Notes wall from the files in /data */

const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtDay = (d) => new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
const fmtFull = (d) => new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

/* ---------- shared: a poster/thumbnail that follows the cursor ---------- */
let peek = null;
let peekTurn = 0;
// swap the picture only once the new one is decoded, so the frame never flashes empty
const showPeek = (markup) => {
  const turn = ++peekTurn;
  const next = document.createElement('template');
  next.innerHTML = markup;
  const img = next.content.querySelector('img');
  const swap = () => {
    if (turn !== peekTurn) return;
    peek.replaceChildren(next.content);
    peek.classList.add('show');
  };
  if (img) { const probe = new Image(); probe.src = img.getAttribute('src'); probe.decode().then(swap, swap); } else swap();
};
// long names are shortened in the middle so the ending (domain, extension, version) still shows
const midTrim = (str, max = 30) => (str.length <= max ? str : str.slice(0, Math.ceil((max - 1) * 0.6)) + '…' + str.slice(-Math.floor((max - 1) * 0.4)));
const usePeek = (selector, html) => {
  if (!peek) {
    peek = document.createElement('div');
    peek.className = 'peek';
    peek.setAttribute('aria-hidden', 'true');
    document.body.appendChild(peek);
    window.addEventListener('pointermove', (e) => {
      peek.style.left = `${e.clientX + 120}px`;
      peek.style.top = `${e.clientY}px`;
    }, { passive: true });
  }
  // quietly preload the preview images so hovering feels instant
  const urls = [...document.querySelectorAll(selector)].map((a) => a.dataset.image || a.dataset.poster).filter(Boolean);
  const preload = () => urls.forEach((u) => { const i = new Image(); i.decoding = 'async'; i.src = u; });
  ('requestIdleCallback' in window) ? requestIdleCallback(preload, { timeout: 2500 }) : setTimeout(preload, 1200);
  document.querySelectorAll(selector).forEach((a) => {
    a.addEventListener('pointerenter', () => showPeek(html(a)));
    a.addEventListener('pointerleave', () => { peekTurn += 1; peek.classList.remove('show'); });
  });
};

/* ---------- MOVIES & SERIES log (poster on hover, genre filters) ---------- */
const logEl = document.getElementById('log');
if (logEl && window.LOG) {
  if (window.LOG_SAMPLE) document.getElementById('sample-note').hidden = false;
  const isSeries = logEl.dataset.kind === 'series';
  const unit = isSeries ? ['series', 'series'] : ['movie', 'movies'];
  const items = window.LOG;
  logEl.innerHTML = items.length ? `
    <div class="chips-filter" id="log-filters" role="group" aria-label="Filter by genre"></div>
    <section class="year-group">
      <div class="year-head"><h2>Watched</h2><span id="log-count">${items.length} ${items.length > 1 ? unit[1] : unit[0]}</span></div>
      <ul class="film-list">
        ${items.map((f) => `
          <li data-genres="${esc((f.genres || []).join('|'))}"><a class="film" href="${esc(f.url)}" target="_blank" rel="noopener" data-poster="${esc(f.poster || '')}" data-title="${esc(f.title)}">
            ${TOUCH && f.poster ? `<img class="thumb" src="${esc(f.poster)}" alt="" loading="lazy" decoding="async">` : ''}
            <span class="ttl">${esc(f.title)}</span>
            ${f.year ? `<span class="yr">${f.year}</span>` : ''}
            <span class="g">${(f.genres || []).map(esc).join(' · ')}</span>
            <span class="rule" aria-hidden="true"></span>
            <span class="go" aria-hidden="true">Letterboxd ↗</span>
          </a></li>`).join('')}
      </ul>
    </section>` : `<p class="empty">Nothing logged yet, check back soon!</p>`;

  // genre chips, biggest first (same look as the Bookmarks tags)
  const filters = document.getElementById('log-filters');
  if (filters) {
    const count = {};
    items.forEach((f) => (f.genres || []).forEach((g) => { count[g] = (count[g] || 0) + 1; }));
    const sorted = Object.keys(count).sort((a, b) => count[b] - count[a] || a.localeCompare(b));
    const chip = (g, n) => `<button aria-pressed="${g === 'All'}" data-genre="${esc(g)}">${esc(g)} <i>${n}</i></button>`;
    filters.innerHTML = chip('All', items.length) + sorted.map((g) => chip(g, count[g])).join('');
    const countEl = document.getElementById('log-count');
    filters.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      const g = btn.dataset.genre;
      filters.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === btn));
      let shown = 0;
      logEl.querySelectorAll('.film-list li').forEach((li) => {
        li.hidden = g !== 'All' && !li.dataset.genres.split('|').includes(g);
        if (!li.hidden) shown += 1;
      });
      countEl.textContent = `${shown} ${shown === 1 ? unit[0] : unit[1]}`;
    });
  }
  usePeek('.film', (a) => a.dataset.poster ? `<img src="${a.dataset.poster}" alt="">` : `<span>${a.dataset.title}</span>`);
}

/* ---------- BOOKMARKS ---------- */
const bmEl = document.getElementById('bookmarks');
if (bmEl && window.BOOKMARKS) {
  if (window.BOOKMARKS_SAMPLE) document.getElementById('sample-note').hidden = false;
  const items = [...window.BOOKMARKS].sort((a, b) => b.date.localeCompare(a.date));
  const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
  bmEl.innerHTML = items.map((b) => `
    <li data-tags="${esc(b.tags.join(' '))}"><a class="bm" href="${esc(b.url)}" target="_blank" rel="noopener" data-image="${esc(b.image)}" data-title="${esc(b.title)}" data-host="${esc(host(b.url))}">
      ${TOUCH && b.image ? `<img class="thumb" src="${esc(b.image)}" alt="" loading="lazy" decoding="async">` : ''}
      <span class="ttl">${esc(b.title)}</span>
      <span class="bm-tags">${b.tags.map((t) => `#${esc(t)}`).join(' ')}</span>
      <span class="rule" aria-hidden="true"></span>
      <span class="host" title="${esc(host(b.url))}">${esc(midTrim(host(b.url), 30))} ↗</span>
    </a></li>`).join('') || '<li class="empty">No bookmarks yet — check back soon!</li>';

  const tags = {};
  items.forEach((b) => b.tags.forEach((t) => { tags[t] = (tags[t] || 0) + 1; }));
  const filters = document.getElementById('bm-filters');
  const chip = (label, count) => `<button aria-pressed="${label === 'All'}" data-tag="${esc(label)}">${label === 'All' ? 'All' : '#' + esc(label)} <i>${count}</i></button>`;
  const sorted = Object.keys(tags).sort((a, b) => tags[b] - tags[a] || a.localeCompare(b));
  const TOP = 10;
  filters.innerHTML = chip('All', items.length) + sorted.map((t, i) => chip(t, tags[t]).replace('<button', i >= TOP ? '<button hidden data-extra' : '<button')).join('')
    + (sorted.length > TOP ? `<button class="more" data-more>+ ${sorted.length - TOP} more</button>` : '');
  filters.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    if (btn.dataset.more !== undefined) {
      const open = btn.dataset.open !== '1';
      filters.querySelectorAll('[data-extra]').forEach((x) => { x.hidden = !open; });
      btn.dataset.open = open ? '1' : '0';
      btn.textContent = open ? '− fewer' : `+ ${sorted.length - TOP} more`;
      return;
    }
    filters.querySelectorAll('button:not(.more)').forEach((x) => x.setAttribute('aria-pressed', x === btn));
    bmEl.querySelectorAll('li').forEach((li) => { li.hidden = btn.dataset.tag !== 'All' && !li.dataset.tags.split(' ').includes(btn.dataset.tag); });
  });
  document.body.classList.add('peek-wide');
  usePeek('.bm', (a) => a.dataset.image ? `<img src="${a.dataset.image}" alt="">` : `<span>${a.dataset.host || a.dataset.title}</span>`);
}

/* ---------- NOTES ---------- */
const notesEl = document.getElementById('notes');
if (notesEl && window.NOTES) {
  if (window.NOTES_SAMPLE) document.getElementById('sample-note').hidden = false;
  const COLORS = ['#FBE48C', '#C9B4EE', '#D8F6E2'];
  const tags = [...new Set(window.NOTES.map((n) => n.tag))];
  const colorOf = (t) => COLORS[tags.indexOf(t) % COLORS.length];
  const notes = [...window.NOTES].sort((a, b) => b.created.localeCompare(a.created));

  const stars = (r) => '★'.repeat(Math.floor(r)) + (r % 1 ? '½' : '');
  const isLB = (u) => /letterboxd\.com/.test(u || '');
  const isSS = (u) => /substack\.com/.test(u || '');
  const where = (u) => isLB(u) ? 'Letterboxd' : isSS(u) ? 'Substack' : '';
  notesEl.innerHTML = notes.map((n, i) => `
    <div class="pnote" data-tag="${esc(n.tag)}" style="--bg:${colorOf(n.tag)};--r:${[-2, 1.5, -1, 2, -1.5, 1][i % 6]}deg;--i:${i % 6}">
      <span class="ptop"><span class="ptag">${esc(n.tag)}</span></span>
      ${n.image ? `<span class="pphoto${n.poster ? ' is-poster' : ''}"><img src="${esc(n.image)}" alt="" loading="lazy"></span>` : ''}
      <h3><button class="pnote-open" data-i="${i}">${esc(n.title)}</button></h3>
      <span class="dash" aria-hidden="true"></span>
      <span class="excerpt">${esc(n.excerpt)}</span>
      <span class="meta-row"><span class="meta"></span>${where(n.url) ? `<a class="pnote-lb" href="${esc(n.url)}" target="_blank" rel="noopener">${where(n.url)} ↗</a>` : ''}</span>
    </div>`).join('') || '<p class="empty">No notes yet — check back soon!</p>';

  // filters
  const filters = document.getElementById('note-filters');
  const chip = (label, count, color) => `<button aria-pressed="${label === 'All'}" data-tag="${esc(label)}">${color ? `<span class="swatch" style="background:${color}"></span>` : ''}${esc(label)} <i>${count}</i></button>`;
  filters.innerHTML = chip('All', notes.length) + tags.map((t) => chip(t, notes.filter((n) => n.tag === t).length, colorOf(t))).join('');
  filters.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    filters.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b));
    notesEl.querySelectorAll('.pnote').forEach((n) => { n.hidden = b.dataset.tag !== 'All' && n.dataset.tag !== b.dataset.tag; });
  });

  // body: "## " = heading, "- " = list item, anything else = paragraph
  const renderBody = (lines = []) => {
    let out = '', list = false;
    lines.forEach((l) => {
      const isItem = l.startsWith('- ');
      if (list && !isItem) { out += '</ul>'; list = false; }
      if (isItem) { if (!list) { out += '<ul>'; list = true; } out += `<li>${esc(l.slice(2))}</li>`; }
      else if (l.startsWith('## ')) out += `<h3>${esc(l.slice(3))}</h3>`;
      else out += `<p>${esc(l)}</p>`;
    });
    return out + (list ? '</ul>' : '');
  };

  // reader
  let last = null;
  const reader = document.createElement('div');
  reader.className = 'reader';
  reader.hidden = true;
  reader.setAttribute('role', 'dialog');
  reader.setAttribute('aria-modal', 'true');
  document.body.appendChild(reader);
  const close = () => {
    reader.classList.remove('open');
    document.body.style.overflow = '';
    setTimeout(() => { reader.hidden = true; }, 300);
    if (last) last.focus();
  };
  notesEl.addEventListener('click', (e) => {
    const card = e.target.closest('.pnote-open');
    if (!card) return;
    last = card;
    const n = notes[card.dataset.i];
    reader.innerHTML = `<article style="--bg:${colorOf(n.tag)}" aria-labelledby="reader-title">
      <button class="close" aria-label="Close note">✕</button>
      <span class="meta">${esc(n.tag)}</span>
      <h2 id="reader-title">${esc(n.title)}</h2>
      ${n.image ? `<img class="reader-img${n.poster ? ' is-poster' : ''}" src="${esc(n.image)}" alt="${n.poster ? 'Poster of ' : ''}${esc(n.title)}">` : ''}
      <div class="body">${renderBody(n.body)}</div>
      ${n.url ? `<a class="btn btn-primary" href="${esc(n.url)}" target="_blank" rel="noopener">${isLB(n.url) ? 'Read my review on Letterboxd' : 'Read it on Substack'} <span class="arrow">↗</span></a>` : ''}
    </article>`;
    reader.hidden = false;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => reader.classList.add('open'));
    reader.querySelector('.close').addEventListener('click', close);
    reader.querySelector('.close').focus();
  });
  reader.addEventListener('click', (e) => { if (e.target === reader) close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !reader.hidden) close(); });
}

/* ---------- FIGJAM boards: preview cards that open the real board ---------- */
const fjGrid = document.getElementById('fj-grid');
if (fjGrid && window.FIGJAM) {
  fjGrid.innerHTML = window.FIGJAM.map((b, i) => `
    <a class="wk fj-card reveal" id="${b.id}" href="${esc(b.board)}" target="_blank" rel="noopener" data-cursor="Open board" style="--bg-c:${b.color};--i:${i}"
       aria-label="Open the ${esc(b.name)} board in FigJam">
      <div class="wk-img fj-prev"><img src="${esc(b.preview)}" alt="Preview of the ${esc(b.name)} FigJam board" loading="lazy"></div>
      <div class="wk-body">
        <span class="wk-meta"><i class="wk-dot" aria-hidden="true"></i>${esc(b.brief)}</span>
        <h3>${esc(b.name)}</h3>
        <span class="fj-go">Open in FigJam ↗</span>
      </div>
    </a>`).join('');
}
