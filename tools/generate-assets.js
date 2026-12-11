/*
 * Mithaiwala — asset generator
 * --------------------------------------------------------------
 * Builds the placeholder artwork (SVG), the storefront product
 * data (assets/js/products.js) and a WooCommerce import CSV
 * (assets/data/woocommerce-products.csv) from one product list.
 *
 * Run:  node tools/generate-assets.js
 *
 * All artwork is drawn from code — swap any file in
 * assets/images/ with a real photo of the same name/size later.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const IMG = path.join(ROOT, 'assets', 'images');
['products', 'categories', 'moments', 'banners'].forEach(d =>
  fs.mkdirSync(path.join(IMG, d), { recursive: true }));
['data', 'js', 'css', 'fonts'].forEach(d => fs.mkdirSync(path.join(ROOT, 'assets', d), { recursive: true }));

/* ---------- helpers ---------- */
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const f = n => Math.round(n * 10) / 10;
class Doc {
  constructor(w, h, seed = 1) { this.w = w; this.h = h; this.defs = new Map(); this.body = []; this.r = rng(seed); }
  def(id, s) { if (!this.defs.has(id)) this.defs.set(id, s); return `url(#${id})`; }
  add(s) { this.body.push(s); }
  rand(a = 0, b = 1) { return a + (b - a) * this.r(); }
  pick(arr) { return arr[Math.floor(this.r() * arr.length)]; }
  toString() {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${this.w} ${this.h}" width="${this.w}" height="${this.h}">` +
      `<defs>${[...this.defs.values()].join('')}</defs>${this.body.join('')}</svg>`;
  }
}
const key = s => s.replace(/[^a-z0-9]/gi, '');
function radial(doc, light, base, dark, cx = '35%', cy = '30%') {
  const id = 'r' + key(light + base + dark + cx + cy);
  return doc.def(id, `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="75%"><stop offset="0" stop-color="${light}"/><stop offset=".55" stop-color="${base}"/><stop offset="1" stop-color="${dark}"/></radialGradient>`);
}
function linear(doc, a, b, vertical = true) {
  const id = 'l' + key(a + b + vertical);
  return doc.def(id, `<linearGradient id="${id}" x1="0" y1="0" x2="${vertical ? 0 : 1}" y2="${vertical ? 1 : 0}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`);
}

/* ---------- backgrounds ---------- */
function background(doc, bg, accent = '#C49A3C', pattern = true) {
  doc.add(`<rect width="${doc.w}" height="${doc.h}" fill="${bg}"/>`);
  if (pattern) {
    const p = doc.def('jaali', `<pattern id="jaali" width="64" height="64" patternUnits="userSpaceOnUse"><g fill="none" stroke="${accent}" stroke-width="1.2" opacity=".16"><path d="M32 6c6 10 16 16 26 26-10 10-20 16-26 26-6-10-16-16-26-26C16 22 26 16 32 6z"/><circle cx="32" cy="32" r="5"/><circle cx="0" cy="0" r="3"/><circle cx="64" cy="0" r="3"/><circle cx="0" cy="64" r="3"/><circle cx="64" cy="64" r="3"/></g></pattern>`);
    doc.add(`<rect width="${doc.w}" height="${doc.h}" fill="${p}"/>`);
  }
  const v = doc.def('vig', `<radialGradient id="vig" cx="50%" cy="45%" r="70%"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#3a1a08" stop-opacity=".22"/></radialGradient>`);
  doc.add(`<rect width="${doc.w}" height="${doc.h}" fill="${v}"/>`);
}
function petals(doc, n, area) {
  for (let i = 0; i < n; i++) {
    const x = doc.rand(area[0], area[2]), y = doc.rand(area[1], area[3]);
    const c = doc.pick(['#F29A1E', '#F6B53B', '#E5701C', '#D9481C']);
    doc.add(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(doc.rand(6, 11))}" ry="${f(doc.rand(3, 5))}" fill="${c}" transform="rotate(${f(doc.rand(0, 180))} ${f(x)} ${f(y)})" opacity=".9"/>`);
  }
}
function marigold(doc, cx, cy, r) {
  doc.add(`<ellipse cx="${f(cx)}" cy="${f(cy + r * .75)}" rx="${f(r * .9)}" ry="${f(r * .25)}" fill="#2a1406" opacity=".18"/>`);
  const rings = [[1, '#C95A12'], [.8, '#E07A16'], [.6, '#F09A22'], [.4, '#F7B634'], [.22, '#FBC94E']];
  rings.forEach(([k, c]) => {
    const n = Math.max(7, Math.round(18 * k));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + doc.rand(0, .3);
      const x = cx + Math.cos(a) * r * k * .72, y = cy + Math.sin(a) * r * k * .6;
      doc.add(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * .26 * Math.max(k, .5))}" fill="${c}"/>`);
    }
  });
  doc.add(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * .14)}" fill="#B9520F"/>`);
}

/* ---------- vessels ---------- */
function plate(doc, cx, cy, rx, ry) {
  doc.add(`<ellipse cx="${cx}" cy="${cy + 26}" rx="${rx * 1.02}" ry="${ry}" fill="#2a1406" opacity=".22"/>`);
  doc.add(`<ellipse cx="${cx}" cy="${cy + 10}" rx="${rx}" ry="${ry}" fill="#8E6420"/>`);
  doc.add(`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${linear(doc, '#F2D58C', '#B98A2E')}"/>`);
  doc.add(`<ellipse cx="${cx}" cy="${cy + 4}" rx="${rx - 30}" ry="${ry - 13}" fill="${radial(doc, '#F7E2A8', '#E1BC66', '#C39338', '50%', '40%')}"/>`);
  doc.add(`<ellipse cx="${cx}" cy="${cy + 4}" rx="${rx - 30}" ry="${ry - 13}" fill="none" stroke="#A97B26" stroke-width="2" opacity=".6"/>`);
  doc.add(`<ellipse cx="${cx}" cy="${cy}" rx="${rx - 9}" ry="${ry - 4}" fill="none" stroke="#FFF1C4" stroke-width="1.5" stroke-dasharray="2 7" opacity=".7"/>`);
}
function bowlBack(doc, cx, cy, rx, ry) {
  doc.add(`<ellipse cx="${cx}" cy="${cy + ry * 2.4}" rx="${rx * .9}" ry="${ry * .5}" fill="#2a1406" opacity=".22"/>`);
  doc.add(`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#7A541A"/>`);
}
function bowlFront(doc, cx, cy, rx, ry) {
  const g = linear(doc, '#E9C46F', '#9C6E22');
  doc.add(`<path d="M${cx - rx} ${cy} Q${cx - rx * .96} ${cy + ry * 2.3} ${cx} ${cy + ry * 2.3} Q${cx + rx * .96} ${cy + ry * 2.3} ${cx + rx} ${cy} A${rx} ${ry} 0 0 1 ${cx - rx} ${cy}Z" fill="${g}"/>`);
  doc.add(`<path d="M${cx - rx} ${cy} A${rx} ${ry} 0 0 0 ${cx + rx} ${cy}" fill="none" stroke="#FCE8B2" stroke-width="7"/>`);
  doc.add(`<path d="M${cx - rx * .72} ${cy + ry * 1.25} Q${cx} ${cy + ry * 1.75} ${cx + rx * .72} ${cy + ry * 1.25}" fill="none" stroke="#7A541A" stroke-width="2" stroke-dasharray="3 9" opacity=".5"/>`);
  doc.add(`<path d="M${cx - rx * .6} ${cy + ry * .8} Q${cx - rx * .7} ${cy + ry * 1.6} ${cx - rx * .3} ${cy + ry * 1.95}" fill="none" stroke="#FFF4CF" stroke-width="10" stroke-linecap="round" opacity=".35"/>`);
}

