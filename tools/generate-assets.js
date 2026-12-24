/*
 * Mithaiwala — asset generator
 * --------------------------------------------------------------
 * Builds the placeholder artwork (SVG), the storefront product
 * data (assets/js/products.js) and a WooCommerce import CSV
 * (assets/data/woocommerce-products.csv) from one product list.
 *
 * Run:  node tools/generate-assets.js
 *
 * Illustrations are drawn from code and only used where there is no
 * real shop photo in assets/images/photos/ (see README there).
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const IMG = path.join(ROOT, 'assets', 'images');
['products', 'categories'].forEach(d =>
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
    case 'kulfi-malai': case 'kulfi-kesar': case 'kulfi-mango': case 'kulfi-pista': {
      plate(d, cx, cy, 320, 122);
      const col = { 'kulfi-malai': ['#F7EBD0', '#DCC79C'], 'kulfi-kesar': ['#F6D98C', '#D9AE52'], 'kulfi-mango': ['#F6B54A', '#D88A20'], 'kulfi-pista': ['#D3DE9A', '#A9BA62'] }[kind];
      [[-150, -10, -22], [150, -10, 22], [0, -40, 0]].forEach(([x, y, rot]) => {
        const nuts = Array.from({ length: 10 }, () => `<ellipse cx="${d.rand(-32, 32).toFixed(1)}" cy="${d.rand(-80, -10).toFixed(1)}" rx="7" ry="2.6" fill="${d.pick(['#8FB24A', '#6E9636', '#E9D9A6'])}" transform="rotate(${d.rand(0, 180).toFixed(0)})"/>`).join('');
        d.add(`<g transform="translate(${cx + x} ${cy + y - 120}) rotate(${rot}) scale(1.35)"><rect x="-6" y="50" width="12" height="80" rx="5" fill="#D9B27A"/><path d="M-48 -84 Q0 -112 48 -84 L22 60 Q0 72 -22 60 Z" fill="${col[0]}" stroke="${col[1]}" stroke-width="3"/><path d="M-30 -74 Q0 -92 30 -74" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="7" stroke-linecap="round"/>${nuts}</g>`);
      });
      break;
    }
    case 'hamper-maroon': hamper(d, cx, cy + 40, 330, { top: '#7A1F2B', left: '#5B1520', right: '#46101A' }, '#D9B25A'); break;
    case 'hamper-gold': hamper(d, cx, cy + 40, 330, { top: '#E6C676', left: '#C9A24A', right: '#AD8634' }, '#7A1F2B'); break;
    case 'hamper-pink': hamper(d, cx, cy + 40, 330, { top: '#E9A2A6', left: '#D07B83', right: '#B8636C' }, '#C49A3C'); break;
  }
  if (kind.startsWith('hamper')) { marigold(d, 150, 690, 46); marigold(d, 660, 700, 38); }
  return d.toString();
}

/* ---------- brand marks ---------- */
// Brand logo and favicon are the client's real logo, traced to vector: see assets/images/brand/ (not generated).
const divider = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 24" width="240" height="24"><g fill="none" stroke="#C49A3C" stroke-width="1.4"><path d="M0 12h92M148 12h92"/><path d="M120 2c6 5 10 7 16 10-6 3-10 5-16 10-6-5-10-7-16-10 6-3 10-5 16-10z"/></g><g fill="#C49A3C"><circle cx="98" cy="12" r="2.4"/><circle cx="142" cy="12" r="2.4"/><circle cx="120" cy="12" r="2.6"/></g></svg>`;
const jaali = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"><g fill="none" stroke="#C49A3C" stroke-width="1"><path d="M32 6c6 10 16 16 26 26-10 10-20 16-26 26-6-10-16-16-26-26C16 22 26 16 32 6z"/><circle cx="32" cy="32" r="5"/><circle cx="0" cy="0" r="3"/><circle cx="64" cy="0" r="3"/><circle cx="0" cy="64" r="3"/><circle cx="64" cy="64" r="3"/></g></svg>`;

/* ---------- catalogue ----------
 * Products and per-kg prices are taken from the shop's own price board
 * (assets/images/shop/menus/price-board-sweets-namkeen.jpg).
 * price = per kg. Weight options are 250 g / 500 g / 1 kg of that.
 * prices: [[label, price]] sets fixed prices instead (packs, boxes).
 * A real photo at assets/images/photos/<id>.jpg is used when present,
 * otherwise the drawn illustration.
 */
