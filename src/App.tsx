import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import {
  ArrowDownRight,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Clock3,
  ExternalLink,
  Leaf,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  Search,
  Send,
  Sprout,
  X,
} from 'lucide-react';

const WHATSAPP = '918630883629';
const PHONE = '918630883629';
const MAPS = 'https://maps.app.goo.gl/JD3uxwWw1GaZF4Jt6';
const EMAIL = 'atulbeejagency@gmail.com';

type Lang = 'en' | 'hi';
type Product = {
  name: string;
  hindi: string;
  category: string;
  categoryHindi: string;
  crop: string;
  cropHindi: string;
  description: string;
  descriptionHindi: string;
  image: string;
  alt: string;
  message: string;
  messageHindi: string;
  seasons?: string[];
};

const products: Product[] = [
  {
    name: 'Bharat DAP 18:46:0',
    hindi: 'भारत डीएपी 18:46:0',
    category: 'Phosphatic fertilizer',
    categoryHindi: 'फॉस्फेट उर्वरक',
    crop: 'For crop nutrition',
    cropHindi: 'फसल पोषण के लिए',
    description: 'Granular DAP fertilizer containing 18% nitrogen and 46% phosphate. Check the pack and seek crop-specific advice before use.',
    descriptionHindi: '18% नाइट्रोजन और 46% फॉस्फेट (P₂O₅) वाला दानेदार डीएपी उर्वरक। उपयोग से पहले पैक पर दिए निर्देश पढ़ें।',
    image: '/images/aalu/Image%20(10).jpg',
    alt: 'भारत डीएपी 18:46:0 उर्वरक का पैक',
    message: 'I would like to ask about Bharat DAP 18:46:0 fertilizer. Please share availability and pack details.',
    messageHindi: 'मुझे भारत डीएपी 18:46:0 उर्वरक के बारे में जानकारी चाहिए। कृपया उपलब्धता और पैक का विवरण बताएं।',
  },
  {
    name: 'Bharat MOP 60% K₂O',
    hindi: 'भारत एमओपी 60% पोटाश',
    category: 'Potash fertilizer',
    categoryHindi: 'पोटाश उर्वरक',
    crop: 'For crop nutrition',
    cropHindi: 'फसल पोषण के लिए',
    description: 'Muriate of potash fertilizer with 60% K₂O, as stated on the pack. Ask about the suitable quantity for your crop and soil.',
    descriptionHindi: 'पैक के अनुसार 60% K₂O (पोटाश) वाला म्यूरेट ऑफ पोटाश उर्वरक। उपयोग से पहले पैक पर दिए निर्देश पढ़ें।',
    image: '/images/aalu/Image%20(4).jpg',
    alt: 'भारत एमओपी 60% पोटाश उर्वरक का पैक',
    message: 'I would like to ask about Bharat MOP potash fertilizer. Please share availability and pack details.',
    messageHindi: 'मुझे भारत एमओपी पोटाश उर्वरक के बारे में जानकारी चाहिए। कृपया उपलब्धता और पैक का विवरण बताएं।',
  },
  {
    name: 'Super Kahar GR 10%',
    hindi: 'सुपर कहर जीआर 10%',
    category: 'Insecticide',
    categoryHindi: 'कीटनाशक',
    crop: 'Read label before use',
    cropHindi: 'उपयोग से पहले लेबल पढ़ें',
    description: 'Granular chlorpyrifos 10% GR insecticide. Use only for label-listed crops and pests, following all safety directions.',
    descriptionHindi: 'क्लोरपाइरीफॉस 10% जीआर वाला दानेदार कीटनाशक। केवल लेबल पर दिए उपयोग और सुरक्षा निर्देशों के अनुसार प्रयोग करें।',
    image: '/images/aalu/Image%20(6).jpg',
    alt: 'सुपर कहर जीआर 10% कीटनाशक का पैक',
    message: 'I would like to ask about Super Kahar GR 10%. Please share availability and the product label details.',
    messageHindi: 'मुझे सुपर कहर जीआर 10% के बारे में जानकारी चाहिए। कृपया उपलब्धता और पैक पर दिए उपयोग निर्देश बताएं।',
  },
  {
    name: 'Multiplex Boron',
    hindi: 'मल्टीप्लेक्स बोरॉन',
    category: 'Micronutrient fertilizer',
    categoryHindi: 'सूक्ष्म पोषक उर्वरक',
    crop: 'Boron 10.5%',
    cropHindi: 'बोरॉन 10.5%',
    description: 'Boron micronutrient fertilizer (10.5% B, as shown on the pack). Confirm crop suitability and application with an agricultural advisor.',
    descriptionHindi: 'पैक के अनुसार 10.5% बोरॉन वाला सूक्ष्म पोषक उर्वरक। उपयोग से पहले पैक पर दिए निर्देश पढ़ें।',
    image: '/images/aalu/Image%20(7).jpg',
    alt: 'मल्टीप्लेक्स बोरॉन सूक्ष्म पोषक उर्वरक का पैक',
    message: 'I would like to ask about Multiplex Boron fertilizer. Please share availability and pack details.',
    messageHindi: 'मुझे मल्टीप्लेक्स बोरॉन उर्वरक के बारे में जानकारी चाहिए। कृपया उपलब्धता और पैक का विवरण बताएं।',
  },
  {
    name: 'Potato Special',
    hindi: 'पोटैटो स्पेशल',
    category: 'Micronutrient fertilizer',
    categoryHindi: 'सूक्ष्म पोषक उर्वरक',
    crop: 'For potatoes',
    cropHindi: 'आलू की फसल के लिए',
    description: 'A multi-micronutrient fertilizer labelled for soil application on potatoes. Follow the pack directions or ask an agricultural advisor.',
    descriptionHindi: 'आलू की फसल में मिट्टी से उपयोग के लिए पैक पर बताया गया बहु-सूक्ष्म पोषक उर्वरक। उपयोग के लिए पैक के निर्देश मानें।',
    image: '/images/aalu/Image%20(8).jpg',
    alt: 'पोटैटो स्पेशल बहु-सूक्ष्म पोषक उर्वरक का पैक',
    message: 'I would like to ask about Potato Special fertilizer. Please share availability and pack directions.',
    messageHindi: 'मुझे पोटैटो स्पेशल उर्वरक के बारे में जानकारी चाहिए। कृपया उपलब्धता और पैक पर दिए निर्देश बताएं।',
  },
  {
    name: 'Regent Ultra',
    hindi: 'रीजेंट अल्ट्रा',
    category: 'Insecticide',
    categoryHindi: 'कीटनाशक',
    crop: 'Read label before use',
    cropHindi: 'उपयोग से पहले लेबल पढ़ें',
    description: 'An insecticide in a 4 kg pack. Check the product label for approved crops, target pests, directions and safety precautions.',
    descriptionHindi: '4 किलो पैक वाला कीटनाशक। फसल, लक्षित कीट, उपयोग-विधि और सुरक्षा सावधानियों की जानकारी के लिए लेबल पढ़ें।',
    image: '/images/aalu/Image%20(9).jpg',
    alt: 'बायर रीजेंट अल्ट्रा कीटनाशक का 4 किलो पैक',
    message: 'I would like to ask about Regent Ultra insecticide. Please share availability and product label details.',
    messageHindi: 'मुझे रीजेंट अल्ट्रा कीटनाशक के बारे में जानकारी चाहिए। कृपया उपलब्धता और उत्पाद के लेबल का विवरण बताएं।',
  },
  {
    name: 'Mono Zinc',
    hindi: 'मोनो जिंक',
    category: 'Micronutrient fertilizer',
    categoryHindi: 'सूक्ष्म पोषक उर्वरक',
    crop: 'Zinc and sulphur',
    cropHindi: 'जिंक और सल्फर',
    description: 'Zinc sulphate monohydrate micronutrient fertilizer. The pack lists 33% zinc and 15% sulphur; check suitability before use.',
    descriptionHindi: 'जिंक सल्फेट मोनोहाइड्रेट सूक्ष्म पोषक उर्वरक। पैक पर 33% जिंक और 15% सल्फर दिया है; उपयोग से पहले निर्देश पढ़ें।',
    image: '/images/aalu/Image%20(11).jpg',
    alt: 'मोनो जिंक सूक्ष्म पोषक उर्वरक का पैक',
    message: 'I would like to ask about Mono Zinc fertilizer. Please share availability and pack details.',
    messageHindi: 'मुझे मोनो जिंक उर्वरक के बारे में जानकारी चाहिए। कृपया उपलब्धता और पैक का विवरण बताएं।',
  },
  {
    name: 'Sulphur 90% Granules',
    hindi: 'सल्फर 90% दानेदार',
    category: 'Sulphur fertilizer',
    categoryHindi: 'सल्फर उर्वरक',
    crop: 'Granular formulation',
    cropHindi: 'दानेदार रूप',
    description: 'Granular sulphur fertilizer marked 90% on the pack. Ask about crop suitability and follow the label directions.',
    descriptionHindi: 'पैक पर 90% अंकित दानेदार सल्फर उर्वरक। उपयोग से पहले पैक पर दिए निर्देश पढ़ें।',
    image: '/images/aalu/Image%20(12).jpg',
    alt: 'सल्फर 90% दानेदार उर्वरक का पैक',
    message: 'I would like to ask about Sulphur 90% granules. Please share availability and pack details.',
    messageHindi: 'मुझे सल्फर 90% दानेदार उर्वरक के बारे में जानकारी चाहिए। कृपया उपलब्धता और पैक का विवरण बताएं।',
  },
  {
    name: 'Kaveri Barseem Seed',
    hindi: 'कावेरी बरसीम बीज',
    category: 'Fodder seed',
    categoryHindi: 'चारा फसल का बीज',
    crop: 'Barseem / Berseem',
    cropHindi: 'बरसीम',
    description: 'Kaveri-branded barseem seed for sowing as a fodder crop. Ask the shop about pack size, sowing season and availability.',
    descriptionHindi: 'चारे की फसल बरसीम की बुवाई के लिए कावेरी ब्रांड का बीज। पैक का वजन और बुवाई से जुड़ी जानकारी पैक पर देखें।',
    image: '/images/aalu/Image%20(13).jpg',
    alt: 'कावेरी बरसीम बीज का प्रचार पोस्टर और पैक',
    message: 'I would like to ask about Kaveri Barseem seed. Please share pack size and availability.',
    messageHindi: 'मुझे कावेरी बरसीम बीज के बारे में जानकारी चाहिए। कृपया पैक का वजन और उपलब्धता बताएं।',
    seasons: ['rabi'],
  },
];