/* ---------- sweets ---------- */
function shadow(doc, cx, cy, rx, ry, o = .28) {
  doc.add(`<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="#3a1d08" opacity="${o}"/>`);
}
function laddoo(doc, cx, cy, r, c, opts = {}) {
  shadow(doc, cx, cy + r * .82, r * .92, r * .26);
  doc.add(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${r}" fill="${radial(doc, c.light, c.base, c.dark)}"/>`);
  if (opts.boondi) {
    const n = Math.round(r * r / 22);
    for (let i = 0; i < n; i++) {
      const a = doc.rand(0, Math.PI * 2), d = Math.sqrt(doc.r()) * r * .96;
      const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d;
      const lit = (x - cx) + (y - cy) < 0;
      doc.add(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * doc.rand(.055, .08))}" fill="${lit ? c.light : c.dark}" opacity="${f(doc.rand(.35, .75))}"/>`);
    }
  }
  if (opts.grain) {
    for (let i = 0; i < r * 2.2; i++) {
      const a = doc.rand(0, Math.PI * 2), d = Math.sqrt(doc.r()) * r * .92;
      doc.add(`<circle cx="${f(cx + Math.cos(a) * d)}" cy="${f(cy + Math.sin(a) * d)}" r="${f(doc.rand(1, 2.4))}" fill="${doc.pick([c.dark, c.light])}" opacity=".45"/>`);
    }
  }
  if (opts.sesame) {
    for (let i = 0; i < r * .9; i++) {
      const a = doc.rand(0, Math.PI * 2), d = Math.sqrt(doc.r()) * r * .9;
      const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d;
      doc.add(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="3.6" ry="1.8" fill="#F4E4C0" transform="rotate(${f(doc.rand(0, 180))} ${f(x)} ${f(y)})"/>`);
    }
  }
  doc.add(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${r}" fill="${radial(doc, '#ffffff00', '#ffffff00', '#3a1a0855', '40%', '35%')}"/>`);
  doc.add(`<ellipse cx="${f(cx - r * .35)}" cy="${f(cy - r * .42)}" rx="${f(r * .28)}" ry="${f(r * .16)}" fill="#fff" opacity=".28" transform="rotate(-30 ${f(cx - r * .35)} ${f(cy - r * .42)})"/>`);
  if (opts.top) garnish(doc, cx, cy - r * .55, r * .35, opts.top, 4);
}
function garnish(doc, cx, cy, spread, kind, n) {
  for (let i = 0; i < n; i++) {
    const x = cx + doc.rand(-spread, spread), y = cy + doc.rand(-spread * .4, spread * .4);
    if (kind === 'pista') doc.add(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="7" ry="2.6" fill="${doc.pick(['#8FB24A', '#6E9636', '#A9C766'])}" transform="rotate(${f(doc.rand(0, 180))} ${f(x)} ${f(y)})"/>`);
    if (kind === 'almond') doc.add(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="8" ry="3" fill="#F2E2C4" stroke="#C9A47A" stroke-width="1" transform="rotate(${f(doc.rand(0, 180))} ${f(x)} ${f(y)})"/>`);
    if (kind === 'silver') doc.add(`<polygon points="${f(x)},${f(y - 4)} ${f(x + 6)},${f(y)} ${f(x + 1)},${f(y + 4)} ${f(x - 5)},${f(y + 1)}" fill="#fff" opacity=".85"/>`);
    if (kind === 'saffron') doc.add(`<path d="M${f(x)} ${f(y)} l${f(doc.rand(-8, 8))} ${f(doc.rand(-4, 4))}" stroke="#D2421A" stroke-width="2" stroke-linecap="round"/>`);
    if (kind === 'seed') doc.add(`<circle cx="${f(x)}" cy="${f(y)}" r="1.6" fill="#F0D9A8"/>`);
    if (kind === 'hole') doc.add(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(doc.rand(2, 5))}" ry="${f(doc.rand(1.4, 3))}" fill="#B87411" opacity=".55"/>`);
  }
}
// isometric cuboid. A, B = footprint, H = height.
function cuboid(doc, cx, cy, A, B, H, c, extra) {
  const u = [.87, .42], v = [-.87, .42];
  const P = (a, b, h = 0) => [cx + a * u[0] + b * v[0], cy + a * u[1] + b * v[1] - h];
  const T1 = P(-A / 2, -B / 2, H), T2 = P(A / 2, -B / 2, H), T3 = P(A / 2, B / 2, H), T4 = P(-A / 2, B / 2, H);
  const B2 = P(A / 2, -B / 2), B3 = P(A / 2, B / 2), B4 = P(-A / 2, B / 2);
  const pts = a => a.map(p => `${f(p[0])},${f(p[1])}`).join(' ');
  if (!c.noShadow) shadow(doc, B3[0], B3[1] - (A + B) * .12, (A + B) * .48, (A + B) * .14, .22);
  doc.add(`<polygon points="${pts([T4, T3, B3, B4])}" fill="${c.left}"/>`);
  doc.add(`<polygon points="${pts([T3, T2, B2, B3])}" fill="${c.right}"/>`);
  doc.add(`<polygon points="${pts([T1, T2, T3, T4])}" fill="${c.top}"/>`);
  doc.add(`<polyline points="${pts([T4, T3, T2])}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.5"/>`);
  if (extra) extra({ P, T1, T2, T3, T4, B2, B3, B4, A, B, H, pts });
  return { P };
}
function topScatter(doc, g, kind, n) {
  for (let i = 0; i < n; i++) {
    const p = g.P(doc.rand(-.42, .42) * g.A, doc.rand(-.42, .42) * g.B, g.H);
    garnish(doc, p[0], p[1], 0.1, kind, 1);
  }
}
function sideStripes(doc, g, color, n) {
  for (let i = 1; i < n; i++) {
    const h = g.H * i / n;
    const a = g.P(-g.A / 2, g.B / 2, h), b = g.P(g.A / 2, g.B / 2, h), c = g.P(g.A / 2, -g.B / 2, h);
    doc.add(`<polyline points="${f(a[0])},${f(a[1] + doc.rand(-1, 1))} ${f(b[0])},${f(b[1])} ${f(c[0])},${f(c[1] + doc.rand(-1, 1))}" fill="none" stroke="${color}" stroke-width="1.4" opacity=".7"/>`);
  }
}
function peda(doc, cx, cy, r, c, dot) {
  const h = r * .32;
  shadow(doc, cx, cy + h + r * .12, r * 1.02, r * .34);
  doc.add(`<ellipse cx="${f(cx)}" cy="${f(cy + h)}" rx="${r}" ry="${f(r * .42)}" fill="${c.dark}"/>`);
  doc.add(`<rect x="${f(cx - r)}" y="${f(cy)}" width="${f(r * 2)}" height="${f(h)}" fill="${c.dark}"/>`);
  doc.add(`<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${r}" ry="${f(r * .42)}" fill="${radial(doc, c.light, c.base, c.dark, '40%', '35%')}"/>`);
  doc.add(`<ellipse cx="${f(cx)}" cy="${f(cy + 2)}" rx="${f(r * .38)}" ry="${f(r * .15)}" fill="${c.dark}" opacity=".55"/>`);
  for (let i = 0; i < 14; i++) {
    const a = doc.rand(0, Math.PI * 2), d = doc.rand(.5, .92);
    doc.add(`<circle cx="${f(cx + Math.cos(a) * r * d)}" cy="${f(cy + Math.sin(a) * r * .42 * d)}" r="1.6" fill="${c.dark}" opacity=".5"/>`);
  }
  doc.add(`<circle cx="${f(cx)}" cy="${f(cy + 1)}" r="${f(r * .1)}" fill="${dot}"/>`);
}
function sphere(doc, cx, cy, r, c, gloss = .55) {
  shadow(doc, cx, cy + r * .8, r * .9, r * .24, .3);
  doc.add(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${r}" fill="${radial(doc, c.light, c.base, c.dark)}"/>`);
  doc.add(`<ellipse cx="${f(cx - r * .32)}" cy="${f(cy - r * .4)}" rx="${f(r * .3)}" ry="${f(r * .17)}" fill="#fff" opacity="${gloss}" transform="rotate(-30 ${f(cx - r * .32)} ${f(cy - r * .4)})"/>`);
  doc.add(`<circle cx="${f(cx + r * .35)}" cy="${f(cy - r * .1)}" r="${f(r * .05)}" fill="#fff" opacity="${gloss * .8}"/>`);
}
function jalebi(doc, cx, cy, R, turns, rot) {
  const pts = [];
  const N = 140;
  for (let i = 0; i <= N; i++) {
    const t = i / N, th = t * turns * Math.PI * 2 + rot;
    const r = R * (.12 + .88 * t);
    pts.push([cx + Math.cos(th) * r, cy + Math.sin(th) * r * .5]);
  }
  const d = 'M' + pts.map(p => `${f(p[0])} ${f(p[1])}`).join(' L');
  shadow(doc, cx, cy + R * .35, R * 1.05, R * .3, .25);
  doc.add(`<path d="${d}" fill="none" stroke="#9C440E" stroke-width="${f(R * .2)}" stroke-linecap="round" stroke-linejoin="round"/>`);
  doc.add(`<path d="${d}" fill="none" stroke="#E57B1C" stroke-width="${f(R * .15)}" stroke-linecap="round" stroke-linejoin="round"/>`);
  doc.add(`<path d="${d}" fill="none" stroke="#FFC25A" stroke-width="${f(R * .05)}" stroke-linecap="round" stroke-linejoin="round" opacity=".8" transform="translate(-2 -3)"/>`);
}
function cashew(doc, x, y, s, rot) {
  const d = `M${f(x - s)} ${f(y)} A${s} ${s * .9} 0 1 1 ${f(x + s * .6)} ${f(y + s * .7)}`;
  doc.add(`<path d="${d}" fill="none" stroke="#9E6224" stroke-width="${f(s * .95)}" stroke-linecap="round" transform="rotate(${f(rot)} ${f(x)} ${f(y)})"/>`);
  doc.add(`<path d="${d}" fill="none" stroke="#DBA35A" stroke-width="${f(s * .7)}" stroke-linecap="round" transform="rotate(${f(rot)} ${f(x)} ${f(y)})"/>`);
  doc.add(`<circle cx="${f(x + doc.rand(-4, 4))}" cy="${f(y + doc.rand(-4, 4))}" r="1.8" fill="#B5321A" opacity=".8"/>`);
}

/* Plate-plane to screen (perspective squash). */
const PL = (cx, cy) => (px, py) => [cx + px, cy + py * .38];

function hamper(doc, cx, cy, s, box, ribbon) {
  const lidH = s * .14;
  cuboid(doc, cx, cy, s, s * .8, s * .55, box, g => {
    for (let i = 0; i < 40; i++) {
      const a = doc.rand(-.48, .48), h = doc.rand(.05, .95) * g.H;
      const p = doc.r() > .5 ? g.P(a * g.A, g.B / 2, h) : g.P(g.A / 2, a * g.B, h);
      doc.add(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="1.6" fill="${ribbon}" opacity=".5"/>`);
    }
  });
  const top = cuboid(doc, cx, cy - s * .55 + lidH * .2, s * 1.06, s * .86, lidH, { top: box.top, left: box.left, right: box.right, noShadow: true });
  // ribbons
  const P = top.P;
  const yOff = s * .55;
  const line = (a, w) => doc.add(`<polyline points="${a.map(p => `${f(p[0])},${f(p[1])}`).join(' ')}" fill="none" stroke="${ribbon}" stroke-width="${f(w)}" stroke-linejoin="round"/>`);
  const Pb = (a, b, h) => { const p = P(a, b, h); return p; };
  // across top (A axis), down front-right face
  line([Pb(-s * .53, 0, lidH), Pb(s * .53, 0, lidH), Pb(s * .53, 0, lidH - lidH), [Pb(s * .53, 0, 0)[0] - s * .03, Pb(s * .53, 0, 0)[1] + yOff * .98]], s * .07);
  line([Pb(0, -s * .43, lidH), Pb(0, s * .43, lidH), Pb(0, s * .43, 0), [Pb(0, s * .43, 0)[0] + s * .03, Pb(0, s * .43, 0)[1] + yOff * .98]], s * .07);
  const c = P(0, 0, lidH);
  doc.add(`<ellipse cx="${f(c[0] - s * .13)}" cy="${f(c[1] - s * .05)}" rx="${f(s * .15)}" ry="${f(s * .07)}" fill="none" stroke="${ribbon}" stroke-width="${f(s * .05)}" transform="rotate(-18 ${f(c[0])} ${f(c[1])})"/>`);
  doc.add(`<ellipse cx="${f(c[0] + s * .13)}" cy="${f(c[1] - s * .05)}" rx="${f(s * .15)}" ry="${f(s * .07)}" fill="none" stroke="${ribbon}" stroke-width="${f(s * .05)}" transform="rotate(18 ${f(c[0])} ${f(c[1])})"/>`);
  doc.add(`<circle cx="${f(c[0])}" cy="${f(c[1] - s * .02)}" r="${f(s * .05)}" fill="${ribbon}"/>`);
  // tag
  const tg = P(s * .53, -s * .2, lidH * .2);
  doc.add(`<path d="M${f(tg[0])} ${f(tg[1])} q${f(s * .1)} ${f(s * .08)} ${f(s * .12)} ${f(s * .22)}" fill="none" stroke="${ribbon}" stroke-width="2"/>`);
  doc.add(`<rect x="${f(tg[0] + s * .06)}" y="${f(tg[1] + s * .22)}" width="${f(s * .14)}" height="${f(s * .19)}" rx="4" fill="#FFF6E0" stroke="${ribbon}" stroke-width="2" transform="rotate(8 ${f(tg[0])} ${f(tg[1])})"/>`);
}

/* ---------- product scenes ---------- */
const C = {
  motichoor: { light: '#FFC468', base: '#F08A24', dark: '#B9560C' },
  besan: { light: '#F8DB96', base: '#DFA548', dark: '#9E6618' },
  dates: { light: '#A8714A', base: '#74442A', dark: '#40210F' },
  peda: { light: '#E9C08C', base: '#C9915A', dark: '#94612E' },
  jamun: { light: '#B5643C', base: '#6B2C17', dark: '#33110A' },
  rasgulla: { light: '#FFFFFF', base: '#F6EFDF', dark: '#D3C29E' },
};
function productScene(kind, bg, seed) {
  const d = new Doc(800, 800, seed);
  background(d, bg);
  petals(d, 14, [40, 600, 760, 770]);
  petals(d, 6, [40, 40, 760, 200]);
  const cx = 400, cy = 500;
  const pl = PL(cx, cy);
  const onPlate = (list, draw) => list.map(([px, py]) => pl(px, py)).sort((a, b) => a[1] - b[1]).forEach(draw);
  switch (kind) {
    case 'motichoor': case 'besan': case 'dates': {
      plate(d, cx, cy, 320, 122);
      const r = 78;
      const opts = kind === 'motichoor' ? { boondi: true, top: 'silver' } : kind === 'besan' ? { grain: true, top: 'almond' } : { sesame: true };
      onPlate([[-160, -60], [0, -90], [160, -60], [-85, 70], [85, 70]], p => laddoo(d, p[0], p[1] - r * .7, r, C[kind], opts));
      laddoo(d, cx, cy - 150, r, C[kind], opts);
      break;
    }
    case 'katli': {
      plate(d, cx, cy, 320, 122);
      const col = { top: '#F7E6C6', left: '#E3CBA0', right: '#D4B886' };
      onPlate([[-170, -70], [-55, -95], [60, -95], [175, -70], [-120, 40], [0, 20], [120, 40], [-55, 130], [65, 130]], p =>
        cuboid(d, p[0], p[1] - 6, 82, 82, 12, col, g => { topScatter(d, g, 'silver', 9); topScatter(d, g, 'saffron', 2); }));
      break;
    }
    case 'pista': case 'kalakand': case 'anjeer': case 'mysore': case 'soan': {
      plate(d, cx, cy, 320, 122);
      const map = {
        pista: [{ top: '#C3D58A', left: '#9DB461', right: '#88A04E' }, 'pista', 14, 40],
        kalakand: [{ top: '#F6EDD6', left: '#E3D3B0', right: '#D3C096' }, 'pista', 8, 42],
        anjeer: [{ top: '#93603F', left: '#6E4128', right: '#5B341F' }, 'seed', 22, 40],
        mysore: [{ top: '#F4BC45', left: '#DA9A22', right: '#C6871A' }, 'hole', 20, 58],
        soan: [{ top: '#F2DBA4', left: '#E3C27E', right: '#D4B06A' }, 'pista', 6, 78],
      }[kind];
      const [col, g1, n, H] = map;
      const big = kind === 'soan' ? 96 : 90;
      const spots = kind === 'soan'
        ? [[-140, -40], [20, -80], [150, -10], [-30, 100]]
        : [[-150, -60], [0, -95], [150, -60], [-75, 55], [75, 55], [0, 150]];
      onPlate(spots, p => cuboid(d, p[0], p[1] - 4, big, big, H, col, g => {
        topScatter(d, g, g1, n);
        if (kind === 'pista' || kind === 'kalakand') topScatter(d, g, 'silver', 5);
        if (kind === 'soan') sideStripes(d, g, '#C49A50', 9);
        if (kind === 'mysore') {
          for (let i = 0; i < 18; i++) {
            const pp = g.P(d.rand(-.48, .48) * g.A, g.B / 2, d.rand(.1, .9) * g.H);
            garnish(d, pp[0], pp[1], .1, 'hole', 1);
          }
        }
      }));
      break;
    }
    case 'peda': {
      plate(d, cx, cy, 320, 122);
      onPlate([[-165, -55], [-55, -95], [60, -95], [170, -55], [-110, 60], [0, 30], [110, 60], [0, 140]], p =>
        peda(d, p[0], p[1] - 22, 54, C.peda, d.pick(['#E2531B', '#8DAE45'])));
      break;
    }
    case 'jalebi': {
      plate(d, cx, cy, 320, 122);
      d.add(`<ellipse cx="${cx}" cy="${cy + 6}" rx="230" ry="80" fill="#F2A33A" opacity=".35"/>`);
      [[-110, -40, 95, 3.2, 0], [110, -50, 90, 3, 1.2], [0, 40, 105, 3.4, 2.4], [-150, 70, 70, 2.6, .6], [160, 70, 72, 2.6, 2]]
        .map(([px, py, R, t, ro]) => [...pl(px, py), R, t, ro]).sort((a, b) => a[1] - b[1])
        .forEach(([x, y, R, t, ro]) => jalebi(d, x, y - 30, R, t, ro));
      break;
    }
    case 'jamun': case 'rasgulla': {
      bowlBack(d, cx, cy - 40, 270, 92);
      d.add(`<ellipse cx="${cx}" cy="${cy - 34}" rx="250" ry="80" fill="${kind === 'jamun' ? '#B5661E' : '#EDE3C4'}" opacity=".9"/>`);
      [[-130, -40], [10, -60], [140, -30], [-60, 30], [80, 30]]
        .map(([px, py]) => [cx + px, cy - 40 + py * .5]).sort((a, b) => a[1] - b[1])
        .forEach(p => sphere(d, p[0], p[1] - 30, 72, C[kind], kind === 'jamun' ? .55 : .7));
      bowlFront(d, cx, cy - 40, 270, 92);
      break;
    }
    case 'bhujia': case 'kaju': {
      const by = cy - 30;
      bowlBack(d, cx, by, 260, 88);
      for (let i = 0; i < (kind === 'bhujia' ? 520 : 70); i++) {
        const t = d.rand(-1, 1), mound = 130 * (1 - t * t);
        const x = cx + t * 240, y = by + d.rand(-mound, 60);
        if (kind === 'bhujia') {
          const a = d.rand(0, Math.PI), l = d.rand(14, 30);
          d.add(`<line x1="${f(x)}" y1="${f(y)}" x2="${f(x + Math.cos(a) * l)}" y2="${f(y + Math.sin(a) * l)}" stroke="${d.pick(['#D79A2E', '#E8B850', '#C07E22', '#F1CB6A'])}" stroke-width="4.5" stroke-linecap="round"/>`);
        } else cashew(d, x, y, 22, d.rand(0, 360));
      }
      bowlFront(d, cx, by, 260, 88);
      break;
    }
    case 'hamper-maroon': hamper(d, cx, cy + 40, 330, { top: '#7A1F2B', left: '#5B1520', right: '#46101A' }, '#D9B25A'); break;
    case 'hamper-gold': hamper(d, cx, cy + 40, 330, { top: '#E6C676', left: '#C9A24A', right: '#AD8634' }, '#7A1F2B'); break;
    case 'hamper-pink': hamper(d, cx, cy + 40, 330, { top: '#E9A2A6', left: '#D07B83', right: '#B8636C' }, '#C49A3C'); break;
  }
  if (kind.startsWith('hamper')) { marigold(d, 150, 690, 46); marigold(d, 660, 700, 38); }
  return d.toString();
}

/* ---------- celebration scenes ---------- */
function diya(doc, cx, cy, s) {
  const glow = doc.def('glow', `<radialGradient id="glow"><stop offset="0" stop-color="#FFD36B" stop-opacity=".75"/><stop offset="1" stop-color="#FFB13B" stop-opacity="0"/></radialGradient>`);
  const fl = doc.def('flame', `<linearGradient id="flame" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#E5481B"/><stop offset=".45" stop-color="#FFB12E"/><stop offset="1" stop-color="#FFF4C2"/></linearGradient>`);
  doc.add(`<circle cx="${cx}" cy="${cy - s * .9}" r="${s * 1.8}" fill="${glow}"/>`);
  shadow(doc, cx, cy + s * .55, s * 1.1, s * .2, .35);
  doc.add(`<path d="M${cx - s} ${cy - s * .1} Q${cx - s * .9} ${cy + s * .6} ${cx} ${cy + s * .6} Q${cx + s * .9} ${cy + s * .6} ${cx + s * 1.25} ${cy - s * .32} L${cx + s * .8} ${cy - s * .1}Z" fill="${linear(doc, '#C8623A', '#7E3014')}"/>`);
  doc.add(`<ellipse cx="${cx}" cy="${cy - s * .1}" rx="${s}" ry="${s * .22}" fill="#5A220E"/>`);
  doc.add(`<ellipse cx="${cx}" cy="${cy - s * .06}" rx="${s * .8}" ry="${s * .14}" fill="#E8B04A"/>`);
  for (let i = 0; i < 7; i++) doc.add(`<circle cx="${f(cx - s * .6 + i * s * .2)}" cy="${f(cy + s * .25)}" r="${f(s * .05)}" fill="#F3D27A" opacity=".8"/>`);
  doc.add(`<path d="M${cx + s * .95} ${cy - s * .3} q${-s * .3} ${-s * .4} 0 ${-s * 1.15} q${s * .3} ${s * .75} 0 ${s * 1.15}Z" fill="${fl}"/>`);
}
function kalash(doc, cx, cy, s) {
  shadow(doc, cx, cy + s * .9, s * .9, s * .18, .35);
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * .42, x = cx + Math.cos(a) * s * .55, y = cy - s * 1.15 + Math.sin(a) * s * .3;
    doc.add(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(s * .16)}" ry="${f(s * .5)}" fill="${i % 2 ? '#4E7A2E' : '#6A9A3A'}" transform="rotate(${f((i - 3) * 24)} ${f(x)} ${f(y + s * .3)})"/>`);
  }
  doc.add(`<ellipse cx="${cx}" cy="${cy - s * 1.25}" rx="${s * .36}" ry="${s * .44}" fill="${radial(doc, '#B07A44', '#7B4A22', '#4A2A10')}"/>`);
  doc.add(`<circle cx="${cx}" cy="${cy}" r="${s * .82}" fill="${radial(doc, '#FCE3A0', '#D8A845', '#8E621C')}"/>`);
  doc.add(`<rect x="${cx - s * .36}" y="${cy - s * 1.02}" width="${s * .72}" height="${s * .4}" fill="${linear(doc, '#E7BE62', '#A27426', false)}"/>`);
  doc.add(`<ellipse cx="${cx}" cy="${cy - s * 1.02}" rx="${s * .5}" ry="${s * .12}" fill="#F3D27E" stroke="#9E7224" stroke-width="2"/>`);
  doc.add(`<path d="M${cx - s * .4} ${cy - s * .62} Q${cx} ${cy - s * .5} ${cx + s * .4} ${cy - s * .62}" stroke="#C3261B" stroke-width="${s * .07}" fill="none"/>`);
  doc.add(`<circle cx="${cx}" cy="${cy}" r="${s * .55}" fill="none" stroke="#9E7224" stroke-width="2" stroke-dasharray="2 8"/>`);
  doc.add(`<circle cx="${cx}" cy="${cy}" r="${s * .2}" fill="#C3261B"/>`);
  doc.add(`<circle cx="${cx}" cy="${cy}" r="${s * .1}" fill="#F6D27A"/>`);
}
function toran(doc, w, n, depth) {
  doc.add(`<rect width="${w}" height="16" fill="#4E7A2E"/>`);
  for (let i = 0; i < n; i++) {
    const x = (i + .5) * w / n, len = depth * (i % 2 ? .65 : 1);
    for (let y = 22; y < len; y += 22) doc.add(`<circle cx="${f(x)}" cy="${y}" r="12" fill="${(y / 22) % 2 ? '#F09A22' : '#F7C23C'}"/>`);
    doc.add(`<ellipse cx="${f(x)}" cy="${f(len + 16)}" rx="9" ry="22" fill="#6A9A3A"/>`);
  }
}
function rakhi(doc, cx, cy, s) {
  doc.add(`<path d="M0 ${cy + 40} C${cx * .5} ${cy - 40} ${cx * .7} ${cy + 30} ${cx} ${cy} S${cx * 1.6} ${cy - 50} ${doc.w} ${cy + 20}" stroke="#C3261B" stroke-width="12" fill="none"/>`);
  doc.add(`<path d="M0 ${cy + 40} C${cx * .5} ${cy - 40} ${cx * .7} ${cy + 30} ${cx} ${cy} S${cx * 1.6} ${cy - 50} ${doc.w} ${cy + 20}" stroke="#F3C55A" stroke-width="3" fill="none" stroke-dasharray="10 8"/>`);
  shadow(doc, cx, cy + s * 1.05, s * 1.1, s * .2, .2);
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * Math.PI * 2;
    doc.add(`<ellipse cx="${f(cx + Math.cos(a) * s * .72)}" cy="${f(cy + Math.sin(a) * s * .72)}" rx="${f(s * .32)}" ry="${f(s * .14)}" fill="${i % 2 ? '#E5701C' : '#C3261B'}" transform="rotate(${f(a * 180 / Math.PI)} ${f(cx + Math.cos(a) * s * .72)} ${f(cy + Math.sin(a) * s * .72)})"/>`);
  }
  doc.add(`<circle cx="${cx}" cy="${cy}" r="${s * .58}" fill="${radial(doc, '#FCE3A0', '#D8A845', '#8E621C')}"/>`);
  for (let i = 0; i < 20; i++) {
    const a = i / 20 * Math.PI * 2;
    doc.add(`<circle cx="${f(cx + Math.cos(a) * s * .45)}" cy="${f(cy + Math.sin(a) * s * .45)}" r="${f(s * .045)}" fill="#FFF8E6"/>`);
  }
  doc.add(`<circle cx="${cx}" cy="${cy}" r="${s * .26}" fill="${radial(doc, '#7FD3B8', '#1E8C6E', '#0B4A3A')}"/>`);
}
function kadhai(doc, cx, cy, s) {
  for (let i = 0; i < 4; i++) {
    const x = cx - s * .45 + i * s * .3;
    doc.add(`<path d="M${f(x)} ${f(cy - s * .4)} q${-s * .12} ${-s * .2} 0 ${-s * .4} t0 ${-s * .4}" stroke="#fff" stroke-width="8" fill="none" opacity=".18" stroke-linecap="round"/>`);
  }
  shadow(doc, cx, cy + s * .62, s * 1.1, s * .16, .4);
  doc.add(`<circle cx="${cx - s * 1.08}" cy="${cy - s * .02}" r="${s * .14}" fill="none" stroke="#2B2522" stroke-width="${s * .06}"/>`);
  doc.add(`<circle cx="${cx + s * 1.08}" cy="${cy - s * .02}" r="${s * .14}" fill="none" stroke="#2B2522" stroke-width="${s * .06}"/>`);
  doc.add(`<path d="M${cx - s} ${cy} Q${cx - s * .9} ${cy + s * .62} ${cx} ${cy + s * .62} Q${cx + s * .9} ${cy + s * .62} ${cx + s} ${cy}Z" fill="${linear(doc, '#3E3632', '#151110')}"/>`);
  doc.add(`<ellipse cx="${cx}" cy="${cy}" rx="${s}" ry="${s * .3}" fill="#221C19"/>`);
  doc.add(`<ellipse cx="${cx}" cy="${cy + s * .03}" rx="${s * .9}" ry="${s * .25}" fill="${radial(doc, '#FFE7A0', '#EDB443', '#B67718', '50%', '45%')}"/>`);
  for (let i = 0; i < 46; i++) {
    const a = doc.rand(0, Math.PI * 2), r = Math.sqrt(doc.r()) * .82;
    doc.add(`<circle cx="${f(cx + Math.cos(a) * s * .9 * r)}" cy="${f(cy + s * .03 + Math.sin(a) * s * .25 * r)}" r="${f(doc.rand(3, 9))}" fill="none" stroke="#FFF3C8" stroke-width="1.6" opacity=".7"/>`);
  }
  doc.add(`<line x1="${cx + s * .1}" y1="${cy + s * .05}" x2="${cx + s * 1.2}" y2="${cy - s * .9}" stroke="#6E4A2A" stroke-width="${s * .05}" stroke-linecap="round"/>`);
  doc.add(`<ellipse cx="${cx + s * .05}" cy="${cy + s * .06}" rx="${s * .2}" ry="${s * .06}" fill="#7C7470"/>`);
}

function scene(name, w, h, seed, fn) { const d = new Doc(w, h, seed); fn(d); return d.toString(); }
const moments = {
  'diwali': scene('diwali', 1200, 900, 11, d => {
    background(d, '#3E0C14', '#E4C77E');
    for (let i = 0; i < 40; i++) d.add(`<circle cx="${f(d.rand(0, 1200))}" cy="${f(d.rand(0, 500))}" r="${f(d.rand(1, 3))}" fill="#F7D98A" opacity="${f(d.rand(.3, .9))}"/>`);
    const rg = [[1, '#C3261B'], [.78, '#F09A22'], [.56, '#F7F0DE'], [.34, '#1E8C6E'], [.15, '#F7C23C']];
    rg.forEach(([k, c]) => d.add(`<ellipse cx="600" cy="720" rx="${460 * k}" ry="${150 * k}" fill="${c}" opacity=".9"/>`));
    [[330, 640, 70], [600, 610, 90], [870, 640, 70], [180, 760, 55], [1020, 760, 55]].forEach(([x, y, s]) => diya(d, x, y, s));
    petals(d, 30, [60, 780, 1140, 890]);
  }),
  'wedding': scene('wedding', 1200, 900, 12, d => {
    background(d, '#6E1422', '#E4C77E');
    toran(d, 1200, 18, 220);
    kalash(d, 600, 600, 170);
    marigold(d, 260, 770, 60); marigold(d, 940, 770, 60); marigold(d, 380, 820, 40); marigold(d, 820, 820, 40);
    petals(d, 40, [40, 700, 1160, 890]);
  }),
  'rakhi': scene('rakhi', 1200, 900, 13, d => {
    background(d, '#F3D9C9', '#B5532E');
    rakhi(d, 600, 440, 190);
    for (let i = 0; i < 70; i++) { const x = d.rand(40, 1160), y = d.rand(650, 870); d.add(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="5" ry="2.2" fill="#FFF8EA" transform="rotate(${f(d.rand(0, 180))} ${f(x)} ${f(y)})"/>`); }
    petals(d, 26, [40, 620, 1160, 880]);
    laddoo(d, 200, 760, 60, C.motichoor, { boondi: true });
    laddoo(d, 1000, 760, 60, C.besan, { grain: true });
  }),
  'corporate': scene('corporate', 1200, 900, 14, d => {
    background(d, '#1F3B36', '#E4C77E');
    hamper(d, 430, 760, 300, { top: '#7A1F2B', left: '#5B1520', right: '#46101A' }, '#D9B25A');
    hamper(d, 800, 790, 250, { top: '#E6C676', left: '#C9A24A', right: '#AD8634' }, '#7A1F2B');
    hamper(d, 620, 470, 200, { top: '#F3E6CC', left: '#E1CDA6', right: '#CDB688' }, '#1F3B36');
  }),
};

const hero = scene('hero', 1000, 1200, 21, d => {
  background(d, '#F3E2C4', '#B5532E');
  petals(d, 30, [40, 900, 960, 1180]);
  plate(d, 500, 760, 420, 160);
  const pl = PL(500, 760);
  const r = 96;
  [[-210, -80], [0, -120], [210, -80], [-110, 80], [110, 80]].map(([x, y]) => pl(x, y)).sort((a, b) => a[1] - b[1])
    .forEach(p => laddoo(d, p[0], p[1] - r * .7, r, C.motichoor, { boondi: true, top: 'silver' }));
  laddoo(d, 400, 590, r, C.motichoor, { boondi: true, top: 'pista' });
  laddoo(d, 600, 590, r, C.motichoor, { boondi: true, top: 'silver' });
  laddoo(d, 500, 460, r, C.motichoor, { boondi: true, top: 'pista' });
  marigold(d, 130, 1010, 60); marigold(d, 870, 1040, 54);
  diya(d, 850, 330, 70);
});
const story = scene('story', 1000, 1100, 22, d => {
  background(d, '#8E3A1E', '#F3C98A');
  kadhai(d, 500, 640, 360);
  petals(d, 20, [40, 980, 960, 1080]);
});
const hamperBanner = scene('hamper', 1600, 900, 23, d => {
  background(d, '#5B1520', '#E4C77E');
  hamper(d, 1050, 720, 380, { top: '#E6C676', left: '#C9A24A', right: '#AD8634' }, '#7A1F2B');
  hamper(d, 1380, 780, 240, { top: '#F3E6CC', left: '#E1CDA6', right: '#CDB688' }, '#5B1520');
  marigold(d, 760, 820, 60); marigold(d, 1530, 860, 46);
  petals(d, 30, [600, 800, 1580, 890]);
});

/* ---------- brand marks ---------- */
const mark = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 140" width="120" height="140">
<path d="M8 136V58C8 28 32 6 60 6s52 22 52 52v78z" fill="#5B1520"/>
<path d="M16 130V60c0-26 20-46 44-46s44 20 44 46v70z" fill="none" stroke="#D4AE5A" stroke-width="2.5"/>
<path d="M24 124V62c0-22 16-38 36-38s36 16 36 38v62" fill="none" stroke="#D4AE5A" stroke-width="1" stroke-dasharray="2 4"/>
<circle cx="44" cy="96" r="14" fill="#E9A23B"/><circle cx="76" cy="96" r="14" fill="#E9A23B"/><circle cx="60" cy="74" r="14" fill="#F0B24A"/>
<g fill="#FFE2A6" opacity=".7"><circle cx="40" cy="91" r="2"/><circle cx="72" cy="91" r="2"/><circle cx="56" cy="69" r="2"/><circle cx="48" cy="100" r="1.5"/><circle cx="80" cy="100" r="1.5"/><circle cx="64" cy="78" r="1.5"/></g>
<path d="M60 42c4 6 4 12 0 18-4-6-4-12 0-18z" fill="#D4AE5A"/>
<path d="M30 116h60" stroke="#D4AE5A" stroke-width="2"/>
</svg>`;
const logo = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 140" width="540" height="140">
${mark.replace(/<\/?svg[^>]*>/g, '')}
<text x="134" y="78" font-family="'Cormorant Garamond', Georgia, serif" font-size="52" font-weight="600" fill="#5B1520" letter-spacing="1">Mithaiwala</text>
<text x="136" y="108" font-family="Jost, 'Segoe UI', sans-serif" font-size="13" letter-spacing="5" fill="#9A7424">EST. 1987 · PURE GHEE SWEETS</text>
</svg>`;
const divider = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 24" width="240" height="24"><g fill="none" stroke="#C49A3C" stroke-width="1.4"><path d="M0 12h92M148 12h92"/><path d="M120 2c6 5 10 7 16 10-6 3-10 5-16 10-6-5-10-7-16-10 6-3 10-5 16-10z"/></g><g fill="#C49A3C"><circle cx="98" cy="12" r="2.4"/><circle cx="142" cy="12" r="2.4"/><circle cx="120" cy="12" r="2.6"/></g></svg>`;
const jaali = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"><g fill="none" stroke="#C49A3C" stroke-width="1"><path d="M32 6c6 10 16 16 26 26-10 10-20 16-26 26-6-10-16-16-26-26C16 22 26 16 32 6z"/><circle cx="32" cy="32" r="5"/><circle cx="0" cy="0" r="3"/><circle cx="64" cy="0" r="3"/><circle cx="0" cy="64" r="3"/><circle cx="64" cy="64" r="3"/></g></svg>`;

/* ---------- catalogue ---------- */
const categories = [
  { slug: 'classic-mithai', name: 'Classic Mithai', blurb: 'Laddoos, pedas & jalebi the way Dadi made them', art: 'motichoor', bg: '#F4E0C2' },
  { slug: 'dry-fruit', name: 'Dry Fruit Sweets', blurb: 'Kaju, pista & badam — rich and royal', art: 'katli', bg: '#EFE6D2' },
  { slug: 'bengali', name: 'Bengali & Milk Sweets', blurb: 'Soft chhena, syrup-soaked & festive', art: 'rasgulla', bg: '#E9E0CF' },
  { slug: 'sugar-free', name: 'Sugar-Free', blurb: 'Sweetened with dates, figs & jaggery', art: 'dates', bg: '#E8E4CF' },
  { slug: 'namkeen', name: 'Namkeen', blurb: 'Crunchy companions for chai time', art: 'bhujia', bg: '#F3E3C4' },
  { slug: 'gift-hampers', name: 'Gift Hampers', blurb: 'Boxed for weddings, festivals & teams', art: 'hamper-maroon', bg: '#F2DCCF' },
];

const P = (id, name, cat, price, art, bg, short, extra = {}) => ({ id, name, cat, price, art, bg, short, ...extra });
const products = [
  P('motichoor-laddoo', 'Motichoor Laddoo', 'classic-mithai', 480, 'motichoor', '#F4E0C2', 'Tiny gram-flour pearls fried in desi ghee, bound in saffron syrup.', { badge: 'Bestseller', rating: 4.9, reviews: 312, featured: true }),
  P('besan-laddoo', 'Besan Laddoo', 'classic-mithai', 440, 'besan', '#F1E4CC', 'Slow-roasted gram flour, ghee and cardamom — nutty, melt-in-mouth.', { rating: 4.8, reviews: 204, featured: true }),
  P('mathura-peda', 'Mathura Peda', 'classic-mithai', 460, 'peda', '#F2E2CA', 'Caramelised khoya pressed by hand, finished with a saffron dot.', { rating: 4.7, reviews: 146 }),
  P('kesari-jalebi', 'Kesari Jalebi', 'classic-mithai', 320, 'jalebi', '#F6E4C6', 'Crisp spirals soaked in saffron syrup. Best enjoyed warm.', { badge: 'Weekends', rating: 4.8, reviews: 98 }),
  P('mysore-pak', 'Ghee Mysore Pak', 'classic-mithai', 520, 'mysore', '#F3E1C0', 'Porous, golden and generous with ghee — a southern classic.', { rating: 4.6, reviews: 77, featured: true }),
  P('soan-papdi', 'Pista Soan Papdi', 'classic-mithai', 290, 'soan', '#F2E6CF', 'Flaky, airy layers pulled by hand and dusted with pistachio.', { rating: 4.5, reviews: 63 }),
  P('kaju-katli', 'Kesar Kaju Katli', 'dry-fruit', 850, 'katli', '#EFE6D2', 'Cashew fudge kissed with saffron and finished in silver vark.', { badge: 'Bestseller', rating: 4.9, reviews: 421, featured: true }),
  P('pista-barfi', 'Pista Barfi', 'dry-fruit', 920, 'pista', '#E9E7D2', 'Iranian pistachios ground with khoya — rich, green, glorious.', { rating: 4.8, reviews: 132, featured: true }),
  P('kalakand', 'Kalakand', 'bengali', 540, 'kalakand', '#EEE6D3', 'Grainy, moist milk cake set overnight, topped with pistachio.', { rating: 4.7, reviews: 118, featured: true }),
  P('rasgulla', 'Spongy Rasgulla (12 pc)', 'bengali', 380, 'rasgulla', '#E9E0CF', 'Cloud-soft chhena balls in light sugar syrup.', { rating: 4.6, reviews: 190, weights: false }),
  P('gulab-jamun', 'Gulab Jamun (12 pc)', 'bengali', 360, 'jamun', '#F1DFC9', 'Khoya dumplings fried low and slow, soaked in rose-cardamom syrup.', { badge: 'Hot pick', rating: 4.8, reviews: 256, weights: false, featured: true }),
  P('anjeer-barfi', 'Sugar-Free Anjeer Barfi', 'sugar-free', 980, 'anjeer', '#E8E4CF', 'Figs, dates and nuts — no added sugar, all indulgence.', { rating: 4.7, reviews: 84 }),
  P('dates-laddoo', 'Dates & Nut Laddoo', 'sugar-free', 760, 'dates', '#ECE3CF', 'Medjool dates rolled with almonds, cashews and toasted sesame.', { badge: 'No sugar', rating: 4.6, reviews: 71 }),
  P('bikaneri-bhujia', 'Bikaneri Bhujia', 'namkeen', 220, 'bhujia', '#F3E3C4', 'Thin moth-bean sev, peppery and impossibly crunchy.', { rating: 4.7, reviews: 143 }),
  P('masala-kaju', 'Masala Kaju', 'namkeen', 640, 'kaju', '#F2E1C8', 'Whole cashews roasted with chaat masala and black pepper.', { rating: 4.8, reviews: 95 }),
  P('royal-diwali-hamper', 'Royal Diwali Hamper', 'gift-hampers', 2499, 'hamper-maroon', '#F2DCCF', 'Kaju katli, motichoor, pista barfi, masala kaju & a brass diya.', { badge: 'Festive', rating: 4.9, reviews: 58, weights: false, featured: true, sizes: [['Classic', 1], ['Grand', 1.6]] }),
  P('shagun-wedding-box', 'Shagun Wedding Box', 'gift-hampers', 1850, 'hamper-gold', '#F1E2C8', 'Gilded box of six signature sweets — made for baraat & bidaai.', { rating: 4.8, reviews: 41, weights: false, sizes: [['9 pc', 1], ['16 pc', 1.7]] }),
  P('rakhi-treat-box', 'Rakhi Treat Box', 'gift-hampers', 1299, 'hamper-pink', '#F3DAD3', 'Handmade rakhi, roli-chawal and an assortment of mithai.', { rating: 4.7, reviews: 36, weights: false }),
];
const WEIGHTS = [['250 g', .55], ['500 g', 1], ['1 kg', 1.9]];
const DESC = {
  'classic-mithai': 'Made every morning in small batches in our Chandni Chowk-style kitchen. We use A2 cow ghee, unbleached sugar and no preservatives — so we pack to order and ship the same day.',
  'dry-fruit': 'Our dry-fruit sweets are ground on stone and cooked over a low flame until they leave the kadhai clean. Nuts are sourced whole and roasted in-house.',
  'bengali': 'Chhena is split fresh every dawn from full-cream milk. Packed in sealed tins with syrup so they reach you as soft as they left us.',
  'sugar-free': 'Naturally sweetened with dates, figs and a touch of jaggery. No refined sugar, no artificial sweeteners — suitable for mindful indulgence.',
  'namkeen': 'Fried in cold-pressed groundnut oil and seasoned with spices we grind ourselves. Sealed in nitrogen-flushed pouches for lasting crunch.',
  'gift-hampers': 'Hand-assembled in reusable keepsake boxes. Add a personal note at checkout — we write it by hand.',
};
const SHELF = { 'classic-mithai': '7 days', 'dry-fruit': '15 days', 'bengali': '4 days, refrigerated', 'sugar-free': '20 days', 'namkeen': '45 days', 'gift-hampers': 'See individual items' };

/* ---------- write files ---------- */
const write = (rel, s) => { fs.writeFileSync(path.join(ROOT, rel), s); console.log('  ✓', rel); };
console.log('Generating assets…');
write('assets/images/logo.svg', logo);
write('assets/images/logo-mark.svg', mark);
write('assets/images/favicon.svg', mark);
write('assets/images/divider.svg', divider);
write('assets/images/pattern-jaali.svg', jaali);
write('assets/images/banners/hero-laddoo.svg', hero);
write('assets/images/banners/story-kadhai.svg', story);
write('assets/images/banners/hamper-banner.svg', hamperBanner);
Object.entries(moments).forEach(([k, s]) => write(`assets/images/moments/${k}.svg`, s));
categories.forEach((c, i) => write(`assets/images/categories/${c.slug}.svg`, productScene(c.art, c.bg, 100 + i)));
products.forEach((p, i) => write(`assets/images/products/${p.id}.svg`, productScene(p.art, p.bg, 200 + i)));

const photo = (name, fallback) => fs.existsSync(path.join(IMG, 'photos', name + '.jpg')) ? `assets/images/photos/${name}.jpg` : fallback;
const shopData = {
  categories: categories.map(({ slug, name, blurb }) => ({ slug, name, blurb, image: photo('cat-' + slug, `assets/images/categories/${slug}.svg`), illustration: `assets/images/categories/${slug}.svg` })),
  products: products.map(p => ({
    id: p.id, name: p.name, category: p.cat, price: p.price, image: photo(p.id, `assets/images/products/${p.id}.svg`), illustration: `assets/images/products/${p.id}.svg`,
    short: p.short, description: DESC[p.cat], shelfLife: SHELF[p.cat],
    badge: p.badge || null, rating: p.rating, reviews: p.reviews, featured: !!p.featured,
    options: p.sizes ? { label: 'Size', values: p.sizes.map(([l, m]) => ({ label: l, price: Math.round(p.price * m / 10) * 10 })) }
      : p.weights === false ? null
        : { label: 'Weight', values: WEIGHTS.map(([l, m]) => ({ label: l, price: Math.round(p.price * m / 10) * 10 })) },
  })),
};
write('assets/js/products.js', `/* Auto-generated by tools/generate-assets.js — edit the product list there and re-run. */\nwindow.MW_DATA = ${JSON.stringify(shopData, null, 2)};\n`);

// WooCommerce CSV (Products › Import). Variable products get one row per variation.
const esc = v => { v = v == null ? '' : String(v); return /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v; };
const head = ['ID', 'Type', 'SKU', 'Name', 'Parent', 'Published', 'Is featured?', 'Visibility in catalog', 'Short description', 'Description', 'In stock?', 'Regular price', 'Categories', 'Tags', 'Images', 'Attribute 1 name', 'Attribute 1 value(s)', 'Attribute 1 visible', 'Attribute 1 global', 'Attribute 1 default'];
const rows = [head];
const catName = s => categories.find(c => c.slug === s).name;
shopData.products.forEach(p => {
  const sku = 'MW-' + p.id.toUpperCase();
  const img = `https://YOUR-DOMAIN.com/wp-content/uploads/mithaiwala/${p.id}.jpg`;
  if (!p.options) {
    rows.push(['', 'simple', sku, p.name, '', 1, p.featured ? 1 : 0, 'visible', p.short, p.description, 1, p.price, catName(p.category), p.badge || '', img, '', '', '', '', '']);
  } else {
    rows.push(['', 'variable', sku, p.name, '', 1, p.featured ? 1 : 0, 'visible', p.short, p.description, 1, '', catName(p.category), p.badge || '', img,
      p.options.label, p.options.values.map(v => v.label).join(', '), 1, 0, p.options.values[1] ? p.options.values[1].label : p.options.values[0].label]);
    p.options.values.forEach(v => rows.push(['', 'variation', `${sku}-${v.label.replace(/\s/g, '').toUpperCase()}`, `${p.name} - ${v.label}`, sku, 1, 0, 'visible', '', '', 1, v.price, '', '', '', p.options.label, v.label, '', 0, '']));
  }
});
write('assets/data/woocommerce-products.csv', rows.map(r => r.map(esc).join(',')).join('\n') + '\n');
console.log('Done.');