const categories = [
  { slug: 'ladoo', name: 'Ladoos', blurb: 'Motichoor, boondi, besan, panjiri & alsi', art: 'motichoor', bg: '#F4E0C2' },
  { slug: 'barfi', name: 'Barfi & Kalakand', blurb: 'Milk cake, kalakand & classic barfis', art: 'kalakand', bg: '#EEE6D3' },
  { slug: 'bengali', name: 'Syrup & Bengali Sweets', blurb: 'Gulab jamun, rasgulla, cham-cham & jalebi', art: 'rasgulla', bg: '#E9E0CF' },
  { slug: 'dry-fruit', name: 'Kaju & Dry Fruit', blurb: 'Kaju barfi, rolls, badam & anjeer', art: 'katli', bg: '#EFE6D2' },
  { slug: 'peda-halwa', name: 'Peda, Halwa & More', blurb: 'Pedas, halwas, patisa, petha & gujia', art: 'peda', bg: '#F2E2CA' },
  { slug: 'namkeen', name: 'Namkeen', blurb: 'Mathris, paras, masala nuts & NZ-made packs', art: 'bhujia', bg: '#F3E3C4' },
  { slug: 'kulfi', name: 'Kulfi', blurb: 'Malai, kesar pista, badam pista and mango, all on a stick', art: 'kulfi-kesar', bg: '#F4E6C8' },
  { slug: 'gift-boxes', name: 'Gift Boxes', blurb: 'Mithai boxes for gifting & bulk orders', art: 'hamper-maroon', bg: '#F2DCCF' },
];

