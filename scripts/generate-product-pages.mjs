// SEO Phase 2 (25 Dec 2026) + Phase 3 (26 Dec 2026): sirf PHOTO wale
// product ka alag static page, "Buy Saaf online" jaise search ke liye.
// Atul ka niyam (26 Dec): bina photo wale product par page NAHI hoga abhi.
// Rate walo par rate, baaki par WhatsApp rate-confirm (rate invent nahi). Rate src/App.tsx ke PRICES se hi aate hain —
// yahan koi naya rate nahi likha jata. Build se pehle chalta hai,
// public/product/<slug>/index.html aur public/sitemap.xml banata hai.
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://www.atulbeejagency.in';
const WHATSAPP = '919758864035';
const PHONE_DISPLAY = '8630883629';
const TODAY = new Date().toISOString().slice(0, 10);

// --- PRICES src/App.tsx se parse karo (ek hi jagah rate rehte hain) ---
const app = readFileSync(join(root, 'src/App.tsx'), 'utf8');
const block = app.match(/const PRICES[^=]*=\s*\{([\s\S]*?)\n\};/);
if (!block) throw new Error('generate-product-pages: PRICES block nahi mila');
const PRICES = {};
for (const line of block[1].split('\n')) {
  const m = line.match(/^\s*'([^']+)':\s*\{([^}]*)\}/);
  if (!m) continue;
  const body = m[2];
  const num = (k) => { const x = body.match(new RegExp(k + ':\\s*(\\d+)')); return x ? Number(x[1]) : undefined; };
  const str = (k) => { const x = body.match(new RegExp(k + ":\\s*'([^']*)'")); return x ? x[1] : undefined; };
  PRICES[m[1]] = { price: num('price'), mrp: num('mrp'), pack: str('pack'), packHi: str('packHi'), tag: str('tag') };
}
// PACKS (26 Dec 2026, Krishna rate + saari packing) bhi App.tsx se hi parse
const packsBlock = app.match(/const PACKS[^=]*=\s*\{([\s\S]*?)\n\};/);
if (!packsBlock) throw new Error('generate-product-pages: PACKS block nahi mila');
const PACKS = {};
for (const line of packsBlock[1].split('\n')) {
  const m = line.match(/^\s*'([^']+)':\s*\[(.*)\],?\s*$/);
  if (!m) continue;
  const opts = [];
  for (const om of m[2].matchAll(/\{pack:'([^']*)',packHi:'([^']*)',price:(\d+)(?:,mrp:(\d+))?(?:,tag:'[^']*')?\}/g)) {
    opts.push({ pack: om[1], packHi: om[2], price: Number(om[3]), mrp: om[4] ? Number(om[4]) : undefined });
  }
  if (!opts.length) throw new Error('PACKS parse fail: ' + m[1]);
  PACKS[m[1]] = opts;
}
const names = Object.keys(PRICES);
if (names.length < 10) throw new Error(`generate-product-pages: sirf ${names.length} rate mile, ruk raha hoon`);
if (Object.keys(PACKS).length < 10) throw new Error('generate-product-pages: PACKS bahut kam mile, ruk raha hoon');

const catalog = JSON.parse(readFileSync(join(root, 'src/catalog.json'), 'utf8'));
const byName = new Map(catalog.map((c) => [c.name, c]));

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const slug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const inr = (n) => '₹' + n.toLocaleString('en-IN');

const items = catalog.filter((c) => c.image).map((c) => {
  const packs = PACKS[c.name];
  const p = packs ? { ...packs[0], packs } : (PRICES[c.name] || {});
  return { name: c.name, ...p, hindi: c.hindi || c.name, brand: c.brand || '', category: c.category || '',
    categoryHindi: c.categoryHindi || '', cropHindi: c.cropHindi || '', image: c.image || '',
    detail: c.detail || {}, slug: slug(c.name) };
});
const seen = new Set();
for (const it of items) {
  if (seen.has(it.slug)) throw new Error('duplicate slug: ' + it.slug);
  seen.add(it.slug);
  if (PRICES[it.name] && (!it.price || !it.pack)) throw new Error('rate/pack missing: ' + it.name);
}

function packQty(pack) {
  const m = String(pack).match(/([\d.]+)\s*(kg|g|L|ml|seeds|pcs|pc)\b/);
  if (!m) return null;
  const n = parseFloat(m[1]); if (!n) return null;
  if (m[2] === 'kg') return { qty: n, unit: 'किलो' };
  if (m[2] === 'g') return { qty: n / 1000, unit: 'किलो' };
  if (m[2] === 'L') return { qty: n, unit: 'लीटर' };
  if (m[2] === 'ml') return { qty: n / 1000, unit: 'लीटर' };
  return { qty: n, unit: m[2] === 'seeds' ? 'बीज' : 'पीस' };
}
function unitRateText(o) {
  const q = packQty(o.pack); if (!q) return '';
  return inr(Math.round(o.price / q.qty)) + '/' + q.unit;
}
function bestPackIdx(opts) {
  let best = -1, bestRate = Infinity;
  opts.forEach((o, i) => { const q = packQty(o.pack); if (q && o.price / q.qty < bestRate) { bestRate = o.price / q.qty; best = i; } });
  return best;
}
function packTable(it) {
  if (!it.packs || it.packs.length < 2) return '';
  const best = bestPackIdx(it.packs);
  return `<h2>सारी पैकिंग और रेट</h2>
<table><tr><th>पैकिंग</th><th>रेट</th><th>MRP</th><th>प्रति इकाई</th></tr>
${it.packs.map((o, i) => `<tr><td>${esc(o.packHi || o.pack)}${i === best ? ' <span class="off" style="background:#1d5c33">सबसे बचत</span>' : ''}</td><td><strong>${inr(o.price)}</strong></td><td>${o.mrp ? inr(o.mrp) : '—'}</td><td>${unitRateText(o) || '—'}</td></tr>`).join('\n')}
</table>
<p>बड़ा पैक लेने पर प्रति किलो/लीटर रेट कम पड़ता है — ऊपर "सबसे बचत" वाला पैक सबसे सस्ता पड़ता है। ऑर्डर के समय अपनी पैकिंग WhatsApp पर बता दें।</p>`;
}

function page(it) {
  const url = `${SITE}/product/${it.slug}/`;
  const off = it.mrp && it.mrp > it.price ? Math.round((1 - it.price / it.mrp) * 100) : 0;
  const img = it.image ? SITE + it.image : `${SITE}/icon-512.png`;
  const wa = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(it.price
    ? `Namaste Atul Beej Agency, mujhe ${it.name} (${it.pack}) ${inr(it.price)} wala order karna hai. Rate aur availability confirm kar dijiye.`
    : `Namaste Atul Beej Agency, mujhe ${it.name} order karna hai. Iska rate aur availability confirm kar dijiye.`)}`;
  const title = it.price
    ? `Buy ${it.name} Online ${it.pack} ${inr(it.price)} | ${it.hindi} रेट – Atul Beej Agency`
    : `Buy ${it.name} Online | ${it.hindi} – Atul Beej Agency Kathfori`;
  const desc = it.price
    ? `Buy ${it.name} online at ${inr(it.price)} (${it.pack}${it.mrp ? `, MRP ${inr(it.mrp)}` : ''}) from Atul Beej Agency, Kathfori, Firozabad. ${it.hindi} ऑनलाइन ऑर्डर करें — ${it.detail.kaam || ''} WhatsApp order: 9758864035, call: ${PHONE_DISPLAY}. All India delivery. Wholesale (थोक) rate ke liye bhi sampark karein.`
    : `Buy ${it.name} online from Atul Beej Agency, Kathfori, Firozabad. ${it.hindi} ऑनलाइन ऑर्डर करें — ${it.detail.kaam || ''} Aaj ka rate aur availability WhatsApp 9758864035 par confirm karein, call: ${PHONE_DISPLAY}. All India delivery. Wholesale (थोक) rate ke liye bhi sampark karein.`;
  const faqs = [
    { q: `${it.name} ka price kya hai?`,
      a: it.packs && it.packs.length > 1 ? `${it.name} ki packing aur rate: ${it.packs.map((o) => `${o.pack} ${inr(o.price)}`).join(', ')}. Rate badal sakta hai, order se pehle WhatsApp 9758864035 par aaj ka rate confirm kar lein.`
        : it.price ? `${it.name} (${it.pack}) ka rate Atul Beej Agency par ${inr(it.price)} hai${it.mrp ? ` (MRP ${inr(it.mrp)})` : ''}. Rate badal sakta hai, order se pehle WhatsApp 9758864035 par aaj ka rate confirm kar lein.`
                   : `${it.name} ka aaj ka rate pack aur availability par nirbhar hai. Sahi rate ke liye WhatsApp 9758864035 par message karein ya ${PHONE_DISPLAY} par call karein.` },
    { q: `${it.name} online kaise order karein?`,
      a: `Is page par "WhatsApp par order karein" button dabayein, ya 9758864035 par product ka naam bhejein. Hum rate aur availability confirm karke order pakka karenge. Dukaan Kathfori, Firozabad mein hai, subah 7 se raat 10 tak khuli hai.` },
    { q: `Kya ${it.name} ki delivery mere yahan hogi?`,
      a: `Haan, Atul Beej Agency se All India delivery hoti hai — chhote-bade sab kisan online order kar sakte hain. Delivery ka kharch aur samay order ke samay WhatsApp par bata diya jayega.` },
    { q: `${it.name} wholesale (thok) rate par milega?`,
      a: `Haan, thok rate ke liye WhatsApp 9758864035 ya call ${PHONE_DISPLAY} par sampark karein. Atul Beej Agency, Kathfori, Firozabad beej, khaad aur dawai ki wholesale aur retail dukaan hai.` },
  ];
  const schema = {
    '@context': 'https://schema.org', '@type': 'Product', name: it.name, alternateName: it.hindi,
    description: it.detail.kaamEn || it.detail.kaam || desc, image: img, url,
    ...(it.brand ? { brand: { '@type': 'Brand', name: it.brand } } : {}),
    category: it.category, keywords: `buy ${it.name} online, ${it.name} price, ${it.name} rate, ${it.hindi} ऑनलाइन, wholesale ${it.name}, ${it.name} thok rate, Kathfori Firozabad`,
    ...(it.packs && it.packs.length > 1 ? { offers: { '@type': 'AggregateOffer', url, priceCurrency: 'INR',
      lowPrice: Math.min(...it.packs.map((o) => o.price)), highPrice: Math.max(...it.packs.map((o) => o.price)),
      offerCount: it.packs.length, availability: 'https://schema.org/InStock',
      seller: { '@type': 'Store', name: 'Atul Beej Agency', telephone: '+91-' + PHONE_DISPLAY } } }
    : it.price ? { offers: { '@type': 'Offer', url, priceCurrency: 'INR', price: it.price,
      availability: 'https://schema.org/InStock',
      seller: { '@type': 'Store', name: 'Atul Beej Agency', telephone: '+91-' + PHONE_DISPLAY,
        address: { '@type': 'PostalAddress', streetAddress: 'Agra-Etawah Highway Road, Near Govt. Primary School, Kathfori',
          addressLocality: 'Firozabad', addressRegion: 'Uttar Pradesh', postalCode: '283142', addressCountry: 'IN' } } } } : {}),
  };
  const faqSchema = { '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a } })) };
  const crumbSchema = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Atul Beej Agency', item: SITE + '/' },
    { '@type': 'ListItem', position: 2, name: 'Buy Online – Saare Product', item: SITE + '/products/' },
    { '@type': 'ListItem', position: 3, name: it.name, item: url } ] };
  const related = items.filter((x) => x.slug !== it.slug && x.category === it.category)
    .sort((a, b) => (b.price ? 1 : 0) - (a.price ? 1 : 0)).slice(0, 6);
  const fact = (k, v) => v ? `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>` : '';
  return `<!doctype html>
<html lang="hi">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}" />
<meta name="keywords" content="buy ${esc(it.name)} online, ${esc(it.name)} price, ${esc(it.name)} rate, ${esc(it.hindi)} ऑनलाइन ऑर्डर, ${esc(it.name)}, wholesale ${esc(it.name)}, thok rate, Kathfori, Firozabad" />
<meta name="robots" content="index, follow" />
<link rel="canonical" href="${url}" />
<meta property="og:type" content="product" />
<meta property="og:site_name" content="Atul Beej Agency" />
<meta property="og:title" content="${esc(title)}" />
<meta property="og:description" content="${esc(desc)}" />
<meta property="og:url" content="${url}" />
<meta property="og:image" content="${esc(img)}" />
<meta property="og:locale" content="hi_IN" />
<link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48" />
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png" />
<link rel="icon" type="image/png" sizes="48x48" href="/favicon-48.png" />
<link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png" />
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
<script type="application/ld+json">${JSON.stringify(schema)}</script>
<script type="application/ld+json">${JSON.stringify(faqSchema)}</script>
<script type="application/ld+json">${JSON.stringify(crumbSchema)}</script>
<style>
*{box-sizing:border-box}body{margin:0;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;background:#f4f7f2;color:#173b2f;line-height:1.55}
header{background:#173b2f;color:#fff;padding:12px 16px;display:flex;align-items:center;gap:12px}
header img{width:44px;height:44px;border-radius:50%;background:#fff}
header a{color:#fff;text-decoration:none}header .shop{font-weight:700;font-size:18px}header .addr{font-size:13px;opacity:.85}
main{max-width:760px;margin:0 auto;padding:16px}
.card{background:#fff;border-radius:16px;padding:20px;box-shadow:0 2px 10px rgba(23,59,47,.08)}
h1{font-size:26px;margin:4px 0 2px}.en{color:#4b6357;font-size:15px;margin:0 0 12px}
.photo{text-align:center;margin:12px 0}.photo img{max-width:100%;max-height:340px;border-radius:12px}
.price{font-size:34px;font-weight:800;color:#173b2f}.mrp{text-decoration:line-through;color:#8a8a8a;font-size:19px;margin-left:8px}
.off{background:#c62828;color:#fff;font-weight:700;border-radius:8px;padding:2px 8px;font-size:14px;margin-left:8px;vertical-align:middle}
.pack{font-size:16px;color:#4b6357}.tag{display:inline-block;background:#e8f3e4;color:#1d5c33;border-radius:999px;padding:2px 12px;font-weight:600;font-size:14px;margin-top:6px}
.btns{display:flex;gap:10px;flex-wrap:wrap;margin:18px 0}
.btn{flex:1;min-width:150px;text-align:center;text-decoration:none;font-weight:700;border-radius:12px;padding:14px 10px;font-size:16px}
.wa{background:#1faa55;color:#fff}.call{background:#fff;color:#173b2f;border:2px solid #173b2f}
table{width:100%;border-collapse:collapse;margin:14px 0}th,td{text-align:left;padding:8px 6px;border-bottom:1px solid #e3eadf;vertical-align:top}
th{width:38%;color:#4b6357;font-weight:600}
h2{font-size:19px;margin:20px 0 6px}p{margin:6px 0}
.rel a{display:inline-block;background:#eef4ea;color:#173b2f;text-decoration:none;border-radius:999px;padding:6px 14px;margin:4px 4px 4px 0;font-size:14px}
footer{max-width:760px;margin:0 auto;padding:8px 16px 32px;color:#4b6357;font-size:14px}
footer a{color:#173b2f}
.note{font-size:13px;color:#6b7d72}
</style>
</head>
<body>
<header>
<a href="/"><img src="/icon-192.png" alt="Atul Beej Agency logo" /></a>
<div><a class="shop" href="/">अतुल बीज एजेंसी</a><div class="addr">कठफोरी, फिरोजाबाद · सुबह 7 – रात 10 · कॉल ${PHONE_DISPLAY}</div></div>
</header>
<main>
<div class="card">
<h1>Buy ${esc(it.name)} Online</h1>
<p class="en">${esc(it.hindi)}${it.brand ? ' · ' + esc(it.brand) : ''} · अतुल बीज एजेंसी, कठफोरी, फिरोजाबाद</p>
${it.image ? `<div class="photo"><img src="${esc(it.image)}" alt="${esc(it.hindi)} पैक — अतुल बीज एजेंसी कठफोरी" /></div>` : ''}
${it.price ? `<div><span class="price">${inr(it.price)}</span>${it.mrp ? `<span class="mrp">${inr(it.mrp)}</span>` : ''}${off ? `<span class="off">${off}% OFF</span>` : ''}</div>
<div class="pack">पैकिंग: ${esc(it.packHi || it.pack)}${it.packs && it.packs.length > 1 ? ` · कुल ${it.packs.length} पैकिंग उपलब्ध (नीचे table देखें)` : ''}</div>` : `<div class="pack"><strong>रेट:</strong> आज का रेट WhatsApp पर confirm करें — 9758864035</div>`}
${it.tag ? `<span class="tag">${esc(it.tag)}</span>` : ''}
<div class="btns">
<a class="btn wa" href="${wa}">WhatsApp पर ऑर्डर करें</a>
<a class="btn call" href="tel:+91${PHONE_DISPLAY}">कॉल करें ${PHONE_DISPLAY}</a>
</div>
<table>
${fact('Product', it.name)}
${fact('ब्रांड / Brand', it.brand)}
${fact('पैकिंग / Packing', it.pack)}
${fact('रेट / Price', it.price ? inr(it.price) + (it.mrp ? ` (MRP ${inr(it.mrp)})` : '') : 'WhatsApp पर confirm करें')}
${fact('श्रेणी / Category', it.categoryHindi || it.category)}
${fact('फसल / Crop', it.cropHindi)}
${fact('कंपोज़िशन', it.detail.composition)}
</table>
${packTable(it)}
${it.detail.kaam ? `<h2>काम क्या है</h2><p>${esc(it.detail.kaam)}</p>` : ''}
${it.detail.samasya ? `<h2>किस समस्या के लिए</h2><p>${esc(it.detail.samasya)}</p>` : ''}
${it.detail.savdhani ? `<h2>सावधानी</h2><p>${esc(it.detail.savdhani)}</p>` : ''}
<h2>${esc(it.hindi)} ऑनलाइन कैसे ऑर्डर करें</h2>
<p>1. ऊपर <strong>WhatsApp पर ऑर्डर करें</strong> button dabayein — product ka naam apne aap likha jayega.<br/>
2. Hum aaj ka rate aur availability confirm karenge.<br/>
3. Order pakka hone par All India delivery bheji jayegi. Dukaan se lena ho to: कठफोरी, फिरोजाबाद, सुबह 7 – रात 10.</p>
<h2>सवाल-जवाब</h2>
${faqs.map((f) => `<p><strong>${esc(f.q)}</strong><br/>${esc(f.a)}</p>`).join('\n')}
<p class="note">रेट बदल सकता है — ऑर्डर से पहले WhatsApp पर आज का रेट और उपलब्धता confirm कर लें। मात्रा हमेशा पैक के लेबल के हिसाब से रखें।</p>
${related.length ? `<h2>और product देखें</h2><div class="rel">${related.map((r) => `<a href="/product/${r.slug}/">Buy ${esc(r.hindi)} online${r.price ? ' ' + inr(r.price) : ''}</a>`).join('')}</div>` : ''}
</div>
</main>
<footer>
<p><strong>अतुल बीज एजेंसी</strong> — Agra–Etawah Highway Road, Govt. Primary School के पास, कठफोरी, फिरोजाबाद, UP 283142<br/>
कॉल: <a href="tel:+91${PHONE_DISPLAY}">${PHONE_DISPLAY}</a> · WhatsApp ऑर्डर: 9758864035 · सुबह 7 – रात 10<br/>
बीज, खाद, दवाई और स्प्रे मशीन — All India delivery, छोटे-बड़े सब किसानों के लिए।</p>
<p><a href="/products/">← Buy online: सारे product की list</a> · <a href="/buy-pesticide-online/">Pesticide</a> · <a href="/buy-seeds-online/">Seeds</a> · <a href="/buy-fertilizer-online/">Fertilizer</a> · <a href="/buy-spray-machine-online/">Spray machine</a> · <a href="/salah/">फसल सलाह</a> · <a href="/">Website home</a></p>
</footer>
</body>
</html>
`;
}

rmSync(join(root, 'public/product'), { recursive: true, force: true });
for (const it of items) {
  const dir = join(root, 'public/product', it.slug);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), page(it));
}

const byCat = {};
for (const it of items) (byCat[it.categoryHindi || it.category] ||= []).push(it);
const listHtml = `<!doctype html>
<html lang="hi"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Buy Seeds, Pesticide, Fertilizer Online | सारे Product – Atul Beej Agency Kathfori</title>
<meta name="description" content="Buy pesticide, seeds, fertilizer and spray machine online from Atul Beej Agency, Kathfori, Firozabad. बीज, खाद, दवाई, स्प्रे मशीन ऑनलाइन ऑर्डर — WhatsApp 9758864035, call 8630883629. All India delivery, wholesale rate bhi." />
<link rel="canonical" href="${SITE}/products/" /><meta name="robots" content="index, follow" />
<link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48" />
<link rel="icon" type="image/png" sizes="48x48" href="/favicon-48.png" />
<link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png" />
<style>body{margin:0;font-family:system-ui,sans-serif;background:#f4f7f2;color:#173b2f;line-height:1.6}main{max-width:820px;margin:0 auto;padding:16px}h1{font-size:24px}h2{font-size:18px;margin:22px 0 6px}a{color:#173b2f}li{margin:3px 0}</style>
</head><body><main>
<h1>Buy Online – अतुल बीज एजेंसी के सारे Product</h1>
<p>बीज, खाद, दवाई और स्प्रे मशीन ऑनलाइन ऑर्डर करें। WhatsApp: <a href="https://wa.me/${WHATSAPP}">9758864035</a> · कॉल: <a href="tel:+91${PHONE_DISPLAY}">${PHONE_DISPLAY}</a> · कठफोरी, फिरोजाबाद · All India delivery</p>
${Object.entries(byCat).map(([cat, list]) => `<h2>${esc(cat)}</h2><ul>${list
  .slice().sort((a, b) => (b.price ? 1 : 0) - (a.price ? 1 : 0))
  .map((it) => `<li><a href="/product/${it.slug}/">Buy ${esc(it.name)} online</a> — ${esc(it.hindi)}${it.price ? ` · ${inr(it.price)} (${esc(it.pack)})${it.packs && it.packs.length > 1 ? ` · ${it.packs.length} पैकिंग` : ''}` : ''}</li>`).join('')}</ul>`).join('\n')}
<p><a href="/buy-seeds-online/">Buy seeds online</a> · <a href="/buy-pesticide-online/">Buy pesticide online</a> · <a href="/buy-fertilizer-online/">Buy fertilizer online</a> · <a href="/buy-spray-machine-online/">Buy spray machine online</a> · <a href="/salah/">फसल सलाह</a> · <a href="/wholesale-beej-dawai-khaad/">थोक rate</a></p>
<p><a href="/">← अतुल बीज एजेंसी home</a></p>
</main></body></html>
`;
mkdirSync(join(root, 'public/products'), { recursive: true });
writeFileSync(join(root, 'public/products/index.html'), listHtml);


// ===== SEO Phase 4 (26 Dec 2026): category + sheher/service-area + salah pages =====
// Atul ka kaam: "aas-paas seeds/pesticide/fertilizer/spray machine/salah search
// kare to shop top par, online buy kare to website aaye."
// Niyam: dukaan Kathfori mein hai — dusre sheher mein hone ka jhooth nahi,
// delivery/service-area framing. Rate sirf PRICES se, dose invent nahi.
const catOf = (it) => it.category;
const inCat = (cats) => items.filter((it) => cats.includes(catOf(it)))
  .sort((a, b) => (b.price ? 1 : 0) - (a.price ? 1 : 0));
const cropHas = (word) => items.filter((it) => (it.cropHindi || '').includes(word))
  .sort((a, b) => (b.price ? 1 : 0) - (a.price ? 1 : 0));

const CATEGORIES = [
  { slug: 'buy-seeds-online', cats: ['Vegetable Seeds', 'Maize Seeds', 'Field Crop Seeds'],
    title: 'Buy Seeds Online | सब्जी बीज, मक्का बीज ऑनलाइन – Atul Beej Agency Kathfori Firozabad',
    h1: 'Buy Seeds Online — सब्जी और फसल बीज',
    desc: 'Buy vegetable seeds and crop seeds online from Atul Beej Agency, Kathfori, Firozabad — bhindi, kheera, lauki, torai, makka, bajra hybrid beej. सब्जी बीज ऑनलाइन ऑर्डर, All India delivery, wholesale beej rate bhi. WhatsApp 9758864035, call 8630883629.',
    intro: 'सब्जी बीज और फसल बीज — भिंडी, खीरा, लौकी, तोरई, मक्का, बाजरा के hybrid बीज। जो बीज यहाँ photo के साथ है वही list में है; और बीज चाहिए तो WhatsApp पर नाम भेजो, उपलब्धता confirm कर देंगे।' },
  { slug: 'buy-pesticide-online', cats: ['Crop Protection'],
    title: 'Buy Pesticide Online | कीटनाशक, फफूंदनाशक दवाई ऑनलाइन – Atul Beej Agency Kathfori',
    h1: 'Buy Pesticide Online — फसल सुरक्षा दवाई',
    desc: 'Buy pesticide, fungicide, insecticide and herbicide online from Atul Beej Agency, Kathfori, Firozabad. Aalu jhulsa dawai, sarso mahu dawai, kharpatwar dawai — genuine company product, All India delivery, wholesale dawai rate bhi. WhatsApp 9758864035, call 8630883629.',
    intro: 'कीटनाशक, फफूंदनाशक और खरपतवार दवाई — आलू झुलसा, सरसो माहू, गेहूं खरपतवार समेत हर फसल की दवाई, genuine company pack के साथ। कौनसी दवाई आपके खेत के लिए सही है, पत्ते की photo भेजकर पूछ सकते हो। मात्रा हमेशा पैक के label के हिसाब से।' },
  { slug: 'buy-fertilizer-online', cats: ['Fertilizers', 'Micronutrients'],
    title: 'Buy Fertilizer Online | खाद, माइक्रोन्यूट्रिएंट ऑनलाइन – Atul Beej Agency Kathfori Firozabad',
    h1: 'Buy Fertilizer Online — खाद और माइक्रोन्यूट्रिएंट',
    desc: 'Buy fertilizer, humic acid, nano DAP and micronutrient online from Atul Beej Agency, Kathfori, Firozabad. खाद ऑनलाइन ऑर्डर, All India delivery, wholesale khaad rate bhi. WhatsApp 9758864035, call 8630883629.',
    intro: 'खाद, humic, nano DAP और micronutrient — फसल की बढ़वार और size के लिए। कौनसी खाद कब देनी है, फसल और stage बताकर WhatsApp पर पूछो, सही सलाह मिलेगी।' },
  { slug: 'buy-spray-machine-online', cats: ['Spray Machines & Tools'],
    title: 'Buy Spray Machine Online | Hymatic बैटरी स्प्रेयर ऑनलाइन – Atul Beej Agency Kathfori',
    h1: 'Buy Spray Machine Online — बैटरी स्प्रेयर और औज़ार',
    desc: 'Buy battery sprayer and spray machine online from Atul Beej Agency, Kathfori, Firozabad — Hymatic battery sprayer, power sprayer, nozzle aur parts. स्प्रे मशीन ऑनलाइन ऑर्डर, All India delivery. WhatsApp 9758864035, call 8630883629.',
    intro: 'बैटरी स्प्रेयर, power sprayer, nozzle और spare parts। Hymatic बैटरी स्प्रे मशीन दुकान पर demo के साथ मिलती है, ऑनलाइन ऑर्डर पर All India delivery।' },
];

const CITIES = [
  { slug: 'seeds-pesticide-shop-kathfori', city: 'Kathfori', cityHi: 'कठफोरी', home: true,
    line: 'दुकान यहीं कठफोरी में है — Agra–Etawah Highway Road पर, Govt. Primary School के पास। आकर देखकर ले सकते हो, सुबह 7 से रात 10 तक खुली है।' },
  { slug: 'seeds-pesticide-shop-sirsaganj', city: 'Sirsaganj', cityHi: 'सिरसागंज',
    line: 'सिरसागंज के आलू किसानों के लिए — दुकान कठफोरी में है, सिरसागंज से पास पड़ती है। आलू की दवाई, झुलसा-चेchak की सलाह और ऑनलाइन ऑर्डर पर delivery सिरसागंज तक।' },
  { slug: 'seeds-pesticide-shop-firozabad', city: 'Firozabad', cityHi: 'फिरोजाबाद',
    line: 'फिरोजाबाद जिले के किसानों के लिए बीज, खाद, दवाई और स्प्रे मशीन — दुकान कठफोरी, फिरोजाबाद में है। ऑनलाइन ऑर्डर करो, delivery घर तक; थोक rate भी मिलता है।' },
  { slug: 'seeds-pesticide-shop-jaswantnagar', city: 'Jaswantnagar', cityHi: 'जसवंतनगर',
    line: 'जसवंतनगर के किसानों के लिए — दुकान कठफोरी (फिरोजाबाद) में है, ऑनलाइन ऑर्डर पर बीज-खाद-दवाई की delivery जसवंतनगर तक होती है। रेट WhatsApp पर confirm करके ऑर्डर करो।' },
  { slug: 'seeds-pesticide-shop-etawah', city: 'Etawah', cityHi: 'इटावा',
    line: 'इटावा के किसानों के लिए — दुकान कठफोरी, फिरोजाबाद में है (Agra–Etawah Highway पर)। ऑनलाइन ऑर्डर पर All India delivery, इटावा तक भी। थोक और खुदरा दोनों rate।' },
];

const SALAH = [
  { slug: 'aalu-jhulsa-dawai-salah', title: 'आलू झुलसा दवाई और पहचान | Aalu Jhulsa Salah – Atul Beej Agency Kathfori',
    h1: 'आलू में झुलसा — पहचान और सही कदम',
    desc: 'Aalu jhulsa ki pehchan aur dawai ki salah — kohra aur nami mein jhulsa ka khatra. Patte ki photo WhatsApp 9758864035 par bhejo, Atul Beej Agency Kathfori se sahi salah milegi. Aalu ki dawai online order, All India delivery.',
    body: [
      ['झुलसा कब आता है', 'कोहरा, ओस और नमी ज़्यादा हो तो आलू में झुलसा (late blight) का खतरा बढ़ जाता है। दिसंबर–जनवरी में सिरसागंज–कठफोरी तरफ यही सबसे बड़ी चिंता रहती है।'],
      ['पहचान कैसे करें', 'रोज़ सुबह पत्ते के ऊपर-नीचे देखो। पत्ते पर पानी जैसा गीला धब्बा, किनारे से काला पड़ना और नीचे सफेद रूई जैसी परत दिखे तो देर मत करो — यही शुरुआती पहचान है। शक हो तो पत्ते की साफ photo भेजो।'],
      ['सही कदम', '1. बीमार पत्ते की photo WhatsApp पर भेजो, पहचान confirm करो। 2. दवाई वही लो जो आलू झुलसा के लिए label पर हो। 3. मात्रा label के हिसाब से, ज़्यादा दवाई मतलब ज़्यादा फायदा नहीं। 4. Spray सुबह ओस हटने के बाद या शाम को करो, तेज़ हवा में नहीं।'],
      ['दवाई कहाँ मिलेगी', 'झुलसा की दवाई के genuine company pack दुकान पर हैं — नीचे list देखो, रेट और उपलब्धता WhatsApp पर confirm करके ऑनलाइन ऑर्डर कर सकते हो।'],
    ],
    products: () => cropHas('आलू').filter((it) => it.category === 'Crop Protection').slice(0, 12) },
  { slug: 'sarso-mahu-dawai-salah', title: 'सरसो माहू दवाई और पहचान | Sarso Mahu Salah – Atul Beej Agency Kathfori',
    h1: 'सरसो में माहू — पहचान और सही कदम',
    desc: 'Sarso mahu (aphid) ki pehchan aur dawai ki salah. Phool ke neeche hare keede dikhein to der mat karo — photo WhatsApp 9758864035 par bhejo, Atul Beej Agency Kathfori se salah milegi. Sarso dawai online order.',
    body: [
      ['माहू कब आता है', 'सरसो में फूल आने के समय माहू (aphid) सबसे ज़्यादा नुकसान करता है। ठंड और बादल वाला मौसम इसके लिए अनुकूल होता है।'],
      ['पहचान कैसे करें', 'फूल और ऊपरी टहनी के नीचे देखो — छोटे हरे-काले कीड़े चिपके दिखें, पत्ते मुड़ने लगें और चिपचिपापन आए तो माहू है। शुरुआती stage में पकड़ना सबसे आसान और सस्ता पड़ता है।'],
      ['सही कदम', '1. टहनी की photo भेजकर confirm करो कि माहू ही है। 2. दवाई label पर सरसो/माहू के लिए हो वही लो। 3. फूल पर मधुमक्खी आती है — spray शाम को करो, तेज़ धूप में नहीं। 4. मात्रा label के हिसाब से ही रखो।'],
      ['दवाई कहाँ मिलेगी', 'माहू और कीट की दवाई के pack नीचे हैं — रेट WhatsApp पर confirm करके ऑर्डर करो, All India delivery।'],
    ],
    products: () => items.filter((it) => /Confidor|Alika|Asataf|Tafgor|Osheen|Dominant|Neem/i.test(it.name)).slice(0, 10) },
  { slug: 'gehu-kharpatwar-dawai-salah', title: 'गेहूं खरपतवार दवाई और सलाह | Gehu Kharpatwar Salah – Atul Beej Agency',
    h1: 'गेहूं में खरपतवार — समय पर मारना ही बचत है',
    desc: 'Gehu kharpatwar dawai ki salah — chhota kharpatwar asaan se marta hai, bada ho jaye to kharcha aur nuksan dono badhte hain. Khet ki photo WhatsApp 9758864035 par bhejo. Atul Beej Agency Kathfori, All India delivery.',
    body: [
      ['समय क्यों ज़रूरी है', 'खरपतवार छोटा हो तब दवाई कम लगती है और असर पूरा होता है। बड़ा हो जाने पर दवाई भी ज़्यादा, गेहूं को झटका भी ज़्यादा।'],
      ['पहचान', 'चौड़ी पत्ती वाला खरपतवार है या सकरी पत्ती (घास) वाला — दवाई इसी से तय होती है। दोनों की दवाई अलग होती है, गलत दवाई से पैसा और समय दोनों खराब।'],
      ['सही कदम', '1. खेत की photo भेजो, खरपतवार की पहचान confirm करो। 2. गेहूं की stage (कितने दिन की फसल) बताओ। 3. दवाई और मात्रा label के हिसाब से। 4. Spray के समय खेत में नमी हो तो असर अच्छा होता है।'],
      ['दवाई कहाँ मिलेगी', 'खरपतवार दवाई के pack नीचे हैं — रेट WhatsApp पर confirm करके ऑर्डर करो।'],
    ],
    products: () => items.filter((it) => /KAISER|Avtaar|Axel|Roundup|Glyphosate|Sacrip|2,4-D/i.test(it.name)).slice(0, 10) },
  { slug: 'aalu-size-badhana-salah', title: 'आलू का size कैसे बढ़ाएं | Aalu Size Salah – Atul Beej Agency Kathfori',
    h1: 'आलू का size छोटा रह जाता है? आखिरी 20 दिन खास हैं',
    desc: 'Aalu ka size badhane ki salah — aakhri 20 din paani aur khaad ka time sahi rakho. Fasal ki photo WhatsApp 9758864035 par bhejo, Atul Beej Agency Kathfori se salah milegi. Khaad aur dawai online order.',
    body: [
      ['size कब बनता है', 'आलू का मोटा होना आखिरी stage में तेज़ होता है। इस समय पौधा हरा और स्वस्थ रहे, यही size की असली कुंजी है। पत्ते पहले ही झुलस जाएं या पीले पड़ जाएं तो size वहीं रुक जाता है।'],
      ['आखिरी 20 दिन', '1. पानी बंद मत करो — हल्की नमी बनी रहे, खेत में पानी भरा भी न रहे। 2. खाद का समय गलत मत करो — देर से दी गई खाद पत्ते बढ़ाती है, आलू नहीं। 3. झुलसा से पत्ते बचाओ, हरा पौधा ही आलू मोटा करता है।'],
      ['सही कदम', 'अपनी फसल की photo और बुवाई की तारीख WhatsApp पर भेजो — stage देखकर बताएंगे कि अब क्या करना है और क्या नहीं। कोई product ज़रूरी होगा तो वही बताएंगे जो label पर उस काम के लिए हो।'],
    ],
    products: () => items.filter((it) => ['Fertilizers', 'Micronutrients'].includes(it.category)).slice(0, 10) },
  { slug: 'patta-photo-pehchan-salah', title: 'पत्ते की photo भेजो, बीमारी की पहचान पाओ | Fasal Salah WhatsApp – Atul Beej Agency',
    h1: 'पत्ते की photo भेजो — पहचान हम बताएंगे',
    desc: 'Fasal ke patte ki photo WhatsApp 9758864035 par bhejo, bimari/keede ki pehchan aur sahi salah Atul Beej Agency Kathfori se milegi. Aalu, sarso, gehu, sabzi — beej khaad dawai online order, All India delivery.',
    body: [
      ['photo कैसे भेजें', '1. बीमार पत्ते की पास से साफ photo लो, ऊपर और नीचे दोनों तरफ की। 2. पूरे पौधे और खेत की एक photo भी भेजो। 3. फसल का नाम और बुवाई का समय लिखो।'],
      ['जवाब में क्या मिलेगा', 'पहचान क्या लग रही है, अभी क्या करना है, और दवाई ज़रूरी है तो कौनसी label वाली दवाई — मात्रा हमेशा label के हिसाब से। बिना देखे दवाई नहीं बताते, यही हमारी पहचान है।'],
      ['समय', 'दुकान सुबह 7 से रात 10 तक खुली है। WhatsApp पर photo भेजो, उसी समय में जवाब देने की कोशिश रहती है।'],
    ],
    products: () => inCat(['Crop Protection']).slice(0, 8) },
];

const shell = ({ slugPath, title, desc, h1, intro, bodyHtml, faqs, schemaExtra }) => {
  const url = `${SITE}/${slugPath}/`;
  const faqSchema = { '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) };
  const crumbSchema = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Atul Beej Agency', item: SITE + '/' },
    { '@type': 'ListItem', position: 2, name: h1, item: url } ] };
  return `<!doctype html>
<html lang="hi"><head>
<meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}" />
<meta name="robots" content="index, follow" />
<link rel="canonical" href="${url}" />
<meta property="og:type" content="website" /><meta property="og:site_name" content="Atul Beej Agency" />
<meta property="og:title" content="${esc(title)}" /><meta property="og:description" content="${esc(desc)}" />
<meta property="og:url" content="${url}" /><meta property="og:locale" content="hi_IN" />
<meta property="og:image" content="${SITE}/icon-512.png" />
<link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48" />
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png" />
<link rel="icon" type="image/png" sizes="48x48" href="/favicon-48.png" />
<link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png" />
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
<script type="application/ld+json">${JSON.stringify(faqSchema)}</script>
<script type="application/ld+json">${JSON.stringify(crumbSchema)}</script>
${schemaExtra ? `<script type="application/ld+json">${JSON.stringify(schemaExtra)}</script>` : ''}
<style>
*{box-sizing:border-box}body{margin:0;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;background:#f4f7f2;color:#173b2f;line-height:1.6}
header{background:#173b2f;color:#fff;padding:12px 16px;display:flex;align-items:center;gap:12px}
header img{width:44px;height:44px;border-radius:50%;background:#fff}
header a{color:#fff;text-decoration:none}header .shop{font-weight:700;font-size:18px}header .addr{font-size:13px;opacity:.85}
main{max-width:820px;margin:0 auto;padding:16px}
.card{background:#fff;border-radius:16px;padding:20px;box-shadow:0 2px 10px rgba(23,59,47,.08);margin-bottom:16px}
h1{font-size:25px;margin:4px 0 8px}h2{font-size:19px;margin:20px 0 6px}p{margin:6px 0}
.btns{display:flex;gap:10px;flex-wrap:wrap;margin:18px 0}
.btn{flex:1;min-width:150px;text-align:center;text-decoration:none;font-weight:700;border-radius:12px;padding:14px 10px;font-size:16px}
.wa{background:#1faa55;color:#fff}.call{background:#fff;color:#173b2f;border:2px solid #173b2f}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px;margin:14px 0}
.p{border:1px solid #e3eadf;border-radius:12px;padding:10px;text-decoration:none;color:#173b2f;background:#fff}
.p img{width:100%;height:130px;object-fit:contain}
.p .n{font-weight:700;font-size:14px;margin-top:6px}.p .r{color:#1d5c33;font-weight:700}
.rel a{display:inline-block;background:#eef4ea;color:#173b2f;text-decoration:none;border-radius:999px;padding:6px 14px;margin:4px 4px 4px 0;font-size:14px}
footer{max-width:820px;margin:0 auto;padding:8px 16px 32px;color:#4b6357;font-size:14px}footer a{color:#173b2f}
</style></head><body>
<header><a href="/"><img src="/icon-192.png" alt="Atul Beej Agency logo" /></a>
<div><a class="shop" href="/">अतुल बीज एजेंसी</a><div class="addr">कठफोरी, फिरोजाबाद · सुबह 7 – रात 10 · कॉल ${PHONE_DISPLAY}</div></div></header>
<main><div class="card">
<h1>${esc(h1)}</h1>
${intro ? `<p>${esc(intro)}</p>` : ''}
<div class="btns">
<a class="btn wa" href="https://wa.me/${WHATSAPP}?text=${encodeURIComponent('Namaste Atul Beej Agency, mujhe jaankari chahiye.') }">WhatsApp पर पूछें / ऑर्डर करें</a>
<a class="btn call" href="tel:+91${PHONE_DISPLAY}">कॉल करें ${PHONE_DISPLAY}</a>
</div>
${bodyHtml}
<h2>सवाल-जवाब</h2>
${faqs.map((f) => `<p><strong>${esc(f.q)}</strong><br/>${esc(f.a)}</p>`).join('\n')}
<h2>और देखें</h2><div class="rel">
<a href="/buy-seeds-online/">Buy seeds online</a><a href="/buy-pesticide-online/">Buy pesticide online</a><a href="/buy-fertilizer-online/">Buy fertilizer online</a><a href="/buy-spray-machine-online/">Buy spray machine online</a><a href="/salah/">फसल सलाह</a><a href="/products/">सारे product</a>
</div>
</div></main>
<footer><p><strong>अतुल बीज एजेंसी</strong> — Agra–Etawah Highway Road, Govt. Primary School के पास, कठफोरी, फिरोजाबाद, UP 283142<br/>
कॉल: <a href="tel:+91${PHONE_DISPLAY}">${PHONE_DISPLAY}</a> · WhatsApp ऑर्डर: 9758864035 · सुबह 7 – रात 10<br/>
बीज, खाद, दवाई और स्प्रे मशीन — All India delivery, थोक और खुदरा। आलू की दवाई मिलती है।</p>
<p><a href="/">← Website home</a></p></footer>
</body></html>`;
};

const productGrid = (list) => `<div class="grid">${list.map((it) => `
<a class="p" href="/product/${it.slug}/"><img src="${esc(it.image)}" alt="${esc(it.hindi)} पैक" loading="lazy" />
<div class="n">${esc(it.hindi)}</div><div>${esc(it.name)}</div>
<div class="r">${it.price ? inr(it.price) + ' · ' + esc(it.pack) + (it.packs && it.packs.length > 1 ? ` · ${it.packs.length} पैकिंग` : '') : 'रेट WhatsApp पर'}</div></a>`).join('')}</div>`;

const extraUrls = [];
const writePage = (slugPath, html, priority) => {
  const dir = join(root, 'public', slugPath);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), html);
  extraUrls.push({ loc: `${SITE}/${slugPath}/`, priority });
};

for (const c of CATEGORIES) {
  const list = inCat(c.cats);
  writePage(c.slug, shell({
    slugPath: c.slug, title: c.title, desc: c.desc, h1: c.h1, intro: c.intro,
    bodyHtml: `<h2>Product list (${list.length})</h2>${productGrid(list)}
<p>रेट जिस product पर लिखा है वही है; बाकी का आज का रेट WhatsApp 9758864035 पर confirm करो। थोक (wholesale) rate के लिए भी वहीं संपर्क करो।</p>`,
    faqs: [
      { q: 'Online order kaise karein?', a: 'Product par click karke WhatsApp button dabayein, ya 9758864035 par product ka naam bhejein. Rate aur availability confirm karke order pakka hoga, All India delivery.' },
      { q: 'Dukaan kahan hai, kab khulti hai?', a: 'Atul Beej Agency, Agra-Etawah Highway Road, Govt. Primary School ke paas, Kathfori, Firozabad. Subah 7 se raat 10 tak khuli hai. Call: 8630883629.' },
      { q: 'Wholesale (thok) rate milega?', a: 'Haan, beej khaad dawai thok rate par bhi milti hai. WhatsApp 9758864035 ya call 8630883629 par sampark karein.' },
    ],
    schemaExtra: { '@context': 'https://schema.org', '@type': 'ItemList', name: c.h1,
      itemListElement: list.map((it, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/product/${it.slug}/`, name: it.name })) },
  }), '0.9');
}

for (const c of CITIES) {
  const top = inCat(['Crop Protection', 'Vegetable Seeds', 'Fertilizers', 'Spray Machines & Tools']).slice(0, 12);
  writePage(c.slug, shell({
    slugPath: c.slug,
    title: `Seeds Pesticide Shop ${c.city} | ${c.cityHi} के पास बीज दवाई दुकान – Atul Beej Agency`,
    desc: `Seeds, pesticide, fertilizer and spray machine shop for ${c.city} farmers — Atul Beej Agency, Kathfori, Firozabad. ${c.cityHi} के किसानों के लिए बीज खाद दवाई ऑनलाइन ऑर्डर, delivery ${c.city} tak, wholesale rate bhi. WhatsApp 9758864035, call 8630883629.`,
    h1: `${c.cityHi} के किसानों के लिए बीज, खाद, दवाई दुकान`,
    intro: c.line,
    bodyHtml: `<h2>${c.cityHi} के किसान सबसे ज़्यादा क्या लेते हैं</h2>
<p>आलू की दवाई (झुलसा, चेchak), सरसो माहू की दवाई, गेहूं खरपतवार दवाई, सब्जी बीज, खाद और Hymatic बैटरी स्प्रेयर। नीचे कुछ मुख्य product हैं — पूरी list के लिए सारे product देखें।</p>
${productGrid(top)}
<h2>ऑर्डर कैसे करें</h2>
<p>WhatsApp 9758864035 पर product का नाम भेजो, आज का रेट और उपलब्धता confirm करके ऑर्डर पक्का होगा। दुकान से लेना हो तो कठफोरी आओ, सुबह 7 – रात 10। थोक rate भी मिलता है।</p>`,
    faqs: [
      { q: `${c.city} mein delivery hogi?`, a: `Haan, online order par delivery ${c.city} tak hoti hai — All India delivery hai. Delivery ka kharch aur samay order ke samay WhatsApp par bata diya jayega.` },
      { q: 'Dukaan kahan hai?', a: 'Atul Beej Agency, Agra-Etawah Highway Road, Govt. Primary School ke paas, Kathfori, Firozabad (UP 283142). Subah 7 se raat 10 tak khuli hai.' },
      { q: 'Aalu beej milta hai?', a: 'Aalu beej hum nahi bechte — aalu ki dawai (jhulsa, chechak aadi) aur dusri fasalon ke beej, khaad, dawai milti hai.' },
    ],
    schemaExtra: { '@context': 'https://schema.org', '@type': ['Store', 'LocalBusiness'], name: 'Atul Beej Agency',
      url: SITE + '/', telephone: '+91-' + PHONE_DISPLAY,
      address: { '@type': 'PostalAddress', streetAddress: 'Agra-Etawah Highway Road, Near Govt. Primary School, Kathfori',
        addressLocality: 'Firozabad', addressRegion: 'Uttar Pradesh', postalCode: '283142', addressCountry: 'IN' },
      geo: { '@type': 'GeoCoordinates', latitude: 26.98058, longitude: 78.79695 },
      areaServed: [{ '@type': 'Place', name: c.city }, { '@type': 'Place', name: 'Kathfori' }, { '@type': 'Country', name: 'India' }],
      openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], opens: '07:00', closes: '22:00' }] },
  }), c.home ? '0.9' : '0.8');
}

for (const s of SALAH) {
  writePage(`salah/${s.slug}`, shell({
    slugPath: `salah/${s.slug}`, title: s.title, desc: s.desc, h1: s.h1, intro: '',
    bodyHtml: s.body.map(([h, p]) => `<h2>${esc(h)}</h2><p>${esc(p)}</p>`).join('\n')
      + `<h2>संबंधित product</h2>${productGrid(s.products())}
<p>मात्रा हमेशा पैक के label के हिसाब से रखें। शक हो तो पत्ते की photo WhatsApp 9758864035 पर भेजकर पहले confirm करो।</p>`,
    faqs: [
      { q: 'Salah ke liye photo kahan bhejun?', a: 'WhatsApp 9758864035 par patte ki saaf photo (upar-neeche dono) aur fasal ka naam bhejo. Dukaan subah 7 se raat 10 tak khuli hai, call 8630883629.' },
      { q: 'Dawai online milegi?', a: 'Haan, genuine company pack online order par All India delivery se milta hai. Rate WhatsApp par confirm karke order pakka hota hai.' },
    ],
    schemaExtra: { '@context': 'https://schema.org', '@type': 'Article', headline: s.h1,
      author: { '@type': 'Organization', name: 'Atul Beej Agency' }, publisher: { '@type': 'Organization', name: 'Atul Beej Agency' },
      mainEntityOfPage: `${SITE}/salah/${s.slug}/` },
  }), '0.8');
}

writePage('salah', shell({
  slugPath: 'salah',
  title: 'फसल सलाह | Aalu Jhulsa, Sarso Mahu, Gehu Kharpatwar Salah – Atul Beej Agency',
  desc: 'Khet ke liye salah — aalu jhulsa, sarso mahu, gehu kharpatwar, aalu size. Patte ki photo WhatsApp 9758864035 par bhejo, Atul Beej Agency Kathfori se pehchan aur sahi salah milegi.',
  h1: 'फसल सलाह — पहचान पहले, दवाई बाद में',
  intro: 'कठफोरी–सिरसागंज के किसानों के लिए सीधी सलाह। शक हो तो पत्ते की photo भेजो, बिना देखे दवाई नहीं बताते।',
  bodyHtml: `<h2>सलाह के विषय</h2><div class="rel">${SALAH.map((s) => `<a href="/salah/${s.slug}/">${esc(s.h1)}</a>`).join('')}</div>`,
  faqs: [{ q: 'Salah muft hai?', a: 'Photo bhejkar pehchan aur salah ke liye WhatsApp 9758864035 par message karo. Dawai leni ho to rate confirm karke online order kar sakte ho.' }],
}), '0.8');

writePage('wholesale-beej-dawai-khaad', shell({
  slugPath: 'wholesale-beej-dawai-khaad',
  title: 'Wholesale Seeds Pesticide Fertilizer | थोक बीज दवाई खाद – Atul Beej Agency Firozabad',
  desc: 'Wholesale seeds, pesticide and fertilizer dealer in Kathfori, Firozabad — thok beej, thok dawai, thok khaad rate ke liye Atul Beej Agency. WhatsApp 9758864035, call 8630883629. All India delivery.',
  h1: 'थोक बीज, दवाई, खाद — Wholesale Rate',
  intro: 'दुकानदारों और बड़े किसानों के लिए थोक rate। Company product genuine pack के साथ, bill सहित।',
  bodyHtml: `<h2>थोक में क्या मिलता है</h2>
<p>सब्जी और फसल बीज, फसल सुरक्षा दवाई (कीटनाशक, फफूंदनाशक, खरपतवार), खाद और micronutrient, स्प्रे मशीन। आलू की दवाई मिलती है।</p>
${productGrid(inCat(['Crop Protection', 'Vegetable Seeds', 'Fertilizers']).slice(0, 12))}
<h2>थोक रेट कैसे मिलेगा</h2>
<p>WhatsApp 9758864035 पर product और मात्रा भेजो, थोक rate और उपलब्धता confirm करके बताएंगे। कॉल: ${PHONE_DISPLAY}, सुबह 7 – रात 10, कठफोरी, फिरोजाबाद।</p>`,
  faqs: [
    { q: 'Wholesale rate kaise milega?', a: 'WhatsApp 9758864035 par product aur matra bhejo, thok rate confirm karke batayenge. Dukaan Kathfori, Firozabad mein hai.' },
    { q: 'Delivery hogi?', a: 'Haan, All India delivery hoti hai. Kharch aur samay order ke samay confirm hoga.' },
  ],
}), '0.8');

const urls = [
  `  <url><loc>${SITE}/</loc><lastmod>${TODAY}</lastmod><changefreq>weekly</changefreq><priority>1.0</priority></url>`,
  `  <url><loc>${SITE}/products/</loc><lastmod>${TODAY}</lastmod><changefreq>weekly</changefreq><priority>0.9</priority></url>`,
  ...items.map((it) => `  <url><loc>${SITE}/product/${it.slug}/</loc><lastmod>${TODAY}</lastmod><changefreq>weekly</changefreq><priority>${it.price ? '0.8' : '0.6'}</priority></url>`),
  ...extraUrls.map((u) => `  <url><loc>${u.loc}</loc><lastmod>${TODAY}</lastmod><changefreq>weekly</changefreq><priority>${u.priority}</priority></url>`),
];
writeFileSync(join(root, 'public/sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);

console.log(`generate-product-pages: ${items.length} product page (${items.filter(i=>i.price).length} rate wale) + /products/ + sitemap (${urls.length} URL)`);
