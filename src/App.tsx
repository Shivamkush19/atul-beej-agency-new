import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from 'react';
import catalogData from './catalog.json';
import imageScales from './image-scales.json';

const IMAGE_SCALES: Record<string, number> = imageScales;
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
  Home,
  LayoutGrid,
  ShieldCheck,
  Wheat,
  SprayCan,
  Camera,
  BadgeCheck,
  Truck,
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  Bug,
  BugOff,
  Star,
  ArrowUp,
  ChevronDown,
  PackageCheck,
  ListChecks,
  MessagesSquare,
  UserPlus,
  UserRound,
  LogOut,
  Pencil,
} from 'lucide-react';

const WHATSAPP = '919758864035';
const WHATSAPP_DISPLAY = '9758864035';
const PHONE = '918630883629';
const PHONE_DISPLAY = '8630883629';
const MAPS = 'https://maps.app.goo.gl/JD3uxwWw1GaZF4Jt6';
const EMAIL = 'atulbeejagency@gmail.com';
const SUPABASE_URL = 'https://yqxieivyamajhwohrfvl.supabase.co';
const SUPABASE_KEY = 'sb_publishable__KZfMSJBpHyLhXdOlqxtWg_udxVMAPo';
type FarmerProfile = { name:string; mobile:string; email?:string; village?:string; crop?:string; consent:boolean; verificationCode?:string; verified?:boolean };
function makeVerificationCode(){ const n = globalThis.crypto?.getRandomValues ? globalThis.crypto.getRandomValues(new Uint32Array(1))[0] % 10000 : Math.floor(Math.random()*10000); return `ABA-${String(n).padStart(4,'0')}`; }
function verificationWhatsAppLink(profile:FarmerProfile){ const parts=[`Namaste, main ${profile.name}`,`mera number confirm code ${profile.verificationCode||''}`,`mera mobile ${profile.mobile}`]; if(profile.village) parts.push(`gaon ${profile.village}`); if(profile.crop) parts.push(`fasal ${profile.crop}`); return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(parts.join(', ')+'.')}`; }
function loadFarmer(): FarmerProfile | null { try { const v=JSON.parse(localStorage.getItem('aba-farmer')||'null'); if(v && typeof v.name==='string' && v.name.trim() && /^[6-9]\d{9}$/.test(String(v.mobile||''))) return { name:v.name.trim(), mobile:String(v.mobile), email:v.email||'', village:v.village||'', crop:v.crop||'', consent:v.consent===true, verificationCode:/^ABA-\d{4}$/.test(String(v.verificationCode||''))?String(v.verificationCode):makeVerificationCode(), verified:v.verified===true }; } catch {} return null; }
function saveFarmer(profile:FarmerProfile|null){ try{ if(profile) localStorage.setItem('aba-farmer',JSON.stringify(profile)); else localStorage.removeItem('aba-farmer'); }catch{} }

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
  brand?: string;
  crops?: string[];
  problem?: string;
  featured?: boolean;
  detail?: { composition:string; kaam:string; samasya:string; istemal:string; savdhani:string; kaamEn:string; samasyaEn:string; istemalEn:string; savdhaniEn:string };
};

const products: Product[] = [
  {
    name: 'Bharat DAP 18:46:0',
    hindi: 'भारत डीएपी 18:46:0',
    category: 'Fertilizers',
    categoryHindi: 'खाद / उर्वरक',
    crop: 'Potato',
    cropHindi: 'आलू',
    brand: 'Bharat',
    crops: ['Potato','Wheat','Mustard','Paddy','Maize'],
    problem: 'poshan',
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
    category: 'Fertilizers',
    categoryHindi: 'खाद / उर्वरक',
    crop: 'Potato',
    cropHindi: 'आलू',
    brand: 'Bharat',
    crops: ['Potato','Wheat','Mustard','Paddy','Maize'],
    problem: 'poshan',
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
    category: 'Crop Protection',
    categoryHindi: 'फसल सुरक्षा / दवाई',
    crop: 'Potato',
    cropHindi: 'आलू',
    brand: '',
    crops: ['Potato','Field Crops'],
    problem: 'keeda',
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
    category: 'Micronutrients',
    categoryHindi: 'माइक्रोन्यूट्रिएंट',
    crop: 'Potato',
    cropHindi: 'आलू',
    brand: 'Multiplex',
    crops: ['Potato','Mustard','Vegetables'],
    problem: 'poshan',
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
    category: 'Micronutrients',
    categoryHindi: 'माइक्रोन्यूट्रिएंट',
    crop: 'Potato',
    cropHindi: 'आलू',
    brand: '',
    crops: ['Potato'],
    problem: 'poshan',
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
    category: 'Crop Protection',
    categoryHindi: 'फसल सुरक्षा / दवाई',
    crop: 'Paddy',
    cropHindi: 'धान',
    brand: 'Bayer',
    crops: ['Paddy','Potato','Maize'],
    problem: 'keeda',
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
    category: 'Micronutrients',
    categoryHindi: 'माइक्रोन्यूट्रिएंट',
    crop: 'Potato',
    cropHindi: 'आलू',
    brand: '',
    crops: ['Potato','Wheat','Paddy','Maize'],
    problem: 'poshan',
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
    category: 'Fertilizers',
    categoryHindi: 'खाद / उर्वरक',
    crop: 'Mustard',
    cropHindi: 'सरसो',
    brand: '',
    crops: ['Mustard','Potato','Wheat'],
    problem: 'poshan',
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
    category: 'Field Crop Seeds',
    categoryHindi: 'फसल बीज',
    crop: 'Barseem',
    cropHindi: 'बरसीम',
    brand: 'Kaveri',
    crops: ['Barseem'],
    problem: 'beej',
    description: 'Kaveri-branded barseem seed for sowing as a fodder crop. Ask the shop about pack size, sowing season and availability.',
    descriptionHindi: 'चारे की फसल बरसीम की बुवाई के लिए कावेरी ब्रांड का बीज। पैक का वजन और बुवाई से जुड़ी जानकारी पैक पर देखें।',
    image: '/images/aalu/Image%20(13).jpg',
    alt: 'कावेरी बरसीम बीज का प्रचार पोस्टर और पैक',
    message: 'I would like to ask about Kaveri Barseem seed. Please share pack size and availability.',
    messageHindi: 'मुझे कावेरी बरसीम बीज के बारे में जानकारी चाहिए। कृपया पैक का वजन और उपलब्धता बताएं।',
    seasons: ['rabi'],
  },
];

const packImages: Record<string, string> = {
  'SAAF Carbendazim+Mancozeb': '/images/products/saaf.jpg',
  'Lihocin Chlormequat': '/images/products/lihocin.jpg',
  'Hymatic Knapsack Sprayer 16L': '/images/products/hymatic.jpg',
  'Bavistin Carbendazim': '/images/products/bavistin.jpg',
  'Black++ Gold Humic': '/images/products/black-gold.jpg',
  'Blue Copper': '/images/products/blue-copper.jpg',
  'Carbendazim 50% WP': '/images/products/carbendazim.jpg',
  'Bhagam Bhag': '/images/products/bhagam-bhag.jpg',
  'TAQAT Captan+Hexaconazole': '/images/products/taqat.jpg',
  'Antracol Propineb': '/images/products/antracol.jpg',
  'KAISER Sulfosulfuron': '/images/products/kaiser.jpg',
  'Avtaar Herbicide': '/images/products/avtaar.jpg',
  'Biovita X Granules': '/images/products/biovita-x.jpg',
  'Indofil M-45 Mancozeb': '/images/products/indofil.jpg',
  'FertiMAX HD NPK': '/images/products/fertimax.jpg',
  'Uthane M-45': '/images/products/uthane.jpg',
  'Axel-350': '/images/products/axel.jpg',
  'Gromor Nano DAP': '/images/products/gromor.jpg',
};

const catalogProducts: Product[] = (catalogData as Array<{name:string;hindi:string;category:string;categoryHindi:string;crop:string;cropHindi:string;image?:string;brand?:string;crops?:string[];problem?:string;detail?:Product['detail']}>)
  .filter((item) => !products.some((p) => p.name.toLowerCase() === item.name.toLowerCase()))
  .map((item) => ({
    ...item,
    description: `${item.name} — rate aur availability ke liye WhatsApp par poochhein. Pack par diye nirdesh padhein.`,
    descriptionHindi: `${item.hindi} — रेट और उपलब्धता के लिए व्हाट्सऐप पर पूछें। पैक पर दिए निर्देश पढ़ें।`,
    image: packImages[item.name] ?? item.image ?? '',
    alt: `${item.hindi} — अतुल बीज एजेंसी कठफोरी फिरोजाबाद`,
    message: `Mujhe ${item.name} ka rate aur availability janna hai.`,
    messageHindi: `मुझे ${item.hindi} का रेट और उपलब्धता जाननी है।`,
  }));
const allProducts: Product[] = [...products.map(p=>({...p,detail:p.detail??{composition:p.brand||p.category,kaam:p.descriptionHindi,samasya:p.cropHindi+' की फसल के लिए',istemal:'पैक पर दिए निर्देश और दुकान की सलाह के अनुसार उपयोग करें।',savdhani:'मात्रा लेबल के हिसाब से रखें, सही जानकारी के लिए दुकान पर WhatsApp करें।',kaamEn:p.description,samasyaEn:'For '+p.crop+' crop',istemalEn:'Use as per pack directions and shop advice.',savdhaniEn:'Follow label dose; WhatsApp the shop for exact guidance.'}})), ...catalogProducts];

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


// Rate list 25 Dec 2026: BigHaat.com rates approved by Atul ("Rate bahi rakho koi nai"),
// Hymatic is Atul's own sale rate. Packing matched; source list: website/bighaat-rate-list-dec25.md
const PRICES: Record<string, { price:number; mrp?:number; pack:string; packHi:string; tag?:string }> = {
  'Syngenta Ridomil Gold Fungicide': { price:274, mrp:275, pack:'100 g', packHi:'100 ग्राम' },
  'Bayer Aliette Fungicide 500g': { price:1532, pack:'500 g', packHi:'500 ग्राम' },
  // Atul 26 Dec 2026: Lihocin sirf 1 litre ₹1100, ek hi pack, top par.
  'BASF Lihocin Chlormequat Chloride': { price:1100, pack:'1 litre', packHi:'1 लीटर' },
  'Tata Rallis TAQAT Captan + Hexaconazole': { price:730, mrp:918, pack:'500 g', packHi:'500 ग्राम' },
  'Bayer Confidor Imidacloprid 17.8% SL': { price:414, mrp:520, pack:'100 ml', packHi:'100 ml' },
  'Tata Rallis Asataf Acephate 75% SP': { price:249, mrp:365, pack:'250 g', packHi:'250 ग्राम' },
  'Tata Rallis Tafgor Dimethoate 30% EC': { price:262, mrp:348, pack:'250 ml', packHi:'250 ml' },
  'Syngenta Alika Insecticide': { price:555, mrp:829, pack:'200 ml', packHi:'200 ml' },
  'Bayer Roundup Glyphosate 41% SL': { price:640, mrp:795, pack:'1 litre', packHi:'1 लीटर' },
  'Bayer Ethrel Ethephon Growth Regulator': { price:905, mrp:1800, pack:'500 ml', packHi:'500 ml' },
  'PI Industries Osheen Dinotefuran 70% WG': { price:469, mrp:800, pack:'34.8 g', packHi:'34.8 ग्राम' },
  'Godrej Gracia Fluxametamide 10% EC': { price:1935, mrp:3232, pack:'160 ml', packHi:'160 ml' },
  'Krishi Rasayan Krilaxyl Power Metalaxyl 35% WS': { price:212, pack:'200 g', packHi:'200 ग्राम' },
  'East-West Anmol Bottle Gourd Seeds': { price:55, mrp:77, pack:'10 g', packHi:'10 ग्राम' },
  'Syngenta Sugar Queen Watermelon Seeds': { price:1264, mrp:1667, pack:'1000 seeds', packHi:'1000 बीज' },
  'Tata Rallis Contaf Plus Hexaconazole': { price:249, mrp:280, pack:'250 ml', packHi:'250 ml' },
  'Bayer Fame Flubendiamide': { price:286, mrp:360, pack:'10 ml', packHi:'10 ml' },
  'UPL Lancer Gold Insecticide': { price:314, mrp:427, pack:'250 g', packHi:'250 ग्राम' },
  'Dhanuka Mortar Insecticide': { price:3500, mrp:4800, pack:'1 kg', packHi:'1 किलो' },
  'Bayer Laudis Herbicide': { price:1254, mrp:2220, pack:'115 ml', packHi:'115 ml' },
  'Neptune Battery Operated Sprayer': { price:3300, mrp:4800, pack:'1 unit (BS-12, 12V 8Ah, 20 L)', packHi:'1 यूनिट (BS-12, 12V 8Ah, 20 लीटर)' },
  'Indofil Z-78 Zineb Fungicide': { price:189, mrp:300, pack:'250 g', packHi:'250 ग्राम' },
  'Syngenta Actara Thiamethoxam': { price:260, mrp:399, pack:'100 g', packHi:'100 ग्राम' },
  'UPL Phoskill Monocrotophos': { price:214, mrp:237, pack:'250 ml', packHi:'250 ml' },
  'Tata Rallis Applaud Buprofezin': { price:244, mrp:338, pack:'250 ml', packHi:'250 ml' },
  'Dhanuka Targa Super Quizalofop': { price:214, mrp:235, pack:'100 ml', packHi:'100 ml' },
  'Syngenta Isabion Biostimulant': { price:174, mrp:225, pack:'100 ml', packHi:'100 ml' },
  'Aspee Knapsack Sprayer': { price:3999, mrp:5000, pack:'1 unit (16 L tank)', packHi:'16 लीटर' },
  'VNR Alok Sponge Gourd F1 Hybrid Seeds': { price:304, mrp:368, pack:'50 g', packHi:'50 ग्राम' },
  'Uthane M-45 Mancozeb': { price:449, mrp:620, pack:'1 kg', packHi:'1 किलो' },
  'Namdhari NS-1701 Chilli Hybrid Seeds': { price:434, mrp:580, pack:'1500 seeds', packHi:'1500 बीज' },
  'Bayer Nativo Fungicide': { price:816, mrp:1200, pack:'100 g', packHi:'100 ग्राम' },
  'Bayer Regent Ultra Fipronil': { price:844, mrp:1300, pack:'4 kg', packHi:'4 किलो' },
  'Syngenta Karate Lambda Cyhalothrin': { price:442, mrp:515, pack:'500 ml', packHi:'500 ml' },
  'FMC Marshal Carbosulfan': { price:390, mrp:429, pack:'250 ml', packHi:'250 ml' },
  'PI Industries Awkira Insecticide': { price:1550, mrp:1935, pack:'60 g', packHi:'60 ग्राम' },
  'UPL Saathi Herbicide': { price:269, mrp:364, pack:'80 g', packHi:'80 ग्राम' },
  'Bayer Luna Experience Fungicide': { price:1738, mrp:2080, pack:'250 ml', packHi:'250 ml' },
  'BASF Opera Fungicide': { price:838, mrp:1017, pack:'300 ml', packHi:'300 ml' },
  'Bayer Movento Insecticide': { price:559, mrp:600, pack:'100 ml', packHi:'100 ml' },
  'Syngenta Virtako Insecticide': { price:1572, mrp:2149, pack:'5 kg', packHi:'5 किलो' },
  'FMC Talstar Bifenthrin': { price:399, mrp:492, pack:'250 ml', packHi:'250 ml' },
  'PI Industries Nominee Gold Herbicide': { price:93, mrp:96, pack:'10 ml', packHi:'10 ml' },
  'IFFCO Nano Urea Liquid': { price:225, pack:'500 ml', packHi:'500 ml' },
  'Multiplex Kranti Micronutrient': { price:139, mrp:155, pack:'100 ml', packHi:'100 ml' },
  'Balwaan BS-21 Battery Sprayer': { price:3900, mrp:5400, pack:'1 unit', packHi:'1 यूनिट' },
  'Seminis Abhilash Tomato Hybrid Seeds': { price:782, mrp:860, pack:'10 gms', packHi:'10 ग्राम' },
  'Syngenta Amistar Fungicide': { price:394, mrp:465, pack:'50 ml', packHi:'50 ml' },
  'BASF Seltima Fungicide': { price:2000, pack:'1 ltr', packHi:'1 लीटर' },
  'Bayer Oberon Spiromesifen': { price:704, mrp:810, pack:'100 ml', packHi:'100 ml' },
  'BASF Basagran Herbicide': { price:1036, mrp:1296, pack:'800 ml', packHi:'800 ml' },
  'Silver Sine Advance Fungicide': { price:246, pack:'250 ml', packHi:'250 ml' },
  'Syngenta Heemsohna Tomato Hybrid Seeds': { price:1032, mrp:1292, pack:'3500 seeds', packHi:'3500 बीज' },
  'Syngenta Score Difenoconazole': { price:327, mrp:339, pack:'50 ml', packHi:'50 ml' },
  'Dhanuka Sheathmar Validamycin': { price:547, mrp:581, pack:'1 ltr', packHi:'1 लीटर' },
  'UPL Ulala Flonicamid': { price:387, mrp:408, pack:'30 g', packHi:'30 ग्राम' },
  'Dhanuka Markar Insecticide': { price:299, mrp:366, pack:'250 ml', packHi:'250 ml' },
  // Atul 26 Dec 2026 haath ki rate list (confirm ki hui)
  'Indogulf Apache Humic Fulvic Granules': { price:699, pack:'1 kg', packHi:'1 किलो' },
  'UPL Total Herbicide': { price:479, pack:'500 g', packHi:'500 ग्राम' },
  'Aries FertiMAX HD NPK 00:00:50': { price:350, pack:'400 g', packHi:'400 ग्राम' },
  'Aries FertiMAX HD NPK 00:52:34': { price:450, pack:'400 g', packHi:'400 ग्राम' },
  'Krishaj EKKA Acetamiprid 20% SP': { price:170, pack:'100 g', packHi:'100 ग्राम' },
  'Alok Seeds Coriander Multicut AS-4': { price:180, pack:'500 g', packHi:'500 ग्राम' },
};
// Atul 26 Dec 2026: Krishna Agro website (Atul ki apni site) se rate + saari
// packing. Pack chunne wala option inhi product par aata hai. JU Zinc EDTA aur
// Triveni Chelated Fe abhi nahi lagaye — Atul confirm karega.
type PackOption = { pack:string; packHi:string; price:number; mrp?:number; tag?:string };
const PACKS: Record<string, PackOption[]> = {
  'Bayer Arize 6444 Gold Paddy Hybrid Seeds': [{pack:'1 pack',packHi:'1 पैक',price:1490,mrp:1899}],
  'Syngenta Quantis Biostimulant': [{pack:'400 ml',packHi:'400 ml',price:450,mrp:738},{pack:'1 L',packHi:'1 लीटर',price:999,mrp:1696}],
  'PI Biovita X Granules': [{pack:'4 kg',packHi:'4 किलो',price:450,mrp:915}],
  'UPL SAAF Carbendazim + Mancozeb': [{pack:'1 kg',packHi:'1 किलो',price:649,mrp:920}],
  'BASF Acrobat Fungicide': [{pack:'200 g',packHi:'200 ग्राम',price:1150,mrp:1650}],
  'BASF Cabrio Top Fungicide': [{pack:'300 g',packHi:'300 ग्राम',price:735,mrp:1089},{pack:'600 g',packHi:'600 ग्राम',price:1380,mrp:2082},{pack:'1.2 kg',packHi:'1.2 किलो',price:2740,mrp:4164},{pack:'3 kg',packHi:'3 किलो',price:6870,mrp:9792}],
  'Triveni Samrat WG Sulphur Fertilizer': [{pack:'1 kg',packHi:'1 किलो',price:250,mrp:360},{pack:'3 kg',packHi:'3 किलो',price:699,mrp:1020},{pack:'5 kg',packHi:'5 किलो',price:1099,mrp:1780}],
  'Tata Zaafu Fungicide': [{pack:'4 kg',packHi:'4 किलो',price:699,mrp:932}],
  'Mustard 9906 Seeds': [{pack:'1 pack',packHi:'1 पैक',price:752,mrp:1238}],
  'IPL Lexa Biofertilizer': [{pack:'2.5 kg',packHi:'2.5 किलो',price:820,mrp:900}],
  'Almite Bio Miticide': [{pack:'500 ml',packHi:'500 ml',price:599,mrp:695},{pack:'1 L',packHi:'1 लीटर',price:1150,mrp:1340}],
  'Biogreen Boron Fertilizer': [{pack:'250 ml',packHi:'250 ml',price:320,mrp:430},{pack:'500 ml',packHi:'500 ml',price:498,mrp:640},{pack:'1 L',packHi:'1 लीटर',price:900,mrp:1160}],
  'Tata Metri Herbicide': [{pack:'100 g',packHi:'100 ग्राम',price:205,mrp:320},{pack:'500 g',packHi:'500 ग्राम',price:875,mrp:1380}],
  'IPL Griffin NPK Biofertilizer': [{pack:'1 kg',packHi:'1 किलो',price:350,mrp:400},{pack:'4 kg',packHi:'4 किलो',price:1370,mrp:1600}],
  'Lateral Joiner': [{pack:'32 mm · 1 pc',packHi:'32 mm · 1 पीस',price:52,mrp:75},{pack:'32 mm · 10 pcs',packHi:'32 mm · 10 पीस',price:500,mrp:750}],
  'Rasi 1827 Super Hybrid Bajra Seeds': [{pack:'1 pack',packHi:'1 पैक',price:690,mrp:980}],
  'IPL Soil Gold Biofertilizer': [{pack:'1 kg',packHi:'1 किलो',price:160,mrp:170},{pack:'3.5 kg',packHi:'3.5 किलो',price:525,mrp:581}],
  'IPL Daman L Bio Insecticide': [{pack:'500 ml',packHi:'500 ml',price:480,mrp:525},{pack:'1 L',packHi:'1 लीटर',price:850,mrp:1000}],
  'IPL 5G Neo Biostimulant': [{pack:'250 ml',packHi:'250 ml',price:699,mrp:825},{pack:'500 ml',packHi:'500 ml',price:999,mrp:1575},{pack:'1 L',packHi:'1 लीटर',price:1899,mrp:3000}],
  'IPL Premium Phoster Biofertilizer': [{pack:'1 kg',packHi:'1 किलो',price:199,mrp:210},{pack:'4 kg',packHi:'4 किलो',price:698,mrp:792}],
  'Advanta Golden Honey Sweet Corn Seeds': [{pack:'1 pack',packHi:'1 पैक',price:2950,mrp:3650}],
  'IPL Validus Growth Regulator': [{pack:'250 ml',packHi:'250 ml',price:235,mrp:250},{pack:'500 ml',packHi:'500 ml',price:415,mrp:475},{pack:'1 L',packHi:'1 लीटर',price:760,mrp:900}],
  'Bioseed Mohini Basmati Paddy Seeds': [{pack:'1 pack',packHi:'1 पैक',price:570,mrp:840}],
  'Talwar Zinc Super 14 Fertilizer': [{pack:'250 g',packHi:'250 ग्राम',price:330,mrp:380},{pack:'500 g',packHi:'500 ग्राम',price:460,mrp:680},{pack:'1 kg',packHi:'1 किलो',price:899,mrp:1340}],
  'Tata Glytaf 71 Herbicide': [{pack:'100 g',packHi:'100 ग्राम',price:110,mrp:160},{pack:'1 kg',packHi:'1 किलो',price:860,mrp:1375}],
  'IPL Nematofree Bio Nematicide': [{pack:'1 kg',packHi:'1 किलो',price:399}],
  'Huntington Hybrid Capsicum Seeds': [{pack:'10 g',packHi:'10 ग्राम',price:1630},{pack:'1500 seeds',packHi:'1500 बीज',price:1960}],
  'Farm Power Rotavator': [{pack:'1 unit',packHi:'1 यूनिट',price:120000,mrp:135000}],
  'BASF Exponus Insecticide': [{pack:'17 ml',packHi:'17 ml',price:950,mrp:1326},{pack:'25 ml',packHi:'25 ml',price:1360,mrp:1895},{pack:'34 ml',packHi:'34 ml',price:1650,mrp:2533}],
  // Atul 26 Dec 2026 haath ki rate list (confirm ki hui) — 1kg/30ml/60ml pack jode
  'Indofil M-45 Mancozeb 75% WP': [{pack:'1 kg',packHi:'1 किलो',price:449}],
  'Bayer Antracol Propineb 70% WP': [{pack:'1 kg',packHi:'1 किलो',price:729}],
  'FMC Coragen Chlorantraniliprole': [{pack:'30 ml',packHi:'30 ml',price:300},{pack:'60 ml',packHi:'60 ml',price:500},{pack:'150 ml',packHi:'150 ml',price:1034,mrp:2792}],
  'PI Biovita Liquid Biostimulant': [{pack:'500 ml',packHi:'500 ml',price:350},{pack:'1 L',packHi:'1 लीटर',price:629}],
  'Samras': [{pack:'250 ml',packHi:'250 ml',price:160},{pack:'500 ml',packHi:'500 ml',price:300},{pack:'1 L',packHi:'1 लीटर',price:500}],
  'Hymatic Battery Sprayer 12V 8AH': [{pack:'12V 8Ah',packHi:'12V 8Ah',price:1799,tag:'6 महीने गारंटी'},{pack:'12V 12Ah',packHi:'12V 12Ah',price:2199,tag:'6 महीने गारंटी'}],
};
// Atul 26 Dec 2026: sirf ye product stock mein hain, baaki sab Out of Stock
// (card par nishan, Add to Cart band; page/search SEO ke liye dikhte rahenge).
const IN_STOCK = new Set([
  'Indofil M-45 Mancozeb 75% WP','Uthane M-45 Mancozeb','UPL SAAF Carbendazim + Mancozeb',
  'Bayer Antracol Propineb 70% WP','PI Biovita Liquid Biostimulant','UPL Total Herbicide',
  'FMC Coragen Chlorantraniliprole','Indogulf Apache Humic Fulvic Granules',
  'Aries FertiMAX HD NPK 00:00:50','Aries FertiMAX HD NPK 00:52:34','Samras',
  'Krishaj EKKA Acetamiprid 20% SP','Alok Seeds Coriander Multicut AS-4',
  'BASF Lihocin Chlormequat Chloride','Hymatic Battery Sprayer 12V 8AH','PI Biovita X Granules',
]);
function inStock(pr: Product) { return IN_STOCK.has(pr.name); }
function packsOf(pr: Product): PackOption[] | undefined { return PACKS[pr.name]; }
function priceOf(pr: Product): PackOption | undefined { return PACKS[pr.name]?.[0] ?? PRICES[pr.name]; }
// Pack ka wazan/volume nikaal kar per-kg / per-litre rate (bachat dikhane ke liye)
function packQty(pack: string): { qty:number; unit:string } | null {
  const m = pack.match(/([\d.]+)\s*(kg|g|L|ml|seeds|pcs|pc)\b/);
  if (!m) return null;
  const n = parseFloat(m[1]); if (!n) return null;
  if (m[2]==='kg') return { qty:n, unit:'kg' };
  if (m[2]==='g') return { qty:n/1000, unit:'kg' };
  if (m[2]==='L') return { qty:n, unit:'litre' };
  if (m[2]==='ml') return { qty:n/1000, unit:'litre' };
  return { qty:n, unit:m[2] };
}
function unitRate(o: PackOption): { rate:number; unit:string } | null {
  const q = packQty(o.pack); if (!q) return null;
  return { rate:o.price/q.qty, unit:q.unit };
}
// Sabse kam per-kg/per-litre wala pack = sabse zyada bachat wala
function bestPackIdx(opts: PackOption[]): number {
  let best=-1, bestRate=Infinity;
  opts.forEach((o,i)=>{ const u=unitRate(o); if(u && u.rate<bestRate){ bestRate=u.rate; best=i; } });
  return best;
}
function unitRateText(o: PackOption, lang: Lang): string {
  const u=unitRate(o); if(!u) return '';
  const unitHi = u.unit==='kg'?'किलो':u.unit==='litre'?'लीटर':u.unit==='seeds'?'बीज':'पीस';
  return `₹${Math.round(u.rate).toLocaleString('en-IN')}/${lang==='en'?u.unit:unitHi}`;
}
function packSearchText(pr: Product): string {
  const opts=packsOf(pr); const single=PRICES[pr.name];
  const labels=[...(opts?opts.map(o=>o.pack):[]), ...(single?[single.pack]:[])];
  return labels.map(l=>`${l} ${l.replace(/\s+/g,'')}`).join(' ');
}
// Cart key: slug, ya slug::pack (chuna hua pack). Purani cart (sirf slug) = pehla pack.
function cartKey(pr: Product, pack?: PackOption): string {
  const opts=packsOf(pr);
  return opts && pack && opts.length>1 ? `${productSlug(pr)}::${pack.pack}` : productSlug(pr);
}
function cartQtyOf(cart: Cart, pr: Product, pack?: PackOption): number {
  const k=cartKey(pr,pack);
  if (cart[k]) return cart[k];
  // purani cart: slug key pehle pack ke liye maani jayegi
  if (k!==productSlug(pr) && pack===packsOf(pr)?.[0]) return cart[productSlug(pr)]??0;
  return 0;
}
// Atul 25 Dec 2026: bina photo wale product aage nahi aane chahiye —
// photo wale hamesha pehle, bina photo wale sabse peeche (hide/delete nahi).
function photoFirst(a: Product, b: Product) { return (b.image?1:0)-(a.image?1:0); }
// Order (26 Dec 2026, Atul): photo wale pehle, phir season ki dawai/khaad
// (December: aalu, sarso, gehu), phir rate wale, phir featured.
// Homepage rail, category aur catalog — sab mein yahi kram.
// Atul 26 Dec 2026: Lihocin sabse top par rahega.
const PINNED_TOP = ['BASF Lihocin Chlormequat Chloride'];
function pinRank(pr: Product) { const i = PINNED_TOP.indexOf(pr.name); return i === -1 ? PINNED_TOP.length : i; }
function seasonOrder(a: Product, b: Product) {
  const pin = pinRank(a) - pinRank(b); if (pin) return pin;
  const stk = (inStock(b)?1:0)-(inStock(a)?1:0); if (stk) return stk;
  const pd = photoFirst(a,b); if (pd) return pd;
  const rd = seasonalRank(a) - seasonalRank(b); if (rd) return rd;
  const sc = (p:Product)=>productCrops(p).some(c=>SEASON_CROPS.includes(c))?0:1;
  const sd = sc(a)-sc(b); if (sd) return sd;
  const priced = (priceOf(b)?1:0)-(priceOf(a)?1:0); if (priced) return priced;
  return (b.featured?1:0)-(a.featured?1:0);
}
function offPctOf(x?: PackOption) { return x?.mrp && x.mrp>x.price ? Math.round((1-x.price/x.mrp)*100) : 0; }
function offPct(pr: Product) { return offPctOf(priceOf(pr)); }
function offerProducts(): Product[] {
  const hymatic = allProducts.filter(pr=>pr.name==='Hymatic Battery Sprayer 12V 8AH' && pr.image);
  const rest = allProducts.filter(pr=>inStock(pr) && priceOf(pr) && pr.image && pr.name!=='Hymatic Battery Sprayer 12V 8AH')
    .sort((a,b)=>offPct(b)-offPct(a));
  return [...hymatic, ...rest].slice(0, 12);
}

type Cart = Record<string, number>;
const PROBLEMS = [
  { id:'keeda', en:'Insects / pests', hi:'कीड़ा-मकोड़ा', icon:'keeda' },
  { id:'bimari', en:'Disease / fungus', hi:'बीमारी / झुलसा', icon:'bimari' },
  { id:'kharpatwar', en:'Weeds', hi:'खरपतवार', icon:'kharpatwar' },
  { id:'poshan', en:'Growth / nutrition', hi:'ग्रोथ / पोषण', icon:'poshan' },
  { id:'beej', en:'Seeds / sowing', hi:'बीज / बुवाई', icon:'beej' },
  { id:'spray', en:'Spraying', hi:'स्प्रे करना', icon:'spray' },
];
const CROPS: Array<[string,string]> = [['Potato','आलू'],['Mustard','सरसो'],['Wheat','गेहूं'],['Paddy','धान'],['Maize','मक्का'],['Watermelon','तरबूज'],['Bajra','बाजरा'],['Tomato','टमाटर'],['Chilli','मिर्च'],['Brinjal','बैंगन'],['Okra','भिंडी'],['Cucumber','खीरा'],['Bottle Gourd','लौकी'],['Sponge Gourd','तोरई'],['Onion','प्याज'],['Cauliflower','फूलगोभी'],['Cabbage','पत्तागोभी'],['Gram','चना'],['Barseem','बरसीम']];
const BRAND_LOGOS: Record<string,string> = { Bayer:'/images/brands/bayer.jpg', Syngenta:'/images/brands/syngenta.jpg', UPL:'/images/brands/upl.jpg', BASF:'/images/brands/basf.jpg', Dhanuka:'/images/brands/dhanuka.jpg', ADAMA:'/images/brands/adama.jpg', VNR:'/images/brands/vnr.jpg', Seminis:'/images/brands/seminis.jpg', Geolife:'/images/brands/geolife.jpg' };
function productCrops(pr: Product): string[] { return pr.crops && pr.crops.length ? pr.crops : [pr.crop]; }
function productProblems(pr: Product): string[] {
  if (pr.problem) return [pr.problem];
  const t = `${pr.name} ${pr.category}`.toLowerCase(); const out: string[] = [];
  if (/insect|keet|aphid|mahu|borer|thrips|whitefly|larva|cartap|regent|confidor|tafgor|bhagam/.test(t)) out.push('keeda');
  if (/fung|mancozeb|carbendazim|propineb|hexaconazole|copper|blight|jhulsa|saaf|antracol|bavistin|indofil|uthane|taqat|ridomil|contras/.test(t)) out.push('bimari');
  if (/herbicide|weed|sulfosulfuron|glyphosate|metsulfuron|kaiser|avtaar|roundup|sacrip|axel/.test(t)) out.push('kharpatwar');
  if (/fertilizer|nutrition|micronutrient|npk|dap|potash|zinc|boron|humic|biovita|fertimax|gromor|sulphur|magnesium|growth/.test(t)) out.push('poshan');
  if (/seed/.test(t)) out.push('beej');
  if (/spray|nozzle|knapsack|pump/.test(t)) out.push('spray');
  if (pr.category==='Crop Protection' && !out.length) out.push('keeda','bimari');
  return out;
}


const SEASON_CROPS = ['Potato','Mustard','Wheat'];
function seasonalRank(pr: Product): number {
  if (pr.category === 'Crop Protection') return 0;
  if (pr.category === 'Fertilizers' || pr.category === 'Micronutrients') return 1;
  if (pr.category === 'Spray Machines & Tools') return 2;
  if (/Seeds/.test(pr.category)) return 4;
  return 3;
}
function seasonalProducts(): Product[] {
  const pick = (crop: string, problem: string, names: string[]) => {
    const named = names.map(n => allProducts.find(pr => pr.name.toLowerCase().includes(n))).filter(Boolean) as Product[];
    const rest = allProducts.filter(pr => productCrops(pr).includes(crop) && productProblems(pr).includes(problem) && pr.image && !named.includes(pr));
    return [...named, ...rest];
  };
  const groups = [
    pick('Potato','bimari',['indofil m-45','ridomil gold','antracol','saaf','aliette','krilaxyl','kvistin','bavistin','blue copper','uthane','taqat']),
    pick('Mustard','keeda',['confidor','tafgor','alika','asataf','dominant','osheen','neem oil 1500']),
    pick('Wheat','kharpatwar',['kaiser','avtaar','axel-350','sacrip','2,4-d']),
  ];
  const pinned = PINNED_TOP.map(n => allProducts.find(pr => pr.name === n)).filter(Boolean) as Product[];
  const out: Product[] = [...pinned];
  for (let i = 0; out.length < 18; i++) {
    let added = false;
    for (const g of groups) if (g[i] && !out.includes(g[i])) { out.push(g[i]); added = true; }
    if (!added) break;
  }
  return out.slice(0,18);
}

const SEARCH_ALIASES: Record<string,string[]> = { tarbooj:['watermelon','तरबूज'], tarbuj:['watermelon'], makka:['maize','मक्का'], tamatar:['tomato','टमाटर'], aalu:['potato','आलू'], sarso:['mustard','सरसो'], gehu:['wheat','गेहूं'], dhan:['paddy','धान'], mirch:['chilli','मिर्च'], baingan:['brinjal','बैंगन'], bhindi:['okra','भिंडी'], gobhi:['cauliflower','गोभी'], pyaj:['onion','प्याज'], kheera:['cucumber','खीरा'], lauki:['bottle gourd','लौकी'], dawai:['crop protection','दवाई'], khaad:['fertilizer','खाद'], beej:['seed','बीज'], spray:['spray','स्प्रे'], jhulsa:['bimari','fungicide','mancozeb','झुलसा'], chechak:['bimari','fungicide','चेचक'], mahu:['keeda','aphid','insecticide','माहू'], kharpatwar:['herbicide','weed','खरपतवार'] };
function matchesQuery(text:string, query:string){ const q=query.trim().toLocaleLowerCase(); if(!q) return true; const t=text.toLocaleLowerCase(); if(t.includes(q)) return true; return (SEARCH_ALIASES[q]||[]).some(a=>t.includes(a.toLocaleLowerCase())); }
function scrollProducts(){ document.getElementById('products')?.scrollIntoView({behavior:'smooth'}); }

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
    <button className="language-switch" onClick={toggle} aria-label={lang==='en'?'Switch language':'भाषा बदलें'}>
      <span className={lang === 'en' ? 'language-active' : ''}>EN</span>
      <span className="language-divider">/</span>
      <span className={lang === 'hi' ? 'language-active' : ''}>हिंदी</span>
    </button>
  );
}

function Header({ lang, toggle, query, setQuery, cartCount, onCart, onMenu, onSignup, farmer }: { lang: Lang; toggle: () => void; query: string; setQuery: (v: string) => void; cartCount: number; onCart: () => void; onMenu: () => void; onSignup: () => void; farmer: FarmerProfile | null }) {
  const [showSuggest, setShowSuggest] = useState(false);
  const applySearch = () => { setShowSuggest(false); document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' }); };
  const nav = [
    ['#home', lang === 'en' ? 'Home' : 'होम'],
    ['#products', lang === 'en' ? 'Products' : 'उत्पाद'],
    ['#brands', lang === 'en' ? 'Brands' : 'ब्रांड'],
    ['#visit', lang === 'en' ? 'Visit us' : 'हमसे मिलें'],
  ];

  return (
    <header className="site-header">
      <div className="header-inner">
        <button type="button" className="hamburger-button" onClick={onMenu} aria-label={lang==='en'?'Open menu':'मेनू खोलें'} aria-haspopup="dialog"><Menu size={24} /></button>
        <a href="#home" className="brand-lockup" aria-label="Atul Beej Agency home">
          <img src="/images/atul-logo.jpeg" alt="Atul Beej Agency" className="header-logo" />
          <span className="brand-copy">
            <strong>{lang==='en'?'Atul Beej Agency':'अतुल बीज एजेंसी'}</strong>
            <span>{lang==='en'?'अतुल बीज एजेंसी':'कठफोरी, फिरोजाबाद'}</span>
          </span>
        </a>
        <nav className="desktop-nav" aria-label="Main navigation">
          {nav.map(([href, label]) => (
            <a href={href} key={href}>{label}</a>
          ))}
        </nav>
        <div className="header-actions">
          {farmer ? <button type="button" className="header-signup header-account" onClick={onSignup} aria-label={lang==='en'?'My account':'मेरा खाता'}><span className="farmer-avatar">{farmer.name.trim().charAt(0).toUpperCase()}</span><span className="farmer-first-name">{farmer.name.trim().split(/\s+/)[0]}</span></button> : <button type="button" className="header-signup" onClick={onSignup}><UserPlus size={16}/> <span>{lang==='en'?'Join':'जुड़ें'}</span></button>}
          <LanguageSwitch lang={lang} toggle={toggle} />
          <button type="button" className="header-cart" onClick={onCart} aria-label={lang==='en'?'Cart':'कार्ट'}><ShoppingCart size={19} />{cartCount>0 && <span className="cart-badge">{cartCount}</span>}</button>
          <a className="header-call" href={callLink()}><Phone size={15} /> <span>{lang === 'en' ? 'Call the shop' : 'दुकान को कॉल करें'}</span></a>
        </div>
      </div>
      <div className="search-wrap">
      <div className="top-search">
        <input value={query} onChange={(e) => { setQuery(e.target.value); setShowSuggest(true); }} onFocus={() => setShowSuggest(true)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.blur(); applySearch(); } }} enterKeyHint="search" placeholder={lang === 'en' ? 'Search seeds, dawai, khaad, spray machine…' : 'बीज, दवाई, खाद, स्प्रे मशीन खोजें…'} aria-label={lang==='en'?'Search products':'उत्पाद खोजें'} />
        {query && <button type="button" className="search-clear" onClick={() => { setQuery(''); setShowSuggest(false); }} aria-label="Clear search"><X size={16} /></button>}
        <button type="button" className="search-go" aria-label="Search" onClick={applySearch}><Search size={19} /></button>
      </div>
      {showSuggest && query.trim().length>=2 && (()=>{ const q=query.trim().toLowerCase(); const hits=allProducts.filter(pr=>matchesQuery(`${pr.name} ${pr.hindi} ${pr.brand ?? ''} ${pr.category} ${pr.categoryHindi} ${pr.crop} ${pr.cropHindi} ${(pr.crops ?? []).join(' ')} ${packSearchText(pr)}`,q)).sort(seasonOrder).slice(0,8); return hits.length ? <div className="search-suggest">{hits.map(pr=><a key={pr.name} href={`#product/${productSlug(pr)}`} onClick={()=>{setQuery('');setShowSuggest(false);}}>{pr.image ? <img src={pr.image} alt="" /> : <span className="suggest-ph"><Sprout size={18}/></span>}<span><strong>{lang==='en'?pr.name:pr.hindi}</strong><small>{lang==='en'?pr.category:pr.categoryHindi}</small></span></a>)}</div> : null; })()}
      </div>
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