const brands = [
  { name: 'Bayer', mark: 'B', tone: 'bayer' },
  { name: 'Syngenta', mark: 'S', tone: 'syngenta' },
  { name: 'UPL', mark: 'UPL', tone: 'upl' },
  { name: 'BASF', mark: 'BASF', tone: 'basf' },
  { name: 'FMC', mark: 'FMC', tone: 'fmc' },
  { name: 'Corteva', mark: 'C', tone: 'corteva' },
  { name: 'ADAMA', mark: 'A', tone: 'adama' },
  { name: 'Dhanuka', mark: 'D', tone: 'dhanuka' },
  { name: 'PI Industries', mark: 'PI', tone: 'pi' },
];

function waLink(message: string) {
  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(`Namaste Atul Beej Agency, ${message}`)}`;
}

function callLink() {
  return `tel:+${PHONE}`;
}

function productSlug(product: Product) {
  return product.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function SectionKicker({ children, light = false }: { children: ReactNode; light?: boolean }) {
  return (
    <p className={`section-kicker ${light ? 'section-kicker-light' : ''}`}>
      <span />
      {children}
    </p>
  );
}

function LanguageSwitch({ lang, toggle }: { lang: Lang; toggle: () => void }) {
  return (
    <button className="language-switch" onClick={toggle} aria-label="Switch language">
      <span className={lang === 'en' ? 'language-active' : ''}>EN</span>
      <span className="language-divider">/</span>
      <span className={lang === 'hi' ? 'language-active' : ''}>हिंदी</span>
    </button>
  );
}

function Header({ lang, toggle }: { lang: Lang; toggle: () => void }) {
  const [open, setOpen] = useState(false);
  const nav = [
    ['#home', lang === 'en' ? 'Home' : 'होम'],
    ['#products', lang === 'en' ? 'Products' : 'उत्पाद'],
    ['#brands', lang === 'en' ? 'Brands' : 'ब्रांड'],
    ['#visit', lang === 'en' ? 'Visit us' : 'हमसे मिलें'],
  ];

  return (
    <header className="site-header">
      <div className="header-inner">
        <a href="#home" className="brand-lockup" onClick={() => setOpen(false)} aria-label="Atul Beej Agency home">
          <img src="/images/atul-logo.jpeg" alt="Atul Beej Agency" className="header-logo" />
          <span className="brand-copy">
            <strong>Atul Beej Agency</strong>
            <span>अतुल बीज एजेंसी</span>
          </span>
        </a>
        <nav className="desktop-nav" aria-label="Main navigation">
          {nav.map(([href, label]) => (
            <a href={href} key={href}>{label}</a>
          ))}
        </nav>
        <div className="header-actions">
          <LanguageSwitch lang={lang} toggle={toggle} />
          <a className="header-call" href={callLink()}><Phone size={15} /> <span>{lang === 'en' ? 'Call the shop' : 'दुकान को कॉल करें'}</span></a>
          <button className="menu-button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'}>
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="mobile-nav" aria-label="Mobile navigation">
          {nav.map(([href, label]) => (
            <a href={href} key={href} onClick={() => setOpen(false)}>{label}<ChevronRight size={17} /></a>
          ))}
          <a className="mobile-call" href={callLink()} onClick={() => setOpen(false)}><Phone size={16} /> {lang === 'en' ? 'Call 86308 83629' : '8630883629 पर कॉल करें'}</a>
        </nav>
      )}
    </header>
  );
}

function EnquiryLink({ children, message, className = '' }: { children: ReactNode; message: string; className?: string }) {
  return (
    <a className={className} href={waLink(message)} target="_blank" rel="noreferrer">
      {children}
    </a>
  );
}

function Hero({ lang }: { lang: Lang }) {
  return (
    <section className="hero" id="home">
      <div className="hero-texture" />
      <div className="hero-inner">
        <div className="hero-visual reveal">
          <div className="hero-image-frame">
            <img src="/images/brand-banner.png" alt={lang === 'en' ? 'Atul Beej Agency welcome banner' : 'अतुल बीज एजेंसी का स्वागत बैनर'} />
          </div>
        </div>
        <div className="hero-copy reveal">
          <div className="eyebrow-pill"><span className="eyebrow-dot" /> Kathfori · कठफोरी · Firozabad</div>
          <h1>{lang === 'en' ? <>Your next<br /><em>field decision,</em><br />made closer.</> : <>अच्छी खेती की शुरुआत,<br /><em>सही बीज और सही सलाह से।</em></>}</h1>
          <p className="hero-intro">
            {lang === 'en'
              ? 'Seeds, crop protection and farm equipment from a local shop farmers can reach, call and ask before they travel.'
              : 'अतुल बीज एजेंसी में बीज, उर्वरक, फसल सुरक्षा उत्पाद और खेती के दूसरे जरूरी सामान की जानकारी लें।'}
          </p>
          <div className="hero-buttons">
            <a href="#products" className="button button-dark">{lang === 'en' ? 'Explore products' : 'उत्पाद देखें'} <ArrowDownRight size={18} /></a>
            <EnquiryLink message="I want to enquire about a farm product. Please help me confirm current availability." className="button button-outline"><MessageCircle size={18} /> {lang === 'en' ? 'Ask on WhatsApp' : 'हमसे संपर्क करें'}</EnquiryLink>
          </div>
          <div className="hero-note"><span className="note-rule" /> {lang === 'en' ? 'Your local agricultural shop in Kathfori, Firozabad.' : 'कठफोरी, फिरोजाबाद में आपकी स्थानीय कृषि दुकान।'}</div>
        </div>
      </div>
      <div className="hero-scroll"><span>{lang === 'en' ? 'Scroll to explore' : 'आगे देखें'}</span><ArrowDownRight size={15} /></div>
    </section>
  );
}

function IntroStrip({ lang }: { lang: Lang }) {
  const items = [
    [<Leaf size={20} />, lang === 'en' ? 'Seeds and farm products' : 'बीज और कृषि उत्पाद'],
    [<MessageCircle size={20} />, lang === 'en' ? 'Ask us about products' : 'उत्पाद की जानकारी के लिए संपर्क करें'],
    [<MapPin size={20} />, lang === 'en' ? 'On Agra–Etawah Highway Road' : 'आगरा–इटावा हाईवे रोड पर'],
  ];
  return (
    <section className="intro-strip" aria-label="Shop highlights">
      <div className="intro-strip-inner">
        {items.map(([icon, text], index) => <div className="strip-item" key={index}>{icon}<span>{text}</span></div>)}
      </div>
    </section>
  );
}

function SeasonFeature({ lang }: { lang: Lang }) {
  return (
    <section className="season-section">
      <div className="season-inner">
        <div className="season-image-wrap reveal">
          <img src="/images/bajra-season.jpg" alt="Bajra seed packs ready for the season" />
          <div className="image-stamp">SEASON<br /><strong>NOTE 01</strong></div>
        </div>
        <div className="season-copy reveal reveal-delay">
          <SectionKicker>{lang === 'en' ? 'In the field right now' : 'अभी खेतों में'}</SectionKicker>
          <h2>{lang === 'en' ? <>Plan the season<br /><em>before the season</em><br />plans for you.</> : <>मौसम के हिसाब से<br /><em>खेती की तैयारी करें।</em></>}</h2>
          <p>{lang === 'en' ? 'Bajra seed is one example of the seasonal enquiries we help with. Bring your crop, area and timing questions; ask what is available before making the trip.' : 'यहां बाजरा बीज का एक उदाहरण दिखाया गया है। अपनी फसल और बुवाई के समय से जुड़ी जानकारी के लिए संपर्क करें।'}</p>
          <a href="#products" className="text-link">{lang === 'en' ? 'See product examples' : 'उत्पाद उदाहरण देखें'} <ArrowRight size={16} /></a>
          <div className="season-footnote"><span>01</span> {lang === 'en' ? 'Examples are for orientation, not a live inventory.' : 'यह उदाहरण जानकारी के लिए है, मौजूदा स्टॉक की सूची नहीं।'}</div>
        </div>
      </div>
    </section>
  );
}

function ProductCard({ product, lang, index }: { product: Product; lang: Lang; index: number }) {
  return (
    <article className="product-card">
      <div className="product-image">
        <img src={product.image} alt={product.alt} loading="lazy" />
        <span className="product-index">{String(index + 1).padStart(2, '0')}</span>
        <span className="product-availability">{lang === 'en' ? 'Confirm availability' : 'उपलब्धता पूछें'}</span>
      </div>
      <div className="product-card-body">
        <div className="product-meta"><span>{lang === 'en' ? product.category : product.categoryHindi}</span><span>{lang === 'en' ? product.crop : product.cropHindi}</span></div>
        <h3>{lang === 'en' ? product.name : product.hindi}</h3>
        <p className="hindi-line">{lang === 'en' ? product.hindi : product.name}</p>
        <p className="product-description">{lang === 'en' ? product.description : product.descriptionHindi}</p>
        <div className="product-card-actions">
          <a className="product-details-link" href={`#product/${productSlug(product)}`}>{lang === 'en' ? 'View details' : 'विवरण देखें'} <ArrowRight size={15} /></a>
          <EnquiryLink message={lang === 'en' ? product.message : product.messageHindi} className="product-enquire"><span>{lang === 'en' ? 'Ask on WhatsApp' : 'व्हाट्सऐप पर पूछें'}</span><MessageCircle size={15} /></EnquiryLink>
        </div>
      </div>
    </article>
  );
}