const P = (id, name, cat, price, art, short, extra = {}) => ({ id, name, cat, price, art, bg: (categories.find(c => c.slug === cat) || {}).bg, short, ...extra });
const products = [
  // Ladoos
  P('motichoor-laddoo', 'Motichoor Ladoo', 'ladoo', 26, 'motichoor', 'Tiny boondi pearls fried in ghee and bound into soft, melt-in-the-mouth ladoos.', { featured: true }),
  P('boondi-laddoo', 'Boondi Ladoo', 'ladoo', 26, 'motichoor', 'Larger boondi pearls soaked in syrup and rolled by hand.'),
  P('besan-laddoo', 'Besan Ladoo', 'ladoo', 35, 'besan', 'Gram flour roasted in ghee with cardamom: nutty, rich and crumbly.'),
  P('panjiri-laddoo', 'Panjiri Ladoo', 'ladoo', 35, 'dates', 'Wholewheat flour roasted in ghee with nuts, a Punjabi winter favourite.'),
  P('panjiri-laddoo-dry-fruit', 'Panjiri Ladoo with Dry Fruit & Khoya', 'ladoo', 40, 'dates', 'Our panjiri ladoo made richer with dry fruit and khoya.'),
  P('alsi-laddoo', 'Alsi Ladoo', 'ladoo', 35, 'dates', 'Flaxseed (alsi) ladoo with ghee and nuts.'),
  // Barfi & kalakand
  P('milk-cake', 'Milk Cake', 'barfi', 40, 'kalakand', 'Milk cooked down slowly and set into grainy slabs with a caramelised centre.'),
  P('white-kalakand', 'White Kalakand', 'barfi', 40, 'kalakand', 'Soft, moist kalakand made from reduced NZ milk.'),
  P('kesar-kalakand', 'Kesar Kalakand', 'barfi', 40, 'kalakand', 'Kalakand flavoured with saffron.'),
  P('anjeer-kalakand', 'Anjeer Kalakand', 'barfi', 40, 'anjeer', 'Kalakand with figs (anjeer) folded through.'),
  P('bikaneri-barfi', 'Bikaneri Barfi', 'barfi', 40, 'pista', 'Milk barfi in the style of Bikaner, Rajasthan.'),
  P('gajrela-barfi', 'Gajrela Barfi', 'barfi', 40, 'mysore', 'Carrot halwa (gajrela) set into barfi.'),
  P('coconut-barfi', 'Coconut Barfi', 'barfi', 40, 'soan', 'Coconut and milk barfi, soft and fragrant.'),
  P('besan-barfi', 'Besan Barfi', 'barfi', 35, 'mysore', 'Gram flour roasted in ghee and set into barfi.'),
  // Syrup & Bengali sweets
  P('gulab-jamun', 'Gulab Jamun in Syrup', 'bengali', 30, 'jamun', 'Soft khoya dumplings soaked in syrup.', { featured: true }),
  P('gulab-jamun-dry', 'Gulab Jamun (Dry)', 'bengali', 35, 'jamun', 'Gulab jamun drained of syrup, easy to pack and share.'),
  P('rasgulla', 'Rasgulla in Syrup', 'bengali', 30, 'rasgulla', 'Spongy chhena balls in light syrup.', { featured: true }),
  P('rasgulla-dry', 'Rasgulla (Dry)', 'bengali', 35, 'rasgulla', 'Rasgulla drained of syrup.'),
  P('cham-cham', 'Cham-Cham', 'bengali', 32, 'rasgulla', 'Oval chhena sweets, soft and lightly sweet.'),
  P('cham-cham-khoya', 'Cham-Cham with Khoya', 'bengali', 40, 'rasgulla', 'Cham-cham finished with khoya.'),
  P('jalebi', 'Jalebi', 'bengali', 25, 'jalebi', 'Crisp spirals soaked in syrup.', { featured: true }),
  P('balusahi', 'Balusahi', 'bengali', 40, 'peda', 'Flaky, glazed balusahi.'),
  // Kaju & dry fruit
  P('kaju-barfi', 'Kaju Barfi', 'dry-fruit', 45, 'katli', 'Smooth cashew barfi (kaju katli), cut into diamonds.', { featured: true }),
  P('kaju-kesar-barfi', 'Kaju Kesar Barfi', 'dry-fruit', 50, 'katli', 'Cashew barfi flavoured with saffron.'),
  P('kaju-roll', 'Kaju Kesar Roll', 'dry-fruit', 50, 'katli', 'Rolled cashew sweet with a saffron (kesar) centre, finished with silver leaf.'),
  P('watermelon-kaju', 'Watermelon Kaju', 'dry-fruit', 50, 'katli', 'Cashew sweet shaped and coloured like little watermelon slices.', { featured: true }),
  P('badam-roll', 'Badam Roll', 'dry-fruit', 50, 'katli', 'Rolled almond sweet.'),
  P('badam-barfi', 'Khoya Badam Barfi', 'dry-fruit', 50, 'katli', 'Soft khoya barfi topped with sliced almonds and pistachio.'),
  P('anjeer-barfi', 'Anjeer Barfi', 'dry-fruit', 50, 'anjeer', 'Rich fig barfi.'),
  // Peda, halwa & more
  P('white-peda', 'White Peda', 'peda-halwa', 40, 'peda', 'Classic milk peda, soft and lightly sweet.'),
  P('kesar-peda', 'Kesar Peda', 'peda-halwa', 40, 'peda', 'Milk peda flavoured with saffron.'),
  P('karachi-halwa', 'Karachi Halwa', 'peda-halwa', 35, 'kalakand', 'Glossy, chewy Karachi halwa with nuts.'),
  P('patisa', 'Patisa', 'peda-halwa', 35, 'soan', 'Flaky, layered patisa that melts on the tongue.'),
  P('petha', 'Petha', 'peda-halwa', 30, 'kalakand', 'Translucent ash-gourd petha.', { featured: true }),
  P('gujia', 'Gujia', 'peda-halwa', 45, 'peda', 'Crisp pastry filled with sweet khoya and nuts.'),
  // Namkeen
  P('nz-namkeen-pack', 'NZ-Made Namkeen Pack', 'namkeen', 9.99, 'bhujia', 'Our New Zealand-made namkeen, packed fresh. $9.99 a pack or 3 for $19.99. Add your favourite varieties in the order note.', { featured: true, badge: '3 for $19.99', prices: [['1 pack', 9.99], ['3 packs', 19.99]] }),
  // Bagged namkeen confirmed from the pack labels in the shop photos (see deliverables/product-catalogue). Pack price to be confirmed by the client.
  P('bhujia-hot', 'Bhujia (Hot)', 'namkeen', 9.99, 'bhujia', 'Spicy chickpea-flour bhujia, made by Mithaiwala in New Zealand. Ingredients (from the pack label): chick pea flour, vegetable oil (canola), salt, red chilli powder. May contain traces of peanuts.', { badge: '3 for $19.99', prices: [['1 pack', 9.99], ['3 packs', 19.99]] }),
  P('besan-ganthiya', 'Besan Ganthiya', 'namkeen', 9.99, 'bhujia', 'Crunchy besan ganthiya, made by Mithaiwala in New Zealand.', { badge: '3 for $19.99', prices: [['1 pack', 9.99], ['3 packs', 19.99]] }),
  P('besan-papri', 'Besan Papri', 'namkeen', 9.99, 'bhujia', 'Crisp besan papri, made by Mithaiwala in New Zealand.', { badge: '3 for $19.99', prices: [['1 pack', 9.99], ['3 packs', 19.99]] }),
  P('masala-boondi', 'Masala Boondi', 'namkeen', 9.99, 'bhujia', 'Crunchy spiced boondi, made by Mithaiwala in New Zealand.', { badge: '3 for $19.99', prices: [['1 pack', 9.99], ['3 packs', 19.99]] }),
  P('moong-dal', 'Moong Dal', 'namkeen', 9.99, 'bhujia', 'Crisp fried moong dal, made by Mithaiwala in New Zealand.', { badge: '3 for $19.99', prices: [['1 pack', 9.99], ['3 packs', 19.99]] }),
  P('masala-para', 'Masala Para', 'namkeen', 25, 'bhujia', 'Crisp, spiced flour paras.'),
  P('gud-para', 'Gud Para', 'namkeen', 25, 'bhujia', 'Crisp paras coated in jaggery (gud).'),
  P('shakar-para', 'Shakar Para', 'namkeen', 25, 'bhujia', 'Crisp, sugar-coated paras.'),
  P('methi-mathri', 'Methi Mathri', 'namkeen', 25, 'bhujia', 'Flaky mathri with fenugreek (methi).'),
  P('palak-mathri', 'Palak Mathri', 'namkeen', 25, 'bhujia', 'Flaky mathri made with spinach (palak).'),
  P('gol-mathri', 'Gol Mathri', 'namkeen', 25, 'bhujia', 'Classic round mathri.'),
  P('tikoni-mathri', 'Tikoni Mathri', 'namkeen', 25, 'bhujia', 'Triangle (tikoni) mathri.'),
  P('karela-mathri', 'Karela Mathri', 'namkeen', 25, 'bhujia', 'Mathri twisted into karela shapes.'),
  P('bhakar-badi', 'Bhakar Badi', 'namkeen', 20, 'bhujia', 'Spiced, rolled bhakarwadi.'),
  P('masala-peas', 'Masala Green Peas', 'namkeen', 20, 'kaju', 'Crunchy roasted green peas with spices.'),
  P('peanuts-salted', 'Salted Peanuts', 'namkeen', 20, 'kaju', 'Roasted, salted peanuts.'),
  P('masala-peanuts', 'Masala Peanuts', 'namkeen', 20, 'kaju', 'Spice-coated, crunchy peanuts.'),
  P('almonds-masala', 'Masala Almonds', 'namkeen', 35, 'kaju', 'Roasted almonds tossed in masala.'),
  P('cashews-salted', 'Salted Cashews', 'namkeen', 35, 'kaju', 'Roasted, salted whole cashews.'),
  // Added at the client's request (24 Dec 2026). Price assumed the same as the other cashews: confirm with the client.
  P('salt-pepper-kaju', 'Salt & Pepper Kaju', 'namkeen', 35, 'kaju', 'Roasted whole cashews tossed with salt and cracked black pepper.'),
  P('cashews-masala', 'Masala Cashews', 'namkeen', 35, 'kaju', 'Whole cashews roasted with masala.', { featured: true }),
  // Kulfi (menu price $4 each)
  P('malai-kulfi', 'Malai Kulfi', 'kulfi', 4, 'kulfi-malai', 'Creamy, classic kulfi made with NZ milk and set on a stick.', { prices: [['4 pack', 16], ['8 pack', 32]] }),
  P('badam-pista-kulfi', 'Badam Pista Kulfi', 'kulfi', 4, 'kulfi-pista', 'Rich kulfi with almonds (badam) and pistachios, made with NZ milk and set on a stick.', { prices: [['4 pack', 16], ['8 pack', 32]] }),
  P('kesar-pista-kulfi', 'Kesar Pista Kulfi', 'kulfi', 4, 'kulfi-kesar', 'Saffron kulfi with pistachio, made with NZ milk and set on a stick.', { prices: [['4 pack', 16], ['8 pack', 32]] }),
  // Mango Kulfi added at the client's request (round 2). All kulfi are $4.00 each, confirmed by the client on 19 Dec 2026.
  P('mango-kulfi', 'Mango Kulfi', 'kulfi', 4, 'kulfi-mango', 'Creamy kulfi with ripe mango pulp, made with NZ milk and set on a stick.', { badge: 'New', prices: [['4 pack', 16], ['8 pack', 32]] }),
  // Gift boxes
  // Gift boxes: sizes and prices from the "Mithai Boxes" menu on the Henderson ordering site, less its 5% app mark-up
  // (Assorted $31.50/$52.50, Kaju Barfi $26.30/$52.50, Dry Fruit Jars $26.30-$63, Dry Fruit Boxes $36.80-$52.50).
  P('mithai-gift-box', 'Assorted Sweets Gift Box', 'gift-boxes', 30, 'hamper-maroon', 'A Mithaiwala gift box filled with an assortment of our sweets. Tell us your favourites in the order note.', { featured: true, prices: [['Medium', 30], ['Large', 50]] }),
  P('kaju-barfi-gift-box', 'Kaju Barfi Gift Box', 'gift-boxes', 25, 'hamper-gold', 'Our kaju barfi, packed in a Mithaiwala gift box.', { prices: [['Medium', 25], ['Large', 50]] }),
  P('dry-fruit-jar-box', 'Dry Fruit Jar Gift Box', 'gift-boxes', 25, 'hamper-pink', 'Dry fruits in glass jars, set in a gift box. Choose 2, 3, 4 or 6 jars.', { prices: [['2 jars', 25], ['3 jars', 30], ['4 jars', 45], ['6 jars', 60]] }),
  P('dry-fruit-box', 'Dry Fruit Gift Box', 'gift-boxes', 35, 'hamper-gold', 'A dry fruit gift box in three sizes: 4 square, 6 square or jumbo.', { prices: [['4 square', 35], ['6 square', 40], ['Jumbo', 50]] }),
];
const WEIGHTS = [['250 g', .25], ['500 g', .5], ['1 kg', 1]];
const BASE = 'Made fresh in our New Zealand kitchens with NZ milk and NZ ghee. 100% vegetarian.';
const DESC = {
  'namkeen': 'Made fresh in New Zealand using ingredients bought here in New Zealand, then packed fresh so it travels well to any town in the country. 100% vegetarian.',
  'kulfi': 'Made with NZ milk and kept frozen. 100% vegetarian. Available in store only: kulfi cannot be delivered.',
  'gift-boxes': BASE + ' For bulk or corporate gifting, contact us for a quote.',
};
// Shelf life is a guide only. Confirm with the kitchen before launch.
const SHELF = { 'ladoo': '7 days', 'barfi': '5 days, refrigerated', 'bengali': '4 days, refrigerated', 'dry-fruit': '15 days', 'peda-halwa': '7 days', 'namkeen': '30 days', 'kulfi': 'Keep frozen', 'gift-boxes': 'See individual sweets' };
const money = n => Math.round(n * 100) / 100;