function Hero({ lang, onAction }: { lang: Lang; onAction: (a: MenuAction) => void }) {
  const [slide, setSlide] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const pausedUntil = useRef(0);
  const dragX = useRef<number | null>(null);
  const dragged = useRef(false);
  const slides = [
    { img:'/images/banners/hero-banner-hymatic-sale.jpg', alt:'Hymatic spray machine New Year sale — 12V 8Ah ₹1799, 12V 12Ah ₹2199, 6 month guarantee, 25 December to 1 January', altHi:'Hymatic स्प्रे मशीन New Year सेल — 12V 8Ah ₹1799, 12V 12Ah ₹2199, 6 महीने गारंटी, 25 दिसंबर से 1 जनवरी', cat:'Spray Machines & Tools' },
    { img:'/images/banners/hero-banner-aalu.jpg', alt:'Crop protection — all brand medicine available', altHi:'फसल सुरक्षा — सभी ब्रांड की दवाई उपलब्ध', cat:'Crop Protection' },
    { img:'/images/banners/hero-banner-spray.jpg', alt:'Spray machines — battery, power and mechanical', altHi:'स्प्रे मशीन — बैटरी, पावर, मैकेनिकल', cat:'Spray Machines & Tools' },
    { img:'/images/banners/hero-banner-year-end-sale.jpg', alt:'Year end sale — seeds, fertilizer, medicine, spray machine', altHi:'साल के अंत की सेल — बीज, खाद, दवाई, स्प्रे मशीन', cat:'' },
    { img:'/images/banners/banner-seeds.jpg', alt:'Premium hybrid vegetable seeds', altHi:'प्रीमियम हाइब्रिड सब्जी बीज', cat:'Vegetable Seeds' },
  ];
  const goTo = (i: number) => {
    const el = trackRef.current; if (!el) return;
    const next = (i + slides.length) % slides.length;
    el.scrollTo({ left: next * el.clientWidth, behavior: 'smooth' });
    setSlide(next);
  };
  useEffect(()=>{
    const t=setInterval(()=>{
      if (Date.now() < pausedUntil.current) return;
      setSlide(v=>{ const n=(v+1)%slides.length; const el=trackRef.current; if(el) el.scrollTo({left:n*el.clientWidth,behavior:'smooth'}); return n; });
    },4500);
    return ()=>clearInterval(t);
  },[]);
  const pause = () => { pausedUntil.current = Date.now() + 7000; };
  return (
    <section className="hero-carousel" id="home" aria-label="Offers">
      <div className="hero-track" ref={trackRef}
        onScroll={(e)=>{ const el=e.currentTarget; const i=Math.round(el.scrollLeft/Math.max(1,el.clientWidth)); if(i!==slide && i>=0 && i<slides.length) setSlide(i); }}
        onTouchStart={(e)=>{ pause(); dragX.current=e.touches[0].clientX; dragged.current=false; }}
        onTouchMove={(e)=>{ if(dragX.current!==null && Math.abs(e.touches[0].clientX-dragX.current)>12) dragged.current=true; }}
        onMouseEnter={pause} onFocus={pause}>
        {slides.map((sl,i)=>(
          <button type="button" className="hero-banner-slide" key={sl.img} onClick={()=>{ if(dragged.current){dragged.current=false;return;} onAction({category:sl.cat}); }} aria-label={lang==='en'?sl.alt:sl.altHi}>
            <img src={sl.img} alt={lang==='en'?sl.alt:sl.altHi} loading={i===0?'eager':'lazy'} decoding="async" fetchPriority={i===0?'high':'auto'} draggable={false} />
          </button>
        ))}
      </div>
      <button type="button" className="hero-arrow hero-prev" aria-label="Previous" onClick={()=>{pause();goTo(slide-1);}}><ChevronLeft size={20}/></button>
      <button type="button" className="hero-arrow hero-next" aria-label="Next" onClick={()=>{pause();goTo(slide+1);}}><ChevronRight size={20}/></button>
      <div className="hero-dots">{slides.map((_,i)=><button type="button" key={i} aria-label={`Slide ${i+1}`} className={i===slide?'dot-active':''} onClick={()=>{pause();goTo(i);}} />)}</div>
    </section>
  );
}

