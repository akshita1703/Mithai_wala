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
checkout.html       Checkout (UPI / card / COD) + order-received screen
account.html        Sign in / register, orders, order tracking, address
wishlist.html       Saved items
policies.html       Shipping, refunds, privacy, terms (template text: review before launch)
about.html          Our story + contact (#contact)
assets/
  css/style.css     All styles (WooCommerce class names)
  js/main.js        Header/footer, cart store, mini-cart, product cards
  js/products.js    Product + category data (generated)
  js/shop.js        Shop filters
  js/product.js     Product page
  js/cart.js        Cart + checkout
  js/account.js     My account + order tracking
  images/           logo, favicon, products/, categories/, moments/, banners/
  data/woocommerce-products.csv   Ready-to-import WooCommerce products
tools/generate-assets.js          Rebuilds images, products.js and CSV
```

## Editing products
Edit the product list in `tools/generate-assets.js`, then run:
```
node tools/generate-assets.js
```

## Images
- **Photos** (`assets/images/photos/`): real photos from Wikimedia Commons, all under free licences (CC0, CC BY or CC BY-SA).
  Most CC licences require attribution. Keep `credits.html` (linked in the footer) published while these photos are in use.
  Full details: `assets/images/photos/CREDITS.md`.
- **Illustrations** (`assets/images/products|categories|moments|banners`): drawn SVGs, used as fallbacks and as the third gallery image.
- **Your own photos:** save them over the files in `assets/images/photos/` with the same names (for example `kaju-katli.jpg`, square, about 1000px).
  When every photo is your own, you can delete `credits.html` and its footer link.
- To fetch different stock photos: `node tools/fetch-photos.js search <folder>`, pick from the generated sheet,
  then `node tools/fetch-photos.js download <folder>/candidates.json picks.json` and `node tools/generate-assets.js`.

## Fonts
Gambetta (headings) and Switzer (body) from Fontshare, free for commercial use. Hindi lines use Tiro Devanagari Hindi (Google Fonts).
To change them, edit the font links in each page head and `--f-display` / `--f-body` in `style.css`.

## Shop details
Shop name, phone, address, free-delivery limit and coupon codes are at the top of `assets/js/main.js` (`SHOP`).
Demo coupons: `MITHAI10` (10% off) and `FESTIVE200` (₹200 off above ₹1,500).

## Moving to WooCommerce
1. Install WordPress + WooCommerce.
2. Products › Import › upload `assets/data/woocommerce-products.csv`
   (variable products with 250 g / 500 g / 1 kg weights are included; replace YOUR-DOMAIN image URLs first).
3. The markup uses WooCommerce class names (`ul.products li.product`, `.shop_table`, `.cart_totals`,
   `#order_review`, `.woocommerce-breadcrumb`), so `style.css` can be enqueued in a child theme.
The cart, wishlist, accounts, orders and checkout here run in the browser only (saved in localStorage); payments are simulated and the checkout says so. Real orders and payments (UPI, Razorpay and so on) are handled by WooCommerce once it is installed.
