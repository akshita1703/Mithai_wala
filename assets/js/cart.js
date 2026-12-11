/* Cart page + checkout page. Both share the cart store from main.js. */
document.addEventListener('mw:ready', () => {
  const { Cart, inr, esc, icon, SHOP, toast, catOf } = window.MW;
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
          <p class="form-note">Try <b>MITHAI10</b> for 10% off, or <b>FESTIVE200</b> on orders above ₹1,500.</p>
        </form>
        <div class="cart-collaterals"><div class="cart_totals">
          <h2>Cart totals</h2>
          ${t.sub < SHOP.freeShipAt ? `<p class="form-note" style="text-align:center">Add <b>${inr(SHOP.freeShipAt - t.sub)}</b> more for free delivery.</p>` : ''}
          <table class="totals-table">${totalsRows(t)}</table>
          <a href="checkout.html" class="btn btn--block checkout-button">Proceed to checkout ${icon('arrow')}</a>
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
    return true;
  }
  if (!renderReview()) return;
  document.addEventListener('cart:change', renderReview);

  // Restore saved details, set delivery date minimum.
  try { const s = JSON.parse(localStorage.getItem(SAVED)); if (s) Object.entries(s).forEach(([k, v]) => { if (form.elements[k] && form.elements[k].type !== 'checkbox') form.elements[k].value = v; }); } catch (e) { /* ignore */ }
  const dd = form.elements.delivery_date; const today = new Date(); dd.min = today.toISOString().slice(0, 10);

  form.querySelectorAll('.wc_payment_methods input').forEach(r => r.addEventListener('change', () => {
    form.querySelectorAll('.wc_payment_methods li').forEach(li => li.classList.toggle('is-active', li.contains(r) && r.checked));
  }));

  form.addEventListener('submit', e => {
    e.preventDefault();
    let ok = true;
    form.querySelectorAll('.field').forEach(f => {
      const el = f.querySelector('input,select,textarea');
      const bad = el && !el.checkValidity();
      f.classList.toggle('invalid', !!bad); if (bad) ok = false;
    });
    if (!form.elements.terms.checked) { toast('Please accept the terms to continue'); return; }
    if (!ok) { toast('Please check the highlighted fields'); const first = form.querySelector('.invalid input, .invalid select'); first && first.focus(); return; }
    const pm = form.elements.payment_method.value;
    const t = Cart.totals();
    if (pm === 'cod' && t.total > 5000) { toast('Cash on delivery is available up to ₹5,000'); return; }

    const data = Object.fromEntries(new FormData(form));
    delete data.terms; delete data.payment_method;
    localStorage.setItem(SAVED, JSON.stringify(data));

    // Front-end preview only: on WordPress this form posts to WooCommerce, which creates the order and takes payment.
    const orderNo = 'MW' + String(Date.now()).slice(-6);
    const when = data.delivery_date ? new Date(data.delivery_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long' }) : 'within 1–3 days';
    Cart.clear();
    $('[data-checkout-title]').textContent = 'Order received';
    root.innerHTML = `
      <div class="order-received woocommerce-order">
        <div class="seal">${icon('check')}</div>
        <span class="hindi" style="font-size:1.2rem">धन्यवाद!</span>
        <h2>Thank you, ${esc(data.first_name)}. Your mithai is on its way to the kadhai.</h2>
        <p style="color:var(--muted)">We’ve sent a confirmation to <b>${esc(data.email)}</b> and will WhatsApp you on <b>${esc(data.phone)}</b> when it ships.</p>
        <ul class="order-overview woocommerce-order-overview">
          <li>Order number<strong>${orderNo}</strong></li>
          <li>Total<strong>${inr(t.total)}</strong></li>
          <li>Delivery<strong>${esc(when)}</strong></li>
        </ul>
        <a href="shop.html" class="btn">Continue shopping</a>
      </div>`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
});