function EnquiryForm({ lang, product }: { lang: Lang; product?: Product }) {
  const [whatsAppUrl, setWhatsAppUrl] = useState('');
  const [formError, setFormError] = useState('');
  const categories = [...new Set(products.map((item) => item.category))];
  const cropPrefill = product && !['For crop nutrition', 'Read label before use', 'Boron 10.5%', 'Zinc and sulphur', 'Granular formulation'].includes(product.crop)
    ? (lang === 'en' ? product.crop : product.cropHindi)
    : '';

  function prepareEnquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const mobile = String(formData.get('mobile') ?? '').trim();
    if (!/^[6-9]\d{9}$/.test(mobile)) {
      setFormError(lang === 'en' ? 'Enter a valid 10-digit Indian mobile number.' : 'कृपया 10 अंकों का सही भारतीय मोबाइल नंबर दर्ज करें।');
      setWhatsAppUrl('');
      return;
    }

    const value = (field: string) => String(formData.get(field) ?? '').trim();
    const preferred = value('preferredContact');
    const message = lang === 'en'
      ? `New enquiry - Atul Beej Agency\nName: ${value('name')}\nMobile: ${mobile}\nVillage/Town: ${value('village')}\nCrop: ${value('crop')}\nCategory: ${value('category') || 'Not specified'}\nProduct: ${value('product') || 'Not specified'}\nRequired quantity/pack: ${value('quantity') || 'Not specified'}\nMessage: ${value('message') || 'None'}\nPreferred contact: ${preferred === 'phone' ? 'Phone call' : 'WhatsApp'}`
      : `नई पूछताछ - अतुल बीज एजेंसी\nनाम: ${value('name')}\nमोबाइल: ${mobile}\nगांव/शहर: ${value('village')}\nफसल: ${value('crop')}\nश्रेणी: ${value('category') || 'नहीं बताया'}\nउत्पाद: ${value('product') || 'नहीं बताया'}\nमात्रा/पैक: ${value('quantity') || 'नहीं बताया'}\nसंदेश: ${value('message') || 'नहीं है'}\nपसंदीदा संपर्क: ${preferred === 'phone' ? 'फोन कॉल' : 'व्हाट्सऐप'}`;

    setFormError('');
    setWhatsAppUrl(waLink(message));
  }

  return (
    <form className="enquiry-form" onSubmit={prepareEnquiry} onChange={() => { setWhatsAppUrl(''); setFormError(''); }}>
      <div className="form-grid">
        <label>{lang === 'en' ? 'Your name *' : 'आपका नाम *'}<input name="name" autoComplete="name" required /></label>
        <label>{lang === 'en' ? 'Mobile number *' : 'मोबाइल नंबर *'}<input name="mobile" type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={10} pattern="[6-9][0-9]{9}" title={lang === 'en' ? 'Enter a valid 10-digit Indian mobile number' : '10 अंकों का भारतीय मोबाइल नंबर दर्ज करें'} required /></label>
        <label>{lang === 'en' ? 'Village or town *' : 'गाँव या शहर *'}<input name="village" autoComplete="address-level2" required /></label>
        <label>{lang === 'en' ? 'Crop *' : 'फसल *'}<input name="crop" defaultValue={cropPrefill} required /></label>
        <label>{lang === 'en' ? 'Product category' : 'उत्पाद श्रेणी'}<select name="category" defaultValue={product?.category ?? ''}><option value="">{lang === 'en' ? 'Choose a category' : 'श्रेणी चुनें'}</option>{categories.map((item) => <option value={item} key={item}>{lang === 'en' ? item : products.find((entry) => entry.category === item)?.categoryHindi}</option>)}</select></label>
        <label>{lang === 'en' ? 'Product name' : 'उत्पाद का नाम'}<input name="product" defaultValue={product ? (lang === 'en' ? product.name : product.hindi) : ''} /></label>
        <label>{lang === 'en' ? 'Required quantity or pack size' : 'मात्रा या पैक का आकार'}<input name="quantity" /></label>
        <label>{lang === 'en' ? 'Preferred contact' : 'संपर्क का पसंदीदा तरीका'}<select name="preferredContact" defaultValue="whatsapp"><option value="whatsapp">WhatsApp</option><option value="phone">{lang === 'en' ? 'Phone call' : 'फोन कॉल'}</option></select></label>
        <label className="form-message">{lang === 'en' ? 'Message or farming query' : 'खेती से जुड़ा सवाल या संदेश'}<textarea name="message" rows={4} /></label>
      </div>
      <label className="consent-check"><input name="consent" type="checkbox" required /><span>{lang === 'en' ? 'I agree to share these details with Atul Beej Agency to respond to my enquiry. *' : 'मेरी पूछताछ का जवाब देने के लिए अतुल बीज एजेंसी मेरी दी गई जानकारी का उपयोग कर सकती है। *'}</span></label>
      {formError && <p className="form-status form-error" role="alert">{formError}</p>}
      {whatsAppUrl
        ? <a className="button button-dark form-submit" href={whatsAppUrl} target="_blank" rel="noreferrer"><MessageCircle size={17} /> {lang === 'en' ? 'Open WhatsApp to review and send' : 'व्हाट्सऐप में संदेश देखें और भेजें'}</a>
        : <button className="button button-dark form-submit" type="submit"><Send size={17} /> {lang === 'en' ? 'Prepare WhatsApp enquiry' : 'व्हाट्सऐप संदेश तैयार करें'}</button>}
      <p className="form-status" role="status">{lang === 'en' ? 'Your details are not submitted or stored by this website. WhatsApp opens with a draft; press Send there to contact the shop.' : 'आपकी जानकारी इस वेबसाइट पर सेव नहीं होती। व्हाट्सऐप में संदेश का मसौदा खुलेगा; भेजने से पहले उसे जांच लें।'}</p>
    </form>
  );
}