function CategoryTiles({ lang, category, onCategory }: { lang: Lang; category: string; onCategory: (c: string) => void }) {
  const tiles = [
    { cat: 'Vegetable Seeds', en: 'Seeds', hi: 'बीज', img: '/images/banners/cat-seeds.jpg' },
    { cat: 'Crop Protection', en: 'Crop Protection', hi: 'फसल सुरक्षा', img: '/images/banners/cat-insecticide.jpg' },
    { cat: 'Fertilizers', en: 'Crop Nutrition', hi: 'फसल पोषण', img: '/images/banners/cat-nutrition.jpg' },
    { cat: 'Spray Machines & Tools', en: 'Farming Tools', hi: 'स्प्रे मशीन', img: '/images/banners/cat-tools.jpg' },
    { cat: 'Watermelon Seeds', en: 'Watermelon', hi: 'तरबूज बीज', img: '/images/crops/watermelon.jpg' },
    { cat: 'Maize Seeds', en: 'Maize', hi: 'मक्का बीज', img: '/images/crops/maize.jpg' },
  ];
  return (
    <section className="shop-categories" aria-label="Categories">
      <h2 className="center-heading">{lang === 'en' ? 'Shop by Categories' : 'श्रेणी के हिसाब से खरीदें'}</h2>
      <div className="category-grid">
        {tiles.map((t) => (
          <button type="button" key={t.cat} className={`category-tile ${category === t.cat ? 'category-tile-active' : ''}`} onClick={() => { onCategory(category === t.cat ? '' : t.cat); scrollProducts(); }}>
            <span className="category-circle"><img src={t.img} alt="" loading="lazy" decoding="async" /></span>
            <span className="category-label">{lang === 'en' ? t.en : t.hi}</span>
          </button>
        ))}
      </div>
    </section>
  );
}


