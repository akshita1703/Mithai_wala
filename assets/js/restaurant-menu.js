/* In-restaurant menu (no prices: they differ a little from store to store).
   Items come from the Mithaiwala Henderson menu and the menu boards in store.
   Dishes can vary by restaurant, so the page asks guests to check in store. */
(() => {
  const MENU = [
    { id: 'thali', name: 'Thali', hindi: 'थाली', img: 'assets/images/menu/thali.jpg', blurb: 'A complete meal on one plate: curries, dal, breads, rice and a sweet.',
      items: ['Rajasthani Banquet', 'Amritsari Banquet', 'Mithai Thali', 'Kids Meal'] },
    { id: 'north', name: 'North Indian', hindi: 'उत्तर भारतीय', img: 'assets/images/menu/chole-bhature.jpg', blurb: 'Punjabi and North Indian favourites.',
      items: ['Chole Bhature', 'Amritsari Kulcha & Chole', 'Chole Kulche', 'Makki Roti & Sarson Saag', 'Pav Bhaji', 'Poori Sabji'] },
    { id: 'south', name: 'South Indian', hindi: 'दक्षिण भारतीय', img: 'assets/images/menu/dosa.jpg', blurb: 'Dosa, idli, vada and uttapam with sambhar and coconut chutney.',
      items: ['Masala Dosa', 'Paneer Dosa', 'Mysore Masala Dosa', 'Chilli Paneer Dosa', 'Plain Dosa', 'Idli Sambhar', 'Vada Sambhar', 'Uttapam'] },
    { id: 'chaat', name: 'Chaat', hindi: 'चाट', img: 'assets/images/menu/chaat.jpg', blurb: 'Street-food chaat: sweet, tangy, spicy and crunchy in every bite.',
      items: ['Pani Puri', 'Raj Kachori', 'Samosa Chaat', 'Aloo Tikki Chaat', 'Papri Chaat', 'Kachori Chaat', 'Dahi Bhalla', 'Bhalla Papdi', 'Bhel Puri', 'Sev Puri', 'Dahi Puri', 'Vada Pav', 'Samosa Pav'] },
    { id: 'snacks', name: 'Snacks', hindi: 'नाश्ता', img: 'assets/images/menu/samosa-pakora.jpg', blurb: 'Hot from the kadhai: samosas, kachoris and pakoras with chutney.',
      items: ['Samosa', 'Paneer Samosa', 'Noodle Samosa', 'Daal Kachori', 'Onion Kachori', 'Pakora', 'Mix Veg Pakora', 'Paneer Pakora', 'Bread Pakora', 'Paneer Cutlet', 'Aloo Bonda', 'Medu Vada', 'Hot Chips', 'Masala Chips'] },
    { id: 'curries', name: 'Curries', hindi: 'सब्ज़ी', img: 'assets/images/menu/naan-curry.jpg', blurb: 'Paneer, dal and vegetable curries, with Rajasthani specials like gatta and kadhi.',
      items: ['Daal Makhani', 'Daal Tadka', 'Rajasthani Kadhi', 'Rajasthani Gatta', 'Shahi Paneer', 'Kadai Paneer', 'Matar Paneer', 'Palak Paneer', 'Malai Kofta', 'Chana Masala', 'Sarson Ka Saag', 'Bhindi Masala', 'Aloo Sabji'] },
    { id: 'tandoor', name: 'Tandoor Se', hindi: 'तंदूर से', blurb: 'Breads baked to order in the tandoor.',
      items: ['Butter Naan', 'Garlic Naan', 'Plain Naan', 'Cheese Naan', 'Cheese & Garlic Naan', 'Tandoori Roti', 'Aloo Kulcha', 'Paneer Kulcha', 'Mix Kulcha'] },
    { id: 'roti', name: 'Roti & Paratha', hindi: 'रोटी और पराठा', blurb: 'Fresh off the tawa, stuffed or plain.',
      items: ['Aloo Paratha', 'Gobi Paratha', 'Paneer Paratha', 'Mix Paratha', 'Onion Paratha', 'Lachha Paratha', 'Plain Paratha', 'Tawa Roti'] },
    { id: 'indo-chinese', name: 'Indo Chinese', hindi: 'इंडो चाइनीज़', img: 'assets/images/menu/indo-chinese.jpg', blurb: 'Desi-style Chinese, a favourite with the whole family.',
      items: ['Veg Chowmein', 'Veg Fried Rice', 'Chilli Paneer', 'Veg Manchurian', 'Gobhi Manchurian', 'Veg Momos', 'Paneer Momos', 'Noodle Burger', 'Veggie Burger'] },
    { id: 'desserts', name: 'Desserts', hindi: 'मिठाई', img: 'assets/images/menu/desserts.jpg', blurb: 'Finish with something sweet, made in our own kitchens.',
      items: ['Gulab Jamun', 'Rasgulla', 'Rasmalai', 'Gajar Halwa', 'Moong Badam Halwa', 'Malai Kulfi', 'Kesar Pista Kulfi', 'Badam Pista Kulfi', 'Mango Kulfi'] },
    { id: 'drinks', name: 'Beverages', hindi: 'पेय', img: 'assets/images/menu/lassi-chai.jpg', blurb: 'Lassi, chai and cold drinks.',
      items: ['Mango Lassi', 'Sweet Lassi', 'Salted Lassi', 'Masala Tea', 'Tea', 'Badam Pista Milk', 'Soft drinks'] },
    { id: 'mithai-boxes', name: 'Mithai Boxes', hindi: 'मिठाई डिब्बा', img: 'assets/images/photos/mithai-gift-box.jpg', blurb: 'Take home a box of fresh sweets from the counter, or order one online.',
      items: ['Assorted Sweets Box', 'Kaju Barfi Box', 'Dry Fruit Jar Box', 'Dry Fruit Box'], link: ['shop.html?cat=gift-boxes', 'Order gift boxes online'] },
  ];

  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const nav = document.querySelector('[data-menu-nav]');
  const body = document.querySelector('[data-menu-body]');
  if (!nav || !body) return;

  nav.innerHTML = MENU.map(c => `<a href="#menu-${c.id}">${esc(c.name)}</a>`).join('');
  body.innerHTML = MENU.map((c, i) => `
    <section class="menu-cat reveal${c.img ? '' : ' menu-cat--plain'}${i % 2 ? ' menu-cat--flip' : ''}" id="menu-${c.id}">
      ${c.img ? `<div class="menu-cat__img"><img src="${c.img}" alt="${esc(c.name)} at Mithaiwala" loading="lazy" width="800" height="800" onerror="this.closest('.menu-cat').classList.add('menu-cat--plain');this.parentNode.remove()"></div>` : ''}
      <div class="menu-cat__body">
        <span class="hindi">${c.hindi}</span>
        <h2>${esc(c.name)}</h2>
        <p>${esc(c.blurb)}</p>
        <ul class="menu-items">${c.items.map(it => `<li>${esc(it)}</li>`).join('')}</ul>
        ${c.link ? `<a class="link-arrow" href="${c.link[0]}">${esc(c.link[1])} <svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg></a>` : ''}
      </div>
    </section>`).join('');

  // Highlight the category in view.
  if ('IntersectionObserver' in window) {
    const links = [...nav.querySelectorAll('a')];
    const io = new IntersectionObserver(es => es.forEach(en => {
      if (!en.isIntersecting) return;
      links.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + en.target.id));
      const act = nav.querySelector('.is-active'); if (act) nav.scrollTo({ left: act.offsetLeft - 20, behavior: 'smooth' });
    }), { rootMargin: '-45% 0px -50% 0px' });
    body.querySelectorAll('.menu-cat').forEach(s => io.observe(s));
    const rv = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('is-in'); rv.unobserve(en.target); } }), { threshold: .08 });
    body.querySelectorAll('.reveal').forEach(s => rv.observe(s));
  } else body.querySelectorAll('.reveal').forEach(s => s.classList.add('is-in'));
})();
