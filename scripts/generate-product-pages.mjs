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
const names = Object.keys(PRICES);
if (names.length < 10) throw new Error(`generate-product-pages: sirf ${names.length} rate mile, ruk raha hoon`);

const catalog = JSON.parse(readFileSync(join(root, 'src/catalog.json'), 'utf8'));
const byName = new Map(catalog.map((c) => [c.name, c]));

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const slug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const inr = (n) => '₹' + n.toLocaleString('en-IN');

const items = catalog.filter((c) => c.image).map((c) => {
  const p = PRICES[c.name] || {};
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
      a: it.price ? `${it.name} (${it.pack}) ka rate Atul Beej Agency par ${inr(it.price)} hai${it.mrp ? ` (MRP ${inr(it.mrp)})` : ''}. Rate badal sakta hai, order se pehle WhatsApp 9758864035 par aaj ka rate confirm kar lein.`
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
    ...(it.price ? { offers: { '@type': 'Offer', url, priceCurrency: 'INR', price: it.price,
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
<div class="pack">पैकिंग: ${esc(it.packHi || it.pack)}</div>` : `<div class="pack"><strong>रेट:</strong> आज का रेट WhatsApp पर confirm करें — 9758864035</div>`}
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
<p><a href="/products/">← Buy online: सारे product की list</a> · <a href="/">Website home</a></p>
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
<style>body{margin:0;font-family:system-ui,sans-serif;background:#f4f7f2;color:#173b2f;line-height:1.6}main{max-width:820px;margin:0 auto;padding:16px}h1{font-size:24px}h2{font-size:18px;margin:22px 0 6px}a{color:#173b2f}li{margin:3px 0}</style>
</head><body><main>
<h1>Buy Online – अतुल बीज एजेंसी के सारे Product</h1>
<p>बीज, खाद, दवाई और स्प्रे मशीन ऑनलाइन ऑर्डर करें। WhatsApp: <a href="https://wa.me/${WHATSAPP}">9758864035</a> · कॉल: <a href="tel:+91${PHONE_DISPLAY}">${PHONE_DISPLAY}</a> · कठफोरी, फिरोजाबाद · All India delivery</p>
${Object.entries(byCat).map(([cat, list]) => `<h2>${esc(cat)}</h2><ul>${list
  .slice().sort((a, b) => (b.price ? 1 : 0) - (a.price ? 1 : 0))
  .map((it) => `<li><a href="/product/${it.slug}/">Buy ${esc(it.name)} online</a> — ${esc(it.hindi)}${it.price ? ` · ${inr(it.price)} (${esc(it.pack)})` : ''}</li>`).join('')}</ul>`).join('\n')}
<p><a href="/">← अतुल बीज एजेंसी home</a></p>
</main></body></html>
`;
mkdirSync(join(root, 'public/products'), { recursive: true });
writeFileSync(join(root, 'public/products/index.html'), listHtml);

const urls = [
  `  <url><loc>${SITE}/</loc><lastmod>${TODAY}</lastmod><changefreq>weekly</changefreq><priority>1.0</priority></url>`,
  `  <url><loc>${SITE}/products/</loc><lastmod>${TODAY}</lastmod><changefreq>weekly</changefreq><priority>0.9</priority></url>`,
  ...items.map((it) => `  <url><loc>${SITE}/product/${it.slug}/</loc><lastmod>${TODAY}</lastmod><changefreq>weekly</changefreq><priority>${it.price ? '0.8' : '0.6'}</priority></url>`),
];
writeFileSync(join(root, 'public/sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);

console.log(`generate-product-pages: ${items.length} product page (${items.filter(i=>i.price).length} rate wale) + /products/ + sitemap (${urls.length} URL)`);
