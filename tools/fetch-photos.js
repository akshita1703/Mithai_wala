/*
 * Mithaiwala — real photo fetcher (Wikimedia Commons, free licences only)
 * ----------------------------------------------------------------------
 *   node tools/fetch-photos.js search <outDir>   → candidates.json + review sheet
 *   node tools/fetch-photos.js download          → downloads the picks below into
 *                                                   assets/images/photos/ and writes
 *                                                   assets/images/photos/CREDITS.md
 * Only CC0 / Public domain / CC BY / CC BY-SA images are accepted.
 * CC BY & CC BY-SA require attribution — keep CREDITS.md and the footer
 * "Photo credits" link when you publish.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const UA = 'MithaiwalaSiteBuilder/1.0 (static website photo sourcing; contact via site owner)';
const API = 'https://commons.wikimedia.org/w/api.php';
const OK_LICENSE = /^(cc0|public domain|pd|cc by(-sa)? ?\d(\.\d)?( [a-z]+)?)$/i;

const QUERIES = {
  'motichoor-laddoo': 'motichoor laddu', 'besan-laddoo': 'besan laddu', 'mathura-peda': 'peda sweet',
  'kesari-jalebi': 'jalebi', 'mysore-pak': 'mysore pak', 'soan-papdi': 'soan papdi',
  'kaju-katli': 'kaju katli', 'pista-barfi': 'barfi', 'kalakand': 'kalakand',
  'rasgulla': 'rasgulla', 'gulab-jamun': 'gulab jamun', 'anjeer-barfi': 'anjeer barfi fig',
  'dates-laddoo': 'dates laddu', 'bikaneri-bhujia': 'bhujia namkeen', 'masala-kaju': 'masala cashew',
  'royal-diwali-hamper': 'diwali sweets box', 'shagun-wedding-box': 'mithai box', 'rakhi-treat-box': 'rakhi sweets',
  'hero': 'indian sweets assorted', 'story': 'halwai sweets making', 'shop': 'sweet shop india mithai',
  'diwali': 'diwali diya lamps', 'wedding': 'indian wedding marigold decoration', 'rakhi': 'rakhi raksha bandhan',
  'corporate': 'gift boxes india festival',
  'namkeen': 'namkeen', 'sev': 'sev snack india', 'cashew': 'roasted cashew nuts', 'anjeer': 'anjeer',
  'wedding2': 'hindu wedding ceremony', 'making': 'jalebi making', 'giftbox': 'gift box sweets',
};

const sleep = ms => new Promise(r => setTimeout(r, ms));
const strip = s => (s || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

async function search(q, limit = 10) {
  const u = `${API}?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=${limit}` +
    `&gsrsearch=${encodeURIComponent(q + ' filetype:bitmap')}&prop=imageinfo&iiprop=url|size|mime|extmetadata` +
    `&iiextmetadatafilter=LicenseShortName|Artist|LicenseUrl&iiurlwidth=1200`;
  let j;
  for (let t = 0; t < 4; t++) {
    const r = await fetch(u, { headers: { 'User-Agent': UA } });
    const txt = await r.text();
    try { j = JSON.parse(txt); if (j.error) { j = null; throw 0; } break; } catch (e) { await sleep(5000 * (t + 1)); }
  }
  if (!j) throw new Error('Search failed: ' + q);
  await sleep(1500);
  if (!j.query) return [];
  return Object.values(j.query.pages).sort((a, b) => a.index - b.index).map(p => {
    const i = p.imageinfo[0], m = i.extmetadata || {};
    return {
      title: p.title, page: i.descriptionurl, thumb: i.thumburl, w: i.width, h: i.height, mime: i.mime,
      license: strip(m.LicenseShortName && m.LicenseShortName.value), licenseUrl: strip(m.LicenseUrl && m.LicenseUrl.value),
      artist: strip(m.Artist && m.Artist.value).slice(0, 80),
    };
  }).filter(c => c.mime === 'image/jpeg' && OK_LICENSE.test(c.license) && Math.min(c.w, c.h) >= 700);
}

async function get(url, dest) {
  for (let t = 0; t < 3; t++) {
    const r = await fetch(url, { headers: { 'User-Agent': UA } });
    if (r.ok) { fs.writeFileSync(dest, Buffer.from(await r.arrayBuffer())); await sleep(800); return; }
    await sleep(4000 * (t + 1));
  }
  throw new Error('Failed ' + url);
}

async function runSearch(out) {
  fs.mkdirSync(path.join(out, 'thumbs'), { recursive: true });
  const cf = path.join(out, 'candidates.json');
  const all = fs.existsSync(cf) ? JSON.parse(fs.readFileSync(cf, 'utf8')) : {};
  let html = '<html><body style="margin:0;font:12px sans-serif;background:#fff">';
  for (const [key, q] of Object.entries(QUERIES)) {
    const fresh = !(all[key] && all[key].length);
    const c = fresh ? (await search(q)).slice(0, 6) : all[key];
    all[key] = c; fs.writeFileSync(cf, JSON.stringify(all, null, 2));
    html += `<div style="display:flex;gap:4px;align-items:center;border-bottom:1px solid #ccc"><b style="width:120px">${key}</b>`;
    for (let i = 0; i < c.length; i++) {
      const f = `${key}-${i}.jpg`;
      if (!fresh && fs.existsSync(path.join(out, 'thumbs', f))) { html += `<div style="width:230px;text-align:center"><img src="thumbs/${f}" style="width:230px;height:150px;object-fit:cover"><div>${i} · ${c[i].license}</div></div>`; continue; }
      try { await get(c[i].thumb.replace(/\/\d+px-/, '/330px-'), path.join(out, 'thumbs', f)); } catch (e) { continue; }
      html += `<div style="width:230px;text-align:center"><img src="thumbs/${f}" style="width:230px;height:150px;object-fit:cover"><div>${i} · ${c[i].license}</div></div>`;
    }
    html += '</div>';
    console.log(key, c.length);
  }
  fs.writeFileSync(path.join(out, 'candidates.json'), JSON.stringify(all, null, 2));
  fs.writeFileSync(path.join(out, 'sheet.html'), html + '</body></html>');
}

async function runDownload(candFile, picks) {
  const all = JSON.parse(fs.readFileSync(candFile, 'utf8'));
  const dir = path.join(ROOT, 'assets', 'images', 'photos');
  fs.mkdirSync(dir, { recursive: true });
  let credits = '# Photo credits\n\nPhotos from Wikimedia Commons, used under the licences listed. ' +
    'CC BY / CC BY-SA photos require this attribution to stay published with the site.\n\n| File | Original | Author | Licence |\n|---|---|---|---|\n';
  const manifest = {};
  for (const [key, idx] of Object.entries(picks)) {
    const [src, i] = Array.isArray(idx) ? idx : [key, idx];
    const c = all[src][i];
    const dest = path.join(dir, `${key}.jpg`);
    await get(c.thumb, dest);
    credits += `| ${key}.jpg | [${c.title.replace('File:', '')}](${c.page}) | ${c.artist || 'Unknown'} | [${c.license}](${c.licenseUrl || c.page}) |\n`;
    manifest[key] = { file: `assets/images/photos/${key}.jpg`, title: c.title, page: c.page, artist: c.artist, license: c.license };
    console.log('  ✓', key);
  }
  fs.writeFileSync(path.join(dir, 'CREDITS.md'), credits);
  fs.writeFileSync(path.join(dir, 'credits.json'), JSON.stringify(manifest, null, 2));
}

const [mode, arg, pickJson] = process.argv.slice(2);
(mode === 'search' ? runSearch(arg) : runDownload(arg, JSON.parse(fs.readFileSync(pickJson, 'utf8'))))
  .catch(e => { console.error(e); process.exit(1); });