function ProductsSection({ lang }: { lang: Lang }) {
  const carouselRef = useRef<HTMLDivElement>(null);
  const [activeProduct, setActiveProduct] = useState(0);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [crop, setCrop] = useState('');
  const [season, setSeason] = useState('');
  const [sort, setSort] = useState('listed');
  const categories = [...new Set(products.map((product) => product.category))];
  const crops = [...new Set(products.map((product) => product.crop))];
  const seasons = [
    { id: '', en: 'All products', hi: 'सभी उत्पाद' },
    { id: 'rabi', en: 'Rabi', hi: 'रबी' },
    { id: 'kharif', en: 'Kharif', hi: 'खरीफ' },
    { id: 'zaid', en: 'Zaid / Summer', hi: 'जायद / गर्मी' },
  ];
  const visibleProducts = products
    .filter((product) => {
      const searchText = `${product.name} ${product.hindi} ${product.category} ${product.categoryHindi} ${product.crop} ${product.cropHindi}`.toLocaleLowerCase();
      return (!query || searchText.includes(query.trim().toLocaleLowerCase()))
        && (!category || product.category === category)
        && (!crop || product.crop === crop)
        && (!season || product.seasons?.includes(season));
    })
    .sort((first, second) => sort === 'name' ? first.name.localeCompare(second.name) : products.indexOf(first) - products.indexOf(second));

  useEffect(() => {
    carouselRef.current?.scrollTo({ left: 0 });
    setActiveProduct(0);
  }, [query, category, crop, season, sort]);

  function scrollProducts(direction: number) {
    const carousel = carouselRef.current;
    const firstCard = carousel?.querySelector<HTMLElement>('.product-card');
    if (!carousel || !firstCard) return;

    const gap = Number.parseFloat(getComputedStyle(carousel).columnGap) || 18;
    carousel.scrollBy({ left: direction * (firstCard.offsetWidth + gap), behavior: 'smooth' });
  }

  return (
    <section className="products-section" id="products">
      <div className="products-heading">
        <div>
          <SectionKicker>{lang === 'en' ? 'Products at Atul Beej Agency' : 'अतुल बीज एजेंसी के उत्पाद'}</SectionKicker>
          <h2>{lang === 'en' ? <>For your field,<br /><em>all in one place.</em></> : <>बीज, खाद और<br /><em>कृषि उत्पाद।</em></>}</h2>
          <p className="products-intro">{lang === 'en' ? 'Browse listed seeds, fertilizers and crop-protection products. Ask the shop to confirm current availability and check the product label before use.' : 'यहां सूचीबद्ध बीज, उर्वरक और फसल सुरक्षा उत्पाद देखें। सही उपयोग के लिए पैक पर दिए निर्देश पढ़ें।'}</p>
        </div>
        <div className="carousel-controls">
          <span aria-live="polite">{visibleProducts.length ? String(activeProduct + 1).padStart(2, '0') : '00'}<i>/</i>{String(visibleProducts.length).padStart(2, '0')}</span>
          <button type="button" onClick={() => scrollProducts(-1)} disabled={activeProduct === 0 || visibleProducts.length === 0} aria-label={lang === 'en' ? 'Previous product' : 'पिछला उत्पाद'}><ChevronLeft size={19} /></button>
          <button type="button" onClick={() => scrollProducts(1)} disabled={activeProduct >= visibleProducts.length - 1 || visibleProducts.length === 0} aria-label={lang === 'en' ? 'Next product' : 'अगला उत्पाद'}><ChevronRight size={19} /></button>
        </div>
      </div>
      <div className="catalog-tools">
        <label className="catalog-search"><Search size={17} /><span className="sr-only">{lang === 'en' ? 'Search products' : 'उत्पाद खोजें'}</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={lang === 'en' ? 'Search products' : 'उत्पाद का नाम खोजें'} /></label>
        <label className="catalog-select"><span>{lang === 'en' ? 'Category' : 'श्रेणी'}</span><select value={category} onChange={(event) => setCategory(event.target.value)}><option value="">{lang === 'en' ? 'All categories' : 'सभी श्रेणियां'}</option>{categories.map((item) => <option value={item} key={item}>{lang === 'en' ? item : products.find((product) => product.category === item)?.categoryHindi}</option>)}</select></label>
        <label className="catalog-select"><span>{lang === 'en' ? 'Crop / use' : 'फसल / उपयोग'}</span><select value={crop} onChange={(event) => setCrop(event.target.value)}><option value="">{lang === 'en' ? 'All crops and uses' : 'सभी फसलें और उपयोग'}</option>{crops.map((item) => <option value={item} key={item}>{lang === 'en' ? item : products.find((product) => product.crop === item)?.cropHindi}</option>)}</select></label>
        <label className="catalog-select"><span>{lang === 'en' ? 'Order' : 'क्रम'}</span><select value={sort} onChange={(event) => setSort(event.target.value)}><option value="listed">{lang === 'en' ? 'Shop listing' : 'दुकान की सूची'}</option><option value="name">{lang === 'en' ? 'Name A-Z' : 'नाम के अनुसार'}</option></select></label>
      </div>
      <div className="season-filters" role="group" aria-label={lang === 'en' ? 'Filter by season' : 'फसल के मौसम के अनुसार छांटें'}>
        {seasons.map((item) => <button type="button" key={item.id || 'all'} className={season === item.id ? 'season-filter-active' : ''} onClick={() => setSeason(item.id)}>{lang === 'en' ? item.en : item.hi}</button>)}
      </div>
      <div className="carousel-window">
        <div className="product-carousel" ref={carouselRef} tabIndex={0} role="region" aria-roledescription="carousel" aria-label={lang === 'en' ? 'Products' : 'उत्पाद'} onScroll={(event) => {
          const carousel = event.currentTarget;
          const firstCard = carousel.querySelector<HTMLElement>('.product-card');
          if (!firstCard) return;
          const gap = Number.parseFloat(getComputedStyle(carousel).columnGap) || 18;
          const index = Math.round(carousel.scrollLeft / (firstCard.offsetWidth + gap));
          setActiveProduct(Math.min(index, visibleProducts.length - 1));
        }}>
          {visibleProducts.map((product, index) => <ProductCard product={product} lang={lang} index={index} key={product.name} />)}
        </div>
        {visibleProducts.length === 0 && <p className="catalog-empty">{lang === 'en' ? 'No listed products match these filters. Ask the shop about other products.' : 'इन विकल्पों से मेल खाने वाला कोई उत्पाद नहीं मिला। दूसरे उत्पादों की जानकारी के लिए हमसे संपर्क करें।'}</p>}
      </div>
      <p className="products-stock-note">{lang === 'en' ? 'Season tags are shown only where a crop season is identified. Listings do not confirm current stock or pack availability.' : 'फसल का मौसम वहीं दिखाया गया है जहां इसकी जानकारी उपलब्ध है। यह सूची मौजूदा स्टॉक या पैक की उपलब्धता नहीं बताती।'}</p>
    </section>
  );
}