type MenuAction = { category?: string; crop?: string; problem?: string; query?: string };
function MenuDrawer({ lang, open, onClose, onAction, onBrand }: { lang: Lang; open: boolean; onClose: () => void; onAction: (a: MenuAction) => void; onBrand: (b: string) => void }) {
  const [expanded, setExpanded] = useState<string>('beej');
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [open, onClose]);
  if (!open) return null;
  const groups: Array<{ id: string; en: string; hi: string; items: Array<{ en: string; hi: string; action: MenuAction }> }> = [
    { id: 'beej', en: 'Seeds', hi: 'बीज', items: [
      { en: 'Vegetable Seeds', hi: 'सब्जी बीज', action: { category: 'Vegetable Seeds' } },
      { en: 'Watermelon Seeds', hi: 'तरबूज बीज', action: { category: 'Watermelon Seeds' } },
      { en: 'Maize Seeds', hi: 'मक्का बीज', action: { category: 'Maize Seeds' } },
      { en: 'Field Crop Seeds', hi: 'फसल बीज (आलू, सरसो, गेहूं…)', action: { category: 'Field Crop Seeds' } },
      { en: 'Potato', hi: 'आलू', action: { crop: 'Potato' } },
      { en: 'Mustard', hi: 'सरसो', action: { crop: 'Mustard' } },
      { en: 'Wheat', hi: 'गेहूं', action: { crop: 'Wheat' } },
      { en: 'Paddy', hi: 'धान', action: { crop: 'Paddy' } },
    ]},
    { id: 'suraksha', en: 'Crop Protection', hi: 'फसल सुरक्षा', items: [
      { en: 'All Crop Protection', hi: 'सभी फसल सुरक्षा उत्पाद', action: { category: 'Crop Protection' } },
      { en: 'Insecticides', hi: 'कीटनाशक', action: { category: 'Crop Protection', problem: 'keeda' } },
      { en: 'Fungicides', hi: 'फफूंदनाशक / झुलसा की दवाई', action: { category: 'Crop Protection', problem: 'bimari' } },
      { en: 'Herbicides', hi: 'खरपतवारनाशक', action: { category: 'Crop Protection', problem: 'kharpatwar' } },
    ]},
    { id: 'poshan', en: 'Crop Nutrition', hi: 'फसल पोषण', items: [
      { en: 'Fertilizers', hi: 'खाद / उर्वरक', action: { category: 'Fertilizers' } },
      { en: 'Micronutrients', hi: 'माइक्रोन्यूट्रिएंट', action: { category: 'Micronutrients' } },
      { en: 'Growth & Nutrition', hi: 'ग्रोथ / पोषण', action: { problem: 'poshan' } },
    ]},
    { id: 'spray', en: 'Tools & Equipment', hi: 'स्प्रे मशीन और औज़ार', items: [
      { en: 'Spray Machines & Tools', hi: 'स्प्रे मशीन और औज़ार', action: { category: 'Spray Machines & Tools' } },
      { en: 'Spraying', hi: 'स्प्रे से जुड़े उत्पाद', action: { problem: 'spray' } },
    ]},
    { id: 'fasal', en: 'Shop by Crop', hi: 'फसल के हिसाब से', items: [
      ['Potato','आलू'],['Mustard','सरसो'],['Wheat','गेहूं'],['Tomato','टमाटर'],['Watermelon','तरबूज'],['Maize','मक्का'],['Paddy','धान'],['Bajra','बाजरा'],
    ].map(([en, hi]) => ({ en, hi, action: { crop: en } })) },
    { id: 'samasya', en: 'Shop by Problem', hi: 'समस्या के हिसाब से', items: PROBLEMS.map((pr) => ({ en: pr.en, hi: pr.hi, action: { problem: pr.id } })) },
  ];
  const go = (href: string) => { onClose(); window.location.hash = href; };
  return (
    <div className="menu-overlay" onClick={onClose}>
      <aside className="menu-drawer" role="dialog" aria-modal="true" aria-label={lang === 'en' ? 'Menu' : 'मेनू'} onClick={(e) => e.stopPropagation()}>
        <div className="menu-head">
          <strong>{lang === 'en' ? 'Menu' : 'मेनू'}</strong>
          <button type="button" onClick={onClose} aria-label={lang === 'en' ? 'Close menu' : 'मेनू बंद करें'} autoFocus><X size={24} /></button>
        </div>
        <nav className="menu-list" aria-label={lang === 'en' ? 'Categories' : 'श्रेणियां'}>
          {groups.map((g) => (
            <div className="menu-group" key={g.id}>
              <button type="button" className="menu-group-btn" aria-expanded={expanded === g.id} onClick={() => setExpanded(expanded === g.id ? '' : g.id)}>
                <span>{lang === 'en' ? g.en : g.hi}</span>
                {expanded === g.id ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
              </button>
              {expanded === g.id && (
                <div className="menu-sublist">
                  {g.items.map((item) => (
                    <button type="button" key={item.en} onClick={() => onAction(item.action)}>{lang === 'en' ? item.en : item.hi}<ChevronRight size={16} /></button>
                  ))}
                </div>
              )}
            </div>
          ))}
          <div className="menu-group">
            <button type="button" className="menu-group-btn" aria-expanded={expanded === 'brands'} onClick={() => setExpanded(expanded === 'brands' ? '' : 'brands')}>
              <span>{lang === 'en' ? 'Brands' : 'ब्रांड'}</span>
              {expanded === 'brands' ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
            </button>
            {expanded === 'brands' && <div className="menu-sublist">{['Bayer','Syngenta','UPL','BASF','Dhanuka','ADAMA','VNR','Seminis','FMC','Tata Rallis','PI Industries','IFFCO'].map((b) => <button type="button" key={b} onClick={() => onBrand(b)}><span className="menu-brand">{BRAND_LOGOS[b] && <img src={BRAND_LOGOS[b]} alt="" loading="lazy" />}{b}</span><ChevronRight size={16} /></button>)}</div>}
          </div>
          <button type="button" className="menu-link" onClick={() => go('#fasal-salah')}>{lang === 'en' ? 'Fasal Salah (crop advice)' : 'फसल सलाह'}<ChevronRight size={20} /></button>
          <button type="button" className="menu-link" onClick={() => go('#how-to-order')}>{lang === 'en' ? 'How to order' : 'ऑर्डर कैसे करें'}<ChevronRight size={20} /></button>
          <button type="button" className="menu-link" onClick={() => go('#faq')}>{lang === 'en' ? 'Questions & Answers' : 'सवाल-जवाब'}<ChevronRight size={20} /></button>
          <button type="button" className="menu-link" onClick={() => go('#visit')}>{lang === 'en' ? 'Visit the shop' : 'दुकान का पता'}<ChevronRight size={20} /></button>
        </nav>
        <div className="menu-shop-info">
          <img src="/images/atul-logo.jpeg" alt="" />
          <div>
            <strong>{lang === 'en' ? 'Atul Beej Agency' : 'अतुल बीज एजेंसी'}</strong>
            <span>{lang === 'en' ? 'Kathfori, Firozabad, UP 283142' : 'कठफोरी, फिरोजाबाद, UP 283142'}</span>
            <a href={callLink()}>{PHONE_DISPLAY}</a>
          </div>
        </div>
        <div className="menu-contact-row">
          <a href={waLink('Mujhe product ka rate janna hai.')} target="_blank" rel="noreferrer"><MessageCircle size={17} /> WhatsApp</a>
          <a href={callLink()}><Phone size={17} /> {lang === 'en' ? 'Call' : 'कॉल करें'}</a>
        </div>
      </aside>
    </div>
  );
}

function TrustStrip({ lang }: { lang: Lang }) {
  const items = [
    [<Star size={20} />, lang === 'en' ? '4.9★ Google rating' : '4.9★ Google रेटिंग', lang === 'en' ? 'Kathfori shop listing' : 'कठफोरी दुकान लिस्टिंग'],
    [<Truck size={20} />, lang === 'en' ? 'All India delivery' : 'All India delivery', lang === 'en' ? 'Small or big farmer, for everyone' : 'छोटे-बड़े सब किसानों के लिए'],
    [<MessageCircle size={20} />, lang === 'en' ? 'Order on WhatsApp' : 'WhatsApp पर ऑर्डर', WHATSAPP_DISPLAY],
    [<BadgeCheck size={20} />, lang === 'en' ? 'Rate confirmed first' : 'पहले रेट पक्का', lang === 'en' ? 'Rate & delivery confirmed on WhatsApp' : 'रेट और डिलीवरी WhatsApp पर पक्की'],
  ];
  return <section className="trust-strip" aria-label={lang === 'en' ? 'Why farmers trust us' : 'किसान हम पर भरोसा क्यों करें'}><div className="trust-strip-inner">{items.map(([icon, title, sub], i) => <div className="trust-item" key={i}><span className="trust-icon">{icon}</span><span><strong>{title}</strong><small>{sub}</small></span></div>)}</div></section>;
}

function HowToOrder({ lang }: { lang: Lang }) {
  const steps = lang === 'en' ? [
    ['Choose products', 'Search or browse by category, crop or problem. Add to cart.'],
    ['Send on WhatsApp', 'Your cart list reaches us on 9758864035 with your name, village and PIN code.'],
    ['Confirm, then dispatch', 'We confirm rate, availability and delivery details first on WhatsApp.'],
  ] : [
    ['उत्पाद चुनें', 'श्रेणी, फसल या समस्या के हिसाब से खोजें और कार्ट में डालें।'],
    ['WhatsApp पर भेजें', 'आपकी सूची नाम, गांव और PIN code के साथ 9758864035 पर आ जाएगी।'],
    ['पक्का करके भेजेंगे', 'पहले रेट, उपलब्धता और डिलीवरी WhatsApp पर पक्की होगी।'],
  ];
  return (
    <section className="how-section" id="how-to-order">
      <div className="how-inner">
        <h2 className="center-heading">{lang === 'en' ? 'How to order — 3 easy steps' : 'ऑर्डर कैसे करें — 3 आसान कदम'}</h2>
        <div className="how-steps">{steps.map(([title, text], i) => <div className="how-step" key={title}><span className="how-num">{i + 1}</span><div><h3>{title}</h3><p>{text}</p></div>{i === 0 ? <ListChecks size={24} /> : i === 1 ? <MessageCircle size={24} /> : <PackageCheck size={24} />}</div>)}</div>
      </div>
    </section>
  );
}

function FaqSection({ lang }: { lang: Lang }) {
  const faqs = lang === 'en' ? [
    ['How do I know the rate?', 'Rates are not listed on the website. Add products to your cart and send the cart on WhatsApp — we will confirm the current rate on 9758864035.'],
    ['Do you deliver outside Firozabad?', 'Yes, All India delivery is available for small and big farmers. Delivery details are confirmed on WhatsApp before dispatch.'],
    ['How do I place an order?', 'Add products to the cart and send the list on WhatsApp. Rate, availability and delivery are confirmed first on WhatsApp.'],
    ['My crop has a problem. What should I do?', 'Use Fasal Salah: send a clear crop photo with your village and crop name on WhatsApp, and we will guide you.'],
    ['Where is the shop?', 'Atul Beej Agency, Agra–Etawah Highway Road, Kathfori, Firozabad, Uttar Pradesh 283142. Call 8630883629 before visiting.'],
  ] : [
    ['रेट कैसे पता चलेगा?', 'वेबसाइट पर रेट नहीं लिखा है। उत्पाद कार्ट में डालकर WhatsApp पर भेजें — 9758864035 पर मौजूदा रेट पक्का बता देंगे।'],
    ['क्या फिरोजाबाद से बाहर डिलीवरी होती है?', 'हां, All India delivery है — छोटे-बड़े सब किसानों के लिए। डिलीवरी की जानकारी भेजने से पहले WhatsApp पर पक्की होगी।'],
    ['ऑर्डर कैसे करें?', 'उत्पाद कार्ट में डालकर सूची WhatsApp पर भेजें। पहले रेट, उपलब्धता और डिलीवरी WhatsApp पर पक्की होगी।'],
    ['फसल में समस्या है, क्या करूं?', 'फसल सलाह का उपयोग करें: फसल की साफ फोटो गांव और फसल के नाम के साथ WhatsApp पर भेजें, हम सलाह देंगे।'],
    ['दुकान कहां है?', 'अतुल बीज एजेंसी, आगरा–इटावा हाईवे रोड, कठफोरी, फिरोजाबाद, उत्तर प्रदेश 283142। आने से पहले 8630883629 पर कॉल कर लें।'],
  ];
  return (
    <section className="faq-section" id="faq">
      <div className="faq-inner">
        <h2 className="center-heading">{lang === 'en' ? 'Questions & Answers' : 'सवाल-जवाब'}</h2>
        {faqs.map(([q, a]) => <details className="faq-item" key={q}><summary>{q}<ChevronDown size={18} /></summary><p>{a}</p></details>)}
      </div>
    </section>
  );
}

function BackToTop({ lang }: { lang: Lang }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 700);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  if (!show) return null;
  return <button type="button" className="back-to-top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label={lang === 'en' ? 'Back to top' : 'ऊपर जाएं'}><ArrowUp size={20} /></button>;
}

