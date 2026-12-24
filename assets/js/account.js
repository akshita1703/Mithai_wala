/* My Account: sign in / register, dashboard, orders, order tracking, addresses, details.
   Preview only: accounts and orders live in this browser. On WooCommerce, My Account replaces this page. */
document.addEventListener('mw:ready', () => {
  const { Account, Cart, Wish, byId, inr, esc, icon, toast, bumpCount } = window.MW;
  const root = document.querySelector('[data-account-page]');
  const title = document.querySelector('[data-account-title]');
  const params = new URLSearchParams(location.search);
  const fmtDate = ts => new Date(ts).toLocaleDateString('en-NZ', { day: 'numeric', month: 'short', year: 'numeric' });

  /* ---------- Shared bits ---------- */
  function timeline(o) {
    const s = Account.status(o);
    if (s.step < 0) return `<p class="status-pill is-cancelled">Cancelled</p>`;
    return `<ol class="track-line">${s.steps.map((label, i) => `<li class="${i < s.step ? 'is-done' : i === s.step ? 'is-current' : ''}"><span>${i <= s.step ? icon('check') : ''}</span>${label}</li>`).join('')}</ol>`;
  }
  function orderCard(o, withActions = true) {
    const s = Account.status(o);
    const count = o.items.reduce((n, i) => n + i.qty, 0);
    return `
      <article class="order-card" data-order="${o.no}">
        <header>
          <div><small>Order</small><b>#${o.no}</b></div>
          <div><small>Placed</small><b>${fmtDate(o.placed)}</b></div>
          <div><small>Total</small><b>${inr(o.totals.total)}</b></div>
          <span class="status-pill ${s.step < 0 ? 'is-cancelled' : s.step === 3 ? 'is-done' : ''}">${s.label}</span>
        </header>
        <div class="order-card__items">${o.items.map(i => `<a href="product.html?id=${i.id}" title="${esc(i.name)}"><img src="${i.image}" alt="${esc(i.name)}" width="64" height="64"></a>`).join('')}
          <p>${count} ${count === 1 ? 'item' : 'items'} · ${esc(o.payment)}<br><small>${esc(o.address)}</small></p></div>
        ${timeline(o)}
        ${withActions ? `<footer>
          <button class="btn btn--ghost" data-reorder="${o.no}">${icon('bag')} Buy again</button>
          ${s.step === 0 ? `<button class="link-btn" data-cancel="${o.no}">Cancel order</button>` : ''}
        </footer>` : ''}
      </article>`;
  }
  function trackForm(prefill = '') {
    return `
      <form class="track-form" data-track-form novalidate>
        <div class="field"><label for="track_no">Order number</label><input id="track_no" name="no" required placeholder="e.g. MW123456" value="${esc(prefill)}"></div>
        <div class="field"><label for="track_contact">Email or mobile used at checkout</label><input id="track_contact" name="contact" required></div>
        <button class="btn" type="submit">${icon('box')} Track order</button>
      </form>
      <div data-track-result></div>`;
  }
  function showTracked(o) {
    const out = root.querySelector('[data-track-result]');
    out.innerHTML = o ? orderCard(o, false) : `<p class="form-error">We couldn’t find that order. Check the order number and the email or mobile you used.</p>`;
  }

  /* ---------- Guest view ---------- */
  function guest() {
    title.textContent = 'Sign in';
    root.innerHTML = `
      <div class="auth-grid">
        <form class="auth-card" data-login novalidate>
          <h2>Welcome back</h2>
          <p class="muted">Sign in to see your orders and check out faster.</p>
          <div class="field"><label for="login_email">Email address</label><input id="login_email" type="email" name="email" required autocomplete="email"></div>
          <div class="field"><label for="login_pass">Password</label><input id="login_pass" type="password" name="password" required minlength="6" autocomplete="current-password"></div>
          <p class="form-error" data-login-error></p>
          <button class="btn btn--block" type="submit">Sign in</button>
        </form>
        <form class="auth-card auth-card--alt" data-register novalidate>
          <h2>New here?</h2>
          <p class="muted">Create an account to track orders, save your address and keep a wishlist.</p>
          <div class="field"><label for="reg_name">Full name</label><input id="reg_name" name="name" required autocomplete="name"></div>
          <div class="field"><label for="reg_email">Email address</label><input id="reg_email" type="email" name="email" required autocomplete="email"></div>
          <div class="field"><label for="reg_pass">Password <small>(6+ characters)</small></label><input id="reg_pass" type="password" name="password" required minlength="6" autocomplete="new-password"></div>
          <p class="form-error" data-register-error></p>
          <button class="btn btn--ghost btn--block" type="submit">Create account</button>
        </form>
      </div>
      <div class="guest-card">
        <div><span class="eyebrow">No account needed</span><h2>Checkout as a guest</h2><p class="muted">Order without signing in. Just add your delivery details at checkout.</p></div>
        <a class="btn btn--gold" href="checkout.html">Continue as guest</a>
      </div>
      <div class="track-card" id="track">
        <span class="eyebrow">No account needed</span>
        <h2>Track an order</h2>
        ${trackForm(params.get('order') || '')}
      </div>
      <p class="form-note test-mode" style="text-align:center">Preview mode: accounts are kept in this browser only. Sign-in on the live store is handled by WooCommerce.</p>`;

    const validate = f => { let ok = true; f.querySelectorAll('.field').forEach(x => { const el = x.querySelector('input'); const bad = !el.checkValidity(); x.classList.toggle('invalid', bad); if (bad) ok = false; }); return ok; };
    root.querySelector('[data-login]').addEventListener('submit', e => {
      e.preventDefault(); const f = e.target; if (!validate(f)) return;
      const r = Account.signIn(f.email.value);
      if (!r.ok) root.querySelector('[data-login-error]').textContent = r.msg;
    });
    root.querySelector('[data-register]').addEventListener('submit', e => {
      e.preventDefault(); const f = e.target; if (!validate(f)) return;
      const name = f.name.value;
      const r = Account.register(name, f.email.value); // on success the page re-renders as the dashboard
      if (r.ok) toast(`Welcome to Mithaiwala, ${name.split(' ')[0]}!`);
      else root.querySelector('[data-register-error]').textContent = r.msg;
    });
    bindTrack();
    if (params.get('order')) { const o = Account.orders().find(x => x.no === params.get('order')); if (o) showTracked(o); }
  }

  function bindTrack() {
    const f = root.querySelector('[data-track-form]'); if (!f) return;
    f.addEventListener('submit', e => {
      e.preventDefault();
      const norm = p => String(p || '').replace(/[\s-]/g, '').replace(/^\+?64/, '0');
      const no = f.no.value.trim().toUpperCase().replace(/^#/, ''), c = f.contact.value.trim().toLowerCase().replace(/\s/g, '');
      if (!no || !c) { toast('Enter your order number and email or mobile'); return; }
      showTracked(Account.orders().find(o => o.no === no && (o.email === c || norm(o.phone) === norm(c))));
    });
  }

  /* ---------- Signed-in dashboard ---------- */
  const TABS = [['dashboard', 'Dashboard'], ['orders', 'Orders'], ['track', 'Track order'], ['addresses', 'Address'], ['details', 'Account details']];
  function dashboard() {
    const u = Account.user();
    const tab = TABS.some(([k]) => k === location.hash.slice(1)) ? location.hash.slice(1) : 'dashboard';
    const orders = Account.orders().filter(o => o.email === u.email);
    title.textContent = 'My account';
    root.innerHTML = `
      <div class="account-layout">
        <nav class="account-nav" aria-label="Account">
          <div class="account-nav__user"><span class="avatar">${esc(u.name[0] || '?').toUpperCase()}</span><div><b>${esc(u.name)}</b><small>${esc(u.email)}</small></div></div>
          <ul>${TABS.map(([k, l]) => `<li><a href="#${k}" class="${k === tab ? 'is-active' : ''}">${l}${k === 'orders' && orders.length ? `<span class="count">${orders.length}</span>` : ''}</a></li>`).join('')}
            <li><a href="wishlist.html">Wishlist${Wish.ids().length ? `<span class="count">${Wish.ids().length}</span>` : ''}</a></li>
            <li><button class="link-btn" data-signout>${icon('logout')} Sign out</button></li></ul>
        </nav>
        <div class="account-panel">${panel(tab, u, orders)}</div>
      </div>`;
    if (tab === 'track') { bindTrack(); if (params.get('order')) { const o = Account.orders().find(x => x.no === params.get('order')); if (o) showTracked(o); } }
    if (tab === 'addresses') bindAddress();
    if (tab === 'details') bindDetails();
  }

  function panel(tab, u, orders) {
    if (tab === 'orders') return `<h2>Your orders</h2>${orders.length ? orders.map(o => orderCard(o)).join('') : emptyOrders()}`;
    if (tab === 'track') return `<h2>Track an order</h2>${trackForm(params.get('order') || '')}`;
    if (tab === 'addresses') {
      const a = Account.read('mw_customer', {});
      const f = (n, l, attrs = '') => `<div class="field"><label for="ad_${n}">${l}</label><input id="ad_${n}" name="${n}" value="${esc(a[n] || '')}" ${attrs}></div>`;
      return `<h2>Delivery address</h2><p class="muted">Used to fill in checkout automatically.</p>
        <form data-address novalidate class="panel-form">
          <div class="form-row">${f('first_name', 'First name', 'required')}${f('last_name', 'Last name', 'required')}</div>
          <div class="form-row">${f('phone', 'Phone number', 'required pattern="(\\+64|0)[0-9 ]{7,12}" type="tel"')}${f('email', 'Email', 'type="email" required')}</div>
          ${f('address', 'House / flat, street', 'required')}${f('landmark', 'Suburb')}
          <div class="form-row">${f('city', 'Town / city', 'required')}${f('postcode', 'Postcode', 'required pattern="[0-9]{4}" inputmode="numeric" maxlength="4"')}</div>
          <div class="form-row"><div class="field"><label for="ad_state">Region</label><select id="ad_state" name="state" required class="select"><option value="">Select a region…</option>${['Auckland','Bay of Plenty','Canterbury','Gisborne','Hawke’s Bay','Manawatū-Whanganui','Marlborough','Nelson','Northland','Otago','Southland','Taranaki','Tasman','Waikato','Wellington','West Coast'].map(r => `<option${a.state === r ? ' selected' : ''}>${r}</option>`).join('')}</select></div><div class="field"><label for="ad_country">Country</label><input id="ad_country" value="New Zealand" readonly></div></div>
          <button class="btn" type="submit">Save address</button>
        </form>`;
    }
    if (tab === 'details') return `<h2>Account details</h2>
        <form data-details novalidate class="panel-form">
          <div class="field"><label for="d_name">Full name</label><input id="d_name" name="name" required value="${esc(u.name)}"></div>
          <div class="field"><label for="d_email">Email address</label><input id="d_email" value="${esc(u.email)}" disabled></div>
          <button class="btn" type="submit">Save changes</button>
        </form>`;
    const last = orders[0];
    return `
      <h2>Namaste, ${esc(u.name.split(' ')[0])}</h2>
      <p class="muted">From here you can follow your orders, update your delivery address and manage your account.</p>
      <div class="stat-row">
        <a href="#orders"><b>${orders.length}</b><span>Orders</span></a>
        <a href="wishlist.html"><b>${Wish.ids().length}</b><span>In wishlist</span></a>
        <a href="cart.html"><b>${Cart.count()}</b><span>In cart</span></a>
      </div>
      ${last ? `<h3 style="margin-top:36px">Latest order</h3>${orderCard(last)}` : emptyOrders()}`;
  }
  const emptyOrders = () => `<div class="empty-state">${icon('box')}<p>You haven’t placed an order yet.</p><a href="shop.html" class="btn">Start shopping</a></div>`;

  function bindAddress() {
    const f = root.querySelector('[data-address]');
    f.addEventListener('submit', e => {
      e.preventDefault(); let ok = true;
      f.querySelectorAll('.field').forEach(x => { const el = x.querySelector('input'); const bad = !el.checkValidity(); x.classList.toggle('invalid', bad); if (bad) ok = false; });
      if (!ok) { toast('Please check the highlighted fields'); return; }
      const saved = Account.read('mw_customer', {});
      localStorage.setItem('mw_customer', JSON.stringify({ ...saved, ...Object.fromEntries(new FormData(f)) }));
      toast('Address saved');
    });
  }
  function bindDetails() {
    const f = root.querySelector('[data-details]');
    f.addEventListener('submit', e => { e.preventDefault(); if (!f.name.value.trim()) { f.name.closest('.field').classList.add('invalid'); return; } Account.update({ name: f.name.value.trim() }); toast('Account details saved'); });
  }

  /* ---------- Actions ---------- */
  root.addEventListener('click', e => {
    if (e.target.closest('[data-signout]')) { Account.signOut(); toast('You’ve been signed out'); }
    const re = e.target.closest('[data-reorder]');
    if (re) {
      const o = Account.orders().find(x => x.no === re.dataset.reorder);
      const avail = o.items.filter(i => byId(i.id));
      avail.forEach(i => Cart.add(i.id, i.option, i.qty)); bumpCount();
      toast(`${avail.length} ${avail.length === 1 ? 'item' : 'items'} from #${o.no} added to your cart`, true);
    }
    const cancel = e.target.closest('[data-cancel]');
    if (cancel && confirm(`Cancel order #${cancel.dataset.cancel}?`)) {
      const list = Account.orders(); const o = list.find(x => x.no === cancel.dataset.cancel); o.cancelled = true;
      localStorage.setItem('mw_orders', JSON.stringify(list)); toast(`Order #${o.no} cancelled`); render();
    }
  });

  function render() { Account.user() ? dashboard() : guest(); }
  window.addEventListener('hashchange', () => { if (Account.user()) { dashboard(); window.scrollTo({ top: 0, behavior: 'smooth' }); } });
  document.addEventListener('account:change', render);
  render();
  if (location.hash === '#track' && !Account.user()) setTimeout(() => document.getElementById('track').scrollIntoView({ behavior: 'smooth' }), 100);
});