function EnquirySection({ lang }: { lang: Lang }) {
  return (
    <section className="enquiry-section" id="enquiry">
      <div className="enquiry-inner">
        <div className="enquiry-header">
          <SectionKicker>{lang === 'en' ? 'Product enquiry' : 'उत्पाद पूछताछ'}</SectionKicker>
          <h2>{lang === 'en' ? <>Ask us.<br /><em>Plan your visit.</em></> : <>खेती से जुड़ा<br /><em>सवाल पूछें।</em></>}</h2>
          <p>{lang === 'en' ? 'Share what you need and the shop can confirm details before you travel.' : 'बीज, खाद या किसी कृषि उत्पाद के बारे में पूछने के लिए यह फ़ॉर्म भरें।'}</p>
        </div>
        <EnquiryForm lang={lang} />
      </div>
    </section>
  );
}

function ProductDetail({ product, lang }: { product: Product; lang: Lang }) {
  const details = lang === 'en' ? product.description : product.descriptionHindi;
  return (
    <section className="product-detail-section">
      <div className="product-detail-inner">
        <a className="detail-back" href="#products"><ChevronLeft size={17} /> {lang === 'en' ? 'Back to products' : 'सभी उत्पादों पर जाएं'}</a>
        <div className="product-detail-layout">
          <div className="detail-image"><img src={product.image} alt={product.alt} /></div>
          <div className="detail-copy">
            <SectionKicker>{lang === 'en' ? product.category : product.categoryHindi}</SectionKicker>
            <h1>{lang === 'en' ? product.name : product.hindi}</h1>
            {lang === 'en' && <p className="detail-hindi-name">{product.hindi}</p>}
            <p className="detail-description">{details}</p>
            <dl className="detail-facts">
              <div><dt>{lang === 'en' ? 'Category' : 'श्रेणी'}</dt><dd>{lang === 'en' ? product.category : product.categoryHindi}</dd></div>
              <div><dt>{lang === 'en' ? 'Crop / use' : 'फसल / उपयोग'}</dt><dd>{lang === 'en' ? product.crop : product.cropHindi}</dd></div>
              <div><dt>{lang === 'en' ? 'Pack and availability' : 'पैक और उपलब्धता'}</dt><dd>{lang === 'en' ? 'Please confirm with the shop' : 'दुकान से पुष्टि करें'}</dd></div>
            </dl>
            <p className="detail-label-note">{lang === 'en' ? 'Follow the instructions on the original product label. Ask the shop to confirm current product details.' : 'उत्पाद के पैक पर दिए निर्देशों का पालन करें। जानकारी के लिए दुकान से संपर्क करें।'}</p>
            <div className="detail-actions"><a className="button button-dark" href={callLink()}><Phone size={17} /> {lang === 'en' ? 'Call the shop' : 'दुकान पर कॉल करें'}</a><EnquiryLink message={lang === 'en' ? product.message : product.messageHindi} className="button button-outline"><MessageCircle size={17} /> {lang === 'en' ? 'Ask on WhatsApp' : 'व्हाट्सऐप पर पूछें'}</EnquiryLink></div>
          </div>
        </div>
        <EnquiryForm lang={lang} product={product} />
      </div>
    </section>
  );
}

