/*
 * Builds the Mithaiwala WordPress + WooCommerce theme from the static site.
 *
 *   node tools/build-wp-theme.js
 *
 * The static site stays the single source: its pages, CSS, JS and photos are
 * copied into wordpress/build/mithaiwala/ with small, checked changes so they run
 * inside WordPress. Hand-written WordPress code lives in wordpress/theme-src/.
 * Output: wordpress/build/mithaiwala/ and deliverables/mithaiwala-wordpress-theme.zip
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const SRC = path.join(ROOT, 'wordpress', 'theme-src');
const OUT = path.join(ROOT, 'wordpress', 'build', 'mithaiwala');
const ZIP = path.join(ROOT, 'deliverables', 'mithaiwala-wordpress-theme.zip');

// Pages that WordPress serves at the same addresses as the static site (shop.html, about.html ...).
// checkout.html and account.html go to WooCommerce's own checkout and My account pages instead.
const PAGES = ['index', 'shop', 'product', 'cart', 'wishlist', 'catering', 'restaurants', 'restaurant-menu', 'about', 'policies'];
const PAGE_SCRIPTS = { cart: ['cart'], shop: ['shop'], product: ['product'], index: ['restaurants'], restaurants: ['restaurants'], 'restaurant-menu': ['restaurant-menu'] };

const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const rm = p => fs.rmSync(p, { recursive: true, force: true });
const mkdir = p => fs.mkdirSync(p, { recursive: true });
const write = (rel, s) => { const f = path.join(OUT, rel); mkdir(path.dirname(f)); fs.writeFileSync(f, s); };
const copy = (from, rel) => { const f = path.join(OUT, rel); mkdir(path.dirname(f)); fs.copyFileSync(from, f); };
const php = s => s.replace(/'/g, "\\'").replace(/\\(?!')/g, '\\\\');

// Replace exactly `count` occurrences, so a change in the static site can't silently break the theme.
function swap(name, s, from, to, count = 1) {
  const n = s.split(from).length - 1;
  if (n !== count) throw new Error(`${name}: expected ${count} × ${JSON.stringify(from).slice(0, 90)}, found ${n}`);
  return s.split(from).join(to);
}

rm(OUT); mkdir(OUT);

/* ---------- 1. Pages ---------- */
const PHP_URI = '<?php echo MW_URI; ?>';
const assetUrls = s => s.replace(/(^|[^\w/.-])assets\/(images|css|js|fonts|data)\//g, `$1${PHP_URI}assets/$2/`);
const used = new Set(); // asset paths the theme needs
const note = s => (s.match(/assets\/[\w./-]+\.(?:jpe?g|png|svg|webp|gif|pdf|woff2?)/g) || []).forEach(a => used.add(a));

const manifest = {};
for (const name of PAGES) {
  const html = read(name + '.html');
  note(html);
  const title = (/<title>([\s\S]*?)<\/title>/.exec(html) || [])[1] || 'Mithaiwala';
  const desc = (/<meta name="description" content="([^"]*)"/.exec(html) || [])[1] || '';
  const body = (/<body class="([^"]*)"/.exec(html) || [])[1] || 'page';
  const head = html.slice(0, html.indexOf('</head>'));
  const ld = (head.match(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g) || []).join('\n');
  const a = html.indexOf('<div id="site-header"></div>'), b = html.indexOf('<div id="site-footer"></div>');
  if (a < 0 || b < 0) throw new Error(name + '.html: header/footer placeholders not found');
  let content = html.slice(a + '<div id="site-header"></div>'.length, b);
  if (content.includes('<?')) throw new Error(name + '.html contains <?');
  content = assetUrls(content);
  const tail = html.slice(b);
  const srcs = [...tail.matchAll(/<script src="assets\/js\/([\w-]+)\.js"><\/script>/g)].map(m => m[1]).filter(s => !['products', 'main'].includes(s));
  if (JSON.stringify(srcs) !== JSON.stringify(PAGE_SCRIPTS[name] || [])) throw new Error(`${name}.html scripts changed: ${srcs}`);
  const inline = (tail.match(/<script>[\s\S]*?<\/script>/g) || []).join('\n');
  write(`pages/${name}.php`, `<?php defined('ABSPATH') || exit; /* Built from ${name}.html by tools/build-wp-theme.js. Edit the static page, then rebuild. */ ?>\n${content.trim()}\n`);
  manifest[name] = { title, desc, body, head: ld, scripts: srcs, inline };
}
write('pages/manifest.php', `<?php defined('ABSPATH') || exit;\n/* Built by tools/build-wp-theme.js. */\nreturn array(\n${Object.entries(manifest).map(([k, m]) =>
  `  '${k}' => array( 'title' => '${php(m.title)}', 'desc' => '${php(m.desc)}', 'body' => '${php(m.body)}', 'scripts' => array(${m.scripts.map(s => `'${s}'`).join(', ')}), 'head' => '${php(m.head)}', 'inline' => '${php(m.inline)}' ),`).join('\n')}\n);\n`);

