// Links handed out by the copy buttons point at the raw file on GitHub,
// so they keep working even if the site moves somewhere else.
const RAW_BASE = 'https://raw.githubusercontent.com/Pontoi/profile-pictures/main/';

const state = {
  all: [],
  categories: [],
  byCategory: new Map(),
  category: 'all',
  query: '',
  view: [],
  rendered: 0,
  lightboxIndex: -1,
};

const $ = (sel) => document.querySelector(sel);
const els = {
  search: $('#search'),
  grid: $('#grid'),
  empty: $('#empty'),
  title: $('#title'),
  subtitle: $('#subtitle'),
  categoryList: $('#categoryList'),
  catBtn: $('#catBtn'),
  catBtnLabel: $('#catBtnLabel'),
  themeToggle: $('#themeToggle'),
  sheetWrap: $('#sheetWrap'),
  sheetCats: $('#sheetCats'),
  sheetSearch: $('#sheetSearch'),
  sheetClose: $('#sheetClose'),
  lightbox: $('#lightbox'),
  lbImg: $('#lbImg'),
  lbName: $('#lbName'),
  lbCat: $('#lbCat'),
  lbCopy: $('#lbCopy'),
  lbCopyLabel: $('#lbCopyLabel'),
  lbOpen: $('#lbOpen'),
  toast: $('#toast'),
  toastText: $('#toastText'),
  footCount: $('#footCount'),
  sentinel: $('#sentinel'),
};

const BATCH = 'IntersectionObserver' in window ? 48 : 1601;

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

const ICON_LINK = '<svg class="icon-link" viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a4.5 4.5 0 006.4 0l3-3a4.5 4.5 0 00-6.4-6.4l-1 1M14 10a4.5 4.5 0 00-6.4 0l-3 3a4.5 4.5 0 006.4 6.4l1-1" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>';
const ICON_CHECK = '<svg class="icon-check" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function rawUrl(avatar) {
  return RAW_BASE + avatar.file.split('/').map(encodeURIComponent).join('/');
}

// A bunch of the mirrored names are still raw slugs like "addison-profile-avatar".
function prettyName(raw) {
  if (!/^[a-z0-9-]+$/.test(raw)) return raw;
  let s = raw.replace(/-profile-avatar$/, '').replace(/-avatar$/, '');
  const words = s.split('-').filter(Boolean).map((w) => w.charAt(0).toUpperCase() + w.slice(1));
  return words.filter((w, i) => w.toLowerCase() !== (words[i - 1] || '').toLowerCase()).join(' ');
}

// data.json is generated from manifest.json and only carries what the grid needs.
async function load() {
  const res = await fetch('data.json');
  if (!res.ok) throw new Error('data ' + res.status);
  const data = await res.json();

  state.all = [];
  for (const c of data.categories) {
    for (const [name, filename] of c.avatars) {
      state.all.push({
        name: prettyName(name),
        category: c.slug,
        categoryName: c.name,
        file: 'avatars/' + c.slug + '/' + filename,
        thumb: 'thumbs/' + c.slug + '/' + filename,
      });
    }
  }
  state.all.sort((a, b) => collator.compare(a.name, b.name));

  const groups = new Map();
  for (const a of state.all) {
    if (!groups.has(a.category)) {
      groups.set(a.category, { slug: a.category, name: a.categoryName, items: [] });
    }
    groups.get(a.category).items.push(a);
  }

  state.categories = [...groups.values()].sort((a, b) => {
    if (a.slug === 'uncategorized') return 1;
    if (b.slug === 'uncategorized') return -1;
    return collator.compare(a.name, b.name);
  });

  state.byCategory = groups;
  els.footCount.textContent = state.all.length.toLocaleString();
  buildCategoryLists();
  syncFromHash();
}