function FasalSalah({ lang }: { lang: Lang }) {
  return (
    <section className="fasal-salah" id="fasal-salah">
      <div className="fasal-salah-inner">
        <div className="fasal-salah-icon"><Camera size={34} /></div>
        <div>
          <SectionKicker light>{lang === 'en' ? 'Free crop advice' : 'मुफ़्त फसल सलाह'}</SectionKicker>
          <h2>{lang === 'en' ? 'Fasal Salah — send a photo, get advice' : 'फसल सलाह — फोटो भेजो, सलाह पाओ'}</h2>
          <p>{lang === 'en' ? 'Leaf yellow, spots, insects or growth stopped? Send a clear photo of your crop on WhatsApp with your village and crop name. We will tell you the likely problem and the right product — no guesswork.' : 'पत्ती पीली, धब्बे, कीड़ा या ग्रोथ रुकी है? फसल की साफ फोटो WhatsApp पर गांव और फसल के नाम के साथ भेजो। हम समस्या और सही उत्पाद बताएंगे — अंदाज़ा नहीं, सही सलाह।'}</p>
        </div>
        <EnquiryLink message="Namaste, meri fasal ki photo bhej raha hu. Gaon aur fasal ka naam bhi likh raha hu, kripya salah dein." className="button button-gold"><MessageCircle size={17} /> {lang === 'en' ? 'Send crop photo' : 'फसल की फोटो भेजें'}</EnquiryLink>
      </div>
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

// Add to Cart dabane par khulne wala bottom-sheet (26 Dec 2026, Atul):
// pack + quantity yahin chunein, card par sirf rate aur ek line pack rahe.
// Per-kg rate aur "sabse bachat" bhi yahin dikhta hai, card par nahi.
function AddSheet({ product, lang, initialPack, onClose, onConfirm }: { product: Product; lang: Lang; initialPack: number; onClose: ()=>void; onConfirm: (q:number, pack?:PackOption)=>void }) {
  const opts = packsOf(product);
  const [selPack, setSelPack] = useState(initialPack);
  const [qty, setQty] = useState(1);
  const chosen: PackOption | undefined = opts ? opts[Math.min(selPack,opts.length-1)] : priceOf(product);
  const best = opts && opts.length>1 ? bestPackIdx(opts) : -1;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow; document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [onClose]);
  return (
    <div className="sheet-overlay" onClick={onClose}>
      <div className="add-sheet" role="dialog" aria-modal="true" aria-label={lang==='en'?product.name:product.hindi} onClick={(e)=>e.stopPropagation()}>
        <button type="button" className="sheet-close" onClick={onClose} aria-label={lang==='en'?'Close':'बंद करें'}><X size={18}/></button>
        <div className="sheet-head">
          {product.image && <img src={product.image} alt="" />}
          <div>
            <strong>{lang==='en'?product.name:product.hindi}</strong>
            {chosen ? <span>₹{chosen.price.toLocaleString('en-IN')}{chosen.mrp ? <s>₹{chosen.mrp.toLocaleString('en-IN')}</s> : null}{offPctOf(chosen)>0 && <em className="off-tag">{offPctOf(chosen)}% OFF</em>}</span>
            : <span className="rate-wa">{lang==='en'?'Rate confirmed on WhatsApp':'रेट WhatsApp पर पक्का होगा'}</span>}
          </div>
        </div>
        {opts && opts.length>1 && <>
          <p className="sheet-label">{lang==='en'?'Choose packing':'पैकिंग चुनें'}</p>
          <div className="sheet-packs" role="group" aria-label={lang==='en'?'Pack size':'पैकिंग चुनें'}>
            {opts.map((o,i)=><button type="button" key={o.pack} className={`sheet-pack${i===selPack?' sheet-pack-active':''}`} onClick={()=>setSelPack(i)} aria-pressed={i===selPack}>
              <span className="sheet-pack-name">{lang==='en'?o.pack:o.packHi}{i===best && <em className="off-tag best-tag">{lang==='en'?'Best value':'सबसे बचत'}</em>}</span>
              <span className="sheet-pack-price"><strong>₹{o.price.toLocaleString('en-IN')}</strong>{o.mrp && <s>₹{o.mrp.toLocaleString('en-IN')}</s>}{unitRateText(o,lang) && <small>{unitRateText(o,lang)}</small>}</span>
            </button>)}
          </div>
        </>}
        {chosen && (!opts || opts.length<2) && <p className="sheet-single-pack">{lang==='en'?'Packing':'पैकिंग'}: <strong>{lang==='en'?chosen.pack:chosen.packHi}</strong>{unitRateText(chosen,lang) ? ` · ${unitRateText(chosen,lang)}` : ''}</p>}
        <p className="sheet-label">{lang==='en'?'Quantity':'मात्रा चुनें'}</p>
        <div className="sheet-qty-row">
          <div className="qty-stepper sheet-stepper">
            <button type="button" onClick={()=>setQty(Math.max(1,qty-1))} aria-label="Kam karein"><Minus size={16}/></button>
            <strong>{qty}</strong>
            <button type="button" onClick={()=>setQty(Math.min(99,qty+1))} aria-label="Badhaein"><Plus size={16}/></button>
          </div>
          <div className="sheet-qty-chips">
            {[1,2,3,5,10].map(n=><button type="button" key={n} className={qty===n?'chip-active':''} onClick={()=>setQty(n)}>{n}</button>)}
          </div>
        </div>
        <button type="button" className="add-cart-btn sheet-confirm" onClick={()=>onConfirm(qty,chosen)}>
          <ShoppingCart size={17}/> {lang==='en'?'Add to Cart':'कार्ट में डालें'}{chosen ? ` · ₹${(chosen.price*qty).toLocaleString('en-IN')}` : ''}
        </button>
      </div>
    </div>
  );
}

function ProductCard({ product, lang, index, cart, onAdd, onQty }: { product: Product; lang: Lang; index: number; cart: Cart; onAdd: (p:Product,q?:number,pack?:PackOption)=>void; onQty:(p:Product,q:number,pack?:PackOption)=>void }) {
  const opts = packsOf(product);
  const [selPack, setSelPack] = useState(0);
  const [sheetOpen, setSheetOpen] = useState(false);
  const chosen: PackOption | undefined = opts ? opts[Math.min(selPack,opts.length-1)] : priceOf(product);
  const qty = cartQtyOf(cart, product, chosen);
  return (
    <>
    <article className={`product-card${inStock(product)?'':' product-out'}`}>
      <a className="product-image" href={`#product/${productSlug(product)}`} aria-label={product.name}>
        {!inStock(product) && <span className="stock-badge">{lang==='en'?'Out of Stock':'स्टॉक खत्म'}</span>}
        {product.image ? <img src={product.image} alt={product.alt} loading="lazy" decoding="async" style={{ '--img-scale': IMAGE_SCALES[product.image] ?? 1 } as CSSProperties} /> : <div className="product-placeholder"><Sprout size={30} /><strong>{product.brand || (lang==='en'?product.category:product.categoryHindi)}</strong><span>{lang==='en'?'Photo on WhatsApp':'फोटो WhatsApp पर'}</span></div>}
      </a>
      <div className="product-card-body">
        <h3><a className="product-name-link" href={`#product/${productSlug(product)}`}>{lang === 'en' ? product.name : product.hindi}</a></h3>
        {chosen ? <div className="price-row"><strong>₹{chosen.price.toLocaleString('en-IN')}</strong>{chosen.mrp && <s>₹{chosen.mrp.toLocaleString('en-IN')}</s>}{offPctOf(chosen)>0 && <span className="off-tag">{offPctOf(chosen)}% OFF</span>}{chosen.tag && <span className="off-tag guarantee-tag">{chosen.tag}</span>}</div>
        : <div className="price-row"><span className="rate-wa">{lang==='en'?'Rate on WhatsApp':'रेट WhatsApp पर'}</span></div>}
        <div className="pack-row pack-row-card">
          {opts && opts.length>1
            ? opts.map((o,i)=><button type="button" key={o.pack} className={`pack-btn${i===selPack?' pack-active':''}`} onClick={()=>setSelPack(i)} aria-pressed={i===selPack}>{lang==='en'?o.pack:o.packHi}</button>)
            : <span className="pack-single">{chosen ? (lang==='en'?chosen.pack:chosen.packHi) : (lang==='en'?'Pack: confirm on WhatsApp':'पैक: WhatsApp पर पक्का करें')}</span>}
        </div>
        {!inStock(product) ? <button type="button" className="add-cart-btn out-btn" disabled>{lang==='en'?'Out of Stock':'स्टॉक खत्म है'}</button>
        : qty>0 ? <div className="qty-stepper card-stepper"><button type="button" onClick={()=>onQty(product,qty-1,chosen)} aria-label="Kam karein"><Minus size={16}/></button><strong>{qty}</strong><button type="button" onClick={()=>onQty(product,qty+1,chosen)} aria-label="Badhaein"><Plus size={16}/></button><span>{lang==='en'?'in cart':'कार्ट में'}</span></div>
        : <button type="button" className="add-cart-btn" onClick={()=>setSheetOpen(true)}><ShoppingCart size={16}/> {lang==='en'?'Add to Cart':'कार्ट में डालें'}</button>}
      </div>
    </article>
    {sheetOpen && <AddSheet product={product} lang={lang} initialPack={selPack} onClose={()=>setSheetOpen(false)} onConfirm={(q,pack)=>{ if (opts && pack) setSelPack(Math.max(0,opts.indexOf(pack))); onAdd(product,q,pack); setSheetOpen(false); }} />}
    </>
  );
}

function ProductRail({ lang, title, titleHi, items, cart, onAdd, onQty, onSeeAll, className }: { lang:Lang; title:string; titleHi:string; items:Product[]; cart:Cart; onAdd:(p:Product,q?:number,pack?:PackOption)=>void; onQty:(p:Product,q:number,pack?:PackOption)=>void; onSeeAll?:()=>void; className?:string }) {
  if(!items.length) return null;
  return (
    <section className={`product-rail-section ${className??''}`}>
      <div className="rail-head">
        <h2>{lang==='en'?title:titleHi}</h2>
        {onSeeAll && <button type="button" className="rail-seeall" onClick={onSeeAll}>{lang==='en'?'See all':'सभी देखें'} <ChevronRight size={16}/></button>}
      </div>
      <div className="product-rail">
        {items.map((pr,i)=><ProductCard key={pr.name} product={pr} lang={lang} index={i} cart={cart} onAdd={onAdd} onQty={onQty} />)}
      </div>
    </section>
  );
}

function BrandsRail({ lang, setQuery }: { lang:Lang; setQuery:(v:string)=>void }) {
  const names=['Bayer','Syngenta','UPL','BASF','Dhanuka','ADAMA','VNR','Seminis','Geolife','FMC','Tata Rallis','PI Industries','Coromandel','IFFCO','Ankur','Indofil','Multiplex','Kaveri','Pioneer'];
  return (
    <section className="brands-rail-section" id="brands">
      <h2 className="center-heading">{lang==='en'?'Shop by Brands':'ब्रांड के हिसाब से खरीदें'}</h2>
      <div className="brands-rail">
        {names.map(n=><button type="button" key={n} className="brand-tile" onClick={()=>{setQuery(n);scrollProducts();}} aria-label={`${n} products`}>{BRAND_LOGOS[n] ? <img src={BRAND_LOGOS[n]} alt={`${n} logo`} loading="lazy" decoding="async" /> : <span className="brand-text-logo">{n}</span>}<small>{n}</small></button>)}
      </div>
    </section>
  );
}

function EnquiryForm({ lang, product }: { lang: Lang; product?: Product }) {
  const [whatsAppUrl, setWhatsAppUrl] = useState('');
  const [formError, setFormError] = useState('');
  const categories = [...new Set(allProducts.map((item) => item.category))];
  const cropPrefill = product && product.crop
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
        <label>{lang === 'en' ? 'Product category' : 'उत्पाद श्रेणी'}<select name="category" defaultValue={product?.category ?? ''}><option value="">{lang === 'en' ? 'Choose a category' : 'श्रेणी चुनें'}</option>{categories.map((item) => <option value={item} key={item}>{lang === 'en' ? item : allProducts.find((entry) => entry.category === item)?.categoryHindi}</option>)}</select></label>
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

function ProductsSection({ lang, query, setQuery, category, setCategory, crop, setCrop, problem, setProblem, cart, onAdd, onQty }: { lang: Lang; query: string; setQuery: (v: string) => void; category: string; setCategory: (v: string) => void; crop: string; setCrop:(v:string)=>void; problem:string; setProblem:(v:string)=>void; cart:Cart; onAdd:(p:Product,q?:number,pack?:PackOption)=>void; onQty:(p:Product,q:number,pack?:PackOption)=>void }) {
  const [visible, setVisible] = useState(48);
  const [sort, setSort] = useState('popular');
  const categories = [...new Set(allProducts.map((product) => product.category))];
  const crops = CROPS.filter(([en]) => allProducts.some(pr => productCrops(pr).includes(en)));
  const filtered = allProducts.filter((product) => {
    const searchText = `${product.name} ${product.hindi} ${product.brand ?? ''} ${product.category} ${product.categoryHindi} ${product.crop} ${product.cropHindi} ${(product.crops ?? []).join(' ')} ${packSearchText(product)}`.toLocaleLowerCase();
    return (!query || matchesQuery(searchText,query)) && (!category || product.category === category) && (!crop || productCrops(product).includes(crop)) && (!problem || productProblems(product).includes(problem));
  });
  const visibleProducts = [...filtered].sort((a,b)=>{
    const pd = photoFirst(a,b); if (pd) return pd;
    if (sort==='name') return a.name.localeCompare(b.name);
    if (sort==='category') return a.category.localeCompare(b.category)||a.name.localeCompare(b.name);
    return seasonOrder(a,b);
  });
  useEffect(() => { setVisible(48); }, [query, category, crop, problem, sort]);
  return (
    <section className="products-section" id="products">
      <div className="products-heading">
        <div>
          <SectionKicker>{lang === 'en' ? 'Products at Atul Beej Agency' : 'अतुल बीज एजेंसी के उत्पाद'}</SectionKicker>
          <h2>{lang === 'en' ? <>For your field,<br /><em>all in one place.</em></> : <>बीज, खाद, दवाई और<br /><em>स्प्रे मशीन।</em></>}</h2>
          <p className="products-intro">{lang === 'en' ? `${allProducts.length}+ products: vegetable seeds, watermelon, maize, fertilizers, crop protection and spray machines.` : `${allProducts.length}+ उत्पाद: सब्जी बीज, तरबूज, मक्का, खाद, दवाई और स्प्रे मशीन।`}</p>
        </div>
        <div className="catalog-count" aria-live="polite"><strong>{visibleProducts.length}</strong><span>{lang === 'en' ? 'products' : 'उत्पाद'}</span></div>
      </div>
      <div className="catalog-tools">
        <label className="catalog-search"><Search size={17} /><span className="sr-only">{lang === 'en' ? 'Search products' : 'उत्पाद खोजें'}</span><input value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.blur(); document.querySelector('.product-grid')?.scrollIntoView({ behavior: 'smooth' }); } }} enterKeyHint="search" placeholder={lang === 'en' ? 'Search tomato, tarbooj, makka, spray…' : 'टमाटर, तरबूज, मक्का, स्प्रे खोजें…'} /></label>
        <select className="sort-select" value={sort} onChange={e=>setSort(e.target.value)} aria-label="Sort">
          <option value="popular">{lang==='en'?'Sort: Season first':'क्रम: सीजन के उत्पाद पहले'}</option>
          <option value="name">{lang==='en'?'Sort: Name A-Z':'क्रम: नाम A-Z'}</option>
          <option value="category">{lang==='en'?'Sort: Category':'क्रम: श्रेणी'}</option>
        </select>
      </div>
      {(category||crop||problem||query) && <div className="active-filters"><span>{lang==='en'?'Showing:':'दिखा रहे हैं:'}</span>{category&&<button onClick={()=>setCategory('')}>{lang==='en'?category:allProducts.find(p=>p.category===category)?.categoryHindi} ×</button>}{crop&&<button onClick={()=>setCrop('')}>{lang==='en'?crop:(CROPS.find(([en])=>en===crop)?.[1] ?? crop)} ×</button>}{problem&&<button onClick={()=>setProblem('')}>{lang==='en'?PROBLEMS.find(x=>x.id===problem)?.en:PROBLEMS.find(x=>x.id===problem)?.hi} ×</button>}{query&&<button onClick={()=>setQuery('')}>“{query}” ×</button>}<button className="clear-all" onClick={()=>{setCategory('');setCrop('');setProblem('');setQuery('');}}>{lang==='en'?'Clear all':'सब हटाएं'}</button></div>}
      <div className="season-filters category-chips" role="group" aria-label="Category">
        <button type="button" className={!category ? 'season-filter-active' : ''} onClick={() => setCategory('')}>{lang === 'en' ? 'All' : 'सभी'}</button>
        {categories.map((item) => <button type="button" key={item} className={category === item ? 'season-filter-active' : ''} onClick={() => setCategory(item)}>{lang === 'en' ? item : allProducts.find((p) => p.category === item)?.categoryHindi}</button>)}
      </div>
      <div className="filter-label">{lang==='en'?'Shop by crop':'फसल के हिसाब से'}</div>
      <div className="season-filters category-chips crop-chips" role="group" aria-label="Crop">
        <button type="button" className={!crop ? 'season-filter-active' : ''} onClick={() => setCrop('')}>{lang === 'en' ? 'All crops' : 'सभी फसल'}</button>
        {crops.map(([en,hi]) => <button type="button" key={en} className={crop === en ? 'season-filter-active' : ''} onClick={() => setCrop(en)}>{lang === 'en' ? en : hi}</button>)}
      </div>
      <div className="filter-label">{lang==='en'?'Shop by problem':'समस्या के हिसाब से'}</div>
      <div className="season-filters category-chips" role="group" aria-label="Problem">
        <button type="button" className={!problem ? 'season-filter-active' : ''} onClick={() => setProblem('')}>{lang === 'en' ? 'All' : 'सभी'}</button>
        {PROBLEMS.map((pr) => <button type="button" key={pr.id} className={problem === pr.id ? 'season-filter-active' : ''} onClick={() => setProblem(pr.id)}>{lang === 'en' ? pr.en : pr.hi}</button>)}
      </div>
      <div className="product-grid">
        {visibleProducts.slice(0, visible).map((product, index) => <ProductCard product={product} lang={lang} index={index} key={product.name} cart={cart} onAdd={onAdd} onQty={onQty} />)}
      </div>
      {visibleProducts.length === 0 && <p className="catalog-empty">{lang === 'en' ? 'No products match. Ask on WhatsApp.' : 'कोई उत्पाद नहीं मिला। WhatsApp पर पूछें।'}</p>}
      {visible < visibleProducts.length && <div className="load-more"><button type="button" className="button button-dark" onClick={() => setVisible(visible + 48)}>{lang === 'en' ? 'Show more products' : 'और उत्पाद देखें'} ({visibleProducts.length - visible})</button></div>}
      <p className="products-stock-note">{lang === 'en' ? 'Listings do not confirm stock. Rate and availability will be confirmed when you order on WhatsApp: 9758864035.' : 'सूची स्टॉक की पुष्टि नहीं करती। रेट और उपलब्धता WhatsApp ऑर्डर पर पक्की होगी: 9758864035।'}</p>
    </section>
  );
}

