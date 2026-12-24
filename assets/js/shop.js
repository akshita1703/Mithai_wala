/* Shop archive: category, price, flag and search filters + sorting. */
document.addEventListener('mw:ready', () => {
  const { DATA, productCard, fromPrice, catOf, inr, esc, openPanel } = window.MW;
  const params = new URLSearchParams(location.search);
  const state = {
    cat: params.get('cat') || 'all',
    q: (params.get('q') || '').trim().toLowerCase(),
    max: 50,
    flags: new Set(),
    order: 'menu_order',
  };
  const $ = s => document.querySelector(s);
  const grid = $('[data-shop-grid]');

  function renderCats() {
    const all = `<li><a href="shop.html" data-cat="all" class="${state.cat === 'all' ? 'is-active' : ''}"><span>All products</span><span class="count">${DATA.products.length}</span></a></li>`;
    $('[data-cat-list]').innerHTML = all + DATA.categories.map(c => {
      const n = DATA.products.filter(p => p.category === c.slug).length;
      return `<li class="cat-item"><a href="shop.html?cat=${c.slug}" data-cat="${c.slug}" class="${state.cat === c.slug ? 'is-active' : ''}"><span>${esc(c.name)}</span><span class="count">${n}</span></a></li>`;
    }).join('');
  }

  const NOTES = {
    'gift-boxes': '<strong>More gift options and boxes are available in store.</strong> Contact us for more options, or for bulk and corporate gifting.<br><a class="btn btn--ghost" href="about.html#contact">Contact us</a>',
    'namkeen': '<strong>Made fresh in New Zealand, using ingredients bought in New Zealand.</strong> Packed fresh so it travels well to any town in the country.',
    'kulfi': '<strong>Available in store only. Kulfi cannot be delivered.</strong> Every kulfi comes on a stick, made with NZ milk. Pick some up at any of our 10 restaurants.<br><a class="btn btn--ghost" href="restaurants.html">Find a restaurant</a>',
    'all': '<strong>We have 100+ varieties of sweets in store.</strong> Our range changes and grows with every festive season. If you want something you can’t see here, contact us and we will make it for you.<br><a class="btn btn--ghost" href="about.html#contact">Contact us</a>',
    'ladoo': '<strong>We have 100+ varieties of sweets in store.</strong> Our range changes and grows with every festive season. If you want something you can’t see here, contact us and we will make it for you.<br><a class="btn btn--ghost" href="about.html#contact">Contact us</a>',
    'barfi': '<strong>We have 100+ varieties of sweets in store.</strong> Our range changes and grows with every festive season. If you want something you can’t see here, contact us and we will make it for you.<br><a class="btn btn--ghost" href="about.html#contact">Contact us</a>',
    'bengali': '<strong>We have 100+ varieties of sweets in store.</strong> Our range changes and grows with every festive season. If you want something you can’t see here, contact us and we will make it for you.<br><a class="btn btn--ghost" href="about.html#contact">Contact us</a>',
    'dry-fruit': '<strong>We have 100+ varieties of sweets in store.</strong> Our range changes and grows with every festive season. If you want something you can’t see here, contact us and we will make it for you.<br><a class="btn btn--ghost" href="about.html#contact">Contact us</a>',
    'peda-halwa': '<strong>We have 100+ varieties of sweets in store.</strong> Our range changes and grows with every festive season. If you want something you can’t see here, contact us and we will make it for you.<br><a class="btn btn--ghost" href="about.html#contact">Contact us</a>',
  };
  function catNote() {
    const el = $('[data-cat-note]'); if (!el) return;
    const n = !state.q && NOTES[state.cat];
    el.hidden = !n; el.innerHTML = n ? '<span class="cat-note__mark" aria-hidden="true">✦</span><p>' + n + '</p>' : '';
  }
  function heading() {
    const c = state.cat !== 'all' ? catOf(state.cat) : null;
    $('[data-shop-title]').textContent = state.q ? `Results for “${state.q}”` : c ? c.name : 'The Mithai Counter';
    $('[data-shop-desc]').textContent = c ? c.blurb : 'Sweets and namkeen made fresh in New Zealand, delivered anywhere in NZ.';
    $('[data-crumb]').innerHTML = c ? `<a href="shop.html">Shop</a><span class="sep">✦</span>${esc(c.name)}` : 'Shop';
    document.title = `${c ? c.name : 'Shop Mithai Online'} — Mithaiwala`;
  }

  function filtered() {
    let list = DATA.products.filter(p =>
      (state.cat === 'all' || p.category === state.cat) &&
      fromPrice(p) <= state.max &&
      (!state.q || (p.name + ' ' + p.short + ' ' + catOf(p.category).name).toLowerCase().includes(state.q)) &&
      (!state.flags.has('bestseller') || p.featured) &&
      (!state.flags.has('sweets') || !['namkeen', 'kulfi'].includes(p.category)) &&
      (!state.flags.has('gift') || p.category === 'gift-boxes'));
    const sorters = {
      popularity: (a, b) => b.featured - a.featured,
      price: (a, b) => fromPrice(a) - fromPrice(b),
      'price-desc': (a, b) => fromPrice(b) - fromPrice(a),
    };
    if (sorters[state.order]) list = [...list].sort(sorters[state.order]);
    return list;
  }

  function chips() {
    const out = [];
    if (state.cat !== 'all') out.push(['cat', catOf(state.cat).name]);
    if (state.q) out.push(['q', `“${state.q}”`]);
    if (state.max < 50) out.push(['max', `Under ${inr(state.max)}`]);
    state.flags.forEach(f => out.push(['flag:' + f, { bestseller: 'Our favourites', sweets: 'Sweets only', gift: 'Ready to gift' }[f]]));
    $('[data-active]').innerHTML = out.map(([k, l]) => `<button data-clear="${k}">${esc(l)} ✕</button>`).join('');
  }

  function render() {
    const list = filtered();
    grid.innerHTML = list.map(productCard).join('');
    $('[data-empty]').hidden = list.length > 0;
    $('[data-count]').textContent = list.length ? `Showing ${list.length === 1 ? 'the single result' : `all ${list.length} results`}` : 'No results';
    chips(); heading(); renderCats(); catNote();
  }

  function pushUrl() {
    const p = new URLSearchParams();
    if (state.cat !== 'all') p.set('cat', state.cat);
    if (state.q) p.set('q', state.q);
    history.replaceState(null, '', 'shop.html' + (p.toString() ? '?' + p : ''));
  }

  document.addEventListener('click', e => {
    const a = e.target.closest('[data-cat]');
    if (a) { e.preventDefault(); state.cat = a.dataset.cat; state.q = ''; pushUrl(); render(); window.MW.closePanels(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
    const c = e.target.closest('[data-clear]');
    if (c) {
      const k = c.dataset.clear;
      if (k === 'cat') state.cat = 'all';
      else if (k === 'q') state.q = '';
      else if (k === 'max') { state.max = 50; $('[data-price-range]').value = 50; $('[data-price-out]').textContent = 'Up to $50'; }
      else if (k.startsWith('flag:')) { const f = k.slice(5); state.flags.delete(f); $(`[data-flag="${f}"]`).checked = false; }
      pushUrl(); render();
    }
    if (e.target.closest('[data-open-filters]')) {
      openPanel('.shop-sidebar'); $('[data-sidebar-head]').hidden = false;
      document.querySelector('[data-overlay]').classList.add('is-open');
    }
  });
  const range = $('[data-price-range]');
  range.addEventListener('input', () => { state.max = +range.value; $('[data-price-out]').textContent = `Up to ${inr(state.max)}`; render(); });
  document.querySelectorAll('[data-flag]').forEach(cb => cb.addEventListener('change', () => { cb.checked ? state.flags.add(cb.dataset.flag) : state.flags.delete(cb.dataset.flag); render(); }));
  $('[data-orderby]').addEventListener('change', e => { state.order = e.target.value; render(); });
  const searchInput = document.querySelector('.search-panel input');
  if (searchInput && state.q) searchInput.value = state.q;

  render();
});
