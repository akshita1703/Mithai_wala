/* Single product page. Reads ?id=<product-id>. */
document.addEventListener('mw:ready', () => {
  const { SHOP, DATA, Cart, inr, byId, catOf, defaultOpt, stars, esc, productCard, toast, openPanel, Wish } = window.MW;
  const $ = s => document.querySelector(s);
  const id = new URLSearchParams(location.search).get('id');
  const p = byId(id) || DATA.products[0];
  const cat = catOf(p.category);
  let option = defaultOpt(p) ? defaultOpt(p).label : null;

  document.title = `${p.name} — Mithaiwala`;
  document.querySelector('meta[name=description]').setAttribute('content', p.short);
  $('[data-crumb]').innerHTML = `<a href="index.html">Home</a><span class="sep">✦</span><a href="shop.html">Shop</a><span class="sep">✦</span><a href="shop.html?cat=${cat.slug}">${esc(cat.name)}</a><span class="sep">✦</span>${esc(p.name)}`;
  $('[data-cat]').textContent = cat.name;
  $('[data-title]').textContent = p.name;
  // Ratings only show once a product has real reviews.
  if (p.rating) $('[data-rating]').innerHTML = `<span class="stars">${stars(p.rating)}</span>${p.rating} · <a href="#reviews" data-goto-reviews style="border-bottom:1px dotted var(--gold)">${p.reviews} reviews</a>`;
  else $('[data-rating]').hidden = true;
  $('[data-short]').textContent = p.short;
  const wishBtn = $('[data-product-wish]'); wishBtn.dataset.wish = p.id;
  wishBtn.classList.toggle('is-on', Wish.has(p.id)); wishBtn.querySelector('[data-wish-label]').textContent = Wish.has(p.id) ? 'Saved to wishlist' : 'Add to wishlist';

  // Gallery: product shot + category shot (replace with real photo angles later).
  const shots = [...new Set([p.image, ...(p.gallery || []), catOf(p.category).image, p.illustration].filter(Boolean))];
  const main = $('[data-main-img]');
  const setShot = i => {
    main.src = shots[i]; main.alt = p.name;
    document.querySelectorAll('[data-thumbs] button').forEach((b, j) => b.classList.toggle('is-active', i === j));
  };
  $('[data-thumbs]').innerHTML = shots.map((s, i) => `<button type="button" aria-label="View image ${i + 1}"><img src="${s}" alt=""></button>`).join('');
  document.querySelectorAll('[data-thumbs] button').forEach((b, i) => b.addEventListener('click', () => setShot(i)));
  setShot(0);
  const zoom = $('[data-zoom]');
  zoom.addEventListener('mousemove', e => {
    const r = zoom.getBoundingClientRect();
    main.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
  });

  // Price + variations
  const price = () => {
    const unit = p.options ? p.options.values.find(v => v.label === option).price : p.price;
    $('[data-price]').innerHTML = `${inr(unit)}${option ? `<small> / ${esc(option)}</small>` : ''}${p.perKg ? `<small style="display:block;margin-top:4px">${inr(p.perKg)} per kg</small>` : ''}`;
  };
  if (p.options) {
    $('[data-variations]').innerHTML = `<label>${p.options.label}: <b data-opt-label style="color:var(--maroon)">${esc(option)}</b></label>
      <div style="display:flex;gap:8px;flex-wrap:wrap">${p.options.values.map(v => `<button type="button" class="chip ${v.label === option ? 'is-active' : ''}" data-variant="${esc(v.label)}">${esc(v.label)}</button>`).join('')}</div>`;
    document.querySelectorAll('[data-variant]').forEach(b => b.addEventListener('click', () => {
      option = b.dataset.variant;
      document.querySelectorAll('[data-variant]').forEach(x => x.classList.toggle('is-active', x === b));
      $('[data-opt-label]').textContent = option; price();
    }));
  }
  price();

  // Delivery minimums for sweets and namkeen.
  const mins = SHOP.sweetCats.includes(p.category) ? `Minimum ${SHOP.minSweetsKg} kg of sweets per delivery order.` : p.category === 'namkeen' ? `Minimum ${SHOP.minNamkeenPacks} packets of namkeen per delivery order.` : '';
  const stock = document.querySelector('.stock-note');
  if (p.storeOnly) {
    // Kulfi: sold in store only, so no cart buttons or delivery check.
    document.querySelectorAll('.cart-row, [data-buy-now], [data-pincode]').forEach(el => { el.hidden = true; el.style.display = 'none'; });
    if (stock) stock.outerHTML = '<div class="store-only-box"><b>Available in store only</b><p>Kulfi cannot be delivered. Pick some up at any of our 10 restaurants.</p><a class="btn" href="restaurants.html">Find a restaurant</a></div>';
  } else if (stock) stock.insertAdjacentHTML('afterend', `<p class="form-note min-note">${mins ? `<b>${mins}</b> ` : ''}${SHOP.damageNote}</p>`);

  // Quantity + add to cart
  const qty = $('[data-qty]');
  document.querySelectorAll('[data-q]').forEach(b => b.addEventListener('click', () => { qty.value = Math.max(1, Math.min(99, (+qty.value || 1) + (+b.dataset.q))); }));
  const add = () => { Cart.add(p.id, option, Math.max(1, +qty.value || 1)); };
  $('[data-cart-form]').addEventListener('submit', e => {
    e.preventDefault(); if (p.storeOnly) return; add();
    toast(`${qty.value} × ${p.name}${option ? ' (' + option + ')' : ''} added to your cart`, true);
    setTimeout(() => openPanel('.drawer'), 350);
  });
  $('[data-buy-now]').addEventListener('click', () => { add(); location.href = 'checkout.html'; });

  // Postcode check (demo rule, confirm real courier times with the client): faster near our restaurants in Auckland, Hamilton and Tauranga, a little longer elsewhere in NZ.
  $('[data-pincode]').addEventListener('submit', e => {
    e.preventDefault();
    const v = e.target.querySelector('input').value.trim(), msg = $('[data-pin-msg]');
    if (!/^\d{4}$/.test(v)) { msg.className = 'pincode-msg err'; msg.textContent = 'Please enter a valid 4-digit NZ postcode.'; return; }
    const n = +v;
    const local = (n >= 600 && n <= 2699) || (n >= 3200 && n <= 3288) || (n >= 3110 && n <= 3119);
    const d = new Date(); d.setDate(d.getDate() + (local ? 1 : 3));
    msg.className = 'pincode-msg ok';
    msg.textContent = `✓ We deliver to ${v}. Estimated arrival ${d.toLocaleDateString('en-NZ', { weekday: 'short', day: 'numeric', month: 'short' })}.`;
  });

  if (p.category === 'namkeen') { const perk = document.querySelector('.product-perks div'); if (perk) perk.lastChild.textContent = 'Made fresh in NZ'; }
  $('[data-meta]').innerHTML = `<span><b>SKU:</b> MW-${p.id.toUpperCase()}</span><span><b>Category:</b> <a href="shop.html?cat=${cat.slug}">${esc(cat.name)}</a></span><span><b>Shelf life:</b> ${esc(p.shelfLife)}</span>`;

  // Tabs
  $('[data-tab-panel=desc]').innerHTML = `<p style="font-size:1.1rem">${esc(p.short)}</p><p>${esc(p.description)}</p>${p.category === 'gift-boxes' ? '<p class="gift-more"><strong>More gift options and boxes are available in store.</strong> <a href="about.html#contact">Contact us</a> for more options.</p>' : ''}<p>Packed with care to travel anywhere in New Zealand, so you can enjoy Mithaiwala even if there is no restaurant near you.</p>`;
  $('[data-tab-panel=info]').innerHTML = `<table class="spec-table">
    <tr><th>Made with</th><td>${{ 'ladoo': 'Gram flour / boondi / wholewheat, NZ ghee, sugar, nuts', 'barfi': 'NZ milk / khoya, sugar, NZ ghee, nuts', 'bengali': 'NZ milk (chhena / khoya), flour, sugar', 'dry-fruit': 'Cashews / almonds / figs, sugar, NZ ghee', 'peda-halwa': 'NZ milk / khoya, sugar, NZ ghee, nuts', 'namkeen': 'Flours, pulses or nuts, oil, spices', 'kulfi': 'NZ milk, sugar, cardamom, saffron, pistachio', 'gift-boxes': 'Assorted sweets' }[p.category]} <small style="display:block;color:var(--muted)">Ask us for full ingredients and allergens.</small></td></tr>
    <tr><th>Shelf life</th><td>${esc(p.shelfLife)}</td></tr>
    <tr><th>Storage</th><td>${p.category === 'kulfi' ? 'Keep frozen. Rest for 2–3 minutes before serving.' : p.category === 'bengali' ? 'Keep refrigerated. Bring to room temperature before serving.' : 'Store in a cool, dry place in an airtight box.'}</td></tr>
    <tr><th>Dietary</th><td>100% vegetarian · made in a kitchen that uses dairy, nuts and gluten</td></tr>
    <tr><th>Packed in</th><td>${p.category === 'kulfi' ? 'Individually wrapped kulfi sticks in an insulated box with ice packs' : 'Sealed food-grade packaging'}</td></tr></table>`;
  $('[data-reviews-label]').textContent = p.reviews ? `Reviews (${p.reviews})` : 'Reviews';
  $('[data-tab-panel=reviews]').innerHTML = `<p style="font:500 1.5rem/1.2 var(--f-display);color:var(--maroon)">No reviews yet</p><p>Tried our ${esc(p.name)}? We would love to hear what you think. Message us on <a href="${window.MW.SHOP.facebook}" style="border-bottom:1px dotted var(--gold)">Facebook</a> or email <a href="mailto:${window.MW.SHOP.email}" style="border-bottom:1px dotted var(--gold)">${window.MW.SHOP.email}</a>.</p>`;
  document.querySelectorAll('[data-tab-btn]').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('[data-tab-btn]').forEach(x => x.classList.toggle('is-active', x === b));
    document.querySelectorAll('[data-tab-panel]').forEach(x => x.classList.toggle('is-active', x.dataset.tabPanel === b.dataset.tabBtn));
  }));
  document.addEventListener('click', e => {
    if (e.target.closest('[data-goto-reviews]')) {
      e.preventDefault(); document.querySelector('[data-tab-btn=reviews]').click();
      document.querySelector('.woocommerce-tabs').scrollIntoView({ behavior: 'smooth' });
    }
  });

  // Related: same category first, then featured.
  const related = [...DATA.products.filter(x => x.category === p.category && x.id !== p.id), ...DATA.products.filter(x => x.featured && x.category !== p.category)].slice(0, 4);
  $('[data-related]').innerHTML = related.map(productCard).join('');
});