function BrandsSection({ lang }: { lang: Lang }) {
  return (
    <section className="brands-section" id="brands">
      <div className="brands-inner">
        <div className="brands-copy">
          <SectionKicker light>{lang === 'en' ? 'One stop, many names' : 'एक जगह, कई ब्रांड'}</SectionKicker>
          <h2>{lang === 'en' ? <>Ask about the<br /><em>brands you trust.</em></> : <>ब्रांड के उत्पादों<br /><em>की जानकारी लें।</em></>}</h2>
          <p>{lang === 'en' ? 'Our catalogue includes examples across seed, crop protection and farm-use categories. Selection can change, so contact the shop before you visit.' : 'सूची में बीज, फसल सुरक्षा और खेती में काम आने वाले उत्पादों के कुछ ब्रांड दिए गए हैं। इनके बारे में अधिक जानकारी के लिए दुकान से संपर्क करें।'}</p>
          <div className="brand-list" aria-label="Brands to enquire about">
            {brands.map((brand) => (
              <span className="brand-chip" key={brand.name}>
                <strong className={`brand-logo brand-${brand.tone}`}>{brand.mark}</strong>
                <span>{brand.name}</span>
              </span>
            ))}
          </div>
          <EnquiryLink message="I want to enquire about brands and product categories available at Atul Beej Agency." className="button button-gold"><MessageCircle size={17} /> {lang === 'en' ? 'Ask about a brand' : 'ब्रांड की जानकारी लें'}</EnquiryLink>
        </div>
        <div className="brands-art reveal">
          <img src="/images/all-brands-banner.png" alt="Atul Beej Agency all brands artwork" loading="lazy" />
          <div className="art-label">{lang === 'en' ? 'Different brands. One local conversation.' : 'अलग ब्रांड। एक स्थानीय बातचीत।'}</div>
        </div>
      </div>
    </section>
  );
}

