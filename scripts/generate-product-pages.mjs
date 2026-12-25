// SEO Phase 2 (25 Dec 2026): har rate wale product ka alag static page
// taaki Google/AI "Coragen rate", "Hymatic sprayer price" jaise search par
// dukaan ka page pakad sake. Rate src/App.tsx ke PRICES se hi aate hain —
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

const items = names.map((name) => {
  const p = PRICES[name];
  const c = byName.get(name) || {};
  return { name, ...p, hindi: c.hindi || name, brand: c.brand || '', category: c.category || '',
    categoryHindi: c.categoryHindi || '', cropHindi: c.cropHindi || '', image: c.image || '',
    detail: c.detail || {}, slug: slug(name) };
});
const seen = new Set();
for (const it of items) {
  if (seen.has(it.slug)) throw new Error('duplicate slug: ' + it.slug);
  seen.add(it.slug);
  if (!it.price || !it.pack) throw new Error('rate/pack missing: ' + it.name);
}

function page(it) {
  const url = `${SITE}/product/${it.slug}/`;
  const off = it.mrp && it.mrp > it.price ? Math.round((1 - it.price / it.mrp) * 100) : 0;
  const img = it.image ? SITE + it.image : `${SITE}/icon-512.png`;
  const wa = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(`Namaste Atul Beej Agency, mujhe ${it.name} (${it.pack}) ${inr(it.price)} wala order karna hai. Rate aur availability confirm kar dijiye.`)}`;
  const title = `${it.hindi} ${it.packHi || it.pack} रेट ${inr(it.price)} | अतुल बीज एजेंसी कठफोरी फिरोजाबाद`;
  const desc = `${it.name} (${it.pack}) — रेट ${inr(it.price)}${it.mrp ? `, MRP ${inr(it.mrp)}` : ''} अतुल बीज एजेंसी, कठफोरी, फिरोजाबाद पर। ${it.detail.kaam || ''} थोक (wholesale) रेट के लिए भी संपर्क करें। WhatsApp ऑर्डर: 9758864035, कॉल: ${PHONE_DISPLAY}। All India delivery।`;
  const schema = {
    '@context': 'https://schema.org', '@type': 'Product', name: it.name, alternateName: it.hindi,
    description: it.detail.kaamEn || it.detail.kaam || desc, image: img, url,
    ...(it.brand ? { brand: { '@type': 'Brand', name: it.brand } } : {}),
    category: it.category, keywords: `wholesale ${it.name}, ${it.name} thok rate, thok beej dawai, wholesale seeds, wholesale pesticide, wholesale fertilizer, Kathfori Firozabad wholesale agriculture`,
    offers: { '@type': 'Offer', url, priceCurrency: 'INR', price: it.price,
      availability: 'https://schema.org/InStock',
      seller: { '@type': 'Store', name: 'Atul Beej Agency', telephone: '+91-' + PHONE_DISPLAY,
        address: { '@type': 'PostalAddress', streetAddress: 'Agra-Etawah Highway Road, Near Govt. Primary School, Kathfori',
          addressLocality: 'Firozabad', addressRegion: 'Uttar Pradesh', postalCode: '283142', addressCountry: 'IN' } } },
  };
  const related = items.filter((x) => x.slug !== it.slug && x.category === it.category).slice(0, 6);
  const fact = (k, v) => v ? `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>` : '';
  return `<!doctype html>
<html lang="hi">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}" />
<meta name="keywords" content="${esc(it.name)}, ${esc(it.hindi)}, wholesale ${esc(it.name)}, thok rate, thok beej dawai, wholesale seeds, wholesale pesticide, wholesale fertilizer, Kathfori, Firozabad, wholesale agriculture" />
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
<h1>${esc(it.hindi)}</h1>
<p class="en">${esc(it.name)}${it.brand ? ' · ' + esc(it.brand) : ''}</p>
${it.image ? `<div class="photo"><img src="${esc(it.image)}" alt="${esc(it.hindi)} पैक — अतुल बीज एजेंसी कठफोरी" /></div>` : ''}
<div><span class="price">${inr(it.price)}</span>${it.mrp ? `<span class="mrp">${inr(it.mrp)}</span>` : ''}${off ? `<span class="off">${off}% OFF</span>` : ''}</div>
<div class="pack">पैकिंग: ${esc(it.packHi || it.pack)}</div>
${it.tag ? `<span class="tag">${esc(it.tag)}</span>` : ''}
<div class="btns">
<a class="btn wa" href="${wa}">WhatsApp पर ऑर्डर करें</a>
<a class="btn call" href="tel:+91${PHONE_DISPLAY}">कॉल करें ${PHONE_DISPLAY}</a>
</div>
<table>
${fact('Product', it.name)}
${fact('ब्रांड / Brand', it.brand)}
${fact('पैकिंग / Packing', it.pack)}
${fact('रेट / Price', inr(it.price) + (it.mrp ? ` (MRP ${inr(it.mrp)})` : ''))}
${fact('श्रेणी / Category', it.categoryHindi || it.category)}
${fact('फसल / Crop', it.cropHindi)}
${fact('कंपोज़िशन', it.detail.composition)}
</table>
${it.detail.kaam ? `<h2>काम क्या है</h2><p>${esc(it.detail.kaam)}</p>` : ''}
${it.detail.samasya ? `<h2>किस समस्या के लिए</h2><p>${esc(it.detail.samasya)}</p>` : ''}
${it.detail.savdhani ? `<h2>सावधानी</h2><p>${esc(it.detail.savdhani)}</p>` : ''}
<p class="note">रेट बदल सकता है — ऑर्डर से पहले WhatsApp पर आज का रेट और उपलब्धता confirm कर लें। मात्रा हमेशा पैक के लेबल के हिसाब से रखें।</p>
${related.length ? `<h2>और product देखें</h2><div class="rel">${related.map((r) => `<a href="/product/${r.slug}/">${esc(r.hindi)} ${inr(r.price)}</a>`).join('')}</div>` : ''}
</div>
</main>
<footer>
<p><strong>अतुल बीज एजेंसी</strong> — Agra–Etawah Highway Road, Govt. Primary School के पास, कठफोरी, फिरोजाबाद, UP 283142<br/>
कॉल: <a href="tel:+91${PHONE_DISPLAY}">${PHONE_DISPLAY}</a> · WhatsApp ऑर्डर: 9758864035 · सुबह 7 – रात 10<br/>
बीज, खाद, दवाई और स्प्रे मशीन — All India delivery, छोटे-बड़े सब किसानों के लिए।</p>
<p><a href="/">← Website पर सारे product देखें</a></p>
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

const urls = [
  `  <url><loc>${SITE}/</loc><lastmod>${TODAY}</lastmod><changefreq>weekly</changefreq><priority>1.0</priority></url>`,
  ...items.map((it) => `  <url><loc>${SITE}/product/${it.slug}/</loc><lastmod>${TODAY}</lastmod><changefreq>weekly</changefreq><priority>0.8</priority></url>`),
];
writeFileSync(join(root, 'public/sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);

console.log(`generate-product-pages: ${items.length} product page + sitemap (${urls.length} URL)`);
