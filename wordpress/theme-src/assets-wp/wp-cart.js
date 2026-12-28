/* Mithaiwala on WordPress: the site's cart, account and forms, connected to WooCommerce.
   Loaded before main.js. main.js asks MW_WP.makeCart() for its cart; every change goes to the
   WooCommerce Store API, so the cart page, the mini cart and WooCommerce checkout share one cart. */
(function () {
  'use strict';
  const W = window.MW_WP;
  if (!W) return;
  let nonce = W.nonce;
  let queue = Promise.resolve(); // cart requests run one at a time, in order
  const strip = s => String(s || '').replace(/<[^>]*>/g, '').replace(/&quot;/g, '"').replace(/&#0?39;|&rsquo;/g, '’').replace(/&amp;/g, '&');

  function api(path, body) {
    return fetch(W.api + path, {
      method: body ? 'POST' : 'GET', credentials: 'same-origin',
      headers: body ? { 'Content-Type': 'application/json', Nonce: nonce } : {},
      body: body ? JSON.stringify(body) : undefined,
    }).then(r => {
      const n = r.headers.get('Nonce'); if (n) nonce = n;
      return r.json().catch(() => ({})).then(j => {
        if (!r.ok) { const e = new Error(strip(j.message) || 'Something went wrong. Please try again.'); e.data = j; throw e; }
        return j;
      });
    });
  }
  const run = fn => { const p = queue.then(fn); queue = p.catch(() => {}); return p; };

  // After adding to the cart, wait for WooCommerce before leaving the page (Buy it now).
  window.MW_GO = url => queue.then(() => { location.href = url; });

  W.makeCart = function ({ byId, priceFor, defaultOpt, SHOP }) {
    const vmap = {}; // WooCommerce product or variation id -> [site product id, option label]
    ((window.MW_DATA && MW_DATA.products) || []).forEach(p => {
      vmap[p.wcId] = [p.id, null];
      if (p.options) p.options.values.forEach(v => { vmap[v.vid] = [p.id, v.label]; });
    });
    const toState = c => ({
      items: (c.items || []).map(i => { const m = vmap[i.id]; return m ? { key: i.key, id: m[0], option: m[1], qty: i.quantity } : null; }).filter(Boolean),
      coupons: (c.coupons || []).map(x => typeof x === 'string' ? x : x.code),
      discount: +c.discount || 0,
    });
    const fromStoreApi = r => {
      const t = r.totals || {}, unit = Math.pow(10, t.currency_minor_unit == null ? 2 : t.currency_minor_unit);
      return { items: (r.items || []).map(i => ({ key: i.key, id: i.id, quantity: i.quantity })), coupons: r.coupons || [], discount: (+t.total_discount || 0) / unit };
    };
    let state = toState(W.cart || {});
    const changed = () => document.dispatchEvent(new CustomEvent('cart:change'));
    const sync = r => { state = toState(fromStoreApi(r)); changed(); return r; };
    const reload = () => api('cart').then(sync, () => {});
    const fail = e => { if (window.MW && MW.toast) MW.toast(e.message); return reload(); };
    const tmpKey = (id, opt) => 'tmp:' + id + '|' + (opt || '');
    // A line added a moment ago has a temporary key until WooCommerce answers; find its real key.
    const realKey = (k, item) => {
      if (state.items.some(i => i.key === k)) return k;
      const hit = item && state.items.find(i => i.id === item.id && (i.option || null) === (item.option || null));
      return hit ? hit.key : null;
    };

    return {
      items() { return state.items.filter(i => byId(i.id)); },
      save() {},
      add(id, option, qty = 1) {
        const p = byId(id); if (!p || p.storeOnly) return Promise.resolve();
        const opt = option || (defaultOpt(p) && defaultOpt(p).label) || null;
        const wcId = opt && p.options ? (p.options.values.find(v => v.label === opt) || {}).vid : p.wcId;
        if (!wcId) return Promise.resolve();
        const hit = state.items.find(i => i.id === id && (i.option || null) === opt);
        if (hit) hit.qty += qty; else state.items.push({ key: tmpKey(id, opt), id, option: opt, qty });
        changed();
        return run(() => api('cart/add-item', { id: wcId, quantity: qty }).then(sync)).catch(fail);
      },
      setQty(k, qty) {
        const it = state.items.find(i => i.key === k); if (!it) return;
        it.qty = Math.max(1, Math.min(99, qty)); changed();
        const want = it.qty, item = { id: it.id, option: it.option };
        return run(() => { const key = realKey(k, item); return key ? api('cart/update-item', { key, quantity: want }).then(sync) : null; }).catch(fail);
      },
      remove(k) {
        const it = state.items.find(i => i.key === k); if (!it) return;
        state.items = state.items.filter(i => i !== it); changed();
        const item = { id: it.id, option: it.option };
        return run(() => {
          // A line added a moment ago is back in the cart with its real key once WooCommerce answered.
          const key = k.startsWith('tmp:') ? (state.items.find(i => i.id === item.id && (i.option || null) === (item.option || null)) || {}).key : k;
          return key ? api('cart/remove-item', { key }).then(sync) : null;
        }).catch(fail);
      },
      clear() {},
      lines() {
        return this.items().map(i => { const p = byId(i.id); return p && !p.storeOnly ? { ...i, product: p, price: priceFor(p, i.option), total: priceFor(p, i.option) * i.qty } : null; }).filter(Boolean);
      },
      count() { return this.items().reduce((s, i) => s + i.qty, 0); },
      subtotal() { return this.lines().reduce((s, l) => s + l.total, 0); },
      coupon() { return state.coupons[0] ? state.coupons[0].toUpperCase() : null; },
      setCoupon(code) {
        code = (code || '').trim();
        if (!code) return Promise.resolve({ ok: false, msg: 'Please enter a coupon code.' });
        return run(() => api('cart/apply-coupon', { code }).then(sync))
          .then(() => ({ ok: true, msg: `Coupon ${code.toUpperCase()} applied.` }), e => ({ ok: false, msg: e.message }));
      },
      removeCoupon() {
        const c = state.coupons[0]; if (!c) return;
        state.coupons = []; state.discount = 0; changed();
        return run(() => api('cart/remove-coupon', { code: c }).then(sync)).catch(fail);
      },
      // Same rule as the checkout: 2 kg of sweets and 3 packets of namkeen for delivery.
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
      // Delivery here is an estimate for the cart page; WooCommerce works out the real charge at checkout.
      totals() {
        const sub = this.subtotal();
        const discount = state.coupons.length ? Math.min(sub, state.discount) : 0;
        const shipping = sub === 0 || sub >= SHOP.freeShipAt ? 0 : SHOP.shipFee;
        return { sub, discount, shipping, total: Math.max(0, sub - discount + shipping), code: this.coupon() };
      },
    };
  };

  // Signed-in customer (WooCommerce account), for the account icon in the header.
  W.account = {
    read: (k, d) => d, user: () => W.user, users: () => ({}), orders: () => [],
    signOut() { location.href = W.logout; }, register() { location.href = W.accountUrl; return { ok: false }; },
    signIn() { location.href = W.accountUrl; return { ok: false }; }, update() {}, addOrder() {}, status: () => ({ step: 0, label: '' }),
  };

  // The site's forms (catering enquiry, contact, newsletter) are emailed to the shop.
  W.sendForm = function (form) {
    const fd = new FormData();
    fd.append('action', 'mw_form');
    fd.append('_mw', W.formNonce);
    fd.append('page', location.href);
    const title = form.closest('section') && form.closest('section').querySelector('h2');
    fd.append('form', form.classList.contains('newsletter') ? 'Newsletter sign-up' : (title ? title.textContent.trim() : document.title));
    [...form.elements].forEach((el, i) => {
      if (!el.name && !el.id && !el.getAttribute('aria-label') && !el.placeholder) return;
      if (['submit', 'button'].includes(el.type) || el.disabled || ((el.type === 'checkbox' || el.type === 'radio') && !el.checked)) return;
      const lab = (el.id && form.querySelector(`label[for="${el.id}"]`)) || el.closest('label');
      let name = lab ? lab.textContent.replace(/\*/g, '').trim() : (el.getAttribute('aria-label') || el.placeholder || el.name || 'Field ' + (i + 1));
      fd.append(`fields[${name}]`, el.value);
    });
    return fetch(W.ajax, { method: 'POST', body: fd, credentials: 'same-origin' }).catch(() => {});
  };
})();
