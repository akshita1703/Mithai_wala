# Mithaiwala: Sweet Shop Storefront

A static, WooCommerce-style storefront for a mithai shop: home, shop, product, cart, checkout and about/contact pages.

## Run it
Open `index.html` in a browser. No build step is needed.
(For the best results use a local server, for example the VS Code "Live Server" extension.)

## Folder structure
```
index.html          Home
shop.html           Shop archive (filters, sorting, ?cat=slug, ?q=search)
product.html        Single product (?id=product-id)
cart.html           Cart (quantities, coupons, totals)
checkout.html       Checkout (card / Apple Pay & Google Pay / bank transfer) + order-received screen
account.html        Sign in / register, orders, order tracking, address
wishlist.html       Saved items
policies.html       Shipping, refunds, privacy, terms (template text: review before launch)
about.html          Our story + contact (#contact)
catering.html       Catering, bulk & gift orders, private parties + enquiry form
assets/
  css/style.css     All styles (WooCommerce class names)
  js/main.js        Header/footer, cart store, mini-cart, product cards
  js/products.js    Product + category data (generated)
  js/shop.js        Shop filters
  js/product.js     Product page
  js/cart.js        Cart + checkout
  js/account.js     My account + order tracking
  images/shop/      The client's original shop photos, sorted by subject
  images/photos/    Web-sized crops of those photos used on the site
  images/client/    Facebook video covers and community photos (see README.txt there)
  images/brand/     Mithaiwala logo: vector SVG (traced from the client PNG), HD PNG, original, app icons
  images/catalogue/ One enhanced 1200×1200 image per product, by category
  images/           favicon, products/ and categories/ (drawn fallbacks)
  data/woocommerce-products.csv   Ready-to-import WooCommerce products
tools/generate-assets.js          Rebuilds images, products.js and CSV
```

## Editing products
Products and per-kg prices come from the shop's price board (`assets/images/shop/menus/price-board-sweets-namkeen.jpg`).
Edit the product list in `tools/generate-assets.js`, then run:
```
node tools/generate-assets.js
```
Sweets and namkeen sell by weight: 250 g, 500 g and 1 kg are worked out from the per-kg price.

## Client photos and videos
See `assets/images/client/README.txt` for the file names of the kitchen-video covers and community photos, and where to add the Facebook links.

## Images
Every photo on the site is a real Mithaiwala photo supplied by the client. No stock photos.
- **Originals** (`assets/images/shop/`): sorted into `sweets/`, `namkeen/`, `gift-boxes/`, `restaurant/`, `restaurant-food/` and `menus/`.
- **Plated product photos**: each product photo in `assets/images/photos/<id>.jpg` is a tight round crop of the real product set in a brass-rimmed plate on a cream backdrop, so the shop shelf behind it disappears. The plain crops are kept in `assets/images/catalogue/`.
- **Shop gallery** (home page, "A look around our shop"): full, uncropped photos straight from `assets/images/shop/`; click to enlarge. Portrait photos (9:16) take three rows, landscape (16:9) one.
- **Web crops** (`assets/images/photos/`): cropped from the originals. Product photos are named after the product id
  (for example `kaju-barfi.jpg`, square, about 800-1000 px) and category photos are `cat-<slug>.jpg` (4:5 portrait).
- **Products without a photo** show a drawn illustration from `assets/images/products/`. To add a photo, save it as
  `assets/images/photos/<product-id>.jpg` and run `node tools/generate-assets.js`.
- **Logo** (`assets/images/brand/mithaiwala-logo.svg`): used in the header, footer and Our Story page. The favicon is the
  "M" from the same logo. These files are not generated, so the generator never overwrites them.
- **Product catalogue** (`deliverables/product-catalogue/`): HTML, PDF and CSV listing every product found in the photos,
  its source photo, and whether its name still needs the client's confirmation.

## Fonts
Gambetta (headings) and Switzer (body) from Fontshare, free for commercial use. Hindi lines use Tiro Devanagari Hindi (Google Fonts).
To change them, edit the font links in each page head and `--f-display` / `--f-body` in `style.css`.

## Shop details
Shop name, phone, address, free-delivery limit and coupon codes are at the top of `assets/js/main.js` (`SHOP`).
Demo coupons: `MITHAI10` (10% off) and `FESTIVE20` ($20 off above $150). Prices are in NZ dollars.

## Moving to WooCommerce
1. Install WordPress + WooCommerce.
2. Products › Import › upload `assets/data/woocommerce-products.csv`
   (variable products with 250 g / 500 g / 1 kg weights are included; replace YOUR-DOMAIN image URLs first).
3. The markup uses WooCommerce class names (`ul.products li.product`, `.shop_table`, `.cart_totals`,
   `#order_review`, `.woocommerce-breadcrumb`), so `style.css` can be enqueued in a child theme.
The cart, wishlist, accounts, orders and checkout here run in the browser only (saved in localStorage); payments are simulated and the checkout says so. Real orders and payments (UPI, Razorpay and so on) are handled by WooCommerce once it is installed.
