/* Cart page + checkout page. Both share the cart store from main.js. */
document.addEventListener('mw:ready', () => {
  const { Cart, Account, inr, esc, icon, SHOP, toast, catOf, minNotice } = window.MW;
  const $ = s => document.querySelector(s);

  const totalsRows = t => `
    <tr><th>Subtotal</th><td>${inr(t.sub)}</td></tr>
    ${t.code ? `<tr class="discount"><th>Coupon: ${t.code} <a href="#" data-drop-coupon style="font-size:12px;color:var(--terracotta)">[remove]</a></th><td>−${inr(t.discount)}</td></tr>` : ''}
    <tr><th>Delivery</th><td>${t.shipping ? inr(t.shipping) : '<b style="color:var(--success)">Free</b>'}</td></tr>
    <tr class="order-total"><th>Total</th><td>${inr(t.total)}</td></tr>`;

  document.addEventListener('click', e => {
    if (e.target.closest('[data-drop-coupon]')) { e.preventDefault(); Cart.removeCoupon(); toast('Coupon removed'); }
  });

  /* ---------- Cart page ---------- */
  const cartRoot = $('[data-cart-page]');
  function renderCart() {
    const lines = Cart.lines();
    if (!lines.length) {
      cartRoot.innerHTML = `<div class="empty-state cart-empty">${icon('bag')}<h2>Your box is empty</h2><p>Fill it with something sweet — our bestsellers are a good place to start.</p><a href="shop.html" class="btn">Return to shop</a></div>`;
      return;
    }
    const t = Cart.totals();
    cartRoot.innerHTML = `
      <div class="cart-layout">
        <form class="woocommerce-cart-form" onsubmit="return false">
          <table class="shop_table shop_table_responsive cart woocommerce-cart-form__contents">
            <thead><tr><th class="product-thumbnail"><span class="screen-reader-text"></span></th><th class="product-name">Product</th><th class="product-price">Price</th><th class="product-quantity">Quantity</th><th class="product-subtotal">Subtotal</th><th class="product-remove"></th></tr></thead>
            <tbody>${lines.map(l => `
              <tr class="woocommerce-cart-form__cart-item cart_item">
                <td class="product-thumbnail"><a href="product.html?id=${l.id}"><img src="${l.product.image}" alt="${esc(l.product.name)}"></a></td>
                <td class="product-name"><a href="product.html?id=${l.id}">${esc(l.product.name)}</a><small>${l.option ? esc(l.option) + ' · ' : ''}${esc(catOf(l.product.category).name)}</small></td>
                <td class="product-price">${inr(l.price)}</td>
                <td class="product-quantity"><div class="qty" data-key="${l.key}"><button data-step="-1" aria-label="Decrease">${icon('minus')}</button><input type="number" value="${l.qty}" min="1" max="99" aria-label="Quantity"><button data-step="1" aria-label="Increase">${icon('plus')}</button></div></td>
                <td class="product-subtotal">${inr(l.total)}</td>
                <td class="product-remove"><button class="remove" data-remove="${l.key}" aria-label="Remove">${icon('trash')}</button></td>
              </tr>`).join('')}
            </tbody>
          </table>
          <div class="cart-actions">
            <div class="coupon"><input type="text" placeholder="Coupon code" aria-label="Coupon code" data-coupon-input><button type="button" data-apply-coupon>Apply</button></div>
            <a href="shop.html" class="link-arrow">Continue shopping ${icon('arrow')}</a>
          </div>
          <p class="form-note">Try <b>MITHAI10</b> for 10% off, or <b>FESTIVE20</b> for $20 off orders above $150.</p>
        </form>
        <div class="cart-collaterals"><div class="cart_totals">
          <h2>Cart totals</h2>
          ${t.sub < SHOP.freeShipAt ? `<p class="form-note" style="text-align:center">Add <b>${inr(SHOP.freeShipAt - t.sub)}</b> more for free delivery.</p>` : ''}
          <table class="totals-table">${totalsRows(t)}</table>
          ${minNotice(Cart.minimums())}
          ${Cart.minimums().length ? '' : `<a href="checkout.html" class="btn btn--block checkout-button">Proceed to checkout ${icon('arrow')}</a>`}
          <p class="form-note damage-note">${esc(SHOP.damageNote)}</p>
        </div></div>
      </div>`;
    $('[data-apply-coupon]').addEventListener('click', () => {
      const r = Cart.setCoupon($('[data-coupon-input]').value);
      toast(r.msg);
    });
  }
  if (cartRoot) { renderCart(); document.addEventListener('cart:change', renderCart); }

  /* ---------- Checkout page ---------- */
  const form = $('[data-checkout-form]');
  if (!form) return;
  const root = $('[data-checkout-page]');
  const SAVED = 'mw_customer';

  function renderReview() {
    const lines = Cart.lines();
    if (!lines.length) {
      root.innerHTML = `<div class="empty-state">${icon('bag')}<h2>Nothing to check out yet</h2><p>Your box is empty.</p><a href="shop.html" class="btn">Go to shop</a></div>`;
      return false;
    }
    $('[data-review-items]').innerHTML = lines.map(l => `
      <div class="review-item"><img src="${l.product.image}" alt="" width="54" height="54"><div><b>${esc(l.product.name)}</b><small style="color:var(--muted)">${l.option ? esc(l.option) + ' · ' : ''}× ${l.qty}</small></div><span>${inr(l.total)}</span></div>`).join('');
    $('[data-review-totals]').innerHTML = totalsRows(Cart.totals());
    const mn = $('[data-min-notice]'); if (mn) mn.innerHTML = minNotice(Cart.minimums());
    return true;
  }
  if (!renderReview()) return;
  document.addEventListener('cart:change', renderReview);

  // Restore saved details (or the signed-in account), set delivery date minimum.
  try { const s = JSON.parse(localStorage.getItem(SAVED)); if (s) Object.entries(s).forEach(([k, v]) => { if (form.elements[k] && form.elements[k].type !== 'checkbox') form.elements[k].value = v; }); } catch (e) { /* ignore */ }
  const user = Account.user();
  if (user) {
    const [first, ...rest] = user.name.split(' ');
    if (!form.elements.first_name.value) form.elements.first_name.value = first;
    if (!form.elements.last_name.value) form.elements.last_name.value = rest.join(' ');
    if (!form.elements.email.value) form.elements.email.value = user.email;
    $('[data-checkout-greeting]').innerHTML = `Signed in as <b>${esc(user.name)}</b>. This order will appear in <a href="account.html" style="color:var(--maroon);border-bottom:1px solid var(--gold)">My account</a>.`;
  }
  const dd = form.elements.delivery_date; const today = new Date(); dd.min = today.toISOString().slice(0, 10);

  // Payment methods: only the selected method's fields are active (and validated).
  const methods = form.querySelectorAll('.wc_payment_methods li');
  const syncMethods = () => methods.forEach(li => {
    const on = li.querySelector('input[type=radio]').checked;
    li.classList.toggle('is-active', on);
    li.querySelectorAll('.payment_box input').forEach(i => { i.disabled = !on; });
  });
  form.querySelectorAll('.wc_payment_methods input[type=radio]').forEach(r => r.addEventListener('change', syncMethods));
  syncMethods();

  // Card helpers: grouping, Luhn check and expiry check.
  const num = form.querySelector('[data-card-number]'), exp = form.querySelector('[data-card-exp]');
  const luhn = d => { let sum = 0; for (let i = 0; i < d.length; i++) { let n = +d[d.length - 1 - i]; if (i % 2) { n *= 2; if (n > 9) n -= 9; } sum += n; } return sum % 10 === 0; };
  num.addEventListener('input', () => {
    const d = num.value.replace(/\D/g, '').slice(0, 19);
    num.value = d.replace(/(.{4})/g, '$1 ').trim();
    num.setCustomValidity(d.length >= 13 && luhn(d) ? '' : 'Please enter a valid card number.');
  });
  exp.addEventListener('input', () => {
    const d = exp.value.replace(/\D/g, '').slice(0, 4);
    exp.value = d.length > 2 ? d.slice(0, 2) + ' / ' + d.slice(2) : d;
    const m = +d.slice(0, 2), y = 2000 + +d.slice(2);
    const now = new Date(), valid = d.length === 4 && m >= 1 && m <= 12 && (y > now.getFullYear() || (y === now.getFullYear() && m >= now.getMonth() + 1));
    exp.setCustomValidity(valid ? '' : 'Please enter a valid expiry date.');
  });
  num.setCustomValidity('Please enter a valid card number.'); exp.setCustomValidity('Please enter a valid expiry date.');
  form.addEventListener('input', e => { const f = e.target.closest('.field.invalid'); if (f && e.target.checkValidity()) f.classList.remove('invalid'); });

  const PM_LABEL = { card: 'Card', wallet: 'Apple Pay / Google Pay', bank: 'Bank transfer' };
  form.addEventListener('submit', e => {
    e.preventDefault();
    let ok = true;
    form.querySelectorAll('.field').forEach(f => {
      const el = f.querySelector('input,select,textarea');
      const bad = el && !el.checkValidity();
      f.classList.toggle('invalid', !!bad); if (bad) ok = false;
    });
    if (!ok) { toast('Please check the highlighted fields'); const first = form.querySelector('.invalid input, .invalid select'); first && first.focus(); return; }
    if (!form.elements.terms.checked) { toast('Please accept the terms to continue'); return; }
    const need = Cart.minimums();
    if (need.length) { toast(need[0]); $('[data-min-notice]').scrollIntoView({ block: 'center' }); return; }
    const pm = form.elements.payment_method.value;
    const t = Cart.totals();

    const data = Object.fromEntries(new FormData(form));
    ['terms', 'payment_method', 'card_number', 'card_exp', 'card_cvv'].forEach(k => delete data[k]);
    localStorage.setItem(SAVED, JSON.stringify(data));

    // Front-end preview only: on WordPress this form posts to WooCommerce, which creates the order and takes payment.
    const lines = Cart.lines();
    const order = {
      no: 'MW' + String(Date.now()).slice(-6), placed: Date.now(), email: data.email.toLowerCase(),
      name: `${data.first_name} ${data.last_name}`.trim(), phone: data.phone,
      address: [data.address, data.landmark, data.city, data.state, data.postcode].filter(Boolean).join(', '),
      payment: PM_LABEL[pm], totals: t, deliveryDate: data.delivery_date || null, note: data.note || '',
      items: lines.map(l => ({ id: l.id, name: l.product.name, image: l.product.image, option: l.option, qty: l.qty, price: l.price })),
    };
    const when = order.deliveryDate ? new Date(order.deliveryDate).toLocaleDateString('en-NZ', { day: 'numeric', month: 'long' }) : '1–3 days';

    const btn = form.querySelector('[data-place-order]');
    btn.disabled = true; btn.classList.add('is-loading');
    btn.querySelector('span').textContent = pm === 'wallet' ? 'Confirm on your phone…' : pm === 'card' ? 'Authorising payment…' : 'Placing order…';

    setTimeout(() => {
      Account.addOrder(order);
      Cart.clear();
      $('[data-checkout-title]').textContent = 'Order received';
      root.innerHTML = `
        <div class="order-received woocommerce-order">
          <ol class="checkout-steps"><li class="is-done"><span>1</span>Cart</li><li class="is-done"><span>2</span>Details &amp; payment</li><li class="is-current"><span>3</span>Confirmation</li></ol>
          <div class="seal">${icon('check')}</div>
          <span class="hindi" style="font-size:1.2rem">धन्यवाद!</span>
          <h2>Thank you, ${esc(data.first_name)}. Your order is confirmed.</h2>
          <p style="color:var(--muted)">We’ve sent a confirmation to <b>${esc(data.email)}</b> and will text you on <b>${esc(data.phone)}</b> when it ships.${pm === 'bank' ? ' Our bank details are in the email: we start your order as soon as the payment arrives.' : ''}</p>
          <ul class="order-overview woocommerce-order-overview">
            <li>Order number<strong>${order.no}</strong></li>
            <li>Total<strong>${inr(t.total)}</strong></li>
            <li>Payment<strong>${esc(order.payment)}</strong></li>
            <li>Delivery<strong>${esc(when)}</strong></li>
          </ul>
          <div class="order-received__items">${order.items.map(i => `<div class="review-item"><img src="${i.image}" alt="" width="54" height="54"><div><b>${esc(i.name)}</b><small style="color:var(--muted)">${i.option ? esc(i.option) + ' · ' : ''}× ${i.qty}</small></div><span>${inr(i.price * i.qty)}</span></div>`).join('')}</div>
          <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap">
            <a href="account.html?order=${order.no}#track" class="btn">${icon('box')} Track this order</a>
            <a href="shop.html" class="btn btn--ghost">Continue shopping</a>
          </div>
        </div>`;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, pm === 'bank' ? 700 : 1800);
  });
});