function buildCategoryLists() {
  const sidebar = [`<button class="cat-item" type="button" data-cat="all"><span class="cat-name">All avatars</span><span class="cat-count">${state.all.length.toLocaleString()}</span></button>`, '<div class="cat-sep"></div>'];
  const sheet = [`<button class="cat-item" type="button" data-cat="all"><span class="cat-name">All avatars</span><span class="cat-count">${state.all.length.toLocaleString()}</span></button>`, '<div class="cat-sep"></div>'];

  for (const c of state.categories) {
    const row = `<button class="cat-item" type="button" data-cat="${esc(c.slug)}" data-name="${esc(c.name.toLowerCase())}"><span class="cat-name">${esc(c.name)}</span><span class="cat-count">${c.items.length}</span></button>`;
    sidebar.push(row);
    sheet.push(row);
  }

  els.categoryList.innerHTML = sidebar.join('');
  els.sheetCats.innerHTML = sheet.join('');
}

// Back/forward buttons should work, so the selected category lives in the hash.
function parseHash() {
  const m = location.hash.match(/^#\/c\/([^/?#]+)/);
  if (m) {
    try {
      const slug = decodeURIComponent(m[1]);
      if (state.byCategory.has(slug)) return slug;
    } catch (e) { /* bad escape, just fall through */ }
  }
  return 'all';
}

function syncFromHash() {
  state.category = parseHash();
  render();
}

function setCategory(slug) {
  state.query = '';
  els.search.value = '';
  closeSheet();
  const target = slug === 'all' ? '#/' : '#/c/' + encodeURIComponent(slug);
  if (location.hash === target) {
    state.category = slug;
    render();
  } else {
    location.hash = target; // hashchange re-renders
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function currentList() {
  const q = state.query.trim().toLowerCase();
  if (q) {
    return state.all.filter((a) =>
      a.name.toLowerCase().includes(q) || a.categoryName.toLowerCase().includes(q)
    );
  }
  if (state.category === 'all') return state.all;
  return state.byCategory.get(state.category)?.items || [];
}

function render() {
  const q = state.query.trim();
  const list = currentList();
  state.view = list;

  let heading;
  let catLabel;
  if (q) {
    heading = 'Search';
    catLabel = 'All avatars';
    els.subtitle.textContent = `${list.length.toLocaleString()} ${list.length === 1 ? 'result' : 'results'} for “${q}”`;
  } else if (state.category === 'all') {
    heading = 'All avatars';
    catLabel = 'All avatars';
    els.subtitle.textContent = `${state.all.length.toLocaleString()} profile pictures across ${state.categories.length} categories`;
  } else {
    const c = state.byCategory.get(state.category);
    heading = c.name;
    catLabel = c.name;
    els.subtitle.textContent = `${c.items.length.toLocaleString()} ${c.items.length === 1 ? 'picture' : 'pictures'}`;
  }

  els.title.textContent = heading;
  els.catBtnLabel.textContent = catLabel;
  document.title = heading === 'All avatars' ? 'Profile Pictures' : `${heading} · Profile Pictures`;

  const active = q ? '' : state.category;
  for (const btn of document.querySelectorAll('.cat-item')) {
    const on = btn.dataset.cat === active;
    btn.classList.toggle('is-active', on);
    if (on) btn.setAttribute('aria-current', 'true');
    else btn.removeAttribute('aria-current');
  }

  if (!list.length) {
    els.grid.innerHTML = '';
    els.grid.hidden = true;
    els.empty.hidden = false;
    els.sentinel.hidden = true;
    return;
  }

  els.grid.hidden = false;
  els.empty.hidden = true;
  els.grid.innerHTML = '';
  state.rendered = 0;
  renderMore();
}

// Paint a screenful or two at a time so iOS isn't decoding 1600 images at once.
function renderMore() {
  const list = state.view;
  if (state.rendered >= list.length) {
    els.sentinel.hidden = true;
    return;
  }

  const start = state.rendered;
  const end = Math.min(start + BATCH, list.length);
  let html = '';
  for (let i = start; i < end; i++) {
    const a = list[i];
    const delay = Math.min(i - start, 12) * 12;
    html += `<article class="avatar" style="animation-delay:${delay}ms">` +
      `<button class="avatar-open" type="button" data-open="${i}" aria-label="Preview ${esc(a.name)}">` +
        `<span class="avatar-media"><img src="${esc(a.thumb)}" alt="${esc(a.name)}" width="256" height="256" loading="lazy" decoding="async"></span>` +
        `<span class="avatar-name" title="${esc(a.name)}">${esc(a.name)}</span>` +
      `</button>` +
      `<button class="copy-btn" type="button" data-copy="${i}" aria-label="Copy link for ${esc(a.name)}" title="Copy image link">${ICON_LINK}${ICON_CHECK}</button>` +
    `</article>`;
  }

  els.grid.insertAdjacentHTML('beforeend', html);
  state.rendered = end;

  if (state.rendered >= list.length) {
    els.sentinel.hidden = true;
    io.unobserve(els.sentinel);
  } else {
    els.sentinel.hidden = false;
    // re-observe in case the sentinel is still on screen after a short batch
    io.unobserve(els.sentinel);
    io.observe(els.sentinel);
  }
}

let io = null;

let toastTimer;
function showToast(text) {
  els.toastText.textContent = text;
  els.toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.remove('is-visible'), 1900);
}

// Safari sometimes refuses clipboard access outside a tap, so keep a fallback around.
async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (e) { /* fall through to the old trick */ }

  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.cssText = 'position:fixed;top:-1000px;left:-1000px;opacity:0';
  document.body.appendChild(ta);
  ta.select();
  ta.setSelectionRange(0, text.length);
  let ok = false;
  try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
  ta.remove();
  return ok;
}

const copyTimers = new WeakMap();

async function copyAvatar(avatar, btn) {
  const ok = await copyText(rawUrl(avatar));
  if (!ok) {
    showToast('Couldn’t copy — long-press the image instead');
    return;
  }
  showToast('Link copied');

  if (btn) {
    btn.classList.add('is-copied');
    clearTimeout(copyTimers.get(btn));
    copyTimers.set(btn, setTimeout(() => btn.classList.remove('is-copied'), 1500));
  }
}

function openLightbox(index) {
  const a = state.view[index];
  if (!a) return;
  state.lightboxIndex = index;

  els.lbImg.decoding = 'async';
  els.lbImg.src = a.file;
  els.lbImg.alt = a.name;
  els.lbName.textContent = a.name;
  els.lbCat.textContent = a.categoryName;
  els.lbOpen.href = rawUrl(a);
  els.lbCopy.classList.remove('is-copied');
  els.lbCopyLabel.textContent = 'Copy image link';

  els.lightbox.hidden = false;
  document.body.classList.add('no-scroll');
  els.lbCopy.focus({ preventScroll: true });
}

let lastFocus = null;

function openLightboxWithFocus(index) {
  lastFocus = document.activeElement;
  openLightbox(index);
}

function closeLightbox() {
  if (els.lightbox.hidden) return;
  els.lightbox.hidden = true;
  state.lightboxIndex = -1;
  document.body.classList.remove('no-scroll');
  if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
}

function openSheet() {
  els.sheetWrap.hidden = false;
  document.body.classList.add('no-scroll');
  els.sheetSearch.value = '';
  filterSheet('');
  requestAnimationFrame(() => els.sheetSearch.focus({ preventScroll: true }));
}

function closeSheet() {
  if (els.sheetWrap.hidden) return;
  els.sheetWrap.hidden = true;
  if (els.lightbox.hidden) document.body.classList.remove('no-scroll');
}

function filterSheet(q) {
  q = q.trim().toLowerCase();
  for (const btn of els.sheetCats.querySelectorAll('.cat-item')) {
    const name = btn.dataset.name;
    const show = !q || !name || name.includes(q);
    btn.hidden = !show;
  }
  for (const sep of els.sheetCats.querySelectorAll('.cat-sep')) {
    sep.hidden = !!q;
  }
}

function onGridClick(e) {
  const copyBtn = e.target.closest('[data-copy]');
  if (copyBtn) {
    const a = state.view[Number(copyBtn.dataset.copy)];
    if (a) copyAvatar(a, copyBtn);
    return;
  }
  const openBtn = e.target.closest('[data-open]');
  if (openBtn) {
    openLightboxWithFocus(Number(openBtn.dataset.open));
  }
}

function trapFocus(e, container) {
  if (e.key !== 'Tab') return;
  const focusable = [...container.querySelectorAll('button, a[href], input, [tabindex]:not([tabindex="-1"])')]
    .filter((el) => !el.disabled && el.offsetParent !== null);
  if (!focusable.length) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
}

function init() {
  load().catch((err) => {
    console.error(err);
    els.grid.innerHTML = '<p class="loading">Couldn’t load data.json. If you opened this straight from disk, run a tiny local server instead.</p>';
    els.subtitle.textContent = 'Something went wrong';
  });

  els.grid.addEventListener('click', onGridClick);

  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) renderMore();
    }, { rootMargin: '800px 0px' });
    io.observe(els.sentinel);
  } else {
    io = { observe() {}, unobserve() {} };
    els.sentinel.hidden = true;
  }

  let searchTimer;
  els.search.addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      state.query = els.search.value;
      render();
    }, 90);
  });

  els.categoryList.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-cat]');
    if (btn) setCategory(btn.dataset.cat);
  });

  els.sheetCats.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-cat]');
    if (btn) setCategory(btn.dataset.cat);
  });

  els.catBtn.addEventListener('click', openSheet);
  els.sheetClose.addEventListener('click', closeSheet);
  els.sheetWrap.addEventListener('click', (e) => {
    if (e.target.matches('[data-sheet-close]')) closeSheet();
  });
  els.sheetSearch.addEventListener('input', () => filterSheet(els.sheetSearch.value));

  els.lightbox.addEventListener('click', (e) => {
    if (e.target.closest('[data-close]')) closeLightbox();
  });

  els.lbCopy.addEventListener('click', async () => {
    const a = state.view[state.lightboxIndex];
    if (!a) return;
    const ok = await copyText(rawUrl(a));
    showToast(ok ? 'Link copied' : 'Couldn’t copy the link');
    if (ok) {
      els.lbCopy.classList.add('is-copied');
      els.lbCopyLabel.textContent = 'Copied!';
      clearTimeout(copyTimers.get(els.lbCopy));
      copyTimers.set(els.lbCopy, setTimeout(() => {
        els.lbCopy.classList.remove('is-copied');
        els.lbCopyLabel.textContent = 'Copy image link';
      }, 1600));
    }
  });

  els.themeToggle.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('pp-theme', next); } catch (e) { /* private mode, whatever */ }
  });

  window.addEventListener('hashchange', () => {
    if (!els.sheetWrap.hidden) closeSheet();
    if (!els.lightbox.hidden) closeLightbox();
    syncFromHash();
  });

  document.addEventListener('keydown', (e) => {
    if (!els.lightbox.hidden) {
      if (e.key === 'Escape') { e.preventDefault(); closeLightbox(); }
      else trapFocus(e, els.lightbox);
      return;
    }
    if (!els.sheetWrap.hidden) {
      if (e.key === 'Escape') { e.preventDefault(); closeSheet(); }
      else trapFocus(e, els.sheetWrap);
      return;
    }
    if (e.key === '/' && document.activeElement !== els.search) {
      e.preventDefault();
      els.search.focus();
      els.search.select();
    }
    if (e.key === 'Escape' && document.activeElement === els.search && els.search.value) {
      els.search.value = '';
      state.query = '';
      render();
      els.search.blur();
    }
  });
}

init();