/* ---------- write files ---------- */
const write = (rel, s) => { fs.writeFileSync(path.join(ROOT, rel), s); console.log('  ✓', rel); };
console.log('Generating assets…');
write('assets/images/divider.svg', divider);
write('assets/images/pattern-jaali.svg', jaali);
categories.forEach((c, i) => write(`assets/images/categories/${c.slug}.svg`, productScene(c.art, c.bg, 100 + i)));
products.forEach((p, i) => write(`assets/images/products/${p.id}.svg`, productScene(p.art, p.bg, 200 + i)));

// ?v= changes whenever a photo file changes, so browsers fetch the new photo instead of a cached copy.
const ver = file => '?v=' + Math.round(fs.statSync(file).mtimeMs / 1000).toString(36);
const photo = (name, fallback) => { const file = path.join(IMG, 'photos', name + '.jpg'); return fs.existsSync(file) ? `assets/images/photos/${name}.jpg${ver(file)}` : fallback; };
const thumb = name => { const file = path.join(IMG, 'photos', 'thumbs', name + '.jpg'); return fs.existsSync(file) ? `assets/images/photos/thumbs/${name}.jpg${ver(file)}` : null; };
const shopData = {
  categories: categories.map(({ slug, name, blurb }) => ({ slug, name, blurb, image: photo('cat-' + slug, `assets/images/categories/${slug}.svg`), illustration: `assets/images/categories/${slug}.svg` })),
  products: products.map(p => ({
    id: p.id, name: p.name, category: p.cat, price: p.price, image: photo(p.id, `assets/images/products/${p.id}.svg`), thumb: thumb(p.id),
    gallery: [2, 3, 4, 5].map(n => p.id + '-' + n).filter(n => fs.existsSync(path.join(IMG, 'photos', n + '.jpg'))).map(n => `assets/images/photos/${n}.jpg${ver(path.join(IMG, 'photos', n + '.jpg'))}`),
    storeOnly: p.cat === 'kulfi', // client, 24 Dec 2026: kulfi is sold in store only and cannot be delivered illustration: `assets/images/products/${p.id}.svg`,
    short: p.short, description: DESC[p.cat] || BASE, shelfLife: SHELF[p.cat],
    badge: p.badge || null, featured: !!p.featured, perKg: p.prices ? null : p.price,
    options: p.prices ? { label: p.cat === 'gift-boxes' ? 'Size' : 'Pack', values: p.prices.map(([l, v]) => ({ label: l, price: v })) }
      : { label: 'Weight', values: WEIGHTS.map(([l, m]) => ({ label: l, price: money(p.price * m) })) },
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