function ShopBy({ lang, setCrop, setProblem }: { lang:Lang; setCrop:(v:string)=>void; setProblem:(v:string)=>void }) {
  const crops=[['Potato','आलू','/images/crops/potato.jpg'],['Mustard','सरसो','/images/crops/mustard.jpg'],['Wheat','गेहूं','/images/crops/wheat.jpg'],['Tomato','टमाटर','/images/crops/tomato.jpg'],['Watermelon','तरबूज','/images/crops/watermelon.jpg'],['Maize','मक्का','/images/crops/maize.jpg'],['Paddy','धान','/images/crops/paddy.jpg'],['Bajra','बाजरा','/images/pioneer-bajra-86m90.jpg'],['Cucumber','खीरा','/images/crops/cucumber.jpg'],['Bottle Gourd','लौकी','/images/crops/bottle-gourd.jpg']];
  return <section className="shop-by"><div className="shop-by-inner">
    <h2 className="center-heading">{lang==='en'?'Shop by Crop':'फसल के हिसाब से खरीदें'}</h2>
    <div className="crop-circles">{crops.map(([en,hi,img])=><button key={en} onClick={()=>{setCrop(en);scrollProducts();}}><span className="crop-circle"><img src={img} alt={lang==='en'?`${en} products at Atul Beej Agency Kathfori`:`${hi} के उत्पाद — अतुल बीज एजेंसी कठफोरी`} loading="lazy" decoding="async"/></span><span>{lang==='en'?en:hi}</span></button>)}</div>
    <h2 className="center-heading">{lang==='en'?'Shop by Problem':'समस्या के हिसाब से खरीदें'}</h2>
    <div className="problem-tiles">{PROBLEMS.map(pr=><button key={pr.id} onClick={()=>{setProblem(pr.id);scrollProducts();}}><span className="problem-icon">{pr.id==='keeda'?<Bug size={24}/>:pr.id==='spray'?<SprayCan size={24}/>:pr.id==='poshan'?<Wheat size={24}/>:pr.id==='beej'?<Sprout size={24}/>:pr.id==='kharpatwar'?<Leaf size={24}/>:<ShieldCheck size={24}/>}</span><span>{lang==='en'?pr.en:pr.hi}</span></button>)}</div>
  </div></section>;
}
function CartDrawer({ lang, cart, open, onClose, onQty, onClear, onChangePack }: { lang:Lang; cart:Cart; open:boolean; onClose:()=>void; onQty:(p:Product,q:number,pack?:PackOption)=>void; onClear:()=>void; onChangePack:(p:Product,from:PackOption|undefined,to:PackOption,qty:number)=>void }) {
  const [name,setName]=useState(''); const [village,setVillage]=useState(''); const [pin,setPin]=useState('');
  if(!open) return null;
  const items=Object.entries(cart).map(([key,qty])=>{
    const [slug,packLabel]=key.split('::');
    const product=allProducts.find(p=>productSlug(p)===slug)!;
    const opts=product?packsOf(product):undefined;
    const pack=opts?(opts.find(o=>o.pack===packLabel)??opts[0]):priceOf(product);
    return {key,product,qty,pack,opts};
  }).filter(x=>x.product);
  const total=items.reduce((a,x)=>a+x.qty,0);
  const priced=items.filter(x=>x.pack);
  const grandTotal=priced.reduce((a,x)=>a+x.pack!.price*x.qty,0);
  const unpriced=items.length-priced.length;
  const lines=items.map((x,i)=>`${i+1}. ${x.product.name} (${x.product.hindi})${x.pack?` ${x.pack.pack} ₹${x.pack.price}`:''} × ${x.qty}`).join('\n');
  const msg=lang==='en'?`I want to order:\n${lines}\nTotal items: ${total}${grandTotal?`\nApprox total: ₹${grandTotal.toLocaleString('en-IN')}`:''}\nName: ${name||'-'}\nVillage/City: ${village||'-'}\nPIN: ${pin||'-'}\nPlease share rate, availability and delivery details.`:`मुझे यह ऑर्डर करना है:\n${lines}\nकुल आइटम: ${total}${grandTotal?`\nकुल जोड़ लगभग: ₹${grandTotal.toLocaleString('en-IN')}`:''}\nनाम: ${name||'-'}\nगांव/शहर: ${village||'-'}\nपिन कोड: ${pin||'-'}\nकृपया रेट, उपलब्धता और डिलीवरी की जानकारी दें।`;
  return <div className="cart-overlay" onClick={onClose}><aside className="cart-drawer" onClick={e=>e.stopPropagation()} aria-label={lang==='en'?'Cart':'कार्ट'}>
    <div className="cart-head"><h2><ShoppingCart size={20}/> {lang==='en'?'Your cart':'आपकी कार्ट'} ({total})</h2><button onClick={onClose} aria-label="Band karein"><X size={20}/></button></div>
    {items.length===0 ? <div className="cart-empty"><ShoppingCart size={44}/><p>{lang==='en'?'Cart is empty. Add products first.':'कार्ट खाली है। पहले उत्पाद डालें।'}</p><button className="button button-dark" onClick={()=>{onClose();scrollProducts();}}>{lang==='en'?'See products':'उत्पाद देखें'}</button></div>
    : <><div className="cart-items">{items.map(({key,product,qty,pack,opts})=><div className="cart-item" key={key}>
        {product.image?<img src={product.image} alt=""/>:<span className="cart-ph"><Sprout size={22}/></span>}
        <div className="cart-item-copy"><strong>{lang==='en'?product.name:product.hindi}</strong><small>{pack?`${lang==='en'?pack.pack:pack.packHi} · ₹${pack.price.toLocaleString('en-IN')} × ${qty} = ₹${(pack.price*qty).toLocaleString('en-IN')}`:(lang==='en'?'Rate on WhatsApp':'रेट WhatsApp पर')}</small>
        {opts && opts.length>1 && pack && <label className="cart-pack-select"><span>{lang==='en'?'Pack':'पैकिंग'}</span><select value={pack.pack} onChange={(e)=>{const to=opts.find(o=>o.pack===e.target.value); if(to) onChangePack(product,pack,to,qty);}} aria-label={lang==='en'?'Change pack':'पैकिंग बदलें'}>{opts.map(o=><option key={o.pack} value={o.pack}>{lang==='en'?o.pack:o.packHi} — ₹{o.price.toLocaleString('en-IN')}</option>)}</select></label>}
        <div className="qty-stepper small"><button onClick={()=>onQty(product,qty-1,pack)}><Minus size={14}/></button><strong>{qty}</strong><button onClick={()=>onQty(product,qty+1,pack)}><Plus size={14}/></button></div></div>
        <button className="cart-remove" onClick={()=>onQty(product,0,pack)} aria-label="Hatayein"><Trash2 size={17}/></button></div>)}</div>
      <div className="cart-form">
        <input value={name} onChange={e=>setName(e.target.value)} placeholder={lang==='en'?'Your name':'आपका नाम'} />
        <input value={village} onChange={e=>setVillage(e.target.value)} placeholder={lang==='en'?'Village / city':'गांव / शहर'} />
        <input value={pin} onChange={e=>setPin(e.target.value.replace(/\D/g,'').slice(0,6))} inputMode="numeric" placeholder={lang==='en'?'PIN code':'पिन कोड'} />
      </div>
      {grandTotal>0 && <div className="cart-total"><span>{lang==='en'?'Approx total':'कुल जोड़ लगभग'}</span><strong>₹{grandTotal.toLocaleString('en-IN')}</strong>{unpriced>0 && <small>{lang==='en'?`+ ${unpriced} item rate on WhatsApp`:`+ ${unpriced} उत्पाद का रेट WhatsApp पर`}</small>}</div>}
      <p className="cart-note">{lang==='en'?'Rate, availability and delivery will be confirmed on WhatsApp before dispatch.':'रेट, उपलब्धता और डिलीवरी WhatsApp पर पक्की होगी, फिर सामान भेजा जाएगा।'}</p>
      <a className="button cart-order-btn" href={waLink(msg)} target="_blank" rel="noreferrer"><MessageCircle size={18}/> {lang==='en'?'Order on WhatsApp':'WhatsApp पर ऑर्डर करें'} · {WHATSAPP_DISPLAY}</a>
      <button className="cart-clear" onClick={onClear}>{lang==='en'?'Clear cart':'कार्ट खाली करें'}</button></>}
  </aside></div>;
}
function RecentlyViewed({ lang, slugs, cart, onAdd, onQty }: { lang:Lang; slugs:string[]; cart:Cart; onAdd:(p:Product,q?:number,pack?:PackOption)=>void; onQty:(p:Product,q:number,pack?:PackOption)=>void }) {
  const items=slugs.map(sl=>allProducts.find(p=>productSlug(p)===sl)).filter(Boolean) as Product[];
  if(!items.length) return null;
  return <section className="recent-section"><div className="recent-inner"><h2>{lang==='en'?'Recently viewed':'हाल में देखे उत्पाद'}</h2><div className="recent-row">{items.slice(0,8).map((pr,i)=><ProductCard key={pr.name} product={pr} lang={lang} index={i} cart={cart} onAdd={onAdd} onQty={onQty}/>)}</div></div></section>;
}
function DeliverySection({ lang }: { lang: Lang }) {
  return (
    <section className="delivery-section" id="delivery">
      <div className="delivery-inner">
        <SectionKicker>{lang === 'en' ? 'Online order' : 'ऑनलाइन ऑर्डर'}</SectionKicker>
        <h2>{lang === 'en' ? <>All India delivery —<br /><em>small or big farmer, for everyone.</em></> : <>All India delivery —<br /><em>छोटे-बड़े सब किसानों के लिए।</em></>}</h2>
        <p>{lang === 'en' ? 'Order on WhatsApp. Share your name, village/city, PIN code and product. We will confirm rate, availability and delivery details before dispatch.' : 'WhatsApp पर ऑर्डर करें। नाम, गांव/शहर, PIN code और उत्पाद भेजें। भेजने से पहले रेट, उपलब्धता और डिलीवरी की जानकारी पक्की की जाएगी।'}</p>
        <EnquiryLink message="Mujhe online order karna hai. Mera gaon/shahar aur PIN code main bhej raha hu." className="button button-dark"><MessageCircle size={17} /> {lang === 'en' ? 'Order on WhatsApp' : 'WhatsApp पर ऑर्डर करें'}</EnquiryLink>
      </div>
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

function ProductDetail({ product, lang, onAdd, onQty, cart }: { product: Product; lang: Lang; onAdd:(p:Product,q?:number,pack?:PackOption)=>void; onQty:(p:Product,q:number,pack?:PackOption)=>void; cart:Cart }) {
  const details = lang === 'en' ? product.description : product.descriptionHindi;
  const opts = packsOf(product);
  const [selPack, setSelPack] = useState(0);
  const chosen: PackOption | undefined = opts ? opts[Math.min(selPack,opts.length-1)] : priceOf(product);
  const qty = cartQtyOf(cart, product, chosen);
  const best = opts && opts.length>1 ? bestPackIdx(opts) : -1;
  return (
    <section className="product-detail-section">
      <div className="product-detail-inner">
        <a className="detail-back" href="#products"><ChevronLeft size={17} /> {lang === 'en' ? 'Back to products' : 'सभी उत्पादों पर जाएं'}</a>
        <div className="product-detail-layout">
          <div className="detail-image">{product.image ? <img src={product.image} alt={product.alt} /> : <div className="product-placeholder detail-placeholder"><Sprout size={56} /><strong>{product.hindi}</strong><span>{product.categoryHindi}</span></div>}</div>
          <div className="detail-copy">
            <h1>{lang === 'en' ? product.name : product.hindi}</h1>
            {lang === 'en' && <p className="detail-hindi-name">{product.hindi}</p>}
            <p className="detail-description">{product.detail ? (lang==='en'?product.detail.kaamEn:product.detail.kaam) : details}</p>
            {product.detail && <div className="detail-sections">
              <div className="detail-sec"><h3>{lang==='en'?'What problem it solves':'किस समस्या में काम आता है'}</h3><p>{lang==='en'?product.detail.samasyaEn:product.detail.samasya}</p></div>
              <div className="detail-sec"><h3>{lang==='en'?'For which crop':'किस फसल के लिए'}</h3><p>{lang==='en'?(product.crops?.join(', ')||product.crop):product.cropHindi}</p></div>
              <div className="detail-sec"><h3>{lang==='en'?'Composition / type':'इसमें क्या है (Composition)'}</h3><p>{product.detail.composition}</p></div>
              <div className="detail-sec"><h3>{lang==='en'?'How & when to use':'इस्तेमाल कब और कैसे करें'}</h3><p>{lang==='en'?product.detail.istemalEn:product.detail.istemal}</p></div>
              <div className="detail-sec detail-warn"><h3>{lang==='en'?'Caution':'सावधानी'}</h3><p>{lang==='en'?product.detail.savdhaniEn:product.detail.savdhani}</p></div>
            </div>}
            <dl className="detail-facts">
              <div><dt>{lang === 'en' ? 'Category' : 'श्रेणी'}</dt><dd>{lang === 'en' ? product.category : product.categoryHindi}</dd></div>
              <div><dt>{lang === 'en' ? 'Crop / use' : 'फसल / उपयोग'}</dt><dd>{lang === 'en' ? product.crop : product.cropHindi}</dd></div>
              {product.brand && <div><dt>{lang === 'en' ? 'Company / brand' : 'कंपनी / ब्रांड'}</dt><dd>{product.brand}</dd></div>}
              <div><dt>{lang === 'en' ? 'Pack and availability' : 'पैक और उपलब्धता'}</dt><dd>{lang === 'en' ? 'Please confirm with the shop' : 'दुकान से पुष्टि करें'}</dd></div>
            </dl>
            <p className="detail-label-note">{lang === 'en' ? 'Follow the instructions on the original product label. Ask the shop to confirm current product details.' : 'उत्पाद के पैक पर दिए निर्देशों का पालन करें। जानकारी के लिए दुकान से संपर्क करें।'}</p>
            {chosen && <div className="price-row detail-price"><strong>₹{chosen.price.toLocaleString('en-IN')}</strong>{chosen.mrp && <s>₹{chosen.mrp.toLocaleString('en-IN')}</s>}{offPctOf(chosen)>0 && <span className="off-tag">{offPctOf(chosen)}% OFF</span>}{chosen.tag && <span className="off-tag guarantee-tag">{chosen.tag}</span>}<small>{lang==='en'?chosen.pack:chosen.packHi}{unitRateText(chosen,lang)?` · ${unitRateText(chosen,lang)}`:''}</small></div>}
            {opts && opts.length>1 && <>
              <div className="pack-row detail-pack-row" role="group" aria-label={lang==='en'?'Pack size':'पैकिंग चुनें'}>
                {opts.map((o,i)=><button type="button" key={o.pack} className={`pack-btn${i===selPack?' pack-active':''}`} onClick={()=>setSelPack(i)} aria-pressed={i===selPack}>{lang==='en'?o.pack:o.packHi}{i===best && <em>{lang==='en'?'Best value':'सबसे बचत'}</em>}</button>)}
              </div>
              <table className="pack-table"><thead><tr><th>{lang==='en'?'Packing':'पैकिंग'}</th><th>{lang==='en'?'Rate':'रेट'}</th><th>MRP</th><th>{lang==='en'?'Per unit':'प्रति इकाई'}</th></tr></thead>
              <tbody>{opts.map((o,i)=><tr key={o.pack} className={i===selPack?'pack-row-active':''} onClick={()=>setSelPack(i)}><td>{lang==='en'?o.pack:o.packHi}{i===best && <span className="off-tag best-tag">{lang==='en'?'Best value':'सबसे बचत'}</span>}</td><td><strong>₹{o.price.toLocaleString('en-IN')}</strong></td><td>{o.mrp?`₹${o.mrp.toLocaleString('en-IN')}`:'—'}</td><td>{unitRateText(o,lang)||'—'}</td></tr>)}</tbody></table>
            </>}
            <div className="detail-cart-row">
              {!inStock(product) ? <button type="button" className="add-cart-btn detail-add out-btn" disabled>{lang==='en'?'Out of Stock':'स्टॉक खत्म है'}</button>
              : qty>0 ? <div className="qty-stepper"><button onClick={()=>onQty(product,qty-1,chosen)}><Minus size={16}/></button><strong>{qty}</strong><button onClick={()=>onQty(product,qty+1,chosen)}><Plus size={16}/></button><span>{lang==='en'?'in cart':'कार्ट में'}</span></div>
              : <button type="button" className="add-cart-btn detail-add" onClick={()=>onAdd(product,1,chosen)}><ShoppingCart size={17}/> {lang==='en'?'Add to cart':'कार्ट में डालें'}{chosen?` · ${lang==='en'?chosen.pack:chosen.packHi}`:''}</button>}
            </div>
            <div className="detail-actions"><a className="button button-dark" href={callLink()}><Phone size={17} /> {lang === 'en' ? 'Call the shop' : 'दुकान पर कॉल करें'}</a><EnquiryLink message={lang === 'en' ? product.message : product.messageHindi} className="button button-outline"><MessageCircle size={17} /> {lang === 'en' ? 'Ask on WhatsApp' : 'व्हाट्सऐप पर पूछें'}</EnquiryLink></div>
          </div>
        </div>
        {(()=>{ const rel=allProducts.filter(p=>p.name!==product.name&&(productCrops(p).some(c=>productCrops(product).includes(c))||p.category===product.category)).sort(seasonOrder).slice(0,8); return rel.length?<div className="related"><h2>{lang==='en'?'Related products':'मिलते-जुलते उत्पाद'}</h2><div className="recent-row">{rel.map((pr,i)=><ProductCard key={pr.name} product={pr} lang={lang} index={i} cart={cart} onAdd={onAdd} onQty={onQty}/>)}</div></div>:null; })()}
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
          <img src="/images/all-brands-banner.png" alt="Atul Beej Agency all brands artwork" loading="lazy" decoding="async" />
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
          {lang==='en'?<p className="address">Agra–Etawah Highway Road,<br />Kathfori, Firozabad,<br />Uttar Pradesh 283142</p>:<p className="address">आगरा–इटावा हाईवे रोड,<br />कठफोरी, फिरोजाबाद,<br />उत्तर प्रदेश 283142</p>}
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
          <div className="map-label"><strong>{lang==='en'?'Atul Beej Agency':'अतुल बीज एजेंसी'}</strong><span>{lang==='en'?'Kathfori · कठफोरी':'कठफोरी, फिरोजाबाद'}</span><small>{lang==='en'?'Open in Google Maps':'Google Maps में खोलें'} <ExternalLink size={12} /></small></div>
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
          <p>{lang === 'en' ? 'A local agricultural shop for farmers around Kathfori, Firozabad and nearby villages.' : 'कठफोरी, फिरोजाबाद और आसपास के गांवों के किसानों के लिए कृषि उत्पादों की दुकान।'}</p>
          <address className="footer-address"><MapPin size={14} /> {lang === 'en' ? 'Agra–Etawah Highway Road, Kathfori, Firozabad, UP 283142' : 'आगरा–इटावा हाईवे रोड, कठफोरी, फिरोजाबाद, UP 283142'}</address>
        </div>
        <div className="footer-column"><span className="footer-label">{lang === 'en' ? 'Navigate' : 'वेबसाइट पर जाएं'}</span><a href="#products">{lang === 'en' ? 'Product examples' : 'उत्पाद'}</a><a href="#brands">{lang === 'en' ? 'Brands' : 'ब्रांड'}</a><a href="#visit">{lang === 'en' ? 'Visit the shop' : 'दुकान का पता'}</a><a href="#how-to-order">{lang === 'en' ? 'How to order' : 'ऑर्डर कैसे करें'}</a><a href="#faq">{lang === 'en' ? 'Questions & Answers' : 'सवाल-जवाब'}</a></div>
        <div className="footer-column"><span className="footer-label">{lang === 'en' ? 'Contact' : 'संपर्क'}</span><a href={callLink()}><Phone size={14} /> {PHONE_DISPLAY}</a><a href={waLink('I want to enquire about a farm product.')}><MessageCircle size={14} /> {WHATSAPP_DISPLAY} WhatsApp</a><a href={`mailto:${EMAIL}`}><Mail size={14} /> {EMAIL}</a></div>
      </div>
      <div className="footer-bottom"><span>{lang==='en'?'© Atul Beej Agency · Kathfori, Uttar Pradesh':'© अतुल बीज एजेंसी · कठफोरी, उत्तर प्रदेश'}</span><span>{lang === 'en' ? 'Product examples are not a live stock list.' : 'उत्पाद सूची मौजूदा स्टॉक की पुष्टि नहीं करती।'}</span></div>
    </footer>
  );
}


type ChatMsg = { from: 'bot' | 'user'; text: string; actionLabel?: string; action?: MenuAction; whatsapp?: string };
function botAnswer(raw: string): ChatMsg {
  const q = raw.toLowerCase();
  const has = (...words: string[]) => words.some(w => q.includes(w));
  if (has('dose','dosage','matra','मात्रा','कितना डाल','kitna dal','kitni dawai','per acre','प्रति एकड़','spray kitna'))
    return { from:'bot', text:'दवाई की सही मात्रा फसल, बीमारी और पैक के लेबल पर निर्भर करती है — मैं अंदाज़े से मात्रा नहीं बताऊंगा। फसल की फोटो WhatsApp पर भेजो, दुकान से सही मात्रा पक्की करके बताएंगे।', whatsapp:'Namaste, mujhe dawai ki sahi matra janna hai. Meri fasal aur samasya main likh raha hu, photo bhi bhej raha hu.' };
  if (has('jhulsa','झुलसा','late blight','pacheti','पछेती'))
    return { from:'bot', text:'कोहरे और नमी में आलू में झुलसा तेज़ी से फैलता है। पत्ती के किनारे भूरे-काले धब्बे और नीचे सफेद फफूंद दिखे तो देर मत करो। Mancozeb जैसी सुरक्षा दवाई लेबल के अनुसार उपयोग होती है। नीचे आलू की झुलसा दवाई देखो, और फोटो भेजकर पक्का भी कर लो।', actionLabel:'आलू झुलसा दवाई देखें', action:{crop:'Potato',problem:'bimari'}, whatsapp:'Namaste, mere aalu mein jhulsa dikh raha hai. Photo bhej raha hu, sahi dawai aur matra bata dijiye.' };
  if (has('chechak','चेचक','scab'))
    return { from:'bot', text:'आलू में चेचक दिखे तो पहले फोटो भेजो — कितने दिन की फसल है और मिट्टी में नमी कैसी है, ये जानना ज़रूरी है। हर हालत में एक ही दवाई काम नहीं करती, इसलिए दुकान से सलाह लेकर ही आगे बढ़ो।', actionLabel:'आलू के उत्पाद देखें', action:{crop:'Potato'}, whatsapp:'Namaste, mere aalu mein chechak aa raha hai. Fasal kitne din ki hai aur photo bhej raha hu, salah dijiye.' };
  if (has('mahu','माहू','chepa','चेपा','aphid','sarso mein keeda','सरसो में कीड़ा'))
    return { from:'bot', text:'सरसो में माहू ऊपर की टहनियों और फूलों पर जमा होता है, रस चूसता है और फूल गिरने लगते हैं। रोज़ ऊपर की टहनी देखो। स्प्रे का सही समय और दवाई फोटो देखकर पक्का करना बेहतर है, क्योंकि फूल पर मधुमक्खी भी आती है।', actionLabel:'सरसो माहू दवाई देखें', action:{crop:'Mustard',problem:'keeda'}, whatsapp:'Namaste, meri sarso mein mahu dikh raha hai. Photo bhej raha hu, sahi dawai aur spray ka samay bata dijiye.' };
  if (has('kharpatwar','खरपतवार','weed','gehu mein ghaas','गेहूं में घास'))
    return { from:'bot', text:'गेहूं में खरपतवार के लिए KAISER, Avtaar, Axel-350 जैसी दवाई चलती है। कौन-सी सही रहेगी, ये खरपतवार की किस्म और गेहूं की उम्र पर निर्भर करता है। नीचे गेहूं की खरपतवार दवाई देखो।', actionLabel:'गेहूं खरपतवार दवाई देखें', action:{crop:'Wheat',problem:'kharpatwar'}, whatsapp:'Namaste, mere gehu mein kharpatwar hai. Photo bhej raha hu, sahi dawai bata dijiye.' };
  if (has('rate','रेट','price','daam','दाम','kitne ka','कितने का','cost'))
    return { from:'bot', text:'वेबसाइट पर रेट नहीं लिखा है, क्योंकि रेट बदलता रहता है। उत्पाद का नाम WhatsApp पर भेजो, मौजूदा रेट और उपलब्धता 9758864035 से पक्की बता देंगे।', whatsapp:'Namaste, mujhe product ka rate aur availability janna hai.' };
  if (has('delivery','डिलीवरी','bhej','भेज','courier','transport','ghar tak'))
    return { from:'bot', text:'All India delivery है — छोटे-बड़े सब किसानों के लिए। नाम, गांव/शहर, PIN code और उत्पाद WhatsApp पर भेजो। भेजने से पहले रेट, उपलब्धता और डिलीवरी की जानकारी पक्की की जाएगी।', whatsapp:'Namaste, mujhe online order karna hai. Mera naam, gaon/shahar aur PIN code bhej raha hu.' };
  if (has('order','ऑर्डर','kaise kharid','कैसे खरीद','mangwana','मंगवाना'))
    return { from:'bot', text:'ऑर्डर आसान है: उत्पाद कार्ट में डालो, फिर WhatsApp पर सूची भेज दो। या सीधे उत्पाद का नाम WhatsApp कर दो। पहले रेट और उपलब्धता पक्की होगी, फिर सामान भेजा जाएगा।', actionLabel:'उत्पाद देखें', action:{}, whatsapp:'Namaste, mujhe order karna hai.' };
  if (has('address','पता','kahan','कहां','location','dukaan kaha','दुकान कह'))
    return { from:'bot', text:'दुकान: अतुल बीज एजेंसी, आगरा–इटावा हाईवे रोड, कठफोरी, फिरोजाबाद, उत्तर प्रदेश 283142। फोन: 8630883629 · WhatsApp: 9758864035।', whatsapp:'Namaste, mujhe dukaan ka rasta janna hai.' };
  if (has('timing','समय','khulti','खुलती','band','बंद','kab khul'))
    return { from:'bot', text:'दुकान के समय की पक्की जानकारी के लिए 8630883629 पर कॉल या 9758864035 पर WhatsApp कर लो, ताकि आने पर इंतज़ार न करना पड़े।', whatsapp:'Namaste, dukaan kitne baje tak khuli hai?' };
  if (has('spray machine','स्प्रे मशीन','sprayer','pump','पंप'))
    return { from:'bot', text:'स्प्रे मशीन और नोज़ल नीचे देखो। बैटरी वाली या हाथ वाली — कौन-सी चाहिए, WhatsApp पर बता दो, रेट पक्का कर देंगे।', actionLabel:'स्प्रे मशीन देखें', action:{category:'Spray Machines & Tools'}, whatsapp:'Namaste, mujhe spray machine ka rate janna hai.' };
  if (has('aalu','आलू','potato'))
    return { from:'bot', text:'अभी आलू में झुलसा/चेचक की दवाई और पोषण का सीजन है। नीचे आलू के सीजन वाले उत्पाद पहले दिखेंगे। फसल की फोटो भेजोगे तो सही सलाह भी मिलेगी।', actionLabel:'आलू के उत्पाद देखें', action:{crop:'Potato'}, whatsapp:'Namaste, mujhe aalu ki dawai ke baare mein salah chahiye. Photo bhej raha hu.' };
  if (has('sarso','सरसो','mustard'))
    return { from:'bot', text:'अभी सरसो में माहू पर ध्यान रखो। नीचे सरसो के उत्पाद देखो, माहू दिखे तो फोटो WhatsApp कर दो।', actionLabel:'सरसो के उत्पाद देखें', action:{crop:'Mustard'}, whatsapp:'Namaste, mujhe sarso ki dawai ke baare mein salah chahiye.' };
  if (has('gehu','गेहूं','wheat'))
    return { from:'bot', text:'अभी गेहूं में खरपतवार की दवाई का समय चल रहा है। नीचे गेहूं के उत्पाद देखो।', actionLabel:'गेहूं के उत्पाद देखें', action:{crop:'Wheat'}, whatsapp:'Namaste, mujhe gehu ki dawai ke baare mein salah chahiye.' };
  if (has('beej','बीज','seed'))
    return { from:'bot', text:'बीज की जानकारी के लिए फसल का नाम बताओ — सब्जी, तरबूज, मक्का या फसल बीज। नीचे बीज की श्रेणी खोल देता हूं।', actionLabel:'बीज देखें', action:{category:'Vegetable Seeds'}, whatsapp:'Namaste, mujhe beej ki jaankari chahiye.' };
  if (has('khaad','खाद','fertilizer','dap','urea','यूरिया','potash','पोटाश'))
    return { from:'bot', text:'खाद/पोषण के उत्पाद नीचे देखो। कौन-सी खाद कितनी डालनी है, ये फसल और मिट्टी पर निर्भर करता है — WhatsApp पर फसल बताकर पक्का कर लो।', actionLabel:'खाद देखें', action:{category:'Fertilizers'}, whatsapp:'Namaste, mujhe khaad ki jaankari chahiye. Meri fasal main likh raha hu.' };
  if (has('namaste','नमस्ते','hello','hi','ram ram','राम राम'))
    return { from:'bot', text:'नमस्ते किसान भाई 🙏 मैं अतुल बीज एजेंसी का सहायक हूं। आलू झुलसा, सरसो माहू, गेहूं खरपतवार, रेट या डिलीवरी — जो पूछना है लिखो, या नीचे के सवाल दबाओ।' };
  return { from:'bot', text:'ये सवाल मैं पक्का नहीं बता पाऊंगा — गलत सलाह से फसल का नुकसान हो सकता है। अपना सवाल और फसल की फोटो WhatsApp पर भेज दो, दुकान से सही जवाब मिलेगा।', whatsapp:`Namaste, mera sawal hai: ${raw}` };
}
function FarmerChatbot({ lang, onAction }: { lang: Lang; onAction: (a: MenuAction) => void }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [msgs, setMsgs] = useState<ChatMsg[]>([{ from:'bot', text:'नमस्ते किसान भाई 🙏 मैं अतुल बीज एजेंसी, कठफोरी का सहायक हूं। आलू झुलसा, सरसो माहू, गेहूं खरपतवार, रेट या डिलीवरी — पूछो, मैं आसान भाषा में बताऊंगा।' }]);
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(()=>{ endRef.current?.scrollIntoView({behavior:'smooth'}); },[msgs,open]);
  useEffect(()=>{ const onKey=(e:KeyboardEvent)=>{ if(e.key==='Escape') setOpen(false); }; document.addEventListener('keydown',onKey); return ()=>document.removeEventListener('keydown',onKey); },[]);
  const ask = (text: string) => { const t=text.trim(); if(!t) return; setMsgs(m=>[...m,{from:'user',text:t},botAnswer(t)]); setInput(''); };
  const quick = ['आलू में झुलसा है','सरसो में माहू है','गेहूं में खरपतवार है','रेट कैसे पता चलेगा?','डिलीवरी होती है क्या?','दुकान कहां है?'];
  return <>
    <button type="button" className="chat-fab" onClick={()=>setOpen(!open)} aria-label={open?'Chat band karein':'Kisan sahayak chat kholein'} aria-expanded={open}>
      {open ? <X size={24}/> : <MessagesSquare size={24}/>}
      {!open && <span>{lang==='en'?'Ask':'पूछें'}</span>}
    </button>
    {open && <div className="chat-panel" role="dialog" aria-label="Kisan sahayak chatbot">
      <div className="chat-head"><img src="/images/atul-logo.jpeg" alt=""/><div><strong>किसान सहायक</strong><small>अतुल बीज एजेंसी · कठफोरी</small></div><button type="button" onClick={()=>setOpen(false)} aria-label="Chat band karein"><X size={20}/></button></div>
      <div className="chat-body">
        {msgs.map((m,i)=><div key={i} className={`chat-msg ${m.from==='user'?'chat-user':'chat-bot'}`}>
          <p>{m.text}</p>
          {m.action && <button type="button" className="chat-action" onClick={()=>{onAction(m.action!);setOpen(false);}}>{m.actionLabel}</button>}
          {m.whatsapp && <a className="chat-wa" href={waLink(m.whatsapp)} target="_blank" rel="noreferrer"><MessageCircle size={15}/> WhatsApp पर पूछें · {WHATSAPP_DISPLAY}</a>}
        </div>)}
        <div ref={endRef}/>
      </div>
      <div className="chat-quick">{quick.map(q=><button type="button" key={q} onClick={()=>ask(q)}>{q}</button>)}</div>
      <form className="chat-form" onSubmit={(e)=>{e.preventDefault();ask(input);}}>
        <input value={input} onChange={e=>setInput(e.target.value)} placeholder="अपना सवाल लिखें… जैसे: आलू में झुलसा" aria-label="Apna sawal likhein" />
        <button type="submit" aria-label="Bhejein"><Send size={18}/></button>
      </form>
      <p className="chat-disclaimer">सामान्य जानकारी के लिए है। दवाई की मात्रा हमेशा पैक के लेबल और दुकान की सलाह से पक्की करें।</p>
    </div>}
  </>;
}


function FarmerSignup({ lang, open, onClose, farmer, onSave, onLogout }: { lang: Lang; open: boolean; onClose: () => void; farmer: FarmerProfile | null; onSave: (p: FarmerProfile) => void; onLogout: () => void }) {
  const [status, setStatus] = useState<'idle'|'sending'|'done'|'duplicate'|'error'|'invalid-mobile'>('idle');
  const [editing, setEditing] = useState(false);
  useEffect(()=>{ if(open){ setStatus('idle'); setEditing(false); } const onKey=(e:KeyboardEvent)=>{ if(e.key==='Escape') onClose(); }; document.addEventListener('keydown',onKey); return ()=>document.removeEventListener('keydown',onKey); },[open,onClose]);
  if (!open) return null;
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const profile: FarmerProfile = {
      name: String(f.get('name')||'').trim(),
      mobile: String(f.get('mobile')||'').replace(/\D/g,'').slice(-10),
      email: String(f.get('email')||'').trim(),
      village: String(f.get('village')||'').trim(),
      crop: String(f.get('crop')||'').trim(),
      consent: f.get('consent')==='on',
    };
    if (!/^[6-9]\d{9}$/.test(profile.mobile)) { setStatus('invalid-mobile'); return; }
    if (!profile.name) { setStatus('error'); return; }
    if (profile.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)) { setStatus('error'); return; }
    setStatus('sending');
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/farmers`, { method:'POST', headers:{ apikey:SUPABASE_KEY, Authorization:`Bearer ${SUPABASE_KEY}`, 'Content-Type':'application/json', Prefer:'return=minimal' }, body: JSON.stringify({ name:profile.name, mobile:profile.mobile, email:profile.email||null, village:profile.village||null, crop:profile.crop||null, consent:profile.consent }) });
      // 409 = mobile already registered (returning/editing farmer). Keep profile on this phone; never read other farmers' rows.
      if (res.status===201 || res.status===409) { onSave(profile); setStatus('done'); setEditing(false); }
      else setStatus('error');
    } catch { setStatus('error'); }
  };
  const showAccount = farmer && !editing;
  const rows: [string,string][] = farmer ? [
    [lang==='en'?'Name':'नाम', farmer.name],
    [lang==='en'?'Mobile / WhatsApp':'मोबाइल / WhatsApp', farmer.mobile],
    [lang==='en'?'Email':'ईमेल', farmer.email || (lang==='en'?'Not added':'नहीं दिया')],
    [lang==='en'?'Village':'गांव', farmer.village || (lang==='en'?'Not added':'नहीं दिया')],
    [lang==='en'?'Crop':'फसल', farmer.crop || (lang==='en'?'Not added':'नहीं दी')],
    [lang==='en'?'WhatsApp updates':'WhatsApp जानकारी', farmer.consent ? (lang==='en'?'Yes — offers, wishes, weather':'हाँ — ऑफर, शुभकामनाएं, मौसम') : (lang==='en'?'No':'नहीं')],
  ] : [];
  return <div className="signup-overlay" role="dialog" aria-modal="true" aria-label={showAccount?(lang==='en'?'My account':'मेरा खाता'):(lang==='en'?'Farmer signup':'किसान पंजीकरण')} onClick={onClose}>
    <div className="signup-modal" onClick={e=>e.stopPropagation()}>
      <button type="button" className="signup-close" onClick={onClose} aria-label="Band karein"><X size={22}/></button>
      {showAccount ? <>
        <div className="account-avatar-big">{farmer.name.trim().charAt(0).toUpperCase()}</div>
        <h2>{lang==='en'?`Namaste, ${farmer.name.trim().split(/\s+/)[0]} 🙏`:`नमस्ते, ${farmer.name.trim().split(/\s+/)[0]} 🙏`}</h2>
        <p>{lang==='en'?'You are joined with Atul Beej Agency on this phone.':'आप इस फोन पर अतुल बीज एजेंसी से जुड़े हैं।'}</p>
        {status==='done' && <p className="form-success">{lang==='en'?'Details saved on this phone.':'जानकारी इस फोन पर सेव हो गई।'}</p>}
        <dl className="account-details">{rows.map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        <button type="button" className="button button-dark signup-submit" onClick={()=>{setEditing(true);setStatus('idle');}}><Pencil size={16}/> {lang==='en'?'Edit details':'जानकारी बदलें'}</button>
        <button type="button" className="account-logout" onClick={()=>{onLogout();onClose();}}><LogOut size={16}/> {lang==='en'?'Logout from this phone':'इस फोन से लॉगआउट'}</button>
        <small className="signup-note">{lang==='en'?'Logout only removes your profile from this phone.':'लॉगआउट से सिर्फ इस फोन से आपकी जानकारी हटेगी।'}</small>
      </> : <>
      <img src="/images/atul-logo.jpeg" alt="" className="signup-logo"/>
      <h2>{farmer ? (lang==='en'?'Edit your details':'अपनी जानकारी बदलें') : (lang==='en'?'Join Atul Beej Agency':'अतुल बीज एजेंसी से जुड़ें')}</h2>
      <p>{lang==='en'?'Get offers, weather and crop updates on WhatsApp. Name and mobile only are required.':'ऑफर, मौसम और फसल की जानकारी WhatsApp पर पाएं। सिर्फ नाम और मोबाइल ज़रूरी है।'}</p>
      {status==='done' && !farmer ? <div className="signup-success"><BadgeCheck size={42}/><strong>{lang==='en'?'Done! You are registered.':'हो गया! आपका पंजीकरण हो गया।'}</strong><span>{lang==='en'?'Your name now shows at the top of the website.':'अब आपका नाम website के ऊपर दिखेगा।'}</span><button type="button" className="button button-dark" onClick={onClose}>{lang==='en'?'Close':'बंद करें'}</button></div>
      : <form onSubmit={submit} className="signup-form">
        <label>{lang==='en'?'Your name *':'आपका नाम *'}<input name="name" autoComplete="name" required defaultValue={farmer?.name||''} placeholder={lang==='en'?'e.g. Ramesh Kumar':'जैसे: रमेश कुमार'}/></label>
        <label>{lang==='en'?'Mobile / WhatsApp number *':'मोबाइल / WhatsApp नंबर *'}<input name="mobile" type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={14} pattern="(\+91[ -]?)?[6-9][0-9]{9}" title={lang==='en'?'Enter a 10-digit Indian mobile number starting with 6, 7, 8 or 9':'6, 7, 8 या 9 से शुरू होने वाला 10 अंकों का मोबाइल नंबर दर्ज करें'} required defaultValue={farmer?.mobile||''} placeholder="98XXXXXXXX"/></label>
        <label>{lang==='en'?'Email (optional)':'ईमेल (चाहो तो)'}<input name="email" type="email" autoComplete="email" defaultValue={farmer?.email||''} placeholder="name@gmail.com"/></label>
        <div className="signup-row">
          <label>{lang==='en'?'Village (optional)':'गांव (चाहो तो)'}<input name="village" autoComplete="address-level2" defaultValue={farmer?.village||''}/></label>
          <label>{lang==='en'?'Crop (optional)':'फसल (चाहो तो)'}<input name="crop" defaultValue={farmer?.crop||''} placeholder={lang==='en'?'Potato / Mustard':'आलू / सरसो'}/></label>
        </div>
        <label className="consent-check"><input name="consent" type="checkbox" defaultChecked={farmer?farmer.consent:false}/><span>{lang==='en'?'Send me offers, holiday wishes and weather information on WhatsApp.':'मुझे ऑफर, त्योहार की शुभकामनाएं और मौसम की जानकारी WhatsApp पर भेजें।'}</span></label>
        {status==='invalid-mobile' && <p className="form-error">{lang==='en'?'Mobile number must be 10 digits and start with 6, 7, 8 or 9.':'मोबाइल नंबर 10 अंकों का होना चाहिए और 6, 7, 8 या 9 से शुरू होना चाहिए।'}</p>}
        {status==='error' && <p className="form-error">{lang==='en'?'Could not save right now. Check name/mobile, or WhatsApp us on 9758864035.':'अभी सेव नहीं हो पाया। नाम/मोबाइल जांचें, या 9758864035 पर WhatsApp करें।'}</p>}
        <button type="submit" className="button button-dark signup-submit" disabled={status==='sending'}>{farmer?<Pencil size={17}/>:<UserPlus size={17}/>} {status==='sending'?(lang==='en'?'Saving…':'सेव हो रहा है…'):(farmer?(lang==='en'?'Save details':'जानकारी सेव करें'):(lang==='en'?'Register':'पंजीकरण करें'))}</button>
        {farmer && <button type="button" className="account-logout" onClick={()=>setEditing(false)}>{lang==='en'?'Cancel':'रद्द करें'}</button>}
        <small className="signup-note">{lang==='en'?'Your number is only used for shop updates you agree to.':'आपका नंबर सिर्फ दुकान की जानकारी के लिए उपयोग होगा, जिस पर आप सहमत हैं।'}</small>
      </form>}
      </>}
    </div>
  </div>;
}
function SignupStrip({ lang, onSignup, farmer }: { lang: Lang; onSignup: () => void; farmer: FarmerProfile | null }) {
  if (farmer) return <section className="signup-strip"><div><strong>{lang==='en'?`🌾 Namaste, ${farmer.name.trim().split(/\s+/)[0]} 🙏`:`🌾 नमस्ते, ${farmer.name.trim().split(/\s+/)[0]} 🙏`}</strong><span>{lang==='en'?'You are joined. Offers and weather updates will come on your WhatsApp.':'आप जुड़े हुए हैं। ऑफर और मौसम की जानकारी आपके WhatsApp पर आएगी।'}</span></div><button type="button" onClick={onSignup}><UserRound size={17}/> {lang==='en'?'My account':'मेरा खाता'}</button></section>;
  return <section className="signup-strip"><div><strong>{lang==='en'?'🌾 Farmer bhai, join us free':'🌾 किसान भाई, मुफ़्त में जुड़ें'}</strong><span>{lang==='en'?'Offers, weather alerts and crop advice on your WhatsApp — name + mobile only.':'ऑफर, मौसम अलर्ट और फसल सलाह आपके WhatsApp पर — सिर्फ नाम + मोबाइल।'}</span></div><button type="button" onClick={onSignup}><UserPlus size={17}/> {lang==='en'?'Join now':'अभी जुड़ें'}</button></section>;
}

function FloatingActions({ lang, cartCount, onCart, onMenu }: { lang: Lang; cartCount:number; onCart:()=>void; onMenu:()=>void }) {
  return (
    <nav className="bottom-nav" aria-label="Mobile">
      <a href="#home"><Home size={20} /><span>{lang === 'en' ? 'Home' : 'होम'}</span></a>
      <button type="button" onClick={onMenu} className="bottom-nav-cart"><LayoutGrid size={20} /><span>{lang === 'en' ? 'Categories' : 'श्रेणी'}</span></button>
      <button type="button" onClick={onCart} className="bottom-nav-cart"><ShoppingCart size={20} /><span>{lang==='en'?'Cart':'कार्ट'}</span>{cartCount>0&&<em className="cart-badge nav-badge">{cartCount}</em>}</button>
      <a href={waLink('Mujhe product ka rate janna hai.')} target="_blank" rel="noreferrer" className="bottom-nav-wa"><MessageCircle size={20} /><span>WhatsApp</span></a>
    </nav>
  );
}

export default function App() {
  const [lang, setLang] = useState<Lang>(()=>{ try{ const v=localStorage.getItem('aba-lang'); return v==='en'||v==='hi'?v:'hi'; }catch{ return 'hi'; } });
  useEffect(()=>{ try{ localStorage.setItem('aba-lang',lang); }catch{} },[lang]);
  useEffect(()=>{ try{ if(sessionStorage.getItem('aba-visit-counted')) return; sessionStorage.setItem('aba-visit-counted','1'); fetch(`${SUPABASE_URL}/rest/v1/visits`, { method:'POST', headers:{ apikey:SUPABASE_KEY, Authorization:`Bearer ${SUPABASE_KEY}`, 'Content-Type':'application/json', Prefer:'return=minimal' }, body: JSON.stringify({ page: window.location.pathname, referrer: document.referrer || null }) }).catch(()=>{}); }catch{} },[]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [crop, setCrop] = useState('');
  const [problem, setProblem] = useState('');
  const [cartOpen, setCartOpen] = useState(false);
  const [addedToast, setAddedToast] = useState('');
  const toastTimer = useRef<number | undefined>(undefined);
  const [menuOpen, setMenuOpen] = useState(false);
  const [signupOpen, setSignupOpen] = useState(false);
  const [farmer, setFarmer] = useState<FarmerProfile|null>(()=>loadFarmer());
  const updateFarmer=(profile:FarmerProfile|null)=>{ setFarmer(profile); saveFarmer(profile); };
  const [cart, setCart] = useState<Cart>(()=>{ try{ return JSON.parse(localStorage.getItem('aba-cart')||'{}'); }catch{ return {}; } });
  const [recent, setRecent] = useState<string[]>(()=>{ try{ return JSON.parse(localStorage.getItem('aba-recent')||'[]'); }catch{ return []; } });
  useEffect(()=>{ localStorage.setItem('aba-cart', JSON.stringify(cart)); },[cart]);
  const cartCount = Object.values(cart).reduce((a,b)=>a+b,0);
  const setQty = (p:Product,q:number,pack?:PackOption)=> setCart(prev=>{ const n={...prev}; const k=cartKey(p,pack); if(q<=0){ delete n[k]; if(k!==productSlug(p) && pack===packsOf(p)?.[0]) delete n[productSlug(p)]; } else { n[k]=Math.min(q,99); if(k!==productSlug(p)) delete n[productSlug(p)]; } return n; });
  const addToCart = (p:Product,q=1,pack?:PackOption)=>{ if(!inStock(p)) return; setQty(p,cartQtyOf(cart,p,pack)+q,pack); setAddedToast(lang==='en'?`${p.name}${pack?` (${pack.pack})`:''} added to cart`:`${p.hindi}${pack?` (${pack.packHi})`:''} कार्ट में डाल दिया`); window.clearTimeout(toastTimer.current); toastTimer.current=window.setTimeout(()=>setAddedToast(''),2600); };
  const changeCartPack = (p:Product,from:PackOption|undefined,to:PackOption,qty:number)=> setCart(prev=>{ const n={...prev}; delete n[cartKey(p,from)]; if(from===packsOf(p)?.[0]) delete n[productSlug(p)]; const k=cartKey(p,to); n[k]=Math.min((n[k]??0)+qty,99); return n; });
  const menuAction = (a: MenuAction) => { setCategory(a.category ?? ''); setCrop(a.crop ?? ''); setProblem(a.problem ?? ''); setQuery(a.query ?? ''); setMenuOpen(false); if (window.location.hash.startsWith('#product/')) window.location.hash = '#products'; setTimeout(scrollProducts, 60); };
  const menuBrand = (b: string) => { setCategory(''); setCrop(''); setProblem(''); setQuery(b); setMenuOpen(false); if (window.location.hash.startsWith('#product/')) window.location.hash = '#products'; setTimeout(scrollProducts, 60); };
  useEffect(() => {
    const syncProductRoute = () => {
      const route = window.location.hash.startsWith('#product/') ? window.location.hash.slice('#product/'.length) : '';
      const found = allProducts.find((product) => productSlug(product) === route) ?? null;
      setSelectedProduct(found);
      if(found){ setRecent(prev=>{ const n=[route,...prev.filter(x=>x!==route)].slice(0,8); localStorage.setItem('aba-recent',JSON.stringify(n)); return n; }); window.scrollTo({top:0}); }
    };
    syncProductRoute();
    window.addEventListener('hashchange', syncProductRoute);
    return () => window.removeEventListener('hashchange', syncProductRoute);
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = lang === 'hi' ? 'अतुल बीज एजेंसी कठफोरी फिरोजाबाद | आलू की दवाई, सब्जी बीज, खाद, दवाई, स्प्रे मशीन' : 'Atul Beej Agency Kathfori Firozabad | Seeds, Fertilizers, Crop Protection';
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
      <Header lang={lang} toggle={() => setLang(lang === 'en' ? 'hi' : 'en')} query={query} setQuery={setQuery} cartCount={cartCount} onCart={()=>setCartOpen(true)} onMenu={()=>setMenuOpen(true)} onSignup={()=>setSignupOpen(true)} farmer={farmer} />
      <main>
        {selectedProduct ? <ProductDetail product={selectedProduct} lang={lang} onAdd={addToCart} onQty={setQty} cart={cart} /> : <>
          <Hero lang={lang} onAction={menuAction} />
          <TrustStrip lang={lang} />
          <ProductRail lang={lang} title="Today's Offer — limited time" titleHi="🔥 आज का ऑफर — सीमित समय" items={offerProducts()} cart={cart} onAdd={addToCart} onQty={setQty} onSeeAll={scrollProducts} className="offer-rail" />
          <SignupStrip lang={lang} onSignup={()=>setSignupOpen(true)} farmer={farmer} />
          <ProductRail lang={lang} title="In season now — potato, mustard, wheat medicine" titleHi="अभी सीजन में — आलू झुलसा · सरसो माहू · गेहूं खरपतवार" items={seasonalProducts()} cart={cart} onAdd={addToCart} onQty={setQty} onSeeAll={()=>{setCategory('Crop Protection');scrollProducts();}} />
          <CategoryTiles lang={lang} category={category} onCategory={setCategory} />
          <ShopBy lang={lang} setCrop={setCrop} setProblem={setProblem} />
          <ProductRail lang={lang} title="Crop Protection" titleHi="फसल सुरक्षा दवाई" items={allProducts.filter(p=>p.category==='Crop Protection').sort(seasonOrder).slice(0,12)} cart={cart} onAdd={addToCart} onQty={setQty} onSeeAll={()=>{setCategory('Crop Protection');scrollProducts();}} />
          <ProductRail lang={lang} title="Best Sellers" titleHi="Best Seller उत्पाद" items={[...allProducts.filter(p=>p.featured),...seasonalProducts().filter(p=>!p.featured)].sort(seasonOrder).slice(0,16)} cart={cart} onAdd={addToCart} onQty={setQty} onSeeAll={scrollProducts} />
          <ProductRail lang={lang} title="Spray Machines & Tools" titleHi="स्प्रे मशीन और औज़ार" items={allProducts.filter(p=>p.category==='Spray Machines & Tools').sort(seasonOrder).slice(0,12)} cart={cart} onAdd={addToCart} onQty={setQty} onSeeAll={()=>{setCategory('Spray Machines & Tools');scrollProducts();}} />
          <BrandsRail lang={lang} setQuery={setQuery} />
          <FasalSalah lang={lang} />
          <ProductsSection lang={lang} query={query} setQuery={setQuery} category={category} setCategory={setCategory} crop={crop} setCrop={setCrop} problem={problem} setProblem={setProblem} cart={cart} onAdd={addToCart} onQty={setQty} />
          <ProductRail lang={lang} title="Vegetable Seeds" titleHi="सब्जी बीज" items={allProducts.filter(p=>p.category==='Vegetable Seeds').sort(seasonOrder).slice(0,12)} cart={cart} onAdd={addToCart} onQty={setQty} onSeeAll={()=>{setCategory('Vegetable Seeds');scrollProducts();}} />
          <RecentlyViewed lang={lang} slugs={recent} cart={cart} onAdd={addToCart} onQty={setQty} />
          <DeliverySection lang={lang} />
          <HowToOrder lang={lang} />
          <FaqSection lang={lang} />
          <EnquirySection lang={lang} />
          <VisitSection lang={lang} />
        </>}
      </main>
      <Footer lang={lang} />
      <FloatingActions lang={lang} cartCount={cartCount} onCart={()=>setCartOpen(true)} onMenu={()=>setMenuOpen(true)} />
      <MenuDrawer lang={lang} open={menuOpen} onClose={()=>setMenuOpen(false)} onAction={menuAction} onBrand={menuBrand} />
      <BackToTop lang={lang} />
      <FarmerChatbot lang={lang} onAction={menuAction} />
      <FarmerSignup lang={lang} open={signupOpen} onClose={()=>setSignupOpen(false)} farmer={farmer} onSave={updateFarmer} onLogout={()=>updateFarmer(null)} />
      {addedToast && !cartOpen && <div className="added-toast" role="status" aria-live="polite"><BadgeCheck size={19}/><span>{addedToast}</span><button type="button" onClick={()=>{setAddedToast('');setCartOpen(true);}}>{lang==='en'?`View cart (${cartCount})`:`कार्ट देखें (${cartCount})`}</button></div>}
      <CartDrawer lang={lang} cart={cart} open={cartOpen} onClose={()=>setCartOpen(false)} onQty={setQty} onClear={()=>setCart({})} onChangePack={changeCartPack} />
    </div>
  );
}