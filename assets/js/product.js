/* Single product page. Reads ?id=<product-id>. */
document.addEventListener('mw:ready', () => {
  const { DATA, Cart, inr, byId, catOf, defaultOpt, stars, esc, productCard, toast, openPanel, Wish } = window.MW;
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
  $('[data-rating]').innerHTML = `<span class="stars">${stars(p.rating)}</span>${p.rating} · <a href="#reviews" data-goto-reviews style="border-bottom:1px dotted var(--gold)">${p.reviews} reviews</a>`;
  $('[data-short]').textContent = p.short;
  const wishBtn = $('[data-product-wish]'); wishBtn.dataset.wish = p.id;
  wishBtn.classList.toggle('is-on', Wish.has(p.id)); wishBtn.querySelector('[data-wish-label]').textContent = Wish.has(p.id) ? 'Saved to wishlist' : 'Add to wishlist';

  // Gallery: product shot + category shot (replace with real photo angles later).
  const shots = [...new Set([p.image, catOf(p.category).image, p.illustration].filter(Boolean))];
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
    $('[data-price]').innerHTML = `${inr(unit)}${option ? `<small> / ${esc(option)}</small>` : ''}`;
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

  // Quantity + add to cart
  const qty = $('[data-qty]');
  document.querySelectorAll('[data-q]').forEach(b => b.addEventListener('click', () => { qty.value = Math.max(1, Math.min(99, (+qty.value || 1) + (+b.dataset.q))); }));
  const add = () => { Cart.add(p.id, option, Math.max(1, +qty.value || 1)); };
  $('[data-cart-form]').addEventListener('submit', e => {
    e.preventDefault(); add();
    toast(`${qty.value} × ${p.name}${option ? ' (' + option + ')' : ''} added to your cart`, true);
    setTimeout(() => openPanel('.drawer'), 350);
  });
  $('[data-buy-now]').addEventListener('click', () => { add(); location.href = 'checkout.html'; });

  // Pincode (demo rule: any valid 6-digit Indian pincode)
  $('[data-pincode]').addEventListener('submit', e => {
    e.preventDefault();
    const v = e.target.querySelector('input').value.trim(), msg = $('[data-pin-msg]');
    if (!/^[1-9]\d{5}$/.test(v)) { msg.className = 'pincode-msg err'; msg.textContent = 'Please enter a valid 6-digit pincode.'; return; }
    const local = v.startsWith('30');
    const d = new Date(); d.setDate(d.getDate() + (local ? 0 : 2));
    msg.className = 'pincode-msg ok';
    msg.textContent = local ? '✓ Same-day delivery available — order before 3 PM.' : `✓ Delivers by ${d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}.`;
  });

  $('[data-meta]').innerHTML = `<span><b>SKU:</b> MW-${p.id.toUpperCase()}</span><span><b>Category:</b> <a href="shop.html?cat=${cat.slug}">${esc(cat.name)}</a></span><span><b>Shelf life:</b> ${esc(p.shelfLife)}</span>`;

  // Tabs
  $('[data-tab-panel=desc]').innerHTML = `<p style="font-size:1.1rem">${esc(p.short)}</p><p>${esc(p.description)}</p><p>Every order is packed in a food-grade inner tray and our signature maroon box, sealed with a wax-style sticker. Perfect for gifting as it is.</p>`;
  $('[data-tab-panel=info]').innerHTML = `<table class="spec-table">
    <tr><th>Made with</th><td>${{ 'classic-mithai': 'Gram flour / khoya, A2 cow ghee, sugar, cardamom, saffron', 'dry-fruit': 'Cashew / pistachio, khoya, sugar, saffron, edible silver leaf', 'bengali': 'Fresh chhena / khoya, sugar, cardamom, rose water', 'sugar-free': 'Dates, figs, almonds, cashews, ghee — no refined sugar', 'namkeen': 'Moth bean / cashew, groundnut oil, house spice blend', 'gift-hampers': 'Assorted — see the card inside each box' }[p.category]}</td></tr>
    <tr><th>Shelf life</th><td>${esc(p.shelfLife)}</td></tr>
    <tr><th>Storage</th><td>${p.category === 'bengali' ? 'Keep refrigerated. Bring to room temperature before serving.' : 'Store in a cool, dry place in an airtight box.'}</td></tr>
    <tr><th>Dietary</th><td>100% vegetarian${p.category === 'sugar-free' ? ' · no added sugar' : ''} · contains dairy &amp; nuts</td></tr>
    <tr><th>Packed in</th><td>Food-grade tray inside a recyclable rigid box</td></tr></table>`;
  $('[data-reviews-label]').textContent = `Reviews (${p.reviews})`;
  $('[data-tab-panel=reviews]').innerHTML = `
    <p style="font:600 2.6rem/1 var(--f-display);color:var(--maroon);margin-bottom:4px">${p.rating}<span style="font-size:1.2rem;color:var(--muted)"> / 5</span></p>
    <p class="star-rating"><span class="stars">${stars(p.rating)}</span>Based on ${p.reviews} verified orders</p>
    <div class="comment"><strong>Meera J.</strong> <span class="stars" style="color:var(--gold)">★★★★★</span><p>Fresh, perfectly sweet and beautifully packed. Arrived the very next morning.</p></div>
    <div class="comment"><strong>Arjun T.</strong> <span class="stars" style="color:var(--gold)">★★★★★</span><p>You can actually taste the ghee. My parents asked me to reorder before the box was even finished.</p></div>`;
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