/* ---------- 2. Scripts ---------- */
const jsAssets = (name, s) => s.replace(/="assets\//g, '="${MW_WP.theme}assets/').replace(/'assets\/([^']*)'/g, "(MW_WP.theme + 'assets/$1')");
const JS = {
  main: s => {
    s = swap('main.js', s, '  const Cart = {', '  const Cart = window.MW_WP ? MW_WP.makeCart({ byId, priceFor, defaultOpt, SHOP }) : {');
    s = swap('main.js', s, '  const Account = {', '  const Account = window.MW_WP ? MW_WP.account : {');
    s = swap('main.js', s, "location.href = 'checkout.html';", "MW_GO('checkout.html');");
    s = swap('main.js', s, '    freeShipAt: 80,\n    shipFee: 10,', '    freeShipAt: window.MW_WP ? MW_WP.freeShipAt : 80,\n    shipFee: window.MW_WP ? MW_WP.shipFee : 10,');
    s = swap('main.js', s, "      if (!f.checkValidity()) { f.reportValidity(); return; }\n", "      if (!f.checkValidity()) { f.reportValidity(); return; }\n      if (window.MW_WP) MW_WP.sendForm(f);\n");
    return s;
  },
  cart: s => swap('cart.js', s, "      const r = Cart.setCoupon($('[data-coupon-input]').value);\n      toast(r.msg);", "      Promise.resolve(Cart.setCoupon($('[data-coupon-input]').value)).then(r => toast(r.msg));"),
  product: s => swap('product.js', s, "location.href = 'checkout.html';", "MW_GO('checkout.html');"),
  shop: s => s, restaurants: s => s, 'restaurant-menu': s => s,
};
for (const [name, fn] of Object.entries(JS)) {
  let s = read(`assets/js/${name}.js`);
  note(s);
  s = jsAssets(name, fn(s));
  if (/[^\w$.]assets\//.test(s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/MW_WP\.theme \+ 'assets\/|\$\{MW_WP\.theme\}assets\//g, ''))) throw new Error(name + '.js still has a relative assets/ path');
  write(`assets/js/${name}.js`, `/* Built from assets/js/${name}.js by tools/build-wp-theme.js. */\n${s}`);
}

/* ---------- 3. Styles, fonts, images ---------- */
const css = read('assets/css/style.css');
(css.match(/url\(['"]?\.\.\/[^)'"]+/g) || []).forEach(u => used.add('assets/' + u.replace(/^url\(['"]?\.\.\//, '')));
write('assets/css/style.css', css);
if (fs.existsSync(path.join(ROOT, 'assets/fonts'))) fs.cpSync(path.join(ROOT, 'assets/fonts'), path.join(OUT, 'assets/fonts'), { recursive: true });

// Product and category seed for the one-click setup (photos are imported into the Media Library).
global.window = {};
require(path.join(ROOT, 'assets/js/products.js'));
const D = global.window.MW_DATA;
const clean = u => u ? u.replace(/\?v=\w+$/, '') : u;
const seed = {
  categories: D.categories.map((c, i) => ({ slug: c.slug, name: c.name, blurb: c.blurb, image: clean(c.image), order: i })),
  products: D.products.map((p, i) => ({
    slug: p.id, name: p.name, cat: p.category, short: p.short, description: p.description, shelfLife: p.shelfLife || '',
    badge: p.badge || '', featured: !!p.featured, storeOnly: !!p.storeOnly, order: i,
    image: clean(p.image), gallery: (p.gallery || []).map(clean),
    price: p.price, options: p.options ? { label: p.options.label, values: p.options.values.map(v => ({ label: v.label, price: v.price })) } : null,
  })),
};
[...seed.categories.map(c => c.image), ...seed.products.flatMap(p => [p.image, ...p.gallery])].forEach(a => used.add(a));
D.categories.forEach(c => used.add(`assets/images/categories/${c.slug}.svg`)); // fallback when a category has no photo
write('setup/products.json', JSON.stringify(seed, null, 1));

let missing = [];
for (const a of [...used].sort()) {
  const f = path.join(ROOT, a);
  if (fs.existsSync(f)) copy(f, a); else missing.push(a);
}
if (missing.length) console.warn('Referenced but missing (skipped):', missing.join(', '));

/* ---------- 4. Hand-written theme files ---------- */
fs.cpSync(SRC, OUT, { recursive: true });

/* ---------- 5. Zip ---------- */
mkdir(path.dirname(ZIP)); rm(ZIP);
// Zip with the theme folder at the top level, as WordPress expects (Appearance > Themes > Add New > Upload).
execFileSync('powershell', ['-NoProfile', '-Command',
  `Add-Type -A System.IO.Compression; Add-Type -A System.IO.Compression.FileSystem; ` +
  `$z=[IO.Compression.ZipFile]::Open('${ZIP}','Create'); $base='${path.dirname(OUT)}'; ` +
  `Get-ChildItem -Recurse -File '${OUT}' | ForEach-Object { $rel=$_.FullName.Substring($base.Length+1).Replace('\\','/'); [void][IO.Compression.ZipFileExtensions]::CreateEntryFromFile($z,$_.FullName,$rel,'Optimal') }; $z.Dispose()`]);
const files = []; (function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) e.isDirectory() ? walk(path.join(d, e.name)) : files.push(e.name); })(OUT);
console.log(`Theme built: ${files.length} files, zip ${(fs.statSync(ZIP).size / 1048576).toFixed(1)} MB → ${path.relative(ROOT, ZIP)}`);
