/* Mithaiwala restaurants: store list, live Google Maps and Google reviews.
   Addresses, phone numbers, ratings and review counts were read from each store's
   public Google Business Profile on 16 Dec 2026. Ratings change over time: refresh
   them before launch, or set SHOW_RATINGS to false to hide the star ratings.
   Testimonials are short, unedited excerpts of real 5-star Google reviews, credited
   to the reviewer's first name and initial and linked to that store's Google reviews. */
(() => {
  const SHOW_RATINGS = true;
  const RATINGS_AS_OF = 'December 2026';

  const STORES = [
    { id: 'k-road', city: 'Auckland', name: 'K Road', area: 'Auckland CBD', gname: 'Mithaiwala K ROAD', address: '256 Karangahape Road, Auckland CBD, Auckland 1010', phone: '+64 9 379 7722', rating: 3.8, reviews: 593 },
    { id: 'sandringham', city: 'Auckland', name: 'Sandringham', area: 'Sandringham Road', gname: 'Mithaiwala Indian Vegetarian Restaurant', address: '685 Sandringham Road, Wesley, Auckland 1041', phone: '+64 9 620 0117', rating: 3.5, reviews: 1269 },
    { id: 'north-shore', city: 'Auckland', name: 'North Shore', area: 'Glenfield', gname: 'Mithaiwala North Shore', address: '75 Porana Road, Glenfield, Auckland 0627', phone: '+64 9 443 8288', rating: 4.2, reviews: 165 },
    { id: 'henderson', city: 'Auckland', name: 'Henderson', area: 'West Auckland', gname: 'Mithaiwala Henderson', address: '7/254 Lincoln Road, Henderson, Auckland 0610', phone: '+64 9 948 0670', rating: 4.0, reviews: 157, order: 'https://appstation.co.nz/mithiawala-henderson' },
    { id: 'flat-bush', city: 'Auckland', name: 'Flat Bush', area: 'Chapel Road', gname: 'Mithaiwala Chapel Road', address: '136 Chapel Road, Flat Bush, Auckland 2016', phone: '+64 9 271 0190', rating: 4.5, reviews: 156 },
    { id: 'manurewa', city: 'Auckland', name: 'Manurewa', area: 'South Auckland', gname: 'Mithaiwala Manurewa', address: '159 Great South Road, Manurewa, Auckland 2102', phone: '+64 9 267 5202', rating: 3.6, reviews: 975 },
    { id: 'papakura', city: 'Auckland', name: 'Papakura', area: 'South Auckland', gname: 'Mithaiwala Papakura', address: '223 Great South Road, Papakura, Auckland 2110', phone: '+64 9 558 5493', rating: 3.8, reviews: 218 },
    { id: 'frankton', city: 'Hamilton', name: 'Frankton', area: 'Hamilton West', gname: 'Mithaiwala Frankton, Hamilton', address: '85C Greenwood Street, Frankton, Hamilton 3204', phone: '+64 7 847 5671', rating: 3.9, reviews: 1192 },
    { id: 'five-cross-roads', city: 'Hamilton', name: 'Five Cross Roads', area: 'Enderley', gname: 'Mithaiwala Five Cross Roads', address: '8/12 Fifth Avenue, Enderley, Hamilton 3214', phone: '+64 7 560 1188', rating: 4.2, reviews: 261 },
    { id: 'tauranga', city: 'Tauranga', name: 'Tauranga', area: 'Greerton', gname: 'Mithaiwala Tauranga', address: '198 Chadwick Road, Greerton, Tauranga 3112', phone: '+64 7 571 0196', rating: 4.1, reviews: 171 },
  ];

  const REVIEWS = [
    { store: 'henderson', who: 'Manjit S.', text: 'We ordered food for 30 people, and there was more than enough for everyone. The food was delicious, fresh and prepared with great care.' },
    { store: 'tauranga', who: 'Harpreet S.', text: 'The Indian sweets were incredibly fresh and delicious, and you can really taste the quality.' },
    { store: 'frankton', who: 'Lixin K.', text: 'The Chole Bhature and Aloo Tikki Chaat were delicious and made with fresh ingredients. The sweet treats are the real highlight.' },
    { store: 'north-shore', who: 'Martina B.', text: 'The food was incredibly delicious and had that authentic taste that’s often hard to find.' },
    { store: 'five-cross-roads', who: 'Mushtaq S.', text: 'I almost tried all Mithaiwala stores in Auckland, Hamilton & Tauranga. I’m regular customer from last 20 years.' },
    { store: 'flat-bush', who: 'Preeti P.', text: 'We tried the jalebi, bread pakora, kachori and Amritsari kulcha, noodles and everything was delicious. Their mithai is also very good.' },
    { store: 'tauranga', who: 'MonuDhimaan NZ', text: 'Their display is packed with a fantastic variety of sweets that taste incredibly fresh every single time.' },
    { store: 'henderson', who: 'Radhika M.', text: 'We visited Mithaiwala Henderson and had the aloo tikki chaat, masala chai and some sweets. Everything was fresh and delicious, and the service was quick.' },
    { store: 'north-shore', who: 'Chrisys Corner', text: 'Their menu has such a wide variety from curries to snacks! You will never get bored.' },
    { store: 'frankton', who: 'Eranga D.', text: 'The food here is insanely good. The naan, curries, starters, and sweets were all delicious.' },
    { store: 'flat-bush', who: 'Raman U.', text: 'I tried their buttermilk, and it was absolutely awesome—fresh, refreshing, and full of flavour.' },
    { store: 'five-cross-roads', who: 'Sidharth D.', text: 'A fantastic place for authentic Indian food, delicious sweets, and traditional Indian snacks.' },
    { store: 'tauranga', who: 'DV N.', text: 'We wanted to try dosa (tosai), and this restaurant is one of the few places that serves it. We also ordered idli, which was excellent.' },
  ];

  const enc = encodeURIComponent;
  const q = s => enc(`${s.gname}, ${s.address}, New Zealand`);
  const link = {
    embed: s => `https://maps.google.com/maps?q=${q(s)}&z=15&output=embed`,
    reviews: s => `https://www.google.com/maps/search/?api=1&query=${q(s)}`,
    directions: s => `https://www.google.com/maps/dir/?api=1&destination=${q(s)}`,
    tel: s => 'tel:' + s.phone.replace(/\s/g, ''),
  };
  const byId = id => STORES.find(s => s.id === id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const totalReviews = STORES.reduce((n, s) => n + s.reviews, 0);

  const G = '<svg class="g-logo" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.3l7.9 6.2C12.4 13.7 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.8c4.3-4 6.9-9.9 6.9-17.2z"/><path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.2C.9 16.6 0 20.2 0 24s.9 7.4 2.6 10.8l7.9-6.2z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.8c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.2-13.5-10l-7.9 6.2C6.6 42.6 14.6 48 24 48z"/></svg>';
  const starRow = r => {
    let out = '';
    for (let i = 1; i <= 5; i++) out += `<span class="gstar${r >= i ? ' is-full' : r >= i - .5 ? ' is-half' : ''}">★</span>`;
    return `<span class="gstars" aria-hidden="true">${out}</span>`;
  };
  const rating = s => SHOW_RATINGS
    ? `<a class="g-rating" href="${link.reviews(s)}" target="_blank" rel="noopener">${G}<b>${s.rating.toFixed(1)}</b>${starRow(s.rating)}<span>${s.reviews.toLocaleString('en-NZ')} Google reviews</span></a>`
    : `<a class="g-rating" href="${link.reviews(s)}" target="_blank" rel="noopener">${G}<span>Read our Google reviews</span></a>`;

  function reviewCard(r) {
    const s = byId(r.store);
    return `<figure class="g-review reveal">
      <div class="g-review__top">${G}<span class="gstars" aria-label="5 out of 5 stars">★★★★★</span></div>
      <blockquote>“${esc(r.text)}”</blockquote>
      <figcaption><b>${esc(r.who)}</b><span>Google review · <a href="${link.reviews(s)}" target="_blank" rel="noopener">Mithaiwala ${esc(s.name)}</a></span></figcaption>
    </figure>`;
  }

  function storeCard(s, i) {
    const quotes = REVIEWS.filter(r => r.store === s.id).slice(0, 1);
    return `<article class="store reveal${i % 2 ? ' store--flip' : ''}" id="${s.id}" data-city="${s.city}">
      <div class="store__map">
        <iframe title="Map of Mithaiwala ${esc(s.name)}" src="${link.embed(s)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>
      </div>
      <div class="store__info">
        <span class="eyebrow">${esc(s.city)} · ${esc(s.area)}</span>
        <h3>Mithaiwala ${esc(s.name)}</h3>
        ${rating(s)}
        <ul class="store__facts">
          <li><svg class="icon" aria-hidden="true"><use href="#i-pin"/></svg><span>${esc(s.address)}</span></li>
          <li><svg class="icon" aria-hidden="true"><use href="#i-phone"/></svg><a href="${link.tel(s)}">${esc(s.phone)}</a></li>
          <li><svg class="icon" aria-hidden="true"><use href="#i-clock"/></svg><span>Sweets, namkeen and meals. <a href="${link.reviews(s)}" target="_blank" rel="noopener">See today’s opening hours on Google</a></span></li>
        </ul>
        ${quotes.map(r => `<blockquote class="store__quote">“${esc(r.text)}”<cite>${esc(r.who)}, Google review</cite></blockquote>`).join('')}
        <div class="store__actions">
          <a class="btn" href="${link.directions(s)}" target="_blank" rel="noopener">Get directions</a>
          <a class="btn btn--ghost" href="${link.tel(s)}">Call the store</a>
          ${s.order ? `<a class="btn btn--ghost" href="${s.order}" target="_blank" rel="noopener">Order online</a>` : ''}
        </div>
      </div>
    </article>`;
  }

  function renderStores(root) {
    const cities = ['All', 'Auckland', 'Hamilton', 'Tauranga'];
    const tabs = root.querySelector('[data-store-tabs]');
    const list = root.querySelector('[data-store-list]');
    tabs.innerHTML = cities.map(c => {
      const n = c === 'All' ? STORES.length : STORES.filter(s => s.city === c).length;
      return `<button type="button" data-city-tab="${c}" class="${c === 'All' ? 'is-active' : ''}">${c}<span>${n}</span></button>`;
    }).join('');
    list.innerHTML = STORES.map(storeCard).join('');
    tabs.addEventListener('click', e => {
      const b = e.target.closest('[data-city-tab]'); if (!b) return;
      tabs.querySelectorAll('button').forEach(x => x.classList.toggle('is-active', x === b));
      const c = b.dataset.cityTab;
      list.querySelectorAll('.store').forEach(el => { el.hidden = c !== 'All' && el.dataset.city !== c; });
    });
    const jump = root.querySelector('[data-store-jump]');
    if (jump) jump.innerHTML = STORES.map(s => `<li><a href="#${s.id}"><b>${esc(s.name)}</b><span>${esc(s.city)}</span></a></li>`).join('');
  }

  function renderSummary(el) {
    el.innerHTML = `${G}<div><b>${totalReviews.toLocaleString('en-NZ')}+ Google reviews</b><span>across our 10 restaurants in Auckland, Hamilton &amp; Tauranga</span></div>`;
  }

  function renderReviews(el) {
    const n = +el.dataset.reviews || REVIEWS.length;
    el.innerHTML = REVIEWS.slice(0, n).map(reviewCard).join('');
  }

  function renderBigMap(el) {
    // One large live map with a store picker. Picking a store swaps the map.
    el.innerHTML = `<div class="bigmap__frame"><iframe title="Map of Mithaiwala restaurants" src="${link.embed(STORES[0])}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen data-bigmap-frame></iframe></div>
      <div class="bigmap__list">${['Auckland', 'Hamilton', 'Tauranga'].map(c => `<p class="bigmap__city">${c}</p><ul>${STORES.filter(s => s.city === c).map(s => `<li><button type="button" data-bigmap="${s.id}" class="${s === STORES[0] ? 'is-active' : ''}"><b>${esc(s.name)}</b><span>${esc(s.address.split(',').slice(0, 2).join(','))}</span></button></li>`).join('')}</ul>`).join('')}</div>`;
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-bigmap]'); if (!b) return;
      el.querySelectorAll('[data-bigmap]').forEach(x => x.classList.toggle('is-active', x === b));
      el.querySelector('[data-bigmap-frame]').src = link.embed(byId(b.dataset.bigmap));
    });
  }

  document.querySelectorAll('[data-stores]').forEach(renderStores);
  document.querySelectorAll('[data-review-summary]').forEach(renderSummary);
  document.querySelectorAll('[data-reviews]').forEach(renderReviews);
  document.querySelectorAll('[data-bigmap-root]').forEach(renderBigMap);
  document.querySelectorAll('[data-ratings-asof]').forEach(el => { el.textContent = RATINGS_AS_OF; });
  window.MW_STORES = STORES;
  // Fade in the cards added above (main.js only watches what was on the page at load).
  const fresh = document.querySelectorAll('.store.reveal, .g-review.reveal');
  if (!('IntersectionObserver' in window)) fresh.forEach(el => el.classList.add('is-in'));
  else { const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } }), { threshold: .08 }); fresh.forEach(el => io.observe(el)); }
})();
