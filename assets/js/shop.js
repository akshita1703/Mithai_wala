/* Shop archive: category, price, flag and search filters + sorting. */
document.addEventListener('mw:ready', () => {
  const { DATA, productCard, fromPrice, catOf, inr, esc, openPanel } = window.MW;
  const params = new URLSearchParams(location.search);
  const state = {
    cat: params.get('cat') || 'all',
    q: (params.get('q') || '').trim().toLowerCase(),
    max: 3000,
    flags: new Set(),
    order: 'menu_order',
  };
  const $ = s => document.querySelector(s);
  const grid = $('[data-shop-grid]');

  function renderCats() {
    const all = `<li><a href="shop.html" data-cat="all" class="${state.cat === 'all' ? 'is-active' : ''}"><span>All mithai</span><span class="count">${DATA.products.length}</span></a></li>`;
    $('[data-cat-list]').innerHTML = all + DATA.categories.map(c => {
      const n = DATA.products.filter(p => p.category === c.slug).length;
      return `<li class="cat-item"><a href="shop.html?cat=${c.slug}" data-cat="${c.slug}" class="${state.cat === c.slug ? 'is-active' : ''}"><span>${esc(c.name)}</span><span class="count">${n}</span></a></li>`;
    }).join('');
  }

  function heading() {
    const c = state.cat !== 'all' ? catOf(state.cat) : null;
    $('[data-shop-title]').textContent = state.q ? `Results for “${state.q}”` : c ? c.name : 'The Mithai Counter';
    $('[data-shop-desc]').textContent = c ? c.blurb : 'Everything we make, fresh from this morning’s batch.';
    $('[data-crumb]').innerHTML = c ? `<a href="shop.html">Shop</a><span class="sep">✦</span>${esc(c.name)}` : 'Shop';
    document.title = `${c ? c.name : 'Shop Mithai Online'} — Mithaiwala`;
  }

  function filtered() {
    let list = DATA.products.filter(p =>
      (state.cat === 'all' || p.category === state.cat) &&
      fromPrice(p) <= state.max &&
      (!state.q || (p.name + ' ' + p.short + ' ' + catOf(p.category).name).toLowerCase().includes(state.q)) &&
      (!state.flags.has('bestseller') || p.badge === 'Bestseller' || p.featured) &&
      (!state.flags.has('sugarfree') || p.category === 'sugar-free') &&
      (!state.flags.has('gift') || p.category === 'gift-hampers'));
    const sorters = {
      popularity: (a, b) => b.reviews - a.reviews,
      rating: (a, b) => b.rating - a.rating,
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
    if (state.max < 3000) out.push(['max', `Under ${inr(state.max)}`]);
    state.flags.forEach(f => out.push(['flag:' + f, { bestseller: 'Bestsellers', sugarfree: 'No added sugar', gift: 'Ready to gift' }[f]]));
    $('[data-active]').innerHTML = out.map(([k, l]) => `<button data-clear="${k}">${esc(l)} ✕</button>`).join('');
  }

  function render() {
    const list = filtered();
    grid.innerHTML = list.map(productCard).join('');
    $('[data-empty]').hidden = list.length > 0;
    $('[data-count]').textContent = list.length ? `Showing ${list.length === 1 ? 'the single result' : `all ${list.length} results`}` : 'No results';
    chips(); heading(); renderCats();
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
      else if (k === 'max') { state.max = 3000; $('[data-price-range]').value = 3000; $('[data-price-out]').textContent = 'Up to ₹3,000'; }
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
