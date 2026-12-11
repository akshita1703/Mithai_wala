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
    phone: '+91 98765 43210',
    whatsapp: '919876543210',
    email: 'orders@mithaiwala.in',
    address: '14, Halwai Gali, Old Market Road, Jaipur 302001',
    hours: 'Open daily · 8:00 AM – 10:00 PM',
    freeShipAt: 999,
    shipFee: 79,
    coupons: { MITHAI10: { type: 'pct', value: 10, label: '10% off' }, FESTIVE200: { type: 'flat', value: 200, min: 1500, label: '₹200 off above ₹1,500' } },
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
  };
  const icon = (n, cls = '') => `<svg class="icon ${cls}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  function injectSprite() {
    const s = Object.entries(ICONS).map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24">${v}</symbol>`).join('');
    document.body.insertAdjacentHTML('afterbegin', `<svg class="svg-sprite" xmlns="http://www.w3.org/2000/svg">${s}</svg>`);
  }

  /* ---------- Formatting & lookups ---------- */
  const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');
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
    items() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } },
    save(items) { localStorage.setItem(KEY, JSON.stringify(items)); document.dispatchEvent(new CustomEvent('cart:change')); },
    add(id, option, qty = 1) {
      const p = byId(id); if (!p) return;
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
      return this.items().map(i => { const p = byId(i.id); return p ? { ...i, product: p, price: priceFor(p, i.option), total: priceFor(p, i.option) * i.qty } : null; }).filter(Boolean);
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

  /* ---------- Layout ---------- */
  const NAV = [
    ['index.html', 'Home'], ['shop.html', 'Shop'], ['shop.html?cat=gift-hampers', 'Gift Hampers'],
    ['index.html#celebrate', 'Celebrations'], ['about.html', 'Our Story'], ['about.html#contact', 'Contact'],
  ];
  function header() {
    const here = location.pathname.split('/').pop() || 'index.html';
    const navHtml = NAV.map(([href, label]) => {
      const active = href === here || (href === 'shop.html' && here === 'shop.html' && !location.search.includes('gift-hampers')) || (href.includes('gift-hampers') && location.search.includes('gift-hampers'));
      return `<li><a href="${href}" class="${active ? 'is-active' : ''}">${label}</a></li>`;
    });
    const left = navHtml.slice(0, 3).join(''), right = navHtml.slice(3).join('');
    return `
    <div class="announce" role="region" aria-label="Announcements"><div class="announce__track">
      <span>Order before 3 PM for same-day dispatch</span>
      <span>Free delivery on orders above ${inr(SHOP.freeShipAt)}</span>
      <span>Hot jalebi &amp; kachori — Saturdays &amp; Sundays only</span>
    </div></div>
    <header class="site-header" id="top">
      <div class="wrap site-header__inner">
        <div style="display:flex;align-items:center;gap:10px">
          <button class="icon-btn menu-toggle" aria-label="Open menu" data-open-nav>${icon('menu')}</button>
          <nav class="main-nav" aria-label="Main"><ul>${left}</ul></nav>
        </div>
        <a href="index.html" class="brand" aria-label="${SHOP.name} home">
          <img src="assets/images/logo-mark.svg" alt="" width="46" height="54">
          <span><span class="brand__name">${SHOP.name}</span><span class="brand__tag">EST. 1987 · JAIPUR</span></span>
        </a>
        <div class="header-actions">
          <nav class="main-nav main-nav--right" aria-label="Secondary" style="margin-right:14px"><ul>${right}</ul></nav>
          <button class="icon-btn" aria-label="Search" data-open-search>${icon('search')}</button>
          <a class="icon-btn hide-sm" aria-label="Account" href="checkout.html">${icon('user')}</a>
          <button class="icon-btn" aria-label="Cart" data-open-cart>${icon('bag')}<span class="cart-count">0</span></button>
        </div>
      </div>
    </header>
    <div class="search-panel" aria-hidden="true">
      <div class="wrap">
        <form action="shop.html" role="search">
          ${icon('search')}
          <input type="search" name="q" placeholder="Search kaju katli, laddoo, hampers…" aria-label="Search products" autocomplete="off">
          <button type="button" class="icon-btn" aria-label="Close search" data-close-search>${icon('close')}</button>
        </form>
        <p class="hint">Popular: <a href="shop.html?q=laddoo">Laddoo</a><a href="shop.html?q=kaju">Kaju Katli</a><a href="shop.html?cat=sugar-free">Sugar-free</a><a href="shop.html?cat=gift-hampers">Diwali hampers</a></p>
      </div>
    </div>`;
  }
  function footer() {
    const cats = DATA.categories.map(c => `<li><a href="shop.html?cat=${c.slug}">${c.name}</a></li>`).join('');
    return `
    <footer class="site-footer">
      <div class="wrap footer-grid">
        <div class="footer-brand">
          <a href="index.html" class="brand"><img src="assets/images/logo-mark.svg" alt="" width="46" height="54"><span><span class="brand__name">${SHOP.name}</span><span class="brand__tag">EST. 1987 · JAIPUR</span></span></a>
          <p>Three generations of halwais, one kadhai of pure ghee, and the same rule since day one — if we wouldn’t serve it at home, it doesn’t leave our shop.</p>
          <div class="socials">
            <a href="#" aria-label="Instagram">${icon('instagram')}</a><a href="#" aria-label="Facebook">${icon('facebook')}</a>
            <a href="https://wa.me/${SHOP.whatsapp}" aria-label="WhatsApp">${icon('whatsapp')}</a><a href="#" aria-label="YouTube">${icon('youtube')}</a>
          </div>
        </div>
        <div><h4>Shop</h4><ul>${cats}<li><a href="shop.html">All products</a></li></ul></div>
        <div><h4>Help</h4><ul>
          <li><a href="about.html#contact">Contact us</a></li><li><a href="about.html#contact">Bulk &amp; corporate orders</a></li>
          <li><a href="#">Shipping &amp; delivery</a></li><li><a href="#">Refunds &amp; returns</a></li><li><a href="#">Privacy policy</a></li><li><a href="#">Terms of service</a></li><li><a href="credits.html">Photo credits</a></li></ul></div>
        <div><h4>Visit the shop</h4><ul>
          <li style="display:flex;gap:10px">${icon('pin')}<span>${SHOP.address}</span></li>
          <li style="display:flex;gap:10px">${icon('clock')}<span>${SHOP.hours}</span></li>
          <li style="display:flex;gap:10px">${icon('phone')}<a href="tel:${SHOP.phone.replace(/\s/g, '')}">${SHOP.phone}</a></li>
          <li style="display:flex;gap:10px">${icon('mail')}<a href="mailto:${SHOP.email}">${SHOP.email}</a></li></ul></div>
      </div>
      <div class="wrap footer-bottom">
        <span>© ${new Date().getFullYear()} ${SHOP.name}. Made with ghee &amp; love.</span>
        <div class="pay-list"><span>UPI</span><span>VISA</span><span>MASTERCARD</span><span>RUPAY</span><span>COD</span></div>
      </div>
    </footer>
    <div class="overlay" data-overlay></div>
    <aside class="drawer" aria-label="Your cart" aria-hidden="true">
      <div class="drawer__head"><h3>Your Mithai Box</h3><button class="icon-btn" aria-label="Close cart" data-close-cart>${icon('close')}</button></div>
      <div class="drawer__body" data-mini-cart></div>
      <div class="drawer__foot" data-mini-foot></div>
    </aside>
    <div class="toast" role="status" aria-live="polite">${icon('check')}<span></span></div>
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
      if (mq.matches) { [...rightItems.children].forEach(li => mainNav.appendChild(li.cloneNode(true))); right.style.display = 'none'; }
      else { [...mainNav.children].slice(3).forEach(li => li.remove()); right.style.display = ''; }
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
    document.querySelectorAll('.drawer, .search-panel, .main-nav, .shop-sidebar').forEach(el => { el.classList.remove('is-open'); el.setAttribute('aria-hidden', 'true'); });
    const o = document.querySelector('[data-overlay]'); if (o) o.classList.remove('is-open');
    document.body.style.overflow = '';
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
    document.querySelectorAll('.cart-count').forEach(el => { el.textContent = count; el.classList.toggle('has-items', count > 0); });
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
    foot.innerHTML = `${shipMeter(t.sub)}
      <div class="row"><span>Subtotal</span><strong>${inr(t.sub)}</strong></div>
      <a href="checkout.html" class="btn btn--block">Checkout ${icon('arrow')}</a>
      <a href="cart.html" class="btn btn--ghost btn--block">View cart</a>`;
  }

  /* ---------- Toast ---------- */
  let toastTimer;
  function toast(msg) {
    const t = document.querySelector('.toast'); if (!t) return;
    t.querySelector('span').textContent = msg; t.classList.add('is-show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('is-show'), 2600);
  }

  /* ---------- Product card (WooCommerce loop markup) ---------- */
  function productCard(p) {
    const d = defaultOpt(p);
    const opts = p.options ? `<div class="product__opts" role="group" aria-label="${p.options.label}">${p.options.values.map(v => `<button type="button" class="chip ${d && v.label === d.label ? 'is-active' : ''}" data-opt="${esc(v.label)}" data-price="${v.price}">${esc(v.label)}</button>`).join('')}</div>` : '';
    return `
    <li class="product type-product product_cat-${p.category}" data-id="${p.id}">
      ${p.badge ? `<span class="badge">${esc(p.badge)}</span>` : ''}
      <a href="product.html?id=${p.id}" class="product__media woocommerce-LoopProduct-link">
        <img src="${p.image}" alt="${esc(p.name)}" loading="lazy" width="400" height="400">
      </a>
      <div class="product__body">
        <span class="product__cat">${esc(catOf(p.category).name)}</span>
        <h2 class="woocommerce-loop-product__title"><a href="product.html?id=${p.id}">${esc(p.name)}</a></h2>
        <span class="star-rating" aria-label="Rated ${p.rating} out of 5"><span class="stars">${stars(p.rating)}</span>${p.rating} (${p.reviews})</span>
        ${opts}
        <div class="product__foot">
          <span class="price" data-price-el>${inr(d ? d.price : p.price)}${d ? `<small>/ ${esc(d.label)}</small>` : ''}</span>
          <button type="button" class="button add_to_cart_button ajax_add_to_cart" data-add="${p.id}" data-option="${d ? esc(d.label) : ''}" aria-label="Add ${esc(p.name)} to cart">${icon('plus')}</button>
        </div>
      </div>
    </li>`;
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
        add.classList.add('added'); add.innerHTML = icon('check');
        setTimeout(() => { add.classList.remove('added'); add.innerHTML = icon('plus'); }, 1400);
        toast(`${p.name}${add.dataset.option ? ' (' + add.dataset.option + ')' : ''} added to your box`);
        bumpCount();
      }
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
    document.addEventListener('cart:change', renderMiniCart);
    window.addEventListener('storage', e => { if (e.key === KEY) renderMiniCart(); });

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
  function bumpCount() { document.querySelectorAll('.cart-count').forEach(el => { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }); }

  function reveal() {
    const els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) { els.forEach(el => el.classList.add('is-in')); return; }
    const io = new IntersectionObserver(entries => entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } }), { threshold: .12, rootMargin: '0px 0px -40px 0px' });
    els.forEach(el => io.observe(el));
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
        const list = DATA.products.filter(p => cat === 'all' ? p.featured : p.category === cat).slice(0, 8);
        grid.innerHTML = list.map(productCard).join('');
      };
      render('all');
      document.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => {
        document.querySelectorAll('[data-tab]').forEach(x => x.classList.toggle('is-active', x === b));
        render(b.dataset.tab);
      }));
    }
  }

  /* ---------- Boot ---------- */
  window.MW = { DATA, SHOP, Cart, inr, byId, catOf, fromPrice, defaultOpt, priceFor, stars, esc, icon, productCard, toast, openPanel, closePanels, reveal };
  document.addEventListener('DOMContentLoaded', () => {
    injectSprite();
    mountLayout();
    bind();
    homeWidgets();
    renderMiniCart();
    document.dispatchEvent(new CustomEvent('mw:ready'));
    reveal();
  });
})();
