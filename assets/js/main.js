/* ==========================================================================
   Mithaiwala — shared site script
   Layout (header/footer/drawer), cart store, product cards, UI helpers.
   Requires: assets/js/products.js (window.MW_DATA)
   ========================================================================== */
(function () {
  'use strict';

  const DATA = window.MW_DATA || { products: [], categories: [] };
  const SHOP = {
    name: 'Mithaiwala',
    // Main number shown in the footer: the Manurewa restaurant, first on the client's list. Email is still to be confirmed.
    phone: '021 110 2714', // client's call-us number (24 Dec 2026)
    whatsapp: '', // add the client's WhatsApp number (digits only, e.g. 6421...) to show the icon
    email: 'orders@mithaiwala.co.nz',
    facebook: 'https://www.facebook.com/mithainewzealand',
    facebookHamilton: 'https://www.facebook.com/Mithaiwalanz',
    instagram: 'https://www.instagram.com/mithaiwalanz/',
    priceRange: '$$',
    address: '10 restaurants · Auckland, Hamilton & Tauranga, New Zealand',
    country: 'New Zealand',
    hours: 'Open daily · 9:00 AM – 9:00 PM',
    restaurants: [{ city: 'Auckland', count: 7 }, { city: 'Hamilton', count: 2 }, { city: 'Tauranga', count: 1 }],
    // All 10 restaurants, as sent by the client on 19 Dec 2026.
    stores: [
      { id: 'k-road', city: 'Auckland', name: 'K Road', address: '256 Karangahape Road, Auckland CBD, Auckland 1010', phone: '+64 9 379 7722' },
      { id: 'sandringham', city: 'Auckland', name: 'Sandringham', address: '685 Sandringham Road, Sandringham, Auckland 1041', phone: '+64 9 620 0117' },
      { id: 'north-shore', city: 'Auckland', name: 'North Shore', address: '75 Porana Road, Glenfield, Auckland 0627', phone: '+64 9 443 8288' },
      { id: 'henderson', city: 'Auckland', name: 'Henderson', address: '7/254 Lincoln Road, Henderson, Auckland 0610', phone: '+64 9 948 0670' },
      { id: 'flat-bush', city: 'Auckland', name: 'Flat Bush', address: '136 Chapel Road, Flat Bush, Auckland 2016', phone: '+64 9 271 0190' },
      { id: 'manurewa', city: 'Auckland', name: 'Manurewa', address: '159 Great South Road, Manurewa, Auckland 2102', phone: '+64 9 267 5202' },
      { id: 'papakura', city: 'Auckland', name: 'Papakura', address: '223 Great South Road, Papakura, Auckland 2110', phone: '+64 9 558 5493' },
      { id: 'frankton', city: 'Hamilton', name: 'Frankton', address: '85C Greenwood Street, Frankton, Hamilton 3204', phone: '+64 7 847 5671' },
      { id: 'five-cross-roads', city: 'Hamilton', name: 'Five Cross Roads', address: '8/12 Fifth Avenue, Enderley, Hamilton 3214', phone: '+64 7 560 1188' },
      { id: 'tauranga', city: 'Tauranga', name: 'Tauranga', address: '198 Chadwick Road, Greerton, Tauranga 3112', phone: '+64 7 571 0196' },
    ],
    // Delivery minimums from the client (23 Dec 2026): sweets by weight, namkeen by packet.
    minSweetsKg: 2, minNamkeenPacks: 3,
    sweetCats: ['ladoo', 'barfi', 'bengali', 'dry-fruit', 'peda-halwa'],
    damageNote: 'Sweets can get damaged during delivery, and we are not responsible for any damage in transit.',
    freeShipAt: 80,
    shipFee: 10,
    coupons: { MITHAI10: { type: 'pct', value: 10, label: '10% off' }, FESTIVE20: { type: 'flat', value: 20, min: 150, label: '$20 off above $150' } },
  };

  /* ---------- Icons (inline sprite) ---------- */
  const ICONS = {
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
    bag: '<path d="M5 8h14l-1 13H6L5 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    menu: '<path d="M4 7h16M4 12h10M4 17h16"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    check: '<path d="m5 12 5 5 9-10"/>',
    ghee: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/><path d="M9 14a3 3 0 0 0 3 3"/>',
    hand: '<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11M11 10V4.5a1.5 1.5 0 0 1 3 0V11M14 10.5V6a1.5 1.5 0 0 1 3 0v8a7 7 0 0 1-7 7h-.5A6.5 6.5 0 0 1 4 16l-1-3.5a1.5 1.5 0 0 1 2.7-1.2L8 14"/>',
    leaf: '<path d="M5 19C5 10 11 5 20 4c-1 9-6 15-15 15z"/><path d="M5 19 13 11"/>',
    truck: '<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
    gift: '<path d="M4 10h16v10H4zM3 7h18v3H3zM12 7v13"/><path d="M12 7c-2-3-6-3-6-1s4 1 6 1c2 0 6 1 6-1s-4-2-6 1z"/>',
    phone: '<path d="M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    pin: '<path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    mail: '<path d="M3 6h18v12H3z"/><path d="m3 7 9 6 9-6"/>',
    shield: '<path d="M12 3 5 6v6c0 4.5 3 7.7 7 9 4-1.3 7-4.5 7-9V6l-7-3z"/><path d="m9 12 2 2 4-4"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3z"/>',
    filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6"/>',
    facebook: '<path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z"/>',
    whatsapp: '<path d="M4 20l1.3-4A8 8 0 1 1 8 18.8L4 20z"/><path d="M9 9c0 3 3 6 6 6l1-1.5-2-1-1 1c-1-.5-2-1.5-2.5-2.5l1-1-1-2L9 9z"/>',
    youtube: '<rect x="3" y="6" width="18" height="12" rx="4"/><path d="m10 9 5 3-5 3V9z"/>',
    flame: '<path d="M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-3.5 2-5 1 1 1.5 2 1.5 3C12 9 12 6 12 3z"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    box: '<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5v-9z"/><path d="m3 7.5 9 4.5 9-4.5M12 12v9"/>',
    logout: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    card: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/>',
    bolt: '<path d="M13 3 5 14h6l-1 7 8-11h-6l1-7z"/>',
  };
  const icon = (n, cls = '') => `<svg class="icon ${cls}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  function injectSprite() {
    const s = Object.entries(ICONS).map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24">${v}</symbol>`).join('');
    document.body.insertAdjacentHTML('afterbegin', `<svg class="svg-sprite" xmlns="http://www.w3.org/2000/svg">${s}</svg>`);
  }

  /* ---------- Formatting & lookups ---------- */
  // Prices are in New Zealand dollars (whole dollars show without cents).
  const telOf = n => { const d = n.replace(/[^\d+]/g, ''); return d.startsWith('0') ? '+64' + d.slice(1) : d; };
  const inr = n => '$' + (Number.isInteger(+n) ? (+n).toLocaleString('en-NZ') : (+n).toLocaleString('en-NZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
  const byId = id => DATA.products.find(p => p.id === id);
  const catOf = slug => DATA.categories.find(c => c.slug === slug) || { name: '', slug };
  const fromPrice = p => p.options ? Math.min(...p.options.values.map(v => v.price)) : p.price;
  const defaultOpt = p => p.options ? (p.options.values[1] || p.options.values[0]) : null;
  const priceFor = (p, label) => {
    if (!p.options) return p.price;
    const o = p.options.values.find(v => v.label === label);
    return o ? o.price : fromPrice(p);
  };
  const stars = r => '★★★★★'.slice(0, Math.round(r)) + '☆☆☆☆☆'.slice(0, 5 - Math.round(r));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- Cart store (localStorage) ---------- */
  const KEY = 'mw_cart_v1';
  const Cart = {
    // Drops saved lines whose product or size no longer exists (e.g. after the catalogue changes).
    items() {
      try {
        return (JSON.parse(localStorage.getItem(KEY)) || []).filter(i => {
          const p = byId(i.id);
          return p && (!i.option || (p.options && p.options.values.some(v => v.label === i.option)));
        });
      } catch (e) { return []; }
    },
    save(items) { localStorage.setItem(KEY, JSON.stringify(items)); document.dispatchEvent(new CustomEvent('cart:change')); },
    add(id, option, qty = 1) {
      const p = byId(id); if (!p || p.storeOnly) return;
      const opt = option || (defaultOpt(p) && defaultOpt(p).label) || null;
      const items = this.items();
      const k = id + '|' + (opt || '');
      const hit = items.find(i => i.key === k);
      if (hit) hit.qty += qty; else items.push({ key: k, id, option: opt, qty });
      this.save(items);
    },
    setQty(k, qty) { const items = this.items(); const it = items.find(i => i.key === k); if (!it) return; it.qty = Math.max(1, Math.min(99, qty)); this.save(items); },
    remove(k) { this.save(this.items().filter(i => i.key !== k)); },
    clear() { this.save([]); localStorage.removeItem('mw_coupon'); },
    lines() {
      return this.items().map(i => { const p = byId(i.id); return p && !p.storeOnly ? { ...i, product: p, price: priceFor(p, i.option), total: priceFor(p, i.option) * i.qty } : null; }).filter(Boolean);
    },
    count() { return this.items().reduce((s, i) => s + i.qty, 0); },
    subtotal() { return this.lines().reduce((s, l) => s + l.total, 0); },
    coupon() { const c = localStorage.getItem('mw_coupon'); return c && SHOP.coupons[c] ? c : null; },
    setCoupon(code) {
      code = (code || '').trim().toUpperCase();
      const c = SHOP.coupons[code];
      if (!c) return { ok: false, msg: 'That coupon code isn’t valid.' };
      if (c.min && this.subtotal() < c.min) return { ok: false, msg: `Add ${inr(c.min - this.subtotal())} more to use ${code}.` };
      localStorage.setItem('mw_coupon', code); document.dispatchEvent(new CustomEvent('cart:change'));
      return { ok: true, msg: `Coupon ${code} applied — ${c.label}.` };
    },
    removeCoupon() { localStorage.removeItem('mw_coupon'); document.dispatchEvent(new CustomEvent('cart:change')); },
    // Returns what is still needed for delivery, e.g. ['Add 0.5 kg more sweets ...'], or [] when the order can go.
    minimums() {
      let kg = 0, packs = 0, hasSweets = false, hasNamkeen = false;
      this.lines().forEach(l => {
        if (SHOP.sweetCats.includes(l.product.category)) {
          hasSweets = true;
          const m = /([\d.]+)\s*(kg|g)/i.exec(l.option || '');
          if (m) kg += (m[2].toLowerCase() === 'kg' ? +m[1] : +m[1] / 1000) * l.qty;
        } else if (l.product.category === 'namkeen') {
          hasNamkeen = true;
          const m = /^(\d+)\s*packs?/i.exec(l.option || '');
          packs += (m ? +m[1] : 1) * l.qty;
        }
      });
      const kgFmt = n => (Math.round(n * 100) / 100) + ' kg';
      const out = [];
      if (hasSweets && kg < SHOP.minSweetsKg - 1e-9) out.push(`Sweets: minimum ${SHOP.minSweetsKg} kg for delivery. You have ${kgFmt(kg)}, so add ${kgFmt(SHOP.minSweetsKg - kg)} more.`);
      if (hasNamkeen && packs < SHOP.minNamkeenPacks) out.push(`Namkeen: minimum ${SHOP.minNamkeenPacks} packets for delivery. You have ${packs}, so add ${SHOP.minNamkeenPacks - packs} more.`);
      return out;
    },
    totals() {
      const sub = this.subtotal();
      let discount = 0; const code = this.coupon();
      if (code) {
        const c = SHOP.coupons[code];
        if (c.min && sub < c.min) discount = 0;
        else discount = c.type === 'pct' ? Math.round(sub * c.value / 100) : c.value;
      }
      const shipping = sub === 0 || sub >= SHOP.freeShipAt ? 0 : SHOP.shipFee;
      return { sub, discount, shipping, total: Math.max(0, sub - discount + shipping), code };
    },
  };

  /* ---------- Wishlist store (localStorage) ---------- */
  const WKEY = 'mw_wishlist_v1';
  const Wish = {
    ids() { try { return (JSON.parse(localStorage.getItem(WKEY)) || []).filter(byId); } catch (e) { return []; } },
    has(id) { return this.ids().includes(id); },
    save(ids) { localStorage.setItem(WKEY, JSON.stringify(ids)); document.dispatchEvent(new CustomEvent('wish:change')); },
    toggle(id) { const ids = this.ids(); const on = !ids.includes(id); this.save(on ? [...ids, id] : ids.filter(x => x !== id)); return on; },
    remove(id) { this.save(this.ids().filter(x => x !== id)); },
    clear() { this.save([]); },
  };

  /* ---------- Account + order history (this device only) ----------
     On WooCommerce these come from My Account and the orders table. */
  const Account = {
    read(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } },
    user() { return this.read('mw_user', null); },
    users() { return this.read('mw_users', {}); },
    register(name, email) {
      email = email.trim().toLowerCase();
      const users = this.users();
      if (users[email]) return { ok: false, msg: 'An account with this email already exists. Please sign in.' };
      users[email] = { name: name.trim(), email, since: Date.now() };
      localStorage.setItem('mw_users', JSON.stringify(users));
      localStorage.setItem('mw_user', JSON.stringify(users[email]));
      document.dispatchEvent(new CustomEvent('account:change'));
      return { ok: true };
    },
    signIn(email) {
      const u = this.users()[email.trim().toLowerCase()];
      if (!u) return { ok: false, msg: 'We couldn’t find an account with that email. Create one below.' };
      localStorage.setItem('mw_user', JSON.stringify(u)); document.dispatchEvent(new CustomEvent('account:change'));
      return { ok: true };
    },
    update(fields) {
      const u = this.user(); if (!u) return;
      const users = this.users(); Object.assign(u, fields); users[u.email] = u;
      localStorage.setItem('mw_users', JSON.stringify(users)); localStorage.setItem('mw_user', JSON.stringify(u));
      document.dispatchEvent(new CustomEvent('account:change'));
    },
    signOut() { localStorage.removeItem('mw_user'); document.dispatchEvent(new CustomEvent('account:change')); },
    orders() { return this.read('mw_orders', []); },
    addOrder(o) { const list = this.orders(); list.unshift(o); localStorage.setItem('mw_orders', JSON.stringify(list.slice(0, 50))); },
    // Status is estimated from the order time, standing in for live updates from the store.
    status(o) {
      if (o.cancelled) return { step: -1, label: 'Cancelled' };
      const h = (Date.now() - o.placed) / 36e5;
      const steps = ['Order confirmed', 'Being prepared', 'Out for delivery', 'Delivered'];
      const step = h < 1 ? 0 : h < 6 ? 1 : h < 30 ? 2 : 3;
      return { step, label: steps[step], steps };
    },
  };

  /* ---------- Layout ---------- */
  const NAV = [
    ['index.html', 'Home'], ['shop.html', 'Shop Sweets'], ['shop.html?cat=namkeen', 'Namkeen'],
    ['catering.html', 'Catering'], ['restaurants.html', 'Restaurants'], ['restaurant-menu.html', 'Our Menu'], ['about.html', 'Our Story'],
  ];
  function header() {
    const here = location.pathname.split('/').pop() || 'index.html';
    const navHtml = NAV.map(([href, label]) => {
      const active = href === here || (href === 'shop.html' && here === 'shop.html' && !location.search.includes('namkeen')) || (href.includes('namkeen') && location.search.includes('namkeen'));
      return `<li><a href="${href}" class="${active ? 'is-active' : ''}">${label}</a></li>`;
    });
    const left = navHtml.slice(0, 4).join('');
    // Right side: Restaurants and Our Menu share one dropdown, so both sides of the logo carry the same weight.
    const inRestaurants = ['restaurants.html', 'restaurant-menu.html'].includes(here);
    const right = `<li class="has-sub"><a href="restaurants.html" class="${inRestaurants ? 'is-active' : ''}" aria-haspopup="true">Restaurants<svg class="sub-caret" viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.4"/></svg></a>
      <ul class="sub-menu"><li><a href="restaurants.html">Our restaurants</a></li><li><a href="restaurant-menu.html">Our menu</a></li></ul></li>` + navHtml[6];
    return `
    <div class="announce" role="region" aria-label="Announcements"><div class="announce__track">
      <span>No Mithaiwala near you? We deliver sweets &amp; namkeen across New Zealand</span>
      <span>Free delivery on orders above ${inr(SHOP.freeShipAt)}</span>
      <span>Made fresh in New Zealand with NZ milk &amp; ghee</span>
      <span>Catering for weddings &amp; parties · bulk gift orders</span>
    </div></div>
    <header class="site-header" id="top">
      <div class="wrap site-header__inner">
        <div style="display:flex;align-items:center;gap:10px">
          <button class="icon-btn menu-toggle" aria-label="Open menu" data-open-nav>${icon('menu')}</button>
          <nav class="main-nav" aria-label="Main">
            <div class="main-nav__head"><img src="assets/images/brand/mithaiwala-logo.svg" alt="" width="112" height="48"><button class="icon-btn" aria-label="Close menu" data-close-panel>${icon('close')}</button></div>
            <ul>${left}</ul>
            <div class="main-nav__foot">
              <p class="main-nav__kicker">Visit us</p>
              <p>10 restaurants across Auckland, Hamilton &amp; Tauranga</p>
              <a class="btn btn--block" href="restaurants.html">Find a restaurant</a>
              <div class="main-nav__social"><a href="${SHOP.facebook}" target="_blank" rel="noopener">Facebook</a><a href="${SHOP.instagram}" target="_blank" rel="noopener">Instagram</a></div>
            </div>
          </nav>
        </div>
        <a href="index.html" class="brand" aria-label="${SHOP.name} home">
          <img class="brand__logo" src="assets/images/brand/mithaiwala-logo.svg" alt="${SHOP.name}, fine art confectionery" width="144" height="62">
          <span class="brand__tag">MADE IN NEW ZEALAND</span>
        </a>
        <div class="header-actions">
          <nav class="main-nav main-nav--right" aria-label="Secondary" style="margin-right:8px"><ul>${right}</ul></nav>
          <button class="icon-btn" aria-label="Search" data-open-search>${icon('search')}</button>
          <a class="icon-btn hide-sm" aria-label="My account" href="account.html" data-account-link>${icon('user')}</a>
          <a class="icon-btn" aria-label="Wishlist" href="wishlist.html">${icon('heart')}<span class="cart-count wish-count">0</span></a>
          <button class="icon-btn" aria-label="Cart" data-open-cart>${icon('bag')}<span class="cart-count" data-cart-count>0</span></button>
        </div>
      </div>
    </header>
    <div class="search-panel" aria-hidden="true">
      <div class="wrap">
        <form action="shop.html" role="search">
          ${icon('search')}
          <input type="search" name="q" placeholder="Search kaju barfi, ladoo, mathri…" aria-label="Search products" autocomplete="off">
          <button type="button" class="icon-btn" aria-label="Close search" data-close-search>${icon('close')}</button>
        </form>
        <div class="search-results" data-search-results></div>
        <p class="hint">Popular: <a href="shop.html?cat=ladoo">Ladoos</a><a href="shop.html?q=kaju">Kaju</a><a href="shop.html?cat=namkeen">Namkeen</a><a href="shop.html?q=mathri">Mathri</a><a href="shop.html?cat=gift-boxes">Gift boxes</a></p>
      </div>
    </div>`;
  }
  function footer() {
    const cats = DATA.categories.map(c => `<li><a href="shop.html?cat=${c.slug}">${c.name}</a></li>`).join('');
    return `
    <footer class="site-footer">
      <div class="wrap footer-grid">
        <div class="footer-brand">
          <a href="index.html" class="brand"><img class="brand__logo" src="assets/images/brand/mithaiwala-logo.svg" alt="${SHOP.name}, fine art confectionery" width="186" height="80"></a>
          <p>Three generations of halwais and the flavours of royal Rajasthan, made fresh in New Zealand for 25 years.</p>
          <div class="socials">
            <a href="${SHOP.instagram}" target="_blank" rel="noopener" aria-label="Instagram">${icon('instagram')}</a><a href="${SHOP.facebook}" target="_blank" rel="noopener" aria-label="Facebook">${icon('facebook')}</a>
            ${SHOP.whatsapp ? `<a href="https://wa.me/${SHOP.whatsapp}" aria-label="WhatsApp">${icon('whatsapp')}</a>` : ''}<a href="#" aria-label="YouTube">${icon('youtube')}</a>
          </div>
        </div>
        <div><h4>Shop</h4><ul>${cats}<li><a href="shop.html">All products</a></li></ul></div>
        <div><h4>Help</h4><ul>
          <li><a href="account.html">My account</a></li><li><a href="account.html#track">Track your order</a></li><li><a href="wishlist.html">Wishlist</a></li>
          <li><a href="restaurants.html">Our restaurants</a></li><li><a href="restaurant-menu.html">Restaurant menu</a></li><li><a href="about.html#contact">Contact us</a></li><li><a href="catering.html">Catering &amp; private parties</a></li><li><a href="catering.html#enquire">Bulk &amp; gift orders</a></li>
          <li><a href="policies.html#shipping">Shipping &amp; delivery</a></li><li><a href="policies.html#refunds">Refunds &amp; returns</a></li><li><a href="policies.html#privacy">Privacy policy</a></li><li><a href="policies.html#terms">Terms of service</a></li></ul></div>
        <div><h4>Our restaurants</h4><ul>
          <li style="display:flex;gap:10px">${icon('pin')}<span>${SHOP.restaurants.map(r => `${r.city} (${r.count})`).join(' · ')}, New Zealand</span></li>
          <li style="display:flex;gap:10px">${icon('star')}<span>Price range <b>${SHOP.priceRange}</b></span></li>
          <li style="display:flex;gap:10px">${icon('clock')}<span>${SHOP.hours}</span></li>
          <li style="display:flex;gap:10px">${icon('phone')}<a href="tel:${telOf(SHOP.phone)}">${SHOP.phone}</a></li>
          <li style="display:flex;gap:10px">${icon('mail')}<a href="mailto:${SHOP.email}">${SHOP.email}</a></li></ul></div>
      </div>
      <div class="wrap footer-stores">
        <h4>Find us, city by city</h4>
        ${SHOP.restaurants.map(r => `<section class="footer-city"><h5>${r.city}</h5><ul>${SHOP.stores.filter(s => s.city === r.city).map(s => `<li><a href="restaurants.html#${s.id}"><b>${s.name}</b></a><span>${s.address}</span><a class="footer-tel" href="tel:${s.phone.replace(/\s/g, '')}">${s.phone.replace('+64 ', '0')}</a></li>`).join('')}</ul></section>`).join('')}
      </div>
      <div class="wrap footer-bottom">
        <span>© ${new Date().getFullYear()} ${SHOP.name}. Made with ghee &amp; love. <span class="footer-credit">Designed by <a href="https://creativebit.in/" target="_blank" rel="noopener">CreativeBit</a></span></span>
        <div class="pay-list"><span>VISA</span><span>MASTERCARD</span><span>AMEX</span><span>APPLE PAY</span><span>GOOGLE PAY</span></div>
      </div>
    </footer>
    <div class="overlay" data-overlay></div>
    <aside class="drawer" aria-label="Your cart" aria-hidden="true">
      <div class="drawer__head"><h3>Your Mithai Box</h3><button class="icon-btn" aria-label="Close cart" data-close-cart>${icon('close')}</button></div>
      <div class="drawer__body" data-mini-cart></div>
      <div class="drawer__foot" data-mini-foot></div>
    </aside>
    <div class="modal" role="dialog" aria-modal="true" aria-label="Quick view" aria-hidden="true" data-modal>
      <div class="modal__dialog"><button class="icon-btn modal__close" aria-label="Close" data-close-panel>${icon('close')}</button><div data-modal-body></div></div>
    </div>
    <div class="toast" role="status" aria-live="polite">${icon('check')}<span></span><a href="cart.html" class="toast__link" hidden>View cart</a></div>
    <button class="to-top" aria-label="Back to top">${icon('up')}</button>`;
  }
  function mountLayout() {
    const h = document.getElementById('site-header'), f = document.getElementById('site-footer');
    if (h) h.outerHTML = header();
    if (f) f.outerHTML = footer();
    // On small screens merge both nav halves into one drawer menu.
    const mainNav = document.querySelector('.main-nav ul');
    const right = document.querySelector('.main-nav--right');
    const mq = window.matchMedia('(max-width: 920px)');
    const sync = () => {
      if (!right) return;
      const rightItems = right.querySelector('ul');
      if (mq.matches) {
        if (!mainNav.querySelector('.is-clone')) {
          const extra = ['<a href="account.html">My account</a>', '<a href="wishlist.html">Wishlist</a>'].map(h => Object.assign(document.createElement('li'), { innerHTML: h }));
          [...[...rightItems.children].flatMap(li => li.classList.contains('has-sub') ? [...li.querySelectorAll('.sub-menu > li')] : [li]).map(li => li.cloneNode(true)), ...extra].forEach(li => { li.classList.add('is-clone'); mainNav.appendChild(li); });
        }
        right.style.display = 'none';
      } else { mainNav.querySelectorAll('.is-clone').forEach(li => li.remove()); right.style.display = ''; }
    };
    sync(); mq.addEventListener('change', sync);
  }

  /* ---------- Overlay controller ---------- */
  function openPanel(sel) {
    closePanels();
    const el = document.querySelector(sel); if (!el) return;
    el.classList.add('is-open'); el.setAttribute('aria-hidden', 'false');
    if (sel !== '.search-panel') document.querySelector('[data-overlay]').classList.add('is-open');
    document.body.style.overflow = 'hidden';
    if (sel === '.search-panel') setTimeout(() => el.querySelector('input').focus(), 200);
  }
  function closePanels() {
    document.querySelectorAll('.drawer, .search-panel, .main-nav, .shop-sidebar, .modal').forEach(el => { el.classList.remove('is-open'); el.setAttribute('aria-hidden', 'true'); });
    const o = document.querySelector('[data-overlay]'); if (o) o.classList.remove('is-open');
    document.body.style.overflow = '';
    const vEmbed = document.querySelector('[data-modal-body] .video-embed'); if (vEmbed) vEmbed.remove(); // stop video playback
  }

  /* ---------- Mini cart ---------- */
  function shipMeter(sub) {
    const left = SHOP.freeShipAt - sub;
    const pct = Math.min(100, (sub / SHOP.freeShipAt) * 100);
    return `<div class="ship-meter">${left > 0 ? `You’re <b>${inr(left)}</b> away from free delivery` : '🎉 You’ve unlocked <b>free delivery</b>'}
      <div class="ship-meter__bar"><span style="width:${pct}%"></span></div></div>`;
  }
  function renderMiniCart() {
    const body = document.querySelector('[data-mini-cart]'), foot = document.querySelector('[data-mini-foot]');
    const count = Cart.count();
    document.querySelectorAll('[data-cart-count]').forEach(el => { el.textContent = count; el.classList.toggle('has-items', count > 0); });
    if (!body) return;
    const lines = Cart.lines();
    if (!lines.length) {
      body.innerHTML = `<div class="empty-state">${icon('bag')}<p>Your box is empty — the laddoos are lonely.</p><a href="shop.html" class="btn btn--ghost">Browse mithai</a></div>`;
      foot.innerHTML = ''; foot.style.display = 'none'; return;
    }
    foot.style.display = '';
    body.innerHTML = lines.map(l => `
      <div class="mini-item">
        <a href="product.html?id=${l.id}"><img src="${l.product.image}" alt="${esc(l.product.name)}" width="72" height="72"></a>
        <div><h4><a href="product.html?id=${l.id}">${esc(l.product.name)}</a></h4>
          <small>${l.option ? esc(l.option) + ' · ' : ''}${inr(l.price)}</small><br>
          <div class="qty" data-key="${l.key}"><button data-step="-1" aria-label="Decrease">${icon('minus')}</button><input type="number" value="${l.qty}" min="1" max="99" aria-label="Quantity"><button data-step="1" aria-label="Increase">${icon('plus')}</button></div>
        </div>
        <button class="remove" data-remove="${l.key}" aria-label="Remove ${esc(l.product.name)}">${icon('trash')}</button>
      </div>`).join('');
    const t = Cart.totals();
    const need = Cart.minimums();
    foot.innerHTML = `${shipMeter(t.sub)}${minNotice(need)}
      <div class="row"><span>Subtotal</span><strong>${inr(t.sub)}</strong></div>
      ${need.length ? '' : `<a href="checkout.html" class="btn btn--block">Checkout ${icon('arrow')}</a>`}
      <a href="cart.html" class="btn btn--ghost btn--block">View cart</a>`;
  }

  function minNotice(need) {
    return need.length ? `<div class="min-notice" role="status"><b>Minimum order for delivery</b>${need.map(n => `<p>${esc(n)}</p>`).join('')}</div>` : '';
  }

  /* ---------- Toast ---------- */
  let toastTimer;
  function toast(msg, withCartLink) {
    const t = document.querySelector('.toast'); if (!t) return;
    t.querySelector('span').textContent = msg; t.classList.add('is-show');
    t.querySelector('.toast__link').hidden = !withCartLink;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('is-show'), withCartLink ? 3600 : 2600);
  }

  /* ---------- Product card (WooCommerce loop markup) ---------- */
  // Cards load a small photo first. The first cards on a page skip lazy loading.
  function productCard(p, i) {
    const eager = i < 4;
    const d = defaultOpt(p);
    const opts = p.options ? `<div class="product__opts" role="group" aria-label="${p.options.label}">${p.options.values.map(v => `<button type="button" class="chip ${d && v.label === d.label ? 'is-active' : ''}" data-opt="${esc(v.label)}" data-price="${v.price}">${esc(v.label)}</button>`).join('')}</div>` : '';
    const wished = Wish.has(p.id);
    return `
    <li class="product type-product product_cat-${p.category}" data-id="${p.id}">
      ${p.badge ? `<span class="badge">${esc(p.badge)}</span>` : ''}
      <button type="button" class="wish-btn ${wished ? 'is-on' : ''}" data-wish="${p.id}" aria-pressed="${wished}" aria-label="${wished ? 'Remove from' : 'Add to'} wishlist: ${esc(p.name)}">${icon('heart')}</button>
      <div class="product__media-wrap">
        <a href="product.html?id=${p.id}" class="product__media woocommerce-LoopProduct-link">
          <img src="${p.thumb || p.image}" alt="${esc(p.name)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" width="480" height="480">
        </a>
        <button type="button" class="quick-view" data-quick="${p.id}">${icon('eye')}Quick view</button>
      </div>
      <div class="product__body">
        <span class="product__cat">${esc(catOf(p.category).name)}</span>
        <h2 class="woocommerce-loop-product__title"><a href="product.html?id=${p.id}">${esc(p.name)}</a></h2>
        ${p.rating ? `<span class="star-rating" aria-label="Rated ${p.rating} out of 5"><span class="stars">${stars(p.rating)}</span>${p.rating} (${p.reviews})</span>` : ''}
        ${opts}
        <div class="product__foot">
          <span class="price" data-price-el>${inr(d ? d.price : p.price)}${d ? `<small>/ ${esc(d.label)}</small>` : ''}</span>
          ${p.storeOnly ? `<a class="store-only-tag" href="restaurants.html">In store only</a>` : `<button type="button" class="button add_to_cart_button ajax_add_to_cart" data-add="${p.id}" data-option="${d ? esc(d.label) : ''}" aria-label="Add ${esc(p.name)} to cart">${ADD_LABEL}</button>`}
        </div>
      </div>
    </li>`;
  }
  const ADD_LABEL = `${icon('bag')}<span>Add</span>`;
  const ADDED_LABEL = `${icon('check')}<span>Added</span>`;

  /* ---------- Wishlist buttons ---------- */
  function syncWish() {
    const ids = Wish.ids();
    document.querySelectorAll('.wish-count').forEach(el => { el.textContent = ids.length; el.classList.toggle('has-items', ids.length > 0); });
    document.querySelectorAll('[data-wish]').forEach(b => {
      const on = ids.includes(b.dataset.wish);
      b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on);
      const lbl = b.querySelector('[data-wish-label]'); if (lbl) lbl.textContent = on ? 'Saved to wishlist' : 'Add to wishlist';
    });
    renderWishlistPage();
  }
  function renderWishlistPage() {
    const root = document.querySelector('[data-wishlist-page]'); if (!root) return;
    const list = Wish.ids().map(byId);
    if (!list.length) {
      root.innerHTML = `<div class="empty-state">${icon('heart')}<h2>Your wishlist is empty</h2><p>Tap the heart on any sweet to save it for later.</p><a href="shop.html" class="btn">Browse mithai</a></div>`;
      return;
    }
    root.innerHTML = `
      <div class="shop-toolbar"><p class="woocommerce-result-count">${list.length} saved ${list.length === 1 ? 'item' : 'items'}</p>
        <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn--ghost" data-wish-clear>Clear list</button><button class="btn" data-wish-all>${icon('bag')} Add all to cart</button></div></div>
      <ul class="products columns-4">${list.map(productCard).join('')}</ul>`;
  }

  /* ---------- Quick view ---------- */
  function openQuickView(id) {
    const p = byId(id); if (!p) return;
    const d = defaultOpt(p);
    const body = document.querySelector('[data-modal-body]');
    body.innerHTML = `
      <div class="qv" data-qv="${p.id}" data-option="${d ? esc(d.label) : ''}">
        <div class="qv__media"><img src="${p.image}" alt="${esc(p.name)}"></div>
        <div class="qv__info">
          <span class="product__cat">${esc(catOf(p.category).name)}</span>
          <h2>${esc(p.name)}</h2>
          ${p.rating ? `<span class="star-rating"><span class="stars">${stars(p.rating)}</span>${p.rating} · ${p.reviews} reviews</span>` : ''}
          <p class="price" data-qv-price>${inr(d ? d.price : p.price)}${d ? `<small> / ${esc(d.label)}</small>` : ''}</p>
          <p class="qv__short">${esc(p.short)}</p>
          ${p.options ? `<div class="variations"><label>${esc(p.options.label)}</label><div class="chips">${p.options.values.map(v => `<button type="button" class="chip ${d && v.label === d.label ? 'is-active' : ''}" data-qv-opt="${esc(v.label)}" data-price="${v.price}">${esc(v.label)}</button>`).join('')}</div></div>` : ''}
          ${p.storeOnly ? `<div class="store-only-box"><b>Available in store only</b><p>Kulfi cannot be delivered. Pick some up at any of our 10 restaurants.</p><a class="btn btn--block" href="restaurants.html">Find a restaurant</a></div>` : `<div class="cart-row">
            <div class="qty qty--lg"><button type="button" data-qv-step="-1" aria-label="Decrease quantity">${icon('minus')}</button><input type="number" value="1" min="1" max="99" aria-label="Quantity" data-qv-qty><button type="button" data-qv-step="1" aria-label="Increase quantity">${icon('plus')}</button></div>
            <button type="button" class="btn" data-qv-add>Add to cart ${icon('bag')}</button>
          </div>
          <div class="qv__row">
            <button type="button" class="btn btn--gold btn--block" data-qv-buy>${icon('bolt')} Buy it now</button>
            <button type="button" class="wish-btn wish-btn--inline ${Wish.has(p.id) ? 'is-on' : ''}" data-wish="${p.id}" aria-label="Toggle wishlist">${icon('heart')}</button>
          </div>`}
          <a class="link-arrow" href="product.html?id=${p.id}">View full details ${icon('arrow')}</a>
        </div>
      </div>`;
    openPanel('.modal');
    setTimeout(() => { const f = body.querySelector('[data-qv-add], .store-only-box a'); f && f.focus(); }, 50);
  }
  function qvState() {
    const qv = document.querySelector('[data-qv]');
    return { qv, id: qv.dataset.qv, option: qv.dataset.option || null, qty: Math.max(1, Math.min(99, +qv.querySelector('[data-qv-qty]').value || 1)) };
  }

  /* ---------- Live search ---------- */
  function liveSearch(q) {
    const out = document.querySelector('[data-search-results]'); if (!out) return;
    q = q.trim().toLowerCase();
    if (q.length < 2) { out.innerHTML = ''; return; }
    const hits = DATA.products.filter(p => (p.name + ' ' + p.short + ' ' + catOf(p.category).name).toLowerCase().includes(q)).slice(0, 6);
    out.innerHTML = hits.length
      ? `<ul>${hits.map(p => `<li><a href="product.html?id=${p.id}"><img src="${p.image}" alt="" width="56" height="56"><span><b>${esc(p.name)}</b><small>${esc(catOf(p.category).name)}</small></span><em>${p.options ? 'from ' : ''}${inr(fromPrice(p))}</em></a></li>`).join('')}</ul>
         <a class="link-arrow" href="shop.html?q=${encodeURIComponent(q)}">See all results ${icon('arrow')}</a>`
      : `<p class="hint">No sweets match “${esc(q)}”. Try “ladoo”, “barfi” or “mathri”.</p>`;
  }

  /* ---------- Global events ---------- */
  function bind() {
    document.addEventListener('click', e => {
      const t = e.target;
      if (t.closest('[data-open-cart]')) { e.preventDefault(); openPanel('.drawer'); }
      else if (t.closest('[data-open-search]')) openPanel('.search-panel');
      else if (t.closest('[data-open-nav]')) { openPanel('.main-nav'); document.querySelector('[data-overlay]').classList.add('is-open'); }
      else if (t.closest('[data-close-cart],[data-close-search],[data-overlay],[data-close-panel]')) closePanels();
      else if (t.closest('.to-top')) window.scrollTo({ top: 0, behavior: 'smooth' });

      const chip = t.closest('.product__opts .chip');
      if (chip) {
        const card = chip.closest('li.product');
        card.querySelectorAll('.chip').forEach(c => c.classList.toggle('is-active', c === chip));
        card.querySelector('[data-price-el]').innerHTML = `${inr(+chip.dataset.price)}<small>/ ${esc(chip.dataset.opt)}</small>`;
        card.querySelector('[data-add]').dataset.option = chip.dataset.opt;
      }
      const add = t.closest('[data-add]');
      if (add) {
        e.preventDefault();
        Cart.add(add.dataset.add, add.dataset.option || null, 1);
        const p = byId(add.dataset.add);
        add.classList.add('added'); add.innerHTML = ADDED_LABEL;
        setTimeout(() => { add.classList.remove('added'); add.innerHTML = ADD_LABEL; }, 1400);
        toast(`${p.name}${add.dataset.option ? ' (' + add.dataset.option + ')' : ''} added to your cart`, true);
        bumpCount();
      }

      const wish = t.closest('[data-wish]');
      if (wish) {
        e.preventDefault();
        const on = Wish.toggle(wish.dataset.wish);
        toast(on ? `Saved ${byId(wish.dataset.wish).name} to your wishlist` : 'Removed from your wishlist');
      }
      if (t.closest('[data-wish-clear]')) Wish.clear();
      if (t.closest('[data-wish-all]')) {
        const ids = Wish.ids(); ids.forEach(id => Cart.add(id, null, 1));
        toast(`${ids.length} ${ids.length === 1 ? 'item' : 'items'} added to your cart`, true); bumpCount();
      }

      const vid = t.closest('[data-fb-video]');
      if (vid && vid.dataset.fbVideo) {
        e.preventDefault();
        const src = `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(vid.dataset.fbVideo)}&show_text=false&autoplay=true`;
        openPanel('.modal'); // closes other panels first, so insert the video afterwards
        document.querySelector('[data-modal-body]').innerHTML = `<div class="video-embed"><iframe src="${src}" title="${esc(vid.querySelector('h3').textContent)}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>`;
      }

      const quick = t.closest('[data-quick]');
      if (quick) { e.preventDefault(); openQuickView(quick.dataset.quick); }
      if (t.matches('[data-modal]')) closePanels();
      const qvOpt = t.closest('[data-qv-opt]');
      if (qvOpt) {
        const { qv } = qvState();
        qv.dataset.option = qvOpt.dataset.qvOpt;
        qv.querySelectorAll('[data-qv-opt]').forEach(c => c.classList.toggle('is-active', c === qvOpt));
        qv.querySelector('[data-qv-price]').innerHTML = `${inr(+qvOpt.dataset.price)}<small> / ${esc(qvOpt.dataset.qvOpt)}</small>`;
      }
      const qvStep = t.closest('[data-qv-step]');
      if (qvStep) { const inp = document.querySelector('[data-qv-qty]'); inp.value = Math.max(1, Math.min(99, (+inp.value || 1) + (+qvStep.dataset.qvStep))); }
      if (t.closest('[data-qv-add]')) {
        const s = qvState(); Cart.add(s.id, s.option, s.qty); bumpCount();
        closePanels(); toast(`${s.qty} × ${byId(s.id).name}${s.option ? ' (' + s.option + ')' : ''} added to your cart`, true);
      }
      if (t.closest('[data-qv-buy]')) { const s = qvState(); Cart.add(s.id, s.option, s.qty); location.href = 'checkout.html'; }
      const step = t.closest('.qty [data-step]');
      if (step && step.closest('[data-key]')) {
        const q = step.closest('[data-key]'), input = q.querySelector('input');
        Cart.setQty(q.dataset.key, (+input.value || 1) + (+step.dataset.step));
      }
      const rm = t.closest('[data-remove]');
      if (rm) { Cart.remove(rm.dataset.remove); toast('Removed from your box'); }
    });
    document.addEventListener('change', e => {
      const q = e.target.closest('.qty[data-key]');
      if (q) Cart.setQty(q.dataset.key, +e.target.value || 1);
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closePanels(); });
    // Facebook links: the page link, and video cards that don't have a video link yet.
    document.querySelectorAll('[data-fb-page], [data-fb-video=""]').forEach(a => { a.href = SHOP.facebook; if (SHOP.facebook !== '#') { a.target = '_blank'; a.rel = 'noopener'; } });

    document.addEventListener('cart:change', renderMiniCart);
    document.addEventListener('wish:change', syncWish);
    window.addEventListener('storage', e => { if (e.key === KEY) renderMiniCart(); if (e.key === WKEY) syncWish(); });
    const sInput = document.querySelector('.search-panel input');
    if (sInput) sInput.addEventListener('input', () => liveSearch(sInput.value));
    const syncAccount = () => { const u = Account.user(); document.querySelectorAll('[data-account-link]').forEach(a => { a.classList.toggle('is-signed-in', !!u); a.setAttribute('aria-label', u ? `My account (${u.name})` : 'Sign in'); }); };
    document.addEventListener('account:change', syncAccount); syncAccount();

    const head = document.querySelector('.site-header'), top = document.querySelector('.to-top');
    const onScroll = () => { const y = window.scrollY; head && head.classList.toggle('is-scrolled', y > 40); top && top.classList.toggle('is-show', y > 700); };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

    // rotating announcement bar
    const track = document.querySelector('.announce__track');
    if (track) { let i = 0; const n = track.children.length; setInterval(() => { i = (i + 1) % n; track.style.transform = `translateY(-${i * 38}px)`; }, 4200); }

    // newsletter / generic demo forms
    document.querySelectorAll('form[data-demo-form]').forEach(f => f.addEventListener('submit', e => {
      e.preventDefault();
      if (!f.checkValidity()) { f.reportValidity(); return; }
      const note = f.parentElement.querySelector('.form-note');
      if (note) note.textContent = f.dataset.success || 'Thank you!';
      toast(f.dataset.success || 'Thank you!'); f.reset();
    }));
  }
  function bumpCount() { document.querySelectorAll('[data-cart-count]').forEach(el => { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }); }

  function reveal() {
    const els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) { els.forEach(el => el.classList.add('is-in')); return; }
    const io = new IntersectionObserver(entries => entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } }), { threshold: .12, rootMargin: '0px 0px -40px 0px' });
    els.forEach(el => io.observe(el));
    motion();
  }

  /* Count-up numbers and a gentle parallax on the Rajasthan illustration */
  function motion() {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const nums = document.querySelectorAll('[data-countup]');
    if (nums.length && !still && 'IntersectionObserver' in window) {
      const run = el => {
        const end = +el.dataset.countup, suf = el.dataset.suffix || '', t0 = performance.now(), dur = 1600;
        const step = t => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(end * e) + suf; if (k < 1) requestAnimationFrame(step); };
        requestAnimationFrame(step);
      };
      const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { run(en.target); io.unobserve(en.target); } }), { threshold: .6 });
      nums.forEach(el => { el.textContent = '0' + (el.dataset.suffix || ''); io.observe(el); });
    }
    const par = document.querySelector('[data-parallax]');
    if (par && !still) {
      let ticking = false;
      const update = () => { const r = par.parentElement.getBoundingClientRect(); const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight; par.style.transform = `translate3d(0, ${(p * -40).toFixed(1)}px, 0)`; ticking = false; };
      addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
      update();
    }
  }

  /* ---------- Home page widgets ---------- */
  function homeWidgets() {
    const cats = document.querySelector('[data-category-grid]');
    if (cats) cats.innerHTML = DATA.categories.map(c => `
      <a class="cat-card reveal" href="shop.html?cat=${c.slug}">
        <div class="cat-card__img"><img src="${c.image}" alt="${esc(c.name)}" loading="lazy"></div>
        <h3>${esc(c.name)}</h3><p>${esc(c.blurb)}</p>
      </a>`).join('');

    const grid = document.querySelector('[data-featured]');
    if (grid) {
      const render = cat => {
        // Products with a real shop photo come first.
        const list = DATA.products.filter(p => cat === 'all' ? p.featured : p.category === cat)
          .sort((a, b) => b.image.includes('.jpg') - a.image.includes('.jpg')).slice(0, 8);
        grid.innerHTML = list.map(productCard).join('');
      };
      render('all');
      document.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => {
        document.querySelectorAll('[data-tab]').forEach(x => x.classList.toggle('is-active', x === b));
        render(b.dataset.tab);
      }));
    }
  }

  /* ---------- Lightbox for [data-lightbox] links (shop gallery) ---------- */
  function lightbox() {
    const links = [...document.querySelectorAll('[data-lightbox]')];
    if (!links.length) return;
    const box = document.createElement('div');
    box.className = 'lightbox'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Photo');
    box.innerHTML = '<figure><img alt=""><figcaption></figcaption></figure><button class="lightbox__close" aria-label="Close">×</button><button class="lightbox__prev" aria-label="Previous photo">‹</button><button class="lightbox__next" aria-label="Next photo">›</button>';
    document.body.appendChild(box);
    const img = box.querySelector('img'), cap = box.querySelector('figcaption');
    let at = 0, opener = null;
    const show = i => { at = (i + links.length) % links.length; const a = links[at]; img.src = a.href; img.alt = a.querySelector('img')?.alt || ''; cap.textContent = a.dataset.caption || ''; };
    const close = () => { box.classList.remove('is-open'); document.body.style.overflow = ''; opener?.focus(); };
    links.forEach((a, i) => a.addEventListener('click', e => { e.preventDefault(); opener = a; show(i); box.classList.add('is-open'); document.body.style.overflow = 'hidden'; box.querySelector('.lightbox__close').focus(); }));
    box.querySelector('.lightbox__close').addEventListener('click', close);
    box.querySelector('.lightbox__prev').addEventListener('click', () => show(at - 1));
    box.querySelector('.lightbox__next').addEventListener('click', () => show(at + 1));
    box.addEventListener('click', e => { if (e.target === box) close(); });
    document.addEventListener('keydown', e => {
      if (!box.classList.contains('is-open')) return;
      if (e.key === 'Escape') close(); else if (e.key === 'ArrowLeft') show(at - 1); else if (e.key === 'ArrowRight') show(at + 1);
    });
  }

  /* ---------- Boot ---------- */
  window.MW = { minNotice, DATA, SHOP, Cart, Wish, Account, inr, byId, catOf, fromPrice, defaultOpt, priceFor, stars, esc, icon, productCard, toast, openPanel, closePanels, openQuickView, reveal, bumpCount };
  // A soft shimmer sits behind each product photo until it has loaded.
  ['load', 'error'].forEach(ev => document.addEventListener(ev, e => { const m = e.target.closest && e.target.closest('.product__media'); if (m) m.classList.add('is-loaded'); }, true));

  document.addEventListener('DOMContentLoaded', () => {
    injectSprite();
    mountLayout();
    bind();
    homeWidgets();
    lightbox();
    renderMiniCart();
    syncWish();
    document.dispatchEvent(new CustomEvent('mw:ready'));
    reveal();
  });
})();