function VisitSection({ lang }: { lang: Lang }) {
  return (
    <section className="visit-section" id="visit">
      <div className="visit-inner">
        <div className="visit-card">
          <SectionKicker>{lang === 'en' ? 'Come by the shop' : 'दुकान पर आएं'}</SectionKicker>
          <h2>{lang === 'en' ? <>Find us at<br /><em>Kathfori.</em></> : <>दुकान का<br /><em>पता।</em></>}</h2>
          <p className="address">Agra–Etawah Highway Road,<br />Kathfori, Firozabad,<br />Uttar Pradesh 283142</p>
          <div className="visit-links">
            <a href={MAPS} target="_blank" rel="noreferrer"><MapPin size={17} /> {lang === 'en' ? 'Open directions' : 'Google Maps में रास्ता देखें'} <ExternalLink size={14} /></a>
            <a href={`mailto:${EMAIL}`}><Mail size={17} /> {EMAIL}</a>
            <a href={callLink()}><Phone size={17} /> 86308 83629</a>
          </div>
          <div className="timing-note"><Clock3 size={16} /><span>{lang === 'en' ? 'Timings and availability can change. Please call before you visit.' : 'दुकान के समय की जानकारी के लिए फोन करें।'}</span></div>
        </div>
        <a className="map-visual" href={MAPS} target="_blank" rel="noreferrer" aria-label={lang === 'en' ? 'Open Google Maps directions to Kathfori' : 'कठफोरी के लिए Google Maps में रास्ता देखें'}>
          <div className="map-grid" />
          <div className="map-road road-one" /><div className="map-road road-two" /><div className="map-road road-three" />
          <div className="map-pin"><MapPin size={24} /></div>
          <div className="map-label"><strong>Atul Beej Agency</strong><span>Kathfori · कठफोरी</span><small>Open in Google Maps <ExternalLink size={12} /></small></div>
        </a>
      </div>
    </section>
  );
}

