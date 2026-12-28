# Mithaiwala WordPress + WooCommerce theme

The theme is built from the static site, so the design stays the same in both.

- `theme-src/` holds the hand-written WordPress code: PHP, the WooCommerce cart bridge (`assets-wp/wp-cart.js`) and the WooCommerce styles (`assets-wp/wp.css`).
- `node tools/build-wp-theme.js` copies the site's pages, CSS, JS and photos into `wordpress/build/mithaiwala/` and makes `deliverables/mithaiwala-wordpress-theme.zip`.
- Re-run the build after any change to the static site, then upload the new zip.

## What runs where

| Address | What it is |
|---|---|
| `/`, `/shop.html`, `/product.html?id=…`, `/cart.html`, `/wishlist.html`, `/restaurants.html`, `/restaurant-menu.html`, `/catering.html`, `/about.html`, `/policies.html` | The site's own pages. They have the same addresses as the static site and are drawn by the same scripts. Products and prices come from WooCommerce. |
| `/checkout.html` → `/checkout/` | WooCommerce checkout (classic). It adds delivery date, occasion and gift note fields, the damage notice and the minimum-order rule. |
| `/account.html` → `/my-account/` | WooCommerce My account: sign in, register, orders and addresses. It also has a "Continue as guest" card. |
| WooCommerce product, category, shop and cart addresses | These redirect to the matching site pages. |

- **Cart:** the site's cart talks to the WooCommerce Store API. The mini cart, the cart page, coupons and the checkout therefore share one cart.
- **Shop rules:** kulfi is store only, so it can't be bought online. Delivery needs at least 2 kg of sweets and 3 packets of namkeen. Delivery costs $10 and is free above $80.
- **Forms:** the catering, contact and newsletter forms are emailed to the address set in **Appearance › Mithaiwala setup**. Copies are also kept on that page.

## Installing on a server

1. Install WordPress on the subdomain. It needs PHP 7.4 or newer.
2. Install the **WooCommerce** plugin and skip its setup wizard.
3. In **Settings › Permalinks**, choose **Post name**.
4. In **Appearance › Themes › Add New › Upload Theme**, upload `mithaiwala-wordpress-theme.zip`, then activate it.
5. In **Appearance › Mithaiwala setup**, click **Run setup**. This adds 8 categories and 65 products with their photos, plus the NZ shop settings, delivery charges, coupons and bank transfer. It takes a few minutes, and it is safe to run again.
6. Still to do by hand:
   - Add a card payment plugin (Stripe or Windcave).
   - Enter the bank details for bank transfer.
   - Set the store address and the sender email.
   - Set up SMTP so order emails and form emails are delivered.

If the upload is refused as too large (22 MB), unzip the file and upload the `mithaiwala` folder to `wp-content/themes/` by FTP or with the host's file manager.