function Footer({ lang }: { lang: Lang }) {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <img src="/images/atul-logo.jpeg" alt="Atul Beej Agency" />
          <p>{lang === 'en' ? 'A local agricultural shop for farmers around Kathfori, कठफोरी, Firozabad and nearby villages.' : 'कठफोरी, फिरोजाबाद और आसपास के गांवों के किसानों के लिए कृषि उत्पादों की दुकान।'}</p>
        </div>
        <div className="footer-column"><span className="footer-label">{lang === 'en' ? 'Navigate' : 'वेबसाइट पर जाएं'}</span><a href="#products">{lang === 'en' ? 'Product examples' : 'उत्पाद'}</a><a href="#brands">{lang === 'en' ? 'Brands' : 'ब्रांड'}</a><a href="#visit">{lang === 'en' ? 'Visit the shop' : 'दुकान का पता'}</a></div>
        <div className="footer-column"><span className="footer-label">{lang === 'en' ? 'Contact' : 'संपर्क'}</span><a href={callLink()}><Phone size={14} /> 8630883629</a><a href={waLink('I want to enquire about a farm product.')}><MessageCircle size={14} /> 8630883629 WhatsApp</a><a href={`mailto:${EMAIL}`}><Mail size={14} /> {EMAIL}</a></div>
      </div>
      <div className="footer-bottom"><span>© Atul Beej Agency · Kathfori, Uttar Pradesh</span><span>{lang === 'en' ? 'Product examples are not a live stock list.' : 'उत्पाद सूची मौजूदा स्टॉक की पुष्टि नहीं करती।'}</span></div>
    </footer>
  );
}

function FloatingActions({ lang }: { lang: Lang }) {
  return (
    <>
      <a className="floating-whatsapp" href={waLink('I want to enquire about a farm product. Please help me confirm current availability.')} target="_blank" rel="noreferrer" aria-label={lang === 'en' ? 'Message Atul Beej Agency on WhatsApp' : 'व्हाट्सऐप पर संदेश भेजें'}><MessageCircle size={24} /></a>
      <div className="mobile-contact-bar"><a href={callLink()}><Phone size={16} /> {lang === 'en' ? 'Call shop' : 'कॉल करें'}</a><a href={waLink('I want to enquire about a farm product.')}><MessageCircle size={16} /> WhatsApp</a></div>
    </>
  );
}

export default function App() {
  const [lang, setLang] = useState<Lang>('hi');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  useEffect(() => {
    const syncProductRoute = () => {
      const route = window.location.hash.startsWith('#product/') ? window.location.hash.slice('#product/'.length) : '';
      setSelectedProduct(products.find((product) => productSlug(product) === route) ?? null);
    };
    syncProductRoute();
    window.addEventListener('hashchange', syncProductRoute);
    return () => window.removeEventListener('hashchange', syncProductRoute);
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = lang === 'hi' ? 'अतुल बीज एजेंसी · कठफोरी, फिरोजाबाद' : 'Atul Beej Agency · Kathfori, Firozabad';
    const description = lang === 'hi'
      ? 'कठफोरी, फिरोजाबाद स्थित अतुल बीज एजेंसी में बीज, उर्वरक और फसल सुरक्षा उत्पादों की जानकारी लें।'
      : 'Ask Atul Beej Agency in Kathfori, Firozabad about seeds, fertilizers and crop-protection products.';
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'description');
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', description);
  }, [lang]);
  return (
    <div className="app-shell">
      <Header lang={lang} toggle={() => setLang(lang === 'en' ? 'hi' : 'en')} />
      <main>
        {selectedProduct ? <ProductDetail product={selectedProduct} lang={lang} /> : <>
          <Hero lang={lang} />
          <ProductsSection lang={lang} />
          <IntroStrip lang={lang} />
          <SeasonFeature lang={lang} />
          <BrandsSection lang={lang} />
          <EnquirySection lang={lang} />
          <VisitSection lang={lang} />
        </>}
      </main>
      <Footer lang={lang} />
      <FloatingActions lang={lang} />
    </div>
  );
}