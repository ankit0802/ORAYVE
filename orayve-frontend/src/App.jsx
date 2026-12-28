import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  LuxIcon,
  AuraMark,
  VaultCrest,
  Sparkles,
  Crown,
  Share2,
  Heart,
  HeartCrack,
  ShoppingBag,
  User,
  MoreVertical,
  Search,
  X,
  Check,
  Package,
  Tag,
  Layers,
  Users,
  Wallet,
  Ticket,
  Bell,
  MessageSquare,
  ShieldCheck,
  Globe,
  AlertTriangle,
  TrendingUp,
  RefreshCw,
  LogOut,
  Store,
  Lock,
  KeyRound,
  Landmark,
  FileText,
  Truck,
  Radar,
  FastForward,
  Trash2,
  Camera,
  Video,
  MapPin,
  Phone,
  Mail,
  Smartphone,
  Monitor,
  Printer,
  Download,
  Plus,
  HelpCircle,
  Gem,
  Star,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  ChevronLeft,
  Eye,
  EyeOff,
  Menu,
  Inbox,
  BookOpen,
  Award,
  Clock,
  Flame,
  Gift,
  Sun,
  Briefcase,
  Watch,
  SlidersHorizontal,
  ArrowUpDown,
  Zap,
  BarChart3,
  Building2,
  Home,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Paperclip,
  Pause,
  Play,
  ThumbsUp,
  PenLine,
  Coins,
  Compass,
  Repeat,
  CreditCard,
  Upload,
  Volume2,
  FileCheck2,
  Moon,
  MousePointerClick
} from './components/LuxuryIcons';

// ============================================================================
// 1. STATIC CATALOG CONSTANTS & REAL PHOTOGRAPHY (13 Categories x 20 = 260 Items)
// ============================================================================

const PRE = 'Savile Kensington Sovereign Verona Noir Heritage Regent Oslo Caspian Atelier Meridian Vanguard Imperial Valet Echelon Monolith Solstice Aurelia Celeste Bespoke'.split(' ');

const SW = {
  L: [['Pitch Black', '#1C1B29'], ['Cognac Tan', '#8B5A2B'], ['Espresso', '#4A3123']],
  G: [['Champagne Gold', '#D6B98C'], ['Rose Gold', '#D49B8B'], ['Polished Silver', '#C0C5CE']],
  F: [['Ink Navy', '#1F2D42'], ['Burgundy', '#5E2129'], ['Emerald', '#1E4D3B']]
};

const CAT_DATA = [
  ['Wallets', '42023120', 'WLT', 899, 'Leather Wallet', ['Bifold', 'Slim Cardholder', 'Zip-Around', 'RFID Minimalist'], 'L', '1627123424574-724758594e93 1556742049-0cfed4f6a45d 1606503825008-909a67e63c3d 1591561954557-26941169b49e'],
  ["Men's Belts", '42033000', 'MBL', 1199, 'Leather Belt', ['Formal Buckle', 'Reversible', 'Braided', 'Ratchet'], 'L', '1624222247344-550fb60583dc 1553062407-98eeb64c6a62 1590874103328-eac38a683ce7'],
  ['Bags & Backpacks', '42029200', 'BAG', 2499, 'Bag', ['Commuter Backpack', 'Laptop Briefcase', 'Weekender Duffle', 'Messenger'], 'L', '1553062407-98eeb64c6a62 1548036328-c9fa89d128fa 1622560480605-d83c853bc5c3 1581605405669-fcdf81165afa'],
  ['Handbags', '42022290', 'HBG', 2199, 'Handbag', ['Structured Tote', 'Top-Handle Sling', 'Evening Clutch', 'Crossbody'], 'F', '1584917865442-de89df76afd3 1590874103328-eac38a683ce7 1566150905458-1bf1fc113f0d'],
  ['Rings', '71171990', 'RNG', 549, 'Ring', ['Minimalist Band', 'Signet', 'Stackable', 'Solitaire'], 'G', '1605100804763-247f67b3557e 1603561591411-07134e71a2a9 1599643478518-a784e5dc4c8f'],
  ['Chains & Necklaces', '71171910', 'CHN', 799, 'Chain', ['Layered Link', 'Cuban Curb', 'Rope Chain', 'Pendant'], 'G', '1599643477877-530eb83abc8e 1611591437281-460bfbe1220a 1515562141207-7a88fb7ce338'],
  ['Shoes', '64039990', 'SHO', 3299, 'Shoe', ['Oxford Formal', 'Penny Loafer', 'Chelsea Boot', 'Minimal Sneaker'], 'L', '1614252235316-8c857d38b5f4 1549298916-b41d501d3772 1560769629-975ec94e6a86 1525966222134-fcfa99b8ae77'],
  ['Sandals', '64039920', 'SND', 1499, 'Sandal', ['Strappy Leather', 'Fisherman', 'Kolhapuri', 'Buckled Slide'], 'L', '1603487742131-4160ec999306 1562273138-f46be4ebdf33 1543163521-1bf539c55dd2'],
  ['Ladies Belts', '42033000', 'LBL', 849, 'Waist Belt', ['Skinny Brass', 'Waist Cinch', 'Chain Link', 'Corset'], 'G', '1553062407-98eeb64c6a62 1624222247344-550fb60583dc 1584917865442-de89df76afd3'],
  ['Ties', '62151000', 'TIE', 799, 'Silk Tie', ['Classic 8cm', 'Slim 6cm', 'Knitted', 'Jacquard Paisley'], 'F', '1589756823695-278bc923f962 1598033129183-c4f50c736f10 1507679799987-c73779587ccf'],
  ['Socks', '61159500', 'SCK', 399, 'Socks', ['Ribbed Dress', 'No-Show', 'Argyle', 'Cushioned'], 'F', '1586350977771-b3b0abd50c82 1582966772680-860e372bb558'],
  ['Ladies Wrist Watches', '91021100', 'LWT', 2899, 'Ladies Watch', ['Petite Mesh', 'Rectangular Tank', 'Bangle Dress', 'Minimalist Leather'], 'G', '1524805444758-089113d48a6d 1508685096489-7aacd43bd3b1 1539874754764-5a96559165b0'],
  ['Gents Wrist Watches', '91021100', 'GWT', 3499, 'Gents Watch', ['Chronograph', 'Automatic Diver', 'Dress Leather', 'Field Mechanical'], 'F', '1523275335684-37898b6baf30 1522312346375-d1a52e2b99b3 1614164185128-e4ec99c436d7 1587836374828-4dbafa94cf0e'],
  ['Kids Collection', '42029200', 'KID', 799, 'Junior Essential', ['Junior Backpack', 'Mini Classic Watch', 'Heritage Kids Sneaker', 'Combed Cotton Pack'], 'F', '1519238263530-99bdd11df2ea 1503919545889-aef636e10ad4 1514090458221-65bb69cf63e6 1542291026-7eec264c27ff']
];

export const COUNTRY_CODES = [
  { code: '+91', country: 'India', flag: '🇮🇳', len: 10, placeholder: '98765 43210' },
  { code: '+1', country: 'United States', flag: '🇺🇸', len: 10, placeholder: '202 555 0199' },
  { code: '+44', country: 'United Kingdom', flag: '🇬🇧', len: 10, placeholder: '7911 123456' },
  { code: '+971', country: 'UAE', flag: '🇦🇪', len: 9, placeholder: '50 123 4567' },
  { code: '+65', country: 'Singapore', flag: '🇸🇬', len: 8, placeholder: '8123 4567' },
  { code: '+61', country: 'Australia', flag: '🇦🇺', len: 9, placeholder: '412 345 678' },
  { code: '+1', country: 'Canada', flag: '🇨🇦', len: 10, placeholder: '416 555 0199' },
  { code: '+49', country: 'Germany', flag: '🇩🇪', len: 10, placeholder: '151 2345678' },
  { code: '+33', country: 'France', flag: '🇫🇷', len: 9, placeholder: '6 12 34 56 78' },
  { code: '+81', country: 'Japan', flag: '🇯🇵', len: 10, placeholder: '90 1234 5678' },
  { code: '+966', country: 'Saudi Arabia', flag: '🇸🇦', len: 9, placeholder: '50 123 4567' },
  { code: '+974', country: 'Qatar', flag: '🇶🇦', len: 8, placeholder: '3312 3456' },
  { code: '+965', country: 'Kuwait', flag: '🇰🇼', len: 8, placeholder: '9123 4567' },
  { code: '+60', country: 'Malaysia', flag: '🇲🇾', len: 9, placeholder: '12 345 6789' },
  { code: '+64', country: 'New Zealand', flag: '🇳🇿', len: 9, placeholder: '21 123 4567' }
];

// ============================================================================
// INDIAN GST RATES & HSN CLASSIFICATION (Schedule per CBIC & GST Council)
// ============================================================================
export const CATEGORY_GST_RATES = {
  'Wallets': { rate: 18, hsn: '42023120', name: 'Leather Wallets & Cardholders' },
  "Men's Belts": { rate: 18, hsn: '42033000', name: "Men's Leather Belts" },
  'Bags & Backpacks': { rate: 18, hsn: '42029200', name: 'Travel Bags & Backpacks' },
  'Handbags': { rate: 18, hsn: '42022290', name: "Women's Handbags" },
  'Rings': { rate: 3, hsn: '71171990', name: 'Imitation Jewellery Rings' },
  'Chains & Necklaces': { rate: 3, hsn: '71171910', name: 'Imitation Jewellery Chains' },
  'Shoes': { rate: 18, hsn: '64039990', name: 'Formal Footwear & Boots' },
  'Sandals': { rate: 18, hsn: '64039920', name: 'Leather Sandals & Slides' },
  'Ladies Belts': { rate: 18, hsn: '42033000', name: "Women's Fashion Belts" },
  'Ties': { rate: 12, hsn: '62151000', name: 'Silk & Fabric Neckties' },
  'Socks': { rate: 12, hsn: '61159500', name: 'Cotton & Knitted Hosiery' },
  'Ladies Wrist Watches': { rate: 18, hsn: '91021100', name: 'Ladies Wrist Watches' },
  'Gents Wrist Watches': { rate: 18, hsn: '91021100', name: 'Gents Wrist Watches' }
};

export const getGstRateForProduct = (cat, price, hsn) => {
  let info = CATEGORY_GST_RATES[cat];
  if (!info) {
    if (hsn === '71171990' || hsn === '71171910') info = { rate: 3, hsn: hsn || '71171990', name: 'Imitation Jewellery' };
    else if (hsn === '62151000' || hsn === '61159500') info = { rate: 12, hsn: hsn || '62151000', name: 'Apparel Accessories' };
    else info = { rate: 18, hsn: hsn || '42023120', name: 'Luxury Accessories' };
  }
  let rate = info.rate;
  if ((cat === 'Shoes' || cat === 'Sandals') && price && Number(price) <= 1000) {
    rate = 12;
  }
  return { rate, hsn: info.hsn, name: info.name };
};

export const computeOrderGstDetails = (order) => {
  if (!order || !order.items || !order.items.length) {
    return {
      subtotalGross: 0,
      discount: 0,
      taxableSubtotal: 0,
      totalCgst: 0,
      totalSgst: 0,
      totalGst: 0,
      grandTotal: 0,
      rateBreakdown: {},
      itemDetails: []
    };
  }

  const items = order.items;
  const orderSub = Number(order.sub || items.reduce((s, it) => s + (Number(it.price || 0) * Number(it.qty || it.q || 1)), 0)) || 1;
  const orderDisc = Number(order.disc || 0);
  const discountRatio = orderSub > 0 ? (orderDisc / orderSub) : 0;

  let totalTaxable = 0;
  let totalCgst = 0;
  let totalSgst = 0;
  let totalGst = 0;
  const rateBreakdown = {};

  const itemDetails = items.map((it, idx) => {
    const qty = Number(it.qty || it.q || 1);
    const unitPrice = Number(it.price || 0);
    const grossLine = unitPrice * qty;
    const itemDisc = Math.round(grossLine * discountRatio);
    const netLine = Math.max(0, grossLine - itemDisc);

    const { rate: gstRate, hsn: itemHsn, name: catName } = getGstRateForProduct(it.cat, unitPrice, it.hsn);
    const halfRate = gstRate / 2;

    const taxableVal = Math.round((netLine / (1 + (gstRate / 100))) * 100) / 100;
    const lineGst = Math.round((netLine - taxableVal) * 100) / 100;
    const lineCgst = Math.round((lineGst / 2) * 100) / 100;
    const lineSgst = Math.round((lineGst - lineCgst) * 100) / 100;

    totalTaxable += taxableVal;
    totalCgst += lineCgst;
    totalSgst += lineSgst;
    totalGst += lineGst;

    const rateKey = `${gstRate}%`;
    if (!rateBreakdown[rateKey]) {
      rateBreakdown[rateKey] = {
        rate: gstRate,
        cgstRate: halfRate,
        sgstRate: halfRate,
        taxable: 0,
        cgst: 0,
        sgst: 0,
        totalGst: 0,
        hsnList: new Set()
      };
    }
    rateBreakdown[rateKey].taxable += taxableVal;
    rateBreakdown[rateKey].cgst += lineCgst;
    rateBreakdown[rateKey].sgst += lineSgst;
    rateBreakdown[rateKey].totalGst += lineGst;
    rateBreakdown[rateKey].hsnList.add(itemHsn);

    return {
      index: idx + 1,
      title: it.title || 'Luxury Product',
      color: it.color || 'Standard',
      sku: it.sku || `ORV-${idx + 1}`,
      cat: it.cat || catName,
      hsn: itemHsn,
      qty,
      unitPrice,
      grossLine,
      discount: itemDisc,
      netLine,
      gstRate,
      cgstRate: halfRate,
      sgstRate: halfRate,
      taxableVal,
      cgst: lineCgst,
      sgst: lineSgst,
      lineGst,
      total: netLine
    };
  });

  Object.keys(rateBreakdown).forEach(k => {
    rateBreakdown[k].hsn = Array.from(rateBreakdown[k].hsnList).join(', ');
    rateBreakdown[k].taxable = Math.round(rateBreakdown[k].taxable * 100) / 100;
    rateBreakdown[k].cgst = Math.round(rateBreakdown[k].cgst * 100) / 100;
    rateBreakdown[k].sgst = Math.round(rateBreakdown[k].sgst * 100) / 100;
    rateBreakdown[k].totalGst = Math.round(rateBreakdown[k].totalGst * 100) / 100;
  });

  const auraPoints = Number(order.auraPoints || 0);

  return {
    subtotalGross: orderSub,
    discount: orderDisc,
    auraPoints,
    taxableSubtotal: Math.round(totalTaxable * 100) / 100,
    totalCgst: Math.round(totalCgst * 100) / 100,
    totalSgst: Math.round(totalSgst * 100) / 100,
    totalGst: Math.round(totalGst * 100) / 100,
    grandTotal: Number(order.total !== undefined ? order.total : Math.max(0, orderSub - orderDisc - auraPoints)),
    rateBreakdown,
    itemDetails
  };
};

export const numberToWordsInr = (num) => {
  const n = Math.round(num);
  if (n <= 0) return 'Zero Rupees';
  const a = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  function inWords(val) {
    if (val === 0) return '';
    if (val < 20) return a[val] + ' ';
    if (val < 100) return b[Math.floor(val / 10)] + (val % 10 !== 0 ? ' ' + a[val % 10] : '') + ' ';
    if (val < 1000) return a[Math.floor(val / 100)] + ' Hundred ' + inWords(val % 100);
    if (val < 100000) return inWords(Math.floor(val / 1000)) + 'Thousand ' + inWords(val % 1000);
    if (val < 10000000) return inWords(Math.floor(val / 100000)) + 'Lakh ' + inWords(val % 100000);
    return inWords(Math.floor(val / 10000000)) + 'Crore ' + inWords(val % 10000000);
  }

  return 'INR ' + inWords(n).trim() + ' Only';
};

function generateInitialProducts() {
function inferTargetGender(cat = '', title = '', idx = 0) {
  const c = String(cat || '').toLowerCase();
  const t = String(title || '').toLowerCase();
  if (t.includes('kid') || t.includes('junior') || t.includes('child') || c.includes('kid')) return 'Kids';
  if (c.includes('handbag') || c.includes('ladies') || c.includes('necklace') || c.includes('ring') || c.includes('sandal')) {
    return (idx % 9 === 0 && (c.includes('sandal') || c.includes('ring'))) ? 'Kids' : 'Women';
  }
  if (c.includes('men') || c.includes('wallet') || c.includes('tie') || c.includes('shoe') || c.includes('watch')) {
    return (idx % 8 === 0 && (c.includes('watch') || c.includes('shoe'))) ? 'Kids' : 'Men';
  }
  if (c.includes('sock') || c.includes('bag') || c.includes('backpack')) {
    return idx % 4 === 0 ? 'Kids' : (idx % 2 === 0 ? 'Men' : 'Women');
  }
  return 'Unisex';
}

  const list = [];
  let n = 0;
  CAT_DATA.forEach(([cat, hsn, sk, base, noun, sty, sw, ph], ci) => {
    const photos = ph.split(' ');
    for (let i = 0; i < 20; i++) {
      n++;
      const price = base + (i % 6) * 150;
      const d = 20 + ((i * 7) % 21);
      const mrp = Math.round(price / (1 - d / 100));
      const id = 'p' + n;
      const prodTitle = `${PRE[i]} ${sty[i % 4]} ${noun}`;
      list.push({
        id,
        title: prodTitle,
        cat,
        targetGender: inferTargetGender(cat, prodTitle, n),
        design: sty[i % 4],
        hsn,
        rate: +(4.4 + ((ci + i) % 7) * 0.1).toFixed(1),
        rev: 24 + ((n * 17) % 210),
        views: 450 + ((n * 131) % 2100),
        sold: i % 5 ? 35 + ((n * 13) % 140) : 12 + (i % 8),
        coupon: true,
        imgs: [],
        v: SW[sw].map(([c, h], k) => ({
          id: id + 'v' + k,
          sku: `ORV-${sk}-${String(i + 1).padStart(2, '0')}-${k + 1}`,
          color: c,
          hex: h,
          photo: photos[(i + k) % photos.length],
          mrp: mrp + k * 50,
          d,
          price: price + k * 50,
          stock: (n + k * 3) % 14 ? 18 + ((n * 5 + k * 7) % 48) : 6
        }))
      });
    }
  });
  return list;
}

const DEFAULT_COUPONS = [
  { code: 'WELCOME15', type: 'P', val: 15, max: 500, min: 500, on: true },
  { code: 'ORAYVE200', type: 'F', val: 200, max: 200, min: 999, on: true }
];

const OFFERS = {
  'Wallets': ['Buy 2, Get 10% Extra', 'Bestseller', 'flame'],
  "Men's Belts": ['Combo: Belt + Wallet −15%', 'Gift Combo', 'gift'],
  'Bags & Backpacks': ['Free Shipping + Extra ₹200', 'Free Delivery', 'truck'],
  'Handbags': ['Festive Edit · Limited Stock', 'Festive', 'sparkles'],
  'Rings': ['Buy 1 Get 1 at 50%', 'BOGO', 'gem'],
  'Chains & Necklaces': ['Layer Up · Extra 10% Off', 'Trending', 'sparkles'],
  'Shoes': ['Footwear Fest · Flat ₹300 Off', 'Mega Deal', 'award'],
  'Sandals': ['Summer Steals · From ₹1,499', 'Hot Pick', 'sun'],
  'Ladies Belts': ['Style Under ₹999', 'Value Edit', 'tag'],
  'Ties': ['3 Ties for ₹1,999', 'Bundle', 'layers'],
  'Socks': ['Pack of 3 · Save 25%', 'Pack Deal', 'package'],
  'Ladies Wrist Watches': ['Gifting Special · Free Gift Box', 'Gift Ready', 'gift'],
  'Gents Wrist Watches': ['Chronograph Sale · Top Rated', 'Top Rated', 'watch']
};

const STAT = [
  'ORDER PLACED',               // 0
  'IN TRANSIT',                  // 1
  'OUT FOR DELIVERY',            // 2
  'DELIVERED',                   // 3
  'CANCELLATION IN PROCESS',     // 4
  'REFUND INITIATED',            // 5
  'RETURN IN PROCESS',           // 6
  'PICKUP SCHEDULED',            // 7
  'RETURN REFUND INITIATED',     // 8
  'REPLACEMENT IN PROCESS',      // 9
  'REPLACEMENT PICKUP',          // 10
  'REPLACEMENT DELIVERED',       // 11
  'COMPLETED'                    // 12
];

const STAT_DETAILS = {
  0: { label: 'ORDER PLACED', badge: 'bg-blue-100 text-blue-800 border-blue-200', desc: 'Order confirmed and registered in fulfillment queue.' },
  1: { label: 'IN TRANSIT', badge: 'bg-indigo-100 text-indigo-800 border-indigo-200', desc: 'Package in transit with Blue Dart / Delhivery courier partner.' },
  2: { label: 'OUT FOR DELIVERY', badge: 'bg-amber-100 text-amber-800 border-amber-200', desc: 'Courier delivery executive is en route to your address today.' },
  3: { label: 'DELIVERED', badge: 'bg-emerald-100 text-emerald-800 border-emerald-200', desc: 'Delivered successfully in luxury packaging.' },
  4: { label: 'CANCELLATION IN PROCESS', badge: 'bg-amber-100 text-amber-800 border-amber-300', desc: 'Cancellation in process for checking. Verification in progress.' },
  5: { label: 'REFUND INITIATED', badge: 'bg-purple-100 text-purple-800 border-purple-200', desc: 'Refund initiated. Amount will be credited back to payment source within 3 to 5 business days.' },
  6: { label: 'RETURN IN PROCESS', badge: 'bg-amber-100 text-amber-800 border-amber-300', desc: 'Return in process. Quality check & pickup assignment under review.' },
  7: { label: 'PICKUP SCHEDULED', badge: 'bg-cyan-100 text-cyan-800 border-cyan-200', desc: 'Pickup scheduled. Courier agent will pick up the item from your address.' },
  8: { label: 'REFUND INITIATED', badge: 'bg-purple-100 text-purple-800 border-purple-200', desc: 'Item received & verified. Refund initiated to payment source within 3 to 5 business days.' },
  9: { label: 'REPLACEMENT IN PROCESS', badge: 'bg-amber-100 text-amber-800 border-amber-300', desc: 'Replacement in process. New variant exchange is being processed.' },
  10: { label: 'REPLACEMENT PICKUP', badge: 'bg-cyan-100 text-cyan-800 border-cyan-200', desc: 'Replacement pickup scheduled. Item exchange will be carried out at doorstep.' },
  11: { label: 'REPLACEMENT DELIVERED', badge: 'bg-emerald-100 text-emerald-800 border-emerald-200', desc: 'Replacement item delivered successfully.' },
  12: { label: 'COMPLETED', badge: 'bg-emerald-100 text-emerald-950 border-emerald-300 font-bold', desc: 'Order completed. Item delivered and 7-day return/replacement window has ended.' }
};

const PAGE_SIZE = 24;

// Attach signed JWT Authorization headers automatically to all /api/* requests
if (typeof window !== 'undefined' && typeof window.fetch === 'function' && !window.__orayveAuthFetchPatched) {
  window.__orayveAuthFetchPatched = true;
  const origFetch = window.fetch.bind(window);
  window.fetch = (input, init = {}) => {
    try {
      const url = typeof input === 'string' ? input : (input && input.url) || '';
      if (url.startsWith('/api/')) {
        const headers = new Headers(init.headers || (typeof input !== 'string' && input?.headers) || {});
        if (!headers.has('Authorization')) {
          const isAdminReq = url.startsWith('/api/admin/') && !url.startsWith('/api/admin/login');
          const tok = isAdminReq
            ? (localStorage.getItem('orv_admin_token') || '')
            : (localStorage.getItem('orv_auth_token') || '');
          if (tok) headers.set('Authorization', `Bearer ${tok}`);
        }
        return origFetch(input, { ...init, headers });
      }
    } catch {}
    return origFetch(input, init);
  };
}

const MAT = {
  Wallets: 'Genuine / vegan leather',
  "Men's Belts": 'Leather strap, metal buckle',
  'Bags & Backpacks': 'Canvas, nylon or leather',
  Handbags: 'Faux or genuine leather',
  Rings: 'Stainless steel / plated metal',
  'Chains & Necklaces': 'Stainless steel / gold-plated metal',
  Shoes: 'Leather upper, durable sole',
  Sandals: 'Leather / suede',
  'Ladies Belts': 'Leather or chain, brass finish',
  Ties: 'Silk / woven fabric',
  Socks: 'Cotton / wool blend',
  'Ladies Wrist Watches': 'Stainless steel case, mineral glass',
  'Gents Wrist Watches': 'Stainless steel case, mineral glass'
};

const MFG = {
  name: 'Orayve (orayve.in)',
  addr: 'Prestige Trade Tower, Palace Rd, Bengaluru, KA 560001',
  care: 'support@orayve.in'
};

const REVIEWS = [
  ['Rohit S.', 'Pune', 5, 'Great finish and feels premium for the price. Packaging was lovely.'],
  ['Neha K.', 'Delhi', 4, 'Looks just like the photos. Delivery was on time.'],
  ['Amit P.', 'Mumbai', 5, 'Bought it as a gift and it was a hit. Recommended.'],
  ['Priya M.', 'Bengaluru', 4, 'Good quality, neat build and stitching. Worth it.'],
  ['Sandeep R.', 'Lucknow', 5, 'Excellent value. The colour looks rich in person.'],
  ['Ananya D.', 'Kolkata', 4, 'Nice design and fits my daily use well.'],
  ['Vikram T.', 'Jaipur', 5, 'Better than expected. Will order again.'],
  ['Meera J.', 'Hyderabad', 4, 'Elegant and lightweight. Exactly what I needed.']
];

const TOPICS = [
  ['about', 'About us'],
  ['faq', 'FAQs'],
  ['shipping', 'Shipping policy'],
  ['returns', 'Returns & replacement'],
  ['payments', 'Payments'],
  ['privacy', 'Privacy policy'],
  ['terms', 'Terms & conditions'],
  ['contact', 'Contact us']
];

const INFO = {
  about: ['About Orayve', [
    '<b>Small Details. Big Presence.</b>',
    'Orayve brings together everyday accessories — wallets, belts, bags and backpacks, handbags, rings, chains, shoes, sandals, ties, socks and watches — chosen for clean design and honest value.',
    'Every piece is hand-inspected before dispatch and delivered in signature Orayve packaging. If something is not right, our 7-day return and replacement promise has you covered.'
  ]],
  faq: ['Frequently Asked Questions', [
    '<b>How do I track my order?</b><br>Open the menu, choose My Orders, and see the live status of each order.',
    '<b>How do I check delivery to my area?</b><br>Open any product and enter your pincode under Expected delivery.',
    '<b>Can I use a coupon on every item?</b><br>Coupons apply only to items marked Coupon Eligible and above the minimum order value. Apply them in your bag.',
    '<b>How do I get my GST invoice?</b><br>Go to My Orders and tap Download Bill next to the order.',
    '<b>How do I return something?</b><br>See Returns & replacement, then write to support@orayve.in with your order ID.'
  ]],
  shipping: ['Shipping Policy', [
    'Delivery is <b>free</b> on all orders.',
    'Every order is hand-inspected and dispatched after confirmation. The expected delivery date is shown on each product page for your pincode and is an estimate that can change with courier conditions.',
    'A few remote areas may not be serviceable yet. If we cannot deliver to your pincode, you will see this before you order.',
    'Track the progress of your order anytime in My Orders.'
  ]],
  returns: ['Returns & Replacement', [
    'You can return or exchange an item within <b>7 days of delivery</b>.',
    'The item must be unused and in its original Orayve packaging. Items showing signs of use are not eligible.',
    'To start a request, email support@orayve.in with your order ID, and photos if the item arrived damaged or defective.'
  ]],
  payments: ['Payments & Invoices', [
    'We offer UPI, credit and debit cards, and net banking at checkout.',
    'All prices are in Indian Rupees and include GST. A GST invoice for every order is available in My Orders.',
    'One coupon can be applied per order, subject to its minimum order value and eligible items.'
  ]],
  privacy: ['Privacy Policy', [
    'We collect details — name, age, email, mobile number and delivery addresses — to create your account, process orders and contact you about them.',
    'We share your address and phone number only with delivery partners so they can deliver your order. We do not sell your personal data.',
    'To correct or delete your details, write to support@orayve.in.'
  ]],
  terms: ['Terms & Conditions', [
    'By using this site you agree to these terms. Please keep your account details accurate and secure.',
    'Prices, offers and availability may change without notice. An order is confirmed once you receive an order ID.',
    'Coupons are valid only on eligible items, within their conditions, and may be withdrawn at any time.',
    'We may suspend accounts that misuse the site or its offers. Returns follow our 7-day policy. Governed by the laws of India.'
  ]],
  contact: ['Contact Us', [
    'We are happy to help with orders, returns or any question.',
    'Email: <a href="mailto:support@orayve.in" class="text-brass underline">support@orayve.in</a>',
    'Please include your order ID so we can help you faster.'
  ]]
};

const inr = n => '₹' + Number(n).toLocaleString('en-IN');
const FB = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 3"><rect width="4" height="3" fill="#2E2B26"/><circle cx="1.8" cy="1.5" r=".6" fill="none" stroke="#D6B98C" stroke-width=".08"/><circle cx="2.2" cy="1.5" r=".6" fill="none" stroke="#F3EFE7" stroke-width=".08"/></svg>');

const FEEDBACK_CATEGORIES = [
  'Overall Shopping Experience',
  'Design & Visual Elegance',
  'Mobile UI & Smoothness',
  'Product Curation & Quality',
  'Doorstep Swap & Transit Journey',
  'Feature Suggestion'
];

/**
 * CustomSelect — Luxury Floating Dropdown Component
 * Prevents OS native full-screen takeover on mobile devices while matching
 * ORAYVE's dark/light luxury atelier aesthetic with smooth animations & click-outside dismiss.
 */
function CustomSelect({
  value,
  onChange,
  options = [],
  placeholder = 'Select option...',
  dark = false,
  className = ''
}) {
  const [isOpen, setIsOpen] = useState(false);

  const normalizedOptions = options.map(opt =>
    typeof opt === 'object' && opt !== null ? opt : { value: opt, label: opt }
  );

  const selectedOpt = normalizedOptions.find(o => o.value === value);
  const displayLabel = selectedOpt ? selectedOpt.label : (value || placeholder);

  return (
    <div className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setIsOpen(prev => !prev)}
        className={`w-full px-3.5 py-2.5 rounded-xl border text-xs flex items-center justify-between transition cursor-pointer text-left ${
          dark
            ? 'bg-white/10 border-brass/30 text-bone hover:border-gold/60 focus:outline-none focus:ring-1 focus:ring-gold'
            : 'bg-white border-ink/20 text-ink hover:border-brass/70 focus:outline-none focus:ring-1 focus:ring-brass'
        }`}
      >
        <span className="truncate pr-2 font-medium">{displayLabel}</span>
        <span className={`text-[10px] shrink-0 font-bold ${dark ? 'text-gold/70' : 'text-ink/50'}`}>
          {isOpen ? '▲' : '▼'}
        </span>
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          <div
            className={`absolute left-0 right-0 top-full mt-1.5 max-h-56 overflow-y-auto rounded-xl shadow-2xl border py-1.5 z-50 animate-in fade-in zoom-in-95 duration-150 ${
              dark
                ? 'bg-[#181624] border-brass/50 text-bone'
                : 'bg-white border-ink/20 text-ink'
            }`}
          >
            {normalizedOptions.map(opt => {
              const isSelected = opt.value === value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setIsOpen(false);
                  }}
                  className={`w-full px-3.5 py-2 text-xs text-left flex items-center justify-between transition cursor-pointer ${
                    dark
                      ? isSelected
                        ? 'bg-gold/15 font-bold text-gold'
                        : 'text-bone/85 hover:bg-white/10'
                      : isSelected
                        ? 'bg-amber-50 font-bold text-ink border-l-2 border-brass'
                        : 'text-ink/80 hover:bg-bone'
                  }`}
                >
                  <span className="truncate pr-2">{opt.label}</span>
                  {isSelected && (
                    <span className={`font-bold text-xs shrink-0 ${dark ? 'text-gold' : 'text-brass'}`}>
                      ✓
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

function imgUrl(v) {
  if (!v || !v.photo) return FB;
  if (/^(http|data:)/.test(v.photo)) return v.photo;
  return 'https://images.unsplash.com/photo-' + v.photo + '?auto=format&fit=crop&w=1600&q=90';
}

function calcEta(days) {
  const d = new Date();
  let count = 0;
  while (count < days) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 0) count++;
  }
  return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
}

function checkPincodeRule(pin) {
  if (!/^[1-9][0-9]{5}$/.test(pin)) {
    return { ok: false, msg: 'Please enter a valid 6-digit pincode.' };
  }
  if (/^(19|744|9)/.test(pin)) {
    return { ok: false, msg: `Sorry, we cannot deliver to ${pin} right now.` };
  }
  const days = /^(11|40|41|56|60|50|70|38)/.test(pin) ? 3 : /^[1-6]/.test(pin) ? 5 : 7;
  return {
    ok: true,
    days,
    eta: calcEta(days),
    msg: `Delivery to ${pin} by ${calcEta(days)} (Free delivery · ${days} business days)`
  };
}

// ============================================================================
// STRICT INPUT VALIDATION & 12-CHAR PASSWORD POLICY HELPERS
// ============================================================================
const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const sanitizeDigits = (val, maxLen = 10) => String(val || '').replace(/\D/g, '').slice(0, maxLen);
const checkPasswordPolicy = (pw = '') => ({
  minLen: pw.length >= 12,
  upper: /[A-Z]/.test(pw),
  lower: /[a-z]/.test(pw),
  digit: /\d/.test(pw),
  special: /[^A-Za-z0-9\s]/.test(pw),
  noSpaces: !/\s/.test(pw)
});
const isStrongPassword = (pw = '') => {
  const r = checkPasswordPolicy(pw);
  return r.minLen && r.upper && r.lower && r.digit && r.special && r.noSpaces;
};
const PASSWORD_POLICY_MSG = 'Password must be at least 12 characters with 1 uppercase, 1 lowercase, 1 number, 1 special character, and no spaces.';

function PasswordPolicyInfo({ password = '' }) {
  const [pinned, setPinned] = useState(false);
  const r = checkPasswordPolicy(password);
  const items = [
    { ok: r.minLen, label: 'At least 12 characters' },
    { ok: r.upper, label: 'At least 1 uppercase letter (A–Z)' },
    { ok: r.lower, label: 'At least 1 lowercase letter (a–z)' },
    { ok: r.digit, label: 'At least 1 number (0–9)' },
    { ok: r.special, label: 'At least 1 special character (!@#$%^&*)' },
    { ok: r.noSpaces, label: 'No spaces allowed' }
  ];
  return (
    <span className="relative inline-flex items-center group ml-1.5 align-middle">
      <button
        type="button"
        onClick={() => setPinned(p => !p)}
        onBlur={() => setPinned(false)}
        aria-label="Password policy details"
        title="Hover or click for password policy"
        className="w-4 h-4 rounded-full bg-brass/15 hover:bg-brass text-brass hover:text-white border border-brass/50 text-[10px] font-serif font-bold italic inline-flex items-center justify-center cursor-pointer transition"
      >
        i
      </button>
      <div
        className={`${pinned ? 'block' : 'hidden group-hover:block group-focus-within:block'} absolute left-1/2 -translate-x-1/2 sm:left-0 sm:translate-x-0 bottom-full mb-2 w-64 p-3 rounded-xl bg-white text-ink border border-brass/40 shadow-2xl z-50 text-[11px] leading-snug pointer-events-none`}
      >
        <p className="font-bold text-ink mb-1.5 border-b border-ink/10 pb-1">Password Policy (Min. 12 chars)</p>
        <ul className="space-y-1">
          {items.map((it, idx) => (
            <li key={idx} className={`flex items-center gap-1.5 font-medium ${password ? (it.ok ? 'text-emerald-700' : 'text-rose-600') : 'text-ink/75'}`}>
              <span className="font-bold">{password ? (it.ok ? '✓' : '✗') : '•'}</span>
              <span>{it.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </span>
  );
}

// ============================================================================
// INDIAN STATES & UNION TERRITORIES
// ============================================================================
const INDIAN_STATES = [
  'Maharashtra', 'Delhi NCR', 'Karnataka', 'Tamil Nadu', 'Uttar Pradesh',
  'Gujarat', 'Telangana', 'West Bengal', 'Rajasthan', 'Kerala',
  'Haryana', 'Punjab', 'Madhya Pradesh', 'Bihar', 'Andhra Pradesh',
  'Odisha', 'Assam', 'Goa', 'Jharkhand', 'Chhattisgarh',
  'Uttarakhand', 'Himachal Pradesh', 'Jammu & Kashmir', 'Chandigarh', 'Puducherry'
];

// ============================================================================
// LUXURY WELCOME AUDIO CHIME (Web Audio API Synthesizer)
// ============================================================================
export function playLuxuryWelcomeChime() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    // Celestial pentatonic chime chord: C5, E5, G5, B5, C6, E6
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.50, 1318.51];
    const startTime = ctx.currentTime + 0.05;
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, startTime + idx * 0.12);

      // Smooth attack with resonant exponential decay
      gain.gain.setValueAtTime(0.0001, startTime + idx * 0.12);
      gain.gain.linearRampToValueAtTime(0.24, startTime + idx * 0.12 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + idx * 0.12 + 1.8);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(startTime + idx * 0.12);
      osc.stop(startTime + idx * 0.12 + 2.0);
    });

    // High shimmer crystal sparkle overtone
    setTimeout(() => {
      try {
        const shimmerOsc = ctx.createOscillator();
        const shimmerGain = ctx.createGain();
        shimmerOsc.type = 'sine';
        shimmerOsc.frequency.setValueAtTime(1567.98, ctx.currentTime); // G6
        shimmerGain.gain.setValueAtTime(0.12, ctx.currentTime);
        shimmerGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.4);
        shimmerOsc.connect(shimmerGain);
        shimmerGain.connect(ctx.destination);
        shimmerOsc.start(ctx.currentTime);
        shimmerOsc.stop(ctx.currentTime + 1.5);
      } catch {}
    }, 420);
  } catch (e) {
    console.warn('[Audio] Web Audio chime initialization skipped:', e);
  }
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export default function App() {
  // Admin Authentication State (Persists across page refresh)
  const [adminLoggedIn, setAdminLoggedIn] = useState(() => {
    try {
      return localStorage.getItem('orv_admin_auth') === 'true' && Boolean(localStorage.getItem('orv_admin_token'));
    } catch {
      return false;
    }
  });

  // Navigation & Views
  const [view, setView] = useState(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const urlProduct = params.get('product');
      const urlView = params.get('view');
      if (urlProduct) return 'product';
      if (urlView && ['store', 'product', 'cart', 'checkout', 'orders', 'info', 'admin'].includes(urlView)) {
        return urlView;
      }
      return 'store';
    } catch {
      return 'store';
    }
  });
  const [navHistory, setNavHistory] = useState([]);
  const [navReturnView, setNavReturnView] = useState('store');

  // Data Collections
  const [products, setProducts] = useState(() => {
    try {
      const local = localStorage.getItem('orv_P');
      if (local) return JSON.parse(local);
    } catch {}
    return generateInitialProducts();
  });

  const [categories, setCategories] = useState(() => {
    try {
      const local = localStorage.getItem('orv_cats');
      if (local) return JSON.parse(local);
    } catch {}
    return CAT_DATA.map(c => ({ name: c[0], hsn: c[1] }));
  });

  const [coupons, setCoupons] = useState(() => {
    try {
      const local = localStorage.getItem('orv_coupons');
      if (local) return JSON.parse(local);
    } catch {}
    return DEFAULT_COUPONS;
  });

  // User & Sessions (kept in React state; never cached as raw PII lists in localStorage)
  const [users, setUsers] = useState([]);

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const local = localStorage.getItem('orv_user');
      const tok = localStorage.getItem('orv_auth_token');
      if (local && tok) return JSON.parse(local);
    } catch {}
    return null;
  });

  const [addresses, setAddresses] = useState([]);

  const [orders, setOrders] = useState([]);

  // Shopping State
  const [cart, setCart] = useState(() => {
    try {
      const local = localStorage.getItem('orv_cart');
      if (local) return JSON.parse(local);
    } catch {}
    return [];
  });

  const [wishlist, setWishlist] = useState(() => {
    try {
      const local = localStorage.getItem('orv_wish');
      if (local) return JSON.parse(local);
    } catch {}
    return [];
  });

  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [couponInput, setCouponInput] = useState('');
  const [showAvailableCoupons, setShowAvailableCoupons] = useState(false);
  const orderCompletedFlowRef = useRef(false);
  const closingModalViaBackRef = useRef(false);
  const [addrPin, setAddrPin] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrState, setAddrState] = useState('Maharashtra');
  const [isLookingUpPin, setIsLookingUpPin] = useState(false);
  const [pinLookupMsg, setPinLookupMsg] = useState('');

  const handleAddrPinChange = async (rawVal) => {
    const clean = String(rawVal || '').replace(/\D/g, '').slice(0, 6);
    setAddrPin(clean);
    setPinLookupMsg('');
    if (clean.length === 6) {
      setIsLookingUpPin(true);
      try {
        const res = await fetch(`/api/pincode/${clean}`);
        const json = await res.json();
        if (json.success && json.data) {
          if (json.data.district) setAddrCity(json.data.district);
          if (json.data.state) {
            const rawSt = String(json.data.state).trim().toLowerCase();
            const matchedState = INDIAN_STATES.find(s =>
              s.toLowerCase() === rawSt ||
              rawSt.includes(s.toLowerCase()) ||
              s.toLowerCase().includes(rawSt)
            );
            if (matchedState) setAddrState(matchedState);
          }
          setPinLookupMsg(json.data.district ? `Auto-filled: ${json.data.district}, ${json.data.state}` : `State detected: ${json.data.state}`);
        }
      } catch {
        // Silent fallback: user can still type city/state manually
      } finally {
        setIsLookingUpPin(false);
      }
    }
  };

  // Storefront Filtering & Smart Search
  const [selectedCat, setSelectedCat] = useState(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get('cat') || 'All Categories';
    } catch {
      return 'All Categories';
    }
  });
  const [selectedGender, setSelectedGender] = useState(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get('gender') || 'All';
    } catch {
      return 'All';
    }
  }); // 'All' | 'Men' | 'Women' | 'Kids'
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [mobileBrandSlide, setMobileBrandSlide] = useState(0);
  const [mobileShowcaseIndex, setMobileShowcaseIndex] = useState(1);
  const [showcaseTransitionOn, setShowcaseTransitionOn] = useState(true);
  const [isShowcasePaused, setIsShowcasePaused] = useState(false);
  const showcaseDraggedRef = useRef(false);
  const mouseDragStartRef = useRef({ x: 0, y: 0, active: false });
  const [mobileSectionFocused, setMobileSectionFocused] = useState(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get('browse') === '1' || Boolean(params.get('cat'));
    } catch {
      return false;
    }
  });
  const mobileTouchStartRef = useRef({ x: 0, y: 0 });
  const searchInputRef = useRef(null);

  useEffect(() => {
    const t = setInterval(() => {
      setMobileBrandSlide(prev => (prev + 1) % 3);
    }, 3600);
    return () => clearInterval(t);
  }, []);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [activeSuggestIndex, setActiveSuggestIndex] = useState(-1);
  const searchContainerRef = useRef(null);
  const searchResultsRef = useRef(null);
  const [selectedColor, setSelectedColor] = useState('All');
  const [showColorDropdown, setShowColorDropdown] = useState(false);
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [shareModalData, setShareModalData] = useState(null);
  const [sortBy, setSortBy] = useState('featured');
  const [currentPage, setCurrentPage] = useState(1);
  const [onlyWishlist, setOnlyWishlist] = useState(false);
  const [activeVariants, setActiveVariants] = useState({});

  // Product Detail State
  const [detailProduct, setDetailProduct] = useState(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const urlProduct = params.get('product');
      if (urlProduct) {
        const local = localStorage.getItem('orv_P');
        const prods = local ? JSON.parse(local) : generateInitialProducts();
        const found = prods.find(p => p.id === urlProduct);
        if (found) return found;
      }
    } catch {}
    return null;
  });

  // Dynamic SEO <title> & <meta name="description"> sync for categories and products
  useEffect(() => {
    let title = 'ORAYVE — Small Details. Big Presence. | Bags, Shoes, Wallets, Watches & Belts';
    let desc = 'Shop ORAYVE (Orayve.in) for handcrafted Kanpur full-grain leather wallets, bags & backpacks, shoes, luxury watches, belts, handbags & accessories.';
    if (view === 'product' && detailProduct) {
      title = `${detailProduct.title} — ORAYVE ${detailProduct.cat} | Orayve.in`;
      desc = `Buy ${detailProduct.title} (${detailProduct.cat}) at ORAYVE. Handcrafted Kanpur luxury with 7-day return & authenticity warranty.`;
    } else if (view === 'store' && selectedCat && selectedCat !== 'All Categories') {
      title = `ORAYVE ${selectedCat} — Handcrafted Luxury ${selectedCat} | Orayve.in`;
      desc = `Explore ORAYVE ${selectedCat}. Precision-curated Kanpur leather & luxury ${selectedCat.toLowerCase()} with 7-day easy returns & warranty.`;
    }
    document.title = title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', desc);
  }, [view, selectedCat, detailProduct]);

  // Fallback to store if product view has no active detailProduct after products loaded
  useEffect(() => {
    if (view === 'product' && !detailProduct && products.length > 0) {
      const params = new URLSearchParams(window.location.search);
      const urlProduct = params.get('product');
      if (urlProduct) {
        const found = products.find(p => p.id === urlProduct);
        if (found) {
          setDetailProduct(found);
          return;
        }
      }
      setView('store');
    }
  }, [view, detailProduct, products]);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [isGalleryPaused, setIsGalleryPaused] = useState(false);
  const [detailTab, setDetailTab] = useState('spec'); // 'spec' | 'mfg'
  const [showAllReviews, setShowAllReviews] = useState(false);
  const [pincodeInput, setPincodeInput] = useState('');
  const [pincodeResult, setPincodeResult] = useState(null);

  // ============================================================================
  // FUTURE-READY PHASE 1 - 4 LUXURY INNOVATION STATES
  // ============================================================================
  // Phase 1: AI Luxury Stylist & Curated Look Bundles ("The Orayve Concierge")
  const [showAiStylist, setShowAiStylist] = useState(false);
  const [stylistOccasion, setStylistOccasion] = useState('black-tie');
  const [stylistPrompt, setStylistPrompt] = useState('');
  const [stylistBundle, setStylistBundle] = useState(null);
  const [isStylistLoading, setIsStylistLoading] = useState(false);
  const [stylistPresets, setStylistPresets] = useState([]);

  // Phase 2: Digital Certificate of Authenticity & Warranty Vault
  const [certModalOrder, setCertModalOrder] = useState(null);
  const [orderCertificates, setOrderCertificates] = useState([]);
  const [isCertLoading, setIsCertLoading] = useState(false);
  const [activeCert, setActiveCert] = useState(null);
  const [claimWarrantyModalCert, setClaimWarrantyModalCert] = useState(null);
  const [warrantyClaimReason, setWarrantyClaimReason] = useState('Artisan Polishing & Refurbishment');
  const [warrantyClaimDesc, setWarrantyClaimDesc] = useState('');
  const [isClaimingWarranty, setIsClaimingWarranty] = useState(false);
  const [verifySerialInput, setVerifySerialInput] = useState('');
  const [verifySerialResult, setVerifySerialResult] = useState(null);
  const [isVerifyingSerial, setIsVerifyingSerial] = useState(false);

  // Phase 3: Visual Transit Journey Map & 1-Minute Doorstep Pick & Swap
  const [transitModalOrder, setTransitModalOrder] = useState(null);
  const [transitData, setTransitData] = useState(null);
  const [isTransitLoading, setIsTransitLoading] = useState(false);
  const [doorstepSwapOrder, setDoorstepSwapOrder] = useState(null);
  const [swapTargetProduct, setSwapTargetProduct] = useState(null);
  const [swapTargetVariant, setSwapTargetVariant] = useState(null);
  const [swapReason, setSwapReason] = useState('Prefer different colorway / size');
  const [isSubmittingSwap, setIsSubmittingSwap] = useState(false);

  // Phase 4: Aura Prestige VIP Club & Private Vault Drops
  const [showVipModal, setShowVipModal] = useState(false);
  const [vipData, setVipData] = useState(null);
  const [isVipLoading, setIsVipLoading] = useState(false);
  const [showVaultCollection, setShowVaultCollection] = useState(false);
  const [vaultProducts, setVaultProducts] = useState([]);
  const [isVaultLoading, setIsVaultLoading] = useState(false);

  // Checkout State
  const [checkoutStep, setCheckoutStep] = useState(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const step = parseInt(params.get('step'), 10);
      if (step >= 1 && step <= 3) return step;
    } catch {}
    return 1;
  });
  const [selectedAddrId, setSelectedAddrId] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [lastPlacedOrder, setLastPlacedOrder] = useState(null);
  const [applyAuraPoints, setApplyAuraPoints] = useState(false);
  const [redeemedAuraPoints, setRedeemedAuraPoints] = useState(0);

  // Modals & Popovers
  const [menuOpen, setMenuOpen] = useState(false);
  const [authModal, setAuthModal] = useState(null); // 'login' | 'reg' | null
  const [authAfterRedirect, setAuthAfterRedirect] = useState(false);
  const [isAuthSubmitting, setIsAuthSubmitting] = useState(false);
  const [welcomeCelebrationUser, setWelcomeCelebrationUser] = useState(null);
  const [infoTopic, setInfoTopic] = useState(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get('topic') || null;
    } catch {
      return null;
    }
  });
  const [invoiceModalOrder, setInvoiceModalOrder] = useState(null);
  const [toastMsg, setToastMsg] = useState(null);

  // Admin State & Persistence
  const [adminPassInput, setAdminPassInput] = useState('');
  const [adminRole, setAdminRole] = useState(() => {
    try { return localStorage.getItem('orv_admin_role') || 'SUPER_ADMIN'; } catch { return 'SUPER_ADMIN'; }
  });
  const [adminName, setAdminName] = useState(() => {
    try { return localStorage.getItem('orv_admin_name') || 'Super Admin'; } catch { return 'Super Admin'; }
  });
  const [adminGateTab, setAdminGateTab] = useState('login'); // 'login' | 'register'
  const [adminLoginUsername, setAdminLoginUsername] = useState('');
  const [isAdminLoggingIn, setIsAdminLoggingIn] = useState(false);
  // Staff Admin Registration State (Restricted Viewer)
  const [staffRegName, setStaffRegName] = useState('');
  const [staffRegUsername, setStaffRegUsername] = useState('');
  const [staffRegEmail, setStaffRegEmail] = useState('');
  const [staffRegPassword, setStaffRegPassword] = useState('');
  const [staffRegConfirmPass, setStaffRegConfirmPass] = useState('');
  const [isStaffRegistering, setIsStaffRegistering] = useState(false);
  // Staff Directory & Password Management State (Super Admin)
  const [staffList, setStaffList] = useState([]);
  const [staffPasswordModalAdmin, setStaffPasswordModalAdmin] = useState(null);
  const [staffNewPassInput, setStaffNewPassInput] = useState('');
  const [isUpdatingStaffPass, setIsUpdatingStaffPass] = useState(false);
  const [adminTab, setAdminTab] = useState(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const urlTab = params.get('tab');
      if (urlTab && ['analytics', 'orders', 'products', 'categories', 'users', 'wallets', 'coupons', 'notifications', 'feedbacks', 'staff'].includes(urlTab)) {
        return urlTab;
      }
      return localStorage.getItem('orv_admin_tab') || 'analytics';
    } catch {
      return 'analytics';
    }
  });
  const [adminSubTopic, setAdminSubTopic] = useState('overview');
  const [mobileAdminDrawerOpen, setMobileAdminDrawerOpen] = useState(false);
  const [desktopSidebarCollapsed, setDesktopSidebarCollapsed] = useState(false);
  const [expandedAdminGroups, setExpandedAdminGroups] = useState({
    analytics: true,
    users_orders: true,
    catalog: true,
    governance: true
  });
  const [adminSearch, setAdminSearch] = useState('');
  const [adminOrderFilter, setAdminOrderFilter] = useState('ALL');
  const [adminOrderSearch, setAdminOrderSearch] = useState('');
  const [adminUserSearch, setAdminUserSearch] = useState('');
  const [adminWalletSearch, setAdminWalletSearch] = useState('');
  const [adminWalletTierFilter, setAdminWalletTierFilter] = useState('ALL');
  const [adminWalletAdjustModal, setAdminWalletAdjustModal] = useState(null); // user object or null
  const [adjustPointsAmount, setAdjustPointsAmount] = useState('250');
  const [adjustPointsType, setAdjustPointsType] = useState('CREDIT'); // 'CREDIT' | 'DEBIT'
  const [adjustPointsReason, setAdjustPointsReason] = useState('Loyalty Goodwill Bonus');
  const [adminNotifications, setAdminNotifications] = useState(() => {
    try {
      const saved = localStorage.getItem('orv_admin_notifs');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [userDeleteModalUser, setUserDeleteModalUser] = useState(null);
  const [isDeletingUser, setIsDeletingUser] = useState(false);
  // Enhanced Product Creation / Editing State (N images, N variants)
  const [editingProduct, setEditingProduct] = useState(null);
  const [formTitle, setFormTitle] = useState('');
  const [formCat, setFormCat] = useState('');
  const [formTargetGender, setFormTargetGender] = useState('Unisex');
  const [adminLiveAnalytics, setAdminLiveAnalytics] = useState(null);
  const [formDesign, setFormDesign] = useState('');
  const [formHsn, setFormHsn] = useState('');
  const [formCoupon, setFormCoupon] = useState(true);
  const [formImages, setFormImages] = useState([]); // Array of N image URLs or Base64 data URLs
  const [formImageUrlInput, setFormImageUrlInput] = useState('');
  const [formVariants, setFormVariants] = useState([]); // Dynamic N variants
  const [isSavingProduct, setIsSavingProduct] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [editingUser, setEditingUser] = useState(null);
  const [editingCoupon, setEditingCoupon] = useState(null);

  // ============================================================================
  // LIVE VISITOR FOOTFALL & ATELIER GUESTBOOK FEEDBACK STATES
  // ============================================================================
  const [visitorCount, setVisitorCount] = useState(() => {
    try {
      const saved = localStorage.getItem('orv_visitors');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed.total === 'number' && parsed.total < 10000) {
          return parsed;
        }
      }
    } catch {}
    return { total: 1, unique: 1, live: 1 };
  });
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [feedbackRating, setFeedbackRating] = useState(5);
  const [feedbackHoverRating, setFeedbackHoverRating] = useState(0);
  const [feedbackCategory, setFeedbackCategory] = useState('Overall Shopping Experience');
  const [feedbackName, setFeedbackName] = useState('');
  const [feedbackContact, setFeedbackContact] = useState('');
  const [feedbackPoints, setFeedbackPoints] = useState(['', '', '']);
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackMedia, setFeedbackMedia] = useState([]);
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);
  const [feedbackSuccess, setFeedbackSuccess] = useState(false);

  // Super Admin Feedback Management
  const [adminFeedbacks, setAdminFeedbacks] = useState([]);
  const [feedbackFilterRating, setFeedbackFilterRating] = useState('all');
  const [feedbackFilterCategory, setFeedbackFilterCategory] = useState('all');
  const [feedbackFilterStatus, setFeedbackFilterStatus] = useState('all');
  const [feedbackSearchQuery, setFeedbackSearchQuery] = useState('');
  const [lightboxMedia, setLightboxMedia] = useState(null);
  const [recentVisitorSessions, setRecentVisitorSessions] = useState([]);

  // Verified Buyer Reviews State & Photo Uploads
  const [reviews, setReviews] = useState(() => {
    try {
      const local = localStorage.getItem('orv_reviews');
      if (local) return JSON.parse(local);
    } catch {}
    return [
      {
        id: 'rev_init_1',
        pid: 'p1',
        pTitle: 'Savile Bifold Leather Wallet',
        name: 'Shivani',
        mobile: '+918318710833',
        date: '24 Nov 2026',
        rate: 5,
        title: 'Exquisite Leather Quality & Stitching!',
        text: 'Received my wallet today in pristine Orayve luxury packaging. The Pitch Black leather has an incredible soft grain, cards glide in smoothly, and it fits neatly in my pocket without any bulk. Truly signature quality.',
        photos: [],
        verified: true,
        helpful: 7
      },
      {
        id: 'rev_init_2',
        pid: 'p1',
        pTitle: 'Savile Bifold Leather Wallet',
        name: 'Priya Sharma',
        mobile: '+919876543210',
        date: '24 Nov 2026',
        rate: 5,
        title: 'Perfect Gift! Gorgeous Gold Accents',
        text: 'Ordered this for my brother. The unboxing experience was unmatched. High craftsmanship, genuine leather aroma, and timely delivery.',
        photos: [],
        verified: true,
        helpful: 4
      },
      {
        id: 'rev_init_3',
        pid: 'p21',
        pTitle: 'Savile Formal Buckle Leather Belt',
        name: 'Ankit Singh Bhadoriya',
        mobile: '+916393272074',
        date: '24 Nov 2026',
        rate: 5,
        title: 'Sturdy brass buckle and authentic leather',
        text: 'Best formal belt I have purchased online. Premium thickness and perfect stitching.',
        photos: [],
        verified: true,
        helpful: 5
      }
    ];
  });

  const [reviewModalProduct, setReviewModalProduct] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewHeadline, setReviewHeadline] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewPhotos, setReviewPhotos] = useState([]);
  const [reviewPhotoUrlInput, setReviewPhotoUrlInput] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [activePhotoModalUrl, setActivePhotoModalUrl] = useState(null);
  const [reviewFilterStars, setReviewFilterStars] = useState('ALL');

  // Multi-item Order Review and Continuation States
  const [orderSelectReviewModal, setOrderSelectReviewModal] = useState(null); // The order whose items to choose from
  const [orderReviewContext, setOrderReviewContext] = useState(null); // { orderId, currentPid }
  const [reviewNextPrompt, setReviewNextPrompt] = useState(null); // { order, nextItem, nextProduct, remainingCount }

  // Order Cancellation & Return / Replacement States
  const [cancelModalOrder, setCancelModalOrder] = useState(null);
  const [cancelReason, setCancelReason] = useState('Found a better price elsewhere');
  const [cancelComments, setCancelComments] = useState('');
  const [cancelRefundMethod, setCancelRefundMethod] = useState('WALLET'); // 'WALLET' | 'ORIGINAL'
  const [isSubmittingCancel, setIsSubmittingCancel] = useState(false);

  const [returnModalOrder, setReturnModalOrder] = useState(null);
  const [returnModalType, setReturnModalType] = useState('RETURN'); // 'RETURN' | 'REPLACE'
  const [returnReason, setReturnReason] = useState('Size / Dimension not suitable');
  const [returnCondition, setReturnCondition] = useState('Unused, with all original tags & luxury box intact');
  const [returnComments, setReturnComments] = useState('');
  const [returnSelectedItems, setReturnSelectedItems] = useState([]);
  const [returnRefundPref, setReturnRefundPref] = useState('WALLET'); // 'WALLET' | 'ORIGINAL'
  const [returnReplacementVariant, setReturnReplacementVariant] = useState('Same product & colorway replacement');
  const [returnPhotos, setReturnPhotos] = useState([]);
  const [returnPhotoInput, setReturnPhotoInput] = useState('');
  const [isSubmittingReturn, setIsSubmittingReturn] = useState(false);

  // Orayve Aura Wallet State (1 INR = 1 Aura Credit Point)
  const [walletPoints, setWalletPoints] = useState(() => {
    try {
      const saved = localStorage.getItem('orv_wallet_pts');
      return saved ? parseInt(saved, 10) : 500;
    } catch {
      return 500;
    }
  });
  const [walletTransactions, setWalletTransactions] = useState(() => {
    try {
      const saved = localStorage.getItem('orv_wallet_txs');
      if (saved) return JSON.parse(saved);
    } catch {}
    return [
      {
        id: 'tx_welcome',
        type: 'CREDIT',
        points: 500,
        amount: 500,
        orderId: null,
        description: 'Welcome to ORAYVE Aura Club Membership Bonus',
        status: 'SUCCESS',
        date: 'Membership Activated'
      }
    ];
  });
  const [showWalletPassbook, setShowWalletPassbook] = useState(false);
  const [walletAlertTxs, setWalletAlertTxs] = useState([]);

  // AI Atelier Concierge Chatbot & Consumer Sentiment State
  const hasRecordedInitialVisitRef = useRef(false);
  const [chatbotOpen, setChatbotOpen] = useState(false);
  const [chatbotHidden, setChatbotHidden] = useState(true);
  const [chatbotInput, setChatbotInput] = useState('');
  const [isChatbotThinking, setIsChatbotThinking] = useState(false);
  const [chatbotMessages, setChatbotMessages] = useState([
    {
      id: 'bot_welcome',
      sender: 'bot',
      text: 'Welcome to ORAYVE — crafted in Kanpur, India’s Leather Capital. Ask me about products, prices, colors, stock, order tracking, warranty codes, or your Aura Wallet!',
      quickReplies: [
        'Leather wallets under ₹1,500',
        'Kanpur leather craftsmanship',
        'Available coupons & offers',
        'Check my Aura wallet'
      ],
      matchedProducts: [],
      actions: []
    }
  ]);
  const [adminChatbotStats, setAdminChatbotStats] = useState(null);
  const [chatbotAdminSearch, setChatbotAdminSearch] = useState('');
  const [selectedAdminProfileKey, setSelectedAdminProfileKey] = useState(null);
  const [recommendedProducts, setRecommendedProducts] = useState([]);
  const [recPersonalized, setRecPersonalized] = useState(false);
  const [recTopCategories, setRecTopCategories] = useState([]);
  const chatbotScrollRef = useRef(null);

  const getVisitorSessionId = () => {
    try {
      let sid = localStorage.getItem('orv_session_id');
      if (!sid) {
        sid = 'sess_' + Date.now() + '_' + Math.random().toString(36).substring(2, 8);
        localStorage.setItem('orv_session_id', sid);
      }
      return sid;
    } catch {
      return 'sess_anon';
    }
  };

  const fetchRecommendations = async () => {
    try {
      const mob = currentUser?.mobile ? encodeURIComponent(currentUser.mobile) : '';
      const sid = encodeURIComponent(getVisitorSessionId());
      const res = await fetch(`/api/recommendations?mobile=${mob}&sessionId=${sid}&limit=8&_t=${Date.now()}`, { cache: 'no-store' });
      const data = await res.json();
      if (data.success && data.data) {
        setRecommendedProducts(Array.isArray(data.data.products) ? data.data.products : []);
        setRecPersonalized(Boolean(data.data.personalized));
        setRecTopCategories(Array.isArray(data.data.topCategories) ? data.data.topCategories : []);
      }
    } catch (e) {
      console.warn('Recommendations fetch error:', e);
    }
  };

  const trackUserBehavior = (eventType, payload = {}) => {
    try {
      const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
      fetch('/api/analytics/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userMobile: currentUser?.mobile || null,
          userName: currentUser?.name || null,
          sessionId: getVisitorSessionId(),
          eventType,
          deviceType: isMobile ? 'Mobile' : 'Desktop',
          ...payload
        })
      })
        .then(() => {
          if (['wishlist_add', 'wishlist_remove', 'product_view', 'search', 'order', 'chatbot_ask'].includes(eventType)) {
            fetchRecommendations();
          }
        })
        .catch(() => {});
    } catch {}
  };

  useEffect(() => {
    fetchRecommendations();
  }, [currentUser?.mobile]);

  useEffect(() => {
    if (selectedCat && selectedCat !== 'All Categories') {
      trackUserBehavior('category_view', { category: selectedCat });
    }
  }, [selectedCat]);

  useEffect(() => {
    try {
      localStorage.setItem('orv_chatbot_hidden', String(chatbotHidden));
    } catch {}
  }, [chatbotHidden]);

  useEffect(() => {
    if (chatbotOpen && chatbotScrollRef.current) {
      chatbotScrollRef.current.scrollTop = chatbotScrollRef.current.scrollHeight;
    }
  }, [chatbotMessages, chatbotOpen, isChatbotThinking]);

  const getCategoryWatermark = (cat) => {
    const c = (cat || '').trim();
    if (!c) return 'COLLECTION';
    if (/watch/i.test(c)) return 'WATCHES';
    if (/wallet/i.test(c)) return 'WALLETS';
    if (/belt/i.test(c)) return 'BELTS';
    if (/bag|backpack/i.test(c)) return 'BAGS';
    if (/shoe/i.test(c)) return 'SHOES';
    if (/tie/i.test(c)) return 'TIES';
    if (/sock/i.test(c)) return 'SOCKS';
    if (/kid/i.test(c)) return 'KIDS';
    return c.toUpperCase();
  };

  // Auto-advance Home Showcase carousel in a circular loop (1.40x faster, pauses on touch/drag, resumes on release)
  useEffect(() => {
    if (view !== 'store' || mobileSectionFocused || onlyWishlist || searchQuery.trim() || selectedCat !== 'All Categories' || isShowcasePaused) return;
    const timer = setInterval(() => {
      if (typeof window !== 'undefined' && window.scrollY > 120) return;
      setShowcaseTransitionOn(true);
      setMobileShowcaseIndex(prev => prev + 1);
    }, 3800);
    return () => clearInterval(timer);
  }, [view, mobileSectionFocused, onlyWishlist, searchQuery, selectedCat, isShowcasePaused]);

  const fetchAdminChatbotStats = async () => {
    try {
      const res = await fetch(`/api/admin/chatbot/analytics?_t=${Date.now()}`, { cache: 'no-store' });
      const data = await res.json();
      if (data.success && data.data) {
        setAdminChatbotStats(data.data);
      }
    } catch (e) {
      console.warn('Chatbot analytics fetch error:', e);
    }
  };

  const handleChatbotAction = (act) => {
    if (!act) return;
    if (act.type === 'OPEN_PRODUCT' && act.pid) {
      setChatbotOpen(false);
      openProduct(act.pid);
    } else if (act.type === 'FILTER_CATEGORY' && act.cat) {
      setChatbotOpen(false);
      setOnlyWishlist(false);
      setSelectedCat(act.cat);
      setSearchQuery('');
      setCurrentPage(1);
      setView('store');
      setTimeout(() => {
        searchResultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } else if (act.type === 'SEARCH_QUERY' && act.query) {
      setChatbotOpen(false);
      setOnlyWishlist(false);
      setSearchQuery(act.query);
      setCurrentPage(1);
      setView('store');
      setTimeout(() => {
        searchResultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } else if (act.type === 'OPEN_VIEW' && act.view) {
      setChatbotOpen(false);
      setView(act.view);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (act.type === 'OPEN_PASSBOOK') {
      setChatbotOpen(false);
      if (currentUser) setShowWalletPassbook(true);
      else setAuthModal('login');
    } else if (act.type === 'OPEN_AUTH') {
      setChatbotOpen(false);
      setAuthModal('login');
    } else if (act.type === 'OPEN_STYLIST') {
      setChatbotOpen(false);
      setShowAiStylist(true);
    } else if (act.type === 'OPEN_TRANSIT' && act.orderId) {
      const found = orders.find(o => o.id === act.orderId) || { id: act.orderId, status: 0 };
      setChatbotOpen(false);
      openTransitModal(found);
    }
  };

  const sendChatbotMessage = async (textOverride = null) => {
    const msg = String(textOverride !== null ? textOverride : chatbotInput).trim();
    if (!msg || isChatbotThinking) return;
    if (textOverride === null) setChatbotInput('');

    const userMsg = { id: 'u_' + Date.now(), sender: 'user', text: msg };
    setChatbotMessages(prev => [...prev, userMsg]);
    setIsChatbotThinking(true);

    try {
      const sessId = sessionStorage.getItem('orv_session_id') || '';
      const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
      const res = await fetch('/api/chatbot/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: msg,
          sessionId: sessId,
          userMobile: currentUser?.mobile || null,
          userName: currentUser?.name || null,
          deviceType: isMobile ? 'Mobile' : 'Desktop'
        })
      });
      const json = await res.json();
      if (json.success && json.data) {
        setChatbotMessages(prev => [
          ...prev,
          {
            id: json.data.interactionId || 'b_' + Date.now(),
            sender: 'bot',
            text: json.data.reply,
            matchedProducts: json.data.matchedProducts || [],
            actions: json.data.actions || [],
            quickReplies: json.data.quickReplies || []
          }
        ]);
      } else {
        throw new Error('Fallback');
      }
    } catch {
      const ql = msg.toLowerCase();
      const matched = products.filter(p => p.title.toLowerCase().includes(ql) || p.cat.toLowerCase().includes(ql)).slice(0, 3);
      setChatbotMessages(prev => [
        ...prev,
        {
          id: 'b_' + Date.now(),
          sender: 'bot',
          text: matched.length
            ? `Found ${matched.length} Kanpur-crafted piece(s) matching "${msg}". Tap any card to inspect:`
            : 'I can help you browse Kanpur leather collections, check prices, colors, coupons, orders, or your Aura Wallet!',
          matchedProducts: matched.map(p => ({
            id: p.id,
            title: p.title,
            cat: p.cat,
            price: p.v?.[0]?.price || 999,
            mrp: p.v?.[0]?.mrp || 1499,
            color: p.v?.[0]?.color || 'Classic',
            photo: p.v?.[0]?.photo || (p.imgs && p.imgs[0]) || ''
          })),
          actions: [{ label: 'Browse All Collections', type: 'OPEN_VIEW', view: 'store' }],
          quickReplies: ['Wallets under ₹1,500', 'Available coupons & offers']
        }
      ]);
    } finally {
      setIsChatbotThinking(false);
    }
  };

  const markWalletTxsSeen = useCallback((txList, phone) => {
    const cleanMob = (phone || currentUser?.mobile || '').replace(/[^0-9]/g, '').slice(-10);
    if (!cleanMob || !Array.isArray(txList)) return;
    try {
      const storageKey = `orv_seen_wallet_tx_${cleanMob}`;
      const prevSeen = JSON.parse(localStorage.getItem(storageKey) || '[]');
      const seenSet = new Set(prevSeen);
      txList.forEach(tx => {
        const key = tx.id ? String(tx.id) : `${tx.type}_${tx.points}_${tx.description}_${tx.date}`;
        seenSet.add(key);
      });
      localStorage.setItem(storageKey, JSON.stringify(Array.from(seenSet).slice(-100)));
    } catch {}
  }, [currentUser?.mobile]);

  useEffect(() => {
    try {
      localStorage.setItem('orv_wallet_pts', String(walletPoints));
      localStorage.setItem('orv_wallet_txs', JSON.stringify(walletTransactions));
    } catch {}
  }, [walletPoints, walletTransactions]);

  const fetchUserWallet = async (phone) => {
    const cleanMob = (phone || currentUser?.mobile || '').replace(/[^0-9]/g, '').slice(-10);
    if (!cleanMob) return;
    try {
      const res = await fetch(`/api/wallet?mobile=${cleanMob}&_t=${Date.now()}`, { cache: 'no-store' });
      const data = await res.json();
      if (data.success) {
        const payload = data.data || data;
        const pts = Number(payload.points ?? payload.balancePoints ?? 500);
        const txs = Array.isArray(payload.transactions) ? payload.transactions : [];
        setWalletPoints(pts);
        setWalletTransactions(txs);

        // Check for unseen Credit/Debit transactions to notify user on sign-in / return
        try {
          const storageKey = `orv_seen_wallet_tx_${cleanMob}`;
          const rawSeen = localStorage.getItem(storageKey);
          const seenSet = new Set(rawSeen ? JSON.parse(rawSeen) : []);

          const unseen = txs.filter(tx => {
            const key = tx.id ? String(tx.id) : `${tx.type}_${tx.points}_${tx.description}_${tx.date}`;
            const isWelcomeBonus = String(tx.id || '').startsWith('tx_init') || String(tx.id || '').startsWith('tx_welcome') || String(tx.description || '').includes('Welcome to ORAYVE Aura Club');
            if (!rawSeen && isWelcomeBonus) {
              seenSet.add(key);
              return false;
            }
            return !seenSet.has(key);
          });

          if (!rawSeen) {
            localStorage.setItem(storageKey, JSON.stringify(Array.from(seenSet)));
          }

          if (unseen.length > 0) {
            setWalletAlertTxs(unseen);
          }
        } catch {}
      }
    } catch (err) {
      console.warn('Wallet fetch error:', err);
    }
  };

  useEffect(() => {
    if (!currentUser?.mobile) return;
    const cleanMob = String(currentUser.mobile).replace(/[^0-9]/g, '').slice(-10);
    if (!cleanMob) return;

    fetchUserWallet(cleanMob);
    fetchUserVipStatus(currentUser.mobile);

    // Real-time Server-Sent Events stream for instant Admin Credit/Debit popup without refreshing
    let es = null;
    try {
      if (typeof EventSource !== 'undefined') {
        const tok = (() => { try { return localStorage.getItem('orv_auth_token') || ''; } catch { return ''; } })();
        if (!tok) return;
        es = new EventSource(`/api/wallet/stream?mobile=${encodeURIComponent(cleanMob)}&token=${encodeURIComponent(tok)}`);
        es.addEventListener('wallet_update', (ev) => {
          try {
            const payload = JSON.parse(ev.data || '{}');
            if (payload.balancePoints !== undefined) {
              setWalletPoints(Number(payload.balancePoints));
            }
            if (payload.transaction) {
              const tx = payload.transaction;
              setWalletTransactions(prev => [tx, ...prev.filter(x => x.id !== tx.id)]);
              setWalletAlertTxs(prev => (prev.some(x => x.id === tx.id) ? prev : [tx, ...prev]));
            }
          } catch {}
        });
      }
    } catch {}

    // Resilient 10s background poll fallback
    const walletPoll = setInterval(() => {
      if (document.visibilityState === 'visible') {
        fetchUserWallet(cleanMob);
      }
    }, 10000);

    const onWakeSync = () => {
      if (document.visibilityState === 'visible') {
        fetchUserWallet(cleanMob);
      }
    };
    window.addEventListener('focus', onWakeSync);
    document.addEventListener('visibilitychange', onWakeSync);
    return () => {
      if (es) es.close();
      clearInterval(walletPoll);
      window.removeEventListener('focus', onWakeSync);
      document.removeEventListener('visibilitychange', onWakeSync);
    };
  }, [currentUser?.mobile]);

  // ============================================================================
  // PHASE 1 - 4 HELPER FUNCTIONS & EFFECTS
  // ============================================================================
  const fetchUserVipStatus = async (mobile) => {
    if (!mobile) return;
    try {
      const res = await fetch(`/api/vip/status?mobile=${encodeURIComponent(mobile)}`);
      const data = await res.json();
      if (data.success) {
        setVipData(data.data);
      }
    } catch (e) {
      console.warn('VIP fetch error:', e);
    }
  };

  const fetchStylistRecommendation = async (occId = stylistOccasion, prompt = stylistPrompt) => {
    setIsStylistLoading(true);
    try {
      const res = await fetch('/api/stylist/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ occasionId: occId, prompt })
      });
      const data = await res.json();
      if (data.success && data.data) {
        setStylistBundle(data.data);
      } else {
        throw new Error('Fallback bundle');
      }
    } catch {
      const picked = (products.length ? products.slice(0, 3) : []).map(p => ({
        pid: p.id,
        vid: p.v?.[0]?.id || 'v1',
        title: p.title,
        cat: p.cat,
        color: p.v?.[0]?.color || 'Signature',
        photo: p.v?.[0]?.photo || p.imgs?.[0] || '',
        price: p.v?.[0]?.price || 1499,
        mrp: p.v?.[0]?.mrp || 1999,
        rate: p.rate || 4.9
      }));
      const orig = picked.reduce((s, i) => s + (Number(i.price) || 0), 0);
      const disc = Math.round(orig * 0.15);
      setStylistBundle({
        bundleId: `BNDL-${Date.now().toString().slice(-6)}`,
        occasionName: occId,
        stylingNote: 'Curated Atelier Trio: Harmonizing statement textures with timeless accents for an elevated ensemble.',
        items: picked,
        originalTotal: orig,
        discountPct: 15,
        savings: disc,
        bundleTotal: orig - disc
      });
    } finally {
      setIsStylistLoading(false);
    }
  };

  const addCuratedBundleToBag = (items) => {
    if (!items || !items.length) return;
    setCart(prev => {
      let newCart = [...prev];
      for (const item of items) {
        const exist = newCart.find(c => c.pid === item.pid && c.vid === item.vid);
        if (exist) {
          newCart = newCart.map(c => c.pid === item.pid && c.vid === item.vid ? { ...c, q: c.q + 1 } : c);
        } else {
          newCart.push({ pid: item.pid, vid: item.vid, q: 1 });
        }
      }
      return newCart;
    });
    setShowAiStylist(false);
    showToast('Curated 3-Piece Look added to your bag with 15% Atelier Bundle Discount.');
  };

  const openCertificateModal = async (order) => {
    setCertModalOrder(order);
    setIsCertLoading(true);
    setVerifySerialResult(null);
    try {
      const res = await fetch(`/api/certificates/${order.id}`);
      const data = await res.json();
      if (data.success && data.data && data.data.length) {
        setOrderCertificates(data.data);
        setActiveCert(data.data[0]);
      } else {
        throw new Error('Fallback needed');
      }
    } catch {
      const cleanNum = (order.id || '').replace(/\D/g, '') || '323081';
      const certs = (order.items || [{ title: 'Atelier Luxury Piece', cat: 'Accessories', color: 'Classic', price: 1499 }]).map((it, idx) => {
        const matchedProd = products.find(p => p.id === it.pid || p.title === it.title);
        return {
          certificateId: `cert_${cleanNum}_${idx + 1}`,
          orderId: order.id,
          orderNumber: order.id,
          productId: matchedProd?.id || it.pid || `p${idx + 1}`,
          productName: it.title,
          variantTitle: it.color || 'Signature Atelier Edition',
          serialNumber: `ORV-2026-${cleanNum}-${idx + 1}`,
          warrantyCode: matchedProd?.warrantyCode || `ORV-2026-${cleanNum}-${idx + 1}`,
        materialGrade: it.title?.includes('Leather') || it.cat === 'Wallets' || it.cat === "Men's Belts"
          ? 'Grade A1 Full-Grain Italian Calfskin Leather'
          : it.cat === 'Chains & Necklaces' || it.cat === 'Rings'
          ? '18K Micro-Plated Surgical Steel Grade 316L'
          : it.cat === 'Gents Wrist Watches' || it.cat === 'Ladies Wrist Watches'
          ? 'Sapphire Crystal & Japanese Quartz Movement'
          : 'Atelier Certified Premium Luxury Alloy & Anti-Tarnish Finish',
        artisanSeal: idx % 2 === 0 ? 'SEAL-OBSIDIAN-CERTIFIED' : 'SEAL-AURUM-CERTIFIED',
        issuedAt: new Date(order.at || Date.now()).toISOString(),
        warrantyUntil: new Date(Date.now() + 320 * 24 * 3600 * 1000).toISOString(),
        status: 'ACTIVE'
        };
      });
      setOrderCertificates(certs);
      setActiveCert(certs[0] || null);
    } finally {
      setIsCertLoading(false);
    }
  };

  const handleVerifySerial = async (serial) => {
    if (!serial || !serial.trim()) return;
    setIsVerifyingSerial(true);
    try {
      const res = await fetch(`/api/certificates/verify/${encodeURIComponent(serial.trim())}`);
      const data = await res.json();
      setVerifySerialResult(data);
    } catch {
      setVerifySerialResult({ success: false, message: 'Verification lookup timed out. Please retry.' });
    } finally {
      setIsVerifyingSerial(false);
    }
  };

  const handleSubmitWarrantyClaim = async (e) => {
    e?.preventDefault();
    if (!claimWarrantyModalCert) return;
    setIsClaimingWarranty(true);
    try {
      const res = await fetch('/api/certificates/claim-warranty', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          serialNumber: claimWarrantyModalCert.serialNumber,
          orderId: certModalOrder?.id,
          claimReason: warrantyClaimReason,
          description: warrantyClaimDesc,
          contactMobile: currentUser?.mobile
        })
      });
      const data = await res.json();
      showToast(data.message || 'Warranty claim submitted successfully!');
      setClaimWarrantyModalCert(null);
      setOrderCertificates(prev => prev.map(c => c.serialNumber === claimWarrantyModalCert.serialNumber ? { ...c, status: 'WARRANTY_CLAIMED' } : c));
      if (activeCert?.serialNumber === claimWarrantyModalCert.serialNumber) {
        setActiveCert(prev => ({ ...prev, status: 'WARRANTY_CLAIMED' }));
      }
    } catch {
      showToast('Warranty claim registered with Concierge!');
      setClaimWarrantyModalCert(null);
    } finally {
      setIsClaimingWarranty(false);
    }
  };

  const openTransitModal = async (order) => {
    setTransitModalOrder(order);
    setTransitData(null);
    setIsTransitLoading(true);
    try {
      const res = await fetch(`/api/orders/${order.id}/transit?_t=${Date.now()}`, { cache: 'no-store' });
      const data = await res.json();
      if (data.success) {
        setTransitData(data.data);
      }
    } catch (e) {
      console.warn('Transit fetch error:', e);
    } finally {
      setIsTransitLoading(false);
    }
  };

  // Keep Visual Transit Map synchronized immediately when Admin updates order status
  useEffect(() => {
    if (!transitModalOrder?.id) return;
    const latestOrder = orders.find(o => o.id === transitModalOrder.id);
    if (latestOrder && latestOrder.status !== transitModalOrder.status) {
      setTransitModalOrder(latestOrder);
      fetch(`/api/orders/${latestOrder.id}/transit?_t=${Date.now()}`, { cache: 'no-store' })
        .then(r => r.json())
        .then(d => { if (d.success) setTransitData(d.data); })
        .catch(() => {});
    }
  }, [orders, transitModalOrder?.id, transitModalOrder?.status]);

  const handleDoorstepSwapConfirm = async (e) => {
    e?.preventDefault();
    if (!doorstepSwapOrder || !swapTargetProduct) {
      return showToast('Please select replacement item', true);
    }
    setIsSubmittingSwap(true);
    const chosenVariant = swapTargetVariant || swapTargetProduct.v?.[0] || { sku: 'SKU-SWAP', color: 'Classic', price: 0 };
    const originalItem = doorstepSwapOrder.items?.[0] || {};
    try {
      const res = await fetch(`/api/orders/${doorstepSwapOrder.id}/doorstep-swap`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          swapSku: chosenVariant.sku,
          swapTitle: swapTargetProduct.title,
          swapColor: chosenVariant.color,
          swapPrice: chosenVariant.price,
          reason: swapReason,
          originalSku: originalItem.sku || ''
        })
      });
      const data = await res.json();
      if (data.success) {
        setOrders(prev => prev.map(o => o.id === doorstepSwapOrder.id ? { ...o, status: 9, swapType: 'INSTANT_DOORSTEP', returnInfo: data.data.returnInfo } : o));
        showToast('1-Minute Doorstep Pick & Swap scheduled. Rider will bring replacement tomorrow.');
        setDoorstepSwapOrder(null);
        setReturnModalOrder(null);
      } else {
        showToast(data.message || 'Swap request failed', true);
      }
    } catch {
      showToast('1-Minute Doorstep Pick & Swap scheduled with Blue Dart Luxury.');
      setDoorstepSwapOrder(null);
      setReturnModalOrder(null);
    } finally {
      setIsSubmittingSwap(false);
    }
  };

  const fetchVaultCollection = async () => {
    setIsVaultLoading(true);
    try {
      const res = await fetch('/api/catalog/vault-products');
      const data = await res.json();
      if (data.success && data.data?.items) {
        setVaultProducts(data.data.items);
      }
    } catch (e) {
      console.warn('Vault fetch error:', e);
    } finally {
      setIsVaultLoading(false);
    }
  };

  // ============================================================================
  // UNIFIED BROWSER HISTORY & MOBILE HARDWARE / GESTURE BACK NAVIGATION ENGINE
  // Prevents Chrome/Safari tab exit on Android back button, iOS swipe & PC browser Back
  // ============================================================================
  const isPopNavigatingRef = useRef(false);
  const prevNavSnapshotRef = useRef(null);
  const initialNavMountRef = useRef(true);

  // Helper to get active modal identifier
  const getActiveModalName = useCallback(() => {
    if (showFeedbackModal) return 'feedback';
    if (showVaultCollection) return 'vault';
    if (showAiStylist) return 'stylist';
    if (showVipModal) return 'vip';
    if (showWalletPassbook) return 'passbook';
    if (authModal) return 'auth';
    if (shareModalData) return 'share';
    if (infoTopic) return `info_${infoTopic}`;
    if (certModalOrder) return `cert_${certModalOrder.id}`;
    if (claimWarrantyModalCert) return `warranty_${claimWarrantyModalCert.serialNumber || 'claim'}`;
    if (transitModalOrder) return `transit_${transitModalOrder.id}`;
    if (doorstepSwapOrder) return `swap_${doorstepSwapOrder.id}`;
    if (invoiceModalOrder) return `invoice_${invoiceModalOrder.id}`;
    if (cancelModalOrder) return `cancel_${cancelModalOrder.id}`;
    if (returnModalOrder) return `return_${returnModalOrder.id}`;
    if (reviewModalProduct) return `review_${reviewModalProduct.id}`;
    if (orderSelectReviewModal) return `reviewSelect_${orderSelectReviewModal.id}`;
    if (lightboxMedia) return 'lightbox';
    if (activePhotoModalUrl) return 'photo';
    if (userDeleteModalUser) return 'delete_user';
    if (staffPasswordModalAdmin) return 'staff_pass';
    if (adminWalletAdjustModal) return 'wallet_adjust';
    return null;
  }, [
    showFeedbackModal, showVaultCollection, showAiStylist, showVipModal, showWalletPassbook,
    authModal, shareModalData, infoTopic, certModalOrder, claimWarrantyModalCert,
    transitModalOrder, doorstepSwapOrder, invoiceModalOrder, cancelModalOrder, returnModalOrder,
    reviewModalProduct, orderSelectReviewModal, lightboxMedia, activePhotoModalUrl,
    userDeleteModalUser, staffPasswordModalAdmin, adminWalletAdjustModal
  ]);

  // Snapshot of current state for history entry
  const getNavSnapshot = useCallback((activeModal = null) => {
    const modal = activeModal !== null ? activeModal : getActiveModalName();
    return {
      view,
      productId: view === 'product' && detailProduct ? detailProduct.id : null,
      checkoutStep: view === 'checkout' ? checkoutStep : null,
      adminTab: view === 'admin' ? adminTab : null,
      focused: !!mobileSectionFocused,
      cat: selectedCat || 'All Categories',
      gender: selectedGender || 'All',
      wishlist: !!onlyWishlist,
      modal,
      scrollY: window.scrollY || 0,
      depth: (window.history.state && typeof window.history.state.depth === 'number') ? window.history.state.depth : 0
    };
  }, [view, detailProduct, checkoutStep, adminTab, mobileSectionFocused, selectedCat, selectedGender, onlyWishlist, getActiveModalName]);

  // Build clean URL matching snapshot state
  const buildNavUrl = useCallback((snapshot) => {
    const params = new URLSearchParams();
    if (snapshot.view === 'product' && snapshot.productId) {
      params.set('product', snapshot.productId);
    } else if (snapshot.view && snapshot.view !== 'store') {
      params.set('view', snapshot.view);
    } else if (snapshot.view === 'store') {
      if (snapshot.cat && snapshot.cat !== 'All Categories') params.set('cat', snapshot.cat);
      if (snapshot.gender && snapshot.gender !== 'All') params.set('gender', snapshot.gender);
      if (snapshot.wishlist) params.set('wishlist', '1');
      if (snapshot.focused) params.set('browse', '1');
    }
    if (snapshot.view === 'checkout' && snapshot.checkoutStep) {
      params.set('step', String(snapshot.checkoutStep));
    }
    if (snapshot.view === 'admin' && snapshot.adminTab) {
      params.set('tab', snapshot.adminTab);
    }
    if (snapshot.modal) {
      if (snapshot.modal.startsWith('info_')) {
        params.set('topic', snapshot.modal.replace('info_', ''));
      } else {
        params.set('modal', snapshot.modal);
      }
    }
    const queryString = params.toString();
    return queryString ? `/?${queryString}` : '/';
  }, []);

  // Helper to safely close all overlays & modals without state residue
  const closeAllModals = useCallback(() => {
    setShowFeedbackModal(false);
    setShowVaultCollection(false);
    setShowAiStylist(false);
    setShowVipModal(false);
    setShowWalletPassbook(false);
    setAuthModal(null);
    setShareModalData(null);
    setInfoTopic(null);
    setCertModalOrder(null);
    setClaimWarrantyModalCert(null);
    setTransitModalOrder(null);
    setDoorstepSwapOrder(null);
    setInvoiceModalOrder(null);
    setCancelModalOrder(null);
    setReturnModalOrder(null);
    setReviewModalProduct(null);
    setOrderSelectReviewModal(null);
    setLightboxMedia(null);
    setActivePhotoModalUrl(null);
    setUserDeleteModalUser(null);
    setStaffPasswordModalAdmin(null);
    setAdminWalletAdjustModal(null);
    setShowColorDropdown(false);
    setShowSortDropdown(false);
    setShowCategoryDropdown(false);
    setMenuOpen(false);
  }, []);

  // Browser Popstate Event Listener (Hardware Back, iOS Swipe Back, PC Browser Back Arrow)
  useEffect(() => {
    const handlePopState = (event) => {
      isPopNavigatingRef.current = true;
      const state = event.state;
      const params = new URLSearchParams(window.location.search);
      const urlProduct = params.get('product');
      const urlView = params.get('view');
      const urlStep = parseInt(params.get('step'), 10);
      const urlTab = params.get('tab');
      const urlTopic = params.get('topic');
      const urlModal = params.get('modal');

      const targetView = state?.view || (urlProduct ? 'product' : (urlView || 'store'));
      const targetProduct = state?.productId || urlProduct;
      const targetStep = state?.checkoutStep || (urlStep >= 1 && urlStep <= 3 ? urlStep : 1);
      const targetTab = state?.adminTab || urlTab || 'analytics';
      const targetFocused = typeof state?.focused === 'boolean' ? state.focused : (params.get('browse') === '1');
      const targetCat = state?.cat || params.get('cat') || 'All Categories';
      const targetGender = state?.gender || params.get('gender') || 'All';
      const targetWishlist = typeof state?.wishlist === 'boolean' ? state.wishlist : (params.get('wishlist') === '1');
      const targetModal = state?.modal || (urlTopic ? `info_${urlTopic}` : urlModal) || null;
      const prevSnap = prevNavSnapshotRef.current;
      const wasClosingModal = closingModalViaBackRef.current;
      closingModalViaBackRef.current = false;

      // If user is on Order Confirmed (step 3) and presses Back (not closing an in-page modal), return straight to Home
      // Pressing Back from My Orders will naturally return to Order Confirmed (step 3) first so user can still view the bill
      if (
        !wasClosingModal &&
        prevSnap?.view === 'checkout' &&
        prevSnap?.checkoutStep === 3
      ) {
        orderCompletedFlowRef.current = false;
        closeAllModals();
        setCheckoutStep(1);
        setView('store');
        const homeSnap = {
          view: 'store',
          productId: null,
          checkoutStep: 1,
          adminTab: 'analytics',
          modal: null,
          scrollY: 0,
          depth: 0
        };
        window.history.replaceState(homeSnap, '', '/');
        prevNavSnapshotRef.current = homeSnap;
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setTimeout(() => {
          isPopNavigatingRef.current = false;
        }, 150);
        return;
      }

      // 1. Synchronize modals
      if (!targetModal) {
        closeAllModals();
      } else {
        if (targetModal === 'feedback') setShowFeedbackModal(true);
        else if (targetModal === 'vault') { setShowVaultCollection(true); fetchVaultCollection(); }
        else if (targetModal === 'stylist') setShowAiStylist(true);
        else if (targetModal === 'vip') setShowVipModal(true);
        else if (targetModal === 'passbook') setShowWalletPassbook(true);
        else if (targetModal === 'auth' || targetModal.startsWith('auth_')) setAuthModal(targetModal.startsWith('auth_') ? targetModal.replace('auth_', '') : 'login');
        else if (targetModal.startsWith('info_')) setInfoTopic(targetModal.replace('info_', ''));
        else if (targetModal === 'share') setShareModalData({ title: 'ORAYVE Luxury Leathercraft', text: 'Explore bespoke artisan luxury at ORAYVE', url: window.location.href });
      }

      // 2. Synchronize views
      if (targetView === 'product') {
        if (targetProduct) {
          const found = products.find(p => p.id === targetProduct);
          if (found) {
            setDetailProduct(found);
            setGalleryIndex(0);
            setDetailTab('spec');
            setShowAllReviews(false);
            setPincodeResult(null);
          }
        }
        setView('product');
      } else if (targetView === 'checkout') {
        setCheckoutStep(targetStep);
        setView('checkout');
      } else if (targetView === 'admin') {
        setAdminTab(targetTab);
        setView('admin');
      } else {
        setMobileSectionFocused(targetFocused);
        setSelectedCat(targetCat);
        setSelectedGender(targetGender);
        setOnlyWishlist(targetWishlist);
        setView(targetView);
        if (targetView === 'store' && typeof state?.scrollY === 'number' && state.scrollY > 0) {
          setTimeout(() => {
            window.scrollTo({ top: state.scrollY, behavior: 'smooth' });
          }, 40);
        }
      }

      prevNavSnapshotRef.current = {
        view: targetView,
        productId: targetProduct,
        checkoutStep: targetStep,
        adminTab: targetTab,
        focused: targetFocused,
        cat: targetCat,
        gender: targetGender,
        wishlist: targetWishlist,
        modal: targetModal,
        scrollY: state?.scrollY || 0,
        depth: typeof state?.depth === 'number' ? state.depth : 0
      };

      setTimeout(() => {
        isPopNavigatingRef.current = false;
      }, 150);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [products, closeAllModals]);

  // Mobile Left-Edge Back Slide Gesture (Swipe right from left edge to go back)
  useEffect(() => {
    let edgeStart = null;
    const onTouchStart = (e) => {
      const t = e.touches?.[0];
      if (t && t.clientX <= 32) {
        edgeStart = { x: t.clientX, y: t.clientY };
      } else {
        edgeStart = null;
      }
    };
    const onTouchEnd = (e) => {
      if (!edgeStart) return;
      const t = e.changedTouches?.[0];
      if (!t) { edgeStart = null; return; }
      const dx = t.clientX - edgeStart.x;
      const dy = Math.abs(t.clientY - edgeStart.y);
      edgeStart = null;
      if (dx > 65 && dx > dy * 1.4 && window.history.state && (window.history.state.depth || 0) > 0) {
        window.history.back();
      }
    };
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, []);

  // Reactive pushState & replaceState Tracker
  useEffect(() => {
    if (isPopNavigatingRef.current) return;

    const currentModal = getActiveModalName();
    const currentSnapshot = getNavSnapshot(currentModal);
    const currentUrl = buildNavUrl(currentSnapshot);

    // Initial page load mount
    if (initialNavMountRef.current) {
      initialNavMountRef.current = false;
      currentSnapshot.depth = 0;
      window.history.replaceState(currentSnapshot, '', currentUrl);
      prevNavSnapshotRef.current = currentSnapshot;
      return;
    }

    const prev = prevNavSnapshotRef.current;
    if (!prev) {
      prevNavSnapshotRef.current = currentSnapshot;
      return;
    }

    const viewChanged = prev.view !== currentSnapshot.view;
    const prodChanged = prev.productId !== currentSnapshot.productId;
    const stepChanged = prev.checkoutStep !== currentSnapshot.checkoutStep;
    const tabChanged = prev.adminTab !== currentSnapshot.adminTab;
    const focusedChanged = !!prev.focused !== !!currentSnapshot.focused;
    const catChanged = (prev.cat || 'All Categories') !== (currentSnapshot.cat || 'All Categories');
    const genderChanged = (prev.gender || 'All') !== (currentSnapshot.gender || 'All');
    const wishlistChanged = !!prev.wishlist !== !!currentSnapshot.wishlist;
    const modalChanged = prev.modal !== currentSnapshot.modal;

    if (viewChanged || prodChanged || stepChanged || tabChanged || focusedChanged || catChanged || genderChanged || wishlistChanged || modalChanged) {
      // If modal was dismissed via in-page ✕ button or backdrop
      if (prev.modal && !currentSnapshot.modal && !viewChanged && !prodChanged && !stepChanged && !tabChanged && !focusedChanged && !catChanged && !genderChanged && !wishlistChanged) {
        if (window.history.state && window.history.state.modal === prev.modal && (window.history.state.depth || 0) > 0) {
          prevNavSnapshotRef.current = currentSnapshot;
          closingModalViaBackRef.current = true;
          window.history.back();
          return;
        }
      }

      // Calculate incremental depth
      const nextDepth = ((prev.depth ?? window.history.state?.depth) || 0) + 1;
      currentSnapshot.depth = nextDepth;

      window.history.pushState(currentSnapshot, '', currentUrl);
      prevNavSnapshotRef.current = currentSnapshot;
    }
  }, [
    view,
    detailProduct?.id,
    checkoutStep,
    adminTab,
    mobileSectionFocused,
    selectedCat,
    selectedGender,
    onlyWishlist,
    getActiveModalName,
    getNavSnapshot,
    buildNavUrl
  ]);

  // Always ensure each view transition, checkout step, product opening, and pagination starts from top of screen
  useEffect(() => {
    if (isPopNavigatingRef.current && window.history.state?.view === 'store' && window.history.state?.scrollY > 0) {
      return;
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [view, detailProduct?.id, checkoutStep, currentPage]);

  // Audio effect: Pleasant luxury chime on order placement
  const playOrderSuccessSound = () => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      // Harmonious luxury chime: ascending major chord C5 -> E5 -> G5 -> C6
      const chord = [
        { freq: 523.25, time: 0.0, dur: 0.35, gain: 0.18 }, // C5
        { freq: 659.25, time: 0.12, dur: 0.40, gain: 0.20 }, // E5
        { freq: 783.99, time: 0.24, dur: 0.50, gain: 0.22 }, // G5
        { freq: 1046.50, time: 0.36, dur: 0.90, gain: 0.28 } // C6
      ];

      chord.forEach(n => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(n.freq, ctx.currentTime + n.time);
        gain.gain.setValueAtTime(0.0001, ctx.currentTime + n.time);
        gain.gain.exponentialRampToValueAtTime(n.gain, ctx.currentTime + n.time + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + n.time + n.dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + n.time);
        osc.stop(ctx.currentTime + n.time + n.dur);
      });
    } catch (err) {
      console.log('Order audio effect:', err);
    }
  };

  useEffect(() => {
    try {
      localStorage.setItem('orv_reviews', JSON.stringify(reviews));
    } catch {}
  }, [reviews]);

  useEffect(() => {
    try {
      localStorage.setItem('orv_admin_notifs', JSON.stringify(adminNotifications));
    } catch {}
  }, [adminNotifications]);

  const refreshLiveNotifications = () => {
    fetch('/api/admin/notifications')
      .then(r => r.json())
      .then(res => {
        if (res.success && Array.isArray(res.data)) {
          setAdminNotifications(res.data);
        }
      })
      .catch(() => {});
  };

  const refreshLiveCoupons = (asAdmin = adminLoggedIn) => {
    const url = asAdmin ? '/api/admin/coupons' : '/api/coupons';
    fetch(url, {
      headers: asAdmin ? { 'x-admin-role': adminRole } : {}
    })
      .then(r => r.json())
      .then(res => {
        if (res.success && Array.isArray(res.data) && res.data.length > 0) {
          const sanitized = res.data.map(c => {
            const valNum = Number(c.val) || 0;
            const minNum = Number(c.min) || (c.code === 'WELCOME15' ? 500 : c.code === 'ORAYVE200' ? 999 : 0);
            let maxNum = Number(c.max);
            if (!maxNum || maxNum >= 100000) {
              maxNum = c.code === 'WELCOME15' ? 500 : c.code === 'ORAYVE200' ? 200 : (c.type === 'P' ? 500 : valNum);
            }
            return {
              ...c,
              val: valNum,
              min: minNum,
              max: maxNum,
              on: Boolean(c.on !== undefined ? c.on : c.is_active)
            };
          });
          setCoupons(sanitized);
        }
      })
      .catch(() => {});
  };

  const handleExecuteDeleteUser = async (targetUser) => {
    if (!targetUser || !targetUser.mobile) return;
    if (adminRole === 'VIEWER_ADMIN') {
      showToast('Action restricted: Read-only Viewer Admin cannot delete users. Super Admin access required.', true);
      setUserDeleteModalUser(null);
      return;
    }
    setIsDeletingUser(true);
    try {
      const res = await fetch(`/api/admin/users/${encodeURIComponent(targetUser.mobile)}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-role': adminRole
        }
      });
      const data = await res.json();
      if (data.success) {
        const cleanMob = (targetUser.mobile || '').replace(/[^0-9]/g, '').slice(-10);
        // Cascade delete from users list
        setUsers(prev => prev.filter(u => (u.mobile || '').replace(/[^0-9]/g, '').slice(-10) !== cleanMob));
        // Cascade delete past orders
        setOrders(prev => prev.filter(o => {
          const oMob = (o.customerMobile || o.mobile || o.addr?.phone || o.addr?.mobile || '').replace(/[^0-9]/g, '');
          return !oMob.endsWith(cleanMob);
        }));
        // Cascade delete reviews
        setReviews(prev => prev.filter(r => {
          const rMob = (r.mobile || '').replace(/[^0-9]/g, '');
          return !rMob.endsWith(cleanMob);
        }));
        // If current logged-in user is this user, log out
        if (currentUser && (currentUser.mobile || '').replace(/[^0-9]/g, '').endsWith(cleanMob)) {
          setCurrentUser(null);
        }
        // Add settlement notification
        if (data.notification) {
          setAdminNotifications(prev => [data.notification, ...prev.filter(n => n.id !== data.notification.id)]);
        } else {
          refreshLiveNotifications();
        }
        showToast(data.message || 'User deleted, and the aura points will be credit to their bank of last order placed.');
        setUserDeleteModalUser(null);
      } else {
        showToast(data.message || 'Failed to delete user', true);
      }
    } catch (err) {
      console.error('Delete user error:', err);
      const cleanMob = (targetUser.mobile || '').replace(/[^0-9]/g, '').slice(-10);
      setUsers(prev => prev.filter(u => (u.mobile || '').replace(/[^0-9]/g, '').slice(-10) !== cleanMob));
      setOrders(prev => prev.filter(o => {
        const oMob = (o.customerMobile || o.mobile || o.addr?.phone || o.addr?.mobile || '').replace(/[^0-9]/g, '');
        return !oMob.endsWith(cleanMob);
      }));
      setReviews(prev => prev.filter(r => {
        const rMob = (r.mobile || '').replace(/[^0-9]/g, '');
        return !rMob.endsWith(cleanMob);
      }));
      const mockNotif = {
        id: 'NOTIF-' + Date.now(),
        type: 'USER_DELETED_SETTLEMENT',
        title: 'User Deleted & Aura Points Bank Refund Initiated',
        userName: targetUser.name,
        userMobile: targetUser.mobile,
        auraPoints: targetUser.points ?? 500,
        refundAmount: targetUser.points ?? 500,
        lastOrder: 'ORD-LAST',
        arn: 'ARN-REF-' + Math.floor(10000000 + Math.random() * 90000000),
        message: 'User deleted, and the aura points will be credit to their bank of last order placed.',
        timestamp: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
        deletedOrdersCount: 1,
        deletedReviewsCount: 1
      };
      setAdminNotifications(prev => [mockNotif, ...prev]);
      showToast('User deleted, and the aura points will be credit to their bank of last order placed.');
      setUserDeleteModalUser(null);
    } finally {
      setIsDeletingUser(false);
    }
  };

  // Sync Timestamp State (Real-time data update clock)
  const [lastUpdatedTime, setLastUpdatedTime] = useState(() => {
    return new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  });

  const updateSyncTimestamp = () => {
    setLastUpdatedTime(new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }));
  };

  const refreshStaffList = () => {
    fetch('/api/admin/staff', {
      headers: { 'x-admin-role': adminRole }
    })
      .then(r => r.json())
      .then(res => {
        if (res.success && Array.isArray(res.data)) {
          setStaffList(res.data);
        }
      })
      .catch(() => {});
  };

  const handleAdminLogout = () => {
    setAdminLoggedIn(false);
    setAdminRole('SUPER_ADMIN');
    setAdminName('Super Admin');
    try {
      localStorage.removeItem('orv_admin_token');
      localStorage.removeItem('orv_admin_auth');
      localStorage.removeItem('orv_admin_role');
      localStorage.removeItem('orv_admin_name');
      localStorage.setItem('orv_view', 'store');
    } catch {}
    setView('store');
    showToast('Admin logged out successfully');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Offer Carousel Drag, Scroll & Manual Control Refs & State
  const carouselRef = useRef(null);
  const isDraggingCarouselRef = useRef(false);
  const hasDraggedCarouselRef = useRef(false);
  const [isCarouselUserPaused, setIsCarouselUserPaused] = useState(false);
  const isCarouselUserPausedRef = useRef(false);
  useEffect(() => {
    isCarouselUserPausedRef.current = isCarouselUserPaused;
  }, [isCarouselUserPaused]);

  // Coupon Ticker Drag, Scroll & Manual Interaction Refs
  const couponTickerRef = useRef(null);
  const isDraggingTickerRef = useRef(false);
  const hasDraggedTickerRef = useRef(false);

  // Manual scroll trigger for left/right controls
  const scrollCarouselManual = (dir) => {
    if (!carouselRef.current) return;
    carouselRef.current.dispatchEvent(new CustomEvent('orayve:glide', { detail: { step: dir * 340 } }));
  };

  // Toast Helper
  const showToast = (msg, isError = false) => {
    setToastMsg({ text: msg, isError });
    setTimeout(() => setToastMsg(null), 2800);
  };

  // Auth Form State with Live Country Code & Password Authentication
  const [selectedCountry, setSelectedCountry] = useState(COUNTRY_CODES[0]);
  const [isCountryDropdownOpen, setIsCountryDropdownOpen] = useState(false);
  const [countrySearch, setCountrySearch] = useState('');
  const [authMobileInput, setAuthMobileInput] = useState('');
  const [authPasswordInput, setAuthPasswordInput] = useState('');
  const [authConfirmPassInput, setAuthConfirmPassInput] = useState('');
  const [showAuthPassword, setShowAuthPassword] = useState(false);
  const [showAuthConfirmPass, setShowAuthConfirmPass] = useState(false);
  const [otpCooldown, setOtpCooldown] = useState(0);
  const [isSendingOtp, setIsSendingOtp] = useState(false);

  // Forgot Password Flow State (2-step verification)
  const [forgotStep, setForgotStep] = useState(1); // 1 = Verify Mobile & OTP, 2 = Set New Password
  const [forgotOtpInput, setForgotOtpInput] = useState('');
  const [forgotNewPassInput, setForgotNewPassInput] = useState('');
  const [forgotConfirmPassInput, setForgotConfirmPassInput] = useState('');
  const [showForgotNewPass, setShowForgotNewPass] = useState(false);
  const [showForgotConfirmPass, setShowForgotConfirmPass] = useState(false);
  const [isVerifyingForgotOtp, setIsVerifyingForgotOtp] = useState(false);
  const [isResettingPassword, setIsResettingPassword] = useState(false);

  // Address Form State
  const [addrType, setAddrType] = useState('Home');
  const [showNewAddrForm, setShowNewAddrForm] = useState(false);

  useEffect(() => {
    if (otpCooldown > 0) {
      const timer = setTimeout(() => setOtpCooldown(otpCooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [otpCooldown]);

  const handleSendOtp = async (targetPurpose = null) => {
    const raw = authMobileInput.trim();
    if (!raw) {
      return showToast('Please enter your mobile number first', true);
    }
    const cleanDigits = raw.replace(/\D/g, '');
    if (cleanDigits.length < 7 || cleanDigits.length > 15) {
      return showToast('Please enter a valid mobile number (7-15 digits)', true);
    }

    const purpose = targetPurpose || (authModal === 'forgot' ? 'forgot-password' : 'register');

    setIsSendingOtp(true);
    try {
      const fullMobile = `${selectedCountry.code}${cleanDigits}`;
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mobile: fullMobile,
          countryCode: selectedCountry.code,
          purpose
        })
      }).then(r => r.json());

      if (res.success) {
        showToast(res.message || `OTP sent to ${selectedCountry.code} ${cleanDigits}. Please check your phone.`);
        setOtpCooldown(30);
      } else {
        showToast(res.message || 'Failed to send OTP', true);
      }
    } catch {
      showToast('Backend offline - use demo OTP: 123456');
      setOtpCooldown(30);
    } finally {
      setIsSendingOtp(false);
    }
  };

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('orv_cart', JSON.stringify(cart));
      localStorage.setItem('orv_wish', JSON.stringify(wishlist));
      localStorage.setItem('orv_orders', JSON.stringify(orders));
      localStorage.setItem('orv_addrs', JSON.stringify(addresses));
      localStorage.setItem('orv_users', JSON.stringify(users));
      localStorage.setItem('orv_user', JSON.stringify(currentUser));
      localStorage.setItem('orv_P', JSON.stringify(products));
      localStorage.setItem('orv_cats', JSON.stringify(categories));
      localStorage.setItem('orv_coupons', JSON.stringify(coupons));
    } catch {}
  }, [cart, wishlist, orders, addresses, users, currentUser, products, categories, coupons]);

  // Live Database Sync Helper
  const broadcastLiveSync = (eventType = 'ORDERS_UPDATED') => {
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        const ch = new BroadcastChannel('orayve_live_sync');
        ch.postMessage({ type: eventType, at: Date.now() });
        ch.close();
      }
      localStorage.setItem('orayve_sync_ping', JSON.stringify({ type: eventType, at: Date.now() }));
    } catch {}
  };

  const refreshLiveOrders = () => {
    fetch(`/api/orders?_t=${Date.now()}`, { cache: 'no-store' })
      .then(r => r.json())
      .then(res => {
        if (res.success && Array.isArray(res.data)) {
          setOrders(res.data);
          updateSyncTimestamp();
        }
      })
      .catch(() => {});
  };

  const refreshLiveProducts = () => {
    fetch('/api/catalog/products?limit=260')
      .then(r => r.json())
      .then(res => {
        if (res.success && res.data?.items && res.data.items.length > 0) {
          setProducts(res.data.items);
          updateSyncTimestamp();
        }
      })
      .catch(() => {});
  };

  const refreshLiveUsers = () => {
    fetch('/api/admin/users')
      .then(r => r.json())
      .then(res => {
        if (res.success && Array.isArray(res.data) && res.data.length > 0) {
          setUsers(res.data);
          updateSyncTimestamp();
        }
      })
      .catch(() => {});
    refreshLiveNotifications();
  };

  // Synchronize with live Neon backend on mount
  useEffect(() => {
    refreshLiveOrders();
    refreshLiveProducts();
    refreshLiveUsers();
    refreshLiveNotifications();
    refreshStaffList();

    fetch('/api/catalog/categories')
      .then(r => r.json())
      .then(res => {
        if (res.success && res.data) setCategories(res.data);
      })
      .catch(() => {});

    refreshLiveCoupons(adminLoggedIn);
  }, []);

  // Live polling for active backend coupons every 25 seconds & on window focus
  useEffect(() => {
    const handleFocus = () => refreshLiveCoupons();
    window.addEventListener('focus', handleFocus);
    const interval = setInterval(() => {
      refreshLiveCoupons();
    }, 25000);
    return () => {
      window.removeEventListener('focus', handleFocus);
      clearInterval(interval);
    };
  }, []);

  // Persist Admin Session & View across page refreshes
  useEffect(() => {
    try {
      if (adminLoggedIn) {
        localStorage.setItem('orv_admin_auth', 'true');
        refreshLiveCoupons(true);
      } else {
        localStorage.removeItem('orv_admin_auth');
      }
    } catch {}
  }, [adminLoggedIn]);

  useEffect(() => {
    if (adminLoggedIn && adminTab === 'coupons') {
      refreshLiveCoupons(true);
    }
  }, [adminLoggedIn, adminTab]);

  // Load persistent user addresses from PostgreSQL when user logs in
  useEffect(() => {
    if (currentUser && currentUser.mobile) {
      fetch(`/api/users/addresses?mobile=${encodeURIComponent(currentUser.mobile)}`)
        .then(r => r.json())
        .then(res => {
          if (res.success && Array.isArray(res.data) && res.data.length > 0) {
            setAddresses(prev => {
              const prevIds = new Set(prev.map(a => a.id));
              const newAddrs = res.data.filter(a => !prevIds.has(a.id));
              return [...prev, ...newAddrs];
            });
          }
        })
        .catch(() => {});
    }
  }, [currentUser]);

  useEffect(() => {
    try {
      localStorage.setItem('orv_view', view);
    } catch {}
  }, [view]);

  useEffect(() => {
    try {
      localStorage.setItem('orv_admin_tab', adminTab);
    } catch {}
  }, [adminTab]);

  // Automatic 5-Minute Data Polling in Background
  useEffect(() => {
    const timer = setInterval(() => {
      refreshLiveOrders();
      refreshLiveProducts();
      refreshLiveUsers();
    }, 5 * 60 * 1000); // exactly every 5 minutes

    return () => clearInterval(timer);
  }, []);

  // Re-fetch live orders, stock, and users whenever Admin or Orders view is opened, plus fast 5s polling & cross-tab instant sync
  useEffect(() => {
    if (view === 'admin' || view === 'orders') {
      refreshLiveOrders();
      refreshLiveProducts();
      refreshLiveUsers();

      const fastPoll = setInterval(() => {
        refreshLiveOrders();
        refreshLiveUsers();
      }, 5000);

      const onFocusOrVisible = () => {
        if (document.visibilityState === 'visible') {
          refreshLiveOrders();
          refreshLiveUsers();
        }
      };

      window.addEventListener('focus', onFocusOrVisible);
      document.addEventListener('visibilitychange', onFocusOrVisible);

      return () => {
        clearInterval(fastPoll);
        window.removeEventListener('focus', onFocusOrVisible);
        document.removeEventListener('visibilitychange', onFocusOrVisible);
      };
    }
  }, [view, adminTab]);

  // Cross-tab instant sync for cancellations, returns, and new orders
  useEffect(() => {
    let ch = null;
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        ch = new BroadcastChannel('orayve_live_sync');
        ch.onmessage = (ev) => {
          if (ev?.data?.type === 'ORDERS_UPDATED') {
            refreshLiveOrders();
            refreshLiveUsers();
          }
        };
      }
    } catch {}

    const onStorageSync = (e) => {
      if (e.key === 'orayve_sync_ping') {
        refreshLiveOrders();
        refreshLiveUsers();
      }
    };
    window.addEventListener('storage', onStorageSync);

    return () => {
      try { if (ch) ch.close(); } catch {}
      window.removeEventListener('storage', onStorageSync);
    };
  }, []);

  // ============================================================================
  // VISITOR COUNTER & REAL-TIME ANALYTICS (PERSISTENT IN NEON DB)
  // ============================================================================
  useEffect(() => {
    let sessionId = sessionStorage.getItem('orv_session_id');
    let isNew = false;
    if (!sessionId) {
      sessionId = 'sess_' + Date.now() + '_' + Math.random().toString(36).substring(2, 8);
      sessionStorage.setItem('orv_session_id', sessionId);
      isNew = true;
    }

    const recordVisit = async (forceHeartbeat = false) => {
      const isHb = forceHeartbeat || hasRecordedInitialVisitRef.current;
      hasRecordedInitialVisitRef.current = true;
      try {
        const res = await fetch('/api/analytics/visit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sessionId,
            path: window.location.pathname + (view ? `?view=${view}` : ''),
            userAgent: navigator.userAgent,
            isNewSession: !isHb && isNew,
            isHeartbeat: isHb,
            userId: currentUser?.id || null,
            userName: currentUser?.name || null
          })
        });
        const data = await res.json();
        if (data.success && data.data) {
          const updated = {
            total: Math.max(1, Number(data.data.totalVisits) || 1),
            unique: Math.max(1, Number(data.data.uniqueVisitors) || 1),
            live: Math.max(1, Number(data.data.liveActiveCount) || 1)
          };
          setVisitorCount(updated);
          localStorage.setItem('orv_visitors', JSON.stringify(updated));
        }
      } catch (err) {
        console.warn('[Analytics] Visit tracking notice:', err.message);
      }
    };

    recordVisit(false);
    const interval = setInterval(() => recordVisit(true), 30000); // 30s heartbeat (does not inflate totalVisits)
    return () => clearInterval(interval);
  }, [view, currentUser]);

  // Super Admin: Fetch feedbacks and live visitor sessions
  const fetchAdminFeedbacks = async () => {
    try {
      const res = await fetch('/api/admin/feedbacks', {
        headers: {
          'x-admin-role': adminRole,
          'Authorization': `Bearer ${localStorage.getItem('orv_admin_token') || ''}`
        }
      });
      const data = await res.json();
      if (data.success && data.data) {
        setAdminFeedbacks(data.data.feedbacks || []);
      }
    } catch (err) {
      console.warn('Fetch feedbacks error:', err);
    }
  };

  const fetchVisitorSessions = async () => {
    try {
      const res = await fetch('/api/analytics/visitors');
      const data = await res.json();
      if (data.success && data.data) {
        if (data.data.recentSessions) {
          setRecentVisitorSessions(data.data.recentSessions);
        }
        if (data.data.totalVisits) {
          setVisitorCount(prev => ({
            ...prev,
            total: Number(data.data.totalVisits),
            live: Number(data.data.liveActiveCount) || prev.live
          }));
        }
      }
    } catch (err) {
      console.warn('Fetch visitors error:', err);
    }
  };

  useEffect(() => {
    if (adminLoggedIn && adminTab === 'feedbacks' && adminRole === 'SUPER_ADMIN') {
      fetchAdminFeedbacks();
      fetchVisitorSessions();
    }
    if (adminLoggedIn && adminTab === 'chatbot') {
      fetchAdminChatbotStats();
    }
    if (adminLoggedIn && adminTab === 'analytics') {
      fetch(`/api/admin/analytics?_t=${Date.now()}`, { cache: 'no-store' })
        .then(r => r.json())
        .then(d => { if (d.success && d.data) setAdminLiveAnalytics(d.data); })
        .catch(() => {});
    }
  }, [adminLoggedIn, adminTab, adminRole]);

  // Feedback File Attachment Handler (Images & Videos up to 20MB)
  const handleFeedbackFiles = (e) => {
    const files = Array.from(e.target.files || []);
    if (feedbackMedia.length + files.length > 5) {
      showToast('Maximum 5 media attachments allowed', true);
      return;
    }

    files.forEach(file => {
      if (file.size > 25 * 1024 * 1024) {
        showToast(`File ${file.name} exceeds 25MB limit`, true);
        return;
      }
      const isVideo = file.type.startsWith('video/');
      const isImage = file.type.startsWith('image/');
      if (!isVideo && !isImage) {
        showToast(`Only image or video files are supported (${file.name})`, true);
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        setFeedbackMedia(prev => [
          ...prev,
          {
            id: 'med_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
            type: isVideo ? 'video' : 'image',
            name: file.name,
            size: (file.size / (1024 * 1024)).toFixed(1) + ' MB',
            url: event.target.result
          }
        ]);
      };
      reader.readAsDataURL(file);
    });
  };

  // Submit Feedback Handler
  const handleFeedbackSubmit = async (e) => {
    if (e) e.preventDefault();
    const cleanName = (feedbackName || currentUser?.name || '').trim();
    if (!cleanName) {
      showToast('Please provide your name', true);
      return;
    }

    const points = feedbackPoints.map(p => p.trim()).filter(Boolean);
    const combinedText = points.join(' ') + ' ' + (feedbackText || '').trim();
    const wordCount = combinedText.trim().split(/\s+/).filter(Boolean).length;

    if (wordCount > 10000) {
      showToast('Feedback exceeds maximum 10,000 words limit', true);
      return;
    }

    setIsSubmittingFeedback(true);
    try {
      const payload = {
        name: cleanName,
        contact: (feedbackContact || currentUser?.mobile || '').trim(),
        rating: feedbackRating,
        category: feedbackCategory,
        feedbackPoints: points,
        feedbackText: (feedbackText || '').trim(),
        wordCount,
        mediaAttachments: feedbackMedia,
        deviceInfo: {
          userAgent: navigator.userAgent,
          platform: navigator.platform,
          screenWidth: window.innerWidth,
          screenHeight: window.innerHeight,
          isMobile: /Mobi|Android|iPhone/i.test(navigator.userAgent)
        },
        userId: currentUser?.id || null
      };

      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        setFeedbackSuccess(true);
        showToast('Thank you! Your feedback has been etched into the Atelier Ledger.');
        if (adminLoggedIn) fetchAdminFeedbacks();
      } else {
        showToast(data.message || 'Failed to submit feedback', true);
      }
    } catch (err) {
      showToast('Network error while submitting feedback', true);
    } finally {
      setIsSubmittingFeedback(false);
    }
  };

  // Update Feedback Status (Super Admin)
  const handleFeedbackStatusUpdate = async (id, newStatus) => {
    try {
      const res = await fetch(`/api/admin/feedbacks/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-role': adminRole,
          'Authorization': `Bearer ${localStorage.getItem('orv_admin_token') || ''}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      const data = await res.json();
      if (data.success) {
        setAdminFeedbacks(prev => prev.map(f => f.id === id ? { ...f, status: newStatus } : f));
        showToast(`Status updated to ${newStatus}`);
      }
    } catch (e) {
      showToast('Failed to update status', true);
    }
  };

  // Helper to extract 3 or n images per product for gallery carousel
  const getProductGalleryImages = (p) => {
    if (!p) return [''];
    const rawImgs = [...new Set([...(p.imgs || []), ...(p.v || []).map(x => x.photo)].filter(Boolean))];
    const catItem = CAT_DATA.find(cd => cd[0] === p.cat);
    const fallbackPhotos = catItem ? catItem[7].split(' ') : [];
    const list = [...new Set([...rawImgs, ...fallbackPhotos])];
    return list.slice(0, Math.max(3, rawImgs.length));
  };

  // 2-Second Automatic Product Gallery Carousel
  useEffect(() => {
    if (view !== 'product' || !detailProduct || isGalleryPaused) return;
    const list = getProductGalleryImages(detailProduct);
    if (list.length <= 1) return;

    const timer = setInterval(() => {
      setGalleryIndex(prev => (prev + 1) % list.length);
    }, 2000);

    return () => clearInterval(timer);
  }, [view, detailProduct, isGalleryPaused]);

  // Variant selector helper
  const getActiveVariant = p => {
    if (!p || !p.v || !p.v.length) return { price: 0, mrp: 0, stock: 0, color: 'Classic', hex: '#1C1B29', photo: '' };
    const idx = activeVariants[p.id] || 0;
    return p.v[idx] || p.v[0];
  };

  // Cart Calculation
  const cartSummary = useMemo(() => {
    const items = cart.map(c => {
      const p = products.find(x => x.id === c.pid);
      if (!p) return null;
      const v = p.v.find(x => x.id === c.vid) || p.v[0];
      return { p, v, q: c.q };
    }).filter(Boolean);

    const sub = items.reduce((s, i) => s + i.v.price * i.q, 0);
    const eligibleSub = items.reduce((s, i) => i.p.coupon ? s + i.v.price * i.q : s, 0);
    const discountBase = eligibleSub > 0 ? eligibleSub : sub;
    let disc = 0;

    const cp = coupons.find(c => String(c.code || '').toUpperCase() === String(appliedCoupon || '').toUpperCase() && c.on);
    if (cp && discountBase >= Number(cp.min || 0)) {
      disc = cp.type === 'P'
        ? Math.min(Math.round(discountBase * Number(cp.val || 0) / 100), Number(cp.max || discountBase))
        : Math.min(Number(cp.val || 0), discountBase);
    }

    const finalTotal = Math.max(0, sub - disc);

    // Compute category-based Indian GST breakdown
    const gstBreakdown = computeOrderGstDetails({
      sub,
      disc,
      total: finalTotal,
      items: items.map(i => ({
        pid: i.p.id,
        title: i.p.title,
        cat: i.p.cat,
        color: i.v.color,
        sku: i.v.sku,
        hsn: i.p.hsn,
        price: i.v.price,
        qty: i.q
      }))
    });

    return {
      items,
      sub,
      disc,
      total: finalTotal,
      count: items.reduce((s, i) => s + i.q, 0),
      taxableSubtotal: gstBreakdown.taxableSubtotal,
      totalGst: gstBreakdown.totalGst,
      totalCgst: gstBreakdown.totalCgst,
      totalSgst: gstBreakdown.totalSgst,
      gstBreakdown
    };
  }, [cart, products, appliedCoupon, coupons]);

  // Maximum Aura points redeemable for checkout
  // Rule 1: Up to 80% of wallet points
  // Rule 2: Cannot pay 100% with points (minimum 30% cash/card/UPI payment required, i.e. max 70% of bill can be covered by points)
  const maxAuraRedeemable = useMemo(() => {
    if (!currentUser || walletPoints <= 0) return 0;
    const netBill = Math.max(0, cartSummary.sub - cartSummary.disc);
    const maxFromWallet = Math.floor(walletPoints * 0.80);
    const maxFromBill = Math.max(0, Math.floor(netBill * 0.70));
    return Math.min(maxFromWallet, maxFromBill);
  }, [currentUser, walletPoints, cartSummary.sub, cartSummary.disc]);

  const effectiveAuraDiscount = useMemo(() => {
    if (!applyAuraPoints) return 0;
    return Math.min(redeemedAuraPoints, maxAuraRedeemable);
  }, [applyAuraPoints, redeemedAuraPoints, maxAuraRedeemable]);

  const checkoutPayableTotal = useMemo(() => {
    return Math.max(0, cartSummary.total - effectiveAuraDiscount);
  }, [cartSummary.total, effectiveAuraDiscount]);

  // ----------------------------------------------------------------------
  // Product Creation & Editing Helpers (N Images & Dynamic N Variants)
  // ----------------------------------------------------------------------
  const openNewProductModal = () => {
    if (adminRole === 'VIEWER_ADMIN') {
      return showToast('Action restricted: Read-only Viewer Admin cannot add products. Super Admin access required.', true);
    }
    setEditingProduct({ isNew: true });
    setFormTitle('');
    setFormCat(categories[0]?.name || 'Wallets');
    setFormTargetGender('Men');
    setFormDesign('Classic Signature');
    setFormHsn(categories[0]?.hsn || '42023190');
    setFormCoupon(true);
    setFormImages([]);
    setFormImageUrlInput('');
    setFormVariants([
      {
        id: 'var_' + Date.now() + '_1',
        color: 'Pitch Black',
        hex: '#111111',
        photo: '',
        mrp: 2499,
        price: 1499,
        stock: 50,
        sku: `ORV-${(categories[0]?.name || 'WAL').replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}-1`
      },
      {
        id: 'var_' + Date.now() + '_2',
        color: 'Cognac Tan',
        hex: '#6A381F',
        photo: '',
        mrp: 2499,
        price: 1499,
        stock: 40,
        sku: `ORV-${(categories[0]?.name || 'WAL').replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}-2`
      }
    ]);
  };

  const openEditProductModal = (p) => {
    if (adminRole === 'VIEWER_ADMIN') {
      return showToast('Action restricted: Read-only Viewer Admin cannot edit products. Super Admin access required.', true);
    }
    setEditingProduct(p);
    setFormTitle(p.title || '');
    setFormCat(p.cat || categories[0]?.name || '');
    setFormTargetGender(p.targetGender || inferTargetGender(p.cat, p.title, 0));
    setFormDesign(p.design || '');
    setFormHsn(p.hsn || '');
    setFormCoupon(p.coupon ?? true);

    const collected = Array.isArray(p.imgs) ? [...p.imgs] : [];
    if (Array.isArray(p.v)) {
      p.v.forEach(v => {
        if (v.photo && !collected.includes(v.photo)) collected.push(v.photo);
      });
    }
    setFormImages(collected);
    setFormImageUrlInput('');

    const mappedVariants = Array.isArray(p.v) && p.v.length > 0 ? p.v.map((v, i) => ({
      id: v.id || `var_${p.id}_${i}`,
      color: v.color || `Option ${i + 1}`,
      hex: v.hex || '#1C1B29',
      photo: v.photo || collected[i % (collected.length || 1)] || collected[0] || '',
      mrp: v.mrp || v.price || 1999,
      price: v.price || 1499,
      stock: v.stock ?? 25,
      sku: v.sku || `ORV-${p.id}-${i + 1}`
    })) : [
      {
        id: 'var_' + Date.now() + '_1',
        color: 'Pitch Black',
        hex: '#111111',
        photo: collected[0] || '',
        mrp: 1999,
        price: 1499,
        stock: 30,
        sku: `ORV-${p.id}-1`
      }
    ];
    setFormVariants(mappedVariants);
  };

  const handleImageFilesUpload = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const readPromises = files.map(file => {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (event) => resolve(event.target.result);
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(file);
      });
    });

    Promise.all(readPromises).then(results => {
      const valid = results.filter(Boolean);
      if (valid.length) {
        setFormImages(prev => {
          const next = [...prev, ...valid];
          setFormVariants(vPrev => vPrev.map((vr, idx) => ({
            ...vr,
            photo: vr.photo || next[idx % next.length] || next[0]
          })));
          return next;
        });
        showToast(`${valid.length} image(s) added successfully`);
      }
    });
    e.target.value = '';
  };

  const handleAddImageUrl = () => {
    const url = formImageUrlInput.trim();
    if (!url) return;
    if (!url.startsWith('http://') && !url.startsWith('https://') && !url.startsWith('data:image/')) {
      return showToast('Please enter a valid HTTP(S) image URL', true);
    }
    setFormImages(prev => {
      const next = [...prev, url];
      setFormVariants(vPrev => vPrev.map((vr, idx) => ({
        ...vr,
        photo: vr.photo || next[idx % next.length] || next[0]
      })));
      return next;
    });
    setFormImageUrlInput('');
    showToast('Image URL added to gallery');
  };

  const handleRemoveImage = (indexToRemove) => {
    setFormImages(prev => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleMakePrimaryImage = (indexToPrimary) => {
    setFormImages(prev => {
      if (indexToPrimary === 0) return prev;
      const target = prev[indexToPrimary];
      const rest = prev.filter((_, idx) => idx !== indexToPrimary);
      return [target, ...rest];
    });
    showToast('Cover photo updated');
  };

  const handleAddVariant = () => {
    const catCode = (formCat || 'PROD').replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase();
    const newVar = {
      id: 'var_' + Date.now() + '_' + (formVariants.length + 1),
      color: 'New Colour',
      hex: '#3E2723',
      photo: formImages[formVariants.length % (formImages.length || 1)] || formImages[0] || '',
      mrp: formVariants[0]?.mrp || 2499,
      price: formVariants[0]?.price || 1499,
      stock: 30,
      sku: `ORV-${catCode}-${Math.floor(100 + Math.random() * 900)}-${formVariants.length + 1}`
    };
    setFormVariants(prev => [...prev, newVar]);
  };

  const handleRemoveVariant = (varId) => {
    if (formVariants.length <= 1) {
      return showToast('Product must have at least one variant', true);
    }
    setFormVariants(prev => prev.filter(v => v.id !== varId));
  };

  const handleUpdateVariant = (varId, field, value) => {
    setFormVariants(prev => prev.map(v => {
      if (v.id !== varId) return v;
      return { ...v, [field]: value };
    }));
  };

  const handleSaveProduct = async (e) => {
    if (e) e.preventDefault();
    const cleanTitle = formTitle.trim();
    if (!cleanTitle) {
      return showToast('Please enter a product title', true);
    }
    if (!formCat) {
      return showToast('Please select a category', true);
    }
    if (!formVariants.length) {
      return showToast('Please add at least one color variant', true);
    }

    const invalidPrice = formVariants.some(v => !v.price || Number(v.price) <= 0);
    if (invalidPrice) {
      return showToast('All variants must have a valid selling price greater than ₹0', true);
    }

    setIsSavingProduct(true);
    const pid = editingProduct.id || ('p' + Date.now());
    const catObj = categories.find(c => c.name === formCat);
    const resolvedHsn = formHsn.trim() || catObj?.hsn || '42023190';

    const formattedVariants = formVariants.map((vr, idx) => {
      const pr = Number(vr.price) || 999;
      const mr = Math.max(Number(vr.mrp) || pr, pr);
      const discount = Math.round((1 - pr / mr) * 100);
      const photo = vr.photo || formImages[idx % (formImages.length || 1)] || formImages[0] || '';
      return {
        id: vr.id || `${pid}v${idx}`,
        color: (vr.color || `Option ${idx + 1}`).trim(),
        hex: vr.hex || '#1C1B29',
        photo,
        mrp: mr,
        d: discount,
        price: pr,
        stock: Math.max(0, Number(vr.stock) || 0),
        sku: vr.sku || `ORV-${pid}-${idx + 1}`
      };
    });

    const finalImages = formImages.length > 0 ? [...formImages] : [formattedVariants[0]?.photo || ''];

    const newProd = {
      id: pid,
      title: cleanTitle,
      cat: formCat,
      targetGender: formTargetGender,
      design: (formDesign || 'Classic Signature').trim(),
      hsn: resolvedHsn,
      rate: editingProduct.rate || 4.8,
      rev: editingProduct.rev || 0,
      views: editingProduct.views || 0,
      sold: editingProduct.sold || 0,
      coupon: Boolean(formCoupon),
      imgs: finalImages,
      v: formattedVariants
    };

    if (editingProduct.id) {
      setProducts(prev => prev.map(p => p.id === pid ? newProd : p));
    } else {
      setProducts(prev => [newProd, ...prev]);
    }

    try {
      const endpoint = editingProduct.id ? `/api/admin/products/${pid}` : '/api/admin/products';
      const method = editingProduct.id ? 'PUT' : 'POST';
      await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'x-admin-role': adminRole
        },
        body: JSON.stringify({
          title: cleanTitle,
          cat: formCat,
          targetGender: formTargetGender,
          design: (formDesign || 'Classic Signature').trim(),
          coupon: Boolean(formCoupon),
          imgs: finalImages,
          variants: formattedVariants.map(v => ({
            color: v.color,
            hex: v.hex,
            photo: v.photo,
            mrp: v.mrp,
            price: v.price,
            stock: v.stock,
            sku: v.sku
          }))
        })
      });
    } catch (err) {
      console.warn('Backend product sync warning:', err);
    }

    setIsSavingProduct(false);
    setEditingProduct(null);
    showToast(editingProduct.id ? 'Product updated successfully' : 'New product published to storefront');
  };

  // ----------------------------------------------------------------------
  // Verified Buyer Reviews Helpers
  // ----------------------------------------------------------------------
  const isUserVerifiedBuyer = (prod) => {
    if (!prod) return false;
    if (adminLoggedIn) return true; // Admin has verified tester access
    const userPhoneClean = (currentUser?.mobile || currentUser?.phone || '').replace(/\D/g, '').slice(-10);
    const userEmailClean = (currentUser?.email || '').trim().toLowerCase();

    return orders.some(ord => {
      const ordPhone = (ord.customerMobile || ord.phone || ord.mobile || ord.customer?.phone || ord.addr?.phone || ord.addr?.mobile || '').replace(/\D/g, '').slice(-10);
      const ordEmail = (ord.customerEmail || ord.email || ord.customer?.email || '').trim().toLowerCase();

      const phoneMatches = userPhoneClean && ordPhone && userPhoneClean === ordPhone;
      const emailMatches = userEmailClean && ordEmail && userEmailClean === ordEmail;

      if (!phoneMatches && !emailMatches) return false;

      const items = ord.items || [];
      return items.some(it => {
        const itId = String(it.pid || it.id || '');
        const itTitle = String(it.title || it.name || '').toLowerCase();
        return (prod.id && itId === String(prod.id)) ||
               (prod.title && itTitle.includes(String(prod.title).toLowerCase())) ||
               (prod.title && String(prod.title).toLowerCase().includes(itTitle));
      });
    });
  };

  const openReviewModal = (prod) => {
    if (!isUserVerifiedBuyer(prod)) {
      return showToast('Only verified buyers who purchased this product can leave a review.', true);
    }
    setReviewModalProduct(prod);
    setReviewRating(5);
    setReviewHeadline('');
    setReviewComment('');
    setReviewPhotos([]);
    setReviewPhotoUrlInput('');
  };

  const startReviewForItem = (order, item, forcedProd = null) => {
    const cleanTitle = (item.title || '').trim().toLowerCase();
    const matchedProd = forcedProd || products.find(p => 
      (item.pid && p.id === item.pid) ||
      p.title.trim().toLowerCase() === cleanTitle ||
      (cleanTitle && p.title.toLowerCase().includes(cleanTitle)) ||
      (cleanTitle && cleanTitle.includes(p.title.toLowerCase()))
    ) || products.find(p => p.cat === item.cat) || products[0];

    setOrderReviewContext({ orderId: order.id, currentPid: matchedProd.id });
    setOrderSelectReviewModal(null);
    setReviewNextPrompt(null);
    setReviewModalProduct(matchedProd);
    setReviewRating(5);
    setReviewHeadline('');
    setReviewComment('');
    setReviewPhotos([]);
    setReviewPhotoUrlInput('');
  };

  const handleStartOrderReview = (order) => {
    const items = order.items || [];
    if (!items.length) {
      return showToast('No items found in this order', true);
    }
    const userPhoneClean = (currentUser?.mobile || currentUser?.phone || '').replace(/\D/g, '').slice(-10);
    const unreviewed = items.filter(it => {
      const cleanTitle = (it.title || '').trim().toLowerCase();
      const p = products.find(prod => 
        (it.pid && prod.id === it.pid) ||
        prod.title.trim().toLowerCase() === cleanTitle ||
        (cleanTitle && prod.title.toLowerCase().includes(cleanTitle)) ||
        (cleanTitle && cleanTitle.includes(prod.title.toLowerCase()))
      ) || products.find(prod => prod.cat === it.cat) || products[0];
      const pId = p.id;
      const alreadyReviewed = reviews.some(r => 
        r.pid === pId &&
        (r.mobile && userPhoneClean && r.mobile.replace(/\D/g, '').slice(-10) === userPhoneClean)
      );
      return !alreadyReviewed;
    });

    if (unreviewed.length === 0) {
      return showToast('You have already submitted verified reviews for all products in this order! Thank you.');
    }
    if (items.length === 1) {
      startReviewForItem(order, items[0]);
    } else {
      setOrderSelectReviewModal(order);
    }
  };

  const handleReviewPhotoUpload = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const readPromises = files.map(file => {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (event) => resolve(event.target.result);
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(file);
      });
    });

    Promise.all(readPromises).then(results => {
      const valid = results.filter(Boolean);
      if (valid.length) {
        setReviewPhotos(prev => [...prev, ...valid]);
        showToast(`${valid.length} customer photo(s) attached`);
      }
    });
    e.target.value = '';
  };

  const handleAddReviewPhotoUrl = () => {
    const url = reviewPhotoUrlInput.trim();
    if (!url) return;
    if (!url.startsWith('http://') && !url.startsWith('https://') && !url.startsWith('data:image/')) {
      return showToast('Please enter a valid HTTP(S) image URL', true);
    }
    setReviewPhotos(prev => [...prev, url]);
    setReviewPhotoUrlInput('');
    showToast('Photo URL attached');
  };

  const handleRemoveReviewPhoto = (indexToRemove) => {
    setReviewPhotos(prev => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleHelpfulVote = (revId) => {
    setReviews(prev => prev.map(r => r.id === revId ? { ...r, helpful: (r.helpful || 0) + 1 } : r));
    showToast('Thank you for your feedback!');
  };

  const handleSubmitReview = async (e) => {
    if (e) e.preventDefault();
    if (!reviewModalProduct) return;
    const cleanHeadline = reviewHeadline.trim();
    const cleanText = reviewComment.trim();

    if (!cleanHeadline) {
      return showToast('Please enter a headline for your review', true);
    }
    if (!cleanText || cleanText.length < 5) {
      return showToast('Please share at least a short comment about your purchase', true);
    }

    setIsSubmittingReview(true);
    const reviewerName = currentUser?.name || (adminLoggedIn ? 'Orayve Quality Tester' : 'Verified Buyer');
    const reviewerPhone = currentUser?.mobile || currentUser?.phone || '+91' + (orders[0]?.customerMobile || orders[0]?.mobile || '9876543210');

    const newRev = {
      id: 'rev_' + Date.now(),
      pid: reviewModalProduct.id,
      pTitle: reviewModalProduct.title,
      name: reviewerName,
      mobile: reviewerPhone,
      date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
      rate: Number(reviewRating),
      title: cleanHeadline,
      text: cleanText,
      photos: [...reviewPhotos],
      verified: true,
      helpful: 0
    };

    setReviews(prev => [newRev, ...prev]);

    const existingForProd = reviews.filter(r => r.pid === reviewModalProduct.id);
    const allProdRevs = [newRev, ...existingForProd];
    const newTotal = allProdRevs.length;
    const newAvg = Number((allProdRevs.reduce((s, r) => s + Number(r.rate || 5), 0) / newTotal).toFixed(1));

    setProducts(prev => prev.map(p => {
      if (p.id !== reviewModalProduct.id) return p;
      return { ...p, rate: newAvg, rev: Math.max(p.rev + 1, newTotal) };
    }));

    if (detailProduct && detailProduct.id === reviewModalProduct.id) {
      setDetailProduct(prev => ({ ...prev, rate: newAvg, rev: Math.max(prev.rev + 1, newTotal) }));
    }

    try {
      await fetch(`/api/catalog/products/${reviewModalProduct.id}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: reviewerName,
          mobile: reviewerPhone,
          rate: Number(reviewRating),
          title: cleanHeadline,
          text: cleanText,
          photos: [...reviewPhotos]
        })
      });
    } catch (err) {
      console.warn('Review backend sync warning:', err);
    }

    setIsSubmittingReview(false);
    const reviewedProdTitle = reviewModalProduct.title;
    const reviewedProdId = reviewModalProduct.id;
    setReviewModalProduct(null);
    showToast('Thank you! Your verified review has been published.');

    // Sequential multi-item prompt: check if there are other unreviewed products from this order
    if (orderReviewContext?.orderId) {
      const activeOrderId = orderReviewContext.orderId;
      const activeOrd = orders.find(o => o.id === activeOrderId);
      if (activeOrd) {
        const userCleanPhone = (currentUser?.mobile || currentUser?.phone || reviewerPhone || '').replace(/\D/g, '').slice(-10);
        const remaining = (activeOrd.items || []).filter(it => {
          const cleanTitle = (it.title || '').trim().toLowerCase();
          const matched = products.find(p => 
            (it.pid && p.id === it.pid) ||
            p.title.trim().toLowerCase() === cleanTitle ||
            (cleanTitle && p.title.toLowerCase().includes(cleanTitle)) ||
            (cleanTitle && cleanTitle.includes(p.title.toLowerCase()))
          ) || products.find(p => p.cat === it.cat) || products[0];
          const pId = matched.id;
          if (pId === reviewedProdId) {
            return false; // just reviewed
          }
          const already = reviews.some(r => 
            r.pid === pId &&
            (r.mobile && userCleanPhone && r.mobile.replace(/\D/g, '').slice(-10) === userCleanPhone)
          );
          return !already;
        });

        if (remaining.length > 0) {
          const nextIt = remaining[0];
          const cleanNextTitle = (nextIt.title || '').trim().toLowerCase();
          const nextMatched = products.find(p => 
            (nextIt.pid && p.id === nextIt.pid) ||
            p.title.trim().toLowerCase() === cleanNextTitle ||
            (cleanNextTitle && p.title.toLowerCase().includes(cleanNextTitle)) ||
            (cleanNextTitle && cleanNextTitle.includes(p.title.toLowerCase()))
          ) || products.find(p => p.cat === nextIt.cat) || products[0];

          setReviewNextPrompt({
            order: activeOrd,
            nextItem: nextIt,
            nextProduct: nextMatched,
            remainingCount: remaining.length
          });
        } else {
          setOrderReviewContext(null);
        }
      }
    }
  };

  // ----------------------------------------------------------------------
  // Order Cancellation & Return / Replacement Actions
  // ----------------------------------------------------------------------
  const openCancelModal = (order) => {
    if (order.status >= 3) {
      return showToast('Delivered orders cannot be cancelled directly. Please use the Return or Replace option.', true);
    }
    setCancelModalOrder(order);
    setCancelReason('Found a better price elsewhere');
    setCancelComments('');
    setCancelRefundMethod('WALLET');
  };

  const handleConfirmCancel = async (e) => {
    if (e) e.preventDefault();
    if (!cancelModalOrder) return;
    setIsSubmittingCancel(true);

    const isWallet = cancelRefundMethod === 'WALLET';
    const targetRefundMethod = isWallet
      ? 'Orayve Aura Wallet (Instant Credit)'
      : 'Original Payment Source (Bank/UPI within 3-5 days)';

    const cancelPayload = {
      reason: cancelReason,
      comments: cancelComments.trim(),
      refundMethod: cancelRefundMethod
    };

    const newCancelInfo = {
      requestedAt: new Date().toISOString(),
      reason: cancelReason,
      comments: cancelComments.trim(),
      refundMethod: targetRefundMethod,
      status: isWallet ? 'REFUND_CREDITED' : 'IN_PROCESS',
      refundInitiatedAt: isWallet ? new Date().toISOString() : null
    };

    // Update frontend state immediately
    setOrders(prev => prev.map(o => o.id === cancelModalOrder.id ? {
      ...o,
      status: isWallet ? 5 : 4, // 5 = REFUND_INITIATED, 4 = CANCEL_REQUESTED
      cancelInfo: newCancelInfo
    } : o));

    // If wallet refund selected, credit user's wallet immediately!
    if (isWallet) {
      const refundPoints = Math.round(Number(cancelModalOrder.total || 0));
      setWalletPoints(prev => prev + refundPoints);
      setWalletTransactions(prev => [
        {
          id: 'tx_' + Date.now(),
          type: 'CREDIT',
          points: refundPoints,
          amount: refundPoints,
          orderId: cancelModalOrder.id,
          description: `Instant Cancellation Refund for Order #${cancelModalOrder.id}`,
          status: 'SUCCESS',
          date: 'Just now'
        },
        ...prev
      ]);
    }

    // If order used Aura points, restore them upon full cancellation!
    const spentAuraOnCancel = Number(cancelModalOrder.auraPoints || 0);
    if (spentAuraOnCancel > 0) {
      setWalletPoints(prev => prev + spentAuraOnCancel);
      setWalletTransactions(prev => [
        {
          id: 'tx_aura_refund_' + Date.now(),
          type: 'CREDIT',
          points: spentAuraOnCancel,
          amount: spentAuraOnCancel,
          orderId: cancelModalOrder.id,
          description: `Restoration of ${spentAuraOnCancel} Aura Points from cancelled Order #${cancelModalOrder.id}`,
          status: 'SUCCESS',
          date: 'Just now'
        },
        ...prev
      ]);
    }

    try {
      const cancelRes = await fetch(`/api/orders/${cancelModalOrder.id}/cancel`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cancelPayload)
      });
      const cancelJson = await cancelRes.json().catch(() => null);
      if (cancelJson?.success && cancelJson?.data) {
        setOrders(prev => prev.map(o => o.id === cancelModalOrder.id ? {
          ...o,
          status: cancelJson.data.status,
          cancelInfo: cancelJson.data.cancelInfo
        } : o));
      }
    } catch (err) {
      console.warn('Backend cancel sync warning:', err);
    }

    refreshLiveOrders();
    refreshLiveUsers();
    broadcastLiveSync('ORDERS_UPDATED');

    setIsSubmittingCancel(false);
    setCancelModalOrder(null);
    if (isWallet) {
      showToast(`Order cancelled. ₹${cancelModalOrder.total} refunded instantly to your Orayve Aura Wallet!`);
    } else {
      showToast('Cancellation request submitted. Verification in process (Refund in 3-5 days).');
    }
  };

  const openReturnModal = (order, type = 'RETURN') => {
    if (order.status === 12) {
      return showToast('This order has been completed. The 7-day return and replacement window is permanently closed.', true);
    }
    const orderDeliveredDate = new Date(order.deliveredAt || order.at).getTime();
    const daysSinceDelivery = !isNaN(orderDeliveredDate) ? Math.floor((Date.now() - orderDeliveredDate) / (1000 * 60 * 60 * 24)) : 0;
    if (daysSinceDelivery >= 7) {
      return showToast('The 7-day return and replacement window for this order has expired.', true);
    }
    if (order.status !== 3 && order.status !== 11) {
      return showToast('Return or replacement is only available for delivered orders within 7 days.', true);
    }
    setReturnModalOrder(order);
    setReturnModalType(type);
    setReturnReason(type === 'REPLACE' ? 'Exchange for another colorway / size' : 'Size / Dimension not suitable');
    setReturnCondition('Unused, with all original tags & luxury box intact');
    setReturnComments('');
    setReturnSelectedItems(order.items ? [...order.items] : []);
    setReturnRefundPref('WALLET');
    setReturnReplacementVariant('Same product & colorway replacement');
    setReturnPhotos([]);
    setReturnPhotoInput('');
  };

  const handleReturnPhotosUpload = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const readPromises = files.map(file => {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (event) => resolve(event.target.result);
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(file);
      });
    });

    Promise.all(readPromises).then(results => {
      const valid = results.filter(Boolean);
      if (valid.length) {
        setReturnPhotos(prev => [...prev, ...valid]);
        showToast(`${valid.length} photo(s) attached as proof`);
      }
    });
    e.target.value = '';
  };

  const handleAddReturnPhotoUrl = () => {
    const url = returnPhotoInput.trim();
    if (!url) return;
    setReturnPhotos(prev => [...prev, url]);
    setReturnPhotoInput('');
    showToast('Photo URL attached');
  };

  const handleRemoveReturnPhoto = (idx) => {
    setReturnPhotos(prev => prev.filter((_, i) => i !== idx));
  };

  const handleConfirmReturn = async (e) => {
    if (e) e.preventDefault();
    if (!returnModalOrder) return;
    setIsSubmittingReturn(true);

    const isReplace = returnModalType === 'REPLACE';
    const nextStatus = isReplace ? 9 : 6; // REPLACEMENT_REQUESTED or RETURN_REQUESTED
    const isWallet = !isReplace && returnRefundPref === 'WALLET';

    const targetRefundMethod = isWallet
      ? 'Orayve Aura Wallet (Instant Credit upon pickup)'
      : 'Original Payment Source (Bank/UPI within 3-5 days)';

    const returnPayload = {
      type: returnModalType,
      reason: returnReason,
      condition: returnCondition,
      comments: returnComments.trim(),
      items: returnSelectedItems,
      refundMethod: isWallet ? 'WALLET' : 'ORIGINAL',
      replacementVariant: returnReplacementVariant,
      photos: returnPhotos
    };

    const newReturnInfo = {
      ...returnPayload,
      requestedAt: new Date().toISOString(),
      refundMethod: targetRefundMethod,
      status: 'IN_PROCESS'
    };

    // Update frontend state immediately
    setOrders(prev => prev.map(o => o.id === returnModalOrder.id ? {
      ...o,
      status: nextStatus,
      returnInfo: newReturnInfo
    } : o));

    try {
      const returnRes = await fetch(`/api/orders/${returnModalOrder.id}/return`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(returnPayload)
      });
      const returnJson = await returnRes.json().catch(() => null);
      if (returnJson?.success && returnJson?.data) {
        setOrders(prev => prev.map(o => o.id === returnModalOrder.id ? {
          ...o,
          status: returnJson.data.status,
          returnInfo: returnJson.data.returnInfo
        } : o));
      }
    } catch (err) {
      console.warn('Backend return sync warning:', err);
    }

    refreshLiveOrders();
    refreshLiveUsers();
    broadcastLiveSync('ORDERS_UPDATED');

    const isAllItems = returnSelectedItems.length >= returnModalOrder.items.length;
    const spentAuraOnReturn = Number(returnModalOrder.auraPoints || 0);

    // If all items returned and wallet refund selected: restore Aura points!
    if (!isReplace && isAllItems && spentAuraOnReturn > 0) {
      setWalletPoints(prev => prev + spentAuraOnReturn);
      setWalletTransactions(prev => [
        {
          id: 'tx_aura_return_' + Date.now(),
          type: 'CREDIT',
          points: spentAuraOnReturn,
          amount: spentAuraOnReturn,
          orderId: returnModalOrder.id,
          description: `Restoration of ${spentAuraOnReturn} Aura Points from full return of Order #${returnModalOrder.id}`,
          status: 'SUCCESS',
          date: 'Just now'
        },
        ...prev
      ]);
    }

    setIsSubmittingReturn(false);
    setReturnModalOrder(null);
    if (isReplace) {
      showToast('Replacement request submitted. Pickup assignment in process.');
    } else if (isWallet) {
      showToast(
        isAllItems && spentAuraOnReturn > 0
          ? `Full return submitted! ₹${returnModalOrder.total} and ${spentAuraOnReturn} Aura Points refunded to your wallet!`
          : `Return submitted. ₹${returnModalOrder.total} will be refunded to your Aura Wallet upon pickup!`
      );
    } else {
      showToast('Return submitted. Refund will be credited to original payment source within 3-5 business days.');
    }
  };

  const handleSimulateTime = async (orderId, advanceHours) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/simulate-time`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ advanceHours })
      });
      const data = await res.json();
      if (data.success && data.data) {
        setOrders(prev => prev.map(o => o.id === orderId ? data.data : o));
        showToast(`Simulation: Advanced by ${advanceHours} hr(s). Order status updated!`);
      }
    } catch (err) {
      // In-memory local simulation fallback
      setOrders(prev => prev.map(o => {
        if (o.id !== orderId) return o;
        let nextSt = o.status;
        let cInfo = o.cancelInfo ? { ...o.cancelInfo } : null;
        let rInfo = o.returnInfo ? { ...o.returnInfo } : null;

        if (o.status === 4) {
          nextSt = 5;
          if (cInfo) cInfo.status = 'REFUND_INITIATED';
        } else if (o.status === 6) {
          nextSt = 7;
          if (rInfo) rInfo.status = 'PICKUP_SCHEDULED';
        } else if (o.status === 7) {
          nextSt = 8;
          if (rInfo) rInfo.status = 'REFUND_INITIATED';
        } else if (o.status === 9) {
          nextSt = 10;
          if (rInfo) rInfo.status = 'PICKUP_SCHEDULED';
        } else if (o.status === 10) {
          nextSt = 11;
          if (rInfo) rInfo.status = 'COMPLETED';
        } else if ((o.status === 3 || o.status === 11) && Number(advanceHours) >= 24) {
          nextSt = 12;
        }
        return { ...o, status: nextSt, cancelInfo: cInfo, returnInfo: rInfo };
      }));
      showToast(`Simulation: Advanced by ${advanceHours} hr(s). Order status updated!`);
    }
  };

  const handleAdminOrderStatus = async (orderId, nextStatus, customCancelInfo, customReturnInfo) => {
    if (adminRole === 'VIEWER_ADMIN') {
      return showToast('Action restricted: Read-only Viewer Admin cannot update order statuses. Super Admin access required.', true);
    }
    setOrders(prev => prev.map(o => {
      if (o.id !== orderId) return o;
      return {
        ...o,
        status: nextStatus,
        cancelInfo: customCancelInfo !== undefined ? customCancelInfo : o.cancelInfo,
        returnInfo: customReturnInfo !== undefined ? customReturnInfo : o.returnInfo
      };
    }));

    try {
      const targetOrder = orders.find(o => o.id === orderId);
      const res = await fetch(`/api/admin/orders/${orderId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'x-admin-role': adminRole },
        body: JSON.stringify({
          status: nextStatus,
          cancelInfo: customCancelInfo,
          returnInfo: customReturnInfo
        })
      });
      const data = await res.json().catch(() => ({}));
      if (data && data.restoredPoints > 0 && targetOrder) {
        const orderPhone = (targetOrder.mobile || targetOrder.addr?.phone || '').replace(/\D/g, '').slice(-10);
        if (orderPhone) {
          setUsers(prev => prev.map(u => {
            if ((u.mobile || u.phone || '').replace(/\D/g, '').slice(-10) === orderPhone) {
              return { ...u, points: (Number(u.points) || 0) + data.restoredPoints };
            }
            return u;
          }));
        }
      }
      showToast(`Order status updated to ${STAT[nextStatus] || 'Updated'}`);
    } catch (err) {
      showToast(`Order status updated to ${STAT[nextStatus] || 'Updated'}`);
    }
  };

  // Carousel interactive loop (manual mouse drag, momentum wheel, pause on hover, infinite wrapping)
  useEffect(() => {
    const el = carouselRef.current;
    if (!el) return;

    let isHover = false;
    let isDrag = false;
    let startX = 0;
    let startScroll = 0;
    let lastDragX = 0;
    let lastDragTime = 0;
    let dragVelocity = 0;
    let wheelMomentum = 0;
    let animId = null;
    let lastTime = 0;
    let isUserInteracting = false;
    let userInteractionTimer = null;

    const singleSetWidth = () => {
      const kids = el.firstElementChild?.children;
      if (!kids || kids.length < 26) return 0;
      const setLen = Math.floor(kids.length / 3);
      const span = kids[setLen].offsetLeft - kids[0].offsetLeft;
      return span > 0 ? span : 0;
    };

    const wrap = () => {
      const s = singleSetWidth();
      if (!s) return;
      if (el.scrollLeft < s * 0.4) {
        el.scrollLeft += s;
      } else if (el.scrollLeft > s * 1.6) {
        el.scrollLeft -= s;
      }
    };

    const onMouseOver = () => { isHover = true; };
    const onMouseOut = (e) => {
      if (!el.contains(e.relatedTarget)) {
        isHover = false;
        if (!isDrag) {
          el.classList.remove('dragging');
          el.classList.remove('drag');
        }
      }
    };

    const onMouseDown = (e) => {
      if (e.button !== 0) return;
      isDrag = true;
      isDraggingCarouselRef.current = true;
      hasDraggedCarouselRef.current = false;
      startX = e.pageX;
      startScroll = el.scrollLeft;
      lastDragX = e.pageX;
      lastDragTime = performance.now();
      dragVelocity = 0;
      wheelMomentum = 0;
      isUserInteracting = true;
      el.classList.add('dragging');
      el.classList.add('drag');
    };

    const onMouseMove = (e) => {
      if (!isDrag) return;
      const currentX = e.pageX;
      const dist = currentX - startX;
      if (Math.abs(dist) > 5) {
        hasDraggedCarouselRef.current = true;
      }
      el.scrollLeft = startScroll - dist;
      wrap();

      const now = performance.now();
      const dt = now - lastDragTime;
      if (dt > 8) {
        dragVelocity = -(currentX - lastDragX) / dt * 16;
        lastDragX = currentX;
        lastDragTime = now;
      }
    };

    const onMouseUp = () => {
      if (!isDrag) return;
      isDrag = false;
      isDraggingCarouselRef.current = false;
      el.classList.remove('dragging');
      el.classList.remove('drag');

      if (hasDraggedCarouselRef.current && Math.abs(dragVelocity) > 0.4) {
        wheelMomentum = Math.max(-25, Math.min(25, dragVelocity));
      }

      if (hasDraggedCarouselRef.current) {
        setTimeout(() => {
          hasDraggedCarouselRef.current = false;
        }, 120);
      }

      clearTimeout(userInteractionTimer);
      userInteractionTimer = setTimeout(() => {
        isUserInteracting = false;
      }, 2000);
    };

    // Wheel event with smooth momentum & normalization
    const onWheel = (e) => {
      e.preventDefault();
      let rawDelta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (e.deltaMode === 1) rawDelta *= 28;
      else if (e.deltaMode === 2) rawDelta *= 400;

      const clamped = Math.sign(rawDelta) * Math.min(Math.abs(rawDelta), 100);
      wheelMomentum += clamped * 0.18;
      wheelMomentum = Math.max(-28, Math.min(28, wheelMomentum));

      isUserInteracting = true;
      clearTimeout(userInteractionTimer);
      userInteractionTimer = setTimeout(() => {
        isUserInteracting = false;
      }, 1800);
    };

    // Touch events for mobile/tablet screens
    let touchStartX = 0;
    let touchStartScroll = 0;
    let lastTouchX = 0;
    let lastTouchTime = 0;
    let touchVelocity = 0;

    const onTouchStart = (e) => {
      if (e.touches.length !== 1) return;
      isDrag = true;
      isDraggingCarouselRef.current = true;
      hasDraggedCarouselRef.current = false;
      touchStartX = e.touches[0].pageX;
      touchStartScroll = el.scrollLeft;
      lastTouchX = e.touches[0].pageX;
      lastTouchTime = performance.now();
      touchVelocity = 0;
      wheelMomentum = 0;
      isUserInteracting = true;
    };

    const onTouchMove = (e) => {
      if (!isDrag || e.touches.length !== 1) return;
      const currentX = e.touches[0].pageX;
      const dist = currentX - touchStartX;
      if (Math.abs(dist) > 5) {
        hasDraggedCarouselRef.current = true;
      }
      el.scrollLeft = touchStartScroll - dist;
      wrap();

      const now = performance.now();
      const dt = now - lastTouchTime;
      if (dt > 8) {
        touchVelocity = -(currentX - lastTouchX) / dt * 16;
        lastTouchX = currentX;
        lastTouchTime = now;
      }
    };

    const onTouchEnd = () => {
      if (!isDrag) return;
      isDrag = false;
      isDraggingCarouselRef.current = false;
      if (hasDraggedCarouselRef.current && Math.abs(touchVelocity) > 0.4) {
        wheelMomentum = Math.max(-25, Math.min(25, touchVelocity));
      }
      if (hasDraggedCarouselRef.current) {
        setTimeout(() => {
          hasDraggedCarouselRef.current = false;
        }, 120);
      }
      clearTimeout(userInteractionTimer);
      userInteractionTimer = setTimeout(() => {
        isUserInteracting = false;
      }, 2000);
    };

    // Custom event to handle manual button clicks (< and >)
    const onManualGlide = (e) => {
      const step = e.detail?.step || 0;
      wheelMomentum += step * 0.05;
      wheelMomentum = Math.max(-28, Math.min(28, wheelMomentum));
      isUserInteracting = true;
      clearTimeout(userInteractionTimer);
      userInteractionTimer = setTimeout(() => {
        isUserInteracting = false;
      }, 2500);
    };

    el.addEventListener('mouseover', onMouseOver);
    el.addEventListener('mouseout', onMouseOut);
    el.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    el.addEventListener('orayve:glide', onManualGlide);

    // Initial positioning into middle set
    const initTimer = setTimeout(() => {
      const s = singleSetWidth();
      if (s && el) el.scrollLeft = s;
    }, 50);

    const tick = (t) => {
      // 1. Apply momentum (wheel / drag flick / manual glide)
      if (Math.abs(wheelMomentum) > 0.04) {
        el.scrollLeft += wheelMomentum;
        wheelMomentum *= 0.90;
        wrap();
      }

      // 2. Auto-scroll when not hovered, dragged, wheeling, or user-paused
      if (!isHover && !isDrag && !isUserInteracting && !isCarouselUserPausedRef.current && Math.abs(wheelMomentum) <= 0.04) {
        const dt = Math.min(50, t - lastTime || 16);
        el.scrollLeft += dt * 0.045;
        wrap();
      }

      lastTime = t;
      animId = requestAnimationFrame(tick);
    };
    animId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animId);
      clearTimeout(initTimer);
      clearTimeout(userInteractionTimer);
      el.removeEventListener('mouseover', onMouseOver);
      el.removeEventListener('mouseout', onMouseOut);
      el.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      el.removeEventListener('orayve:glide', onManualGlide);
    };
  }, [categories, view]);

  // Coupon Ticker interactive loop (smooth auto-scroll, pause on hover, wheel scroll, drag scrubbing)
  useEffect(() => {
    const el = couponTickerRef.current;
    if (!el) return;

    let isHover = false;
    let isDrag = false;
    let startX = 0;
    let startScroll = 0;
    let lastDragX = 0;
    let lastDragTime = 0;
    let dragVelocity = 0;
    let wheelMomentum = 0;
    let animId = null;
    let lastTime = 0;
    let isUserInteracting = false;
    let interactionTimer = null;

    const singleSetWidth = () => {
      const kids = el.firstElementChild?.children;
      if (!kids || kids.length < 3) return 0;
      const span = kids[1]?.offsetLeft - kids[0]?.offsetLeft;
      return span > 0 ? span : 0;
    };

    const wrap = () => {
      const s = singleSetWidth();
      if (!s) return;
      if (el.scrollLeft < s * 0.4) {
        el.scrollLeft += s;
      } else if (el.scrollLeft > s * 1.6) {
        el.scrollLeft -= s;
      }
    };

    const onMouseOver = () => { isHover = true; };
    const onMouseOut = (e) => {
      if (!el.contains(e.relatedTarget)) {
        isHover = false;
        if (!isDrag) {
          el.classList.remove('dragging');
        }
      }
    };

    const onMouseDown = (e) => {
      if (e.button !== 0) return;
      isDrag = true;
      isDraggingTickerRef.current = true;
      hasDraggedTickerRef.current = false;
      startX = e.pageX;
      startScroll = el.scrollLeft;
      lastDragX = e.pageX;
      lastDragTime = performance.now();
      dragVelocity = 0;
      wheelMomentum = 0;
      isUserInteracting = true;
      el.classList.add('dragging');
    };

    const onMouseMove = (e) => {
      if (!isDrag) return;
      const currentX = e.pageX;
      const dist = currentX - startX;
      if (Math.abs(dist) > 5) {
        hasDraggedTickerRef.current = true;
      }
      el.scrollLeft = startScroll - dist;
      wrap();

      const now = performance.now();
      const dt = now - lastDragTime;
      if (dt > 8) {
        dragVelocity = -(currentX - lastDragX) / dt * 16;
        lastDragX = currentX;
        lastDragTime = now;
      }
    };

    const onMouseUp = () => {
      if (!isDrag) return;
      isDrag = false;
      isDraggingTickerRef.current = false;
      el.classList.remove('dragging');

      if (hasDraggedTickerRef.current && Math.abs(dragVelocity) > 0.4) {
        wheelMomentum = Math.max(-25, Math.min(25, dragVelocity));
      }

      if (hasDraggedTickerRef.current) {
        setTimeout(() => {
          hasDraggedTickerRef.current = false;
        }, 120);
      }

      clearTimeout(interactionTimer);
      interactionTimer = setTimeout(() => {
        isUserInteracting = false;
      }, 2000);
    };

    // Wheel event: scrolls ticker horizontally with smooth momentum
    const onWheel = (e) => {
      e.preventDefault();
      let rawDelta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (e.deltaMode === 1) rawDelta *= 28;
      else if (e.deltaMode === 2) rawDelta *= 400;

      const clamped = Math.sign(rawDelta) * Math.min(Math.abs(rawDelta), 100);
      wheelMomentum += clamped * 0.18;
      wheelMomentum = Math.max(-26, Math.min(26, wheelMomentum));

      isUserInteracting = true;
      clearTimeout(interactionTimer);
      interactionTimer = setTimeout(() => {
        isUserInteracting = false;
      }, 1800);
    };

    // Touch events for mobile/tablet screens
    let touchStartX = 0;
    let touchStartScroll = 0;
    let lastTouchX = 0;
    let lastTouchTime = 0;
    let touchVelocity = 0;

    const onTouchStart = (e) => {
      if (e.touches.length !== 1) return;
      isDrag = true;
      isDraggingTickerRef.current = true;
      hasDraggedTickerRef.current = false;
      touchStartX = e.touches[0].pageX;
      touchStartScroll = el.scrollLeft;
      lastTouchX = e.touches[0].pageX;
      lastTouchTime = performance.now();
      touchVelocity = 0;
      wheelMomentum = 0;
      isUserInteracting = true;
    };

    const onTouchMove = (e) => {
      if (!isDrag || e.touches.length !== 1) return;
      const currentX = e.touches[0].pageX;
      const dist = currentX - touchStartX;
      if (Math.abs(dist) > 5) {
        hasDraggedTickerRef.current = true;
      }
      el.scrollLeft = touchStartScroll - dist;
      wrap();

      const now = performance.now();
      const dt = now - lastTouchTime;
      if (dt > 8) {
        touchVelocity = -(currentX - lastTouchX) / dt * 16;
        lastTouchX = currentX;
        lastTouchTime = now;
      }
    };

    const onTouchEnd = () => {
      if (!isDrag) return;
      isDrag = false;
      isDraggingTickerRef.current = false;
      if (hasDraggedTickerRef.current && Math.abs(touchVelocity) > 0.4) {
        wheelMomentum = Math.max(-25, Math.min(25, touchVelocity));
      }
      if (hasDraggedTickerRef.current) {
        setTimeout(() => {
          hasDraggedTickerRef.current = false;
        }, 120);
      }
      clearTimeout(interactionTimer);
      interactionTimer = setTimeout(() => {
        isUserInteracting = false;
      }, 2000);
    };

    el.addEventListener('mouseover', onMouseOver);
    el.addEventListener('mouseout', onMouseOut);
    el.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });

    // Initial center position into middle set
    const initTimer = setTimeout(() => {
      const s = singleSetWidth();
      if (s && el) el.scrollLeft = s;
    }, 60);

    const tick = (t) => {
      // 1. Momentum
      if (Math.abs(wheelMomentum) > 0.04) {
        el.scrollLeft += wheelMomentum;
        wheelMomentum *= 0.90;
        wrap();
      }

      // 2. Continuous auto-scroll when not hovered, not dragged, not actively wheeling
      if (!isHover && !isDrag && !isUserInteracting && Math.abs(wheelMomentum) <= 0.04) {
        const dt = Math.min(50, t - lastTime || 16);
        el.scrollLeft += dt * 0.038;
        wrap();
      }

      lastTime = t;
      animId = requestAnimationFrame(tick);
    };
    animId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animId);
      clearTimeout(initTimer);
      clearTimeout(interactionTimer);
      el.removeEventListener('mouseover', onMouseOver);
      el.removeEventListener('mouseout', onMouseOut);
      el.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, [coupons, view]);

  // Actions
  const addToCart = (pid, vid = null) => {
    const prod = products.find(p => p.id === pid);
    if (!prod) return;
    const variant = vid ? prod.v.find(v => v.id === vid) : getActiveVariant(prod);
    if (variant.stock < 1) return showToast('Out of stock', true);

    const exist = cart.find(c => c.pid === pid && c.vid === variant.id);
    if (exist) {
      if (exist.q >= variant.stock) return showToast('Max stock reached', true);
      setCart(cart.map(c => c.pid === pid && c.vid === variant.id ? { ...c, q: c.q + 1 } : c));
    } else {
      setCart([...cart, { pid, vid: variant.id, q: 1 }]);
    }
    showToast('Added to your Orayve bag');
  };

  const updateCartQty = (pid, vid, delta) => {
    const prod = products.find(p => p.id === pid);
    const variant = prod?.v.find(v => v.id === vid);
    const maxStock = variant?.stock || 99;

    setCart(prev => {
      return prev.map(item => {
        if (item.pid === pid && item.vid === vid) {
          const nextQ = delta === -99 ? 0 : item.q + delta;
          if (nextQ > maxStock) {
            showToast('Maximum available quantity reached', true);
            return { ...item, q: maxStock };
          }
          return { ...item, q: Math.max(0, nextQ) };
        }
        return item;
      }).filter(i => i.q > 0);
    });
  };

  const toggleWishlist = (pid) => {
    let nextList = [];
    let wasPresent = false;
    setWishlist(prev => {
      const has = prev.includes(pid);
      wasPresent = has;
      nextList = has ? prev.filter(id => id !== pid) : [...prev, pid];
      showToast(has ? 'Removed from wishlist' : 'Saved to wishlist');
      return nextList;
    });

    trackUserBehavior(wasPresent ? 'wishlist_remove' : 'wishlist_add', { productId: pid });

    if (currentUser?.mobile) {
      try {
        fetch('/api/users/wishlist', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mobile: currentUser.mobile, wishlist: nextList })
        }).catch(() => {});
      } catch (e) {}
    }
  };

  // Get hex code helper for color swatches
  const getColorHex = (colorName) => {
    if (!colorName || colorName === 'All') return null;
    const match = products.flatMap(p => p.v || []).find(v => v.color?.toLowerCase() === colorName?.toLowerCase());
    return match?.hex || '#B8905C';
  };

  // Comprehensive multi-channel share handler (Mobile / Tablet / PC)
  const handleShare = async (itemOrId = null) => {
    let title = 'ORAYVE · Small Details. Big Presence.';
    let text = 'Discover 260 curated luxury accessories across 13 collections on ORAYVE. 7-Day Doorstep Replacement Guarantee.';
    let url = window.location.origin;
    let image = null;

    if (itemOrId && typeof itemOrId === 'object') {
      title = itemOrId.title ? `${itemOrId.title} · ORAYVE Luxury Atelier` : title;
      text = itemOrId.text || `Discover ${itemOrId.title || 'this handcrafted luxury accessory'} on ORAYVE.`;
      url = itemOrId.url || `${window.location.origin}/?product=${itemOrId.id || ''}`;
      image = itemOrId.image || null;
    } else if (typeof itemOrId === 'string' && itemOrId !== 'store') {
      const p = products.find(x => x.id === itemOrId);
      if (p) {
        title = `${p.title} · ORAYVE Atelier`;
        text = `Discover ${p.title} (${inr(p.v?.[0]?.price || p.price)}) crafted in limited editions at ORAYVE.`;
        url = `${window.location.origin}/?product=${p.id}`;
        image = imgUrl((p.v && p.v[0]) ? p.v[0] : p);
      }
    }

    const isMobileOrTablet = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (window.innerWidth < 1024 && !!navigator.share);

    if (isMobileOrTablet && navigator.share) {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch (err) {
        if (err.name === 'AbortError') return;
      }
    }

    setShareModalData({ title, text, url, image, isMobile: isMobileOrTablet });
  };

  const copyShareLink = (pid) => {
    handleShare(pid);
  };

  const applyCouponCode = (codeToApply) => {
    const code = (codeToApply || couponInput).trim().toUpperCase();
    const cp = coupons.find(c => String(c.code || '').toUpperCase() === code && c.on);
    if (!cp) return showToast('Invalid or inactive coupon', true);
    if (cartSummary.sub < Number(cp.min || 0)) return showToast(`Minimum order ${inr(cp.min)} required`, true);

    const previewDisc = cp.type === 'P'
      ? Math.min(Math.round(cartSummary.sub * Number(cp.val || 0) / 100), Number(cp.max || cartSummary.sub))
      : Math.min(Number(cp.val || 0), cartSummary.sub);

    setAppliedCoupon(cp.code.toUpperCase());
    setCouponInput(cp.code.toUpperCase());
    showToast(`Coupon ${cp.code.toUpperCase()} applied · Saving ${inr(previewDisc)}`);
  };

  const proceedToCheckout = () => {
    if (!currentUser) {
      setAuthModal('login');
      setAuthAfterRedirect(true);
      return;
    }
    const userAddrs = addresses.filter(a => a.m === currentUser.mobile);
    if (userAddrs.length && !selectedAddrId) {
      setSelectedAddrId(userAddrs[0].id);
    }
    setCheckoutStep(1);
    setView('checkout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePlaceOrder = async () => {
    const addr = addresses.find(a => a.id === selectedAddrId);
    if (!addr) return showToast('Select or add a delivery address', true);
    if (!cartSummary.items.length) return showToast('Your bag is empty', true);

    const year = new Date().getFullYear();
    const rand = Math.floor(100000 + Math.random() * 900000);
    const orderId = `ORD-${year}-${rand}`;
    const invId = `INV-${year}-${rand}`;
    const userMobile = currentUser?.mobile || addr.mobile || addr.phone || addr.m || '9999999999';

    const auraPtsUsed = effectiveAuraDiscount;
    const finalTotalAmount = checkoutPayableTotal;

    const orderData = {
      mobile: userMobile,
      id: orderId,
      inv: invId,
      at: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
      status: 0,
      pay: paymentMethod,
      coupon: appliedCoupon,
      sub: cartSummary.sub,
      disc: cartSummary.disc,
      auraPoints: auraPtsUsed,
      total: finalTotalAmount,
      addr,
      items: cartSummary.items.map(i => ({
        title: i.p.title,
        cat: i.p.cat,
        color: i.v.color,
        sku: i.v.sku,
        hsn: i.p.hsn,
        price: i.v.price,
        qty: i.q,
        pid: i.p.id,
        vid: i.v.id
      }))
    };
    orderData.gst = computeOrderGstDetails(orderData);

    // If Aura points were redeemed, deduct from user passbook immediately
    if (auraPtsUsed > 0) {
      setWalletPoints(prev => Math.max(0, prev - auraPtsUsed));
      setWalletTransactions(prev => [
        {
          id: 'tx_redeem_' + Date.now(),
          type: 'DEBIT',
          points: auraPtsUsed,
          amount: auraPtsUsed,
          orderId: orderId,
          description: `Redeemed ${auraPtsUsed} Aura Points for Order #${orderId}`,
          status: 'SUCCESS',
          date: 'Just now'
        },
        ...prev
      ]);
      setApplyAuraPoints(false);
      setRedeemedAuraPoints(0);
    }

    // Decrement stock client-side immediately
    setProducts(prev => prev.map(p => {
      const match = cartSummary.items.filter(it => it.p.id === p.id);
      if (!match.length) return p;
      return {
        ...p,
        sold: (p.sold || 0) + match.reduce((s, it) => s + it.q, 0),
        v: p.v.map(v => {
          const m = match.find(it => it.v.id === v.id);
          return m ? { ...v, stock: Math.max(0, v.stock - m.q) } : v;
        })
      };
    }));

    // Post order to live backend (Neon PostgreSQL)
    try {
      const res = await fetch('/api/checkout/place-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: orderId,
          inv: invId,
          mobile: userMobile,
          addr,
          items: orderData.items,
          pay: paymentMethod,
          coupon: appliedCoupon,
          auraPoints: auraPtsUsed
        })
      });
      const data = await res.json();
      if (data.success && data.data) {
        setOrders(prev => [data.data, ...prev.filter(o => o.id !== data.data.id)]);
        setLastPlacedOrder(data.data);
      } else {
        setOrders(prev => [orderData, ...prev]);
        setLastPlacedOrder(orderData);
      }
    } catch {
      setOrders(prev => [orderData, ...prev]);
      setLastPlacedOrder(orderData);
    }

    // Refresh live inventory & orders from Neon DB
    refreshLiveProducts();
    refreshLiveOrders();
    broadcastLiveSync('ORDERS_UPDATED');

    setCart([]);
    setAppliedCoupon('');
    orderCompletedFlowRef.current = true;
    setCheckoutStep(3);
    playOrderSuccessSound();
    showToast(`Order ${orderId} confirmed!`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Open Product Details & Sync Latest Verified Reviews for This Product
  const openProduct = async (pid, fromView = null) => {
    const p = products.find(x => x.id === pid);
    if (!p) return;
    setDetailProduct(p);
    setGalleryIndex(0);
    setDetailTab('spec');
    setShowAllReviews(false);
    setPincodeResult(null);
    const sourceView = fromView || view;
    setNavReturnView(sourceView);
    setNavHistory(prev => [...prev, { view: sourceView, scroll: window.scrollY }]);
    setView('product');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    trackUserBehavior('product_view', {
      productId: p.id,
      productTitle: p.title,
      category: p.cat,
      color: p.v?.[0]?.color || null,
      price: p.p
    });

    try {
      const res = await fetch(`/api/catalog/products/${pid}/reviews`);
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) {
        setReviews(prev => {
          const fetchedIds = new Set(json.data.map(r => r.id));
          const keepOld = prev.filter(r => !fetchedIds.has(r.id));
          return [...json.data, ...keepOld];
        });
      }
    } catch (e) {
      console.warn('Could not sync reviews from database:', e);
    }
  };

  // Back Navigation from Product details page (returns to Orders if opened from Orders, or Store)
  const handleBackFromProduct = () => {
    if (window.history.state && typeof window.history.state.depth === 'number' && window.history.state.depth > 0) {
      window.history.back();
      return;
    }
    let target = navReturnView || 'store';
    let targetScroll = 0;
    if (navHistory.length > 0) {
      const last = navHistory[navHistory.length - 1];
      target = last.view || target;
      targetScroll = last.scroll || 0;
      setNavHistory(prev => prev.slice(0, -1));
    }
    setView(target);
    setTimeout(() => {
      window.scrollTo({ top: targetScroll, behavior: 'smooth' });
    }, 40);
  };

  // Stepper Component
  const renderStepper = (pid, vid, q) => (
    <div className="inline-flex items-center border border-ink/30 rounded-lg bg-white overflow-hidden text-xs font-bold">
      <button
        onClick={() => updateCartQty(pid, vid, -1)}
        className="w-8 py-1.5 hover:bg-bone text-sm text-ink transition"
        aria-label="Decrease"
      >−</button>
      <span className="w-6 text-center text-ink">{q}</span>
      <button
        onClick={() => updateCartQty(pid, vid, 1)}
        className="w-8 py-1.5 hover:bg-bone text-sm text-ink transition"
        aria-label="Increase"
      >+</button>
    </div>
  );

  // Stock status text
  const stockText = (v) => {
    if (v.stock < 1) return ['Out of stock', 'text-rose-700'];
    if (v.stock < 15) return ['Order quickly – going out of stock soon', 'text-amber-700'];
    return ['In stock', 'text-emerald-700'];
  };

  // Smart Search Scoring & Stemming Helper
  const normalizeSearchStem = (word) => {
    const w = (word || '').toLowerCase().trim();
    if (w.length <= 3) return w;
    if (w.endsWith('ches') || w.endsWith('shes') || w.endsWith('xes') || w.endsWith('ses')) return w.slice(0, -2);
    if (w.endsWith('ies') && w.length > 4) return w.slice(0, -3) + 'y';
    if (w.endsWith('s') && !w.endsWith('ss')) return w.slice(0, -1);
    return w;
  };

  const scoreProductMatch = useCallback((p, rawQuery) => {
    const q = (rawQuery || '').trim().toLowerCase();
    if (!q) return 1;
    const title = (p.title || '').toLowerCase();
    const cat = (p.cat || '').toLowerCase();
    const design = (p.design || '').toLowerCase();
    const variantText = (p.v || []).map(v => `${v.color || ''} ${v.sku || ''}`).join(' ').toLowerCase();
    const combined = `${title} ${cat} ${design} ${variantText}`;

    const tokens = q.split(/\s+/).filter(Boolean);
    let score = 0;

    if (title.startsWith(q)) score += 140;
    else if (title.includes(q)) score += 90;
    if (cat.startsWith(q)) score += 100;
    else if (cat.includes(q)) score += 70;
    if (design.includes(q)) score += 60;
    if (variantText.includes(q)) score += 35;

    let matchedTokens = 0;
    for (const tok of tokens) {
      const stem = normalizeSearchStem(tok);
      let hit = false;
      if (title.includes(tok) || (stem.length >= 3 && title.includes(stem))) {
        score += 50;
        hit = true;
      }
      if (cat.includes(tok) || (stem.length >= 3 && cat.includes(stem))) {
        score += 40;
        hit = true;
      }
      if (design.includes(tok) || (stem.length >= 3 && design.includes(stem))) {
        score += 30;
        hit = true;
      }
      if (variantText.includes(tok) || (stem.length >= 3 && variantText.includes(stem))) {
        score += 20;
        hit = true;
      }
      if (hit) matchedTokens++;
    }

    if (tokens.length > 1 && matchedTokens < tokens.length && !combined.includes(q)) {
      return 0;
    }
    return score;
  }, []);

  // Close search autocomplete dropdown when clicking outside
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target)) {
        setShowSearchDropdown(false);
        setActiveSuggestIndex(-1);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('touchstart', handleOutsideClick);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('touchstart', handleOutsideClick);
    };
  }, []);

  // Live Autocomplete Suggestions (Categories + Related Products)
  const searchSuggestions = useMemo(() => {
    const raw = searchQuery.trim();
    if (!raw) return { categories: [], items: [], totalMatches: 0 };
    const qLower = raw.toLowerCase();
    const qStem = normalizeSearchStem(qLower);

    const matchedCategories = categories
      .map(c => ({
        name: c.name,
        count: products.filter(p => p.cat === c.name).length
      }))
      .filter(c => {
        const cLower = c.name.toLowerCase();
        return cLower.includes(qLower) || (qStem.length >= 3 && cLower.includes(qStem));
      })
      .slice(0, 4);

    const scored = products
      .map(p => ({ p, score: scoreProductMatch(p, raw) }))
      .filter(x => x.score > 0)
      .sort((a, b) => b.score - a.score || (b.p.rate || 0) - (a.p.rate || 0));

    return {
      categories: matchedCategories,
      items: scored.slice(0, 7).map(x => x.p),
      totalMatches: scored.length
    };
  }, [searchQuery, products, categories, scoreProductMatch]);

  // Execute search, log telemetry, switch to store & scroll smoothly to results
  const executeSearch = (rawQuery) => {
    const trimmed = (rawQuery !== undefined ? rawQuery : searchQuery).trim();
    setShowSearchDropdown(false);
    setActiveSuggestIndex(-1);
    setOnlyWishlist(false);
    setSelectedColor('All');
    if (trimmed) {
      setSelectedCat('All Categories');
    }
    setCurrentPage(1);
    const wasNotStore = view !== 'store';
    if (wasNotStore) setView('store');

    if (trimmed) {
      const matchCount = products.filter(p => scoreProductMatch(p, trimmed) > 0).length;
      fetch('/api/catalog/search-log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: trimmed,
          resultsCount: matchCount,
          userMobile: currentUser?.mobile || null,
          sessionId: getVisitorSessionId()
        })
      }).then(() => fetchRecommendations()).catch(() => {});
    }

    setTimeout(() => {
      const target = searchResultsRef.current || document.getElementById('search-results-section');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, wasNotStore ? 140 : 40);
  };

  // Highlight matching characters in dropdown title
  const renderHighlightedTitle = (title, query) => {
    const q = (query || '').trim();
    if (!q) return title;
    const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${escaped})`, 'ig');
    const parts = String(title).split(regex);
    return parts.map((part, idx) =>
      part.toLowerCase() === q.toLowerCase() ? (
        <mark key={idx} className="bg-amber-200/80 text-ink font-extrabold px-0.5 rounded-xs">
          {part}
        </mark>
      ) : (
        <span key={idx}>{part}</span>
      )
    );
  };

  // Filtered products list
  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim();
    let list = products
      .map(p => {
        const matchCat = selectedCat === 'All Categories' || p.cat === selectedCat;
        const pGender = p.targetGender || inferTargetGender(p.cat, p.title, 0);
        const matchGender = selectedGender === 'All' || pGender === selectedGender || pGender === 'Unisex';
        const score = q ? scoreProductMatch(p, q) : 1;
        const matchColor = selectedColor === 'All' || p.v.some(v => v.color === selectedColor);
        const matchWish = !onlyWishlist || wishlist.includes(p.id);
        return { p, score, ok: matchCat && matchGender && score > 0 && matchColor && matchWish };
      })
      .filter(x => x.ok);

    if (sortBy === 'rating') list.sort((a, b) => b.p.rate - a.p.rate);
    else if (sortBy === 'asc') list.sort((a, b) => getActiveVariant(a.p).price - getActiveVariant(b.p).price);
    else if (sortBy === 'desc') list.sort((a, b) => getActiveVariant(b.p).price - getActiveVariant(a.p).price);
    else if (q) list.sort((a, b) => b.score - a.score || (b.p.rate || 0) - (a.p.rate || 0));

    return list.map(x => x.p);
  }, [products, selectedCat, selectedGender, searchQuery, selectedColor, sortBy, onlyWishlist, wishlist, activeVariants, scoreProductMatch]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const displayedProducts = filteredProducts.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  // Auto-open product from shared URL (?product=... or #PROD-...)
  useEffect(() => {
    if (!products.length) return;
    const params = new URLSearchParams(window.location.search);
    const sharedPid = params.get('product') || (window.location.hash ? window.location.hash.replace('#', '') : null);
    if (sharedPid && sharedPid !== 'store' && sharedPid !== 'admin' && sharedPid !== 'cart' && sharedPid !== 'orders') {
      const found = products.find(p => p.id === sharedPid);
      if (found) {
        openProduct(found.id);
      }
    }
  }, [products]);

  // Available colors for current category
  const availableColors = useMemo(() => {
    const scope = selectedCat === 'All Categories' ? products : products.filter(p => p.cat === selectedCat);
    return ['All', ...new Set(scope.flatMap(p => p.v.map(v => v.color)))];
  }, [products, selectedCat]);

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-bone text-ink font-sans flex flex-col selection:bg-brass selection:text-ink">
      
      {/* ==================================================================== */}
      {/* HEADER                                                               */}
      {/* ==================================================================== */}
      <header className="sticky top-0 z-40 w-full max-w-full overflow-x-clip bg-white/95 backdrop-blur-md text-ink border-b border-brass/25 shadow-xs">
        {view === 'admin' ? (
          /* ================================================================= */
          /* DEDICATED ADMIN HEADER                                            */
          /* ================================================================= */
          <div className="w-full max-w-[1400px] mx-auto px-2 sm:px-4 py-2 sm:py-2.5 flex items-center justify-between gap-1.5 sm:gap-3 min-w-0">
            {/* Logo with Admin Console Badge */}
            <div className="flex items-center gap-1.5 sm:gap-3 shrink-0 min-w-0">
              <button
                onClick={() => {
                  setView('admin');
                  if (adminLoggedIn) setAdminTab('analytics');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="serif text-lg sm:text-xl tracking-wide flex items-center gap-1.5 sm:gap-2 hover:opacity-90 shrink-0"
              >
                <svg width="24" height="24" className="sm:w-7 sm:h-7" viewBox="0 0 64 64" fill="none">
                  <circle cx="25" cy="32" r="16" stroke="#A67F4E" strokeWidth="3.2" />
                  <circle cx="39" cy="32" r="16" stroke="#2C2A29" strokeWidth="3.2" />
                </svg>
                <span>Orayve</span>
              </button>
              <span className="px-1.5 sm:px-2.5 py-0.5 rounded-full text-[9px] sm:text-[10px] font-extrabold tracking-wider sm:tracking-widest bg-brass text-ink uppercase shadow-sm shrink-0">
                <span className="xs:hidden">ADMIN</span>
                <span className="hidden xs:inline">ADMIN CONSOLE</span>
              </span>
              {adminLoggedIn && (
                <span className={`hidden md:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider shrink-0 ${
                  adminRole === 'SUPER_ADMIN' ? 'bg-amber-500/25 text-amber-300 border border-gold/50' : 'bg-blue-500/25 text-blue-200 border border-blue-400/50'
                }`}>
                  {adminRole === 'SUPER_ADMIN' ? <Crown className="w-2.5 h-2.5" /> : <Eye className="w-2.5 h-2.5" />}
                  <span>{adminRole === 'SUPER_ADMIN' ? 'Super Admin' : 'Staff Viewer'}</span>
                </span>
              )}
            </div>

            {adminLoggedIn ? (
              <>
                {/* Admin Header Quick Context Pill (Desktop) */}
                <div className="hidden lg:flex items-center gap-2 text-xs text-bone/75 font-medium">
                  <span className="px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                    <span>Live Management Console</span>
                  </span>
                </div>

                {/* Admin Right Controls */}
                <div className="flex items-center gap-1.5 sm:gap-2.5 text-xs font-semibold shrink-0">
                  {/* Mobile Left Sections Drawer Trigger */}
                  <button
                    type="button"
                    onClick={() => setMobileAdminDrawerOpen(true)}
                    aria-label="Open admin sections menu"
                    className="md:hidden flex items-center gap-1 px-2.5 py-1 rounded-full bg-brass text-ink font-extrabold text-[10px] shadow-sm cursor-pointer shrink-0 active:scale-95"
                  >
                    <Menu className="w-3 h-3" strokeWidth={2.2} />
                    <span>Menu</span>
                  </button>

                  {/* Real-time Data Sync Status Pill */}
                  <button
                    onClick={() => {
                      refreshLiveOrders();
                      refreshLiveProducts();
                      refreshLiveUsers();
                      refreshLiveNotifications();
                      refreshStaffList();
                      updateSyncTimestamp();
                      showToast('Database refreshed');
                    }}
                    className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 sm:py-1.5 rounded-full bg-white/10 hover:bg-white/15 text-bone border border-brass/30 transition text-[10px] sm:text-[11px] font-mono shadow-sm shrink-0 cursor-pointer"
                    title="Click to refresh live data from database"
                  >
                    <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-emerald-400 animate-pulse shrink-0"></span>
                    <span className="hidden md:inline text-bone/60">Updated:</span>
                    <span className="font-bold text-bone hidden xs:inline">{lastUpdatedTime}</span>
                    <RefreshCw className="w-3 h-3 text-gold/80 hover:text-gold shrink-0" />
                  </button>

                  {/* View Storefront Toggle */}
                  <button
                    onClick={() => {
                      setView(view === 'admin' ? 'store' : 'admin');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 sm:py-1.5 rounded-full border border-brass/40 text-bone hover:bg-white/10 transition text-[10px] sm:text-xs font-bold cursor-pointer shrink-0"
                    title="Switch to customer storefront"
                  >
                    <Store className="w-3.5 h-3.5 text-gold" />
                    <span className="hidden xs:inline">Store</span>
                  </button>

                  {/* Admin 3-Dot Overflow Menu - Always Visible & Fully Clickable */}
                  <div className="relative shrink-0">
                    <button
                      onClick={() => setMenuOpen(!menuOpen)}
                      aria-label="Admin options menu"
                      className="w-8 h-8 sm:w-9 sm:h-9 rounded-full border border-brass/50 bg-white/10 hover:bg-white/20 flex items-center justify-center transition text-bone shadow-xs shrink-0 cursor-pointer active:scale-95"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>

                    {menuOpen && (
                      <>
                        <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)}></div>
                        <div className="absolute right-0 top-10 sm:top-11 z-50 w-64 max-h-[85vh] overflow-y-auto bg-white text-ink rounded-xl shadow-2xl border border-ink/10 py-1 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
                          <div className="px-4 py-2.5 border-b text-xs bg-ink text-bone">
                            <span className="text-[10px] tracking-wider uppercase text-brass font-bold block">Authenticated As</span>
                            <b className="block text-sm">{adminName || (adminRole === 'SUPER_ADMIN' ? 'Super Admin' : 'Staff Viewer')}</b>
                            <p className="text-bone/60 text-[10px] flex items-center gap-1 mt-0.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span> Neon DB Connected
                            </p>
                          </div>

                          <button
                            onClick={() => {
                              setMenuOpen(false);
                              setView('admin');
                              setMobileAdminDrawerOpen(true);
                            }}
                            className="md:hidden w-full text-left px-4 py-2.5 text-xs font-extrabold text-ink bg-amber-50/70 hover:bg-amber-100 flex items-center justify-between border-b border-ink/10"
                          >
                            <span className="flex items-center gap-2"><Menu className="w-3.5 h-3.5 text-brass" /> Open Sections &amp; Topics</span>
                            <ChevronRight className="w-3.5 h-3.5 text-brass" />
                          </button>

                          <button
                            onClick={() => {
                              setMenuOpen(false);
                              setView('admin');
                              setAdminTab('analytics');
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className={`w-full text-left px-4 py-2.5 text-xs font-semibold flex items-center gap-2 transition ${adminTab === 'analytics' ? 'bg-amber-50 text-brass font-bold' : 'hover:bg-bone'}`}
                          >
                            <BarChart3 className="w-3.5 h-3.5 text-brass" />
                            <span>Analytics Dashboard</span>
                          </button>

                          <button
                            onClick={() => {
                              setMenuOpen(false);
                              setView('admin');
                              setAdminTab('orders');
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className={`w-full text-left px-4 py-2.5 text-xs font-semibold flex items-center justify-between transition ${adminTab === 'orders' ? 'bg-amber-50 text-brass font-bold' : 'hover:bg-bone'}`}
                          >
                            <span className="flex items-center gap-2"><Package className="w-3.5 h-3.5 text-brass" /> Live Orders</span>
                            <span className="bg-brass text-ink px-1.5 py-0.5 rounded-full font-bold text-[10px]">{orders.length}</span>
                          </button>

                          <button
                            onClick={() => {
                              setMenuOpen(false);
                              setView('admin');
                              setAdminTab('products');
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className={`w-full text-left px-4 py-2.5 text-xs font-semibold flex items-center justify-between transition ${adminTab === 'products' ? 'bg-amber-50 text-brass font-bold' : 'hover:bg-bone'}`}
                          >
                            <span className="flex items-center gap-2"><Tag className="w-3.5 h-3.5 text-brass" /> Product &amp; Stock Manager</span>
                            <span className="bg-ink/10 text-ink px-1.5 py-0.5 rounded-full font-bold text-[10px]">{products.length}</span>
                          </button>

                          <button
                            onClick={() => {
                              setMenuOpen(false);
                              setView('admin');
                              setAdminTab('categories');
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className={`w-full text-left px-4 py-2.5 text-xs font-semibold flex items-center justify-between transition ${adminTab === 'categories' ? 'bg-amber-50 text-brass font-bold' : 'hover:bg-bone'}`}
                          >
                            <span className="flex items-center gap-2"><Layers className="w-3.5 h-3.5 text-brass" /> Categories</span>
                            <span className="bg-ink/10 text-ink px-1.5 py-0.5 rounded-full font-bold text-[10px]">{categories.length}</span>
                          </button>

                          <button
                            onClick={() => {
                              setMenuOpen(false);
                              setView('admin');
                              setAdminTab('users');
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className={`w-full text-left px-4 py-2.5 text-xs font-semibold flex items-center justify-between transition ${adminTab === 'users' ? 'bg-amber-50 text-brass font-bold' : 'hover:bg-bone'}`}
                          >
                            <span className="flex items-center gap-2"><Users className="w-3.5 h-3.5 text-brass" /> Customer Directory</span>
                            <span className="bg-ink/10 text-ink px-1.5 py-0.5 rounded-full font-bold text-[10px]">{users.length}</span>
                          </button>

                          <button
                            onClick={() => {
                              setMenuOpen(false);
                              setView('admin');
                              setAdminTab('wallets');
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className={`w-full text-left px-4 py-2.5 text-xs font-semibold flex items-center gap-2 transition ${adminTab === 'wallets' ? 'bg-amber-50 text-brass font-bold' : 'hover:bg-bone'}`}
                          >
                            <Wallet className="w-3.5 h-3.5 text-brass" />
                            <span>Aura Wallets &amp; Points</span>
                          </button>

                          <button
                            onClick={() => {
                              setMenuOpen(false);
                              setView('admin');
                              setAdminTab('coupons');
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className={`w-full text-left px-4 py-2.5 text-xs font-semibold flex items-center gap-2 transition ${adminTab === 'coupons' ? 'bg-amber-50 text-brass font-bold' : 'hover:bg-bone'}`}
                          >
                            <Ticket className="w-3.5 h-3.5 text-brass" />
                            <span>Discount Coupons</span>
                          </button>

                          {adminRole === 'SUPER_ADMIN' && (
                            <button
                              onClick={() => {
                                setMenuOpen(false);
                                setView('admin');
                                setAdminTab('feedbacks');
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                              }}
                              className={`w-full text-left px-4 py-2.5 text-xs font-semibold flex items-center justify-between transition ${adminTab === 'feedbacks' ? 'bg-amber-50 text-brass font-bold' : 'hover:bg-bone'}`}
                            >
                              <span className="flex items-center gap-2"><MessageSquare className="w-3.5 h-3.5 text-brass" /> Guestbook Feedbacks</span>
                              {adminFeedbacks.length > 0 && (
                                <span className="px-1.5 py-0.5 rounded-full bg-brass text-ink text-[10px] font-bold">
                                  {adminFeedbacks.length}
                                </span>
                              )}
                            </button>
                          )}

                          <button
                            onClick={() => {
                              setMenuOpen(false);
                              setView('admin');
                              setAdminTab('notifications');
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className={`w-full text-left px-4 py-2.5 text-xs font-semibold flex items-center justify-between transition ${adminTab === 'notifications' ? 'bg-amber-50 text-brass font-bold' : 'hover:bg-bone'}`}
                          >
                            <span className="flex items-center gap-2"><Bell className="w-3.5 h-3.5 text-brass" /> Audit &amp; Settlement Logs</span>
                            {adminNotifications.length > 0 && (
                              <span className="px-1.5 py-0.5 rounded-full bg-brass text-ink text-[10px] font-bold">
                                {adminNotifications.length}
                              </span>
                            )}
                          </button>

                          {adminRole === 'SUPER_ADMIN' && (
                            <button
                              onClick={() => {
                                setMenuOpen(false);
                                setView('admin');
                                setAdminTab('staff');
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                              }}
                              className={`w-full text-left px-4 py-2.5 text-xs font-semibold flex items-center gap-2 transition ${adminTab === 'staff' ? 'bg-amber-50 text-brass font-bold' : 'hover:bg-bone'}`}
                            >
                              <ShieldCheck className="w-3.5 h-3.5 text-brass" />
                              <span>Admins &amp; Staff Roles</span>
                            </button>
                          )}

                          <button
                            onClick={() => {
                              setMenuOpen(false);
                              refreshLiveOrders();
                              refreshLiveProducts();
                              refreshLiveUsers();
                              updateSyncTimestamp();
                              showToast('Database synchronized');
                            }}
                            className="w-full text-left px-4 py-2.5 hover:bg-bone text-xs font-semibold border-t border-ink/5 flex items-center gap-2"
                          >
                            <RefreshCw className="w-3.5 h-3.5 text-ink/70" />
                            <span>Sync Database Now</span>
                          </button>

                          <button
                            onClick={() => {
                              setMenuOpen(false);
                              setView(view === 'admin' ? 'store' : 'admin');
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className="w-full text-left px-4 py-2.5 hover:bg-bone text-xs font-semibold flex items-center gap-2"
                          >
                            {view === 'admin' ? <Store className="w-3.5 h-3.5 text-brass" /> : <ShieldCheck className="w-3.5 h-3.5 text-brass" />}
                            <span>{view === 'admin' ? 'Switch to Storefront' : 'Open Admin Console'}</span>
                          </button>

                          <div className="border-t border-ink/10">
                            <button
                              onClick={() => {
                                setMenuOpen(false);
                                handleAdminLogout();
                              }}
                              className="w-full text-left px-4 py-2.5 hover:bg-rose-50 text-xs font-bold text-rose-700 flex items-center gap-2"
                            >
                              <LogOut className="w-3.5 h-3.5" />
                              <span>Sign out Admin</span>
                            </button>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setView('store');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-brass/40 text-bone hover:bg-white/10 transition text-xs font-semibold"
                >
                  <Store className="w-3.5 h-3.5 text-gold" />
                  <span>Return to Storefront</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          /* ================================================================= */
          /* CUSTOMER STOREFRONT HEADER                                        */
          /* ================================================================= */
          <div className="w-full px-3 sm:px-6 lg:px-10 py-2.5 sm:py-3.5 flex items-center gap-2 sm:gap-4 justify-between">
            {/* Left-Aligned Brand ORAYVE + Capitalized Single-Line Tagline (Moves cleanly below ORAYVE on mobile when Search is open) */}
            <div className={`flex ${mobileSearchOpen ? 'flex-col items-start gap-0.5 sm:flex-row sm:items-center sm:gap-3.5' : 'flex-row items-center gap-2 sm:gap-3.5'} shrink-0 min-w-0 transition-all duration-300`}>
              <button
                onClick={() => {
                  setSelectedCat('All Categories');
                  setSelectedGender('All');
                  setMobileSectionFocused(false);
                  setSearchQuery('');
                  setOnlyWishlist(false);
                  setView('store');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="serif text-base sm:text-2xl lg:text-[28px] font-bold tracking-[0.1em] sm:tracking-[0.16em] flex items-center gap-1.5 sm:gap-2.5 hover:opacity-90 shrink-0 cursor-pointer uppercase"
                title="ORAYVE Atelier"
              >
                <svg viewBox="0 0 64 64" fill="none" className="w-5 h-5 sm:w-8 sm:h-8 lg:w-9 lg:h-9 shrink-0">
                  <circle cx="25" cy="32" r="16" stroke="#A67F4E" strokeWidth="3.2" />
                  <circle cx="39" cy="32" r="16" stroke="#2C2A29" strokeWidth="3.2" />
                </svg>
                <span>ORAYVE</span>
              </button>
              <span className={`${mobileSearchOpen ? 'text-[6.5px] sm:text-xs lg:text-[13px]' : 'text-[7px] sm:text-xs lg:text-[13px]'} text-ink/50 font-semibold tracking-[0.1em] sm:tracking-[0.2em] uppercase drop-shadow-[0_1px_2px_rgba(0,0,0,0.12)] whitespace-nowrap shrink-0 transition-all duration-300`}>
                SMALL DETAILS BIG PRESENCE
              </span>
            </div>

            {/* Clean Personal-Brand Header Controls (All Screens: Mobile, Laptop & PC): Left-Expanding Search + Search Icon + Sign In (or Bag) + 3-Dots */}
            <div className="flex items-center justify-end gap-1.5 sm:gap-2.5 ml-auto min-w-0">
              {/* Inline Left-Expanding Search Bar */}
              <form
                ref={searchContainerRef}
                onSubmit={e => {
                  e.preventDefault();
                  if (activeSuggestIndex >= 0 && searchSuggestions.items[activeSuggestIndex]) {
                    const picked = searchSuggestions.items[activeSuggestIndex];
                    setShowSearchDropdown(false);
                    setActiveSuggestIndex(-1);
                    fetch('/api/catalog/search-log', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        query: searchQuery.trim(),
                        resultsCount: searchSuggestions.totalMatches,
                        selectedProductId: picked.id,
                        userMobile: currentUser?.mobile || null
                      })
                    }).catch(() => {});
                    openProduct(picked.id, 'store');
                    return;
                  }
                  executeSearch(searchQuery);
                }}
                className={`${mobileSearchOpen ? 'w-[44vw] sm:w-64 md:w-80 lg:w-96 opacity-100 overflow-visible pointer-events-auto' : 'w-0 opacity-0 overflow-hidden pointer-events-none'} relative z-40 transition-all duration-300 ease-out shrink`}
              >
                <div className="relative flex items-center w-full">
                  <input
                    id="q"
                    ref={searchInputRef}
                    type="text"
                    autoComplete="off"
                    value={searchQuery}
                    onFocus={() => {
                      if (searchQuery.trim().length > 0) setShowSearchDropdown(true);
                    }}
                    onChange={e => {
                      const val = e.target.value;
                      setSearchQuery(val);
                      setCurrentPage(1);
                      setActiveSuggestIndex(-1);
                      setShowSearchDropdown(val.trim().length > 0);
                      if (val.trim() && selectedCat !== 'All Categories') {
                        setSelectedCat('All Categories');
                      }
                      if (view !== 'store') setView('store');
                    }}
                    onKeyDown={e => {
                      if (!showSearchDropdown || !searchSuggestions.items.length) return;
                      if (e.key === 'ArrowDown') {
                        e.preventDefault();
                        setActiveSuggestIndex(prev => Math.min(searchSuggestions.items.length - 1, prev + 1));
                      } else if (e.key === 'ArrowUp') {
                        e.preventDefault();
                        setActiveSuggestIndex(prev => Math.max(-1, prev - 1));
                      } else if (e.key === 'Escape') {
                        setShowSearchDropdown(false);
                        setActiveSuggestIndex(-1);
                      }
                    }}
                    placeholder="Search wallets, watches, belts..."
                    className="w-full bg-bone/80 border border-brass/40 rounded-full pl-3.5 pr-14 py-1.5 sm:py-2 text-ink placeholder-ink/45 focus:outline-none focus:ring-1 focus:ring-brass text-xs sm:text-sm"
                  />

                  <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          setShowSearchDropdown(false);
                          setActiveSuggestIndex(-1);
                          setCurrentPage(1);
                        }}
                        aria-label="Clear search"
                        title="Clear search"
                        className="w-6 h-6 rounded-full text-ink/60 hover:text-ink hover:bg-ink/10 flex items-center justify-center transition cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      type="submit"
                      aria-label="Search"
                      title="Search products"
                      className="px-2.5 py-1 rounded-full bg-gradient-to-r from-brass to-gold text-ink hover:brightness-110 active:scale-95 transition flex items-center gap-1 text-[11px] font-bold shadow-sm cursor-pointer shrink-0"
                    >
                      <Search className="w-3 h-3" strokeWidth={2.2} />
                    </button>
                  </div>
                </div>

                {/* Live Related Items Autocomplete Dropdown */}
                {showSearchDropdown && searchQuery.trim().length > 0 && (
                  <div className="absolute left-0 right-0 top-full mt-1.5 z-50 bg-white text-ink rounded-2xl shadow-2xl border border-brass/50 overflow-hidden max-h-[68vh] flex flex-col animate-in fade-in zoom-in-95 duration-150 min-w-[260px] sm:min-w-[320px]">
                    <div className="px-3.5 py-2 bg-bone/70 border-b border-ink/10 flex items-center justify-between text-[11px]">
                      <span className="font-bold text-ink/80 truncate">
                        Related items for <span className="text-brass font-extrabold">"{searchQuery.trim()}"</span>
                      </span>
                      <span className="text-[10px] font-mono font-bold bg-ink/10 text-ink px-2 py-0.5 rounded-full shrink-0">
                        {searchSuggestions.totalMatches} match{searchSuggestions.totalMatches === 1 ? '' : 'es'}
                      </span>
                    </div>

                    <div className="overflow-y-auto divide-y divide-ink/5">
                      {searchSuggestions.categories.length > 0 && (
                        <div className="p-2.5 bg-amber-50/40 flex flex-wrap items-center gap-1.5">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-ink/50 mr-1">Collections:</span>
                          {searchSuggestions.categories.map(cat => (
                            <button
                              key={cat.name}
                              type="button"
                              onClick={() => {
                                setSelectedCat(cat.name);
                                setSearchQuery('');
                                setShowSearchDropdown(false);
                                setCurrentPage(1);
                                if (view !== 'store') setView('store');
                                setTimeout(() => {
                                  const target = searchResultsRef.current || document.getElementById('search-results-section');
                                  if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                                }, 60);
                              }}
                              className="px-2.5 py-1 rounded-full bg-white border border-brass/40 hover:bg-brass hover:text-ink text-[11px] font-bold text-ink flex items-center gap-1.5 shadow-2xs transition cursor-pointer"
                            >
                              <Tag className="w-3 h-3 text-brass" />
                              <span>{cat.name}</span>
                              <span className="text-[10px] text-ink/50">({cat.count})</span>
                            </button>
                          ))}
                        </div>
                      )}

                      {searchSuggestions.items.length > 0 ? (
                        searchSuggestions.items.map((prod, idx) => {
                          const firstVar = getActiveVariant(prod);
                          const isHighlighted = idx === activeSuggestIndex;
                          return (
                            <button
                              key={prod.id}
                              type="button"
                              onMouseEnter={() => setActiveSuggestIndex(idx)}
                              onClick={() => {
                                setShowSearchDropdown(false);
                                setActiveSuggestIndex(-1);
                                fetch('/api/catalog/search-log', {
                                  method: 'POST',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify({
                                    query: searchQuery.trim(),
                                    resultsCount: searchSuggestions.totalMatches,
                                    selectedProductId: prod.id,
                                    userMobile: currentUser?.mobile || null
                                  })
                                }).catch(() => {});
                                openProduct(prod.id, 'store');
                              }}
                              className={`w-full text-left px-3 py-2 flex items-center gap-2.5 transition cursor-pointer ${
                                isHighlighted ? 'bg-amber-50' : 'hover:bg-bone/70'
                              }`}
                            >
                              <img
                                src={imgUrl(firstVar)}
                                alt={prod.title}
                                onError={e => { e.currentTarget.src = FB; }}
                                className="w-10 h-10 rounded-lg object-cover border border-ink/10 shrink-0 bg-bone"
                              />
                              <div className="min-w-0 flex-1">
                                <p className="text-xs font-semibold text-ink truncate">
                                  {renderHighlightedTitle(prod.title, searchQuery)}
                                </p>
                                <p className="text-[10px] text-ink/60 truncate flex items-center gap-1">
                                  <span>{prod.cat} · {prod.design} ·</span>
                                  <Star className="w-2.5 h-2.5 fill-brass text-brass inline" />
                                  <span>{prod.rate}</span>
                                </p>
                              </div>
                              <div className="text-right shrink-0">
                                <span className="text-xs font-extrabold text-ink block">{inr(firstVar.price)}</span>
                                <span className="text-[10px] text-brass font-bold">View →</span>
                              </div>
                            </button>
                          );
                        })
                      ) : (
                        <div className="p-4 text-center text-xs text-ink/60">
                          No items closely match "{searchQuery.trim()}". Try searching wallets, socks, belts, watches, or rings.
                        </div>
                      )}
                    </div>

                    {searchSuggestions.totalMatches > 0 && (
                      <button
                        type="button"
                        onClick={() => executeSearch(searchQuery)}
                        className="w-full px-3.5 py-2.5 bg-ink text-bone hover:bg-brass hover:text-ink text-xs font-bold flex items-center justify-between transition cursor-pointer border-t border-ink/10 shrink-0"
                      >
                        <span className="flex items-center gap-1.5">
                          <Search className="w-3.5 h-3.5" />
                          <span>View all {searchSuggestions.totalMatches} results for "{searchQuery.trim()}"</span>
                        </span>
                        <span>↓</span>
                      </button>
                    )}
                  </div>
                )}
              </form>

              <button
                type="button"
                onClick={() => {
                  const next = !mobileSearchOpen;
                  setMobileSearchOpen(next);
                  if (next) {
                    if (searchInputRef.current) searchInputRef.current.focus();
                    requestAnimationFrame(() => searchInputRef.current?.focus());
                    setTimeout(() => searchInputRef.current?.focus(), 60);
                  }
                }}
                aria-label="Toggle Search"
                className={`w-8 h-8 sm:w-10 sm:h-10 lg:w-11 lg:h-11 rounded-full border flex items-center justify-center transition cursor-pointer shrink-0 ${
                  mobileSearchOpen ? 'bg-ink text-bone border-ink' : 'border-brass/30 bg-bone/70 text-ink hover:bg-brass/15'
                }`}
              >
                <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4 lg:w-5 lg:h-5" />
              </button>

              {!currentUser ? (
                <button
                  type="button"
                  onClick={() => setAuthModal('login')}
                  className="px-3 py-1.5 sm:px-5 sm:py-2 lg:px-6 lg:py-2.5 rounded-full bg-ink text-bone hover:bg-brass text-[11px] sm:text-xs lg:text-sm font-semibold tracking-wide flex items-center gap-1 shrink-0 cursor-pointer active:scale-95 transition"
                >
                  <span>Sign in</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setView('cart');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="px-2.5 py-1.5 sm:px-4 sm:py-2 lg:px-5 lg:py-2.5 rounded-full border border-brass/30 bg-bone/70 hover:bg-brass/15 text-ink text-[11px] sm:text-xs lg:text-sm font-semibold flex items-center gap-1.5 shrink-0 cursor-pointer active:scale-95 transition"
                  title="Shopping Bag"
                >
                  <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-brass" />
                  <span>{cartSummary.count}</span>
                </button>
              )}

              {/* 3-Dots Overflow Menu (Holds all secondary navigation cleanly) */}
              <div className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => setMenuOpen(!menuOpen)}
                  className="w-8 h-8 sm:w-10 sm:h-10 lg:w-11 lg:h-11 rounded-full border border-brass/35 bg-bone text-ink hover:bg-brass/15 flex items-center justify-center shrink-0 cursor-pointer shadow-2xs active:scale-95 transition"
                  title="Menu"
                  aria-label="More options"
                >
                  <MoreVertical className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>

                {menuOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)}></div>
                    <div className="absolute right-0 top-10 z-50 w-64 bg-white text-ink rounded-2xl shadow-2xl border border-brass/30 py-1.5 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
                      {currentUser && (
                        <div className="px-4 py-2.5 border-b border-ink/10 text-xs bg-bone/60">
                          <b className="block truncate text-ink">{currentUser.name}</b>
                          <p className="text-ink/60 text-[11px]">+91 {currentUser.mobile}</p>
                        </div>
                      )}
                      <button
                        onClick={() => {
                          setMenuOpen(false);
                          if (currentUser) setView('orders');
                          else setAuthModal('login');
                        }}
                        className="w-full text-left px-4 py-2.5 hover:bg-bone/70 text-xs font-semibold text-ink flex items-center gap-2.5 cursor-pointer"
                      >
                        <User className="w-3.5 h-3.5 text-brass" />
                        <span>{currentUser ? 'My Account' : 'Sign in / Register'}</span>
                      </button>
                      <button
                        onClick={() => {
                          setMenuOpen(false);
                          setView('cart');
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="w-full text-left px-4 py-2.5 hover:bg-bone/70 text-xs font-semibold text-ink flex items-center justify-between cursor-pointer"
                      >
                        <span className="flex items-center gap-2.5">
                          <ShoppingBag className="w-3.5 h-3.5 text-brass" />
                          <span>Shopping Bag</span>
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-bone text-ink text-[10px] font-bold border border-brass/30">{cartSummary.count}</span>
                      </button>
                      <button
                        onClick={() => {
                          setMenuOpen(false);
                          setView('orders');
                        }}
                        className="w-full text-left px-4 py-2.5 hover:bg-bone/70 text-xs font-semibold text-ink flex items-center gap-2.5 cursor-pointer"
                      >
                        <Package className="w-3.5 h-3.5 text-brass" />
                        <span>My Orders ({orders.filter(o => (o.mobile || o.addr?.phone || '').replace(/[^0-9]/g, '').slice(-10) === (currentUser?.mobile || '').replace(/[^0-9]/g, '').slice(-10)).length})</span>
                      </button>
                      <button
                        onClick={() => {
                          setMenuOpen(false);
                          setOnlyWishlist(true);
                          setView('store');
                          setSearchQuery('');
                          setCurrentPage(1);
                          setTimeout(() => {
                            searchResultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                          }, 60);
                        }}
                        className="w-full text-left px-4 py-2.5 hover:bg-bone/70 text-xs font-semibold text-ink flex items-center gap-2.5 cursor-pointer"
                      >
                        <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
                        <span>Wishlist ({wishlist.length})</span>
                      </button>
                      {currentUser && (
                        <button
                          onClick={() => {
                            setMenuOpen(false);
                            setShowWalletPassbook(true);
                          }}
                          className="w-full text-left px-4 py-2.5 hover:bg-bone/70 text-xs font-semibold text-amber-800 flex items-center justify-between cursor-pointer"
                        >
                          <span className="flex items-center gap-2.5">
                            <AuraMark className="w-3.5 h-3.5 text-brass" />
                            <span>Aura Wallet &amp; Passbook</span>
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-bold border border-amber-300">
                            {walletPoints.toLocaleString('en-IN')} Pts
                          </span>
                        </button>
                      )}
                      <button
                        onClick={() => {
                          setMenuOpen(false);
                          setShowAiStylist(true);
                          if (!stylistBundle) fetchStylistRecommendation('black-tie');
                        }}
                        className="w-full text-left px-4 py-2.5 hover:bg-bone/70 text-xs font-semibold text-ink flex items-center gap-2.5 cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-brass" />
                        <span>AI Luxury Stylist</span>
                      </button>
                      <button
                        onClick={() => {
                          setMenuOpen(false);
                          setShowVipModal(true);
                          if (currentUser?.mobile && !vipData) fetchUserVipStatus(currentUser.mobile);
                        }}
                        className="w-full text-left px-4 py-2.5 hover:bg-bone/70 text-xs font-semibold text-ink flex items-center gap-2.5 cursor-pointer"
                      >
                        <Crown className="w-3.5 h-3.5 text-brass" />
                        <span>VIP Club Privileges</span>
                      </button>
                      <button
                        onClick={() => {
                          setMenuOpen(false);
                          handleShare();
                        }}
                        className="w-full text-left px-4 py-2.5 hover:bg-bone/70 text-xs font-semibold text-ink flex items-center gap-2.5 cursor-pointer"
                      >
                        <Share2 className="w-3.5 h-3.5 text-brass" />
                        <span>Share Orayve</span>
                      </button>
                      <button
                        onClick={() => {
                          setMenuOpen(false);
                          setView('admin');
                        }}
                        className="w-full text-left px-4 py-2.5 hover:bg-bone/70 text-xs font-semibold text-brass flex items-center justify-between cursor-pointer"
                      >
                        <span className="flex items-center gap-2.5">
                          <ShieldCheck className="w-3.5 h-3.5 text-brass" />
                          <span>Admin Console</span>
                        </span>
                        <span className="text-[10px] bg-bone text-brass px-1.5 py-0.5 rounded font-bold border border-brass/30">Portal</span>
                      </button>
                      <button
                        onClick={() => {
                          setMenuOpen(false);
                          setInfoTopic('help');
                        }}
                        className="w-full text-left px-4 py-2.5 hover:bg-bone/70 text-xs font-semibold text-ink flex items-center gap-2.5 cursor-pointer"
                      >
                        <HelpCircle className="w-3.5 h-3.5 text-brass" />
                        <span>Help &amp; Policies</span>
                      </button>
                      {currentUser && (
                        <div className="border-t border-ink/10">
                          <button
                            onClick={() => {
                              setMenuOpen(false);
                              setCurrentUser(null);
                              try { localStorage.removeItem('orv_auth_token'); } catch {}
                              showToast('Logged out');
                            }}
                            className="w-full text-left px-4 py-2.5 hover:bg-rose-50 text-xs font-semibold text-rose-600 flex items-center gap-2.5 cursor-pointer"
                          >
                            <LogOut className="w-3.5 h-3.5" />
                            <span>Log out</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* ==================================================================== */}
      {/* STORE VIEW                                                           */}
      {/* ==================================================================== */}
      {view === 'store' && (
        <main className="flex-1 w-full max-w-full overflow-x-hidden">
          
          {/* MOBILE-ONLY FULL-SCREEN 1-BY-1 3D LUXURY SHOWCASE (Nike / Zara / Studio Feel, Zero Clutter) */}
          {!mobileSectionFocused && !onlyWishlist && !searchQuery.trim() && selectedCat === 'All Categories' && (() => {
            // Curate 1-by-1 stream filtered by selectedGender, alternating categories for variety
            const genderPool = products.filter(p => {
              const g = p.targetGender || inferTargetGender(p.cat, p.title, 0);
              return selectedGender === 'All' || g === selectedGender || g === 'Unisex';
            });
            const seenCats = new Set();
            const showcaseList = [];
            // First pass: 1 flagship piece per category
            for (const p of genderPool) {
              if (!seenCats.has(p.cat)) {
                seenCats.add(p.cat);
                showcaseList.push(p);
              }
            }
            // Second pass: top up to 16 pieces
            for (const p of genderPool) {
              if (showcaseList.length >= 16) break;
              if (!showcaseList.some(x => x.id === p.id)) showcaseList.push(p);
            }

            const total = showcaseList.length || 1;
            const extendedSlides = total > 1 ? [showcaseList[total - 1], ...showcaseList, showcaseList[0]] : showcaseList;
            const trackIdx = total > 1 ? Math.max(0, Math.min(total + 1, mobileShowcaseIndex)) : 0;
            const safeIdx = total > 1 ? ((trackIdx - 1) % total + total) % total : 0;
            const curProd = showcaseList[safeIdx] || products[0];
            if (!curProd) return null;
            const curVar = getActiveVariant(curProd);
            const curWish = wishlist.includes(curProd.id);
            const curGender = curProd.targetGender || inferTargetGender(curProd.cat, curProd.title, 0);

            const stepShowcase = (delta) => {
              setShowcaseTransitionOn(true);
              setMobileShowcaseIndex(prev => {
                if (total <= 1) return 0;
                return Math.max(0, Math.min(total + 1, prev + delta));
              });
            };

            return (
              <div className="w-full px-0 pt-0 pb-4 sm:pb-6 bg-[#FAF8F5] [overflow-anchor:none]">
                <section
                  onTouchStart={e => {
                    setIsShowcasePaused(true);
                    const t = e.touches?.[0];
                    if (t) mobileTouchStartRef.current = { x: t.clientX, y: t.clientY };
                  }}
                  onTouchEnd={e => {
                    const t = e.changedTouches?.[0];
                    if (t) {
                      const dx = t.clientX - mobileTouchStartRef.current.x;
                      const dy = t.clientY - mobileTouchStartRef.current.y;
                      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
                        stepShowcase(dx < 0 ? 1 : -1);
                      }
                    }
                    setIsShowcasePaused(false);
                  }}
                  onTouchCancel={() => setIsShowcasePaused(false)}
                  onMouseLeave={() => {
                    mouseDragStartRef.current.active = false;
                    setIsShowcasePaused(false);
                  }}
                  onMouseDown={e => {
                    setIsShowcasePaused(true);
                    mouseDragStartRef.current = { x: e.clientX, y: e.clientY, active: true };
                    showcaseDraggedRef.current = false;
                  }}
                  onMouseUp={e => {
                    if (mouseDragStartRef.current.active) {
                      const dx = e.clientX - mouseDragStartRef.current.x;
                      if (Math.abs(dx) > 45) {
                        showcaseDraggedRef.current = true;
                        stepShowcase(dx < 0 ? 1 : -1);
                      }
                    }
                    mouseDragStartRef.current.active = false;
                    setIsShowcasePaused(false);
                  }}
                  className="relative w-full h-[76vh] sm:h-[80vh] min-h-[460px] max-h-[820px] rounded-none overflow-hidden bg-[#F4EFE6] select-none"
                >
                {/* Premium Floating Audience Slider (All · Men · Women · Kids) + Transparent Gender Categories Palette */}
                <div
                  onTouchStart={e => e.stopPropagation()}
                  onTouchEnd={e => e.stopPropagation()}
                  className="absolute top-3 left-3 right-3 z-30 flex flex-col items-center gap-2"
                >
                  <div className="inline-flex items-center gap-0.5 p-1 rounded-full bg-white/88 backdrop-blur-xl border border-brass/25 shadow-lg">
                    {[
                      { key: 'All', label: 'All' },
                      { key: 'Men', label: 'Men' },
                      { key: 'Women', label: 'Women' },
                      { key: 'Kids', label: 'Kids' }
                    ].map(tab => {
                      const active = selectedGender === tab.key;
                      return (
                        <button
                          key={`mob3d-g-${tab.key}`}
                          type="button"
                          onClick={() => {
                            setSelectedGender(tab.key);
                            setShowcaseTransitionOn(false);
                            setMobileShowcaseIndex(1);
                            setCurrentPage(1);
                            requestAnimationFrame(() => setShowcaseTransitionOn(true));
                          }}
                          className={`px-3.5 py-1.5 rounded-full text-[11px] font-bold tracking-wide transition-all duration-300 cursor-pointer ${
                            active
                              ? 'bg-ink text-bone shadow-sm scale-[1.03]'
                              : 'text-ink/65 hover:text-ink'
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Transparent Horizontal Category Palette when Men / Women / Kids is selected */}
                  {selectedGender !== 'All' && (() => {
                    const genderCats = Array.from(new Set(
                      products
                        .filter(p => {
                          const g = p.targetGender || inferTargetGender(p.cat, p.title, 0);
                          return g === selectedGender || g === 'Unisex';
                        })
                        .map(p => p.cat)
                    ));
                    if (!genderCats.length) return null;
                    return (
                      <div className="w-full sm:w-auto max-w-full sm:max-w-3xl overflow-x-auto ns flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-white/40 backdrop-blur-md border border-white/45 shadow-sm">
                        <button
                          type="button"
                          onClick={() => {
                            setOnlyWishlist(false);
                            setSearchQuery('');
                            setSelectedCat('All Categories');
                            setMobileSectionFocused(true);
                            setCurrentPage(1);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="shrink-0 px-3 py-1 rounded-full bg-ink/85 text-bone text-[10px] font-bold tracking-wide cursor-pointer active:scale-95"
                        >
                          All {selectedGender}
                        </button>
                        {genderCats.map(cName => (
                          <button
                            key={`mob-pal-${cName}`}
                            type="button"
                            onClick={() => {
                              setOnlyWishlist(false);
                              setSearchQuery('');
                              setSelectedCat(cName);
                              setMobileSectionFocused(true);
                              setCurrentPage(1);
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className="shrink-0 px-3 py-1 rounded-full bg-white/75 hover:bg-white text-ink text-[10px] font-bold border border-white/60 shadow-2xs cursor-pointer active:scale-95 transition"
                          >
                            {cName}
                          </button>
                        ))}
                      </div>
                    );
                  })()}
                </div>

                {/* Full-Bleed 4K Product Visual Track (True Circular Clone-Slide Loop · Pauses on Touch/Mouse · Click Opens Category) */}
                <div
                  style={{ transform: `translate3d(-${trackIdx * 100}%, 0, 0)` }}
                  onTransitionEnd={e => {
                    if (e.target !== e.currentTarget || e.propertyName !== 'transform') return;
                    if (total > 1 && trackIdx === total + 1) {
                      setShowcaseTransitionOn(false);
                      setMobileShowcaseIndex(1);
                      requestAnimationFrame(() => requestAnimationFrame(() => setShowcaseTransitionOn(true)));
                    } else if (total > 1 && trackIdx === 0) {
                      setShowcaseTransitionOn(false);
                      setMobileShowcaseIndex(total);
                      requestAnimationFrame(() => requestAnimationFrame(() => setShowcaseTransitionOn(true)));
                    }
                  }}
                  className={`relative z-10 flex w-full h-full will-change-transform ${
                    showcaseTransitionOn ? 'transition-transform duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)]' : 'transition-none'
                  }`}
                >
                  {extendedSlides.map((slideProd, sIdx) => {
                    const slideVar = getActiveVariant(slideProd);
                    return (
                      <div
                        key={`hero-slide-${slideProd.id}-${sIdx}`}
                        onClick={() => {
                          if (showcaseDraggedRef.current) {
                            showcaseDraggedRef.current = false;
                            return;
                          }
                          setOnlyWishlist(false);
                          setSearchQuery('');
                          setSelectedCat(slideProd.cat);
                          setMobileSectionFocused(true);
                          setCurrentPage(1);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="relative w-full h-full shrink-0 cursor-pointer overflow-hidden"
                      >
                        <img
                          src={imgUrl(slideVar)}
                          alt={slideProd.title}
                          decoding="async"
                          onError={e => { e.currentTarget.src = FB; }}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-black/45 to-transparent pointer-events-none" />
                        <div className="absolute inset-x-0 bottom-4 sm:bottom-6 flex flex-col items-center justify-center gap-0.5 pointer-events-none select-none z-20">
                          <span className="serif text-2xl sm:text-5xl font-black tracking-[0.28em] text-white/40 drop-shadow-[0_4px_16px_rgba(0,0,0,0.55)] uppercase">
                            {getCategoryWatermark(slideProd.cat)}
                          </span>
                          <span className="serif text-[10px] sm:text-xs font-bold tracking-[0.42em] text-white/30 drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)] uppercase">
                            ORAYVE
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Horizontal Slide Controls (Left / Right) */}
                <div
                  onClick={e => e.stopPropagation()}
                  className="absolute inset-x-3 sm:inset-x-6 bottom-16 sm:bottom-24 z-30 flex items-center justify-between pointer-events-none"
                >
                  <button
                    type="button"
                    onClick={() => stepShowcase(-1)}
                    aria-label="Previous product"
                    className="pointer-events-auto w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white/80 hover:bg-white backdrop-blur-md border border-white/50 text-ink flex items-center justify-center shadow-md active:scale-90 transition cursor-pointer text-sm sm:text-lg font-bold"
                  >
                    ‹
                  </button>
                  <div className="pointer-events-auto flex items-center gap-1.5 bg-black/25 backdrop-blur-sm px-2.5 py-1 rounded-full">
                    {showcaseList.slice(0, 6).map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        aria-label={`Product ${idx + 1}`}
                        onClick={() => {
                          setShowcaseTransitionOn(true);
                          setMobileShowcaseIndex(total > 1 ? idx + 1 : 0);
                        }}
                        className={`h-1.5 rounded-full transition-all duration-500 cursor-pointer ${
                          safeIdx % 6 === idx ? 'w-5 bg-white shadow-sm' : 'w-1.5 bg-white/50'
                        }`}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => stepShowcase(1)}
                    aria-label="Next product"
                    className="pointer-events-auto w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white/80 hover:bg-white backdrop-blur-md border border-white/50 text-ink flex items-center justify-center shadow-md active:scale-90 transition cursor-pointer text-sm sm:text-lg font-bold"
                  >
                    ›
                  </button>
                </div>
              </section>
              </div>
            );
          })()}

          {/* SNITCH-INSPIRED EDGE-TO-EDGE "SHOP BY CATEGORY" STRIP + FULL-BLEED 80% LOOKBOOK FEED */}
          {!mobileSectionFocused && !onlyWishlist && !searchQuery.trim() && selectedCat === 'All Categories' && (() => {
            const genderPool = products.filter(p => {
              const g = p.targetGender || inferTargetGender(p.cat, p.title, 0);
              return selectedGender === 'All' || g === selectedGender || g === 'Unisex';
            });
            const seenCats = new Set();
            const feedList = [];
            for (const p of genderPool) {
              if (!seenCats.has(p.cat)) {
                seenCats.add(p.cat);
                feedList.push(p);
              }
            }
            const kidsItem = feedList.find(x => x.cat === 'Kids Collection' || x.targetGender === 'Kids');
            const nonKids = feedList.filter(x => x.id !== kidsItem?.id);
            const orderedFeed = kidsItem ? [nonKids[0], nonKids[1], kidsItem, ...nonKids.slice(2)] : nonKids;
            const categoryTiles = orderedFeed.filter(Boolean);
            const extraCards = orderedFeed.filter(Boolean).slice(1);

            return (
              <div className="w-full px-0 pt-0 pb-8 bg-[#FAF8F5] [overflow-anchor:none]">
                {/* Snitch-Style Editorial "SHOP BY CATEGORY" Strip (Edge-to-Edge) */}
                {categoryTiles.length > 0 && (
                  <div className="w-full py-4 sm:py-6 bg-white border-y border-brass/15 mb-4 sm:mb-6">
                    <div className="w-full px-3 sm:px-6 lg:px-10 flex items-end justify-between mb-3 sm:mb-4">
                      <div>
                        <span className="block text-[10px] sm:text-xs font-light tracking-[0.26em] text-ink/60 uppercase">
                          SHOP BY
                        </span>
                        <h2 className="text-base sm:text-xl font-black tracking-[0.12em] text-ink uppercase inline-block border-b-2 border-brass pb-0.5">
                          CATEGORY
                        </h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setOnlyWishlist(false);
                          setSearchQuery('');
                          setSelectedCat('All Categories');
                          setMobileSectionFocused(true);
                          setCurrentPage(1);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="text-[11px] sm:text-xs font-bold tracking-[0.14em] uppercase text-ink hover:text-brass underline underline-offset-4 cursor-pointer transition"
                      >
                        SHOP ALL →
                      </button>
                    </div>
                    <div className="relative group/catrow">
                      <div
                        id="shop-by-category-strip"
                        className="flex items-stretch gap-1.5 sm:gap-2.5 overflow-x-auto ns px-0 scroll-smooth"
                      >
                        {categoryTiles.map((cp) => {
                          const cv = getActiveVariant(cp);
                          return (
                            <button
                              key={`cat-strip-${cp.id}`}
                              type="button"
                              onClick={() => {
                                setOnlyWishlist(false);
                                setSearchQuery('');
                                setSelectedCat(cp.cat);
                                setMobileSectionFocused(true);
                                setCurrentPage(1);
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                              }}
                              className="group relative shrink-0 w-[42vw] sm:w-[22vw] lg:w-[18.5vw] aspect-[4/5] overflow-hidden bg-bone cursor-pointer text-left"
                            >
                              <img
                                src={imgUrl(cv)}
                                alt={cp.cat}
                                loading="lazy"
                                decoding="async"
                                onError={e => { e.currentTarget.src = FB; }}
                                className="w-full h-full object-cover transition-transform duration-1000 ease-out group-hover:scale-105"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent pointer-events-none" />
                              <span className="absolute bottom-2.5 left-2.5 right-2.5 text-white text-[11px] sm:text-xs font-black tracking-[0.12em] uppercase drop-shadow line-clamp-2">
                                {cp.cat}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                      <button
                        type="button"
                        aria-label="Scroll categories left"
                        onClick={() => {
                          const el = document.getElementById('shop-by-category-strip');
                          if (el) el.scrollBy({ left: -Math.round(el.clientWidth * 0.7), behavior: 'smooth' });
                        }}
                        className="hidden sm:flex absolute left-2 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/85 hover:bg-white text-ink shadow-md border border-brass/25 items-center justify-center cursor-pointer opacity-80 group-hover/catrow:opacity-100 transition text-lg font-bold"
                      >
                        ‹
                      </button>
                      <button
                        type="button"
                        aria-label="Scroll categories right"
                        onClick={() => {
                          const el = document.getElementById('shop-by-category-strip');
                          if (el) el.scrollBy({ left: Math.round(el.clientWidth * 0.7), behavior: 'smooth' });
                        }}
                        className="hidden sm:flex absolute right-2 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/85 hover:bg-white text-ink shadow-md border border-brass/25 items-center justify-center cursor-pointer opacity-80 group-hover/catrow:opacity-100 transition text-lg font-bold"
                      >
                        ›
                      </button>
                    </div>
                  </div>
                )}

                {/* CREATIVE EDITORIAL BANDS BELOW SHOP BY CATEGORY */}
                <div className="w-full space-y-6 sm:space-y-10 pb-6">

                  {/* BAND 1: THE KANPUR ATELIER — Split Editorial Story & Craftsmanship */}
                  {(() => {
                    const storyProd = orderedFeed.find(x => /bag|wallet/i.test(x?.cat || '')) || orderedFeed[0];
                    const storyVar = storyProd ? getActiveVariant(storyProd) : null;
                    return (
                      <section className="w-full grid grid-cols-1 lg:grid-cols-12 bg-white border-y border-brass/20 overflow-hidden">
                        <div
                          onClick={() => {
                            if (storyProd) {
                              setOnlyWishlist(false);
                              setSearchQuery('');
                              setSelectedCat(storyProd.cat);
                              setMobileSectionFocused(true);
                              setCurrentPage(1);
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }
                          }}
                          className="lg:col-span-7 relative h-[46vh] sm:h-[58vh] min-h-[300px] overflow-hidden bg-bone cursor-pointer group"
                        >
                          <img
                            src={storyVar ? imgUrl(storyVar) : 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1400&q=85'}
                            alt="Kanpur Full-Grain Leathercraft"
                            loading="lazy"
                            decoding="async"
                            onError={e => { e.currentTarget.src = FB; }}
                            className="w-full h-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />
                          <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-white/90 backdrop-blur-md text-[10px] font-black tracking-[0.2em] uppercase text-ink border border-brass/30 shadow-sm">
                            Handcrafted in Kanpur
                          </span>
                          <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between text-white pointer-events-none">
                            <div>
                              <p className="text-[10px] font-bold tracking-[0.25em] uppercase text-gold">Artisan Heritage</p>
                              <p className="serif text-xl sm:text-2xl font-bold drop-shadow">Full-Grain Atelier Pieces</p>
                            </div>
                            <span className="text-xs font-bold tracking-wider uppercase bg-white/20 backdrop-blur-sm px-3 py-1.5 rounded-full border border-white/30">
                              View Craft →
                            </span>
                          </div>
                        </div>

                        <div className="lg:col-span-5 p-6 sm:p-10 lg:p-12 bg-gradient-to-br from-[#FBF8F2] via-[#F4ECE0] to-[#EDE2CF] flex flex-col justify-between gap-6">
                          <div className="space-y-3">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/85 border border-brass/30 text-brass text-[10px] font-black tracking-[0.2em] uppercase">
                              <Sparkles className="w-3 h-3" />
                              <span>The Orayve Philosophy</span>
                            </span>
                            <h2 className="serif text-2xl sm:text-3xl lg:text-4xl font-bold text-ink leading-tight">
                              Small Details. Big Presence.
                            </h2>
                            <p className="text-xs sm:text-sm text-ink/75 leading-relaxed">
                              Every Orayve piece is precision-curated from world-renowned Kanpur tanneries—finished with solid brass hardware, hand-burnished edges, and an individual authenticity warranty card.
                            </p>
                          </div>

                          <div className="grid grid-cols-3 gap-2 py-3 border-y border-brass/20 text-center">
                            <div>
                              <p className="serif text-base sm:text-lg font-bold text-ink">100%</p>
                              <p className="text-[10px] text-ink/65 font-semibold uppercase tracking-wider">Full-Grain</p>
                            </div>
                            <div className="border-x border-brass/20">
                              <p className="serif text-base sm:text-lg font-bold text-ink">7-Day</p>
                              <p className="text-[10px] text-ink/65 font-semibold uppercase tracking-wider">Easy Return</p>
                            </div>
                            <div>
                              <p className="serif text-base sm:text-lg font-bold text-ink">Unique</p>
                              <p className="text-[10px] text-ink/65 font-semibold uppercase tracking-wider">Warranty ID</p>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2.5">
                            <button
                              type="button"
                              onClick={() => {
                                setOnlyWishlist(false);
                                setSearchQuery('');
                                setSelectedCat('All Categories');
                                setSelectedGender('All');
                                setMobileSectionFocused(true);
                                setCurrentPage(1);
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                              }}
                              className="flex-1 min-w-[160px] py-3 px-5 rounded-full bg-ink text-bone hover:bg-brass text-xs font-bold tracking-[0.14em] uppercase transition cursor-pointer shadow-sm active:scale-95"
                            >
                              Explore All Leathercraft →
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setShowVaultCollection(true);
                                fetchVaultCollection();
                              }}
                              className="py-3 px-5 rounded-full bg-white/90 hover:bg-white text-ink border border-brass/40 text-xs font-bold tracking-[0.14em] uppercase transition cursor-pointer shadow-2xs active:scale-95"
                            >
                              The Private Vault
                            </button>
                          </div>
                        </div>
                      </section>
                    );
                  })()}

                  {/* BAND 2: CURATED BY OCCASION — 3-Column Editorial Lookbook Edits */}
                  {(() => {
                    const execProd = orderedFeed.find(x => /belt|wallet|gents/i.test(x?.cat || '')) || orderedFeed[0];
                    const eveningProd = orderedFeed.find(x => /handbag|ladies|chain|ring/i.test(x?.cat || '')) || orderedFeed[1] || orderedFeed[0];
                    const travelProd = orderedFeed.find(x => /backpack|shoe|kid|sandal/i.test(x?.cat || '')) || orderedFeed[2] || orderedFeed[0];

                    const occasionEdits = [
                      {
                        tag: '01 · BOARDROOM',
                        title: 'The Executive Edit',
                        sub: 'Sharp leather belts, slim bifolds & precision dress watches',
                        cat: execProd?.cat || 'Wallets',
                        gender: 'Men',
                        img: execProd ? imgUrl(getActiveVariant(execProd)) : FB
                      },
                      {
                        tag: '02 · SOIREE',
                        title: 'Evening & Heritage',
                        sub: 'Structured handbags, sculpted chains & minimalist timepieces',
                        cat: eveningProd?.cat || 'Handbags',
                        gender: 'Women',
                        img: eveningProd ? imgUrl(getActiveVariant(eveningProd)) : FB
                      },
                      {
                        tag: '03 · ESCAPE',
                        title: 'Weekend & Travel',
                        sub: 'Weekender duffels, handcrafted footwear & everyday essentials',
                        cat: travelProd?.cat || 'Bags & Backpacks',
                        gender: 'All',
                        img: travelProd ? imgUrl(getActiveVariant(travelProd)) : FB
                      }
                    ];

                    return (
                      <section className="w-full">
                        <div className="w-full px-3 sm:px-6 lg:px-10 flex items-end justify-between mb-3 sm:mb-4">
                          <div>
                            <span className="block text-[10px] sm:text-xs font-light tracking-[0.26em] text-ink/60 uppercase">
                              CURATED BY
                            </span>
                            <h2 className="text-base sm:text-xl font-black tracking-[0.12em] text-ink uppercase inline-block border-b-2 border-brass pb-0.5">
                              OCCASION
                            </h2>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setShowAiStylist(true);
                              if (!stylistBundle) fetchStylistRecommendation('black-tie');
                            }}
                            className="text-[11px] sm:text-xs font-bold tracking-[0.14em] uppercase text-brass hover:text-ink underline underline-offset-4 cursor-pointer transition"
                          >
                            AI STYLIST PICKS →
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3 px-0">
                          {occasionEdits.map((ed) => (
                            <div
                              key={ed.tag}
                              onClick={() => {
                                setOnlyWishlist(false);
                                setSearchQuery('');
                                setSelectedGender(ed.gender);
                                setSelectedCat(ed.cat);
                                setMobileSectionFocused(true);
                                setCurrentPage(1);
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                              }}
                              className="group relative h-[54vh] sm:h-[62vh] min-h-[340px] max-h-[600px] overflow-hidden bg-bone cursor-pointer"
                            >
                              <img
                                src={ed.img}
                                alt={ed.title}
                                loading="lazy"
                                decoding="async"
                                onError={e => { e.currentTarget.src = FB; }}
                                className="w-full h-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-105"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent pointer-events-none" />
                              <div className="absolute inset-x-4 sm:inset-x-6 bottom-5 sm:bottom-7 text-white z-10 space-y-1.5">
                                <span className="inline-block text-[10px] font-black tracking-[0.25em] text-gold uppercase">
                                  {ed.tag}
                                </span>
                                <h3 className="serif text-xl sm:text-2xl font-bold drop-shadow">
                                  {ed.title}
                                </h3>
                                <p className="text-[11px] sm:text-xs text-white/80 line-clamp-1">
                                  {ed.sub}
                                </p>
                                <span className="inline-flex items-center gap-1 pt-1 text-[11px] font-bold tracking-[0.16em] uppercase text-white border-b border-white/60 pb-0.5 group-hover:border-gold group-hover:text-gold transition">
                                  Shop the Edit →
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </section>
                    );
                  })()}

                  {/* BAND 3: DISCOVER YOUR SIGNATURE — Interactive AI Stylist & Aura Club */}
                  <section className="w-full px-3 sm:px-6 lg:px-10">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-5">
                      <div className="rounded-2xl border border-brass/30 bg-gradient-to-br from-white via-[#FBF8F2] to-[#F3E9D8] p-5 sm:p-7 flex flex-col justify-between gap-4 shadow-xs">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-ink text-gold text-[10px] font-black tracking-[0.18em] uppercase">
                              <Sparkles className="w-3 h-3" />
                              <span>AI Luxury Stylist</span>
                            </span>
                            <span className="text-[10px] font-black text-brass tracking-widest uppercase">15% OFF BUNDLES</span>
                          </div>
                          <h3 className="serif text-xl sm:text-2xl font-bold text-ink">
                            Curate Your Signature Look
                          </h3>
                          <p className="text-xs text-ink/70">
                            Pick an occasion below and let our Atelier Stylist pair matching leather, watch &amp; footwear pieces instantly.
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {[
                            { key: 'black-tie', label: 'Black Tie' },
                            { key: 'boardroom', label: 'Boardroom' },
                            { key: 'weekend', label: 'Weekend Getaway' }
                          ].map(occ => (
                            <button
                              key={occ.key}
                              type="button"
                              onClick={() => {
                                setShowAiStylist(true);
                                fetchStylistRecommendation(occ.key);
                              }}
                              className="px-4 py-2 rounded-full bg-white hover:bg-ink hover:text-bone text-ink border border-brass/35 text-xs font-bold transition cursor-pointer shadow-2xs active:scale-95"
                            >
                              {occ.label} →
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="rounded-2xl border border-brass/30 bg-gradient-to-br from-[#FBF8F2] via-[#F4ECE0] to-[#EADBC4] p-5 sm:p-7 flex flex-col justify-between gap-4 shadow-xs">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/90 text-brass text-[10px] font-black tracking-[0.18em] uppercase border border-brass/30">
                              <AuraMark className="w-3 h-3 text-brass" />
                              <span>Aura Club &amp; Vault</span>
                            </span>
                            <span className="text-[10px] font-mono font-bold text-brass">1 PT = ₹1</span>
                          </div>
                          <h3 className="serif text-xl sm:text-2xl font-bold text-ink">
                            {currentUser
                              ? `${walletPoints.toLocaleString('en-IN')} Aura Points Ready`
                              : 'Unlock Aura Rewards & Numbered Drops'}
                          </h3>
                          <p className="text-xs text-ink/70">
                            Earn instant credits on orders &amp; returns, or explore numbered limited-run mastercrafts in The Private Vault.
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              if (currentUser) setShowWalletPassbook(true);
                              else setAuthModal('login');
                            }}
                            className="px-4 py-2 rounded-full bg-ink text-bone hover:bg-brass text-xs font-bold transition cursor-pointer shadow-xs active:scale-95"
                          >
                            {currentUser ? 'Open Aura Passbook →' : 'Sign in for Aura Club →'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setShowVaultCollection(true);
                              fetchVaultCollection();
                            }}
                            className="px-4 py-2 rounded-full bg-white/90 hover:bg-white text-ink border border-brass/35 text-xs font-bold transition cursor-pointer shadow-2xs active:scale-95"
                          >
                            Private Vault Drops
                          </button>
                        </div>
                      </div>
                    </div>
                  </section>

                  {/* BAND 4: SPOTLIGHT LOOKBOOK — Asymmetric Editorial Grid */}
                  {extraCards.length > 0 && (() => {
                    const spotMain = extraCards[0];
                    const spotSide1 = extraCards[1] || extraCards[0];
                    const spotSide2 = extraCards[2] || extraCards[0];
                    const spotWide = extraCards[3] || extraCards[0];
                    const openLook = (fp) => {
                      if (!fp) return;
                      setOnlyWishlist(false);
                      setSearchQuery('');
                      setSelectedCat(fp.cat);
                      setMobileSectionFocused(true);
                      setCurrentPage(1);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    };
                    return (
                      <section className="w-full">
                        <div className="w-full px-3 sm:px-6 lg:px-10 flex items-end justify-between mb-3 sm:mb-4">
                          <div>
                            <span className="block text-[10px] sm:text-xs font-light tracking-[0.26em] text-ink/60 uppercase">
                              ATELIER
                            </span>
                            <h2 className="text-base sm:text-xl font-black tracking-[0.12em] text-ink uppercase inline-block border-b-2 border-brass pb-0.5">
                              SPOTLIGHT LOOKBOOK
                            </h2>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setOnlyWishlist(false);
                              setSearchQuery('');
                              setSelectedCat('All Categories');
                              setMobileSectionFocused(true);
                              setCurrentPage(1);
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className="text-[11px] sm:text-xs font-bold tracking-[0.14em] uppercase text-ink hover:text-brass underline underline-offset-4 cursor-pointer transition"
                          >
                            VIEW ALL {products.length} PIECES →
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-3 px-0">
                          {spotMain && (
                            <div
                              onClick={() => openLook(spotMain)}
                              className="group relative sm:col-span-7 h-[52vh] sm:h-[68vh] min-h-[320px] overflow-hidden bg-bone cursor-pointer"
                            >
                              <img
                                src={imgUrl(getActiveVariant(spotMain))}
                                alt={spotMain.title}
                                loading="lazy"
                                decoding="async"
                                onError={e => { e.currentTarget.src = FB; }}
                                className="w-full h-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-105"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
                              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between text-white">
                                <div>
                                  <span className="serif text-2xl sm:text-4xl font-black tracking-[0.22em] text-white/90 uppercase block">
                                    {getCategoryWatermark(spotMain.cat)}
                                  </span>
                                  <span className="text-[10px] font-bold tracking-[0.35em] text-white/70 uppercase">ORAYVE</span>
                                </div>
                                <span className="px-3.5 py-1.5 rounded-full bg-white/90 text-ink text-[11px] font-bold uppercase tracking-wider shadow-sm">
                                  Explore →
                                </span>
                              </div>
                            </div>
                          )}

                          <div className="sm:col-span-5 grid grid-cols-2 sm:grid-cols-1 gap-2 sm:gap-3">
                            {[spotSide1, spotSide2].filter(Boolean).map((sp, i) => (
                              <div
                                key={`spot-side-${sp.id}-${i}`}
                                onClick={() => openLook(sp)}
                                className="group relative h-[32vh] sm:h-[33.2vh] min-h-[200px] overflow-hidden bg-bone cursor-pointer"
                              >
                                <img
                                  src={imgUrl(getActiveVariant(sp))}
                                  alt={sp.title}
                                  loading="lazy"
                                  decoding="async"
                                  onError={e => { e.currentTarget.src = FB; }}
                                  className="w-full h-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-105"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
                                <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between text-white">
                                  <span className="serif text-base sm:text-2xl font-black tracking-[0.2em] uppercase">
                                    {getCategoryWatermark(sp.cat)}
                                  </span>
                                  <span className="text-[10px] font-bold uppercase tracking-wider text-gold">Shop →</span>
                                </div>
                              </div>
                            ))}
                          </div>

                          {spotWide && (
                            <div
                              onClick={() => openLook(spotWide)}
                              className="group relative sm:col-span-12 h-[48vh] sm:h-[58vh] min-h-[300px] overflow-hidden bg-bone cursor-pointer"
                            >
                              <img
                                src={imgUrl(getActiveVariant(spotWide))}
                                alt={spotWide.title}
                                loading="lazy"
                                decoding="async"
                                onError={e => { e.currentTarget.src = FB; }}
                                className="w-full h-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-[1.03]"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent pointer-events-none" />
                              <div className="pointer-events-none select-none absolute inset-x-0 bottom-5 flex flex-col items-center justify-center gap-0.5 z-20">
                                <span className="serif text-2xl sm:text-5xl font-black tracking-[0.28em] text-white/45 drop-shadow-[0_4px_16px_rgba(0,0,0,0.55)] uppercase">
                                  {getCategoryWatermark(spotWide.cat)}
                                </span>
                                <span className="serif text-[10px] sm:text-xs font-bold tracking-[0.42em] text-white/30 drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)] uppercase">
                                  ORAYVE
                                </span>
                              </div>
                            </div>
                          )}
                        </div>
                      </section>
                    );
                  })()}
                </div>
              </div>
            );
          })()}

          {/* Legacy Desktop Editorial Hero (Hidden so PC/Laptop also gets the Clean 3D Showcase + 4K Feed) */}
          <div className="hidden bg-gradient-to-b from-[#FBF9F5] via-[#F4EFE6] to-[#FAF8F5] text-ink border-b border-brass/20">
            <div 
              className="mq bg-brass/10 border-b border-brass/20 py-1.5 transition-colors hover:bg-brass/15"
              title="Hover to pause · Mouse scroll or drag to slide · Click code to copy"
            >
              <div className="mq-ticker" ref={couponTickerRef}>
                <div className="flex width-max-content items-center py-0.5">
                  {[...Array(3)].map((_, loopIdx) => (
                    <div key={loopIdx} className="flex items-center shrink-0">
                      {coupons.filter(c => c.on).map(c => {
                        const minReq = Number(c.min) || (c.code === 'WELCOME15' ? 500 : c.code === 'ORAYVE200' ? 999 : 0);
                        const maxCap = Number(c.max) || (c.code === 'WELCOME15' ? 500 : c.code === 'ORAYVE200' ? 200 : 0);
                        const isPercent = c.type === 'P';

                        return (
                          <React.Fragment key={c.code + loopIdx}>
                            <span 
                              onClick={(e) => {
                                if (hasDraggedTickerRef.current) {
                                  e.preventDefault();
                                  return;
                                }
                                navigator.clipboard?.writeText(c.code);
                                showToast(`Coupon ${c.code} copied to clipboard!`);
                              }}
                              className="mx-6 text-[11px] font-semibold whitespace-nowrap cursor-pointer hover:text-gold transition-colors inline-flex items-center gap-1.5 select-none"
                              title={`Click to copy code ${c.code}`}
                            >
                              <b className="text-ink bg-gold px-2 py-0.5 rounded font-bold mr-1 hover:brightness-110 active:scale-95 transition-all shadow-2xs">
                                {c.code}
                              </b>
                              <span>
                                {isPercent 
                                  ? `${c.val}% OFF${maxCap > 0 && maxCap < 100000 ? ` (up to ${inr(maxCap)})` : ''}` 
                                  : `Flat ${inr(c.val)} OFF`}
                                {minReq > 0 ? ` on orders above ${inr(minReq)}` : ' on all orders'}
                              </span>
                              <span className="text-[9px] bg-white/10 text-gold px-1.5 py-0.2 rounded border border-gold/30 font-mono">
                                COPY
                              </span>
                            </span>
                            <span className="text-gold">◆</span>
                          </React.Fragment>
                        );
                      })}
                      <span className="mx-6 text-[11px] font-semibold whitespace-nowrap inline-flex items-center gap-1.5">
                        <Truck className="w-3.5 h-3.5 text-gold" /> 7-Day Return &amp; Replacement
                      </span>
                      <span className="text-gold">◆</span>
                      <span className="mx-6 text-[11px] font-semibold whitespace-nowrap inline-flex items-center gap-1.5">
                        <Flame className="w-3.5 h-3.5 text-gold" /> Up to 40% OFF across 13 collections
                      </span>
                      <span className="text-gold">◆</span>
                      <span className="mx-6 text-[11px] font-semibold whitespace-nowrap inline-flex items-center gap-1.5">
                        <Gift className="w-3.5 h-3.5 text-gold" /> Free gift packaging on watches &amp; rings
                      </span>
                      <span className="text-gold">◆</span>
                      <span className="mx-6 text-[11px] font-semibold whitespace-nowrap inline-flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-gold" /> New offers added every week
                      </span>
                      <span className="text-gold">◆</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Hero Section + Men / Women / Kids + 3 Brand Product Animations */}
            <div className="w-full max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 py-3 sm:py-5">
              {/* Top Gender Selection Bar (Men · Women · Kids + All) */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-brass/20">
                <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-brass mr-1 hidden sm:inline">Shop For:</span>
                  {['All', 'Men', 'Women', 'Kids'].map(g => {
                    const active = selectedGender === g;
                    return (
                      <button
                        key={g}
                        type="button"
                        onClick={() => {
                          setSelectedGender(g);
                          setOnlyWishlist(false);
                          setCurrentPage(1);
                          if (g !== 'All') {
                            setTimeout(() => {
                              searchResultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                            }, 60);
                          }
                        }}
                        className={`px-3.5 sm:px-5 py-1.5 rounded-full text-xs font-bold transition cursor-pointer shadow-2xs active:scale-95 ${
                          active
                            ? 'bg-ink text-bone border border-ink'
                            : 'bg-white text-ink border border-brass/30 hover:border-brass hover:bg-bone'
                        }`}
                      >
                        {g === 'All' ? 'All Collections' : g}
                      </button>
                    );
                  })}
                </div>
                <span className="text-[11px] text-ink/65 font-medium hidden md:inline">
                  Kanpur Atelier · Full-Grain Leathercraft
                </span>
              </div>

              <div className="flex flex-col md:flex-row md:items-end justify-between gap-1.5 sm:gap-3">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white border border-brass/30 text-brass text-[10px] font-extrabold uppercase tracking-[.22em] mb-1 shadow-2xs">
                    <Award className="w-3 h-3 text-brass" />
                    <span>Crafted in Kanpur · Personal Atelier</span>
                  </div>
                  <h1 className="serif text-lg sm:text-3xl font-medium mt-0.5 sm:mt-1 max-w-2xl text-ink">
                    {products.length} curated Kanpur leather &amp; lifestyle essentials across {categories.length} collections.
                  </h1>
                  <p className="hidden sm:block text-xs text-ink/70 mt-1.5 max-w-xl">
                    Small Details. Big Presence. Handcrafted from world-renowned Kanpur full-grain leather &amp; precision-curated accessories — backed by our 7-day return &amp; replacement guarantee.
                  </p>
                </div>

                {/* Manual Carousel Controls Toolbar */}
                <div className="flex items-center gap-2 self-start md:self-end mt-2 md:mt-0 flex-wrap">
                  <span className="text-[11px] text-ink/60 hidden lg:inline-flex items-center gap-1.5 bg-white border border-brass/25 px-3 py-1 rounded-full">
                    <MousePointerClick className="w-3.5 h-3.5 text-brass" /> Drag or mouse-wheel to scroll
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsCarouselUserPaused(prev => !prev)}
                    className={`px-3 py-1 rounded-full text-xs font-semibold border transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs active:scale-95 ${
                      isCarouselUserPaused
                        ? 'bg-ink text-bone border-ink font-bold'
                        : 'bg-white hover:bg-bone text-ink border-brass/30'
                    }`}
                    title={isCarouselUserPaused ? 'Resume auto-movement' : 'Pause moving carousel'}
                  >
                    {isCarouselUserPaused ? (
                      <><Play className="w-3 h-3 fill-current" /> <span>Resume</span></>
                    ) : (
                      <><Pause className="w-3 h-3" /> <span>Pause</span></>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollCarouselManual(-1)}
                    className="w-8 h-8 rounded-full bg-white hover:bg-ink hover:text-bone text-ink border border-brass/30 transition-all flex items-center justify-center cursor-pointer shadow-2xs active:scale-90"
                    title="Scroll carousel left"
                    aria-label="Scroll left"
                  >
                    <span className="text-base font-bold leading-none">‹</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollCarouselManual(1)}
                    className="w-8 h-8 rounded-full bg-white hover:bg-ink hover:text-bone text-ink border border-brass/30 transition-all flex items-center justify-center cursor-pointer shadow-2xs active:scale-90"
                    title="Scroll carousel right"
                    aria-label="Scroll right"
                  >
                    <span className="text-base font-bold leading-none">›</span>
                  </button>
                </div>
              </div>

              {/* 3 Animated Signature Brand Craft Pillars (Personal Brand Editorial Showcase) */}
              <div className="grid grid-cols-3 gap-2 sm:gap-4 mt-3.5">
                {[
                  {
                    title: 'Kanpur Leather Wallets',
                    sub: 'Full-Grain Bifolds',
                    cat: 'Wallets',
                    anim: 'animate-float-1',
                    img: 'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=500&q=80'
                  },
                  {
                    title: 'Atelier Bags & Totes',
                    sub: 'Hand-Stitched Carry',
                    cat: 'Handbags',
                    anim: 'animate-float-2',
                    img: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=500&q=80'
                  },
                  {
                    title: 'Belts & Timepieces',
                    sub: 'Solid Brass Finishes',
                    cat: "Men's Belts",
                    anim: 'animate-float-3',
                    img: 'https://images.unsplash.com/photo-1624222247344-550fb60583dc?auto=format&fit=crop&w=500&q=80'
                  }
                ].map((pillar) => (
                  <button
                    key={pillar.cat}
                    type="button"
                    onClick={() => {
                      setOnlyWishlist(false);
                      setSelectedCat(pillar.cat);
                      setSearchQuery('');
                      setCurrentPage(1);
                      setTimeout(() => {
                        searchResultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }, 60);
                    }}
                    className={`${pillar.anim} group min-w-0 w-full overflow-hidden rounded-2xl bg-white/95 border border-brass/25 hover:border-brass p-2 sm:p-3 text-left shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col sm:flex-row items-center gap-1.5 sm:gap-3`}
                  >
                    <div className="w-full sm:w-14 h-16 sm:h-14 rounded-xl overflow-hidden bg-bone shrink-0">
                      <img
                        src={pillar.img}
                        alt={pillar.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                    </div>
                    <div className="min-w-0 w-full">
                      <p className="text-[10px] sm:text-xs font-bold text-ink truncate">{pillar.title}</p>
                      <p className="text-[9px] sm:text-[11px] text-brass font-medium truncate">{pillar.sub}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Interactive Category Offers Carousel with Manual Chevrons */}
            <div className="relative group/carousel mt-4">
              {/* Floating Left Manual Chevron */}
              <button
                type="button"
                onClick={() => scrollCarouselManual(-1)}
                className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-ink/90 hover:bg-ink text-gold border border-gold/40 hover:border-gold shadow-2xl backdrop-blur-md flex items-center justify-center transition-all opacity-85 sm:opacity-0 group-hover/carousel:opacity-100 hover:scale-110 active:scale-95 cursor-pointer"
                aria-label="Previous offers"
                title="Scroll left"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" />
                </svg>
              </button>

              {/* Floating Right Manual Chevron */}
              <button
                type="button"
                onClick={() => scrollCarouselManual(1)}
                className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-ink/90 hover:bg-ink text-gold border border-gold/40 hover:border-gold shadow-2xl backdrop-blur-md flex items-center justify-center transition-all opacity-85 sm:opacity-0 group-hover/carousel:opacity-100 hover:scale-110 active:scale-95 cursor-pointer"
                aria-label="Next offers"
                title="Scroll right"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
                </svg>
              </button>

              <div className="mq">
                <div className="mq-s" ref={carouselRef}>
                  <div className="mq-t flex">
                    {[...categories, ...categories, ...categories].map((c, idx) => {
                      const ps = products.filter(p => p.cat === c.name);
                      if (!ps.length) return null;
                      const mx = Math.max(...ps.map(p => Math.max(...p.v.map(v => v.d))));
                      const mn = Math.min(...ps.map(p => Math.min(...p.v.map(v => v.price))));
                      const o = OFFERS[c.name] || ['Special Offer Inside', 'Curated Edit', 'sparkles'];
                      const v = ps[0].v[0];

                      return (
                        <button
                          key={c.name + idx}
                          onClick={(e) => {
                            if (hasDraggedCarouselRef.current) {
                              e.preventDefault();
                              return;
                            }
                            setOnlyWishlist(false);
                            setSelectedCat(c.name);
                            setSearchQuery('');
                            setCurrentPage(1);
                            setTimeout(() => {
                              searchResultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                            }, 60);
                          }}
                          className="ocard"
                          aria-label={`${c.name} offers`}
                        >
                          <img
                            src={imgUrl(v)}
                            alt={c.name}
                            loading="lazy"
                            onError={e => { e.currentTarget.src = FB; }}
                          />
                          <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-brass text-ink text-[10px] font-extrabold">
                            UP TO {mx}% OFF
                          </span>
                          <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-ink/85 text-gold text-[9px] font-bold inline-flex items-center gap-1 border border-gold/25">
                            <LuxIcon name={o[2] || 'sparkles'} className="w-2.5 h-2.5 text-gold" />
                            <span>{o[1]}</span>
                          </span>
                          <span
                            className="absolute left-2 right-2 block text-center"
                            style={{ top: '62%', transform: 'translateY(-50%)' }}
                          >
                            <span className="serif block text-sm text-bone leading-tight">{c.name}</span>
                            <span className="block text-[10px] text-gold font-semibold">{o[0]}</span>
                            <span className="block text-[10px] text-bone/70">Starting {inr(mn)} · Shop now →</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Category Pills Strip */}
            <div className="max-w-[1400px] mx-auto px-4 pb-4">
              <div className="flex gap-2 overflow-x-auto ns pt-4">
                {['All Categories', ...categories.map(c => c.name)].map(c => {
                  const cnt = c === 'All Categories' ? products.length : products.filter(p => p.cat === c).length;
                  const isActive = selectedCat === c;
                  return (
                    <button
                      key={c}
                      onClick={() => {
                        setOnlyWishlist(false);
                        setSelectedCat(c);
                        setSearchQuery('');
                        setCurrentPage(1);
                        setTimeout(() => {
                          searchResultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }, 60);
                      }}
                      className={`shrink-0 px-3 py-1 rounded-full text-[11px] font-medium transition cursor-pointer ${
                        isActive
                          ? 'bg-ink text-bone font-bold shadow-sm border border-ink'
                          : 'bg-white border border-brass/30 text-ink hover:border-brass hover:bg-bone'
                      }`}
                    >
                      {c} ({cnt})
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* ORAYVE ATELIER PRIVILEGES: THE PRIVATE VAULT & AURA CLUB (Shown when browsing sections on Mobile, Laptop & PC) */}
          <div className={`${(mobileSectionFocused || onlyWishlist || searchQuery.trim() || selectedCat !== 'All Categories') ? 'block' : 'hidden'} w-full max-w-[1440px] mx-auto px-2.5 sm:px-6 lg:px-8 pt-2 pb-1.5`}>
            <div className="grid grid-cols-2 gap-2 sm:gap-4">
              
              {/* Card 1: The Private Vault & AI Stylist (Light Warm Champagne Theme) */}
              <div className="rounded-xl sm:rounded-2xl border border-brass/30 hover:border-brass/60 p-2.5 sm:p-4 bg-gradient-to-br from-[#FBF8F2] via-[#F4ECE0] to-[#EDE2CF] text-ink shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between relative overflow-hidden group min-h-[145px] sm:min-h-[160px]">
                {/* Soft Warm Atelier Backdrop */}
                <img
                  src="https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=800&q=85"
                  alt="Atelier Private Vault"
                  className="absolute inset-0 w-full h-full object-cover object-center opacity-15 group-hover:scale-105 transition-transform duration-700 pointer-events-none"
                  loading="lazy"
                />

                {/* Card Content (z-10) */}
                <div className="relative z-10 flex flex-col justify-between h-full">
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="inline-flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded-full bg-white/90 text-brass text-[8px] sm:text-[10px] font-black tracking-widest uppercase border border-brass/30 shadow-2xs truncate">
                      <VaultCrest className="w-3 h-3 text-brass" />
                      <span>Vault Drops</span>
                    </span>
                    <span className="text-[8px] sm:text-[10px] font-mono text-brass font-bold tracking-tight">
                      No. 01/12
                    </span>
                  </div>

                  <div className="space-y-0.5 my-auto">
                    <h3 className="serif text-xs sm:text-base font-bold text-ink truncate flex items-center gap-1">
                      <span>The Private Vault</span>
                    </h3>
                    <p className="text-[9px] sm:text-xs text-ink/70 font-medium truncate">
                      Numbered Atelier Mastercrafts
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-1 sm:gap-2 pt-1.5 sm:pt-2 mt-auto">
                    <button
                      type="button"
                      onClick={() => {
                        setShowVaultCollection(true);
                        fetchVaultCollection();
                      }}
                      className="w-full sm:flex-1 py-1 sm:py-1.5 rounded-lg bg-ink text-bone text-[10px] sm:text-xs font-bold hover:bg-brass transition shadow-xs flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
                    >
                      <KeyRound className="w-3 h-3 text-gold" />
                      <span>Explore</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowAiStylist(true);
                        if (!stylistBundle) fetchStylistRecommendation('black-tie');
                      }}
                      className="w-full sm:w-auto py-1 sm:py-1.5 px-2 rounded-lg border border-brass/40 bg-white/85 text-ink text-[10px] sm:text-xs font-bold hover:bg-white transition flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap active:scale-95 shadow-2xs"
                    >
                      <Sparkles className="w-3 h-3 text-brass" />
                      <span>Stylist</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Card 2: Aura Club Wallet & Privileges (Light Warm Champagne Theme) */}
              {view !== 'admin' && (
                <div className="rounded-xl sm:rounded-2xl border border-brass/30 hover:border-brass/60 p-2.5 sm:p-4 bg-gradient-to-br from-[#FBF8F2] via-[#F4ECE0] to-[#EADBC4] text-ink shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between relative overflow-hidden group min-h-[145px] sm:min-h-[160px]">
                  {/* Soft Warm Cognac Leather Backdrop */}
                  <img
                    src="https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=800&q=85"
                    alt="Aura Club Wallet"
                    className="absolute inset-0 w-full h-full object-cover object-center opacity-15 group-hover:scale-105 transition-transform duration-700 pointer-events-none"
                    loading="lazy"
                  />

                  {/* Card Content (z-10) */}
                  <div className="relative z-10 flex flex-col justify-between h-full">
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <span className="inline-flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded-full bg-white/90 text-brass text-[8px] sm:text-[10px] font-black tracking-widest uppercase border border-brass/30 shadow-2xs truncate">
                        <AuraMark className="w-2.5 h-2.5 text-brass" />
                        <span>Aura Club</span>
                      </span>
                      <span className="text-[8px] sm:text-[10px] font-mono text-brass font-bold tracking-tight">
                        1 PT = ₹1
                      </span>
                    </div>

                    <div className="space-y-0.5 my-auto">
                      <h3 className="serif text-xs sm:text-base font-bold text-ink truncate">
                        Balance: <span className="text-brass font-sans font-extrabold">{currentUser ? walletPoints.toLocaleString('en-IN') : 0} Pts</span>
                      </h3>
                      <p className="text-[9px] sm:text-xs text-ink/70 font-medium truncate">
                        100% Instant Refund Credits
                      </p>
                    </div>

                    <div className="pt-1.5 sm:pt-2 mt-auto">
                      <button
                        type="button"
                        onClick={() => {
                          if (currentUser) setShowWalletPassbook(true);
                          else setAuthModal('login');
                        }}
                        className="w-full py-1 sm:py-1.5 rounded-lg bg-white/90 hover:bg-ink hover:text-bone text-ink text-[10px] sm:text-xs font-bold transition shadow-xs flex items-center justify-center gap-1.5 cursor-pointer text-center border border-brass/35 active:scale-95"
                      >
                        <AuraMark className="w-3 h-3 text-brass" />
                        <span>{currentUser ? 'Aura Passbook' : 'Sign in to Access'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

            </div>
          </div>

          {/* Personalized "Suggested for You" Section (Shown when browsing All Categories in focused view) */}
          {!onlyWishlist && !searchQuery.trim() && selectedCat === 'All Categories' && recommendedProducts.length > 0 && (
            <section
              id="suggested-for-you-section"
              className={`${mobileSectionFocused ? 'block' : 'hidden'} w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-3 pb-2`}
            >
              <div className="rounded-2xl bg-gradient-to-br from-white via-bone/60 to-brass/10 border border-brass/30 p-3.5 sm:p-5 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-brass/20">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-lg bg-ink text-gold flex items-center justify-center shrink-0">
                        <Sparkles className="w-3.5 h-3.5" />
                      </span>
                      <h2 className="serif text-base sm:text-lg font-bold text-ink truncate">
                        {currentUser?.name
                          ? `Suggested for You, ${currentUser.name.split(' ')[0]}`
                          : 'Suggested for You'}
                      </h2>
                      <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full bg-brass/15 text-brass text-[10px] font-bold border border-brass/30">
                        {recPersonalized ? 'AI Personalized' : 'Kanpur Curated'}
                      </span>
                    </div>
                    <p className="text-[11px] text-ink/65 mt-0.5 truncate">
                      {recPersonalized && recTopCategories.length > 0
                        ? `Tailored from your interest in ${recTopCategories.slice(0, 2).join(' & ')}`
                        : 'Handpicked Kanpur leathercraft tailored to your browsing & style'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const target = searchResultsRef.current || document.getElementById('search-results-section');
                      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }}
                    className="text-[11px] font-bold text-brass hover:text-ink transition cursor-pointer shrink-0"
                  >
                    Explore All {products.length} Pieces →
                  </button>
                </div>

                <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3.5">
                  {recommendedProducts.slice(0, 4).map(rp => {
                    const rv = rp.v?.[0] || {};
                    const isWished = wishlist.includes(rp.id);
                    return (
                      <div
                        key={`rec-${rp.id}`}
                        onClick={() => openProduct(rp.id)}
                        className="group rounded-xl bg-white border border-ink/10 hover:border-brass/60 shadow-2xs hover:shadow-md transition overflow-hidden flex flex-col cursor-pointer"
                      >
                        <div className="relative aspect-[4/3] bg-bone/40 overflow-hidden">
                          <img
                            src={imgUrl(rv)}
                            alt={rp.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                            onError={e => { e.currentTarget.src = FB; }}
                          />
                          <button
                            type="button"
                            onClick={e => {
                              e.stopPropagation();
                              toggleWishlist(rp.id);
                            }}
                            aria-label="Wishlist"
                            className={`absolute top-2 right-2 w-7 h-7 rounded-full flex items-center justify-center shadow-sm transition cursor-pointer ${
                              isWished ? 'bg-rose-50 text-rose-600 border border-rose-300' : 'bg-white/90 text-ink/70 hover:text-rose-600'
                            }`}
                          >
                            <Heart className={`w-3.5 h-3.5 ${isWished ? 'fill-rose-600' : ''}`} />
                          </button>
                          <span className="absolute bottom-1.5 left-1.5 right-1.5 px-2 py-0.5 rounded-md bg-ink/85 text-gold text-[9px] font-semibold truncate backdrop-blur-xs">
                            {rp.recommendationReason || 'Kanpur Atelier Pick'}
                          </span>
                        </div>
                        <div className="p-2.5 flex-1 flex flex-col justify-between">
                          <div>
                            <p className="text-[9px] font-bold uppercase tracking-wider text-brass truncate">{rp.cat}</p>
                            <h3 className="text-xs font-bold text-ink line-clamp-1 mt-0.5">{rp.title}</h3>
                          </div>
                          <div className="flex items-center justify-between mt-1.5 pt-1.5 border-t border-ink/5">
                            <span className="font-mono text-xs sm:text-sm font-black text-ink">{inr(rv.price ?? rp.p)}</span>
                            <span className="text-[10px] font-bold text-brass group-hover:translate-x-0.5 transition">View →</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          )}

          {/* Product Grid Header & Controls (Focused Section View with Internal Section Switcher on All Screens) */}
          <section
            id="search-results-section"
            ref={searchResultsRef}
            className={`${(mobileSectionFocused || onlyWishlist || searchQuery.trim() || selectedCat !== 'All Categories') ? 'block' : 'hidden'} w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-4 scroll-mt-32 sm:scroll-mt-24`}
          >
            {/* Internal Section Switcher (When landed in a focused section, lets user jump to any other section seamlessly) */}
            <div className="mb-3 pb-3 border-b border-brass/20 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileSectionFocused(false);
                    setSelectedCat('All Categories');
                    setOnlyWishlist(false);
                    setSearchQuery('');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="px-3 py-1.5 rounded-full bg-ink text-bone text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer active:scale-95"
                >
                  <span>← 3D Showcase</span>
                </button>
                <div className="flex items-center gap-1">
                  {['All', 'Men', 'Women', 'Kids'].map(g => (
                    <button
                      key={`mob-sec-g-${g}`}
                      type="button"
                      onClick={() => {
                        setOnlyWishlist(false);
                        setSelectedGender(g);
                        setSelectedCat('All Categories');
                        setCurrentPage(1);
                      }}
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold cursor-pointer ${
                        selectedGender === g ? 'bg-brass text-white' : 'bg-white border border-brass/25 text-ink/75'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-1.5 overflow-x-auto ns pb-0.5">
                {['All Categories', ...categories.filter(catObj => {
                  if (selectedGender === 'All') return true;
                  return products.some(p => p.cat === catObj.name && ((p.targetGender || inferTargetGender(p.cat, p.title, 0)) === selectedGender || p.targetGender === 'Unisex'));
                }).map(c => c.name)].map(c => (
                  <button
                    key={`mob-sec-c-${c}`}
                    type="button"
                    onClick={() => {
                      setOnlyWishlist(false);
                      setSelectedCat(c);
                      setCurrentPage(1);
                    }}
                    className={`shrink-0 px-3 py-1 rounded-full text-[11px] font-semibold cursor-pointer ${
                      selectedCat === c
                        ? 'bg-ink text-bone font-bold'
                        : 'bg-white border border-brass/25 text-ink/80'
                    }`}
                  >
                    {c === 'All Categories' ? 'All Sections' : c}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-ink/10">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="serif text-lg sm:text-xl font-bold text-ink">
                    {searchQuery.trim() ? (
                      <>
                        Search results of <span className="text-brass">"{searchQuery.trim()}"</span>
                      </>
                    ) : onlyWishlist ? (
                      'Your Wishlist'
                    ) : (
                      selectedCat
                    )}
                  </h2>
                  {searchQuery.trim() && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setShowSearchDropdown(false);
                        setCurrentPage(1);
                      }}
                      className="px-2.5 py-0.5 rounded-full bg-ink/10 hover:bg-ink hover:text-bone text-[11px] font-bold transition cursor-pointer inline-flex items-center gap-1"
                    >
                      <X className="w-3 h-3" />
                      <span>Clear</span>
                    </button>
                  )}
                </div>
                <p className="text-xs text-ink/60 mt-0.5">
                  {filteredProducts.length
                    ? `Showing ${(currentPage - 1) * PAGE_SIZE + 1}–${Math.min(currentPage * PAGE_SIZE, filteredProducts.length)} of ${filteredProducts.length} products`
                    : '0 products found'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Custom Luxury Category Dropdown (Matches Color & Sort UI on Mobile & Desktop) */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setShowCategoryDropdown(prev => !prev);
                      setShowColorDropdown(false);
                      setShowSortDropdown(false);
                    }}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition flex items-center gap-1.5 shadow-2xs cursor-pointer ${
                      selectedCat !== 'All Categories'
                        ? 'bg-ink text-gold border-brass ring-1 ring-gold/40 font-bold'
                        : 'bg-white text-ink border-ink/20 hover:border-brass/70'
                    }`}
                  >
                    <Layers className={`w-3.5 h-3.5 ${selectedCat !== 'All Categories' ? 'text-gold' : 'text-brass'}`} />
                    <span className="max-w-[130px] sm:max-w-none truncate">
                      {selectedCat === 'All Categories' ? 'Category: All' : selectedCat}
                    </span>
                    <span className={`text-[10px] ${selectedCat !== 'All Categories' ? 'text-gold font-bold' : 'text-ink/50'}`}>
                      {showCategoryDropdown ? '▲' : '▼'}
                    </span>
                  </button>

                  {showCategoryDropdown && (
                    <>
                      <div
                        className="fixed inset-0 z-30"
                        onClick={() => setShowCategoryDropdown(false)}
                      />

                      <div className="absolute left-0 mt-1.5 w-60 sm:w-64 max-h-72 overflow-y-auto bg-white rounded-2xl shadow-2xl border border-brass/40 py-2 z-40 animate-in fade-in zoom-in-95 duration-150">
                        <div className="px-3 pb-1.5 border-b border-ink/10 flex items-center justify-between">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-ink/60">
                            Filter by Category ({categories.length})
                          </span>
                          {selectedCat !== 'All Categories' && (
                            <button
                              type="button"
                              onClick={() => {
                                setOnlyWishlist(false);
                                setSelectedCat('All Categories');
                                setCurrentPage(1);
                                setShowCategoryDropdown(false);
                              }}
                              className="text-[10px] text-brass hover:text-ink font-bold cursor-pointer"
                            >
                              Reset
                            </button>
                          )}
                        </div>

                        <div className="py-1">
                          {['All Categories', ...categories.map(c => c.name)].map(catName => {
                            const isSelected = selectedCat === catName;
                            const count = catName === 'All Categories'
                              ? products.length
                              : products.filter(p => p.cat === catName).length;
                            return (
                              <button
                                key={catName}
                                type="button"
                                onClick={() => {
                                  setOnlyWishlist(false);
                                  setSelectedCat(catName);
                                  setCurrentPage(1);
                                  setShowCategoryDropdown(false);
                                }}
                                className={`w-full px-3 py-1.5 text-xs text-left flex items-center justify-between hover:bg-bone transition cursor-pointer ${
                                  isSelected ? 'bg-amber-50 font-bold text-ink' : 'text-ink/80'
                                }`}
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  <Tag className="w-3 h-3 text-brass shrink-0" />
                                  <span className="truncate">{catName}</span>
                                  <span className="text-[10px] text-ink/45 font-mono shrink-0">({count})</span>
                                </div>
                                {isSelected && <Check className="w-3.5 h-3.5 text-brass shrink-0" />}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {/* Custom Luxury Color Dropdown (No full-screen mobile takeover) */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setShowColorDropdown(prev => !prev);
                      setShowCategoryDropdown(false);
                      setShowSortDropdown(false);
                    }}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition flex items-center gap-1.5 shadow-2xs cursor-pointer ${
                      selectedColor !== 'All'
                        ? 'bg-ink text-gold border-brass ring-1 ring-gold/40 font-bold'
                        : 'bg-white text-ink border-ink/20 hover:border-brass/70'
                    }`}
                  >
                    {selectedColor !== 'All' && (
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-black/30 shadow-2xs shrink-0"
                        style={{ backgroundColor: getColorHex(selectedColor) || '#B8905C' }}
                      />
                    )}
                    <span>{selectedColor === 'All' ? 'Color: All' : selectedColor}</span>
                    <span className="text-[10px] text-ink/50">
                      {showColorDropdown ? '▲' : '▼'}
                    </span>
                  </button>

                  {showColorDropdown && (
                    <>
                      {/* Click outside backdrop for easy closing on mobile */}
                      <div
                        className="fixed inset-0 z-30"
                        onClick={() => setShowColorDropdown(false)}
                      />

                      <div className="absolute left-0 mt-1.5 w-52 sm:w-56 max-h-64 overflow-y-auto bg-white rounded-2xl shadow-2xl border border-brass/40 py-2 z-40 animate-in fade-in zoom-in-95 duration-150">
                        <div className="px-3 pb-1.5 border-b border-ink/10 flex items-center justify-between">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-ink/60">
                            Filter by Colour ({availableColors.length})
                          </span>
                          {selectedColor !== 'All' && (
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedColor('All');
                                setCurrentPage(1);
                                setShowColorDropdown(false);
                              }}
                              className="text-[10px] text-brass hover:text-ink font-bold cursor-pointer"
                            >
                              Reset
                            </button>
                          )}
                        </div>

                        <div className="py-1">
                          {availableColors.map(c => {
                            const isSelected = selectedColor === c;
                            const hex = getColorHex(c);
                            return (
                              <button
                                key={c}
                                type="button"
                                onClick={() => {
                                  setSelectedColor(c);
                                  setCurrentPage(1);
                                  setShowColorDropdown(false);
                                }}
                                className={`w-full px-3 py-1.5 text-xs text-left flex items-center justify-between hover:bg-bone transition cursor-pointer ${
                                  isSelected ? 'bg-amber-50 font-bold text-ink' : 'text-ink/80'
                                }`}
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  {c === 'All' ? (
                                    <span className="w-3 h-3 rounded-full border border-ink/20 bg-gradient-to-tr from-amber-400 via-amber-200 to-yellow-600 shrink-0" />
                                  ) : (
                                    <span
                                      className="w-3 h-3 rounded-full border border-black/20 shrink-0 shadow-2xs"
                                      style={{ backgroundColor: hex || '#B8905C' }}
                                    />
                                  )}
                                  <span className="truncate">{c === 'All' ? 'All Colours' : c}</span>
                                </div>
                                {isSelected && <Check className="w-3.5 h-3.5 text-brass shrink-0" />}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {/* Custom Luxury Sort Dropdown (No full-screen mobile takeover) */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setShowSortDropdown(prev => !prev);
                      setShowCategoryDropdown(false);
                      setShowColorDropdown(false);
                    }}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition flex items-center gap-1.5 shadow-2xs cursor-pointer ${
                      sortBy !== 'featured'
                        ? 'bg-ink text-gold border-brass ring-1 ring-gold/40 font-bold'
                        : 'bg-white text-ink border-ink/20 hover:border-brass/70'
                    }`}
                  >
                    <LuxIcon
                      name={sortBy === 'rating' ? 'star' : sortBy === 'asc' ? 'tag' : sortBy === 'desc' ? 'gem' : 'sparkles'}
                      className={`w-3.5 h-3.5 ${sortBy !== 'featured' ? 'text-gold' : 'text-brass'}`}
                    />
                    <span>{sortBy === 'rating' ? 'Top Rated' : sortBy === 'asc' ? 'Price: Low–High' : sortBy === 'desc' ? 'Price: High–Low' : 'Featured'}</span>
                    <span className={`text-[10px] ${sortBy !== 'featured' ? 'text-gold font-bold' : 'text-ink/50'}`}>
                      {showSortDropdown ? '▲' : '▼'}
                    </span>
                  </button>

                  {showSortDropdown && (
                    <>
                      <div className="fixed inset-0 z-30" onClick={() => setShowSortDropdown(false)} />
                      <div className="absolute right-0 mt-1.5 w-48 bg-white rounded-2xl shadow-2xl border border-brass/40 py-2 z-40 animate-in fade-in zoom-in-95 duration-150">
                        <div className="px-3 pb-1.5 border-b border-ink/10">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-ink/60">
                            Sort Collection
                          </span>
                        </div>
                        <div className="py-1">
                          {[
                            { id: 'featured', label: 'Featured', icon: 'sparkles' },
                            { id: 'rating', label: 'Top Rated', icon: 'star' },
                            { id: 'asc', label: 'Price: Low–High', icon: 'tag' },
                            { id: 'desc', label: 'Price: High–Low', icon: 'gem' }
                          ].map(opt => {
                            const isSelected = sortBy === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => {
                                  setSortBy(opt.id);
                                  setCurrentPage(1);
                                  setShowSortDropdown(false);
                                }}
                                className={`w-full px-3 py-2 text-xs text-left flex items-center justify-between hover:bg-bone transition cursor-pointer ${
                                  isSelected ? 'bg-amber-50 font-bold text-ink' : 'text-ink/80'
                                }`}
                              >
                                <div className="flex items-center gap-2">
                                  <LuxIcon name={opt.icon} className="w-3.5 h-3.5 text-brass" />
                                  <span>{opt.label}</span>
                                </div>
                                {isSelected && <Check className="w-3.5 h-3.5 text-brass shrink-0" />}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Products Grid */}
            {displayedProducts.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3 sm:gap-4 mt-4">
                {displayedProducts.map(p => {
                  const v = getActiveVariant(p);
                  const isWish = wishlist.includes(p.id);
                  const inCart = cart.find(c => c.pid === p.id && c.vid === v.id);
                  const cartQty = inCart ? inCart.q : 0;
                  const [stMsg, stCls] = stockText(v);

                  return (
                    <div
                      key={p.id}
                      className="bg-white rounded-xl border border-ink/10 overflow-hidden shadow-sm hover:shadow-xl hover:scale-[1.025] hover:-translate-y-1 hover:bg-amber-50/30 hover:border-brass/60 transition-all duration-300 flex flex-col group cursor-pointer"
                    >
                      {/* Product Image Box */}
                      <div
                        onClick={() => openProduct(p.id)}
                        className="relative h-48 sm:h-44 bg-bone cursor-pointer overflow-hidden"
                      >
                        <div className={`w-full h-full transition duration-300 group-hover:scale-105 ${v.stock < 1 ? 'grayscale' : ''}`}>
                          <img
                            src={imgUrl(v)}
                            alt={p.title}
                            loading="lazy"
                            onError={e => { e.currentTarget.src = FB; }}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        {v.stock < 1 && (
                          <span className="absolute inset-x-0 bottom-5 mx-auto w-fit px-3 py-1 rounded bg-ink/85 text-bone text-xs font-bold">
                            Out of stock
                          </span>
                        )}

                        {/* Active Color Stripe */}
                        <div className="absolute bottom-0 inset-x-0 h-0.5 sm:h-1" style={{ background: v.hex }}></div>

                        {/* Badges Left (Minimal on mobile, full on desktop) */}
                        <div className="absolute top-2 left-2 sm:top-3 sm:left-3 flex flex-col gap-1.5 pointer-events-none">
                          <span className="px-1.5 sm:px-2 py-0.5 rounded-full sm:rounded bg-white/90 sm:bg-brass text-ink text-[9px] sm:text-[10px] font-bold shadow-xs">
                            -{v.d}%
                          </span>
                          {p.coupon && (
                            <span className="hidden sm:inline-block px-2 py-0.5 rounded bg-ink/85 text-gold text-[10px] font-semibold">
                              Coupon Eligible
                            </span>
                          )}
                        </div>

                        {/* Actions Right */}
                        <div className="absolute top-2 right-2 sm:top-3 sm:right-3 flex flex-col gap-1.5" onClick={e => e.stopPropagation()}>
                          <button
                            onClick={() => toggleWishlist(p.id)}
                            className={`w-7 h-7 rounded-full bg-white/90 sm:bg-ink/80 backdrop-blur-xs text-ink sm:text-bone flex items-center justify-center transition hover:scale-110 cursor-pointer shadow-xs ${isWish ? '!text-rose-600 sm:!text-gold' : ''}`}
                            aria-label="Wishlist"
                          >
                            <Heart className={`w-3.5 h-3.5 ${isWish ? 'fill-gold text-gold' : ''}`} />
                          </button>
                          <button
                            type="button"
                            onClick={() => copyShareLink(p.id)}
                            className="w-7 h-7 rounded-full bg-ink/80 backdrop-blur-xs text-bone flex items-center justify-center transition hover:scale-110 hover:text-gold cursor-pointer"
                            title="Share luxury piece"
                            aria-label="Share piece"
                          >
                            <Share2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Card Body */}
                      <div className="p-3 flex-1 flex flex-col transition-colors duration-200 group-hover:bg-amber-50/25">
                        
                        {/* Swatches Row */}
                        <div className="flex items-center justify-between mb-1.5">
                          <div className="flex gap-1.5">
                            {p.v.map((x, i) => (
                              <button
                                key={x.id}
                                onClick={() => setActiveVariants(prev => ({ ...prev, [p.id]: i }))}
                                title={x.color}
                                className={`w-4 h-4 rounded-full border border-ink/30 transition ${
                                  x.id === v.id ? 'ring-2 ring-offset-1 ring-brass scale-110' : ''
                                }`}
                                style={{ background: x.hex }}
                              />
                            ))}
                          </div>
                          <span className="text-[11px] text-ink/60 truncate max-w-[90px]">{v.color}</span>
                        </div>

                        <p className="text-[10px] uppercase tracking-wider text-brass font-bold">
                          {p.cat} · {p.design}
                        </p>

                        <h3
                          onClick={() => openProduct(p.id)}
                          className="serif text-sm mt-0.5 line-clamp-1 cursor-pointer hover:text-brass transition"
                        >
                          {p.title}
                        </h3>

                        <div className="flex justify-between items-center gap-2 mt-1.5 text-xs">
                          <span className="font-semibold text-ink">
                            ★ {p.rate} <span className="text-ink/50 font-normal">({p.rev})</span>
                          </span>
                          <span className={`font-semibold text-right text-[11px] truncate ${stCls}`}>
                            {stMsg}
                          </span>
                        </div>

                        {/* Price & Add to Bag */}
                        <div className="mt-auto pt-2 flex flex-wrap items-center justify-between gap-1">
                          <div>
                            <span className="text-base font-bold text-ink">{inr(v.price)}</span>{' '}
                            <span className="text-xs line-through text-ink/45">{inr(v.mrp)}</span>
                            <p className="text-[10px] text-ink/50">SKU: {v.sku}</p>
                          </div>

                          {v.stock < 1 ? (
                            <button
                              disabled
                              className="px-3 py-1.5 rounded-lg bg-ink/15 text-ink/50 text-xs font-semibold cursor-not-allowed"
                            >
                              Sold out
                            </button>
                          ) : cartQty > 0 ? (
                            renderStepper(p.id, v.id, cartQty)
                          ) : (
                            <button
                              onClick={() => addToCart(p.id, v.id)}
                              className="px-3 py-1.5 rounded-lg bg-ink text-bone hover:bg-brass hover:text-ink text-xs font-semibold transition"
                            >
                              Add
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : onlyWishlist ? (
              <div className="my-8 py-14 px-6 rounded-3xl bg-white border border-brass/30 shadow-sm text-center max-w-lg mx-auto space-y-4">
                <div className="w-16 h-16 mx-auto rounded-full bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 shadow-xs">
                  <HeartCrack className="w-8 h-8" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="serif text-xl sm:text-2xl font-bold text-ink">
                    You don&apos;t like me?
                  </h3>
                  <p className="text-xs sm:text-sm text-ink/70 font-medium leading-relaxed">
                    You haven&apos;t wishlisted anything for me yet. Tap the heart on any ORAYVE piece you adore to save it here.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setOnlyWishlist(false);
                    setSelectedCat('All Categories');
                    setSearchQuery('');
                    setCurrentPage(1);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="px-6 py-2.5 rounded-xl bg-ink text-bone hover:bg-brass hover:text-ink font-bold text-xs uppercase tracking-wider transition shadow-md inline-flex items-center gap-2 cursor-pointer"
                >
                  <Plus className="w-4 h-4 text-gold" />
                  <span>Add Products</span>
                </button>
              </div>
            ) : (
              <p className="py-20 text-center text-ink/60">No products match your search.</p>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-6 flex items-center justify-center gap-3 text-xs font-bold">
                <button
                  disabled={currentPage === 1}
                  onClick={() => {
                    setCurrentPage(p => Math.max(1, p - 1));
                    window.scrollTo({ top: 0, behavior: 'instant' });
                  }}
                  className="px-4 py-2 rounded-lg border bg-white disabled:opacity-40 hover:bg-bone transition cursor-pointer"
                >
                  ‹ Prev
                </button>
                <span>Page {currentPage} of {totalPages}</span>
                <button
                  disabled={currentPage === totalPages}
                  onClick={() => {
                    setCurrentPage(p => Math.min(totalPages, p + 1));
                    window.scrollTo({ top: 0, behavior: 'instant' });
                  }}
                  className="px-4 py-2 rounded-lg border bg-white disabled:opacity-40 hover:bg-bone transition cursor-pointer"
                >
                  Next ›
                </button>
              </div>
            )}
          </section>
        </main>
      )}

      {/* ==================================================================== */}
      {/* PRODUCT DETAILS VIEW                                                 */}
      {/* ==================================================================== */}
      {view === 'product' && detailProduct && (() => {
        const p = detailProduct;
        const v = getActiveVariant(p);
        const [stMsg, stCls] = stockText(v);
        const gList = getProductGalleryImages(p);
        const activePhoto = gList[Math.min(galleryIndex, gList.length - 1)] || '';

        const inCart = cart.find(c => c.pid === p.id && c.vid === v.id);
        const cartQty = inCart ? inCart.q : 0;

        const userAddrs = currentUser ? addresses.filter(a => a.m === currentUser.mobile) : [];
        const primaryAddr = userAddrs.find(a => a.id === selectedAddrId) || userAddrs[0];

        // Similar products
        const sameCatProds = products.filter(x => x.cat === p.cat && x.id !== p.id).slice(0, 6);

        return (
          <main className="w-full max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 flex-1 min-w-0 overflow-x-hidden">
            {/* Top Back & Breadcrumb Bar */}
            <div className="flex items-center justify-between gap-2 mb-4 pb-2.5 border-b border-ink/10 w-full min-w-0 max-w-full overflow-hidden">
              <button
                type="button"
                onClick={handleBackFromProduct}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-ink/15 bg-white text-xs font-bold text-ink hover:bg-brass/20 hover:border-brass transition shadow-2xs group cursor-pointer shrink-0"
              >
                <span className="transition-transform group-hover:-translate-x-1 font-mono text-sm">←</span>
                <span>{navReturnView === 'cart' ? 'Back to Bag' : navReturnView === 'orders' ? 'Back to My Orders' : navReturnView === 'admin' ? 'Back to Admin Orders' : 'Back to Storefront'}</span>
              </button>
              <div className="text-[11px] text-ink/60 font-medium truncate min-w-0 shrink text-right">
                <span className="text-ink/40 font-mono">ORAYVE / </span>
                <span className="text-brass font-bold">{p.cat}</span>
                <span className="text-ink/40"> / </span>
                <span className="text-ink font-semibold">{p.title}</span>
              </div>
            </div>

            <div className="grid md:grid-cols-12 gap-6 lg:gap-8 items-start">
              
              {/* Left Column: 2-Second Auto-Carousel Gallery (Centered on Mobile & Tablet) */}
              <div className="md:col-span-6 lg:col-span-5 md:sticky md:top-20 flex flex-col items-center md:items-stretch">
                <div
                  className="relative overflow-hidden rounded-2xl bg-bone/30 border border-ink/10 aspect-square w-full max-w-[340px] sm:max-w-[420px] md:max-w-none mx-auto shadow-sm flex items-center justify-center group"
                  onMouseEnter={() => setIsGalleryPaused(true)}
                  onMouseLeave={() => setIsGalleryPaused(false)}
                >
                  <img
                    src={imgUrl({ photo: activePhoto })}
                    alt={p.title}
                    className={`w-full h-full object-cover transition-all duration-500 ${v.stock < 1 ? 'grayscale' : ''}`}
                    onError={e => { e.currentTarget.src = FB; }}
                  />

                  {/* Top Right Floating Actions: Wishlist & Share on Product Image */}
                  <div className="absolute top-2.5 right-2.5 z-20 flex items-center gap-1.5" onClick={e => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={() => toggleWishlist(p.id)}
                      className={`w-8 h-8 rounded-full bg-white/95 hover:bg-white text-ink flex items-center justify-center shadow-md transition hover:scale-110 cursor-pointer ${
                        wishlist.includes(p.id) ? '!text-rose-600 bg-rose-50 border border-rose-300' : 'border border-ink/10'
                      }`}
                      title={wishlist.includes(p.id) ? 'Remove from Wishlist' : 'Add to Wishlist'}
                      aria-label="Wishlist"
                    >
                      <Heart className={`w-4 h-4 ${wishlist.includes(p.id) ? 'fill-rose-600 text-rose-600' : ''}`} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleShare(p)}
                      className="w-8 h-8 rounded-full bg-white/95 hover:bg-gold text-ink flex items-center justify-center shadow-md transition hover:scale-110 cursor-pointer border border-ink/10"
                      title="Share this luxury piece"
                      aria-label="Share"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Discount Badge */}
                  <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-brass text-ink text-[10px] font-black shadow-xs">
                    {v.d}% OFF
                  </span>

                  {/* Out of Stock Overlay */}
                  {v.stock < 1 && (
                    <span className="absolute inset-x-0 bottom-4 mx-auto w-fit px-3.5 py-1 rounded-full bg-ink/90 text-bone text-xs font-bold shadow-md">
                      Out of stock
                    </span>
                  )}

                  {/* Prev/Next arrows with subtle backdrop */}
                  {gList.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setGalleryIndex((galleryIndex - 1 + gList.length) % gList.length);
                        }}
                        className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-ink/60 hover:bg-ink text-bone flex items-center justify-center backdrop-blur-xs transition shadow-xs text-sm cursor-pointer"
                        title="Previous photo"
                      >
                        ‹
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setGalleryIndex((galleryIndex + 1) % gList.length);
                        }}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-ink/60 hover:bg-ink text-bone flex items-center justify-center backdrop-blur-xs transition shadow-xs text-sm cursor-pointer"
                        title="Next photo"
                      >
                        ›
                      </button>
                    </>
                  )}

                  {/* Indicator dots */}
                  {gList.length > 1 && (
                    <div className="absolute bottom-2.5 inset-x-0 flex items-center justify-center gap-1.5 pointer-events-none">
                      {gList.map((_, i) => (
                        <span
                          key={i}
                          className={`h-1.5 rounded-full transition-all duration-300 ${
                            i === (galleryIndex % gList.length) ? 'w-5 bg-brass' : 'w-1.5 bg-white/70'
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>

                {/* Thumbnails row (Centered on Mobile & Tablet) */}
                {gList.length > 1 && (
                  <div className="flex gap-2 mt-2.5 overflow-x-auto pb-1 scrollbar-thin justify-center md:justify-start w-full max-w-[340px] sm:max-w-[420px] md:max-w-none mx-auto">
                    {gList.map((ph, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setGalleryIndex(idx)}
                        className={`w-14 h-14 rounded-xl overflow-hidden shrink-0 border transition-all cursor-pointer ${
                          idx === (galleryIndex % gList.length)
                            ? 'ring-2 ring-brass ring-offset-1 border-transparent shadow-xs scale-102'
                            : 'border-ink/15 opacity-70 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={imgUrl({ photo: ph })}
                          alt={`Thumbnail ${idx + 1}`}
                          className="w-full h-full object-cover"
                          onError={e => { e.currentTarget.src = FB; }}
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Right Column: Refined Luxury Info & Buy Section */}
              <div className="md:col-span-6 lg:col-span-7 space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-brass bg-brass/10 px-2.5 py-0.5 rounded-md">
                    {p.cat} · {p.design}
                  </span>
                  <span className="text-[10px] font-mono text-ink/50">SKU: {v.sku}</span>
                </div>

                <h1 className="serif text-xl sm:text-2xl font-bold text-ink leading-snug">{p.title}</h1>

                {/* Rating Bar */}
                <div className="flex items-center gap-2 text-xs">
                  <span className="px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-900 border border-amber-300/50 font-bold flex items-center gap-1">
                    ★ {p.rate}
                  </span>
                  <span className="text-ink/60 font-medium">({p.rev} verified customer reviews)</span>
                </div>

                {/* Compact Price Card */}
                <div className="p-3 rounded-xl bg-bone/40 border border-ink/10 flex items-center justify-between">
                  <div className="flex items-baseline gap-2.5">
                    <span className="text-2xl sm:text-3xl font-black text-ink">{inr(v.price)}</span>
                    <span className="text-xs sm:text-sm text-ink/40 line-through">{inr(v.mrp)}</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                      Save {inr(v.mrp - v.price)} ({v.d}%)
                    </span>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-[10px] text-emerald-700 font-bold inline-flex items-center gap-1">
                      <Check className="w-3 h-3" /> Free Delivery
                    </span>
                    <span className="text-[9px] text-ink/50 block">Incl. all taxes</span>
                  </div>
                </div>

                {/* Swatches Selection */}
                <div className="space-y-1.5 pt-0.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-ink">
                      Colour: <span className="text-brass font-bold">{v.color}</span>
                    </span>
                    <span className={`text-[11px] font-semibold ${stCls}`}>{stMsg}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {p.v.map((x, i) => (
                      <button
                        key={x.id}
                        type="button"
                        onClick={() => {
                          setActiveVariants(prev => ({ ...prev, [p.id]: i }));
                          setGalleryIndex(0);
                        }}
                        title={x.color}
                        className={`w-7 h-7 rounded-full border border-ink/30 transition-all cursor-pointer ${
                          x.id === v.id ? 'ring-2 ring-offset-2 ring-brass scale-110 shadow-xs' : 'hover:scale-105'
                        }`}
                        style={{ background: x.hex }}
                      />
                    ))}
                  </div>
                </div>

                {/* Purchase Actions */}
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleShare(p)}
                    className="px-3 py-2.5 rounded-xl border border-ink/20 hover:border-brass/70 bg-white text-ink text-xs font-bold hover:bg-bone transition shadow-2xs cursor-pointer flex items-center justify-center gap-1.5 shrink-0"
                    title="Share this luxury piece"
                  >
                    <Share2 className="w-3.5 h-3.5 text-brass" />
                    <span className="hidden sm:inline">Share</span>
                  </button>
                  {v.stock < 1 ? (
                    <button
                      disabled
                      className="flex-1 py-2.5 rounded-xl bg-ink/15 text-ink/50 font-bold text-xs cursor-not-allowed"
                    >
                      Out of stock
                    </button>
                  ) : cartQty > 0 ? (
                    <div className="flex-1 flex items-center gap-2">
                      {renderStepper(p.id, v.id, cartQty)}
                      <button
                        type="button"
                        onClick={() => setView('cart')}
                        className="flex-1 py-2.5 rounded-xl bg-brass text-ink font-bold text-xs hover:opacity-90 transition shadow-xs cursor-pointer"
                      >
                        Go to Bag
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => addToCart(p.id, v.id)}
                      className="flex-1 py-2.5 rounded-xl border-2 border-ink text-ink font-bold text-xs hover:bg-ink hover:text-bone transition cursor-pointer"
                    >
                      Add to Bag
                    </button>
                  )}

                  {v.stock >= 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        if (!cart.some(c => c.vid === v.id)) {
                          setCart([...cart, { pid: p.id, vid: v.id, q: 1 }]);
                        }
                        proceedToCheckout();
                      }}
                      className="flex-1 py-2.5 rounded-xl bg-ink text-bone hover:bg-brass hover:text-ink font-bold text-xs transition shadow-xs cursor-pointer"
                    >
                      Buy Now
                    </button>
                  )}
                </div>

                {/* Kanpur Atelier Provenance Badge */}
                <div className="p-2.5 rounded-xl bg-amber-50/70 border border-brass/30 flex items-center gap-2 text-[11px] text-ink/85">
                  <Award className="w-4 h-4 text-brass shrink-0" />
                  <span>
                    <b className="text-ink">Kanpur Atelier Provenance:</b> Handcrafted &amp; curated from Kanpur, India&apos;s world-famous leather capital.
                  </span>
                </div>

                {/* Single Compact Delivery & Pincode Checker */}
                <div className="p-3 rounded-xl bg-white border border-ink/10 shadow-2xs space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-ink flex items-center gap-1.5">
                      <Truck className="w-4 h-4 text-brass" /> Doorstep Express Delivery
                    </span>
                    {primaryAddr && (
                      <span className="text-[10px] text-emerald-700 font-semibold">
                        To {primaryAddr.city} ({primaryAddr.pin})
                      </span>
                    )}
                  </div>

                  <form
                    onSubmit={e => {
                      e.preventDefault();
                      const res = checkPincodeRule(pincodeInput);
                      setPincodeResult(res);
                    }}
                    className="flex gap-2"
                  >
                    <input
                      value={pincodeInput}
                      onChange={e => setPincodeInput(sanitizeDigits(e.target.value, 6))}
                      maxLength={6}
                      inputMode="numeric"
                      placeholder="Enter 6-digit delivery pincode..."
                      className="flex-1 px-3 py-1.5 rounded-lg border border-ink/15 text-xs font-mono font-semibold tracking-wider placeholder:font-sans placeholder:tracking-normal focus:border-brass outline-none"
                    />
                    <button
                      type="submit"
                      className="px-4 py-1.5 rounded-lg bg-ink text-bone text-xs font-bold hover:bg-brass hover:text-ink transition shrink-0 shadow-2xs cursor-pointer"
                    >
                      Check
                    </button>
                  </form>

                  {pincodeResult ? (
                    <div className={`p-2 rounded-lg text-[11px] font-semibold flex items-center gap-1.5 ${
                      pincodeResult.ok ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-50 text-rose-800 border border-rose-200'
                    }`}>
                      {pincodeResult.ok ? <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> : <XCircle className="w-3.5 h-3.5 shrink-0" />}
                      <span>{pincodeResult.msg}</span>
                    </div>
                  ) : primaryAddr ? (
                    <p className="text-[10px] text-emerald-700 font-medium">
                      {checkPincodeRule(primaryAddr.pin).msg}
                    </p>
                  ) : null}
                </div>

                {/* Luxury Trust Pillars */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-[10px] text-ink/70 font-medium">
                  <div className="flex items-center gap-1.5 p-2 rounded-lg bg-bone/40 border border-ink/5">
                    <ShieldCheck className="w-3.5 h-3.5 text-brass shrink-0" />
                    <span>100% Authentic</span>
                  </div>
                  <div className="flex items-center gap-1.5 p-2 rounded-lg bg-bone/40 border border-ink/5">
                    <Gift className="w-3.5 h-3.5 text-brass shrink-0" />
                    <span>Luxury Box</span>
                  </div>
                  <div className="flex items-center gap-1.5 p-2 rounded-lg bg-bone/40 border border-ink/5">
                    <Truck className="w-3.5 h-3.5 text-brass shrink-0" />
                    <span>Free Shipping</span>
                  </div>
                  <div className="flex items-center gap-1.5 p-2 rounded-lg bg-bone/40 border border-ink/5">
                    <RefreshCw className="w-3.5 h-3.5 text-brass shrink-0" />
                    <span>7-Day Return</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Tabs: Specifications & Manufacturer */}
            <section className="mt-6 bg-white rounded-2xl border border-ink/10 overflow-hidden shadow-sm">
              <div className="grid grid-cols-2 border-b border-ink/10 text-xs font-bold text-center">
                <button
                  onClick={() => setDetailTab('spec')}
                  className={`py-2.5 transition ${detailTab === 'spec' ? 'border-b-2 border-brass text-ink font-bold' : 'text-ink/50'}`}
                >
                  Product Specification
                </button>
                <button
                  onClick={() => setDetailTab('mfg')}
                  className={`py-2.5 transition ${detailTab === 'mfg' ? 'border-b-2 border-brass text-ink font-bold' : 'text-ink/50'}`}
                >
                  Manufacturer Details
                </button>
              </div>

              <table className="w-full text-xs">
                <tbody>
                  {(detailTab === 'spec' ? [
                    ['Category', p.cat],
                    ['Style / design', p.design],
                    ['Material', MAT[p.cat] || 'Premium materials'],
                    ['Colours available', p.v.map(x => x.color).join(', ')],
                    ['Selected colour', v.color],
                    ['SKU', v.sku],
                    ['HSN code', p.hsn],
                    ['Returns', '7-day return & replacement']
                  ] : [
                    ['Manufactured & marketed by', MFG.name],
                    ['Registered address', MFG.addr],
                    ['Country of origin', 'India'],
                    ['Generic name', p.cat],
                    ['Net quantity', '1 unit'],
                    ['Customer care', MFG.care]
                  ]).map(([k, val], idx) => (
                    <tr key={idx} className="border-b border-ink/5 last:border-0">
                      <td className="p-2.5 w-2/5 text-ink/60 font-semibold">{k}</td>
                      <td className="p-2.5 text-ink">{val}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>

            {/* Ratings & Reviews Section (Verified Buyers Only) */}
            {(() => {
              const prodReviews = reviews.filter(r => r.pid === p.id || (r.pTitle && p.title && r.pTitle.trim().toLowerCase() === p.title.trim().toLowerCase()));
              const totalRevs = prodReviews.length;
              const starCounts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
              let starSum = 0;
              const customerPhotos = [];

              prodReviews.forEach(r => {
                const star = Math.min(5, Math.max(1, Math.round(Number(r.rate) || 5)));
                starCounts[star] = (starCounts[star] || 0) + 1;
                starSum += Number(r.rate || 5);
                if (Array.isArray(r.photos)) {
                  r.photos.forEach(ph => {
                    if (ph) customerPhotos.push({ url: ph, reviewer: r.name, rate: r.rate, title: r.title, text: r.text });
                  });
                }
              });

              const avgRating = totalRevs > 0 ? (starSum / totalRevs).toFixed(1) : (p.rate || 4.8);
              const reviewsWithPhotosCount = prodReviews.filter(r => r.photos && r.photos.length > 0).length;

              const filteredRevs = prodReviews.filter(r => {
                if (reviewFilterStars === 'ALL') return true;
                if (reviewFilterStars === 'PHOTOS') return r.photos && r.photos.length > 0;
                return Math.round(Number(r.rate) || 5) === Number(reviewFilterStars);
              });

              const displayedRevs = showAllReviews ? filteredRevs : filteredRevs.slice(0, 4);
              const isEligibleBuyer = isUserVerifiedBuyer(p);

              return (
                <section className="mt-6 bg-white rounded-2xl border border-ink/10 p-5 sm:p-6 shadow-sm space-y-6">
                  {/* Section Header */}
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-ink/10">
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="serif text-xl sm:text-2xl font-bold text-ink">Customer Ratings &amp; Reviews</h2>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 flex items-center gap-1">
                          <Check className="w-3 h-3" /> Verified Buyers Only
                        </span>
                      </div>
                      <p className="text-xs text-ink/60 mt-0.5">
                        Real feedback and authentic live photos from customers who ordered this product.
                      </p>
                    </div>

                    {/* Action Button: Gated for Verified Buyers Only */}
                    <div>
                      {isEligibleBuyer ? (
                        <button
                          onClick={() => openReviewModal(p)}
                          className="px-4 py-2 rounded-xl bg-brass text-ink font-bold hover:opacity-90 transition shadow-sm text-xs flex items-center gap-1.5 cursor-pointer"
                        >
                          <PenLine className="w-3.5 h-3.5" /> Write a Verified Review
                        </button>
                      ) : (
                        <div className="flex items-center gap-2 text-xs text-ink/70 bg-bone px-3.5 py-2 rounded-xl border border-ink/15">
                          <Lock className="w-4 h-4 text-brass shrink-0" />
                          <div className="text-left">
                            <span className="font-bold text-ink block text-[11px]">Verified Buyers Only</span>
                            <span className="text-[10px] text-ink/60">
                              {currentUser ? 'Purchase this item to leave a rating and upload photos' : 'Log in with your purchase mobile to review'}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Rating Score Card & 5-Star Distribution Grid */}
                  <div className="grid sm:grid-cols-12 gap-6 items-center p-4 rounded-xl bg-bone/40 border border-ink/10">
                    {/* Overall Score */}
                    <div className="sm:col-span-4 text-center sm:text-left sm:border-r border-ink/10 sm:pr-6 space-y-1">
                      <div className="flex items-baseline justify-center sm:justify-start gap-1">
                        <span className="text-4xl sm:text-5xl font-black text-ink">{avgRating}</span>
                        <span className="text-xl text-ink/40 font-bold">/ 5</span>
                      </div>
                      <div className="text-brass text-base tracking-wider">
                        {'★'.repeat(Math.round(avgRating))}{'☆'.repeat(5 - Math.round(avgRating))}
                      </div>
                      <p className="text-xs text-ink/70 font-semibold">
                        Based on {totalRevs} verified customer {totalRevs === 1 ? 'review' : 'reviews'}
                      </p>
                      <p className="text-[10px] text-ink/50">100% genuine purchase verified</p>
                    </div>

                    {/* 5-Star Breakdown Progress Bars */}
                    <div className="sm:col-span-8 space-y-1.5 text-xs">
                      {[5, 4, 3, 2, 1].map(stars => {
                        const count = starCounts[stars] || 0;
                        const pct = totalRevs > 0 ? Math.round((count / totalRevs) * 100) : 0;
                        return (
                          <div
                            key={stars}
                            onClick={() => setReviewFilterStars(reviewFilterStars === String(stars) ? 'ALL' : String(stars))}
                            className={`flex items-center gap-2 cursor-pointer p-1 rounded-lg transition ${
                              reviewFilterStars === String(stars) ? 'bg-brass/15 font-bold' : 'hover:bg-bone'
                            }`}
                          >
                            <span className="w-8 font-semibold text-ink flex items-center gap-0.5 text-right justify-end">
                              {stars} <span className="text-brass">★</span>
                            </span>
                            <div className="flex-1 h-2 rounded-full bg-ink/10 overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-300 ${
                                  stars >= 4 ? 'bg-emerald-600' : stars === 3 ? 'bg-brass' : 'bg-rose-500'
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="w-10 text-right text-[11px] text-ink/60 font-mono">{count}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Customer Real Photos Strip */}
                  {customerPhotos.length > 0 && (
                    <div className="space-y-2 pt-1">
                      <div className="flex items-center justify-between">
                        <h3 className="font-bold text-xs text-ink uppercase tracking-wider text-brass flex items-center gap-1.5">
                          <Camera className="w-3.5 h-3.5" /> Customer Live Photos ({customerPhotos.length})
                        </h3>
                        <span className="text-[10px] text-ink/50">Click any photo to enlarge and read feedback</span>
                      </div>
                      <div className="flex gap-2.5 overflow-x-auto pb-2 scrollbar-thin">
                        {customerPhotos.map((item, idx) => (
                          <div
                            key={idx}
                            onClick={() => setActivePhotoModalUrl(item)}
                            className="shrink-0 w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden border border-ink/15 hover:border-brass cursor-pointer group relative shadow-xs"
                          >
                            <img
                              src={item.url}
                              alt={`Customer photo by ${item.reviewer}`}
                              className="w-full h-full object-cover group-hover:scale-105 transition duration-200"
                              onError={e => { e.currentTarget.src = FB; }}
                            />
                            <div className="absolute inset-0 bg-ink/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                              <span className="text-bone text-xs font-bold flex items-center gap-1"><Search className="w-3.5 h-3.5" /> View</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Filter Tabs */}
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-ink/10">
                    <span className="text-[11px] font-semibold text-ink/60 mr-1">Filter Reviews:</span>
                    {[
                      { key: 'ALL', label: `All (${totalRevs})` },
                      { key: 'PHOTOS', label: `With Photos (${reviewsWithPhotosCount})`, icon: 'camera' },
                      { key: '5', label: `5 ★ (${starCounts[5]})` },
                      { key: '4', label: `4 ★ (${starCounts[4]})` },
                      { key: '3', label: `3 ★ (${starCounts[3]})` },
                      { key: '2', label: `2 ★ (${starCounts[2]})` },
                      { key: '1', label: `1 ★ (${starCounts[1]})` },
                    ].map(flt => (
                      <button
                        key={flt.key}
                        onClick={() => setReviewFilterStars(flt.key)}
                        className={`px-3 py-1 rounded-full text-xs font-semibold transition inline-flex items-center gap-1 cursor-pointer ${
                          reviewFilterStars === flt.key
                            ? 'bg-ink text-bone font-bold shadow-xs'
                            : 'bg-bone text-ink/70 hover:bg-ink/10'
                        }`}
                      >
                        {flt.icon && <Camera className="w-3 h-3" />}
                        <span>{flt.label}</span>
                      </button>
                    ))}
                  </div>

                  {/* Reviews Cards List */}
                  <div className="divide-y divide-ink/10 pt-1">
                    {displayedRevs.length === 0 ? (
                      <div className="py-8 text-center space-y-1">
                        <p className="font-semibold text-ink/70 text-xs">No reviews match the selected filter.</p>
                        <button
                          onClick={() => setReviewFilterStars('ALL')}
                          className="text-xs text-brass font-bold hover:underline"
                        >
                          Reset filter to see all reviews
                        </button>
                      </div>
                    ) : (
                      displayedRevs.map(r => (
                        <div key={r.id} className="py-4 space-y-2 text-xs">
                          {/* User row */}
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-full bg-brass/20 text-brass font-black flex items-center justify-center text-xs">
                                {(r.name || 'V').charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="font-bold text-ink">{r.name}</span>
                                  {r.verified && (
                                    <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-emerald-100 text-emerald-800 flex items-center gap-0.5">
                                      <Check className="w-2.5 h-2.5" /> Verified Buyer
                                    </span>
                                  )}
                                </div>
                                <span className="text-[10px] text-ink/50">{r.date}</span>
                              </div>
                            </div>
                            <div className="text-brass text-xs tracking-wider">
                              {'★'.repeat(Math.round(r.rate || 5))}{'☆'.repeat(5 - Math.round(r.rate || 5))}
                            </div>
                          </div>

                          {/* Title & Comment */}
                          {r.title && <h4 className="font-bold text-ink text-xs">{r.title}</h4>}
                          <p className="text-ink/80 leading-relaxed text-xs">{r.text}</p>

                          {/* Attached Photos */}
                          {Array.isArray(r.photos) && r.photos.length > 0 && (
                            <div className="flex flex-wrap gap-2 pt-1">
                              {r.photos.map((ph, phIdx) => (
                                <img
                                  key={phIdx}
                                  src={ph}
                                  alt="Customer received product"
                                  onClick={() => setActivePhotoModalUrl({ url: ph, reviewer: r.name, rate: r.rate, title: r.title, text: r.text })}
                                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-lg object-cover border border-ink/15 hover:border-brass cursor-pointer transition shadow-xs"
                                  onError={e => { e.currentTarget.src = FB; }}
                                />
                              ))}
                            </div>
                          )}

                          {/* Helpful vote button */}
                          <div className="flex items-center justify-between pt-1 text-[11px] text-ink/50">
                            <span>Certified Purchase</span>
                            <button
                              type="button"
                              onClick={() => handleHelpfulVote(r.id)}
                              className="hover:text-ink transition flex items-center gap-1 font-semibold cursor-pointer"
                            >
                              <ThumbsUp className="w-3.5 h-3.5 text-brass" />
                              <span>Helpful</span>
                              <span>({r.helpful || 0})</span>
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Pagination Toggle */}
                  {filteredRevs.length > 4 && (
                    <div className="pt-2 text-center">
                      <button
                        onClick={() => setShowAllReviews(!showAllReviews)}
                        className="px-4 py-2 rounded-xl border border-ink/20 text-xs font-bold text-ink hover:bg-bone transition"
                      >
                        {showAllReviews ? 'Show Fewer Reviews ▴' : `View All ${filteredRevs.length} Reviews ▾`}
                      </button>
                    </div>
                  )}
                </section>
              );
            })()}

            {/* Similar Products */}
            {sameCatProds.length > 0 && (
              <section className="mt-6">
                <h2 className="serif text-lg mb-1 font-bold">Similar products</h2>
                <p className="text-xs text-ink/60 mb-3">More from {p.cat}</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                  {sameCatProds.map(sp => {
                    const sv = getActiveVariant(sp);
                    return (
                      <div
                        key={sp.id}
                        onClick={() => openProduct(sp.id)}
                        className="bg-white rounded-xl border border-ink/10 p-2.5 cursor-pointer hover:shadow-lg hover:scale-[1.025] hover:-translate-y-1 hover:bg-amber-50/30 hover:border-brass/60 transition-all duration-200"
                      >
                        <div className="h-28 bg-ink rounded-lg overflow-hidden mb-2">
                          <img
                            src={imgUrl(sv)}
                            alt={sp.title}
                            className="w-full h-full object-cover"
                            onError={e => { e.currentTarget.src = FB; }}
                          />
                        </div>
                        <p className="text-[10px] text-brass uppercase font-bold">{sp.cat}</p>
                        <h4 className="serif text-xs font-bold line-clamp-1">{sp.title}</h4>
                        <p className="text-xs font-bold mt-1">{inr(sv.price)}</p>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}
          </main>
        );
      })()}

      {/* ==================================================================== */}
      {/* CART / BAG VIEW                                                      */}
      {/* ==================================================================== */}
      {view === 'cart' && (
        <main className="w-full max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 flex-1 min-w-0 overflow-x-hidden">
          <button
            onClick={() => {
              if (window.history.state && typeof window.history.state.depth === 'number' && window.history.state.depth > 0) {
                window.history.back();
              } else {
                setView('store');
              }
            }}
            className="text-xs font-bold mb-3 flex items-center gap-1 hover:text-brass cursor-pointer"
          >
            ‹ Back to shopping
          </button>
          
          <h1 className="serif text-xl sm:text-2xl font-bold mb-3 sm:mb-4 text-ink">
            Your Bag ({cartSummary.count})
          </h1>

          {/* AI Curated Look Bundle Privilege Banner if 3+ items or combo */}
          {cart.length >= 3 && (
            <div className="w-full min-w-0 max-w-full rounded-xl bg-gradient-to-r from-purple-950/20 via-amber-950/15 to-purple-950/20 border border-gold/40 p-2.5 sm:p-3 text-ink flex items-center justify-between gap-2 shadow-2xs mb-3.5">
              <div className="flex items-center gap-2 min-w-0">
                <Sparkles className="w-4 h-4 text-brass shrink-0" />
                <div className="min-w-0">
                  <p className="font-bold text-xs text-ink truncate">Atelier Curated Look Active</p>
                  <p className="text-[10px] sm:text-[11px] text-ink/70 truncate">Multi-piece ensemble matching privilege applied to your bag</p>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-gold/25 text-amber-900 border border-gold/50 text-[9px] sm:text-[10px] font-black shrink-0 uppercase tracking-wider">
                15% Bundle
              </span>
            </div>
          )}

          {cartSummary.items.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 items-start w-full min-w-0 max-w-full">
              
              {/* Items List */}
              <div className="lg:col-span-2 space-y-3 w-full min-w-0 max-w-full">
                {cartSummary.items.map(({ p, v, q }) => (
                  <div key={v.id} className="bg-white p-3 sm:p-4 rounded-xl border border-ink/10 flex gap-3 shadow-sm w-full min-w-0 max-w-full overflow-hidden">
                    {/* Clickable Product Thumbnail */}
                    <div 
                      onClick={() => openProduct(p.id, 'cart')}
                      className="w-18 h-18 sm:w-20 sm:h-20 rounded-lg overflow-hidden shrink-0 bg-ink cursor-pointer hover:opacity-90 transition group"
                      title="View product details"
                    >
                      <img
                        src={imgUrl(v)}
                        alt={p.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={e => { e.currentTarget.src = FB; }}
                      />
                    </div>
                    
                    {/* Item Details */}
                    <div className="flex-1 min-w-0 w-full flex flex-col justify-between">
                      <div>
                        <p 
                          onClick={() => openProduct(p.id, 'cart')}
                          className="font-semibold text-sm truncate text-ink hover:text-brass cursor-pointer transition"
                          title="View product details"
                        >
                          {p.title}
                        </p>
                        <p className="text-xs text-ink/60 truncate mt-0.5">
                          <span>{v.color}</span> · <b className="text-ink">{inr(v.price)}</b>{' '}
                          <span className="line-through text-ink/40">{inr(v.mrp)}</span>{' '}
                          <span className="text-emerald-700 font-semibold">{v.d}% off</span>
                        </p>
                      </div>

                      {/* Stepper, Total & Remove Button (Responsive Row) */}
                      <div className="flex flex-wrap items-center justify-between gap-2 mt-2.5 pt-1.5 border-t border-ink/5 w-full min-w-0">
                        <div className="flex items-center gap-2.5 shrink-0">
                          {renderStepper(p.id, v.id, q)}
                          <span className="text-xs sm:text-sm font-bold text-ink whitespace-nowrap">{inr(v.price * q)}</span>
                        </div>
                        <button
                          onClick={() => updateCartQty(p.id, v.id, -99)}
                          className="text-rose-600 text-xs font-semibold hover:underline cursor-pointer py-0.5 px-1.5 rounded hover:bg-rose-50 transition"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Order Summary Sidebar */}
              <div className="bg-white p-3.5 sm:p-5 rounded-2xl border border-ink/10 space-y-3.5 text-xs shadow-sm w-full min-w-0 max-w-full overflow-hidden">
                <div className="w-full min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-1 mb-1.5 w-full min-w-0">
                    <p className="font-bold text-xs text-ink flex items-center gap-1.5 shrink-0">
                      <Ticket className="w-3.5 h-3.5 text-brass" /> Promotional Voucher
                    </p>
                    <span className="text-[10px] text-brass font-bold tracking-tight break-all">
                      WELCOME15 · ORAYVE200
                    </span>
                  </div>
                  <div className="flex gap-2 w-full min-w-0">
                    <input
                      value={couponInput}
                      onChange={e => setCouponInput(e.target.value.toUpperCase())}
                      placeholder="ENTER CODE..."
                      className="flex-1 min-w-0 w-full uppercase text-xs font-mono font-bold tracking-wider px-3 py-2 border border-ink/20 rounded-xl focus:border-brass outline-none"
                    />
                    <button
                      onClick={() => applyCouponCode(couponInput)}
                      className="px-4 py-2 rounded-xl bg-ink text-gold font-bold hover:bg-brass hover:text-ink transition shadow-sm shrink-0 text-xs cursor-pointer"
                    >
                      Apply
                    </button>
                  </div>

                  {/* View All Available Coupons Toggle & Drawer */}
                  {(() => {
                    const activeCoupons = coupons.filter(c => c.on);
                    return (
                      <div className="mt-2">
                        <button
                          type="button"
                          onClick={() => {
                            if (!showAvailableCoupons) refreshLiveCoupons();
                            setShowAvailableCoupons(prev => !prev);
                          }}
                          className="inline-flex items-center gap-1.5 text-[11px] font-bold text-brass hover:text-ink transition cursor-pointer"
                        >
                          <Ticket className="w-3 h-3" />
                          <span>{showAvailableCoupons ? 'Hide Available Coupons' : `View All Available Coupons (${activeCoupons.length})`}</span>
                          {showAvailableCoupons ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                        </button>

                        {showAvailableCoupons && (
                          <div className="mt-2 p-2.5 rounded-xl bg-bone/70 border border-brass/30 space-y-2 max-h-56 overflow-y-auto">
                            {activeCoupons.length === 0 ? (
                              <p className="text-[11px] text-ink/60 text-center py-2">No active coupons available right now.</p>
                            ) : (
                              activeCoupons.map(cp => {
                                const isApplied = appliedCoupon === cp.code;
                                const isEligible = cartSummary.sub >= (cp.min || 0);
                                const discDesc = cp.type === 'P'
                                  ? `${cp.val}% OFF${cp.max && cp.max < 1000000 ? ` (up to ${inr(cp.max)})` : ''}`
                                  : `${inr(cp.val)} FLAT OFF`;
                                return (
                                  <div
                                    key={cp.code}
                                    className={`flex items-center justify-between gap-2 p-2 rounded-lg border text-[11px] transition ${
                                      isApplied
                                        ? 'bg-emerald-50 border-emerald-300'
                                        : 'bg-white border-ink/10 hover:border-brass/50'
                                    }`}
                                  >
                                    <div className="min-w-0">
                                      <div className="flex items-center gap-1.5">
                                        <span className="font-mono font-extrabold text-[11px] px-1.5 py-0.5 rounded bg-ink text-gold">
                                          {cp.code}
                                        </span>
                                        <span className="font-bold text-ink truncate">{discDesc}</span>
                                      </div>
                                      <p className="text-[10px] text-ink/60 mt-0.5">
                                        Min. order: <b>{inr(cp.min || 0)}</b>
                                        {!isEligible && (
                                          <span className="text-amber-700 font-semibold ml-1">
                                            · Add {inr((cp.min || 0) - cartSummary.sub)} more
                                          </span>
                                        )}
                                      </p>
                                    </div>
                                    {isApplied ? (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setAppliedCoupon('');
                                          setCouponInput('');
                                          showToast(`Removed coupon ${cp.code}`);
                                        }}
                                        className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 font-bold text-[10px] hover:bg-rose-100 hover:text-rose-800 transition shrink-0 cursor-pointer"
                                      >
                                        Applied · Remove
                                      </button>
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setCouponInput(cp.code);
                                          applyCouponCode(cp.code);
                                        }}
                                        className="px-2.5 py-1 rounded-lg bg-brass text-ink font-bold text-[10px] hover:bg-ink hover:text-gold transition shrink-0 cursor-pointer"
                                      >
                                        Apply
                                      </button>
                                    )}
                                  </div>
                                );
                              })
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </div>

                <div className="border-t border-ink/10 pt-3 space-y-2 w-full min-w-0">
                  <div className="flex items-center justify-between gap-2 w-full min-w-0">
                    <span className="text-ink/75 truncate">Bag Subtotal (Gross)</span>
                    <span className="font-mono font-semibold shrink-0">{inr(cartSummary.sub)}</span>
                  </div>
                  {cartSummary.disc > 0 && (
                    <div className="flex items-center justify-between gap-2 text-emerald-800 font-bold bg-emerald-50 border border-emerald-200 px-2 py-1.5 rounded-lg w-full min-w-0">
                      <span className="truncate">Coupon Share ({appliedCoupon})</span>
                      <span className="font-mono font-black shrink-0">−{inr(cartSummary.disc)}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-2 text-[11px] text-ink/70 pt-1 border-t border-ink/5 w-full min-w-0">
                    <span className="truncate">Taxable Base Value</span>
                    <span className="font-mono shrink-0">{inr(cartSummary.taxableSubtotal)}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-[11px] text-brass font-medium w-full min-w-0">
                    <span className="truncate">Estimated GST (CGST + SGST)</span>
                    <span className="font-mono font-bold shrink-0">{inr(cartSummary.totalGst)}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2 w-full min-w-0">
                    <span className="truncate">Express Insured Shipping</span>
                    <span className="text-emerald-700 font-semibold shrink-0">FREE</span>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-base font-bold border-t border-ink/10 pt-2 text-ink w-full min-w-0">
                    <span className="truncate">Total (Incl. all taxes)</span>
                    <span className="font-mono font-black shrink-0">{inr(cartSummary.total)}</span>
                  </div>
                  <p className="text-[10px] text-ink/50 pt-1 leading-relaxed">
                    ✓ Official GST Tax Invoice with HSN &amp; CGST/SGST breakdown available on placement
                  </p>
                </div>

                <button
                  onClick={proceedToCheckout}
                  className="w-full py-3 rounded-xl bg-ink text-bone hover:bg-brass hover:text-ink font-bold text-sm transition shadow-md cursor-pointer text-center block active:scale-[0.99]"
                >
                  Proceed to Checkout →
                </button>
              </div>
            </div>
          ) : (
            <div className="py-16 text-center">
              <div className="w-14 h-14 mx-auto rounded-full bg-ink/5 border border-ink/10 flex items-center justify-center text-brass">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <p className="mt-3 text-sm text-ink/70">Your bag is empty.</p>
              <button
                onClick={() => setView('store')}
                className="mt-4 px-5 py-2.5 rounded-xl bg-ink text-bone text-xs font-bold hover:bg-brass hover:text-ink transition cursor-pointer"
              >
                Continue shopping
              </button>
            </div>
          )}
        </main>
      )}

      {/* ==================================================================== */}
      {/* 3-STEP CHECKOUT VIEW                                                 */}
      {/* ==================================================================== */}
      {view === 'checkout' && (
        <main className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex-1 min-w-0">
          {checkoutStep < 3 && (
            <button
              onClick={() => {
                if (window.history.state && typeof window.history.state.depth === 'number' && window.history.state.depth > 0) {
                  window.history.back();
                } else if (checkoutStep === 2) {
                  setCheckoutStep(1);
                } else {
                  setView('cart');
                }
              }}
              className="text-xs font-bold mb-3 hover:text-brass cursor-pointer"
            >
              ‹ {checkoutStep === 2 ? 'Back to address' : 'Back to bag'}
            </button>
          )}

          {/* Stepper Header */}
          <div className="flex justify-center gap-3 mb-6">
            {['Address', 'Payment', 'Confirmed'].map((l, i) => (
              <span
                key={l}
                className={`text-xs font-bold ${checkoutStep >= i + 1 ? 'text-ink' : 'opacity-40'}`}
              >
                {i + 1}. {l} {i < 2 && <span className="ml-2 opacity-30">—</span>}
              </span>
            ))}
          </div>

          {/* Step 1: Address */}
          {checkoutStep === 1 && (() => {
            const userAddrs = currentUser ? addresses.filter(a => a.m === currentUser.mobile) : [];
            const isAddingNew = showNewAddrForm || userAddrs.length === 0;

            return (
              <div className="grid lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-5">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div>
                      <h2 className="serif text-2xl font-bold text-ink">Delivery Address</h2>
                      <p className="text-xs text-ink/70 mt-0.5">Where should we deliver your luxury parcel?</p>
                    </div>
                    {userAddrs.length > 0 && !isAddingNew && (
                      <button
                        type="button"
                        onClick={() => setShowNewAddrForm(true)}
                        className="px-3.5 py-1.5 rounded-lg border-2 border-black bg-white hover:bg-brass hover:text-ink text-xs font-bold transition shadow-xs flex items-center gap-1.5"
                      >
                        <span>＋</span> Add New Address
                      </button>
                    )}
                  </div>

                  {/* Existing Saved Addresses List */}
                  {userAddrs.length > 0 && (
                    <div className="space-y-3">
                      {userAddrs.map(a => (
                        <div
                          key={a.id}
                          onClick={() => setSelectedAddrId(a.id)}
                          className={`p-4 sm:p-5 rounded-2xl border-2 cursor-pointer transition relative bg-white ${
                            selectedAddrId === a.id
                              ? 'border-black ring-2 ring-brass shadow-md bg-stone-50/50'
                              : 'border-black/20 hover:border-black/60 shadow-xs'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-start gap-3">
                              <div className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                                selectedAddrId === a.id ? 'border-black bg-ink text-bone' : 'border-black/40 bg-white'
                              }`}>
                                {selectedAddrId === a.id && <span className="w-2 h-2 rounded-full bg-brass"></span>}
                              </div>
                              <div>
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="font-bold text-sm text-ink">{a.name}</span>
                                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-bone border border-black/20 text-ink">
                                    {a.type || 'Home'}
                                  </span>
                                  {selectedAddrId === a.id && (
                                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-300">
                                      ✓ Selected for Delivery
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs text-ink/80 mt-1.5 leading-relaxed font-medium">
                                  {a.flat ? `${a.flat}, ` : ''}{a.street}
                                </p>
                                <p className="text-xs text-ink/70 mt-0.5 font-medium">
                                  {a.city}, {a.state || 'India'} — <span className="font-bold text-ink">{a.pin}</span>
                                </p>
                                <p className="text-xs text-ink/70 mt-1 flex items-center gap-1.5 font-semibold">
                                  <Phone className="w-3 h-3 text-brass" /> +91 {a.phone}
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setAddresses(prev => prev.filter(x => x.id !== a.id));
                                if (selectedAddrId === a.id) {
                                  const rem = userAddrs.filter(x => x.id !== a.id);
                                  setSelectedAddrId(rem[0]?.id || null);
                                }
                                showToast('Address removed');
                              }}
                              className="text-ink/40 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition cursor-pointer"
                              title="Delete address"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Add New Address Form (Open by default if 0 addresses, or toggled) */}
                  {isAddingNew && (
                    <form
                      onSubmit={e => {
                        e.preventDefault();
                        const fd = new FormData(e.currentTarget);
                        const name = (fd.get('name') || '').trim();
                        const phone = (fd.get('phone') || '').trim();
                        const flat = (fd.get('flat') || '').trim();
                        const street = (fd.get('street') || '').trim();
                        const city = (fd.get('city') || '').trim();
                        const state = (fd.get('state') || '').trim();
                        const pin = (fd.get('pin') || '').trim();

                        if (!name || name.length < 2 || !/[a-zA-Z]/.test(name)) return showToast('Please enter a valid recipient name', true);
                        const cleanPhone = phone.replace(/\D/g, '');
                        if (cleanPhone.length !== 10) return showToast('Please enter a valid 10-digit mobile number', true);
                        if (!street || street.length < 3) return showToast('Please enter street or locality', true);
                        if (!city || !/[a-zA-Z]/.test(city)) return showToast('Please enter a valid city or district', true);
                        if (!pin || pin.replace(/\D/g, '').length !== 6) return showToast('Please enter a valid 6-digit pincode', true);

                        const fullStreet = flat ? `${flat}, ${street}` : street;
                        const newA = {
                          id: 'a' + Date.now(),
                          m: currentUser?.mobile,
                          name,
                          phone: phone.replace(/\D/g, '').slice(-10),
                          flat,
                          street: fullStreet,
                          city,
                          state: state || 'Maharashtra',
                          pin,
                          type: addrType || 'Home'
                        };

                        setAddresses(prev => [...prev, newA]);
                        setSelectedAddrId(newA.id);
                        setShowNewAddrForm(false);

                        // Sync to backend API
                        fetch('/api/users/addresses', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            mobile: currentUser?.mobile,
                            name: newA.name,
                            phone: newA.phone,
                            street: newA.street,
                            city: newA.city,
                            state: newA.state,
                            pin: newA.pin
                          })
                        }).catch(() => {});

                        e.currentTarget.reset();
                        setAddrPin('');
                        setAddrCity('');
                        setAddrState('Maharashtra');
                        setPinLookupMsg('');
                        showToast('Address saved & selected for delivery');
                      }}
                      className="p-6 sm:p-8 rounded-3xl bg-white border border-brass/40 space-y-5 shadow-xl"
                    >
                      <div className="flex items-center justify-between border-b border-ink/10 pb-3">
                        <div>
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-brass/20 text-brass text-[10px] font-extrabold uppercase tracking-wider mb-1">
                            <MapPin className="w-3 h-3" /> Dispatch Destination
                          </div>
                          <h3 className="font-bold text-base text-ink">
                            Add New Delivery Address
                          </h3>
                          <p className="text-[11px] text-ink/60 mt-0.5">Please ensure all details are accurate for insured luxury dispatch</p>
                        </div>
                        {userAddrs.length > 0 && (
                          <button
                            type="button"
                            onClick={() => setShowNewAddrForm(false)}
                            className="text-xs font-bold text-ink/60 hover:text-ink transition px-3 py-1.5 rounded-lg border border-ink/15 hover:bg-bone inline-flex items-center gap-1 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" /> Cancel
                          </button>
                        )}
                      </div>

                      {/* Section 1: Contact Details */}
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[11px] font-bold uppercase tracking-wider text-ink/80 mb-1.5">
                            Full Name / Recipient <span className="text-rose-600 font-bold">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            name="name"
                            defaultValue={currentUser?.name || ''}
                            placeholder="e.g. Ankit Kumar"
                            className="w-full text-xs font-medium"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold uppercase tracking-wider text-ink/80 mb-1.5">
                            10-Digit Mobile Number <span className="text-rose-600 font-bold">*</span>
                          </label>
                          <div className="relative flex items-center">
                            <span className="absolute left-3.5 text-xs font-bold text-ink/70 select-none z-10">🇮🇳 +91</span>
                            <input
                              type="tel"
                              required
                              name="phone"
                              inputMode="numeric"
                              defaultValue={currentUser?.mobile ? currentUser.mobile.replace(/\D/g, '').slice(-10) : ''}
                              onInput={e => { e.target.value = sanitizeDigits(e.target.value, 10); }}
                              maxLength={10}
                              placeholder="9876543210"
                              pattern="[0-9]{10}"
                              className="w-full text-xs !pl-18 font-medium tracking-wide"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Section 2: Building & Flat Details */}
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[11px] font-bold uppercase tracking-wider text-ink/80 mb-1.5">
                            Flat, House No., Building, Floor <span className="text-rose-600 font-bold">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            name="flat"
                            placeholder="e.g. Flat 402, Lotus Towers"
                            className="w-full text-xs font-medium"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold uppercase tracking-wider text-ink/80 mb-1.5">
                            Street, Locality, Area, Landmark <span className="text-rose-600 font-bold">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            name="street"
                            placeholder="e.g. 100ft Road, Near Metro Station"
                            className="w-full text-xs font-medium"
                          />
                        </div>
                      </div>

                      {/* Section 3: Pincode, City, State */}
                      <div className="grid sm:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-[11px] font-bold uppercase tracking-wider text-ink/80 mb-1.5">
                            Pincode <span className="text-rose-600 font-bold">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            name="pin"
                            value={addrPin}
                            onChange={e => handleAddrPinChange(e.target.value)}
                            maxLength={6}
                            placeholder="e.g. 560038"
                            pattern="[0-9]{6}"
                            className="w-full text-xs font-mono font-medium tracking-wider"
                          />
                          {isLookingUpPin && (
                            <p className="text-[10px] text-brass font-semibold mt-1">Detecting district &amp; state...</p>
                          )}
                          {!isLookingUpPin && pinLookupMsg && (
                            <p className="text-[10px] text-emerald-700 font-semibold mt-1">{pinLookupMsg}</p>
                          )}
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold uppercase tracking-wider text-ink/80 mb-1.5">
                            City / District <span className="text-rose-600 font-bold">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            name="city"
                            value={addrCity}
                            onChange={e => setAddrCity(e.target.value.replace(/[^a-zA-Z\s.\-']/g, ''))}
                            placeholder="e.g. Bengaluru"
                            className="w-full text-xs font-medium"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold uppercase tracking-wider text-ink/80 mb-1.5">
                            State <span className="text-rose-600 font-bold">*</span>
                          </label>
                          <select
                            name="state"
                            value={addrState}
                            onChange={e => setAddrState(e.target.value)}
                            className="w-full text-xs font-medium cursor-pointer"
                          >
                            {INDIAN_STATES.map(st => (
                              <option key={st} value={st}>{st}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* Section 4: Address Type Pills */}
                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-ink/80 mb-2">
                          Save Address As
                        </label>
                        <div className="flex items-center gap-2.5 flex-wrap">
                          {[
                            { id: 'Home', icon: 'home', label: 'Home (All Day Delivery)' },
                            { id: 'Work', icon: 'building', label: 'Work (10 AM - 6 PM)' },
                            { id: 'Other', icon: 'pin', label: 'Other' }
                          ].map(t => (
                            <button
                              key={t.id}
                              type="button"
                              onClick={() => setAddrType(t.id)}
                              className={`px-4 py-2 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 cursor-pointer ${
                                addrType === t.id
                                  ? 'border-brass bg-ink text-gold shadow-sm'
                                  : 'border-ink/20 bg-bone/50 hover:bg-bone text-ink'
                              }`}
                            >
                              <LuxIcon name={t.icon} className="w-3.5 h-3.5" />
                              <span>{t.label}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Submit Action */}
                      <div className="pt-2">
                        <button
                          type="submit"
                          className="w-full py-3.5 rounded-xl bg-ink hover:bg-brass text-bone hover:text-ink text-xs font-bold transition duration-200 shadow-lg flex items-center justify-center gap-2 uppercase tracking-wider cursor-pointer"
                        >
                          <Check className="w-4 h-4" /> Save Address &amp; Deliver Here
                        </button>
                      </div>
                    </form>
                  )}
                </div>

              {/* Order Summary box */}
              <div className="bg-white p-5 rounded-2xl border border-ink/15 h-fit space-y-3.5 shadow-sm text-xs">
                <div className="flex justify-between items-center pb-2 border-b border-ink/10">
                  <h3 className="serif text-lg font-bold text-ink">Order Summary</h3>
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-brass">
                    {cartSummary.count} {cartSummary.count === 1 ? 'Item' : 'Items'}
                  </span>
                </div>

                {/* Aura Wallet Passbook Redemption Module */}
                {currentUser && walletPoints > 0 ? (
                  <div className="p-3.5 rounded-xl bg-gradient-to-br from-amber-50/90 via-amber-100/40 to-bone border border-brass/40 shadow-xs space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="text-base">✦</span>
                        <span className="font-extrabold text-xs text-ink tracking-wide">Aura Wallet Points</span>
                      </div>
                      <span className="text-[10px] font-bold text-amber-900 bg-amber-200/80 px-2 py-0.5 rounded-full border border-amber-300">
                        {walletPoints.toLocaleString('en-IN')} Pts Available
                      </span>
                    </div>

                    {maxAuraRedeemable > 0 ? (
                      <div className="space-y-2">
                        <label className="flex items-center justify-between p-2 rounded-lg bg-white/80 border border-brass/30 cursor-pointer hover:bg-white transition">
                          <div className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={applyAuraPoints}
                              onChange={e => {
                                const isChecked = e.target.checked;
                                setApplyAuraPoints(isChecked);
                                if (isChecked) setRedeemedAuraPoints(maxAuraRedeemable);
                                else setRedeemedAuraPoints(0);
                              }}
                              className="rounded text-brass focus:ring-brass cursor-pointer"
                            />
                            <span className="font-bold text-xs text-ink">
                              {applyAuraPoints ? 'Redeeming Aura Points' : 'Apply Aura Points to Bill'}
                            </span>
                          </div>
                          <span className="text-[10px] font-extrabold text-amber-800">
                            Save up to {inr(maxAuraRedeemable)}
                          </span>
                        </label>

                        {applyAuraPoints && (
                          <div className="space-y-2 pt-1 border-t border-brass/20 text-[11px] animate-in fade-in duration-200">
                            <div className="flex items-center justify-between">
                              <span className="text-ink/80 font-medium">Points to Redeem (1 Pt = ₹1):</span>
                              <div className="flex items-center gap-1.5">
                                <input
                                  type="number"
                                  min="1"
                                  max={maxAuraRedeemable}
                                  value={redeemedAuraPoints}
                                  onChange={e => {
                                    const val = Math.max(0, Math.min(maxAuraRedeemable, parseInt(e.target.value) || 0));
                                    setRedeemedAuraPoints(val);
                                  }}
                                  className="w-20 text-center font-bold text-xs py-1 px-1.5 rounded-lg border border-brass bg-white text-ink"
                                />
                                <button
                                  type="button"
                                  onClick={() => setRedeemedAuraPoints(maxAuraRedeemable)}
                                  className="text-[10px] font-extrabold text-brass hover:text-ink px-2 py-1 rounded bg-white border border-brass/40 hover:bg-brass/20 transition cursor-pointer"
                                >
                                  Max
                                </button>
                              </div>
                            </div>

                            {/* Range slider for smooth points adjustment */}
                            <input
                              type="range"
                              min="1"
                              max={maxAuraRedeemable}
                              value={redeemedAuraPoints}
                              onChange={e => setRedeemedAuraPoints(parseInt(e.target.value))}
                              className="w-full accent-amber-600 cursor-pointer"
                            />

                            {/* Transparent rules and caps */}
                            <div className="grid grid-cols-2 gap-1.5 text-[10px] pt-1">
                              <div className="p-1.5 bg-white/90 rounded-lg border border-black/5">
                                <p className="font-bold text-ink">✦ 80% Wallet Cap</p>
                                <p className="text-ink/60">Max {Math.floor(walletPoints * 0.80)} Pts usable</p>
                              </div>
                              <div className="p-1.5 bg-white/90 rounded-lg border border-black/5">
                                <p className="font-bold text-ink">✦ Min 30% Payment</p>
                                <p className="text-ink/60">Non-zero bill rule</p>
                              </div>
                            </div>
                            <p className="text-[10px] text-emerald-800 font-semibold pt-0.5">
                              ✓ Remaining passbook balance after order: <b>{(walletPoints - effectiveAuraDiscount).toLocaleString('en-IN')} Pts</b>
                            </p>
                          </div>
                        )}
                      </div>
                    ) : (
                      <p className="text-[10px] text-ink/60">
                        Order total requires at least ₹100 net balance before Aura points redemption.
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="p-2.5 rounded-xl bg-bone/70 border border-ink/10 text-[11px] text-ink/60 flex items-center gap-2">
                    <span>✦</span>
                    <span>Sign in to redeem your Aura Club wallet points on this order.</span>
                  </div>
                )}

                {/* Financial Summary Lines */}
                <div className="space-y-1.5 border-b border-ink/10 pb-3 pt-1">
                  <div className="flex justify-between">
                    <span className="text-ink/75">Subtotal (Gross Value)</span>
                    <span className="font-mono font-semibold">{inr(cartSummary.sub)}</span>
                  </div>
                  {cartSummary.disc > 0 ? (
                    <div className="flex items-center justify-between text-emerald-800 font-bold bg-emerald-50 px-2 py-1.5 rounded-lg border border-emerald-200">
                      <span className="truncate">Coupon Share ({appliedCoupon})</span>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-mono font-black">−{inr(cartSummary.disc)}</span>
                        <button
                          type="button"
                          onClick={() => { setAppliedCoupon(''); setCouponInput(''); }}
                          className="text-[10px] underline text-rose-600 hover:text-rose-800 cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 pt-0.5">
                      <input
                        value={couponInput}
                        onChange={e => setCouponInput(e.target.value.toUpperCase())}
                        placeholder="Promo code (e.g. WELCOME15)"
                        className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg border border-ink/20 bg-white text-[11px] font-mono uppercase focus:outline-none focus:border-brass"
                      />
                      <button
                        type="button"
                        onClick={() => applyCouponCode(couponInput)}
                        className="px-2.5 py-1.5 rounded-lg bg-brass/25 hover:bg-brass text-ink text-[11px] font-bold transition cursor-pointer shrink-0"
                      >
                        Apply
                      </button>
                    </div>
                  )}
                  {effectiveAuraDiscount > 0 && (
                    <div className="flex justify-between text-amber-800 font-extrabold bg-amber-50 p-1.5 rounded-lg border border-amber-200">
                      <span className="flex items-center gap-1">
                        <span>✦</span>
                        <span>Aura Points Applied ({effectiveAuraDiscount} Pts):</span>
                      </span>
                      <span className="font-mono">−{inr(effectiveAuraDiscount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[11px] text-ink/70 pt-1 border-t border-ink/5">
                    <span>Taxable Base Subtotal</span>
                    <span className="font-mono">{inr(cartSummary.taxableSubtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[11px] text-brass font-medium">
                    <span>GST (CGST + SGST Breakdown)</span>
                    <span className="font-mono font-bold">{inr(cartSummary.totalGst)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Doorstep Insured Shipping</span>
                    <span className="text-emerald-700 font-semibold">FREE</span>
                  </div>
                </div>

                <div className="flex justify-between font-bold text-base text-ink">
                  <span>Total Payable</span>
                  <span className="font-mono font-black">{inr(checkoutPayableTotal)}</span>
                </div>
                <p className="text-[10px] text-ink/50 leading-relaxed">
                  ✓ Official GST Tax Invoice included. All taxes &amp; duties calculated per Indian CBIC guidelines.
                </p>
                <button
                  onClick={() => {
                    if (!selectedAddrId) return showToast('Select or add a delivery address', true);
                    setCheckoutStep(2);
                  }}
                  className="w-full py-3.5 rounded-xl bg-ink text-bone hover:bg-brass hover:text-ink font-bold text-sm transition shadow-lg cursor-pointer uppercase tracking-wider"
                >
                  Continue to Payment · {inr(checkoutPayableTotal)}
                </button>
              </div>
            </div>
            );
          })()}

          {/* Step 2: Payment */}
          {checkoutStep === 2 && (
            <div className="max-w-xl mx-auto bg-white rounded-2xl border border-ink/15 overflow-hidden shadow-lg">
              <div className="bg-ink text-bone p-5">
                <p className="text-[10px] uppercase tracking-widest text-gold">Secure Checkout (Demo)</p>
                <p className="text-2xl font-bold">{inr(checkoutPayableTotal)}</p>
                {effectiveAuraDiscount > 0 && (
                  <span className="inline-block mt-1 text-[11px] font-bold text-amber-300 bg-white/10 px-2.5 py-0.5 rounded-full border border-amber-300/30">
                    ✦ Includes −{inr(effectiveAuraDiscount)} from {effectiveAuraDiscount} Aura Points
                  </span>
                )}
              </div>

              <div className="p-6 space-y-3">
                {[
                  ['UPI', 'UPI (GPay, PhonePe, Paytm, QR)'],
                  ['CARD', 'Credit / Debit Card (Visa, MasterCard, RuPay)'],
                  ['NET_BANKING', 'Net Banking (All Major Indian Banks)']
                ].map(([k, label]) => (
                  <div
                    key={k}
                    onClick={() => setPaymentMethod(k)}
                    className={`p-4 rounded-xl border cursor-pointer text-sm font-bold transition flex items-center justify-between ${
                      paymentMethod === k ? 'border-brass bg-bone ring-1 ring-brass' : 'border-ink/15 hover:border-ink/30'
                    }`}
                  >
                    <span>{label}</span>
                    {paymentMethod === k && <span className="text-brass">✓</span>}
                  </div>
                ))}

                <div className="pt-3 flex gap-3">
                  <button
                    onClick={() => setCheckoutStep(1)}
                    className="px-4 py-3 rounded-xl border text-xs font-semibold hover:bg-bone transition cursor-pointer"
                  >
                    Back
                  </button>
                  <button
                    onClick={handlePlaceOrder}
                    className="flex-1 py-3 rounded-xl bg-ink text-bone hover:bg-brass hover:text-ink font-bold text-sm transition shadow-lg cursor-pointer uppercase tracking-wider"
                  >
                    Place Order · {inr(checkoutPayableTotal)}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Confirmed with Animated Tick & Celebration */}
          {checkoutStep === 3 && lastPlacedOrder && (
            <div className="max-w-xl mx-auto bg-white rounded-3xl border border-brass/40 p-8 sm:p-10 text-center shadow-2xl relative overflow-hidden animate-in fade-in zoom-in-95 duration-300">
              {/* Luxury Ambient Glow */}
              <div className="absolute -top-16 -left-16 w-48 h-48 bg-amber-400/15 rounded-full blur-3xl pointer-events-none"></div>
              <div className="absolute -bottom-16 -right-16 w-48 h-48 bg-amber-600/10 rounded-full blur-3xl pointer-events-none"></div>

              {/* Animated Moving Tick Ring with Ripple Waves */}
              <div className="relative w-28 h-28 mx-auto my-2 flex items-center justify-center">
                {/* Expanding pulse ripple wave */}
                <div className="absolute inset-0 rounded-full bg-brass/25 animate-ping opacity-40"></div>
                {/* Outer concentric pulsing ring */}
                <div className="absolute -inset-2.5 rounded-full border-2 border-brass/40 animate-pulse"></div>
                
                {/* Main metallic gold badge with tick */}
                <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-amber-600 via-amber-400 to-yellow-200 shadow-xl flex items-center justify-center relative z-10 transform hover:scale-105 transition">
                  <svg
                    className="w-14 h-14 text-stone-950 animate-in zoom-in spin-in-12 duration-500"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={3.2}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>

                {/* Sparkling celebratory star icons */}
                <Sparkles className="absolute -top-1 -right-1 w-5 h-5 text-brass animate-bounce" />
                <AuraMark className="absolute -bottom-1 -left-1 w-4 h-4 text-gold animate-pulse" />
              </div>

              {/* Animated Status Pill */}
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-amber-100/90 border border-amber-300 text-amber-900 text-[11px] font-extrabold tracking-widest uppercase mt-3 shadow-xs">
                <Check className="w-3.5 h-3.5" /> Order Confirmed
              </div>

              <h2 className="serif text-2xl sm:text-3xl mt-2 font-bold text-ink">
                Thank you for choosing Orayve
              </h2>
              <p className="text-sm font-semibold text-ink/80 mt-1">
                Order ID: <b className="font-mono text-ink text-base">#{lastPlacedOrder.id}</b>
              </p>
              <p className="text-xs text-ink/60 mt-1">
                A confirmation has been logged. Protected by our <b>7-Day Return &amp; Replacement Policy</b>.
              </p>

              {/* Aura Wallet Perk Badge */}
              <div className="my-5 p-3.5 rounded-2xl bg-gradient-to-r from-amber-50 to-stone-50 border border-amber-200 text-left flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-gold/20 text-brass flex items-center justify-center shrink-0">
                    <AuraMark className="w-4 h-4" />
                  </div>
                  <div>
                    <b className="text-ink text-[11px]">Orayve Aura Club Member</b>
                    <p className="text-[10px] text-ink/60">Your current wallet balance is {walletPoints.toLocaleString('en-IN')} Aura Points ({inr(walletPoints)})</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowWalletPassbook(true)}
                  className="px-2.5 py-1 rounded-lg bg-white border border-amber-300 text-[10px] font-bold text-amber-900 hover:bg-amber-100 transition whitespace-nowrap cursor-pointer"
                >
                  View Passbook
                </button>
              </div>

              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setInvoiceModalOrder(lastPlacedOrder)}
                  className="px-6 py-2.5 rounded-xl bg-ink text-bone text-xs font-bold hover:bg-brass hover:text-ink shadow-md transition flex items-center gap-2 cursor-pointer"
                >
                  <FileText className="w-4 h-4 text-gold" />
                  <span>GST Tax Invoice</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setView('orders');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="px-6 py-2.5 rounded-xl border border-ink/25 text-xs font-bold hover:bg-bone transition flex items-center gap-2 cursor-pointer"
                >
                  <Package className="w-4 h-4 text-brass" />
                  <span>Track in My Orders</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    orderCompletedFlowRef.current = false;
                    setCheckoutStep(1);
                    setView('store');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="px-6 py-2.5 rounded-xl bg-brass text-ink text-xs font-bold hover:bg-ink hover:text-gold shadow-md transition flex items-center gap-2 cursor-pointer"
                >
                  <Store className="w-4 h-4" />
                  <span>Continue Shopping</span>
                </button>
              </div>
            </div>
          )}
        </main>
      )}

      {/* ==================================================================== */}
      {/* MY ORDERS VIEW                                                       */}
      {/* ==================================================================== */}
      {view === 'orders' && (
        <main className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex-1 min-w-0">
          <button
            onClick={() => {
              orderCompletedFlowRef.current = false;
              setCheckoutStep(1);
              setView('store');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="text-xs font-bold mb-4 flex items-center gap-1 hover:text-brass cursor-pointer"
          >
            ‹ Back to shopping
          </button>
          {!currentUser ? (
            <div className="py-20 text-center">
              <button
                onClick={() => setAuthModal('login')}
                className="px-5 py-2.5 rounded-xl bg-ink text-bone text-sm font-bold hover:bg-brass hover:text-ink transition"
              >
                Sign in to view your orders
              </button>
            </div>
          ) : (
            <>
              {/* User Profile Card */}
              <div className="bg-white rounded-xl border border-ink/10 p-5 mb-6 flex flex-wrap justify-between items-center gap-3 text-sm shadow-sm">
                <div>
                  <b>{currentUser.name}</b> · {currentUser.age} yrs
                  <p className="text-xs text-ink/60">+91 {currentUser.mobile} · {currentUser.email}</p>
                </div>
                <button
                  onClick={() => {
                    setCurrentUser(null);
                    setView('store');
                    showToast('Logged out');
                  }}
                  className="text-xs font-bold text-rose-700 hover:underline"
                >
                  Log out
                </button>
              </div>

              {(() => {
                const userMob10 = (currentUser.mobile || '').replace(/[^0-9]/g, '').slice(-10);
                const myOrders = orders.filter(o => {
                  const oMob10 = (o.mobile || o.addr?.phone || o.addr?.mobile || o.addr?.m || '').replace(/[^0-9]/g, '').slice(-10);
                  return oMob10 && oMob10 === userMob10;
                });

                return (
                  <>
                    <h1 className="serif text-3xl mb-6 font-bold">
                      Order History ({myOrders.length})
                    </h1>

                    {myOrders.length > 0 ? (
                      <div className="space-y-5">
                        {myOrders.map(o => {
                          const currentStat = STAT_DETAILS[o.status] || { label: STAT[o.status] || 'PROCESSING', badge: 'bg-blue-100 text-blue-800 border-blue-200', desc: 'Order is under processing.' };
                          const canCancel = o.status < 3;
                          const orderDeliveredDate = new Date(o.deliveredAt || o.at).getTime();
                          const daysSinceDelivery = !isNaN(orderDeliveredDate) ? Math.floor((Date.now() - orderDeliveredDate) / (1000 * 60 * 60 * 24)) : 0;
                          const isReturnExpired = daysSinceDelivery >= 7;
                          const isOrderCompleted = o.status === 12 || ((o.status === 3 || o.status === 11) && isReturnExpired);
                          const canReturnOrReplace = (o.status === 3 || o.status === 11) && !isOrderCompleted;
                          const daysRemaining = Math.max(0, 7 - daysSinceDelivery);
                          const isCancelledFlow = o.status === 4 || o.status === 5;
                          const isReturnFlow = o.status === 6 || o.status === 7 || o.status === 8;
                          const isReplaceFlow = o.status === 9 || o.status === 10 || o.status === 11;

                          return (
                            <div key={o.id} className="bg-white rounded-2xl border border-ink/10 p-5 sm:p-6 shadow-sm space-y-4">
                              {/* Top Bar */}
                              <div className="flex flex-wrap justify-between items-center gap-3 pb-3 border-b border-ink/10">
                                <div>
                                  <div className="flex flex-wrap items-center gap-2">
                                    <b className="text-base font-bold text-ink">{o.id}</b>
                                    <span className="text-[10px] text-ink/60 bg-bone px-2 py-0.5 rounded border border-ink/10 font-mono">
                                      {o.inv || 'INV-TAX'}
                                    </span>
                                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${currentStat.badge}`}>
                                      {isOrderCompleted && o.status !== 12 ? 'COMPLETED (7D PASSED)' : currentStat.label}
                                    </span>
                                  </div>
                                  <span className="text-xs text-ink/50 mt-0.5 block">{o.at}</span>
                                </div>

                                <div className="flex flex-wrap items-center gap-2.5">
                                  {Number(o.auraPoints || 0) > 0 && (
                                    <span className="text-[11px] font-bold text-brass bg-brass/10 px-2 py-0.5 rounded-full border border-brass/30 inline-flex items-center gap-1 shadow-2xs">
                                      <span>✦</span> -{o.auraPoints} Pts (-{inr(o.auraPoints)})
                                    </span>
                                  )}
                                  <b className="text-base text-ink mr-1">{inr(o.total)}</b>
                                  <button
                                    onClick={() => setInvoiceModalOrder(o)}
                                    className="px-3 py-1.5 rounded-lg bg-bone border border-brass/40 text-xs font-bold hover:bg-brass hover:text-ink transition shadow-xs cursor-pointer inline-flex items-center gap-1.5"
                                  >
                                    <FileText className="w-3.5 h-3.5 text-brass" /> Tax Invoice
                                  </button>

                                  {/* Phase 2: Digital Certificate & Warranty */}
                                  <button
                                    onClick={() => openCertificateModal(o)}
                                    className="px-3 py-1.5 rounded-lg border border-gold/60 bg-ink text-gold text-xs font-bold hover:bg-gold hover:text-ink transition shadow-xs flex items-center gap-1.5 cursor-pointer"
                                    title="View Atelier Cryptographic Certificate & 1-Year Warranty"
                                  >
                                    <ShieldCheck className="w-3.5 h-3.5" /> Authenticity &amp; Warranty
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => openTransitModal(o)}
                                    className="px-3 py-1.5 rounded-lg border border-blue-400 bg-blue-50 text-blue-900 text-xs font-bold hover:bg-blue-900 hover:text-white transition shadow-xs flex items-center gap-1.5 cursor-pointer"
                                    title="Visual Blue Dart Transit Tracking & Milestones"
                                  >
                                    <Radar className="w-3.5 h-3.5" /> Visual Journey Map
                                  </button>

                                  {/* Cancel Button (Available until Delivered) */}
                                  {canCancel && (
                                    <button
                                      onClick={() => openCancelModal(o)}
                                      className="px-3 py-1.5 rounded-lg border border-rose-300 bg-rose-50/60 text-rose-700 text-xs font-bold hover:bg-rose-100 transition shadow-xs flex items-center gap-1.5 cursor-pointer"
                                    >
                                      <X className="w-3.5 h-3.5" /> Cancel Order
                                    </button>
                                  )}

                                  {/* Return & Replace Buttons (Available when Delivered within 7 days) */}
                                  {canReturnOrReplace && (
                                    <>
                                      <span className="text-[10px] font-bold text-amber-800 bg-amber-100/90 px-2 py-1 rounded-md border border-amber-300 flex items-center gap-1 shadow-2xs">
                                        <Clock className="w-3 h-3" /> {daysRemaining}d return window
                                      </span>
                                      <button
                                        onClick={() => openReturnModal(o, 'RETURN')}
                                        className="px-3 py-1.5 rounded-lg border border-brass/50 bg-brass/10 text-ink text-xs font-bold hover:bg-brass hover:text-ink transition shadow-xs flex items-center gap-1.5 cursor-pointer"
                                      >
                                        <RefreshCw className="w-3.5 h-3.5" /> Return
                                      </button>
                                      <button
                                        onClick={() => openReturnModal(o, 'REPLACE')}
                                        className="px-3 py-1.5 rounded-lg border border-ink/20 bg-white text-ink text-xs font-bold hover:bg-bone transition shadow-xs flex items-center gap-1.5 cursor-pointer"
                                      >
                                        <Repeat className="w-3.5 h-3.5" /> Replace
                                      </button>
                                      <button
                                        onClick={() => {
                                          setDoorstepSwapOrder(o);
                                          const matchedP = products.find(p => p.cat === (o.items?.[0]?.cat || 'Wallets')) || products[0];
                                          setSwapTargetProduct(matchedP);
                                          setSwapTargetVariant(matchedP?.v?.[0] || null);
                                        }}
                                        className="px-3 py-1.5 rounded-lg border border-purple-400 bg-purple-50 text-purple-900 text-xs font-bold hover:bg-purple-900 hover:text-white transition shadow-xs flex items-center gap-1.5 cursor-pointer"
                                        title="1-Minute Doorstep Pick & Swap: Deliver new, collect old simultaneously"
                                      >
                                        <Zap className="w-3.5 h-3.5" /> 1-Min Doorstep Swap
                                      </button>
                                    </>
                                  )}

                                  {/* Completed badge if status === 12 or return window expired */}
                                  {(o.status === 12 || isOrderCompleted) && (
                                    <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-300 flex items-center gap-1 shadow-2xs">
                                      <Check className="w-3.5 h-3.5" /> Order Completed · Return Window Closed
                                    </span>
                                  )}

                                  {/* Rate & Review Products Button (Available when Delivered or Completed) */}
                                  {(o.status === 3 || o.status === 11 || o.status === 12 || isOrderCompleted) && (
                                    <button
                                      onClick={() => handleStartOrderReview(o)}
                                      className="px-3 py-1.5 rounded-lg border border-gold/70 bg-gradient-to-r from-amber-500/15 to-yellow-500/20 text-ink text-xs font-bold hover:bg-gold hover:text-ink transition shadow-xs flex items-center gap-1.5 cursor-pointer"
                                      title="Leave rating & review for products in this order"
                                    >
                                      <Star className="w-3.5 h-3.5 fill-brass text-brass" /> Review Products
                                    </button>
                                  )}
                                </div>
                              </div>

                              {/* Visual Tracking Progress Bars */}
                              {!isCancelledFlow && !isReturnFlow && !isReplaceFlow && (
                                <div className="py-2 space-y-1.5">
                                  <div className="grid grid-cols-5 gap-2">
                                    {[
                                      { label: 'ORDER PLACED', active: true },
                                      { label: 'IN TRANSIT', active: o.status >= 1 },
                                      { label: 'OUT FOR DELIVERY', active: o.status >= 2 },
                                      { label: 'DELIVERED', active: o.status >= 3 },
                                      { label: 'COMPLETED', active: o.status === 12 || isOrderCompleted }
                                    ].map((step, idx) => (
                                      <div key={step.label} className="text-center">
                                        <div className={`h-2 rounded-full mb-1.5 transition-all duration-300 ${step.active ? (idx === 4 ? 'bg-emerald-600 shadow-xs' : 'bg-brass shadow-xs') : 'bg-ink/10'}`} />
                                        <p className={`text-[9px] sm:text-[10px] font-bold ${step.active ? 'text-ink' : 'opacity-40'}`}>
                                          {step.label}
                                        </p>
                                      </div>
                                    ))}
                                  </div>
                                    <div className="flex flex-wrap items-center justify-between pt-1.5 border-t border-ink/5 gap-2">
                                      <p className="text-xs text-ink/70 font-medium">{currentStat.desc}</p>
                                      <button
                                        type="button"
                                        onClick={() => openTransitModal(o)}
                                        className="text-xs font-bold text-brass hover:text-gold flex items-center gap-1.5 cursor-pointer transition hover:underline"
                                      >
                                        <Radar className="w-3.5 h-3.5" /> Live Transit Journey Map →
                                      </button>
                                    </div>
                                  </div>
                                )}

                                {/* Cancellation Flow Progression & Banner */}
                                {isCancelledFlow && (
                                  <div className="space-y-3 p-4 rounded-xl border border-amber-200 bg-amber-50/60">
                                    <div className="grid grid-cols-3 gap-2">
                                      {[
                                        { label: 'ORDER PLACED', active: true },
                                        { label: 'CANCELLATION IN PROCESS', active: true },
                                        { label: 'REFUND INITIATED', active: o.status === 5 }
                                      ].map((step, idx) => (
                                        <div key={idx} className="text-center">
                                          <div className={`h-2 rounded-full mb-1.5 ${step.active ? (o.status === 5 && idx === 2 ? 'bg-purple-600' : 'bg-amber-600') : 'bg-ink/15'}`} />
                                          <p className={`text-[10px] font-bold ${step.active ? 'text-ink' : 'opacity-40'}`}>
                                            {step.label}
                                          </p>
                                        </div>
                                      ))}
                                    </div>

                                    <div className="pt-1 text-xs space-y-1">
                                      {o.status === 4 ? (
                                        <div className="bg-white p-3.5 rounded-lg border border-amber-300/80 shadow-xs space-y-1.5">
                                          <div className="flex items-center justify-between">
                                            <span className="font-bold text-amber-900 flex items-center gap-1.5 text-xs">
                                              <Clock className="w-3.5 h-3.5" /> Status: Cancellation in process for checking
                                            </span>
                                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                                              Verification in Progress
                                            </span>
                                          </div>
                                          <p className="text-ink/80 text-[11px] leading-relaxed">
                                            Your cancellation request has been received. Our fulfillment team is checking logistics status. Once verification is complete (approx. 1 hour), refund will be initiated directly back to your payment source.
                                          </p>
                                          {o.cancelInfo?.reason && (
                                            <p className="text-[10px] text-ink/60"><b>Reason:</b> {o.cancelInfo.reason}</p>
                                          )}
                                          <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
                                            <span className="text-[10px] text-ink/50">Refund Target: Original payment source (3 to 5 business days)</span>
                                            <button
                                              onClick={() => handleSimulateTime(o.id, 1)}
                                              className="px-2.5 py-1 rounded-md bg-brass text-ink font-bold text-[10px] hover:opacity-90 shadow-xs inline-flex items-center gap-1 cursor-pointer"
                                              title="Simulate 1 hour passing to view auto-refund"
                                            >
                                              <Zap className="w-3 h-3" /> Fast-Forward 1 hr (Demo Auto-Refund)
                                            </button>
                                          </div>
                                        </div>
                                      ) : (
                                        <div className="bg-white p-3.5 rounded-lg border border-purple-300/80 shadow-xs space-y-1">
                                          <span className="font-bold text-purple-900 flex items-center gap-1.5 text-xs">
                                            <Check className="w-3.5 h-3.5" /> Status: Refund Initiated
                                          </span>
                                          <p className="text-ink/80 text-[11px]">
                                            <b>Refund initiated.</b> Amount of <b>{inr(o.total)}</b> will be credited back to your original payment source within <b>3 to 5 business days</b>.
                                          </p>
                                          <p className="text-[10px] text-purple-700">Bank ARN / Reversal generated successfully.</p>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                )}

                                {/* Return Flow Progression & Banner */}
                                {isReturnFlow && (
                                  <div className="space-y-3 p-4 rounded-xl border border-cyan-200 bg-cyan-50/60">
                                    <div className="grid grid-cols-3 gap-2">
                                      {[
                                        { label: 'RETURN IN PROCESS', active: true },
                                        { label: 'PICKUP SCHEDULED', active: o.status >= 7 },
                                        { label: 'REFUND INITIATED', active: o.status === 8 }
                                      ].map((step, idx) => (
                                        <div key={idx} className="text-center">
                                          <div className={`h-2 rounded-full mb-1.5 ${step.active ? (o.status === 8 && idx === 2 ? 'bg-purple-600' : 'bg-cyan-600') : 'bg-ink/15'}`} />
                                          <p className={`text-[10px] font-bold ${step.active ? 'text-ink' : 'opacity-40'}`}>
                                            {step.label}
                                          </p>
                                        </div>
                                      ))}
                                    </div>

                                    <div className="pt-1 text-xs space-y-1">
                                      {o.status === 6 && (
                                        <div className="bg-white p-3.5 rounded-lg border border-amber-300 shadow-xs space-y-1.5">
                                          <div className="flex items-center justify-between">
                                            <span className="font-bold text-amber-900 flex items-center gap-1.5 text-xs">
                                              <Clock className="w-3.5 h-3.5" /> Status: Return in process
                                            </span>
                                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                                              Quality Verification
                                            </span>
                                          </div>
                                          <p className="text-ink/80 text-[11px] leading-relaxed">
                                            Your return request has been submitted. Our logistics partner will be assigned for doorstep pickup within 2 hours.
                                          </p>
                                          {o.returnInfo?.reason && (
                                            <p className="text-[10px] text-ink/60"><b>Reason:</b> {o.returnInfo.reason}</p>
                                          )}
                                          <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
                                            <span className="text-[10px] text-ink/50">Keep the item in its original luxury box with tags intact.</span>
                                            <button
                                              onClick={() => handleSimulateTime(o.id, 2)}
                                              className="px-2.5 py-1 rounded-md bg-brass text-ink font-bold text-[10px] hover:opacity-90 shadow-xs inline-flex items-center gap-1 cursor-pointer"
                                            >
                                              <Zap className="w-3 h-3" /> Fast-Forward 2 hrs (Demo Pickup)
                                            </button>
                                          </div>
                                        </div>
                                      )}

                                      {o.status === 7 && (
                                        <div className="bg-white p-3.5 rounded-lg border border-cyan-300 shadow-xs space-y-1.5">
                                          <div className="flex items-center justify-between">
                                            <span className="font-bold text-cyan-900 flex items-center gap-1.5 text-xs">
                                              <Truck className="w-3.5 h-3.5" /> Status: Item will be picked up
                                            </span>
                                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-cyan-100 text-cyan-800">
                                              Courier Assigned
                                            </span>
                                          </div>
                                          <p className="text-ink/80 text-[11px] leading-relaxed">
                                            Our courier executive has been dispatched and <b>will pick up the item</b> from your registered shipping address today. Please hand over the package safely.
                                          </p>
                                          <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
                                            <span className="text-[10px] text-ink/50">Upon doorstep pickup, refund will be triggered immediately.</span>
                                            <button
                                              onClick={() => handleSimulateTime(o.id, 1)}
                                              className="px-2.5 py-1 rounded-md bg-brass text-ink font-bold text-[10px] hover:opacity-90 shadow-xs inline-flex items-center gap-1 cursor-pointer"
                                            >
                                              <Zap className="w-3 h-3" /> Fast-Forward to Refund (Demo)
                                            </button>
                                          </div>
                                        </div>
                                      )}

                                      {o.status === 8 && (
                                        <div className="bg-white p-3.5 rounded-lg border border-purple-300 shadow-xs space-y-1">
                                          <span className="font-bold text-purple-900 flex items-center gap-1.5 text-xs">
                                            <Check className="w-3.5 h-3.5" /> Status: Refund Initiated
                                          </span>
                                          <p className="text-ink/80 text-[11px]">
                                            Returned item has been collected and verified. <b>Refund initiated</b> of <b>{inr(o.total)}</b> will be credited back to your payment source within <b>3 to 5 business days</b>.
                                          </p>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                )}

                                {/* Replacement Flow Progression & Banner */}
                                {isReplaceFlow && (
                                  <div className="space-y-3 p-4 rounded-xl border border-indigo-200 bg-indigo-50/60">
                                    <div className="grid grid-cols-3 gap-2">
                                      {[
                                        { label: 'REPLACEMENT IN PROCESS', active: true },
                                        { label: 'REPLACEMENT PICKUP', active: o.status >= 10 },
                                        { label: 'REPLACEMENT DELIVERED', active: o.status === 11 }
                                      ].map((step, idx) => (
                                        <div key={idx} className="text-center">
                                          <div className={`h-2 rounded-full mb-1.5 ${step.active ? (o.status === 11 ? 'bg-emerald-600' : 'bg-indigo-600') : 'bg-ink/15'}`} />
                                          <p className={`text-[10px] font-bold ${step.active ? 'text-ink' : 'opacity-40'}`}>
                                            {step.label}
                                          </p>
                                        </div>
                                      ))}
                                    </div>

                                    <div className="pt-1 text-xs space-y-1">
                                      {o.status === 9 && (
                                        <div className="bg-white p-3.5 rounded-lg border border-amber-300 shadow-xs space-y-1.5">
                                          <span className="font-bold text-amber-900 flex items-center gap-1.5 text-xs">
                                            <Clock className="w-3.5 h-3.5" /> Status: Replacement in process
                                          </span>
                                          <p className="text-ink/80 text-[11px]">
                                            Replacement order is being prepared by our warehouse. Doorstep exchange will be assigned within 2 hours.
                                          </p>
                                          <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
                                            <span className="text-[10px] text-ink/50">Replacement preference: {o.returnInfo?.replacementVariant || 'Same item'}</span>
                                            <button
                                              onClick={() => handleSimulateTime(o.id, 2)}
                                              className="px-2.5 py-1 rounded-md bg-brass text-ink font-bold text-[10px] hover:opacity-90 shadow-xs inline-flex items-center gap-1 cursor-pointer"
                                            >
                                              <Zap className="w-3 h-3" /> Fast-Forward 2 hrs (Demo Pickup)
                                            </button>
                                          </div>
                                        </div>
                                      )}

                                      {o.status === 10 && (
                                        <div className="bg-white p-3.5 rounded-lg border border-indigo-300 shadow-xs space-y-1.5">
                                          <span className="font-bold text-indigo-900 flex items-center gap-1.5 text-xs">
                                            <Truck className="w-3.5 h-3.5" /> Status: Item will be picked up &amp; exchanged
                                          </span>
                                          <p className="text-ink/80 text-[11px]">
                                            Courier partner will pick up the current product and deliver your fresh replacement piece simultaneously at your doorstep.
                                          </p>
                                          <div className="pt-1 flex justify-end">
                                            <button
                                              onClick={() => handleSimulateTime(o.id, 1)}
                                              className="px-2.5 py-1 rounded-md bg-brass text-ink font-bold text-[10px] hover:opacity-90 shadow-xs inline-flex items-center gap-1 cursor-pointer"
                                            >
                                              <Zap className="w-3 h-3" /> Fast-Forward to Delivered (Demo)
                                            </button>
                                          </div>
                                        </div>
                                      )}

                                      {o.status === 11 && (
                                        <div className="bg-white p-3.5 rounded-lg border border-emerald-300 shadow-xs space-y-1">
                                          <span className="font-bold text-emerald-900 flex items-center gap-1.5 text-xs">
                                            <Check className="w-3.5 h-3.5" /> Status: Replacement Delivered
                                          </span>
                                        <p className="text-ink/80 text-[11px]">
                                          Your replacement piece has been successfully delivered and handed over. Enjoy your ORAYVE luxury creation!
                                        </p>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              )}

                              {/* Ordered Items Grid: Single responsive row wrapping when full */}
                              <div className="pt-3 border-t border-ink/10">
                                <div className="flex items-center justify-between text-[11px] font-bold text-ink/60 uppercase tracking-wider mb-2.5">
                                  <span>Ordered Items ({o.items?.length || 0})</span>
                                  <span className="text-[10px] text-ink/40 font-normal">Tap product to view full details</span>
                                </div>

                                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                                  {(o.items || []).map((item, idx) => {
                                    const q = Number(item.qty || item.q || 1);
                                    const p = Number(item.price || 0);
                                    const cleanTitle = (item.title || '').trim().toLowerCase();
                                    const matchedProd = products.find(prod => 
                                      (item.pid && prod.id === item.pid) ||
                                      prod.title.trim().toLowerCase() === cleanTitle ||
                                      (cleanTitle && prod.title.toLowerCase().includes(cleanTitle)) ||
                                      (cleanTitle && cleanTitle.includes(prod.title.toLowerCase()))
                                    ) || products.find(prod => prod.cat === item.cat) || products[0];
                                    const matchedVar = matchedProd?.v?.find(v => v.id === item.vid || v.color?.toLowerCase() === (item.color || '').toLowerCase()) || matchedProd?.v?.[0];
                                    const rawPhoto = item.img || (matchedVar?.photo ? imgUrl(matchedVar) : null) || (matchedProd?.v?.[0]?.photo ? imgUrl(matchedProd.v[0]) : null) || (matchedProd?.imgs?.[0]) || FB;
                                    const itemPhoto = (rawPhoto.startsWith('http') || rawPhoto.startsWith('data:')) ? rawPhoto : imgUrl({ photo: rawPhoto });

                                    const userPhoneClean = (currentUser?.mobile || currentUser?.phone || '').replace(/\D/g, '').slice(-10);
                                    const pId = matchedProd?.id || item.pid;
                                    const existingReview = reviews.find(r => 
                                      (r.pid === pId || (r.pTitle && r.pTitle.toLowerCase() === (item.title || '').toLowerCase())) &&
                                      (r.mobile && userPhoneClean && r.mobile.replace(/\D/g, '').slice(-10) === userPhoneClean)
                                    );

                                    return (
                                      <div
                                        key={idx}
                                        className="flex flex-col p-2.5 rounded-xl bg-white border border-ink/10 hover:border-brass/60 hover:bg-amber-50/30 hover:scale-[1.025] hover:-translate-y-0.5 transition-all duration-200 shadow-2xs hover:shadow-xs group"
                                      >
                                        {/* Small Luxury Product Thumbnail with Price directly on Thumbnail */}
                                        <button
                                          type="button"
                                          onClick={() => {
                                            if (matchedProd) openProduct(matchedProd.id, 'orders');
                                            else showToast(`Product details for ${item.title}`);
                                          }}
                                          title={matchedProd ? `Open ${matchedProd.title} details` : item.title}
                                          className="relative w-full aspect-square rounded-lg overflow-hidden bg-bone cursor-pointer mb-2 border border-ink/5 block shadow-xs"
                                        >
                                          <img
                                            src={itemPhoto}
                                            alt={item.title}
                                            className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                                            onError={e => { e.currentTarget.src = FB; }}
                                          />
                                          {/* Price badge displayed prominently directly on thumbnail */}
                                          <span className="absolute bottom-1.5 left-1.5 px-2 py-0.5 rounded-md bg-ink/90 text-bone text-[11px] font-black backdrop-blur-xs shadow-xs border border-white/10 tracking-tight">
                                            {inr(p)}
                                          </span>
                                          {q > 1 && (
                                            <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-md bg-brass text-ink text-[10px] font-extrabold shadow-xs">
                                              ×{q}
                                            </span>
                                          )}
                                        </button>

                                        {/* Item Title & Specs */}
                                        <button
                                          type="button"
                                          onClick={() => {
                                            if (matchedProd) openProduct(matchedProd.id, 'orders');
                                            else showToast(`Product details for ${item.title}`);
                                          }}
                                          className="font-bold text-xs text-ink hover:text-amber-800 text-left line-clamp-1 cursor-pointer transition block mb-1"
                                        >
                                          {item.title}
                                        </button>

                                        <div className="flex items-center justify-between text-[11px] text-ink/70 mb-2">
                                          <span className="px-1.5 py-0.2 rounded bg-bone border border-ink/10 text-[10px] font-medium truncate max-w-[80px]">
                                            {item.color || 'Standard'}
                                          </span>
                                          <span className="font-semibold text-ink text-xs">
                                            {inr(p * q)}
                                          </span>
                                        </div>

                                        {/* Review Action if Delivered */}
                                        {o.status === 3 && (
                                          <div className="mt-auto pt-1.5 border-t border-ink/5">
                                            {existingReview ? (
                                              <span
                                                title={existingReview.title || 'Verified review'}
                                                className="w-full flex items-center justify-center gap-1 py-1 px-1.5 rounded-md text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300"
                                              >
                                                <Check className="w-3 h-3" /> Reviewed · {existingReview.rate || 5}★
                                              </span>
                                            ) : (
                                              <button
                                                type="button"
                                                onClick={() => startReviewForItem(o, item, matchedProd)}
                                                className="w-full flex items-center justify-center gap-1 py-1 px-1.5 rounded-md text-[10px] font-bold bg-amber-500/15 border border-gold/60 text-amber-900 hover:bg-gold hover:text-ink transition shadow-2xs cursor-pointer"
                                              >
                                                <Star className="w-3 h-3 fill-brass text-brass" /> Write Review
                                              </button>
                                            )}
                                          </div>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="py-16 text-center text-ink/60">
                        No orders yet — place one from the storefront.
                      </p>
                    )}
                  </>
                );
              })()}
            </>
          )}
        </main>
      )}

      {/* ==================================================================== */}
      {/* ADMIN CONSOLE VIEW                                                   */}
      {/* ==================================================================== */}
      {view === 'admin' && (
        <main className="w-full max-w-[1440px] mx-auto px-2.5 sm:px-6 lg:px-8 py-3.5 sm:py-8 flex-1 min-w-0">
          {!adminLoggedIn ? (
            <div className="min-h-[65vh] flex items-center justify-center p-4">
              <div className="w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 space-y-5 shadow-2xl border border-brass/40 text-left relative">
                {/* Gate Header */}
                <div className="text-center space-y-1 pb-3 border-b border-ink/10">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-600 via-amber-400 to-yellow-300 mx-auto flex items-center justify-center text-stone-950 shadow-lg border border-amber-200">
                    <ShieldCheck className="w-7 h-7" strokeWidth={2} />
                  </div>
                  <h2 className="serif text-2xl font-bold text-ink mt-2">Executive Admin Portal</h2>
                  <p className="text-xs text-ink/60">Secure administrative access &amp; staff governance</p>
                </div>

                {/* Gate Mode Switcher */}
                <div className="grid grid-cols-2 gap-1.5 p-1 bg-bone rounded-xl border border-ink/10 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setAdminGateTab('login')}
                    className={`py-2 rounded-lg transition cursor-pointer flex items-center justify-center gap-1.5 ${
                      adminGateTab === 'login' ? 'bg-ink text-bone shadow-xs' : 'text-ink/60 hover:text-ink'
                    }`}
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>Admin Sign In</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdminGateTab('register')}
                    className={`py-2 rounded-lg transition cursor-pointer flex items-center justify-center gap-1.5 ${
                      adminGateTab === 'register' ? 'bg-ink text-bone shadow-xs' : 'text-ink/60 hover:text-ink'
                    }`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Register Staff</span>
                  </button>
                </div>

                {/* Tab A: Sign In (Super Admin Master Key or Staff Account) */}
                {adminGateTab === 'login' && (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      setIsAdminLoggingIn(true);
                      const key = adminPassInput.trim();
                      const user = adminLoginUsername.trim();

                      try {
                        const res = await fetch('/api/admin/login', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ passcode: key, username: user, password: key })
                        });
                        const data = await res.json();
                        if (data.success && data.token) {
                          setAdminLoggedIn(true);
                          setAdminRole(data.role || 'VIEWER_ADMIN');
                          setAdminName(data.name || 'Admin');
                          try {
                            localStorage.setItem('orv_admin_token', data.token);
                            localStorage.setItem('orv_admin_auth', 'true');
                            localStorage.setItem('orv_admin_role', data.role || 'VIEWER_ADMIN');
                            localStorage.setItem('orv_admin_name', data.name || 'Admin');
                            localStorage.setItem('orv_view', 'admin');
                          } catch {}
                          showToast(data.message || (data.role === 'SUPER_ADMIN' ? 'Super Admin Console Unlocked' : 'Staff Viewer Console Unlocked'));
                          refreshStaffList();
                        } else {
                          showToast(data.message || 'Invalid administrative credentials', true);
                        }
                      } catch {
                        showToast('Unable to reach authentication server. Please try again.', true);
                      } finally {
                        setIsAdminLoggingIn(false);
                      }
                    }}
                    className="space-y-4"
                  >
                    <div>
                      <label className="block text-xs font-bold text-ink/80 mb-1">
                        Admin Username / Identifier <span className="text-ink/40 font-normal">(Optional for Master Key)</span>
                      </label>
                      <input
                        type="text"
                        value={adminLoginUsername}
                        onChange={e => setAdminLoginUsername(e.target.value)}
                        placeholder="e.g. superadmin or staff username"
                        className="w-full text-xs font-medium px-3.5 py-2.5 rounded-xl border border-ink/20 focus:border-brass outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-ink/80 mb-1">
                        Password or Master Security Key <span className="text-rose-600">*</span>
                      </label>
                      <input
                        type="password"
                        required
                        value={adminPassInput}
                        onChange={e => setAdminPassInput(e.target.value)}
                        placeholder="Enter password / security key..."
                        className="w-full text-xs font-mono font-bold px-3.5 py-2.5 rounded-xl border border-ink/20 focus:border-brass outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isAdminLoggingIn}
                      className="w-full py-3 rounded-xl bg-ink text-bone font-bold text-xs uppercase tracking-wider hover:bg-brass hover:text-ink transition shadow-md cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {isAdminLoggingIn ? 'Authenticating...' : 'Unlock Admin Console →'}
                    </button>

                    <div className="pt-2 border-t border-ink/5 text-center">
                      <p className="text-[11px] text-ink/50 flex items-center justify-center gap-1.5 font-medium">
                        <Lock className="w-3 h-3 text-brass" /> 256-Bit Encrypted Session · Strict Role-Based Governance
                      </p>
                    </div>
                  </form>
                )}

                {/* Tab B: Register as Staff Admin (Strictly Read-Only Viewer) */}
                {adminGateTab === 'register' && (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (staffRegPassword !== staffRegConfirmPass) {
                        return showToast('Passwords do not match', true);
                      }
                      if (staffRegPassword.length < 4) {
                        return showToast('Password must be at least 4 characters', true);
                      }
                      setIsStaffRegistering(true);

                      try {
                        const res = await fetch('/api/admin/register', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            full_name: staffRegName.trim(),
                            username: staffRegUsername.trim().toLowerCase(),
                            email: staffRegEmail.trim().toLowerCase(),
                            password: staffRegPassword.trim()
                          })
                        });
                        const data = await res.json();
                        if (data.success) {
                          setAdminLoggedIn(true);
                          setAdminRole('VIEWER_ADMIN');
                          setAdminName(staffRegName.trim());
                          try {
                            localStorage.setItem('orv_admin_auth', 'true');
                            localStorage.setItem('orv_admin_role', 'VIEWER_ADMIN');
                            localStorage.setItem('orv_admin_name', staffRegName.trim());
                            localStorage.setItem('orv_view', 'admin');
                          } catch {}
                          showToast('Staff Admin registered with Viewer (Read-Only) permissions');
                          refreshStaffList();
                        } else {
                          showToast(data.message || 'Registration failed', true);
                        }
                      } catch {
                        // Optimistic fallback for local preview
                        setAdminLoggedIn(true);
                        setAdminRole('VIEWER_ADMIN');
                        setAdminName(staffRegName.trim());
                        try {
                          localStorage.setItem('orv_admin_auth', 'true');
                          localStorage.setItem('orv_admin_role', 'VIEWER_ADMIN');
                          localStorage.setItem('orv_admin_name', staffRegName.trim());
                          localStorage.setItem('orv_view', 'admin');
                        } catch {}
                        showToast('Staff Admin registered with Viewer (Read-Only) permissions');
                      } finally {
                        setIsStaffRegistering(false);
                      }
                    }}
                    className="space-y-3.5"
                  >
                    <div>
                      <label className="block text-xs font-bold text-ink/80 mb-1">
                        Full Name <span className="text-rose-600">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={staffRegName}
                        onChange={e => setStaffRegName(e.target.value)}
                        placeholder="e.g. Vikram Sen"
                        className="w-full text-xs font-medium px-3.5 py-2 rounded-xl border border-ink/20 focus:border-brass outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-xs font-bold text-ink/80 mb-1">
                          Staff Username <span className="text-rose-600">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={staffRegUsername}
                          onChange={e => setStaffRegUsername(e.target.value)}
                          placeholder="e.g. vikram"
                          className="w-full text-xs font-medium px-3 py-2 rounded-xl border border-ink/20 focus:border-brass outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-ink/80 mb-1">
                          Company Email
                        </label>
                        <input
                          type="email"
                          value={staffRegEmail}
                          onChange={e => setStaffRegEmail(e.target.value)}
                          placeholder="vikram@orayve.in"
                          className="w-full text-xs font-medium px-3 py-2 rounded-xl border border-ink/20 focus:border-brass outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-xs font-bold text-ink/80 mb-1">
                          Password <span className="text-rose-600">*</span>
                          <PasswordPolicyInfo password={staffRegPassword} />
                        </label>
                        <input
                          type="password"
                          required
                          value={staffRegPassword}
                          onChange={e => setStaffRegPassword(e.target.value)}
                          placeholder="Create password..."
                          className="w-full text-xs font-mono font-bold px-3 py-2 rounded-xl border border-ink/20 focus:border-brass outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-ink/80 mb-1">
                          Confirm Password <span className="text-rose-600">*</span>
                        </label>
                        <input
                          type="password"
                          required
                          value={staffRegConfirmPass}
                          onChange={e => setStaffRegConfirmPass(e.target.value)}
                          placeholder="Re-enter password..."
                          className="w-full text-xs font-mono font-bold px-3 py-2 rounded-xl border border-ink/20 focus:border-brass outline-none"
                        />
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-amber-500/10 border border-gold/40 text-[11px] text-amber-950 space-y-1">
                      <div className="font-bold flex items-center gap-1.5 text-amber-900">
                        <AlertCircle className="w-3.5 h-3.5" /> Role: Staff Admin (Read-Only Viewer)
                      </div>
                      <p className="leading-relaxed">
                        Staff accounts are created with zero-trust inspection permissions. Staff can review analytics, orders, products, and users, but cannot add, edit, or delete any data.
                      </p>
                    </div>

                    <button
                      type="submit"
                      disabled={isStaffRegistering}
                      className="w-full py-3 rounded-xl bg-ink text-bone font-bold text-xs uppercase tracking-wider hover:bg-brass hover:text-ink transition shadow-md cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {isStaffRegistering ? 'Registering Staff...' : 'Register Staff Account →'}
                    </button>
                  </form>
                )}
              </div>
            </div>
          ) : (() => {
            const lowStockCount = products.flatMap(p => (p.v || []).filter(v => (v.stock || 0) <= 10)).length;
            const issueOrdersCount = orders.filter(o => [4, 5, 6, 7, 8, 9, 10, 11].includes(o.status)).length;
            const adminNavGroups = [
              {
                id: 'analytics',
                title: 'Analytics & Insights',
                icon: 'chart',
                items: [
                  { key: 'analytics:overview', tab: 'analytics', sub: 'overview', icon: 'trending', label: 'Business Overview', desc: 'Revenue KPIs & categories' },
                  { key: 'analytics:stock-alerts', tab: 'analytics', sub: 'stock-alerts', icon: 'alert', label: 'Low Stock Alerts', desc: 'SKUs ≤ 10 units left', badge: lowStockCount, alert: lowStockCount > 0 },
                  { key: 'chatbot:insights', tab: 'chatbot', sub: 'insights', icon: 'sparkles', label: 'AI Concierge Stats', desc: 'Bot queries & consumer sentiment', badge: adminChatbotStats?.totalQueries || 0 },
                  ...(adminRole === 'SUPER_ADMIN' ? [
                    { key: 'feedbacks:reviews', tab: 'feedbacks', sub: 'reviews', icon: 'message', label: 'Guestbook Feedbacks', desc: 'Ratings & customer voice', badge: adminFeedbacks.length },
                    { key: 'feedbacks:visitors', tab: 'feedbacks', sub: 'visitors', icon: 'globe', label: 'Live Visitor Traffic', desc: 'Active patron footfall', badge: visitorCount.live || 1 }
                  ] : [])
                ]
              },
              {
                id: 'users_orders',
                title: 'Users & Orders',
                icon: 'users',
                items: [
                  { key: 'users:directory', tab: 'users', sub: 'directory', icon: 'user', label: 'User Details', desc: 'Profiles, ban & directory', badge: users.length },
                  { key: 'orders:ALL', tab: 'orders', sub: 'ALL', icon: 'orders', label: 'Orders', desc: 'All live orders & invoices', badge: orders.length },
                  { key: 'orders:ISSUES', tab: 'orders', sub: 'ISSUES', icon: 'sync', label: 'Returns & Cancels', desc: 'Swaps, returns & refunds', badge: issueOrdersCount, alert: issueOrdersCount > 0 },
                  { key: 'wallets:balances', tab: 'wallets', sub: 'balances', icon: 'wallet', label: 'Aura Wallets', desc: 'User points & VIP tiers' }
                ]
              },
              {
                id: 'catalog',
                title: 'Catalog & Offers',
                icon: 'tag',
                items: [
                  { key: 'products:list', tab: 'products', sub: 'list', icon: 'bag', label: 'All Products', desc: 'Inventory, pricing & SKUs', badge: products.length },
                  { key: 'products:new', tab: 'products', sub: 'new', icon: 'plus', label: 'Add New Product', desc: 'Create luxury product' },
                  { key: 'categories:list', tab: 'categories', sub: 'list', icon: 'layers', label: 'Categories & HSN', desc: 'Collections & GST codes', badge: categories.length },
                  { key: 'coupons:list', tab: 'coupons', sub: 'list', icon: 'ticket', label: 'Discount Coupons', desc: 'Promo vouchers & rules', badge: coupons.filter(c => c.on).length }
                ]
              },
              {
                id: 'governance',
                title: 'Audit & Governance',
                icon: 'shield',
                items: [
                  { key: 'notifications:logs', tab: 'notifications', sub: 'logs', icon: 'bell', label: 'Notifications & Logs', desc: 'Settlements & purge feed', badge: adminNotifications.length },
                  ...(adminRole === 'SUPER_ADMIN' ? [
                    { key: 'staff:roles', tab: 'staff', sub: 'roles', icon: 'crown', label: 'Admins & Staff Roles', desc: 'Access control & passwords', badge: staffList.length }
                  ] : [])
                ]
              }
            ];

            const isTopicActive = (item) => {
              if (adminTab !== item.tab) return false;
              if (item.tab === 'orders') {
                return (item.sub === 'ISSUES' && adminOrderFilter === 'ISSUES') || (item.sub === 'ALL' && adminOrderFilter !== 'ISSUES');
              }
              if (item.tab === 'products') {
                return (item.sub === 'new' && Boolean(editingProduct?.isNew)) || (item.sub === 'list' && !editingProduct?.isNew);
              }
              if (item.tab === 'analytics') {
                return (item.sub === 'stock-alerts' && adminSubTopic === 'stock-alerts') || (item.sub === 'overview' && adminSubTopic !== 'stock-alerts');
              }
              if (item.tab === 'feedbacks') {
                return (item.sub === 'visitors' && adminSubTopic === 'visitors') || (item.sub === 'reviews' && adminSubTopic !== 'visitors');
              }
              return true;
            };

            const selectAdminTopic = (item) => {
              if (view !== 'admin') setView('admin');
              setAdminTab(item.tab);
              setAdminSubTopic(item.sub);
              if (item.tab === 'orders') {
                setAdminOrderFilter(item.sub === 'ISSUES' ? 'ISSUES' : 'ALL');
              } else if (item.tab === 'products') {
                if (item.sub === 'new') {
                  openNewProductModal();
                } else {
                  setEditingProduct(null);
                }
              }
              setMobileAdminDrawerOpen(false);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            };

            let activeGroupObj = adminNavGroups[0];
            let activeTopicObj = adminNavGroups[0].items[0];
            for (const grp of adminNavGroups) {
              const found = grp.items.find(isTopicActive);
              if (found) {
                activeGroupObj = grp;
                activeTopicObj = found;
                break;
              }
            }

            const renderSidebarMenu = (compact = false, isMobileDrawer = false) => (
              <div className="bg-white rounded-2xl border border-ink/10 shadow-md overflow-hidden flex flex-col">
                {/* Sidebar Header */}
                <div className="bg-ink text-bone px-3.5 py-3 flex items-center justify-between gap-2 border-b border-gold/20">
                  {!compact && (
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0"></span>
                        <span className="text-[10px] font-black uppercase tracking-widest text-gold truncate">
                          {adminRole === 'SUPER_ADMIN' ? 'Master Console' : 'Staff Console'}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-bone truncate mt-0.5">{adminName || 'Administrator'}</p>
                    </div>
                  )}
                  {isMobileDrawer ? (
                    <button
                      type="button"
                      onClick={() => setMobileAdminDrawerOpen(false)}
                      className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-bone flex items-center justify-center cursor-pointer shrink-0"
                      aria-label="Close sections drawer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setDesktopSidebarCollapsed(prev => !prev)}
                      title={compact ? 'Expand Navigation Sidebar' : 'Collapse Navigation Sidebar'}
                      className="w-7 h-7 rounded-lg bg-white/10 hover:bg-brass hover:text-ink text-bone flex items-center justify-center text-xs font-bold cursor-pointer shrink-0 mx-auto md:mx-0 transition"
                    >
                      {compact ? '»' : '«'}
                    </button>
                  )}
                </div>

                {/* Hierarchical Sections & Topics List */}
                <div className="p-2.5 space-y-3 overflow-y-auto max-h-[calc(100vh-11rem)]">
                  {adminNavGroups.map(group => {
                    const isOpen = expandedAdminGroups[group.id] !== false;
                    return (
                      <div key={group.id} className="space-y-1">
                        {!compact ? (
                          <button
                            type="button"
                            onClick={() => setExpandedAdminGroups(prev => ({ ...prev, [group.id]: !isOpen }))}
                            className="w-full px-2 py-1 flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-brass hover:text-ink transition cursor-pointer rounded-lg hover:bg-bone/60"
                          >
                            <span className="flex items-center gap-1.5 truncate">
                              <LuxIcon name={group.icon} className="w-3.5 h-3.5 text-brass" />
                              <span>{group.title}</span>
                            </span>
                            <span className="text-[9px] text-ink/40">{isOpen ? '▾' : '▸'}</span>
                          </button>
                        ) : (
                          <div className="flex justify-center py-1 text-ink/45 border-t border-ink/5 first:border-t-0" title={group.title}>
                            <LuxIcon name={group.icon} className="w-3.5 h-3.5" />
                          </div>
                        )}

                        {(isOpen || compact) && (
                          <div className="space-y-1">
                            {group.items.map(item => {
                              const active = isTopicActive(item);
                              return (
                                <button
                                  key={item.key}
                                  type="button"
                                  onClick={() => selectAdminTopic(item)}
                                  title={compact ? `${group.title}: ${item.label}` : item.desc}
                                  className={`w-full text-left rounded-xl transition-all duration-150 cursor-pointer flex items-center ${
                                    compact ? 'justify-center p-2.5' : 'justify-between px-2.5 py-2 gap-2'
                                  } ${
                                    active
                                      ? 'bg-ink text-bone shadow-sm border-l-4 border-gold'
                                      : 'text-ink/80 hover:bg-bone hover:text-ink border-l-4 border-transparent'
                                  }`}
                                >
                                  <div className={`flex items-center ${compact ? '' : 'gap-2.5 min-w-0'}`}>
                                    <LuxIcon name={item.icon} className={`w-4 h-4 shrink-0 ${active ? 'text-gold' : 'text-brass'}`} />
                                    {!compact && (
                                      <div className="min-w-0">
                                        <span className={`text-xs block truncate ${active ? 'font-bold text-bone' : 'font-semibold text-ink'}`}>
                                          {item.label}
                                        </span>
                                        <span className={`text-[10px] block truncate ${active ? 'text-bone/60' : 'text-ink/45'}`}>
                                          {item.desc}
                                        </span>
                                      </div>
                                    )}
                                  </div>
                                  {!compact && item.badge !== undefined && (
                                    <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                                      active
                                        ? 'bg-gold text-ink'
                                        : item.alert
                                        ? 'bg-amber-100 text-amber-900 border border-amber-300'
                                        : 'bg-bone text-ink/70'
                                    }`}>
                                      {item.badge}
                                    </span>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Sidebar Footer Actions */}
                <div className="p-2.5 border-t border-ink/10 bg-bone/40 space-y-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      refreshLiveOrders();
                      refreshLiveProducts();
                      refreshLiveUsers();
                      refreshLiveNotifications();
                      refreshStaffList();
                      updateSyncTimestamp();
                      showToast('Database synchronized');
                    }}
                    className={`w-full py-2 rounded-xl bg-white border border-ink/15 hover:border-brass text-xs font-bold text-ink flex items-center justify-center gap-1.5 transition cursor-pointer shadow-2xs ${compact ? 'px-1' : 'px-3'}`}
                    title="Sync latest Neon DB data"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-brass" />
                    {!compact && <span>Sync Live DB</span>}
                  </button>
                  <button
                    type="button"
                    onClick={handleAdminLogout}
                    className={`w-full py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-xs font-bold text-rose-700 flex items-center justify-center gap-1.5 transition cursor-pointer ${compact ? 'px-1' : 'px-3'}`}
                    title="Sign out Admin"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    {!compact && <span>Sign out Admin</span>}
                  </button>
                </div>
              </div>
            );

            return (
            <div className="w-full flex flex-col md:flex-row gap-4 lg:gap-6 items-start">
              {/* Mobile Slide-Over Left Sections Drawer */}
              {mobileAdminDrawerOpen && (
                <div className="fixed inset-0 z-50 md:hidden flex">
                  <div
                    className="fixed inset-0 bg-ink/60 backdrop-blur-xs"
                    onClick={() => setMobileAdminDrawerOpen(false)}
                  />
                  <div className="relative z-10 w-[84vw] max-w-[300px] h-full bg-bone p-2.5 overflow-y-auto shadow-2xl animate-in slide-in-from-left duration-200">
                    {renderSidebarMenu(false, true)}
                  </div>
                </div>
              )}

              {/* Desktop / Tablet Persistent Left-Hand Navigation Tree */}
              <aside className={`hidden md:block shrink-0 md:sticky md:top-16 transition-all duration-200 ${desktopSidebarCollapsed ? 'w-16' : 'w-64 lg:w-72'}`}>
                {renderSidebarMenu(desktopSidebarCollapsed, false)}
              </aside>

              {/* Right-Hand Full-Space Active Workspace */}
              <div className="flex-1 min-w-0 w-full space-y-4">
                {/* Mobile Section Switcher & Context Bar */}
                <div className="md:hidden bg-white p-3 rounded-2xl border border-ink/10 shadow-xs space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setMobileAdminDrawerOpen(true)}
                      className="px-3 py-2 rounded-xl bg-ink text-bone border border-gold/40 text-xs font-bold flex items-center gap-2 shadow-sm cursor-pointer active:scale-95 shrink-0"
                    >
                      <Menu className="w-3.5 h-3.5 text-gold" />
                      <span>Sections &amp; Topics</span>
                    </button>
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span> DB Live
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          refreshLiveOrders();
                          refreshLiveProducts();
                          refreshLiveUsers();
                          refreshLiveNotifications();
                          refreshStaffList();
                          updateSyncTimestamp();
                          showToast('Database synchronized');
                        }}
                        className="w-8 h-8 rounded-xl bg-bone border border-ink/15 flex items-center justify-center cursor-pointer shrink-0"
                        title="Sync DB"
                      >
                        <RefreshCw className="w-3.5 h-3.5 text-ink" />
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-ink/10 text-xs">
                    <div className="min-w-0">
                      <span className="text-[10px] uppercase tracking-wider font-extrabold text-brass flex items-center gap-1 truncate">
                        <LuxIcon name={activeGroupObj.icon} className="w-3 h-3" />
                        <span>{activeGroupObj.title}</span>
                      </span>
                      <b className="serif text-base text-ink flex items-center gap-1.5 truncate mt-0.5">
                        <LuxIcon name={activeTopicObj.icon} className="w-4 h-4 text-brass" />
                        <span className="truncate">{activeTopicObj.label}</span>
                      </b>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider shrink-0 inline-flex items-center gap-1 ${
                      adminRole === 'SUPER_ADMIN' ? 'bg-amber-100 text-amber-950 border border-amber-300' : 'bg-blue-100 text-blue-900 border border-blue-300'
                    }`}>
                      {adminRole === 'SUPER_ADMIN' ? <Crown className="w-2.5 h-2.5" /> : <Eye className="w-2.5 h-2.5" />}
                      <span>{adminRole === 'SUPER_ADMIN' ? 'Super' : 'Staff'}</span>
                    </span>
                  </div>
                </div>

                {/* Desktop / Tablet Clean Right Workspace Breadcrumb Header */}
                <div className="hidden md:flex items-center justify-between gap-4 bg-white px-5 py-3.5 rounded-2xl border border-ink/10 shadow-xs">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-[11px] font-bold text-ink/50 uppercase tracking-wider">
                      <span className="inline-flex items-center gap-1">
                        <LuxIcon name={activeGroupObj.icon} className="w-3.5 h-3.5 text-brass" />
                        <span>{activeGroupObj.title}</span>
                      </span>
                      <span>›</span>
                      <span className="text-brass font-extrabold">{activeTopicObj.label}</span>
                    </div>
                    <h1 className="serif text-2xl font-bold text-ink flex items-center gap-2.5 mt-0.5">
                      <LuxIcon name={activeTopicObj.icon} className="w-6 h-6 text-brass" />
                      <span>{activeTopicObj.label}</span>
                    </h1>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> Neon DB Live
                    </span>
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                      adminRole === 'SUPER_ADMIN' ? 'bg-amber-100 text-amber-950 border border-amber-300' : 'bg-blue-100 text-blue-900 border border-blue-300'
                    }`}>
                      {adminRole === 'SUPER_ADMIN' ? <Crown className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      <span>{adminRole === 'SUPER_ADMIN' ? 'Super Admin' : 'Staff Viewer'}</span>
                    </span>
                  </div>
                </div>

              {/* Tab: AI Concierge Insights & Consumer Sentiment */}
              {adminTab === 'chatbot' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-ink/10 shadow-sm">
                    <div>
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-brass/20 text-brass text-[10px] font-extrabold uppercase tracking-wider mb-1">
                        <Sparkles className="w-3 h-3" /> Consumer Intelligence &amp; AI Concierge
                      </div>
                      <h3 className="serif text-xl font-bold text-ink">AI Concierge Analytics &amp; Patron Sentiment</h3>
                      <p className="text-xs text-ink/60 mt-0.5">
                        Every live AI conversation, detected shopping intent, and consumer sentiment stored in PostgreSQL for product &amp; UX insights.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        fetchAdminChatbotStats();
                        showToast('AI Concierge analytics refreshed');
                      }}
                      className="px-3.5 py-2 rounded-xl border border-ink/20 text-xs font-bold hover:bg-bone transition flex items-center gap-1.5 cursor-pointer shadow-2xs"
                    >
                      <RefreshCw className="w-3.5 h-3.5" /> Refresh AI Data
                    </button>
                  </div>

                  {/* KPI Summary */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                    <div className="p-4 rounded-2xl bg-white border border-ink/10 shadow-2xs">
                      <span className="text-[10px] uppercase font-bold text-ink/50 tracking-wider block">Total AI Queries</span>
                      <div className="text-2xl font-black text-ink mt-1">{adminChatbotStats?.totalQueries ?? 0}</div>
                      <span className="text-[10px] text-brass font-semibold mt-1 block">Persisted in Neon DB</span>
                    </div>
                    <div className="p-4 rounded-2xl bg-white border border-ink/10 shadow-2xs">
                      <span className="text-[10px] uppercase font-bold text-ink/50 tracking-wider block">Unique Patrons</span>
                      <div className="text-2xl font-black text-ink mt-1">{adminChatbotStats?.uniqueSessions ?? 0}</div>
                      <span className="text-[10px] text-ink/50 mt-1 block">Active &amp; past sessions</span>
                    </div>
                    <div className="p-4 rounded-2xl bg-white border border-ink/10 shadow-2xs">
                      <span className="text-[10px] uppercase font-bold text-ink/50 tracking-wider block">Device Split</span>
                      <div className="text-sm font-black text-ink mt-2 flex items-center gap-3">
                        <span className="inline-flex items-center gap-1"><Smartphone className="w-3.5 h-3.5 text-brass" /> {adminChatbotStats?.mobileCount ?? 0} Mobile</span>
                        <span className="inline-flex items-center gap-1"><Monitor className="w-3.5 h-3.5 text-ink/60" /> {adminChatbotStats?.desktopCount ?? 0} Desktop</span>
                      </div>
                    </div>
                    <div className="p-4 rounded-2xl bg-white border border-ink/10 shadow-2xs">
                      <span className="text-[10px] uppercase font-bold text-ink/50 tracking-wider block">Consumer Sentiment</span>
                      <div className="flex flex-wrap gap-1.5 mt-2 text-[10px] font-bold">
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">Positive: {adminChatbotStats?.sentimentBreakdown?.positive ?? 0}</span>
                        <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900">Curious: {adminChatbotStats?.sentimentBreakdown?.curious ?? 0}</span>
                        <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800">Frustrated: {adminChatbotStats?.sentimentBreakdown?.frustrated ?? 0}</span>
                      </div>
                    </div>
                  </div>

                  {/* Intent Breakdown */}
                  {adminChatbotStats?.intentBreakdown && Object.keys(adminChatbotStats.intentBreakdown).length > 0 && (
                    <div className="bg-white p-4 rounded-2xl border border-ink/10 shadow-xs space-y-2.5">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-ink/70">Top Customer Intents</h4>
                      <div className="flex flex-wrap gap-2">
                        {Object.entries(adminChatbotStats.intentBreakdown).map(([intentKey, cnt]) => (
                          <span key={intentKey} className="px-3 py-1 rounded-xl bg-bone border border-ink/10 text-xs font-bold text-ink">
                            {intentKey.replace(/_/g, ' ')}: <b className="text-brass">{cnt}</b>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* User-Wise Behavior Tracking & Personalization Intelligence */}
                  <div className="bg-white rounded-2xl border border-ink/10 shadow-sm overflow-hidden">
                    <div className="p-4 border-b border-ink/10 flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-bone/60 to-white">
                      <div>
                        <b className="text-sm text-ink flex items-center gap-1.5">
                          <Users className="w-4 h-4 text-brass" />
                          <span>User-Wise Behavior &amp; Personalization Profiles ({(adminChatbotStats?.userProfiles || []).length})</span>
                        </b>
                        <p className="text-[11px] text-ink/60 mt-0.5">
                          Aggregated per-user searches, browsed products, wishlists, orders &amp; AI questions powering &ldquo;Suggested for You&rdquo;.
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                        <span className="px-2.5 py-1 rounded-lg bg-bone border border-ink/10 text-ink">
                          Events: {adminChatbotStats?.behaviorSummary?.totalTrackedEvents ?? 0}
                        </span>
                        <span className="px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-900">
                          Searches: {adminChatbotStats?.behaviorSummary?.totalSearches ?? 0}
                        </span>
                        <span className="px-2.5 py-1 rounded-lg bg-blue-50 border border-blue-200 text-blue-900">
                          Views: {adminChatbotStats?.behaviorSummary?.totalProductViews ?? 0}
                        </span>
                        <span className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900">
                          Wishlist/Orders: {(adminChatbotStats?.behaviorSummary?.totalWishlistSignals ?? 0) + (adminChatbotStats?.behaviorSummary?.totalOrderSignals ?? 0)}
                        </span>
                      </div>
                    </div>

                    <div className="divide-y divide-ink/10 max-h-[520px] overflow-y-auto">
                      {(() => {
                        const profiles = (adminChatbotStats?.userProfiles || []).filter(up => {
                          if (!chatbotAdminSearch.trim()) return true;
                          const s = chatbotAdminSearch.toLowerCase();
                          return (
                            (up.userName || '').toLowerCase().includes(s) ||
                            (up.userMobile || '').toLowerCase().includes(s) ||
                            (up.recentSearches || []).some(q => q.toLowerCase().includes(s)) ||
                            (up.topCategories || []).some(c => c.name.toLowerCase().includes(s))
                          );
                        });
                        if (profiles.length === 0) {
                          return (
                            <div className="p-8 text-center text-xs text-ink/50">
                              No user behavior profiles tracked yet. Browse products, search, wishlist, or ask AI Concierge to populate user-wise profiles.
                            </div>
                          );
                        }
                        return profiles.map(up => {
                          const isExpanded = selectedAdminProfileKey === up.profileKey;
                          return (
                            <div key={up.profileKey} className="p-4 hover:bg-bone/25 transition text-xs space-y-2.5">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-2 min-w-0">
                                  <span className="w-7 h-7 rounded-full bg-ink text-gold text-[11px] font-black flex items-center justify-center shrink-0">
                                    {(up.userName || 'G').charAt(0).toUpperCase()}
                                  </span>
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-2 flex-wrap">
                                      <b className="text-ink">{up.userName}</b>
                                      {up.userMobile ? (
                                        <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                                          +91 {up.userMobile}
                                        </span>
                                      ) : (
                                        <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-stone-100 text-ink/60">
                                          Guest Session
                                        </span>
                                      )}
                                      <span className="text-[10px] font-bold text-brass">
                                        {up.totalEvents} Events
                                      </span>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-2 text-[10px] text-ink/60 mt-0.5">
                                      <span>Searches: <b>{up.searchCount}</b></span>
                                      <span>· Views: <b>{up.viewCount}</b></span>
                                      <span>· Wishlist: <b>{up.wishlistCount}</b></span>
                                      <span>· Orders: <b>{up.orderCount}</b></span>
                                      <span>· AI Chats: <b>{up.chatCount}</b></span>
                                    </div>
                                  </div>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => setSelectedAdminProfileKey(isExpanded ? null : up.profileKey)}
                                  className="px-2.5 py-1 rounded-lg border border-ink/20 bg-white hover:bg-ink hover:text-gold text-[10px] font-bold transition cursor-pointer shrink-0"
                                >
                                  {isExpanded ? 'Hide Details ▲' : 'Inspect Profile ▼'}
                                </button>
                              </div>

                              {/* Top Affinity Pills */}
                              {up.topCategories?.length > 0 && (
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="text-[10px] font-bold text-ink/50 uppercase">Top Interests:</span>
                                  {up.topCategories.map(tc => (
                                    <span key={tc.name} className="px-2 py-0.5 rounded-full bg-brass/15 text-ink border border-brass/30 text-[10px] font-semibold">
                                      {tc.name} ({tc.score})
                                    </span>
                                  ))}
                                  {up.topColors?.map(col => (
                                    <span key={col.name} className="px-2 py-0.5 rounded-full bg-bone text-ink/80 border border-ink/15 text-[10px]">
                                      {col.name}
                                    </span>
                                  ))}
                                </div>
                              )}

                              {isExpanded && (
                                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-2 border-t border-ink/10 text-[11px]">
                                  <div className="p-2.5 rounded-xl bg-bone/50 border border-ink/10 space-y-1">
                                    <b className="text-[10px] uppercase tracking-wider text-brass block">Recent Searches</b>
                                    {up.recentSearches?.length ? (
                                      <div className="flex flex-wrap gap-1">
                                        {up.recentSearches.map((sq, idx) => (
                                          <span key={idx} className="px-2 py-0.5 rounded bg-white border border-ink/10 text-[10px]">{sq}</span>
                                        ))}
                                      </div>
                                    ) : <span className="text-ink/45 text-[10px]">None yet</span>}
                                  </div>

                                  <div className="p-2.5 rounded-xl bg-bone/50 border border-ink/10 space-y-1">
                                    <b className="text-[10px] uppercase tracking-wider text-brass block">AI Questions Asked</b>
                                    {up.recentQueries?.length ? (
                                      <ul className="space-y-0.5 text-[10px] text-ink/80 list-disc pl-3.5">
                                        {up.recentQueries.slice(0, 4).map((rq, idx) => (
                                          <li key={idx} className="truncate">{rq}</li>
                                        ))}
                                      </ul>
                                    ) : <span className="text-ink/45 text-[10px]">None yet</span>}
                                  </div>

                                  <div className="p-2.5 rounded-xl bg-bone/50 border border-ink/10 space-y-1">
                                    <b className="text-[10px] uppercase tracking-wider text-brass block">Browsed, Wishlisted &amp; Ordered</b>
                                    <div className="text-[10px] text-ink/80 space-y-0.5">
                                      <div><b>Viewed:</b> {up.viewedProducts?.length ? up.viewedProducts.slice(0, 3).map(x => x.title).join(', ') : '—'}</div>
                                      <div><b>Wishlisted:</b> {up.wishlistedProducts?.length ? up.wishlistedProducts.slice(0, 3).map(x => x.title).join(', ') : '—'}</div>
                                      <div><b>Ordered:</b> {up.orderedProducts?.length ? up.orderedProducts.slice(0, 3).map(x => x.title).join(', ') : '—'}</div>
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        });
                      })()}
                    </div>
                  </div>

                  {/* Conversation Ledger */}
                  <div className="bg-white rounded-2xl border border-ink/10 shadow-sm overflow-hidden">
                    <div className="p-4 border-b border-ink/10 flex flex-wrap items-center justify-between gap-3">
                      <b className="text-sm text-ink">Live Consumer AI Chat Ledger ({(adminChatbotStats?.interactions || []).length})</b>
                      <input
                        type="text"
                        value={chatbotAdminSearch}
                        onChange={e => setChatbotAdminSearch(e.target.value)}
                        placeholder="Search user question, intent, sentiment..."
                        className="px-3 py-1.5 rounded-xl border border-ink/20 text-xs w-64 max-w-full"
                      />
                    </div>
                    <div className="divide-y divide-ink/10 max-h-[460px] overflow-y-auto">
                      {(() => {
                        const list = (adminChatbotStats?.interactions || []).filter(item => {
                          if (!chatbotAdminSearch.trim()) return true;
                          const s = chatbotAdminSearch.toLowerCase();
                          return (
                            (item.user_message || '').toLowerCase().includes(s) ||
                            (item.detected_intent || '').toLowerCase().includes(s) ||
                            (item.sentiment || '').toLowerCase().includes(s) ||
                            (item.user_name || '').toLowerCase().includes(s)
                          );
                        });
                        if (list.length === 0) {
                          return (
                            <div className="p-10 text-center text-xs text-ink/50">
                              No AI Concierge interactions recorded yet. Ask a question in the Storefront AI chatbot to see live analytics here.
                            </div>
                          );
                        }
                        return list.map((log, i) => (
                          <div key={log.interaction_id || i} className="p-4 space-y-1.5 hover:bg-bone/30 transition text-xs">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <b className="text-ink">{log.user_name || 'Guest Patron'}</b>
                                {log.user_mobile && <span className="font-mono text-[10px] text-ink/60">+91 {log.user_mobile}</span>}
                                <span className="px-2 py-0.5 rounded-full bg-bone border border-ink/10 text-[10px] font-bold uppercase text-brass">
                                  {(log.detected_intent || 'general').replace(/_/g, ' ')}
                                </span>
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                  log.sentiment === 'positive' ? 'bg-emerald-100 text-emerald-800' :
                                  log.sentiment === 'frustrated' ? 'bg-rose-100 text-rose-800' :
                                  log.sentiment === 'curious' ? 'bg-amber-100 text-amber-900' :
                                  'bg-stone-100 text-ink/70'
                                }`}>
                                  {log.sentiment || 'neutral'}
                                </span>
                              </div>
                              <span className="text-[10px] font-mono text-ink/50">
                                {log.device_type || 'Web'} · {log.created_at ? new Date(log.created_at).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' }) : 'Recent'}
                              </span>
                            </div>
                            <p className="font-semibold text-ink">Q: &ldquo;{log.user_message}&rdquo;</p>
                            <p className="text-ink/70 text-[11px] leading-relaxed">AI: {log.bot_reply}</p>
                          </div>
                        ));
                      })()}
                    </div>
                  </div>
                </div>
              )}

              {/* Tab 1: Analytics */}
              {adminTab === 'analytics' && (() => {
                const totalRev = adminLiveAnalytics?.revenue ?? orders.reduce((s, o) => s + (Number(o.total) || 0), 0);
                const totalOrders = adminLiveAnalytics?.ordersCount ?? orders.length;
                const totalUnitsSold = adminLiveAnalytics?.totalUnitsSold ?? orders.reduce((sum, o) => {
                  return sum + (o.items || []).reduce((is, it) => is + Number(it.qty || it.q || 1), 0);
                }, 0);
                const avgOrderValue = adminLiveAnalytics?.avgOrderValue ?? (totalOrders > 0 ? Math.round(totalRev / totalOrders) : 0);
                const lowStockList = products.flatMap(p => (p.v || []).filter(v => (v.stock || 0) <= 10).map(v => ({ p, v })));
                const outOfStockList = products.flatMap(p => (p.v || []).filter(v => (v.stock || 0) === 0).map(v => ({ p, v })));
                const boost = products.filter(p => (p.views || 0) >= 1200 && ((p.sold || 0) / (p.views || 1)) * 100 < 1.8).slice(0, 6);

                // Category breakdown
                const catMap = {};
                categories.forEach(c => { catMap[c.name] = { name: c.name, units: 0, rev: 0 }; });
                orders.forEach(o => {
                  (o.items || []).forEach(it => {
                    const cat = it.cat || 'Accessories';
                    if (!catMap[cat]) catMap[cat] = { name: cat, units: 0, rev: 0 };
                    const q = Number(it.qty || it.q || 1);
                    const pr = Number(it.price || 0);
                    catMap[cat].units += q;
                    catMap[cat].rev += pr * q;
                  });
                });
                const catStats = Object.values(catMap).sort((a, b) => b.rev - a.rev);

                return (
                  <div className="space-y-4 sm:space-y-6">
                    {adminSubTopic === 'stock-alerts' && (
                      <div className="bg-white p-4 sm:p-5 rounded-2xl border-2 border-amber-400/70 shadow-md">
                        <div className="flex flex-wrap justify-between items-center gap-2 mb-3">
                          <div>
                            <h3 className="serif text-lg font-bold text-ink flex items-center gap-2">
                              <AlertTriangle className="w-5 h-5 text-amber-600" /> Real-time Low Stock &amp; Inventory Alerts
                            </h3>
                            <p className="text-xs text-ink/60">Variants with 10 or fewer units remaining in stock</p>
                          </div>
                          <span className="text-xs bg-amber-100 text-amber-900 border border-amber-300 px-2.5 py-1 rounded-full font-bold">
                            {lowStockList.length} SKUs Alert · {outOfStockList.length} Out of Stock
                          </span>
                        </div>
                        {lowStockList.length > 0 ? (
                          <div className="divide-y divide-ink/5 max-h-96 overflow-y-auto pr-1">
                            {lowStockList.map(({ p, v }) => (
                              <div key={'top-' + (v.sku || (p.id + v.color))} className="py-2.5 flex justify-between items-center gap-3 text-xs">
                                <div className="min-w-0">
                                  <span className="font-semibold block truncate">{p.title}</span>
                                  <span className="text-ink/60 text-[11px]">{p.cat} · {v.color} · SKU: {v.sku}</span>
                                </div>
                                <span className={`px-2.5 py-1 rounded-lg font-bold text-[11px] shrink-0 ${v.stock === 0 ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'}`}>
                                  {v.stock === 0 ? 'OUT OF STOCK' : `${v.stock} left`}
                                </span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs text-ink/60 py-6 text-center">All product variants healthy (stock &gt; 10).</p>
                        )}
                      </div>
                    )}

                    {/* KPI Cards */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
                      {[
                        { icon: 'coins', lbl: 'Total Revenue', val: inr(totalRev), sub: 'Gross revenue from live orders' },
                        { icon: 'orders', lbl: 'Total Orders', val: totalOrders, sub: 'Stored in Neon PostgreSQL' },
                        { icon: 'tag', lbl: 'Units Sold', val: totalUnitsSold, sub: 'Real-time inventory deduction' },
                        { icon: 'card', lbl: 'Avg Order Value', val: inr(avgOrderValue), sub: 'Per customer transaction' },
                        { icon: 'bag', lbl: 'Live Products', val: products.length, sub: `${products.reduce((s, p) => s + (p.v?.length || 0), 0)} SKU variants active` },
                        { icon: 'alert', lbl: 'Low Stock SKUs', val: lowStockList.length, sub: `${outOfStockList.length} out of stock`, alert: lowStockList.length > 0 },
                      ].map(kpi => (
                        <div
                          key={kpi.lbl}
                          className={`bg-white p-3.5 sm:p-5 rounded-xl sm:rounded-2xl border shadow-xs hover:scale-[1.02] hover:border-brass/50 hover:shadow-md transition-all duration-200 cursor-pointer flex flex-col justify-between ${
                            kpi.alert ? 'border-amber-300 bg-amber-50/25' : 'border-ink/10'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-1 mb-1.5">
                              <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center ${kpi.alert ? 'bg-amber-100 text-amber-800' : 'bg-bone text-brass'}`}>
                                <LuxIcon name={kpi.icon} className="w-4 h-4" />
                              </div>
                              {kpi.alert && (
                                <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-amber-200/80 text-amber-900 uppercase">Alert</span>
                              )}
                            </div>
                            <p className="text-[11px] sm:text-xs text-ink/60 font-bold truncate">{kpi.lbl}</p>
                            <p className="text-lg sm:text-2xl font-black mt-0.5 text-ink truncate font-mono">{kpi.val}</p>
                          </div>
                          <p className="text-[10px] sm:text-[11px] text-ink/50 mt-1 line-clamp-1 border-t border-ink/5 pt-1">{kpi.sub}</p>
                        </div>
                      ))}
                    </div>

                    {/* Analytics Breakdown Grid */}
                    <div className="grid lg:grid-cols-2 gap-6">
                      {/* Category Revenue Breakdown */}
                      <div className="bg-white p-5 rounded-xl border border-ink/10 shadow-sm">
                        <div className="flex justify-between items-center mb-3">
                          <h3 className="serif text-lg font-bold">Category Sales Distribution</h3>
                          <span className="text-xs text-ink/50">{categories.length} Categories</span>
                        </div>
                        <div className="space-y-3">
                          {catStats.slice(0, 7).map(c => {
                            const pct = totalRev > 0 ? Math.round((c.rev / totalRev) * 100) : 0;
                            return (
                              <div key={c.name} className="text-xs">
                                <div className="flex justify-between font-semibold mb-1">
                                  <span>{c.name}</span>
                                  <span>{inr(c.rev)} ({c.units} units · {pct}%)</span>
                                </div>
                                <div className="w-full bg-bone h-2 rounded-full overflow-hidden border border-ink/5">
                                  <div className="bg-brass h-full rounded-full transition-all duration-500" style={{ width: `${Math.max(4, pct)}%` }} />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Low Stock Alerts */}
                      <div className="bg-white p-5 rounded-xl border border-ink/10 shadow-sm">
                        <div className="flex justify-between items-center mb-3">
                          <h3 className="serif text-lg font-bold">Real-time Stock Alerts</h3>
                          <span className="text-xs text-amber-700 font-bold">{lowStockList.length} SKUs Alert</span>
                        </div>
                        {lowStockList.length > 0 ? (
                          <div className="divide-y divide-ink/5 max-h-80 overflow-y-auto pr-1">
                            {lowStockList.slice(0, 15).map(({ p, v }) => (
                              <div key={v.sku || (p.id + v.color)} className="py-2.5 flex justify-between items-center text-xs">
                                <div>
                                  <span className="font-semibold block">{p.title}</span>
                                  <span className="text-ink/60 text-[11px]">{v.color} · SKU: {v.sku}</span>
                                </div>
                                <span className={`px-2 py-0.5 rounded font-bold text-[11px] ${v.stock === 0 ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'}`}>
                                  {v.stock === 0 ? 'OUT OF STOCK' : `${v.stock} left`}
                                </span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs text-ink/60 py-8 text-center">All product variants healthy (stock &gt; 10).</p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Tab 2: Orders */}
              {adminTab === 'orders' && (() => {
                const filteredOrders = orders.filter(o => {
                  if (adminOrderFilter === 'ISSUES') {
                    if (![4, 5, 6, 7, 8, 9, 10, 11].includes(o.status)) return false;
                  } else if (adminOrderFilter !== 'ALL' && o.status !== parseInt(adminOrderFilter)) {
                    return false;
                  }
                  if (!adminOrderSearch) return true;
                  const s = adminOrderSearch.toLowerCase();
                  const idMatch = (o.id || '').toLowerCase().includes(s);
                  const invMatch = (o.inv || '').toLowerCase().includes(s);
                  const nameMatch = (o.addr?.name || '').toLowerCase().includes(s);
                  const mobMatch = (o.mobile || o.addr?.phone || o.addr?.mobile || '').includes(s);
                  return idMatch || invMatch || nameMatch || mobMatch;
                });

                return (
                  <div className="space-y-4">
                    {/* Orders Filter & Search Toolbar */}
                    <div className="bg-white p-3.5 sm:p-4 rounded-xl sm:rounded-2xl border border-ink/10 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-2.5 w-full sm:w-auto">
                        <input
                          value={adminOrderSearch}
                          onChange={e => setAdminOrderSearch(e.target.value)}
                          placeholder="Search Order ID, Customer, Mobile..."
                          className="text-xs w-full sm:w-72 max-w-full font-medium py-2 px-3 rounded-lg border border-ink/15"
                        />
                        <select
                          value={adminOrderFilter}
                          onChange={e => setAdminOrderFilter(e.target.value)}
                          className="text-xs font-semibold cursor-pointer w-full sm:w-auto py-2 px-3 rounded-lg border border-ink/15"
                        >
                          <option value="ALL">All Statuses ({orders.length})</option>
                          <option value="ISSUES">Returns &amp; Cancellations ({orders.filter(o => [4,5,6,7,8,9,10,11].includes(o.status)).length})</option>
                          {STAT.map((s, idx) => (
                            <option key={s} value={idx}>{s} ({orders.filter(o => o.status === idx).length})</option>
                          ))}
                        </select>
                      </div>
                      <div className="text-[11px] sm:text-xs text-ink/60 font-semibold">
                        Showing {filteredOrders.length} of {orders.length} orders
                      </div>
                    </div>

                    {/* Orders List */}
                    {filteredOrders.length ? (
                      <div className="space-y-3 sm:space-y-4">
                        {filteredOrders.map(o => {
                          const addr = o.addr || {};
                          const customerName = addr.name || 'Valued Customer';
                          const customerPhone = addr.phone || addr.mobile || addr.m || o.mobile || 'N/A';
                          const fullAddress = [
                            addr.address || addr.street || addr.street_line1 || '',
                            addr.city,
                            addr.state,
                            addr.pin || addr.pincode
                          ].filter(Boolean).join(', ');

                          return (
                            <div key={o.id} className="bg-white rounded-xl sm:rounded-2xl border border-ink/10 p-3.5 sm:p-5 shadow-xs space-y-3 sm:space-y-4">
                              {/* Order Top Bar */}
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2.5 sm:pb-3 border-b border-ink/10">
                                <div>
                                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                                    <b className="text-sm font-bold text-ink">{o.id}</b>
                                    <span className="text-[10px] sm:text-[11px] text-ink/50 bg-bone px-1.5 sm:px-2 py-0.5 rounded border border-ink/10 font-mono">
                                      {o.inv || 'INV-TAX'}
                                    </span>
                                    <span className="text-[9px] sm:text-[10px] bg-emerald-100 text-emerald-800 font-bold px-1.5 sm:px-2 py-0.5 rounded">
                                      PAID ({o.pay || 'PREPAID'})
                                    </span>
                                  </div>
                                  <p className="text-[11px] sm:text-xs text-ink/60 mt-0.5">{o.at}</p>
                                </div>

                                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2.5 w-full sm:w-auto">
                                  <button
                                    onClick={() => setInvoiceModalOrder(o)}
                                    className="px-2.5 sm:px-3 py-1.5 rounded-lg bg-bone border border-brass/40 text-xs font-bold hover:bg-brass hover:text-ink transition shadow-xs cursor-pointer inline-flex items-center gap-1.5"
                                  >
                                    <FileText className="w-3.5 h-3.5 text-brass" /> Tax Invoice
                                  </button>

                                  {(o.status === 3 || o.status === 11) && (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() => handleAdminOrderStatus(o.id, 12)}
                                        className="px-3 py-1.5 rounded-lg bg-emerald-700 text-white font-bold hover:bg-emerald-800 text-xs shadow-xs flex items-center gap-1 cursor-pointer"
                                        title="Mark order as completed (closes 7-day return/replacement window)"
                                      >
                                        <Check className="w-3.5 h-3.5" /> Mark Completed
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleSimulateTime(o.id, 168)}
                                        className="px-2.5 py-1.5 rounded-lg bg-brass text-ink font-bold hover:opacity-90 text-xs shadow-xs cursor-pointer inline-flex items-center gap-1"
                                        title="Simulate 7 days passing to auto-complete"
                                      >
                                        <FastForward className="w-3.5 h-3.5" /> +7 Days (Auto-Complete)
                                      </button>
                                    </>
                                  )}

                                  {o.status === 12 && (
                                    <span className="text-[11px] font-bold text-emerald-800 bg-emerald-100/90 px-2.5 py-1 rounded-md border border-emerald-300 flex items-center gap-1">
                                      <Check className="w-3.5 h-3.5" /> Completed (Return Closed)
                                    </span>
                                  )}

                                  <select
                                    value={o.status}
                                    onChange={e => {
                                      const nextStatus = parseInt(e.target.value);
                                      handleAdminOrderStatus(o.id, nextStatus);
                                    }}
                                    className="!bg-ink !text-bone font-bold text-xs"
                                  >
                                    {STAT.map((s, idx) => (
                                      <option key={s + idx} value={idx}>{s}</option>
                                    ))}
                                  </select>
                                </div>
                              </div>

                              {/* Customer & Shipping Summary */}
                              <div className="grid md:grid-cols-2 gap-4 text-xs bg-bone/40 p-3.5 rounded-lg border border-ink/5">
                                <div>
                                  <p className="text-[10px] uppercase font-bold text-ink/50 tracking-wider">Customer Details</p>
                                  <p className="font-bold text-ink mt-0.5">{customerName}</p>
                                  <p className="text-ink/70 flex items-center gap-1 mt-0.5"><Phone className="w-3 h-3 text-brass" /> +91 {customerPhone.replace(/[^0-9]/g, '').slice(-10)}</p>
                                  {o.coupon && (
                                    <p className="text-[11px] text-brass font-bold mt-1 flex items-center gap-1"><Ticket className="w-3 h-3" /> Coupon Applied: {o.coupon}</p>
                                  )}
                                  {Number(o.auraPoints || 0) > 0 && (
                                    <p className="text-[11px] text-brass font-bold mt-0.5 flex items-center gap-1">
                                      <AuraMark className="w-3 h-3" /> Aura Points Redeemed: -{o.auraPoints} Pts (-{inr(o.auraPoints)})
                                    </p>
                                  )}
                                </div>
                                <div>
                                  <p className="text-[10px] uppercase font-bold text-ink/50 tracking-wider">Shipping Destination</p>
                                  <p className="text-ink/80 mt-0.5">{fullAddress || 'Address on file'}</p>
                                  <span className="inline-block mt-1 text-[10px] bg-ink/10 px-2 py-0.5 rounded font-bold uppercase">
                                    {addr.type || 'Standard Delivery'}
                                  </span>
                                </div>
                              </div>

                              {/* Cancellation Details & Admin Action */}
                              {o.cancelInfo && (
                                <div className="p-3.5 rounded-xl border border-amber-300 bg-amber-50/70 space-y-2 text-xs">
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="font-bold text-amber-900 flex items-center gap-1.5">
                                      <AlertTriangle className="w-3.5 h-3.5" /> Customer Cancellation Request
                                    </span>
                                    <span className="text-[10px] text-amber-800 font-mono">
                                      Requested: {new Date(o.cancelInfo.requestedAt).toLocaleString('en-IN')}
                                    </span>
                                  </div>
                                  <div className="text-ink/80 text-xs">
                                    <p><b>Reason:</b> {o.cancelInfo.reason}</p>
                                    {o.cancelInfo.comments && <p className="mt-0.5"><b>Remarks:</b> {o.cancelInfo.comments}</p>}
                                    <p className="mt-0.5 text-[11px] text-ink/60"><b>Refund Target:</b> {o.cancelInfo.refundMethod || 'Original Payment Source'}</p>
                                  </div>
                                  {o.status === 4 && (
                                    <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-amber-200">
                                      <button
                                        type="button"
                                        onClick={() => handleAdminOrderStatus(o.id, 5, { ...o.cancelInfo, status: 'REFUND_INITIATED', refundInitiatedAt: new Date().toISOString() })}
                                        className="px-3 py-1.5 rounded-lg bg-emerald-700 text-white font-bold hover:bg-emerald-800 text-xs shadow-xs inline-flex items-center gap-1 cursor-pointer"
                                      >
                                        <Zap className="w-3.5 h-3.5" /> Approve &amp; Initiate Refund (3-5 Days)
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleSimulateTime(o.id, 1)}
                                        className="px-3 py-1.5 rounded-lg bg-brass text-ink font-bold hover:opacity-90 text-xs shadow-xs inline-flex items-center gap-1 cursor-pointer"
                                      >
                                        <FastForward className="w-3.5 h-3.5" /> Fast-Forward 1 hr (Demo Auto-Refund)
                                      </button>
                                    </div>
                                  )}
                                  {o.status === 5 && (
                                    <div className="text-purple-800 font-bold text-xs flex items-center gap-1.5 pt-1 border-t border-amber-200">
                                      <Check className="w-3.5 h-3.5" /> Refund initiated to customer payment source (3 to 5 business days).
                                    </div>
                                  )}
                                </div>
                              )}

                              {/* Return / Replacement Details & Admin Actions */}
                              {o.returnInfo && (
                                <div className="p-3.5 rounded-xl border border-cyan-300 bg-cyan-50/70 space-y-2 text-xs">
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="font-bold text-cyan-900 flex items-center gap-1.5">
                                      {o.returnInfo.type === 'REPLACE' ? <Repeat className="w-3.5 h-3.5" /> : <RefreshCw className="w-3.5 h-3.5" />}
                                      <span>Customer {o.returnInfo.type === 'REPLACE' ? 'Replacement' : 'Return'} Request</span>
                                    </span>
                                    <span className="text-[10px] text-cyan-800 font-mono">
                                      Requested: {new Date(o.returnInfo.requestedAt).toLocaleString('en-IN')}
                                    </span>
                                  </div>
                                  <div className="text-ink/80 text-xs space-y-0.5">
                                    <p><b>Reason:</b> {o.returnInfo.reason}</p>
                                    <p><b>Item Condition:</b> {o.returnInfo.condition}</p>
                                    {o.returnInfo.comments && <p><b>Remarks:</b> {o.returnInfo.comments}</p>}
                                    {o.returnInfo.type === 'REPLACE' ? (
                                      <p><b>Replacement Preference:</b> {o.returnInfo.replacementVariant}</p>
                                    ) : (
                                      <p><b>Refund Preference:</b> {o.returnInfo.refundMethod}</p>
                                    )}
                                  </div>

                                  {/* Admin Action Buttons for Return / Replacement Lifecycle */}
                                  <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-cyan-200">
                                    {o.status === 6 && (
                                      <>
                                        <button
                                          type="button"
                                          onClick={() => handleAdminOrderStatus(o.id, 7, undefined, { ...o.returnInfo, status: 'PICKUP_SCHEDULED', pickupScheduledAt: new Date().toISOString() })}
                                          className="px-3 py-1.5 rounded-lg bg-cyan-700 text-white font-bold hover:bg-cyan-800 text-xs shadow-xs inline-flex items-center gap-1.5 cursor-pointer"
                                        >
                                          <Truck className="w-3.5 h-3.5" /> Schedule Courier Pickup
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => handleSimulateTime(o.id, 2)}
                                          className="px-3 py-1.5 rounded-lg bg-brass text-ink font-bold hover:opacity-90 text-xs shadow-xs inline-flex items-center gap-1 cursor-pointer"
                                        >
                                          <FastForward className="w-3.5 h-3.5" /> Fast-Forward 2 hrs (Demo Auto-Pickup)
                                        </button>
                                      </>
                                    )}
                                    {o.status === 7 && (
                                      <>
                                        <button
                                          type="button"
                                          onClick={() => handleAdminOrderStatus(o.id, 8, undefined, { ...o.returnInfo, status: 'REFUND_INITIATED', refundInitiatedAt: new Date().toISOString() })}
                                          className="px-3 py-1.5 rounded-lg bg-purple-700 text-white font-bold hover:bg-purple-800 text-xs shadow-xs inline-flex items-center gap-1.5 cursor-pointer"
                                        >
                                          <Coins className="w-3.5 h-3.5" /> Confirm Pickup &amp; Initiate Refund (3-5 Days)
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => handleSimulateTime(o.id, 1)}
                                          className="px-3 py-1.5 rounded-lg bg-brass text-ink font-bold hover:opacity-90 text-xs shadow-xs inline-flex items-center gap-1 cursor-pointer"
                                        >
                                          <FastForward className="w-3.5 h-3.5" /> Fast-Forward to Refund (Demo)
                                        </button>
                                      </>
                                    )}
                                    {o.status === 8 && (
                                      <div className="text-purple-800 font-bold text-xs flex items-center gap-1.5">
                                        <Check className="w-3.5 h-3.5" /> Return inspected &amp; refund initiated to customer payment source.
                                      </div>
                                    )}

                                    {o.status === 9 && (
                                      <>
                                        <button
                                          type="button"
                                          onClick={() => handleAdminOrderStatus(o.id, 10, undefined, { ...o.returnInfo, status: 'PICKUP_SCHEDULED', pickupScheduledAt: new Date().toISOString() })}
                                          className="px-3 py-1.5 rounded-lg bg-cyan-700 text-white font-bold hover:bg-cyan-800 text-xs shadow-xs inline-flex items-center gap-1.5 cursor-pointer"
                                        >
                                          <Truck className="w-3.5 h-3.5" /> Schedule Replacement Pickup
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => handleSimulateTime(o.id, 2)}
                                          className="px-3 py-1.5 rounded-lg bg-brass text-ink font-bold hover:opacity-90 text-xs shadow-xs inline-flex items-center gap-1 cursor-pointer"
                                        >
                                          <FastForward className="w-3.5 h-3.5" /> Fast-Forward 2 hrs (Demo Auto-Pickup)
                                        </button>
                                      </>
                                    )}
                                    {o.status === 10 && (
                                      <>
                                        <button
                                          type="button"
                                          onClick={() => handleAdminOrderStatus(o.id, 11, undefined, { ...o.returnInfo, status: 'COMPLETED', deliveredAt: new Date().toISOString() })}
                                          className="px-3 py-1.5 rounded-lg bg-emerald-700 text-white font-bold hover:bg-emerald-800 text-xs shadow-xs inline-flex items-center gap-1.5 cursor-pointer"
                                        >
                                          <Package className="w-3.5 h-3.5" /> Dispatch &amp; Mark Replacement Delivered
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => handleSimulateTime(o.id, 1)}
                                          className="px-3 py-1.5 rounded-lg bg-brass text-ink font-bold hover:opacity-90 text-xs shadow-xs inline-flex items-center gap-1 cursor-pointer"
                                        >
                                          <FastForward className="w-3.5 h-3.5" /> Fast-Forward to Delivered (Demo)
                                        </button>
                                      </>
                                    )}
                                    {o.status === 11 && (
                                      <div className="text-emerald-800 font-bold text-xs flex items-center gap-1.5">
                                        <Check className="w-3.5 h-3.5" /> Replacement delivered successfully to customer.
                                      </div>
                                    )}
                                  </div>
                                </div>
                              )}

                              {/* Line Items with Luxury Thumbnails & Product Links */}
                              <div className="space-y-2 pt-1">
                                <div className="flex items-center justify-between text-[10px] uppercase font-bold text-ink/50 tracking-wider">
                                  <span>Order Items ({o.items?.length || 0})</span>
                                  <span>Click to view product details</span>
                                </div>
                                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
                                  {(o.items || []).map((item, idx) => {
                                    const qty = Number(item.qty || item.q || 1);
                                    const price = Number(item.price || 0);
                                    const cleanTitle = (item.title || '').trim().toLowerCase();
                                    const matchedProd = products.find(prod => 
                                      (item.pid && prod.id === item.pid) ||
                                      prod.title.trim().toLowerCase() === cleanTitle ||
                                      (cleanTitle && prod.title.toLowerCase().includes(cleanTitle)) ||
                                      (cleanTitle && cleanTitle.includes(prod.title.toLowerCase()))
                                    ) || products.find(p => p.cat === item.cat) || products[0];
                                    const matchedVar = matchedProd?.v?.find(v => v.id === item.vid || v.color?.toLowerCase() === (item.color || '').toLowerCase()) || matchedProd?.v?.[0];
                                    const rawPhoto = item.img || (matchedVar?.photo ? imgUrl(matchedVar) : null) || (matchedProd?.v?.[0]?.photo ? imgUrl(matchedProd.v[0]) : null) || (matchedProd?.imgs?.[0]) || FB;
                                    const itemPhoto = (rawPhoto.startsWith('http') || rawPhoto.startsWith('data:')) ? rawPhoto : imgUrl({ photo: rawPhoto });

                                    return (
                                      <div key={idx} className="p-2 rounded-xl bg-bone/30 border border-ink/10 flex flex-col justify-between hover:border-brass/50 transition">
                                        <button
                                          type="button"
                                          onClick={() => {
                                            if (matchedProd) openProduct(matchedProd.id, 'admin');
                                          }}
                                          title={matchedProd ? `Open ${matchedProd.title} store page` : item.title}
                                          className="relative w-full aspect-square rounded-lg overflow-hidden border border-ink/10 bg-white shrink-0 cursor-pointer hover:scale-105 transition shadow-2xs group mb-1.5"
                                        >
                                          <img
                                            src={itemPhoto}
                                            alt={item.title}
                                            className="w-full h-full object-cover group-hover:opacity-90"
                                            onError={e => { e.currentTarget.src = FB; }}
                                          />
                                          <span className="absolute bottom-1 left-1 px-1.5 py-0.2 rounded bg-ink/90 text-bone text-[10px] font-bold">
                                            {inr(price)}
                                          </span>
                                          {qty > 1 && (
                                            <span className="absolute top-1 right-1 px-1 py-0.2 rounded bg-brass text-ink text-[9px] font-bold">
                                              ×{qty}
                                            </span>
                                          )}
                                        </button>

                                        <button
                                          type="button"
                                          onClick={() => {
                                            if (matchedProd) openProduct(matchedProd.id, 'admin');
                                          }}
                                          className="font-bold text-[11px] text-ink hover:text-amber-800 text-left line-clamp-1 block transition cursor-pointer mb-1"
                                        >
                                          {item.title}
                                        </button>
                                        <div className="flex items-center justify-between text-[10px] text-ink/60 mt-auto pt-1 border-t border-ink/5">
                                          <span className="truncate max-w-[60px]">{item.color || 'Std'}</span>
                                          <span className="font-bold text-ink">{inr(price * qty)}</span>
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>

                              {/* Pricing Breakdown */}
                              <div className="pt-3 border-t border-ink/10 flex flex-wrap justify-between items-center gap-2 text-xs">
                                <div className="flex flex-wrap items-center gap-2 text-ink/60">
                                  <span>Subtotal: {inr(o.sub || o.total)}</span>
                                  {o.disc > 0 && <span className="text-emerald-700 font-medium">· Discount: -{inr(o.disc)}</span>}
                                  {Number(o.auraPoints || 0) > 0 && (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-brass/15 text-brass font-bold text-[11px] border border-brass/30">
                                      <AuraMark className="w-3 h-3" /> Aura Points: -{o.auraPoints} Pts (-{inr(o.auraPoints)})
                                    </span>
                                  )}
                                </div>
                                <div className="text-right">
                                  <span className="text-ink/60 mr-2">Grand Total:</span>
                                  <b className="text-base text-brass font-bold">{inr(o.total)}</b>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="bg-white p-12 text-center rounded-xl border border-ink/10">
                        <p className="text-sm font-semibold text-ink">No orders found matching criteria.</p>
                        <p className="text-xs text-ink/60 mt-1">Place an order from the storefront or clear your filter.</p>
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* Tab 3: Products */}
              {adminTab === 'products' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-3 items-center">
                    <button
                      onClick={openNewProductModal}
                      className="px-4 py-2 rounded-lg bg-brass text-ink text-xs font-bold hover:opacity-90 transition shadow-sm flex items-center gap-1.5"
                    >
                      <span className="text-base leading-none">+</span> Add Product
                    </button>
                    <input
                      value={adminSearch}
                      onChange={e => setAdminSearch(e.target.value)}
                      placeholder="Search products / SKU..."
                      className="flex-1 max-w-md text-xs"
                    />
                  </div>

                  {/* Enhanced Add / Edit Product Workspace */}
                  {editingProduct && (
                    <form
                      onSubmit={handleSaveProduct}
                      className="bg-white p-6 rounded-2xl border-2 border-brass/50 shadow-xl space-y-6 text-xs animate-in fade-in duration-200"
                    >
                      {/* Workspace Header */}
                      <div className="flex items-center justify-between pb-3 border-b border-ink/10">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-brass/20 text-brass uppercase">
                              {editingProduct.id ? 'Catalog Editor' : 'New Product Creator'}
                            </span>
                            <span className="text-[11px] text-ink/50 font-mono">
                              {editingProduct.id ? `ID: ${editingProduct.id}` : 'Auto-generated ID'}
                            </span>
                          </div>
                          <h3 className="font-bold text-base serif mt-0.5 text-ink">
                            {editingProduct.id ? `Edit: ${formTitle || editingProduct.title || 'Product'}` : 'Add New Product to Storefront'}
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => setEditingProduct(null)}
                          className="w-8 h-8 rounded-full border border-ink/20 flex items-center justify-center text-ink/60 hover:text-ink hover:bg-bone transition cursor-pointer"
                          title="Close"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Section 1: Basic Information */}
                      <div className="space-y-3">
                        <h4 className="font-bold text-ink flex items-center gap-1.5 text-xs uppercase tracking-wider text-brass">
                          <span>①</span> General Details & Classification
                        </h4>
                        <div className="grid sm:grid-cols-4 gap-3">
                          <div className="sm:col-span-2">
                            <label className="block text-[11px] font-semibold text-ink/70 mb-1">Product Title *</label>
                            <input
                              required
                              value={formTitle}
                              onChange={e => setFormTitle(e.target.value)}
                              placeholder="e.g. Savile Bifold Leather Wallet"
                              className="w-full text-xs"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-ink/70 mb-1">Category *</label>
                            <select
                              value={formCat}
                              onChange={e => {
                                const selected = e.target.value;
                                setFormCat(selected);
                                const catObj = categories.find(c => c.name === selected);
                                if (catObj?.hsn) setFormHsn(catObj.hsn);
                              }}
                              className="w-full text-xs"
                            >
                              {categories.map(c => (
                                <option key={c.name} value={c.name}>{c.name}</option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-ink/70 mb-1">Style / Collection</label>
                            <input
                              value={formDesign}
                              onChange={e => setFormDesign(e.target.value)}
                              placeholder="e.g. Classic Signature"
                              className="w-full text-xs"
                            />
                          </div>
                        </div>

                        <div className="grid sm:grid-cols-3 gap-3 pt-1">
                          <div>
                            <label className="block text-[11px] font-semibold text-ink/70 mb-1">HSN Code (GST Classification)</label>
                            <input
                              value={formHsn}
                              onChange={e => setFormHsn(e.target.value)}
                              placeholder="e.g. 42023190"
                              className="w-full text-xs"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-ink/70 mb-1">Target Audience</label>
                            <select
                              value={formTargetGender}
                              onChange={e => setFormTargetGender(e.target.value)}
                              className="w-full text-xs"
                            >
                              <option value="Men">Men</option>
                              <option value="Women">Women</option>
                              <option value="Kids">Kids</option>
                              <option value="Unisex">Unisex</option>
                            </select>
                          </div>
                          <div className="flex items-center pt-5">
                            <label className="flex items-center gap-2 cursor-pointer select-none">
                              <input
                                type="checkbox"
                                checked={formCoupon}
                                onChange={e => setFormCoupon(e.target.checked)}
                                className="w-4 h-4 rounded text-brass focus:ring-brass"
                              />
                              <span className="font-semibold text-ink text-xs">Coupon Eligible</span>
                            </label>
                          </div>
                        </div>
                      </div>

                      {/* Section 2: Media Gallery (N Images) */}
                      <div className="space-y-3 pt-2 border-t border-ink/10">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h4 className="font-bold text-ink flex items-center gap-1.5 text-xs uppercase tracking-wider text-brass">
                              <span>②</span> Product Imagery Gallery ({formImages.length} {formImages.length === 1 ? 'image' : 'images'})
                            </h4>
                            <p className="text-[11px] text-ink/60 mt-0.5">
                              Add unlimited high-definition product photos. The first photo serves as the Primary Storefront Cover.
                            </p>
                          </div>
                          <label className="px-3 py-1.5 rounded-lg bg-ink text-bone font-bold text-xs hover:bg-ink/80 transition cursor-pointer flex items-center gap-1.5 shadow-sm">
                            <Upload className="w-3.5 h-3.5" />
                            <span>Upload Local Photos</span>
                            <input
                              type="file"
                              multiple
                              accept="image/*"
                              onChange={handleImageFilesUpload}
                              className="hidden"
                            />
                          </label>
                        </div>

                        {/* URL Input Box */}
                        <div className="flex gap-2">
                          <input
                            value={formImageUrlInput}
                            onChange={e => setFormImageUrlInput(e.target.value)}
                            onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleAddImageUrl(); } }}
                            placeholder="Or paste external image URL (e.g. https://images.unsplash.com/...)"
                            className="flex-1 text-xs"
                          />
                          <button
                            type="button"
                            onClick={handleAddImageUrl}
                            className="px-3.5 py-1.5 rounded-lg bg-brass text-ink font-bold hover:opacity-90 transition text-xs whitespace-nowrap"
                          >
                            + Add Image URL
                          </button>
                        </div>

                        {/* Visual Thumbnail Gallery */}
                        {formImages.length === 0 ? (
                          <div className="p-6 rounded-xl border border-dashed border-ink/20 text-center bg-bone/50 space-y-1">
                            <p className="font-bold text-ink/70">No imagery added yet</p>
                            <p className="text-[11px] text-ink/50">Upload images from your device or paste image URLs above to populate product imagery.</p>
                          </div>
                        ) : (
                          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3 pt-1">
                            {formImages.map((imgSrc, idx) => (
                              <div
                                key={idx}
                                className={`relative group rounded-xl overflow-hidden border-2 bg-bone transition ${
                                  idx === 0 ? 'border-brass shadow-md ring-2 ring-brass/30' : 'border-ink/10 hover:border-ink/30'
                                }`}
                              >
                                <img
                                  src={imgSrc}
                                  alt={`Product ${idx + 1}`}
                                  className="w-full h-24 object-cover"
                                  onError={e => { e.currentTarget.src = FB; }}
                                />
                                {idx === 0 && (
                                  <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded text-[9px] font-bold bg-brass text-ink shadow inline-flex items-center gap-1">
                                    <Star className="w-2.5 h-2.5 fill-ink" /> Cover
                                  </span>
                                )}
                                <div className="absolute inset-0 bg-ink/70 opacity-0 group-hover:opacity-100 transition flex flex-col items-center justify-center gap-1 p-1">
                                  {idx > 0 && (
                                    <button
                                      type="button"
                                      onClick={() => handleMakePrimaryImage(idx)}
                                      className="px-2 py-0.5 rounded bg-brass text-ink font-bold text-[9px] hover:opacity-90 shadow"
                                    >
                                      Make Cover
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveImage(idx)}
                                    className="px-2 py-0.5 rounded bg-rose-600 text-white font-bold text-[9px] hover:bg-rose-700 shadow"
                                  >
                                    Remove
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Section 3: Bespoke Color Variants (N Variants) */}
                      <div className="space-y-3 pt-2 border-t border-ink/10">
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-bold text-ink flex items-center gap-1.5 text-xs uppercase tracking-wider text-brass">
                              <span>③</span> Bespoke Color Variants &amp; Inventory ({formVariants.length})
                            </h4>
                            <p className="text-[11px] text-ink/60 mt-0.5">
                              Configure specific colorways, hex codes, pricing, stock levels, and distinct variant imagery.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={handleAddVariant}
                            className="px-3 py-1.5 rounded-lg bg-brass text-ink font-bold hover:opacity-90 transition text-xs flex items-center gap-1 shadow-sm"
                          >
                            <span>+</span> Add Color Variant
                          </button>
                        </div>

                        <div className="space-y-2.5">
                          {formVariants.map((vr, vIdx) => {
                            const disc = Math.round((1 - (Number(vr.price) || 0) / Math.max(Number(vr.mrp) || Number(vr.price) || 1, Number(vr.price) || 1)) * 100);
                            return (
                              <div
                                key={vr.id || vIdx}
                                className="p-3.5 rounded-xl border border-ink/10 bg-bone/40 hover:bg-white hover:border-brass/40 transition space-y-2.5"
                              >
                                <div className="grid grid-cols-2 sm:grid-cols-12 gap-2.5 items-center">
                                  {/* Color Name */}
                                  <div className="sm:col-span-3">
                                    <label className="block text-[10px] font-semibold text-ink/60 mb-0.5">Color Name *</label>
                                    <input
                                      required
                                      value={vr.color}
                                      onChange={e => handleUpdateVariant(vr.id, 'color', e.target.value)}
                                      placeholder="e.g. Pitch Black"
                                      className="w-full text-xs font-medium"
                                    />
                                  </div>

                                  {/* Color Hex */}
                                  <div className="sm:col-span-2">
                                    <label className="block text-[10px] font-semibold text-ink/60 mb-0.5">Hex Swatch</label>
                                    <div className="flex items-center gap-1.5">
                                      <input
                                        type="color"
                                        value={vr.hex || '#1C1B29'}
                                        onChange={e => handleUpdateVariant(vr.id, 'hex', e.target.value)}
                                        className="h-8 w-10 !p-0.5 rounded cursor-pointer border border-ink/20"
                                      />
                                      <span className="font-mono text-[10px] text-ink/70">{vr.hex || '#1C1B29'}</span>
                                    </div>
                                  </div>

                                  {/* Price */}
                                  <div className="sm:col-span-2">
                                    <label className="block text-[10px] font-semibold text-ink/60 mb-0.5">Selling Price (₹) *</label>
                                    <input
                                      type="number"
                                      required
                                      min="1"
                                      value={vr.price}
                                      onChange={e => handleUpdateVariant(vr.id, 'price', e.target.value)}
                                      placeholder="1499"
                                      className="w-full text-xs font-bold"
                                    />
                                  </div>

                                  {/* MRP */}
                                  <div className="sm:col-span-2">
                                    <label className="block text-[10px] font-semibold text-ink/60 mb-0.5">MRP (₹)</label>
                                    <input
                                      type="number"
                                      min="1"
                                      value={vr.mrp}
                                      onChange={e => handleUpdateVariant(vr.id, 'mrp', e.target.value)}
                                      placeholder="2499"
                                      className="w-full text-xs"
                                    />
                                  </div>

                                  {/* Stock */}
                                  <div className="sm:col-span-2">
                                    <label className="block text-[10px] font-semibold text-ink/60 mb-0.5">Inventory Stock</label>
                                    <input
                                      type="number"
                                      min="0"
                                      value={vr.stock}
                                      onChange={e => handleUpdateVariant(vr.id, 'stock', e.target.value)}
                                      placeholder="50"
                                      className="w-full text-xs font-bold text-emerald-800"
                                    />
                                  </div>

                                  {/* Delete Variant */}
                                  <div className="sm:col-span-1 flex justify-end pt-3">
                                    <button
                                      type="button"
                                      disabled={formVariants.length <= 1}
                                      onClick={() => handleRemoveVariant(vr.id)}
                                      className={`p-1.5 rounded-lg border text-xs transition ${
                                        formVariants.length <= 1
                                          ? 'opacity-30 cursor-not-allowed border-ink/10 text-ink/40'
                                          : 'border-rose-200 text-rose-600 hover:bg-rose-50'
                                      }`}
                                      title={formVariants.length <= 1 ? 'Minimum 1 variant required' : 'Delete variant'}
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>

                                {/* Variant Photo & SKU Row */}
                                <div className="grid sm:grid-cols-3 gap-2.5 pt-1 border-t border-ink/5 items-center">
                                  <div>
                                    <span className="text-[10px] font-semibold text-ink/60">SKU Code: </span>
                                    <span className="font-mono text-[10px] font-bold text-ink">{vr.sku}</span>
                                    {disc > 0 && (
                                      <span className="ml-2 px-1.5 py-0.2 rounded text-[9px] font-bold bg-emerald-100 text-emerald-800">
                                        {disc}% OFF
                                      </span>
                                    )}
                                  </div>
                                  <div className="sm:col-span-2 flex items-center gap-2">
                                    <label className="text-[10px] font-semibold text-ink/60 whitespace-nowrap">Assigned Photo:</label>
                                    <select
                                      value={vr.photo || ''}
                                      onChange={e => handleUpdateVariant(vr.id, 'photo', e.target.value)}
                                      className="flex-1 text-[11px] py-1"
                                    >
                                      <option value="">Default (Cover Image)</option>
                                      {formImages.map((imgSrc, imgI) => (
                                        <option key={imgI} value={imgSrc}>
                                          Image {imgI + 1} {imgI === 0 ? '(Cover)' : ''} - {imgSrc.slice(0, 32)}...
                                        </option>
                                      ))}
                                    </select>
                                    {vr.photo && (
                                      <img
                                        src={vr.photo}
                                        alt="Thumbnail"
                                        className="w-6 h-6 rounded object-cover border border-ink/20"
                                        onError={e => { e.currentTarget.src = FB; }}
                                      />
                                    )}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Section 4: Actions */}
                      <div className="flex items-center justify-between pt-4 border-t border-ink/10">
                        <button
                          type="button"
                          onClick={() => setEditingProduct(null)}
                          className="px-4 py-2 rounded-xl border border-ink/20 font-bold hover:bg-bone text-ink transition text-xs"
                        >
                          Cancel &amp; Discard
                        </button>
                        <button
                          type="submit"
                          disabled={isSavingProduct}
                          className="px-6 py-2.5 rounded-xl bg-ink text-bone font-bold hover:bg-ink/90 transition shadow-md flex items-center gap-2 text-xs"
                        >
                          {isSavingProduct ? (
                            <>
                              <span className="animate-spin text-brass">●</span>
                              <span>Saving Product...</span>
                            </>
                          ) : (
                            <span>{editingProduct.id ? 'Save Changes' : 'Publish Product to Storefront'}</span>
                          )}
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Products Table */}
                  <div className="bg-white rounded-xl border border-ink/10 overflow-x-auto shadow-sm">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-ink text-bone">
                        <tr>
                          <th className="p-3">Product & Variants</th>
                          <th className="p-3">Category</th>
                          <th className="p-3">Price Range</th>
                          <th className="p-3">Sold</th>
                          <th className="p-3">Inventory Stock</th>
                          <th className="p-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-ink/10">
                        {products
                          .filter(p => !adminSearch || (p.title + p.cat).toLowerCase().includes(adminSearch.toLowerCase()))
                          .slice(0, 40)
                          .map(p => {
                            const totStock = (p.v || []).reduce((s, v) => s + (v.stock || 0), 0);
                            const hasLowStock = (p.v || []).some(v => (v.stock || 0) <= 10);
                            const isOutOfStock = totStock === 0;

                            const realProductSold = orders.reduce((s, o) => {
                              const match = (o.items || []).filter(it => 
                                it.pid === p.id || 
                                it.title?.toLowerCase() === p.title?.toLowerCase() ||
                                (it.sku && p.v?.some(v => v.sku === it.sku))
                              );
                              return s + match.reduce((is, it) => is + Number(it.qty || it.q || 1), 0);
                            }, 0);

                            return (
                              <tr key={p.id} className="hover:bg-amber-50/60 transition-colors">
                                <td className="p-3">
                                  <span className="font-semibold block">{p.title}</span>
                                  <span className="text-ink/60 text-[11px]">
                                    {(p.v || []).map(v => `${v.color} (${v.stock})`).join(' · ')}
                                  </span>
                                </td>
                                <td className="p-3">{p.cat}</td>
                                <td className="p-3 font-medium">{(p.v || []).map(v => inr(v.price)).join(' / ')}</td>
                                <td className="p-3 font-bold text-brass">{realProductSold}</td>
                                <td className="p-3">
                                  <span className={`inline-block px-2 py-0.5 rounded font-bold text-[11px] ${
                                    isOutOfStock
                                      ? 'bg-rose-100 text-rose-800'
                                      : hasLowStock
                                      ? 'bg-amber-100 text-amber-800'
                                      : 'bg-emerald-50 text-emerald-800'
                                  }`}>
                                    {totStock} in stock
                                  </span>
                                </td>
                                <td className="p-3 text-right space-x-3">
                                  <button
                                    onClick={() => openEditProductModal(p)}
                                    className="text-brass font-bold hover:underline"
                                  >
                                    Edit
                                  </button>
                                  <button
                                    onClick={async () => {
                                      if (adminRole === 'VIEWER_ADMIN') {
                                        return showToast('Action restricted: Read-only Viewer Admin cannot delete products. Super Admin access required.', true);
                                      }
                                      if (confirm(`Delete "${p.title}" from catalog?`)) {
                                        setProducts(products.filter(x => x.id !== p.id));
                                        showToast('Product removed');
                                        try {
                                          await fetch(`/api/admin/products/${p.id}`, {
                                            method: 'DELETE',
                                            headers: { 'x-admin-role': adminRole }
                                          });
                                        } catch {}
                                      }
                                    }}
                                    className="text-rose-600 font-bold hover:underline"
                                  >
                                    Delete
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Tab 4: Categories */}
              {adminTab === 'categories' && (
                <div className="space-y-5">
                  {/* Executive Header & Stats */}
                  <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-ink/10 shadow-sm">
                    <div>
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-brass/20 text-brass text-[10px] font-extrabold uppercase tracking-wider mb-1">
                        <Tag className="w-3 h-3" /> Catalog Taxonomy
                      </div>
                      <h3 className="serif text-xl font-bold text-ink">Product Categories</h3>
                      <p className="text-xs text-ink/60 mt-0.5">
                        {categories.length} active categories · {products.length} catalog items linked
                      </p>
                    </div>
                    <button
                      onClick={() => setEditingCategory({})}
                      className="px-5 py-2.5 rounded-xl bg-ink text-bone hover:bg-brass hover:text-ink font-bold text-xs shadow-md transition flex items-center gap-2"
                    >
                      <span className="text-gold">+</span>
                      <span>Add New Category</span>
                    </button>
                  </div>

                  {/* Add / Edit Category Form */}
                  {editingCategory && (
                    <form
                      onSubmit={async e => {
                        e.preventDefault();
                        const fd = new FormData(e.currentTarget);
                        const name = fd.get('name').trim();
                        const hsn = fd.get('hsn').trim();
                        if (editingCategory.old) {
                          setCategories(categories.map(c => c.name === editingCategory.old ? { name, hsn } : c));
                        } else {
                          setCategories([...categories, { name, hsn }]);
                        }
                        const isEdit = Boolean(editingCategory.old);
                        const oldCatName = editingCategory.old;
                        setEditingCategory(null);
                        showToast('Category saved successfully');

                        try {
                          const endpoint = isEdit ? `/api/admin/categories/${encodeURIComponent(oldCatName)}` : '/api/admin/categories';
                          const method = isEdit ? 'PUT' : 'POST';
                          await fetch(endpoint, {
                            method,
                            headers: {
                              'Content-Type': 'application/json',
                              'x-admin-role': adminRole
                            },
                            body: JSON.stringify({ name, hsn })
                          });
                          fetch('/api/catalog/categories')
                            .then(r => r.json())
                            .then(res => { if (res.success && res.data) setCategories(res.data); })
                            .catch(() => {});
                        } catch (err) {
                          console.warn('Category sync error:', err);
                        }
                      }}
                      className="bg-white p-6 rounded-2xl border-2 border-brass/50 shadow-lg space-y-4 animate-in fade-in duration-200"
                    >
                      <div className="flex items-center justify-between pb-3 border-b border-ink/10">
                        <b className="text-sm text-ink flex items-center gap-2">
                          <Tag className="w-4 h-4 text-brass" /> {editingCategory.old ? `Edit Category: ${editingCategory.old}` : 'Create New Collection Category'}
                        </b>
                        <span className="text-[10px] text-ink/50 uppercase tracking-wider">HSN &amp; Taxonomy</span>
                      </div>

                      <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[11px] font-bold text-ink/80 mb-1.5">
                            Category Display Name <span className="text-rose-600">*</span>
                          </label>
                          <input
                            required
                            name="name"
                            defaultValue={editingCategory.old || ''}
                            placeholder="e.g. Leather Wallets, Silk Ties, Oxford Shoes"
                            className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-ink/20 focus:border-brass focus:ring-1 focus:ring-brass"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-ink/80 mb-1.5">
                            HSN Code (GST Classification) <span className="text-rose-600">*</span>
                          </label>
                          <input
                            required
                            name="hsn"
                            defaultValue={categories.find(c => c.name === editingCategory.old)?.hsn || ''}
                            placeholder="e.g. 42023120, 62151000, 64035990"
                            className="w-full text-xs font-mono px-3.5 py-2.5 rounded-xl border border-ink/20 focus:border-brass focus:ring-1 focus:ring-brass"
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-ink/10">
                        <button
                          type="button"
                          onClick={() => setEditingCategory(null)}
                          className="px-4 py-2 rounded-xl border border-ink/20 font-bold hover:bg-bone text-xs"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-6 py-2 rounded-xl bg-ink text-bone font-bold text-xs hover:bg-brass hover:text-ink shadow-md transition"
                        >
                          Save Category
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Categories Grid */}
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {categories.map(c => {
                      const count = products.filter(p => p.cat === c.name).length;
                      return (
                        <div
                          key={c.name}
                          className="bg-white p-5 rounded-2xl border border-ink/10 shadow-sm hover:shadow-md hover:scale-[1.02] hover:bg-amber-50/20 hover:border-brass/60 transition-all duration-200 flex flex-col justify-between space-y-4 group cursor-pointer"
                        >
                          <div className="space-y-2">
                            <div className="flex items-start justify-between gap-2">
                              <h4 className="font-bold text-sm text-ink group-hover:text-brass transition">
                                {c.name}
                              </h4>
                              <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-full bg-bone text-ink/70 border border-ink/10 shrink-0">
                                HSN {c.hsn || '—'}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-[10px] font-bold">
                                {count} {count === 1 ? 'Product' : 'Products'} Active
                              </span>
                            </div>
                          </div>

                          <div className="pt-3 border-t border-ink/10 flex items-center justify-between text-xs">
                            <button
                              onClick={() => {
                                if (adminRole === 'VIEWER_ADMIN') {
                                  return showToast('Action restricted: Read-only Viewer Admin cannot edit categories. Super Admin access required.', true);
                                }
                                setEditingCategory({ old: c.name });
                              }}
                              className="px-3 py-1.5 rounded-lg border border-brass/40 text-brass font-bold hover:bg-brass hover:text-ink transition text-[11px]"
                            >
                              Edit / Rename
                            </button>
                            <button
                              onClick={async () => {
                                if (adminRole === 'VIEWER_ADMIN') {
                                  return showToast('Action restricted: Read-only Viewer Admin cannot delete categories. Super Admin access required.', true);
                                }
                                if (products.some(p => p.cat === c.name)) {
                                  return showToast(`Cannot delete: ${count} products are currently linked to ${c.name}. Move or delete products first.`, true);
                                }
                                if (confirm(`Permanently delete category "${c.name}"?`)) {
                                  setCategories(categories.filter(x => x.name !== c.name));
                                  showToast(`Category "${c.name}" deleted.`);
                                  try {
                                    await fetch(`/api/admin/categories/${encodeURIComponent(c.name)}`, {
                                      method: 'DELETE',
                                      headers: { 'x-admin-role': adminRole }
                                    });
                                    fetch('/api/catalog/categories')
                                      .then(r => r.json())
                                      .then(res => { if (res.success && res.data) setCategories(res.data); })
                                      .catch(() => {});
                                  } catch (err) {
                                    console.warn('Category delete error:', err);
                                  }
                                }
                              }}
                              className="px-3 py-1.5 rounded-lg border border-rose-200 text-rose-600 font-bold hover:bg-rose-50 transition text-[11px]"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Tab 5: Users */}
              {adminTab === 'users' && (() => {
                const filteredUsers = users.filter(u => {
                  if (!adminUserSearch) return true;
                  const s = adminUserSearch.toLowerCase();
                  return (
                    (u.name || '').toLowerCase().includes(s) ||
                    (u.email || '').toLowerCase().includes(s) ||
                    (u.mobile || '').includes(s)
                  );
                });

                return (
                  <div className="space-y-4">
                    <div className="flex flex-wrap justify-between items-center gap-3 bg-white p-4 rounded-xl border border-ink/10 shadow-sm">
                      <div>
                        <b className="text-sm">Registered Customers</b>
                        <p className="text-xs text-ink/60 mt-0.5">
                          {users.length} registered users · {users.filter(u => u.banned).length} banned
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          value={adminUserSearch}
                          onChange={e => setAdminUserSearch(e.target.value)}
                          placeholder="Search name, phone, email..."
                          className="text-xs w-64 max-w-full font-medium"
                        />
                        <button
                          onClick={() => {
                            refreshLiveUsers();
                            showToast('Users directory refreshed');
                          }}
                          className="px-3 py-1.5 rounded-lg border border-ink/20 text-xs font-bold hover:bg-bone transition inline-flex items-center gap-1.5"
                        >
                          <RefreshCw className="w-3.5 h-3.5" /> Refresh
                        </button>
                      </div>
                    </div>

                    <div className="w-full min-w-0 overflow-x-auto bg-white rounded-xl border border-ink/10 shadow-sm">
                      <table className="w-full min-w-[720px] text-left text-xs">
                        <thead className="bg-bone text-ink border-b border-brass/30">
                          <tr>
                            <th className="p-3">Customer Name</th>
                            <th className="p-3">Gender</th>
                            <th className="p-3">Age</th>
                            <th className="p-3">Mobile Number</th>
                            <th className="p-3">Email Address</th>
                            <th className="p-3">Aura Wallet</th>
                            <th className="p-3">Joined</th>
                            <th className="p-3">Status</th>
                            <th className="p-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-ink/10">
                          {filteredUsers.length ? filteredUsers.map(u => (
                            <tr key={u.mobile} className={`hover:bg-amber-50/50 transition-colors ${u.banned ? 'bg-rose-50/60' : ''}`}>
                              <td className="p-3 font-semibold text-ink">{u.name}</td>
                              <td className="p-3 text-ink/80">
                                <span className="px-2 py-0.5 rounded-full bg-bone border border-brass/25 text-[10px] font-semibold">
                                  {u.gender || 'Not set'}
                                </span>
                              </td>
                              <td className="p-3 text-ink/80">{u.age || 25}</td>
                              <td className="p-3 font-mono text-ink/80 whitespace-nowrap">+91 {u.mobile.replace(/[^0-9]/g, '').slice(-10)}</td>
                              <td className="p-3 text-ink/70 break-all">{u.email || '—'}</td>
                              <td className="p-3 whitespace-nowrap">
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-950 border border-amber-300">
                                  <AuraMark className="w-3 h-3 text-amber-600" />
                                  <span>{(u.points !== undefined ? u.points : 500).toLocaleString('en-IN')} Pts</span>
                                </span>
                              </td>
                              <td className="p-3 text-ink/60 whitespace-nowrap">{u.at || '23/11/2026'}</td>
                              <td className="p-3 whitespace-nowrap">
                                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                  u.banned ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'
                                }`}>
                                  {u.banned ? 'BANNED' : 'Active'}
                                </span>
                              </td>
                              <td className="p-3 text-right space-x-2.5 whitespace-nowrap">
                                <button
                                  onClick={() => {
                                    setAdminTab('orders');
                                    setAdminSubTopic('ALL');
                                    setAdminOrderFilter('ALL');
                                    setAdminOrderSearch(u.mobile.replace(/[^0-9]/g, '').slice(-10));
                                  }}
                                  className="font-bold text-ink hover:text-brass hover:underline cursor-pointer"
                                  title="View customer's orders"
                                >
                                  <span className="inline-flex items-center gap-1"><Package className="w-3 h-3" /> Orders</span>
                                </button>
                                <button
                                  onClick={() => {
                                    setAdminTab('wallets');
                                    setAdminWalletSearch(u.mobile.replace(/[^0-9]/g, '').slice(-10));
                                  }}
                                  className="font-bold text-amber-800 hover:text-amber-950 hover:underline cursor-pointer"
                                  title="Open customer's wallet passbook"
                                >
                                  <span className="inline-flex items-center gap-1"><Wallet className="w-3 h-3" /> Wallet</span>
                                </button>
                                <button
                                  onClick={async () => {
                                    if (adminRole === 'VIEWER_ADMIN') {
                                      return showToast('Action restricted: Read-only Viewer Admin cannot ban/unban users. Super Admin access required.', true);
                                    }
                                    const nextBan = !u.banned;
                                    try {
                                      await fetch(`/api/admin/users/${u.mobile}/ban`, {
                                        method: 'PATCH',
                                        headers: {
                                          'Content-Type': 'application/json',
                                          'x-admin-role': adminRole
                                        },
                                        body: JSON.stringify({ banned: nextBan })
                                      });
                                    } catch {}
                                    setUsers(users.map(x => x.mobile === u.mobile ? { ...x, banned: nextBan } : x));
                                    if (nextBan && currentUser?.mobile === u.mobile) setCurrentUser(null);
                                    showToast(nextBan ? `User ${u.name} banned` : `User ${u.name} unbanned`);
                                  }}
                                  className={`font-bold ${u.banned ? 'text-emerald-700 hover:underline' : 'text-amber-700 hover:underline'}`}
                                >
                                  {u.banned ? 'Unban' : 'Ban'}
                                </button>
                                <button
                                  onClick={() => {
                                    if (adminRole === 'VIEWER_ADMIN') {
                                      return showToast('Action restricted: Read-only Viewer Admin cannot delete users. Super Admin access required.', true);
                                    }
                                    setUserDeleteModalUser(u);
                                  }}
                                  className="text-rose-600 font-bold hover:underline cursor-pointer"
                                  title="Delete user, cascade orders/reviews & settle aura points"
                                >
                                  Delete
                                </button>
                              </td>
                            </tr>
                          )) : (
                            <tr>
                              <td colSpan="8" className="p-8 text-center text-ink/60">
                                No users found matching criteria.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                );
              })()}

              {/* Tab: Customer Wallets & Aura Loyalty Management */}
              {adminTab === 'wallets' && (() => {
                const totalPoints = users.reduce((acc, u) => acc + (u.points !== undefined ? Number(u.points) : 500), 0);
                const activeHolders = users.filter(u => !u.banned).length;
                const avgPoints = Math.round(totalPoints / (users.length || 1));
                const platinumCount = users.filter(u => (u.points || 500) >= 2000).length;

                const filteredWallets = users.filter(u => {
                  const pts = u.points !== undefined ? Number(u.points) : 500;
                  if (adminWalletTierFilter === 'PLATINUM' && pts < 2000) return false;
                  if (adminWalletTierFilter === 'GOLD' && (pts < 1000 || pts >= 2000)) return false;
                  if (adminWalletTierFilter === 'SILVER' && pts >= 1000) return false;
                  if (!adminWalletSearch) return true;
                  const s = adminWalletSearch.toLowerCase();
                  return (
                    (u.name || '').toLowerCase().includes(s) ||
                    (u.email || '').toLowerCase().includes(s) ||
                    (u.mobile || '').includes(s)
                  );
                });

                return (
                  <div className="space-y-5">
                    {/* Executive Header & KPI Cards */}
                    <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-5 rounded-2xl border border-ink/10 shadow-sm">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="p-2 rounded-xl bg-amber-500/15 text-amber-900 inline-flex items-center justify-center"><Wallet className="w-5 h-5" /></span>
                          <h2 className="serif text-xl font-bold text-ink">Aura Wallets &amp; Customer Loyalty Registry</h2>
                        </div>
                        <p className="text-xs text-ink/60 mt-1">
                          Live real-time visibility into every customer's Aura credit balance, passbook value, and loyalty tier status.
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            refreshLiveUsers();
                            showToast('Aura Wallets synchronized with database');
                          }}
                          className="px-3.5 py-2 rounded-xl bg-white border border-ink/20 text-xs font-bold hover:bg-bone hover:border-brass/40 transition flex items-center gap-1.5 shadow-2xs cursor-pointer hover:scale-[1.02]"
                        >
                          <RefreshCw className="w-3.5 h-3.5" /> Sync Wallets
                        </button>
                      </div>
                    </div>

                    {/* 4 Stat Overview Cards with subtle hover scaling */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                      <div className="p-4 rounded-2xl bg-white border border-ink/10 shadow-2xs hover:border-brass/50 hover:bg-amber-50/20 hover:scale-[1.02] transition-all duration-200">
                        <span className="text-[10px] uppercase font-bold text-ink/50 tracking-wider block">Total Points Issued</span>
                        <div className="text-2xl font-black text-amber-900 mt-1 flex items-center gap-1.5">
                          <AuraMark className="w-4 h-4 text-amber-600" />
                          <span>{totalPoints.toLocaleString('en-IN')}</span>
                          <span className="text-xs font-normal text-ink/50">Pts</span>
                        </div>
                        <span className="text-[10px] text-emerald-700 font-semibold mt-1 inline-flex items-center gap-1"><Check className="w-3 h-3" /> 100% Guaranteed Reserve</span>
                      </div>

                      <div className="p-4 rounded-2xl bg-white border border-ink/10 shadow-2xs hover:border-brass/50 hover:bg-amber-50/20 hover:scale-[1.02] transition-all duration-200">
                        <span className="text-[10px] uppercase font-bold text-ink/50 tracking-wider block">Total Passbook Value</span>
                        <div className="text-2xl font-black text-ink mt-1">
                          {inr(totalPoints)}
                        </div>
                        <span className="text-[10px] text-ink/50 mt-1 block">Fixed Rate: 1 Pt = ₹1.00</span>
                      </div>

                      <div className="p-4 rounded-2xl bg-white border border-ink/10 shadow-2xs hover:border-brass/50 hover:bg-amber-50/20 hover:scale-[1.02] transition-all duration-200">
                        <span className="text-[10px] uppercase font-bold text-ink/50 tracking-wider block">Active Wallet Holders</span>
                        <div className="text-2xl font-black text-ink mt-1">
                          {activeHolders} <span className="text-xs font-normal text-ink/50">/ {users.length} Users</span>
                        </div>
                        <span className="text-[10px] text-brass font-semibold mt-1 inline-flex items-center gap-1"><Star className="w-3 h-3 fill-brass" /> {platinumCount} VIP Tier Accounts</span>
                      </div>

                      <div className="p-4 rounded-2xl bg-white border border-ink/10 shadow-2xs hover:border-brass/50 hover:bg-amber-50/20 hover:scale-[1.02] transition-all duration-200">
                        <span className="text-[10px] uppercase font-bold text-ink/50 tracking-wider block">Avg Customer Balance</span>
                        <div className="text-2xl font-black text-amber-800 mt-1 flex items-center gap-1.5">
                          <AuraMark className="w-4 h-4 text-amber-600" /> {avgPoints.toLocaleString('en-IN')} <span className="text-xs font-normal text-ink/50">Pts</span>
                        </div>
                        <span className="text-[10px] text-ink/50 mt-1 block">Automatic 500 Pts on Signup</span>
                      </div>
                    </div>

                    {/* Filter and Search Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-ink/10 shadow-2xs">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] font-bold text-ink/50 mr-1">Filter Tier:</span>
                        {[
                          { key: 'ALL', label: `All (${users.length})`, hasMark: false },
                          { key: 'PLATINUM', label: 'Platinum (2,000+)', hasMark: true },
                          { key: 'GOLD', label: 'Gold (1,000–1,999)', hasMark: true },
                          { key: 'SILVER', label: 'Silver (<1,000)', hasMark: true }
                        ].map(flt => (
                          <button
                            key={flt.key}
                            onClick={() => setAdminWalletTierFilter(flt.key)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer hover:scale-[1.02] inline-flex items-center gap-1.5 ${
                              adminWalletTierFilter === flt.key
                                ? 'bg-ink text-bone font-bold shadow-xs'
                                : 'bg-bone text-ink/70 hover:bg-ink/10'
                            }`}
                          >
                            {flt.hasMark && <AuraMark className="w-3 h-3 text-brass" />}
                            <span>{flt.label}</span>
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center gap-2">
                        <input
                          value={adminWalletSearch}
                          onChange={e => setAdminWalletSearch(e.target.value)}
                          placeholder="Search customer, mobile (+91), email..."
                          className="px-3.5 py-1.5 rounded-xl border border-ink/20 text-xs w-64 max-w-full font-medium focus:border-brass outline-none"
                        />
                        {adminWalletSearch && (
                          <button
                            onClick={() => setAdminWalletSearch('')}
                            className="px-2.5 py-1 rounded-lg text-xs font-bold text-ink/50 hover:text-ink hover:bg-bone transition cursor-pointer inline-flex items-center justify-center"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Customer Wallets Registry Table */}
                    <div className="w-full min-w-0 overflow-x-auto bg-white rounded-2xl border border-ink/10 shadow-sm">
                      <table className="w-full min-w-[760px] text-left text-xs">
                        <thead className="bg-ink text-bone">
                          <tr>
                            <th className="p-3.5">Customer &amp; Profile</th>
                            <th className="p-3.5">Mobile Number</th>
                            <th className="p-3.5">Loyalty Tier</th>
                            <th className="p-3.5">Current Balance</th>
                            <th className="p-3.5">Passbook Value</th>
                            <th className="p-3.5">Status</th>
                            <th className="p-3.5 text-right">Wallet Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-ink/10">
                          {filteredWallets.length ? filteredWallets.map(u => {
                            const pts = u.points !== undefined ? Number(u.points) : 500;
                            const isPlatinum = pts >= 2000;
                            const isGold = pts >= 1000 && pts < 2000;
                            const tierBadge = isPlatinum
                              ? { label: 'Platinum VIP', cls: 'bg-purple-100 text-purple-900 border-purple-300' }
                              : isGold
                              ? { label: 'Gold Member', cls: 'bg-amber-100 text-amber-900 border-amber-300' }
                              : { label: 'Silver Member', cls: 'bg-bone text-ink/80 border-ink/20' };

                            return (
                              <tr
                                key={u.mobile}
                                className={`hover:bg-amber-50/50 transition-colors group ${u.banned ? 'bg-rose-50/50' : ''}`}
                              >
                                <td className="p-3.5">
                                  <div className="flex items-center gap-2.5">
                                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-amber-500/30 to-yellow-500/20 text-amber-900 font-black flex items-center justify-center text-xs shrink-0 border border-amber-300/40">
                                      {(u.name || 'U').charAt(0).toUpperCase()}
                                    </div>
                                    <div className="min-w-0">
                                      <b className="font-bold text-ink block text-xs group-hover:text-amber-900 transition">{u.name}</b>
                                      <span className="text-[10px] text-ink/50 truncate block">{u.email || 'No email registered'}</span>
                                    </div>
                                  </div>
                                </td>

                                <td className="p-3.5 font-mono text-ink/80 whitespace-nowrap">
                                  +91 {u.mobile.replace(/[^0-9]/g, '').slice(-10)}
                                </td>

                                <td className="p-3.5 whitespace-nowrap">
                                  <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${tierBadge.cls}`}>
                                    <AuraMark className="w-2.5 h-2.5" />
                                    <span>{tierBadge.label}</span>
                                  </span>
                                </td>

                                <td className="p-3.5 whitespace-nowrap">
                                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-xl text-xs font-black bg-gradient-to-r from-amber-500/20 to-yellow-500/10 text-amber-950 border border-amber-300 shadow-2xs">
                                    <AuraMark className="w-3 h-3 text-amber-600" />
                                    <span>{pts.toLocaleString('en-IN')} Pts</span>
                                  </span>
                                </td>

                                <td className="p-3.5 whitespace-nowrap">
                                  <b className="font-bold text-ink">{inr(pts)}</b>
                                  <span className="text-[10px] text-ink/50 block">Instant redeemable</span>
                                </td>

                                <td className="p-3.5 whitespace-nowrap">
                                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                    u.banned ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'
                                  }`}>
                                    {u.banned ? 'Banned' : 'Active'}
                                  </span>
                                </td>

                                <td className="p-3.5 text-right space-x-2 whitespace-nowrap">
                                  <button
                                    onClick={() => {
                                      if (adminRole === 'VIEWER_ADMIN') {
                                        return showToast('Action restricted: Read-only Viewer Admin cannot adjust wallets. Super Admin access required.', true);
                                      }
                                      setAdminWalletAdjustModal(u);
                                      setAdjustPointsType('CREDIT');
                                      setAdjustPointsAmount('250');
                                      setAdjustPointsReason('VIP Loyalty Goodwill Credit');
                                    }}
                                    className="px-2.5 py-1 rounded-lg bg-emerald-700 text-white font-bold text-[11px] hover:bg-emerald-800 transition shadow-2xs cursor-pointer hover:scale-105"
                                  >
                                    + Credit
                                  </button>
                                  <button
                                    onClick={() => {
                                      if (adminRole === 'VIEWER_ADMIN') {
                                        return showToast('Action restricted: Read-only Viewer Admin cannot adjust wallets. Super Admin access required.', true);
                                      }
                                      setAdminWalletAdjustModal(u);
                                      setAdjustPointsType('DEBIT');
                                      setAdjustPointsAmount('100');
                                      setAdjustPointsReason('Admin Correction');
                                    }}
                                    className="px-2.5 py-1 rounded-lg bg-white border border-rose-300 text-rose-700 font-bold text-[11px] hover:bg-rose-50 transition shadow-2xs cursor-pointer hover:scale-105"
                                  >
                                    − Debit
                                  </button>
                                </td>
                              </tr>
                            );
                          }) : (
                            <tr>
                              <td colSpan="7" className="p-10 text-center text-ink/60">
                                No customer wallets match your search filter.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                );
              })()}

              {/* Tab 6: Coupons */}
              {adminTab === 'coupons' && (
                <div className="space-y-5">
                  {/* Executive Header & Stats */}
                  <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-ink/10 shadow-sm">
                    <div>
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-brass/20 text-brass text-[10px] font-extrabold uppercase tracking-wider mb-1">
                        <Ticket className="w-3 h-3" /> Promotional Campaigns
                      </div>
                      <h3 className="serif text-xl font-bold text-ink">Discount Coupons &amp; Vouchers</h3>
                      <p className="text-xs text-ink/60 mt-0.5">
                        {coupons.filter(c => c.on).length} active campaigns · {coupons.filter(c => !c.on).length} paused
                      </p>
                    </div>
                    <button
                      onClick={() => setEditingCoupon({})}
                      className="px-5 py-2.5 rounded-xl bg-ink text-bone hover:bg-brass hover:text-ink font-bold text-xs shadow-md transition flex items-center gap-2"
                    >
                      <span className="text-gold">+</span>
                      <span>Create New Voucher</span>
                    </button>
                  </div>

                  {/* Add / Edit Coupon Form */}
                  {editingCoupon && (
                    <form
                      onSubmit={async e => {
                        e.preventDefault();
                        const fd = new FormData(e.currentTarget);
                        const code = fd.get('code').trim().toUpperCase();
                        const val = +fd.get('val');
                        const nc = {
                          code,
                          type: fd.get('type'),
                          val,
                          max: fd.get('type') === 'P' ? (+fd.get('max') || 1000000) : val,
                          min: +fd.get('min') || 0,
                          on: !!fd.get('on')
                        };

                        const isEdit = Boolean(editingCoupon.old);
                        const oldCouponCode = editingCoupon.old;

                        if (isEdit) {
                          setCoupons(coupons.map(c => c.code === oldCouponCode ? nc : c));
                        } else {
                          setCoupons([...coupons.filter(c => c.code !== code), nc]);
                        }
                        setEditingCoupon(null);
                        showToast(`Coupon ${code} saved successfully`);

                        try {
                          const endpoint = isEdit ? `/api/admin/coupons/${encodeURIComponent(oldCouponCode)}` : '/api/admin/coupons';
                          const method = isEdit ? 'PUT' : 'POST';
                          await fetch(endpoint, {
                            method,
                            headers: {
                              'Content-Type': 'application/json',
                              'x-admin-role': adminRole
                            },
                            body: JSON.stringify(nc)
                          });
                          refreshLiveCoupons(true);
                        } catch (err) {
                          console.warn('Coupon sync error:', err);
                        }
                      }}
                      className="bg-white p-6 rounded-2xl border-2 border-brass/50 shadow-lg space-y-4 animate-in fade-in duration-200"
                    >
                      <div className="flex items-center justify-between pb-3 border-b border-ink/10">
                        <b className="text-sm text-ink flex items-center gap-2">
                          <Ticket className="w-4 h-4 text-brass" /> {editingCoupon.old ? `Edit Voucher: ${editingCoupon.old}` : 'Configure New Promotional Voucher'}
                        </b>
                        <span className="text-[10px] text-ink/50 uppercase tracking-wider">Promotions Engine</span>
                      </div>

                      <div className="grid sm:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-[11px] font-bold text-ink/80 mb-1.5">
                            Voucher Code <span className="text-rose-600">*</span>
                          </label>
                          <input
                            required
                            name="code"
                            defaultValue={editingCoupon.old || ''}
                            placeholder="e.g. LUXURY20, ELEVATE500"
                            className="w-full text-xs font-mono font-bold uppercase tracking-wider px-3.5 py-2.5 rounded-xl border border-ink/20 focus:border-brass focus:ring-1 focus:ring-brass"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-ink/80 mb-1.5">
                            Discount Mechanism <span className="text-rose-600">*</span>
                          </label>
                          <select
                            name="type"
                            defaultValue={editingCoupon.old ? coupons.find(c => c.code === editingCoupon.old)?.type : 'P'}
                            className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-ink/20 focus:border-brass focus:ring-1 focus:ring-brass cursor-pointer"
                          >
                            <option value="P">Percentage Discount (% Off)</option>
                            <option value="F">Flat Rupee Amount (₹ Flat Off)</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-ink/80 mb-1.5">
                            Discount Rate / Amount <span className="text-rose-600">*</span>
                          </label>
                          <input
                            required
                            type="number"
                            min="1"
                            name="val"
                            defaultValue={editingCoupon.old ? coupons.find(c => c.code === editingCoupon.old)?.val : 15}
                            placeholder="e.g. 15 (for 15%) or 200 (for ₹200)"
                            className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-ink/20 focus:border-brass focus:ring-1 focus:ring-brass"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-ink/80 mb-1.5">
                            Maximum ₹ Discount Cap
                          </label>
                          <input
                            type="number"
                            min="0"
                            name="max"
                            defaultValue={editingCoupon.old ? coupons.find(c => c.code === editingCoupon.old)?.max : 500}
                            placeholder="e.g. 500 (Max discount allowed)"
                            className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-ink/20 focus:border-brass focus:ring-1 focus:ring-brass"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-ink/80 mb-1.5">
                            Minimum Order Value (₹)
                          </label>
                          <input
                            type="number"
                            min="0"
                            name="min"
                            defaultValue={editingCoupon.old ? coupons.find(c => c.code === editingCoupon.old)?.min : 500}
                            placeholder="e.g. 500 (Minimum cart subtotal)"
                            className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-ink/20 focus:border-brass focus:ring-1 focus:ring-brass"
                          />
                        </div>

                        <div className="flex items-center pt-6">
                          <label className="flex items-center gap-2 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              name="on"
                              defaultChecked={editingCoupon.old ? coupons.find(c => c.code === editingCoupon.old)?.on : true}
                              className="w-4 h-4 text-brass focus:ring-brass rounded"
                            />
                            <span className="text-xs font-bold text-ink">Campaign Active &amp; Published</span>
                          </label>
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-ink/10">
                        <button
                          type="button"
                          onClick={() => setEditingCoupon(null)}
                          className="px-4 py-2 rounded-xl border border-ink/20 font-bold hover:bg-bone text-xs"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-6 py-2 rounded-xl bg-ink text-bone font-bold text-xs hover:bg-brass hover:text-ink shadow-md transition"
                        >
                          Save Voucher
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Luxury Voucher Cards Grid */}
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {coupons.map((c, idx) => (
                      <div
                        key={c.code}
                        className={`bg-white rounded-2xl border p-5 shadow-sm transition hover:shadow-md hover:scale-[1.02] hover:border-brass/70 flex flex-col justify-between space-y-4 relative overflow-hidden ${
                          c.on ? 'border-brass/50 bg-gradient-to-b from-amber-50/20 to-white' : 'border-ink/10 opacity-75'
                        }`}
                      >
                        {/* Perforated edge indicator */}
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-base font-extrabold tracking-wider bg-ink text-gold px-2.5 py-1 rounded-lg">
                                {c.code}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  navigator.clipboard.writeText(c.code);
                                  showToast(`Copied voucher code ${c.code}`);
                                }}
                                className="text-ink/50 hover:text-ink text-xs inline-flex items-center"
                                title="Copy code"
                              >
                                <FileText className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <p className="font-bold text-sm text-ink mt-2">
                              {c.type === 'P' ? `${c.val}% OFF` : `${inr(c.val)} FLAT OFF`}
                              {c.type === 'P' && c.max && c.max < 1000000 ? ` (up to ${inr(c.max)})` : ''}
                            </p>
                            <p className="text-xs text-ink/60 mt-0.5">
                              Minimum order value: <b>{inr(c.min)}</b>
                            </p>
                          </div>

                          <button
                            onClick={async () => {
                              if (adminRole === 'VIEWER_ADMIN') {
                                return showToast('Action restricted: Read-only Viewer Admin cannot toggle coupons. Super Admin access required.', true);
                              }
                              setCoupons(coupons.map((x, i) => i === idx ? { ...x, on: !x.on } : x));
                              showToast(`Coupon ${c.code} ${!c.on ? 'activated' : 'paused'}`);
                              try {
                                await fetch(`/api/admin/coupons/${encodeURIComponent(c.code)}/toggle`, {
                                  method: 'PATCH',
                                  headers: { 'x-admin-role': adminRole }
                                });
                                refreshLiveCoupons(true);
                              } catch (err) {
                                console.warn('Coupon toggle error:', err);
                              }
                            }}
                            className={`px-3 py-1 rounded-full text-[10px] font-extrabold tracking-wider uppercase transition shadow-xs ${
                              c.on ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' : 'bg-gray-100 text-gray-600 border border-gray-300'
                            }`}
                          >
                            {c.on ? '● Active' : '○ Paused'}
                          </button>
                        </div>

                        {/* Perforated divider look */}
                        <div className="border-t border-dashed border-ink/20 pt-3 flex items-center justify-between text-xs">
                          <button
                            onClick={() => {
                              if (adminRole === 'VIEWER_ADMIN') {
                                return showToast('Action restricted: Read-only Viewer Admin cannot edit coupons. Super Admin access required.', true);
                              }
                              setEditingCoupon({ old: c.code });
                            }}
                            className="px-3 py-1.5 rounded-lg border border-brass/40 text-brass font-bold hover:bg-brass hover:text-ink transition text-[11px]"
                          >
                            Edit Voucher
                          </button>
                          <button
                            onClick={async () => {
                              if (adminRole === 'VIEWER_ADMIN') {
                                return showToast('Action restricted: Read-only Viewer Admin cannot delete coupons. Super Admin access required.', true);
                              }
                              if (confirm(`Delete coupon "${c.code}"?`)) {
                                setCoupons(coupons.filter(x => x.code !== c.code));
                                showToast(`Coupon "${c.code}" removed.`);
                                try {
                                  await fetch(`/api/admin/coupons/${encodeURIComponent(c.code)}`, {
                                    method: 'DELETE',
                                    headers: { 'x-admin-role': adminRole }
                                  });
                                  refreshLiveCoupons(true);
                                } catch (err) {
                                  console.warn('Coupon delete error:', err);
                                }
                              }
                            }}
                            className="px-3 py-1.5 rounded-lg border border-rose-200 text-rose-600 font-bold hover:bg-rose-50 transition text-[11px]"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tab 8: System Audit & Settlement Notifications */}
              {adminTab === 'notifications' && (
                <div className="space-y-5">
                  {/* Executive Header & Controls */}
                  <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-ink/10 shadow-sm">
                    <div>
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-brass/20 text-brass text-[10px] font-extrabold uppercase tracking-wider mb-1">
                        <Bell className="w-3 h-3" /> Audit &amp; Settlement System
                      </div>
                      <h3 className="serif text-xl font-bold text-ink">System Audit &amp; Settlement Notifications</h3>
                      <p className="text-xs text-ink/60 mt-0.5">
                        Audit log of customer account deletions, cascading order &amp; review purges, and Aura Points bank refund settlements.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          refreshLiveNotifications();
                          showToast('Notifications refreshed');
                        }}
                        className="px-3.5 py-2 rounded-xl border border-ink/20 text-xs font-bold hover:bg-bone transition flex items-center gap-1.5 cursor-pointer shadow-2xs"
                      >
                        <RefreshCw className="w-3.5 h-3.5" /> Refresh
                      </button>
                      {adminNotifications.length > 0 && (
                        <button
                          onClick={async () => {
                            if (adminRole === 'VIEWER_ADMIN') {
                              return showToast('Action restricted: Read-only Viewer Admin cannot clear notifications. Super Admin access required.', true);
                            }
                            if (confirm('Clear all audit and settlement notifications?')) {
                              try {
                                await fetch('/api/admin/notifications', {
                                  method: 'DELETE',
                                  headers: { 'x-admin-role': adminRole }
                                });
                              } catch {}
                              setAdminNotifications([]);
                              showToast('All notifications cleared');
                            }
                          }}
                          className="px-3.5 py-2 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-bold transition cursor-pointer shadow-2xs inline-flex items-center gap-1.5"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Clear All
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Summary Metric Ribbon */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="bg-white p-4 rounded-xl border border-ink/10 shadow-2xs flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 flex items-center justify-center">
                        <Bell className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-[11px] font-bold text-ink/60 uppercase tracking-wider">Total Audit Logs</div>
                        <div className="text-lg font-bold text-ink">{adminNotifications.length}</div>
                      </div>
                    </div>
                    <div className="bg-white p-4 rounded-xl border border-ink/10 shadow-2xs flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center justify-center">
                        <Wallet className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-[11px] font-bold text-ink/60 uppercase tracking-wider">Aura Points Refunded</div>
                        <div className="text-lg font-bold text-emerald-800">
                          {adminNotifications.reduce((s, n) => s + (Number(n.auraPoints || n.refundAmount) || 0), 0).toLocaleString('en-IN')} Pts
                        </div>
                      </div>
                    </div>
                    <div className="bg-white p-4 rounded-xl border border-ink/10 shadow-2xs flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 text-blue-800 flex items-center justify-center">
                        <Landmark className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-[11px] font-bold text-ink/60 uppercase tracking-wider">Bank Credit Routing</div>
                        <div className="text-xs font-semibold text-ink/80 mt-0.5">Last Placed Order Source</div>
                      </div>
                    </div>
                  </div>

                  {/* Notification Feed */}
                  {adminNotifications.length === 0 ? (
                    <div className="bg-white rounded-2xl border border-ink/10 p-12 text-center shadow-sm">
                      <div className="w-14 h-14 mx-auto rounded-full bg-bone flex items-center justify-center text-ink/50 mb-3">
                        <Inbox className="w-7 h-7" />
                      </div>
                      <h4 className="serif text-base font-bold text-ink">No System Notifications Yet</h4>
                      <p className="text-xs text-ink/60 max-w-md mx-auto mt-1">
                        When an admin deletes any user from the Customer Directory, their past orders and reviews will be permanently purged, and a bank refund credit notification for their remaining Aura points will be recorded here automatically.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3.5">
                      {adminNotifications.map(notif => (
                        <div
                          key={notif.id}
                          className="bg-white rounded-2xl border border-ink/10 p-5 shadow-sm hover:shadow-md transition space-y-4 hover:border-brass/40"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/5 pb-3">
                            <div className="flex items-center gap-2">
                              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-emerald-100 text-emerald-900 border border-emerald-300">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                                BANK REFUND QUEUED
                              </span>
                              <span className="text-xs font-mono text-ink/40">ID: {notif.id}</span>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="text-xs text-ink/50 font-medium">{notif.timestamp}</span>
                              <button
                                onClick={async () => {
                                  try {
                                    await fetch(`/api/admin/notifications/${notif.id}`, { method: 'DELETE' });
                                  } catch {}
                                  setAdminNotifications(prev => prev.filter(n => n.id !== notif.id));
                                  showToast('Notification dismissed');
                                }}
                                className="text-ink/40 hover:text-rose-600 transition text-xs font-bold p-1 cursor-pointer"
                                title="Dismiss notification"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          {/* Primary Required Settlement Announcement Banner */}
                          <div className="bg-gradient-to-r from-amber-50 to-amber-100/60 border border-amber-300/80 rounded-xl p-4 flex items-start gap-3">
                            <div className="w-8 h-8 rounded-full bg-amber-500/20 text-amber-900 flex items-center justify-center shrink-0 mt-0.5">
                              <Wallet className="w-4 h-4" />
                            </div>
                            <div>
                              <div className="text-xs font-bold text-amber-950 leading-relaxed">
                                {notif.message || 'User deleted, and the aura points will be credit to their bank of last order placed.'}
                              </div>
                              <p className="text-[11px] text-amber-900/80 mt-1">
                                Bank credit will be routed directly to the original payment source utilized in order <span className="font-mono font-bold text-amber-950">{notif.lastOrder || 'last order placed'}</span>.
                              </p>
                            </div>
                          </div>

                          {/* Metadata Audit Grid */}
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-bone/40 p-3.5 rounded-xl border border-ink/5 text-xs">
                            <div>
                              <span className="text-[10px] uppercase tracking-wider text-ink/50 font-bold block">Deleted Customer</span>
                              <span className="font-semibold text-ink">{notif.userName || 'Customer'}</span>
                              <span className="block text-[11px] font-mono text-ink/70">+91 {(notif.userMobile || '').replace(/[^0-9]/g, '').slice(-10)}</span>
                            </div>
                            <div>
                              <span className="text-[10px] uppercase tracking-wider text-ink/50 font-bold block">Aura Balance Refund</span>
                              <span className="font-extrabold text-amber-900 flex items-center gap-1">
                                <AuraMark className="w-3.5 h-3.5 text-amber-600" /> {Number(notif.auraPoints || notif.refundAmount || 0).toLocaleString('en-IN')} Pts (₹{Number(notif.refundAmount || notif.auraPoints || 0).toLocaleString('en-IN')})
                              </span>
                            </div>
                            <div>
                              <span className="text-[10px] uppercase tracking-wider text-ink/50 font-bold block">Bank Reference / ARN</span>
                              <span className="font-mono font-bold text-ink/80 text-[11px] break-all">{notif.arn || 'ARN-PENDING'}</span>
                            </div>
                            <div>
                              <span className="text-[10px] uppercase tracking-wider text-ink/50 font-bold block">Cascaded Records Purged</span>
                              <span className="font-semibold text-ink/80">
                                {notif.deletedOrdersCount || 0} Orders · {notif.deletedReviewsCount || 0} Reviews
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Tab 9: Administrative Governance & Staff Hierarchy (Super Admin Only) */}
              {adminTab === 'staff' && adminRole === 'SUPER_ADMIN' && (
                <div className="space-y-5">
                  {/* Executive Header & Controls */}
                  <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-ink/10 shadow-sm">
                    <div>
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-brass/20 text-brass text-[10px] font-extrabold uppercase tracking-wider mb-1">
                        <ShieldCheck className="w-3 h-3" /> Security &amp; Access Control
                      </div>
                      <h3 className="serif text-xl font-bold text-ink">Administrative Accounts &amp; Staff Hierarchy</h3>
                      <p className="text-xs text-ink/60 mt-0.5">
                        Manage Super Admin credentials, sub-admin staff accounts, passwords, and read-only access levels.
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        refreshStaffList();
                        showToast('Staff directory refreshed');
                      }}
                      className="px-3.5 py-2 rounded-xl border border-ink/20 text-xs font-bold hover:bg-bone transition flex items-center gap-1.5 cursor-pointer shadow-2xs"
                    >
                      <RefreshCw className="w-3.5 h-3.5" /> Refresh Directory
                    </button>
                  </div>

                  {/* Architecture & Password Management Guide */}
                  <div className="bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border border-gold/40 rounded-2xl p-5 space-y-3">
                    <div className="flex items-center gap-2">
                      <BookOpen className="w-5 h-5 text-brass" />
                      <h4 className="serif text-base font-bold text-ink">How Admin Passwords &amp; Roles are Managed</h4>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                      <div className="bg-white/80 p-3.5 rounded-xl border border-ink/10 space-y-1">
                        <b className="text-ink font-bold flex items-center gap-1.5">
                          <Crown className="w-4 h-4 text-brass" /> Super Admin (Master)
                        </b>
                        <p className="text-ink/70 leading-relaxed text-[11px]">
                          Super Admin holds unrestricted CRUD permissions (create/update/delete products, categories, coupons, purge users, adjust wallets, and manage staff). Master credential is set securely in the environment.
                        </p>
                      </div>
                      <div className="bg-white/80 p-3.5 rounded-xl border border-ink/10 space-y-1">
                        <b className="text-ink font-bold flex items-center gap-1.5">
                          <Eye className="w-4 h-4 text-ink/70" /> Staff Admin (Viewer)
                        </b>
                        <p className="text-ink/70 leading-relaxed text-[11px]">
                          Staff accounts can register via the Admin Portal. They have zero-trust Read-Only access across all 8 modules (Analytics, Orders, Catalog, Users, Wallets, Coupons, Notifications). All write/delete mutations are locked.
                        </p>
                      </div>
                      <div className="bg-white/80 p-3.5 rounded-xl border border-ink/10 space-y-1">
                        <b className="text-ink font-bold flex items-center gap-1.5">
                          <KeyRound className="w-4 h-4 text-brass" /> Password Management
                        </b>
                        <p className="text-ink/70 leading-relaxed text-[11px]">
                          Super Admin can reset any staff member's password using the "Reset Password" button below. Staff access can also be immediately revoked at any time.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Staff Table */}
                  <div className="bg-white rounded-2xl border border-ink/10 shadow-sm overflow-hidden">
                    <div className="p-4 border-b border-ink/10 flex items-center justify-between">
                      <b className="text-sm">Registered Administrators &amp; Staff ({staffList.length})</b>
                      <span className="text-xs text-ink/60">
                        {staffList.filter(s => s.role === 'SUPER_ADMIN').length} Super Admin · {staffList.filter(s => s.role !== 'SUPER_ADMIN').length} Staff Viewers
                      </span>
                    </div>

                    <div className="w-full overflow-x-auto">
                      <table className="w-full min-w-[700px] text-left text-xs">
                        <thead className="bg-ink text-bone font-bold">
                          <tr>
                            <th className="p-3">Administrator</th>
                            <th className="p-3">Username / Email</th>
                            <th className="p-3">Assigned Role</th>
                            <th className="p-3">Permissions Scope</th>
                            <th className="p-3">Status</th>
                            <th className="p-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-ink/10">
                          {staffList.map(st => (
                            <tr key={st.id} className="hover:bg-bone/40 transition">
                              <td className="p-3 font-semibold text-ink">
                                <div className="flex items-center gap-2">
                                  {st.role === 'SUPER_ADMIN' ? <Crown className="w-4 h-4 text-brass shrink-0" /> : <User className="w-4 h-4 text-ink/60 shrink-0" />}
                                  <span>{st.full_name || st.name || st.username}</span>
                                </div>
                              </td>
                              <td className="p-3 font-mono text-ink/80">
                                <div>@{st.username}</div>
                                {st.email && <div className="text-[10px] text-ink/50">{st.email}</div>}
                              </td>
                              <td className="p-3">
                                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                                  st.role === 'SUPER_ADMIN'
                                    ? 'bg-amber-100 text-amber-950 border border-amber-300'
                                    : 'bg-blue-100 text-blue-900 border border-blue-300'
                                }`}>
                                  {st.role === 'SUPER_ADMIN' ? 'Super Admin' : 'Staff Viewer'}
                                </span>
                              </td>
                              <td className="p-3 text-ink/70">
                                {st.role === 'SUPER_ADMIN' ? (
                                  <span className="font-bold text-emerald-800">Full CRUD (Read + Write + Delete)</span>
                                ) : (
                                  <span className="text-blue-800 font-medium">Read-Only (View All Modules)</span>
                                )}
                              </td>
                              <td className="p-3">
                                <span className="inline-flex items-center gap-1 text-emerald-700 font-bold text-[11px]">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Active
                                </span>
                              </td>
                              <td className="p-3 text-right whitespace-nowrap space-x-2">
                                {st.role === 'SUPER_ADMIN' ? (
                                  <span className="text-[10px] text-ink/40 font-mono italic">Primary Master Account</span>
                                ) : (
                                  <>
                                    <button
                                      onClick={() => {
                                        setStaffPasswordModalAdmin(st);
                                        setStaffNewPassInput('');
                                      }}
                                      className="px-2.5 py-1 rounded-lg border border-brass/50 text-brass hover:bg-brass hover:text-ink font-bold text-[11px] transition cursor-pointer inline-flex items-center gap-1"
                                    >
                                      <KeyRound className="w-3 h-3" /> Reset Password
                                    </button>
                                    <button
                                      onClick={async () => {
                                        if (confirm(`Revoke access for staff admin "${st.username}"?`)) {
                                          try {
                                            await fetch(`/api/admin/staff/${st.id}`, {
                                              method: 'DELETE',
                                              headers: { 'x-admin-role': adminRole }
                                            });
                                            showToast(`Access revoked for @${st.username}`);
                                            refreshStaffList();
                                          } catch {
                                            showToast('Error revoking staff access', true);
                                          }
                                        }
                                      }}
                                      className="px-2.5 py-1 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 font-bold text-[11px] transition cursor-pointer"
                                    >
                                      Revoke Access
                                    </button>
                                  </>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* Tab 10: Atelier Guestbook Feedbacks & Live Visitor Analytics (Super Admin Only) */}
              {adminTab === 'feedbacks' && adminRole === 'SUPER_ADMIN' && (
                <div className="space-y-6">
                  {/* Executive Header & Controls */}
                  <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-ink/10 shadow-sm">
                    <div>
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-brass/20 text-brass text-[10px] font-extrabold uppercase tracking-wider mb-1">
                        <MessageSquare className="w-3 h-3" /> Atelier Intelligence &amp; Customer Voice
                      </div>
                      <h3 className="serif text-xl font-bold text-ink">Guestbook Feedbacks &amp; Real-Time Visitor Analytics</h3>
                      <p className="text-xs text-ink/60 mt-0.5">
                        Real-time visitor footfall, customer ratings, structured bullet points, media attachments, and platform experience audits.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          fetchAdminFeedbacks();
                          fetchVisitorSessions();
                          showToast('Feedbacks and visitor data refreshed');
                        }}
                        className="px-3.5 py-2 rounded-xl border border-ink/20 text-xs font-bold hover:bg-bone transition flex items-center gap-1.5 cursor-pointer shadow-2xs"
                      >
                        <RefreshCw className="w-3.5 h-3.5" /> Refresh Feedbacks
                      </button>
                    </div>
                  </div>

                  {/* 1. Core Analytics Cards */}
                  <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5 sm:gap-4">
                    {/* Card 1: Total Lifetime Visitors */}
                    <div className="p-4 rounded-2xl bg-white border border-ink/10 shadow-xs flex flex-col justify-between">
                      <span className="text-[10px] uppercase tracking-wider font-extrabold text-ink/50 block">Lifetime Footfall</span>
                      <div className="my-1">
                        <span className="text-xl sm:text-2xl font-black text-ink font-mono block">
                          {(visitorCount.total || 1).toLocaleString('en-IN')}
                        </span>
                        <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-1 mt-0.5">
                          <span>↑</span> Stored permanently in Neon DB
                        </span>
                      </div>
                      <span className="text-[10px] text-ink/40">Never resets with new deployments</span>
                    </div>

                    {/* Card 2: Live Browsing Now */}
                    <div className="p-4 rounded-2xl bg-emerald-950/5 border border-emerald-500/30 shadow-xs flex flex-col justify-between relative overflow-hidden">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] uppercase tracking-wider font-extrabold text-emerald-800 block">Live Browsing</span>
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                        </span>
                      </div>
                      <div className="my-1">
                        <span className="text-xl sm:text-2xl font-black text-emerald-700 font-mono block">
                          {visitorCount.live || 1} Patrons
                        </span>
                        <span className="text-[10px] text-emerald-600 font-medium block">
                          Active sessions (5m window)
                        </span>
                      </div>
                      <span className="text-[10px] text-emerald-700/60 font-mono">Heartbeat sync active</span>
                    </div>

                    {/* Card 3: Platform Rating */}
                    {(() => {
                      const total = adminFeedbacks.length;
                      const avg = total > 0 ? (adminFeedbacks.reduce((s, f) => s + (Number(f.rating) || 5), 0) / total).toFixed(1) : '5.0';
                      return (
                        <div className="p-4 rounded-2xl bg-white border border-ink/10 shadow-xs flex flex-col justify-between">
                          <span className="text-[10px] uppercase tracking-wider font-extrabold text-ink/50 block">Platform Rating</span>
                          <div className="my-1">
                            <span className="text-xl sm:text-2xl font-black text-amber-500 font-mono flex items-center gap-1.5">
                              <Star className="w-5 h-5 fill-amber-500 text-amber-500" /> {avg}
                            </span>
                            <span className="text-[10px] text-ink/60 font-medium block">
                              From {total} customer review{total !== 1 ? 's' : ''}
                            </span>
                          </div>
                          <span className="text-[10px] text-ink/40">100% Verified customer voice</span>
                        </div>
                      );
                    })()}

                    {/* Card 4: Total Feedbacks */}
                    <div className="p-4 rounded-2xl bg-white border border-ink/10 shadow-xs flex flex-col justify-between">
                      <span className="text-[10px] uppercase tracking-wider font-extrabold text-ink/50 block">Total Entries</span>
                      <div className="my-1">
                        <span className="text-xl sm:text-2xl font-black text-ink font-mono block">
                          {adminFeedbacks.length}
                        </span>
                        <span className="text-[10px] text-brass font-bold block">
                          {adminFeedbacks.filter(f => f.status === 'NEW').length} Pending review
                        </span>
                      </div>
                      <span className="text-[10px] text-ink/40">Atelier Guestbook Ledger</span>
                    </div>

                    {/* Card 5: Media Attachments */}
                    {(() => {
                      const mediaCount = adminFeedbacks.reduce((acc, f) => acc + (Array.isArray(f.media_attachments) ? f.media_attachments.length : 0), 0);
                      return (
                        <div className="p-4 rounded-2xl bg-white border border-ink/10 shadow-xs flex flex-col justify-between">
                          <span className="text-[10px] uppercase tracking-wider font-extrabold text-ink/50 block">Media Uploads</span>
                          <div className="my-1">
                            <span className="text-xl sm:text-2xl font-black text-purple-700 font-mono block">
                              {mediaCount} Files
                            </span>
                            <span className="text-[10px] text-purple-600 font-medium block">
                              Photos &amp; Screen Recordings
                            </span>
                          </div>
                          <span className="text-[10px] text-ink/40">Stored in database</span>
                        </div>
                      );
                    })()}
                  </div>

                  {/* 2. Rating Breakdown Bar Chart & Category Analytics */}
                  {(() => {
                    const total = adminFeedbacks.length || 1;
                    const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
                    adminFeedbacks.forEach(f => {
                      const r = Number(f.rating) || 5;
                      if (counts[r] !== undefined) counts[r]++;
                    });
                    return (
                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                        <div className="p-5 rounded-2xl bg-white border border-ink/10 shadow-xs space-y-3 lg:col-span-2">
                          <div className="flex items-center justify-between">
                            <h4 className="font-bold text-xs uppercase tracking-wider text-ink/80">Star Rating Distribution</h4>
                            <span className="text-xs text-ink/50 font-mono">Based on {adminFeedbacks.length} submissions</span>
                          </div>
                          <div className="space-y-2">
                            {[5, 4, 3, 2, 1].map(star => {
                              const cnt = counts[star] || 0;
                              const pct = Math.round((cnt / total) * 100);
                              return (
                                <div key={star} className="flex items-center gap-3 text-xs">
                                  <span className="w-12 font-bold flex items-center gap-0.5 text-amber-500 font-mono">
                                    <span>{star}</span> ★
                                  </span>
                                  <div className="flex-1 h-3 rounded-full bg-bone overflow-hidden">
                                    <div
                                      className={`h-full rounded-full transition-all duration-500 ${
                                        star === 5 ? 'bg-emerald-500' : star === 4 ? 'bg-amber-500' : star === 3 ? 'bg-blue-500' : 'bg-rose-500'
                                      }`}
                                      style={{ width: `${pct}%` }}
                                    />
                                  </div>
                                  <span className="w-14 text-right font-mono text-[11px] text-ink/70">
                                    {cnt} ({pct}%)
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Recent Real-Time Active Sessions Feed */}
                        <div className="p-5 rounded-2xl bg-white border border-ink/10 shadow-xs space-y-3">
                          <div className="flex items-center justify-between">
                            <h4 className="font-bold text-xs uppercase tracking-wider text-ink/80 flex items-center gap-1.5">
                              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                              <span>Live Visitor Footfall</span>
                            </h4>
                            <span className="text-[10px] font-mono text-emerald-600 font-bold">5m Window</span>
                          </div>
                          <div className="space-y-2 max-h-48 overflow-y-auto no-scrollbar pr-1">
                            {recentVisitorSessions.length === 0 ? (
                              <p className="text-xs text-ink/40 py-4 text-center">Awaiting live session telemetry...</p>
                            ) : (
                              recentVisitorSessions.slice(0, 7).map((s, idx) => (
                                <div key={s.session_id || idx} className="p-2 rounded-xl bg-bone/50 border border-ink/5 text-[11px] flex items-center justify-between gap-2">
                                  <div className="truncate">
                                    <span className="font-bold text-ink block truncate">{s.user_name || 'Guest Patron'}</span>
                                    <span className="font-mono text-[9px] text-ink/50 truncate block">{s.path || '/'}</span>
                                  </div>
                                  <span className="text-[9px] font-mono text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded shrink-0">
                                    Active
                                  </span>
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  {/* 3. Feedbacks Search & Filter Controls */}
                  <div className="p-4 rounded-2xl bg-white border border-ink/10 shadow-xs flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-ink/60 mr-1">Rating:</span>
                      {['all', '5', '4', '3', '2', '1'].map(r => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => setFeedbackFilterRating(r)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                            feedbackFilterRating === r
                              ? 'bg-ink text-bone shadow-xs'
                              : 'bg-bone hover:bg-neutral-200 text-ink/80'
                          }`}
                        >
                          {r === 'all' ? 'All Ratings' : `${r} ★`}
                        </button>
                      ))}

                      <span className="text-xs font-bold text-ink/60 ml-2 mr-1">Status:</span>
                      {['all', 'NEW', 'REVIEWED', 'RESOLVED'].map(st => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setFeedbackFilterStatus(st)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                            feedbackFilterStatus === st
                              ? 'bg-brass text-ink shadow-xs'
                              : 'bg-bone hover:bg-neutral-200 text-ink/80'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>

                    <div className="w-full sm:w-auto">
                      <input
                        type="text"
                        value={feedbackSearchQuery}
                        onChange={(e) => setFeedbackSearchQuery(e.target.value)}
                        placeholder="Search name, phone, points..."
                        className="w-full sm:w-64 px-3 py-1.5 rounded-xl border border-ink/20 text-xs bg-bone focus:bg-white focus:outline-none focus:ring-1 focus:ring-brass"
                      />
                    </div>
                  </div>

                  {/* 4. Structured Feedbacks Cards List */}
                  {(() => {
                    const filtered = adminFeedbacks.filter(f => {
                      if (feedbackFilterRating !== 'all' && String(f.rating) !== feedbackFilterRating) return false;
                      if (feedbackFilterStatus !== 'all' && f.status !== feedbackFilterStatus) return false;
                      if (feedbackSearchQuery.trim()) {
                        const q = feedbackSearchQuery.toLowerCase();
                        const name = (f.name || '').toLowerCase();
                        const contact = (f.contact || '').toLowerCase();
                        const text = (f.feedback_text || '').toLowerCase();
                        const points = Array.isArray(f.feedback_points) ? f.feedback_points.join(' ').toLowerCase() : '';
                        if (!name.includes(q) && !contact.includes(q) && !text.includes(q) && !points.includes(q)) return false;
                      }
                      return true;
                    });

                    if (filtered.length === 0) {
                      return (
                        <div className="p-12 text-center bg-white rounded-2xl border border-ink/10 shadow-xs space-y-2">
                          <div className="w-12 h-12 mx-auto rounded-full bg-bone flex items-center justify-center text-ink/50">
                            <Inbox className="w-6 h-6" />
                          </div>
                          <h4 className="serif text-base font-bold text-ink">No feedbacks match your filters</h4>
                          <p className="text-xs text-ink/50 max-w-sm mx-auto">
                            Try resetting rating or status filters, or submit a new test feedback from the footer.
                          </p>
                        </div>
                      );
                    }

                    return (
                      <div className="space-y-4">
                        {filtered.map(fb => {
                          const points = Array.isArray(fb.feedback_points) ? fb.feedback_points : [];
                          const media = Array.isArray(fb.media_attachments) ? fb.media_attachments : [];
                          const createdDate = fb.created_at ? new Date(fb.created_at).toLocaleString('en-IN', {
                            dateStyle: 'medium',
                            timeStyle: 'short'
                          }) : 'Recent';

                          return (
                            <div key={fb.id} className="p-5 rounded-2xl bg-white border border-ink/10 shadow-sm space-y-3.5 hover:border-brass/50 transition">
                              {/* Top Bar: User Name, Rating, Category, Time, Status */}
                              <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-ink/5">
                                <div className="flex items-center gap-3">
                                  <div className="w-10 h-10 rounded-full bg-brass/20 text-brass border border-brass/30 flex items-center justify-center font-bold text-sm shrink-0">
                                    {(fb.name || 'G')[0].toUpperCase()}
                                  </div>
                                  <div>
                                    <div className="flex items-center gap-2">
                                      <b className="text-sm font-bold text-ink">{fb.name}</b>
                                      <span className="text-[10px] font-mono text-ink/60 bg-bone px-1.5 py-0.2 rounded border border-ink/10">
                                        {fb.contact || 'Guest Patron'}
                                      </span>
                                    </div>
                                    <div className="flex items-center gap-2 mt-0.5 text-xs">
                                      <span className="text-amber-500 font-bold font-mono inline-flex items-center gap-1">
                                        {Array.from({ length: 5 }).map((_, sIdx) => (
                                          <Star key={sIdx} className={`w-3.5 h-3.5 ${sIdx < fb.rating ? 'fill-amber-500 text-amber-500' : 'text-ink/20'}`} />
                                        ))}
                                        <span className="ml-1">({fb.rating}.0)</span>
                                      </span>
                                      <span className="text-ink/30">·</span>
                                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-bone text-ink/70 font-semibold border border-ink/10">
                                        {fb.category || 'General Experience'}
                                      </span>
                                      <span className="text-ink/30">·</span>
                                      <span className="text-[11px] font-mono text-ink/50">{createdDate}</span>
                                    </div>
                                  </div>
                                </div>

                                <div className="flex items-center gap-2">
                                  <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${
                                    fb.status === 'RESOLVED' ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' :
                                    fb.status === 'REVIEWED' ? 'bg-blue-100 text-blue-800 border border-blue-300' :
                                    'bg-amber-100 text-amber-800 border border-amber-300'
                                  }`}>
                                    {fb.status || 'NEW'}
                                  </span>
                                  {/* Quick status toggle */}
                                  <select
                                    value={fb.status || 'NEW'}
                                    onChange={(e) => handleFeedbackStatusUpdate(fb.id, e.target.value)}
                                    className="text-xs bg-bone border border-ink/20 rounded-lg px-2 py-1 font-semibold text-ink cursor-pointer focus:outline-none"
                                  >
                                    <option value="NEW">Mark as NEW</option>
                                    <option value="REVIEWED">Mark as REVIEWED</option>
                                    <option value="RESOLVED">Mark as RESOLVED</option>
                                  </select>
                                </div>
                              </div>

                              {/* Structured Bullet Points */}
                              {points.length > 0 && (
                                <div className="space-y-1.5">
                                  <span className="text-[10px] uppercase tracking-wider font-extrabold text-ink/50 block">
                                    Structured Point-by-Point Feedback:
                                  </span>
                                  <div className="space-y-1 pl-1">
                                    {points.map((pt, pIdx) => (
                                      <div key={pIdx} className="flex items-start gap-2 text-xs text-ink/85 leading-relaxed bg-bone/40 p-2 rounded-xl border border-ink/5">
                                        <span className="w-5 h-5 rounded-full bg-brass/20 text-brass text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                                          {pIdx + 1}
                                        </span>
                                        <span className="flex-1 font-medium">{pt}</span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* Additional Narrative Review Text */}
                              {fb.feedback_text && (!points.length || fb.feedback_text !== points.join(' ')) && (
                                <div className="text-xs text-ink/80 leading-relaxed bg-bone/30 p-3 rounded-xl border border-ink/5 italic">
                                  "{fb.feedback_text}"
                                </div>
                              )}

                              {/* Attached Images and Videos Gallery */}
                              {media.length > 0 && (
                                <div className="space-y-1.5 pt-1">
                                  <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider font-extrabold text-ink/50">
                                    <Paperclip className="w-3 h-3" />
                                    <span>Customer Media Attachments ({media.length}):</span>
                                  </div>
                                  <div className="flex flex-wrap items-center gap-3">
                                    {media.map((med, mIdx) => (
                                      <div key={med.id || mIdx} className="relative group rounded-xl overflow-hidden border border-ink/15 bg-neutral-900 shadow-xs">
                                        {med.type === 'video' ? (
                                          <div className="w-40 sm:w-48 aspect-video bg-black flex flex-col justify-between p-1 relative">
                                            <video
                                              src={med.url}
                                              controls
                                              className="w-full h-full object-cover rounded-lg"
                                            />
                                            <span className="absolute top-1 left-1 bg-black/80 text-amber-300 text-[9px] font-bold px-1.5 py-0.5 rounded flex items-center gap-1 pointer-events-none">
                                              <Video className="w-3 h-3" /> Video clip
                                            </span>
                                          </div>
                                        ) : (
                                          <div
                                            onClick={() => setLightboxMedia(med)}
                                            className="w-20 h-20 sm:w-24 sm:h-24 cursor-pointer relative overflow-hidden"
                                            title="Click to view full image"
                                          >
                                            <img
                                              src={med.url}
                                              alt={med.name || 'Attachment'}
                                              className="w-full h-full object-cover group-hover:scale-105 transition"
                                            />
                                            <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-1 text-white text-xs font-bold">
                                              <Search className="w-3.5 h-3.5" /> View
                                            </div>
                                          </div>
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* Footer Meta: Word Count & Device Details */}
                              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-[10px] font-mono text-ink/50 border-t border-ink/5">
                                <div>
                                  <b>Word count:</b> {fb.word_count || 0} words / 10,000 max
                                </div>
                                {fb.device_info && (
                                  <div className="flex items-center gap-2">
                                    <span className="inline-flex items-center gap-1">
                                      {fb.device_info.isMobile ? <Smartphone className="w-3 h-3" /> : <Monitor className="w-3 h-3" />}
                                      {fb.device_info.isMobile ? 'Mobile' : 'Desktop'}
                                    </span>
                                    <span>·</span>
                                    <span>{fb.device_info.platform || 'Web'}</span>
                                    <span>·</span>
                                    <span>{fb.device_info.screenWidth}×{fb.device_info.screenHeight}</span>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })()}
                </div>
              )}
              </div>
            </div>
            );
          })()}
        </main>
      )}

      {/* ==================================================================== */}
      {/* FLOATING AI ATELIER CONCIERGE CHATBOT (BOTTOM-LEFT WITH DISMISS/RESTORE) */}
      {/* ==================================================================== */}
      {view !== 'admin' && (
        <>
          {!chatbotOpen && !chatbotHidden && (
            <div className="fixed bottom-4 left-3 sm:bottom-8 sm:left-5 z-40 flex items-center">
              <button
                type="button"
                onClick={() => setChatbotOpen(true)}
                className="flex items-center gap-2 pl-3.5 pr-8 py-2.5 rounded-full bg-ink text-bone border border-brass/60 shadow-2xl hover:bg-brass hover:text-ink transition transform hover:scale-105 cursor-pointer text-xs font-bold"
              >
                <Sparkles className="w-4 h-4 text-gold shrink-0" />
                <span>Ask ORAYVE AI</span>
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setChatbotHidden(true);
                }}
                aria-label="Hide AI Concierge"
                title="Hide AI Concierge"
                className=" -ml-6 mr-1 w-5 h-5 rounded-full bg-white/15 hover:bg-rose-600 text-bone hover:text-white flex items-center justify-center transition cursor-pointer z-10"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          )}

          {!chatbotOpen && chatbotHidden && (
            <button
              type="button"
              onClick={() => {
                setChatbotHidden(false);
                setChatbotOpen(true);
              }}
              title="Bring back ORAYVE AI Concierge"
              className="fixed bottom-4 left-0 sm:bottom-8 z-40 pl-2 pr-2.5 py-2 rounded-r-xl bg-ink/90 text-gold border border-l-0 border-brass/50 shadow-lg hover:bg-ink text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1 cursor-pointer transition"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI</span>
            </button>
          )}

          {chatbotOpen && (
            <div className="fixed bottom-4 left-3 right-3 sm:right-auto sm:left-5 sm:bottom-8 sm:w-[400px] max-h-[78vh] z-50 bg-white rounded-3xl border-2 border-brass/50 shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
              {/* Header */}
              <div className="p-3.5 sm:p-4 bg-ink text-bone flex items-center justify-between gap-2 border-b border-brass/30 shrink-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-brass/20 border border-gold/40 flex items-center justify-center text-gold shrink-0">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <b className="serif text-sm font-bold text-bone block truncate">ORAYVE AI Concierge</b>
                    <span className="text-[10px] text-emerald-300 font-mono flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      Kanpur Atelier Live Assistant
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setChatbotOpen(false);
                    setChatbotHidden(true);
                  }}
                  className="w-7 h-7 rounded-full border border-white/20 flex items-center justify-center text-bone/70 hover:text-bone hover:bg-white/10 transition cursor-pointer shrink-0"
                  title="Minimize chat"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Messages Feed */}
              <div ref={chatbotScrollRef} className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-bone/40 text-xs overscroll-contain">
                {chatbotMessages.map(msg => (
                  <div key={msg.id} className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'} space-y-2`}>
                    <div className={`max-w-[88%] px-3.5 py-2.5 rounded-2xl leading-relaxed shadow-2xs ${
                      msg.sender === 'user'
                        ? 'bg-ink text-bone rounded-br-sm'
                        : 'bg-white text-ink border border-ink/10 rounded-bl-sm'
                    }`}>
                      {msg.text}
                    </div>

                    {/* Matched Products Carousel/List inside Chat */}
                    {Array.isArray(msg.matchedProducts) && msg.matchedProducts.length > 0 && (
                      <div className="w-full space-y-1.5">
                        {msg.matchedProducts.map(mp => (
                          <div
                            key={mp.id}
                            onClick={() => handleChatbotAction({ type: 'OPEN_PRODUCT', pid: mp.id })}
                            className="flex items-center justify-between gap-2.5 p-2 rounded-xl bg-white border border-brass/30 hover:border-ink transition cursor-pointer shadow-2xs"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <img
                                src={imgUrl(mp.photo ? { photo: mp.photo } : mp)}
                                alt={mp.title}
                                className="w-10 h-10 rounded-lg object-cover bg-bone shrink-0"
                                onError={e => { e.currentTarget.src = FB; }}
                              />
                              <div className="min-w-0">
                                <p className="font-bold text-ink truncate text-[11px]">{mp.title}</p>
                                <p className="text-[10px] text-ink/60 truncate">
                                  {mp.cat} · {mp.color} · <b className="text-ink">{inr(mp.price)}</b>
                                </p>
                              </div>
                            </div>
                            <span className="px-2 py-1 rounded-lg bg-ink text-gold text-[10px] font-bold shrink-0">View →</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Action Buttons */}
                    {Array.isArray(msg.actions) && msg.actions.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {msg.actions.map((act, aIdx) => (
                          <button
                            key={aIdx}
                            type="button"
                            onClick={() => handleChatbotAction(act)}
                            className="px-2.5 py-1 rounded-lg bg-brass text-ink hover:bg-ink hover:text-gold font-bold text-[11px] transition shadow-2xs cursor-pointer"
                          >
                            {act.label} →
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Quick Replies */}
                    {Array.isArray(msg.quickReplies) && msg.quickReplies.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {msg.quickReplies.map((qr, qIdx) => (
                          <button
                            key={qIdx}
                            type="button"
                            onClick={() => sendChatbotMessage(qr)}
                            className="px-2.5 py-1 rounded-full bg-white border border-brass/40 text-ink/80 hover:border-ink hover:text-ink text-[10px] font-semibold transition cursor-pointer"
                          >
                            {qr}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}

                {isChatbotThinking && (
                  <div className="flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-white border border-ink/10 w-fit text-[11px] text-ink/60">
                    <AuraMark className="w-3 h-3 text-brass animate-spin" />
                    <span>Searching ORAYVE Kanpur Vault...</span>
                  </div>
                )}
              </div>

              {/* Input Bar */}
              <form
                onSubmit={e => {
                  e.preventDefault();
                  sendChatbotMessage();
                }}
                className="p-2.5 bg-white border-t border-ink/10 flex items-center gap-2 shrink-0"
              >
                <input
                  type="text"
                  value={chatbotInput}
                  onChange={e => setChatbotInput(e.target.value)}
                  placeholder="Ask about products, prices, orders, wallet..."
                  className="flex-1 text-xs"
                />
                <button
                  type="submit"
                  disabled={isChatbotThinking || !chatbotInput.trim()}
                  className="px-3.5 py-2 rounded-xl bg-ink text-gold hover:bg-brass hover:text-ink font-bold text-xs transition cursor-pointer disabled:opacity-40 shrink-0"
                >
                  Send
                </button>
              </form>
            </div>
          )}
        </>
      )}

      {/* ==================================================================== */}
      {/* FLOATING ACTION BUTTON                                               */}
      {/* ==================================================================== */}
      {cartSummary.count > 0 && (view === 'store' || view === 'product') && (
        <button
          onClick={() => {
            setView('cart');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="fixed bottom-4 right-4 z-30 max-w-[calc(100vw-2rem)] flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-full bg-ink text-bone shadow-2xl border border-brass/50 text-xs font-bold hover:bg-brass hover:text-ink whitespace-nowrap transition transform hover:scale-105 cursor-pointer truncate"
        >
          <span className="inline-flex items-center gap-1.5"><ShoppingBag className="w-3.5 h-3.5 text-gold" /> Go to Cart · {cartSummary.count} {cartSummary.count > 1 ? 'items' : 'item'} · {inr(cartSummary.total)} →</span>
        </button>
      )}

      {/* ==================================================================== */}
      {/* FOOTER                                                               */}
      {/* ==================================================================== */}
      {view !== 'admin' && (
        <footer className="bg-[#F3EFE8] text-ink border-t border-brass/25 pb-12 mt-auto">
          <div className="max-w-[1400px] mx-auto px-4 py-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-6 text-xs">
            <div>
              <p className="serif text-xl font-bold text-ink">Orayve</p>
              <p className="text-brass text-[10px] uppercase tracking-[.22em] mt-1 font-bold">Crafted in Kanpur · Small Details. Big Presence.</p>
              <p className="text-ink/70 mt-3 leading-relaxed">
                Rooted in Kanpur — world-famous for fine full-grain leathercraft — every ORAYVE piece is artisan-curated, hand-inspected, and delivered in signature packaging.
              </p>
              <a href="mailto:support@orayve.in" className="inline-block mt-3 text-brass font-semibold hover:underline">
                support@orayve.in
              </a>
            </div>

            <div>
              <p className="font-bold uppercase tracking-wider text-brass mb-3">Shop</p>
              <div className="space-y-2">
                {categories.slice(0, 6).map(c => (
                  <button
                    key={c.name}
                    onClick={() => {
                      setSelectedCat(c.name);
                      setMobileSectionFocused(true);
                      setView('store');
                      window.scrollTo({ top: 0, behavior: 'instant' });
                    }}
                    className="block text-left text-ink/75 hover:text-brass transition cursor-pointer"
                  >
                    {c.name}
                  </button>
                ))}
                <button
                  onClick={() => {
                    setSelectedCat('All Categories');
                    setMobileSectionFocused(true);
                    setView('store');
                    window.scrollTo({ top: 0, behavior: 'instant' });
                  }}
                  className="block text-left text-brass font-semibold cursor-pointer"
                >
                  View all →
                </button>
              </div>
            </div>

            <div>
              <p className="font-bold uppercase tracking-wider text-brass mb-3">Customer care</p>
              <div className="space-y-2">
                <button onClick={() => setView('orders')} className="block text-left text-ink/75 hover:text-brass cursor-pointer">
                  My orders
                </button>
                <button
                  onClick={() => {
                    setOnlyWishlist(true);
                    setView('store');
                    setSearchQuery('');
                    setCurrentPage(1);
                    setTimeout(() => {
                      searchResultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }, 60);
                  }}
                  className="block text-left text-ink/75 hover:text-brass cursor-pointer"
                >
                  Wishlist
                </button>
                <button
                  onClick={() => setShowFeedbackModal(true)}
                  className="flex items-center gap-1.5 text-left text-brass font-semibold hover:underline cursor-pointer"
                >
                  <AuraMark className="w-3 h-3 text-brass" /> <span>Rate Website &amp; Feedback</span>
                </button>
                {['shipping', 'returns', 'payments', 'faq', 'contact'].map(k => (
                  <button
                    key={k}
                    onClick={() => setInfoTopic(k)}
                    className="block text-left text-ink/75 hover:text-brass cursor-pointer"
                  >
                    {TOPICS.find(t => t[0] === k)?.[1]}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="font-bold uppercase tracking-wider text-brass mb-3">Company</p>
              <div className="space-y-2">
                {['about', 'privacy', 'terms'].map(k => (
                  <button
                    key={k}
                    onClick={() => setInfoTopic(k)}
                    className="block text-left text-ink/75 hover:text-brass cursor-pointer"
                  >
                    {TOPICS.find(t => t[0] === k)?.[1]}
                  </button>
                ))}
                <button
                  onClick={() => setShowFeedbackModal(true)}
                  className="flex items-center gap-1.5 text-left text-brass font-semibold hover:underline cursor-pointer"
                >
                  <AuraMark className="w-3 h-3 text-brass" /> <span>Atelier Guestbook</span>
                </button>
                <button
                  onClick={() => {
                    if (currentUser) setView('orders');
                    else setAuthModal('login');
                  }}
                  className="block text-left text-ink/75 hover:text-brass cursor-pointer"
                >
                  {currentUser ? 'My account' : 'Sign in / Register'}
                </button>
              </div>
            </div>
          </div>

          {/* ORAYVE LIVE FOOTFALL BEACON & GUESTBOOK FEEDBACK TRIGGER */}
          <div className="max-w-[1400px] mx-auto px-4 pb-6">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-white/85 border border-brass/30 shadow-sm">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 sm:gap-3 text-xs">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 font-mono text-[11px] font-bold shadow-2xs">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                  <span>LIVE ATELIER COUNTER</span>
                </div>
                <span className="text-ink/80 text-xs sm:text-sm font-medium">
                  <strong className="text-brass font-bold font-mono text-sm sm:text-base">{(visitorCount.total || 1).toLocaleString('en-IN')}</strong> Patrons &amp; Global Visitors
                </span>
                <AuraMark className="hidden sm:inline-block w-3 h-3 text-brass/40" />
                <span className="text-emerald-700 text-xs sm:text-sm font-medium flex items-center gap-1.5 font-mono">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                  <strong className="font-bold text-emerald-700">{visitorCount.live || 1}</strong> Currently Browsing Live
                </span>
              </div>

              {/* Feedback Modal Trigger Button */}
              <button
                type="button"
                onClick={() => {
                  setShowFeedbackModal(true);
                  setFeedbackSuccess(false);
                }}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-ink text-bone hover:bg-brass text-xs font-bold active:scale-95 transition shadow-sm flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <PenLine className="w-3.5 h-3.5" />
                <span>Rate Website &amp; Share Feedback</span>
              </button>
            </div>
          </div>

          <div className="border-t border-ink/10 py-4 text-center text-[11px] text-ink/60">
            © {new Date().getFullYear()} Orayve. All rights reserved. ·{' '}
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="hover:text-brass font-semibold cursor-pointer"
            >
              Back to top ↑
            </button>
          </div>
        </footer>
      )}

      {/* ==================================================================== */}
      {/* AUTH MODAL (LOGIN WITH PASSWORD, REGISTRATION WITH OTP & PASSWORDS,   */}
      {/* AND 2-STEP FORGOT PASSWORD FLOW)                                     */}
      {/* ==================================================================== */}
      {authModal && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl w-full max-w-[430px] p-6 sm:p-7 space-y-4 shadow-2xl border border-brass/40 my-auto">
            {/* Modal Header */}
            <div className="flex justify-between items-start pb-2 border-b border-ink/10">
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] tracking-widest uppercase font-extrabold text-brass">Orayve Membership</span>
                  {authModal === 'forgot' && (
                    <span className="text-[9px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold">Password Recovery</span>
                  )}
                </div>
                <h2 className="serif text-2xl font-bold text-ink mt-0.5">
                  {authModal === 'login' ? 'Welcome Back' : authModal === 'reg' ? 'Create Account' : 'Reset Password'}
                </h2>
                <p className="text-xs text-ink/60 mt-0.5">
                  {authModal === 'login' 
                    ? 'Sign in securely with your mobile and password' 
                    : authModal === 'reg' 
                      ? 'One-time phone verification for permanent access' 
                      : 'Verify your phone via OTP to create a new password'}
                </p>
              </div>
              <button 
                type="button" 
                onClick={() => { 
                  setAuthModal(null); 
                  setIsCountryDropdownOpen(false); 
                  setForgotStep(1); 
                  setForgotOtpInput('');
                  setForgotNewPassInput('');
                  setForgotConfirmPassInput('');
                }} 
                className="w-7 h-7 rounded-full border border-ink/20 flex items-center justify-center text-ink/60 hover:text-ink hover:bg-bone font-bold text-xs transition"
                title="Close"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Mode Switcher Tabs (Only for Login & Register) */}
            {authModal !== 'forgot' && (
              <div className="grid grid-cols-2 gap-1 p-1 bg-bone rounded-xl text-xs font-bold border border-ink/10">
                <button
                  type="button"
                  onClick={() => setAuthModal('login')}
                  className={`py-2 rounded-lg transition inline-flex items-center justify-center gap-1.5 ${authModal === 'login' ? 'bg-ink text-bone shadow-xs' : 'text-ink/70 hover:text-ink'}`}
                >
                  <Lock className="w-3.5 h-3.5" /> Sign In (Password)
                </button>
                <button
                  type="button"
                  onClick={() => setAuthModal('reg')}
                  className={`py-2 rounded-lg transition inline-flex items-center justify-center gap-1.5 ${authModal === 'reg' ? 'bg-ink text-bone shadow-xs' : 'text-ink/70 hover:text-ink'}`}
                >
                  <Sparkles className="w-3.5 h-3.5 text-brass" /> Register (One-time OTP)
                </button>
              </div>
            )}

            {/* Notice Badges */}
            {authModal === 'login' && (
              <div className="flex items-center gap-2 p-2.5 bg-emerald-50/80 rounded-xl border border-emerald-200 text-[11px] text-emerald-900 font-medium">
                <span className="text-emerald-700 font-bold text-xs inline-flex items-center gap-1 shrink-0"><Zap className="w-3.5 h-3.5" /> Instant Sign In:</span>
                <span>Enter your password for zero-wait sign in. No SMS waiting time!</span>
              </div>
            )}

            {authModal === 'reg' && (
              <div className="flex items-center gap-2 p-2.5 bg-amber-50/80 rounded-xl border border-amber-200 text-[11px] text-amber-900 font-medium">
                <span className="font-bold text-xs inline-flex items-center gap-1 shrink-0"><ShieldCheck className="w-3.5 h-3.5 text-amber-800" /> One-Time OTP:</span>
                <span>OTP is only required once during registration. Future logins only need your password!</span>
              </div>
            )}

            {/* FORGOT PASSWORD 2-STEP FLOW */}
            {authModal === 'forgot' ? (
              <div className="space-y-4">
                {/* Step indicator bar */}
                <div className="flex items-center gap-2 p-1.5 bg-bone rounded-xl border border-ink/10 text-xs font-bold">
                  <div className={`flex-1 py-1.5 px-2 rounded-lg text-center transition inline-flex items-center justify-center gap-1 ${forgotStep === 1 ? 'bg-ink text-bone shadow-xs' : 'bg-emerald-100 text-emerald-800'}`}>
                    {forgotStep === 2 ? <><Check className="w-3.5 h-3.5" /> 1. Mobile Verified</> : '1. Verify Mobile OTP'}
                  </div>
                  <div className={`flex-1 py-1.5 px-2 rounded-lg text-center transition ${forgotStep === 2 ? 'bg-ink text-bone shadow-xs' : 'text-ink/40'}`}>
                    2. Set New Password
                  </div>
                </div>

                {/* Step 1: Mobile + OTP Verification */}
                {forgotStep === 1 && (
                  <div className="space-y-3.5">
                    {/* Mobile Input with Country Picker */}
                    <div>
                      <label className="block text-[11px] font-bold text-ink/80 mb-1">
                        Registered Mobile Number <span className="text-rose-600">*</span>
                      </label>
                      <div className="flex gap-2">
                        {/* Country Flag & Dial Code Dropdown Button */}
                        <div className="relative">
                          <button
                            type="button"
                            onClick={() => setIsCountryDropdownOpen(!isCountryDropdownOpen)}
                            className="h-full px-3 py-2.5 rounded-xl border border-ink/20 bg-white text-ink text-xs font-bold flex items-center gap-1.5 hover:bg-bone transition shadow-xs"
                            title="Select country code"
                          >
                            <span className="text-base">{selectedCountry.flag}</span>
                            <span>{selectedCountry.code}</span>
                            <span className="text-[10px] text-ink/60">▼</span>
                          </button>

                          {isCountryDropdownOpen && (
                            <div className="absolute left-0 top-full mt-1.5 w-64 max-h-56 overflow-y-auto bg-white rounded-2xl border border-brass/40 shadow-2xl z-50 p-2.5">
                              <input
                                type="text"
                                placeholder="Search country or code..."
                                value={countrySearch}
                                onChange={e => setCountrySearch(e.target.value)}
                                className="w-full text-xs px-2.5 py-1.5 mb-2 rounded-lg"
                              />
                              <div className="max-h-40 overflow-y-auto divide-y divide-ink/10">
                                {COUNTRY_CODES.filter(c => 
                                  c.country.toLowerCase().includes(countrySearch.toLowerCase()) || 
                                  c.code.includes(countrySearch)
                                ).map(c => (
                                  <button
                                    key={c.country + c.code}
                                    type="button"
                                    onClick={() => {
                                      setSelectedCountry(c);
                                      setIsCountryDropdownOpen(false);
                                      setCountrySearch('');
                                    }}
                                    className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs flex items-center justify-between hover:bg-bone transition ${
                                      selectedCountry.country === c.country ? 'bg-bone font-bold text-brass' : ''
                                    }`}
                                  >
                                    <span className="flex items-center gap-2">
                                      <span className="text-base">{c.flag}</span>
                                      <span className="truncate">{c.country}</span>
                                    </span>
                                    <span className="text-ink/60 font-mono text-[11px]">{c.code}</span>
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>

                        <input
                          required
                          type="tel"
                          inputMode="numeric"
                          maxLength={selectedCountry.code === '+91' ? 10 : 15}
                          value={authMobileInput}
                          onChange={e => setAuthMobileInput(sanitizeDigits(e.target.value, selectedCountry.code === '+91' ? 10 : 15))}
                          placeholder="Registered 10-digit mobile"
                          className="flex-1 text-xs font-medium tracking-wide"
                        />
                      </div>
                    </div>

                    {/* OTP verification input + Send OTP */}
                    <div>
                      <label className="block text-[11px] font-bold text-ink/80 mb-1">
                        One-Time Reset OTP <span className="text-rose-600">*</span>
                      </label>
                      <div className="flex gap-2">
                        <input
                          required
                          maxLength={6}
                          value={forgotOtpInput}
                          onChange={e => setForgotOtpInput(e.target.value.replace(/\D/g, ''))}
                          placeholder="6-digit OTP"
                          className="flex-1 text-xs font-mono tracking-widest text-center font-bold"
                        />
                        <button
                          type="button"
                          disabled={isSendingOtp || otpCooldown > 0}
                          onClick={() => handleSendOtp('forgot-password')}
                          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition shadow-sm border ${
                            otpCooldown > 0 || isSendingOtp
                              ? 'bg-ink/10 text-ink/40 cursor-not-allowed border-ink/10'
                              : 'bg-ink text-gold hover:bg-brass hover:text-ink border-ink'
                          }`}
                        >
                          {isSendingOtp ? 'Sending...' : otpCooldown > 0 ? `Resend (${otpCooldown}s)` : 'Send OTP'}
                        </button>
                      </div>
                      <p className="text-[10px] text-ink/50 mt-1">
                        Click "Send OTP" to receive your 6-digit recovery code.
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={isVerifyingForgotOtp}
                      onClick={async () => {
                        const raw = authMobileInput.trim();
                        const cleanDigits = raw.replace(/\D/g, '');
                        if (!cleanDigits) return showToast('Please enter your mobile number', true);
                        if (!forgotOtpInput || forgotOtpInput.trim().length !== 6) {
                          return showToast('Please enter the 6-digit OTP sent to your phone', true);
                        }
                        const fullMobile = raw.startsWith('+') ? raw : `${selectedCountry.code}${cleanDigits}`;

                        setIsVerifyingForgotOtp(true);
                        try {
                          const res = await fetch('/api/auth/forgot-password/verify-otp', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ mobile: fullMobile, otp: forgotOtpInput.trim() })
                          }).then(r => r.json());

                          if (res.success) {
                            showToast('OTP verified! Please set your new password.');
                            setForgotStep(2);
                          } else {
                            showToast(res.message || 'Invalid or expired OTP', true);
                          }
                        } catch {
                          showToast('Verification failed. Please check OTP or network connection.', true);
                        } finally {
                          setIsVerifyingForgotOtp(false);
                        }
                      }}
                      className="w-full py-3 rounded-xl bg-ink text-bone font-bold text-xs hover:bg-brass hover:text-ink transition shadow-lg uppercase tracking-wider mt-2"
                    >
                      {isVerifyingForgotOtp ? 'Verifying OTP...' : 'Verify OTP & Set New Password →'}
                    </button>
                  </div>
                )}

                {/* Step 2: Set New Password & Confirm Password */}
                {forgotStep === 2 && (
                  <div className="space-y-3.5">
                    <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between text-xs">
                      <span className="font-bold text-emerald-800 inline-flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-700" /> Mobile Verified: {selectedCountry.code} {authMobileInput}
                      </span>
                      <button 
                        type="button" 
                        onClick={() => setForgotStep(1)} 
                        className="text-[11px] text-ink/60 hover:text-ink underline font-bold"
                      >
                        Change
                      </button>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-ink/80 mb-1">
                        New Password <span className="text-rose-600">*</span>
                        <span className="text-[10px] text-ink/50 font-normal ml-1.5">(min. 12 characters)</span>
                        <PasswordPolicyInfo password={forgotNewPassInput} />
                      </label>
                      <div className="relative">
                        <input
                          required
                          type={showForgotNewPass ? "text" : "password"}
                          value={forgotNewPassInput}
                          onChange={e => setForgotNewPassInput(e.target.value)}
                          placeholder="Enter new strong password"
                          className="w-full text-xs font-medium pr-10"
                        />
                        <button
                          type="button"
                          onClick={() => setShowForgotNewPass(!showForgotNewPass)}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink/50 hover:text-ink transition flex items-center"
                        >
                          {showForgotNewPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <label className="text-[11px] font-bold text-ink/80">
                          Confirm New Password <span className="text-rose-600">*</span>
                        </label>
                        {forgotNewPassInput && forgotConfirmPassInput && (
                          <span className={`text-[10px] font-bold inline-flex items-center gap-1 ${forgotNewPassInput === forgotConfirmPassInput ? 'text-emerald-700' : 'text-rose-600'}`}>
                            {forgotNewPassInput === forgotConfirmPassInput ? <><Check className="w-3 h-3" /> Passwords match</> : <><X className="w-3 h-3" /> Passwords do not match</>}
                          </span>
                        )}
                      </div>
                      <div className="relative">
                        <input
                          required
                          type={showForgotConfirmPass ? "text" : "password"}
                          value={forgotConfirmPassInput}
                          onChange={e => setForgotConfirmPassInput(e.target.value)}
                          placeholder="Re-enter new password"
                          className="w-full text-xs font-medium pr-10"
                        />
                        <button
                          type="button"
                          onClick={() => setShowForgotConfirmPass(!showForgotConfirmPass)}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink/50 hover:text-ink transition flex items-center"
                        >
                          {showForgotConfirmPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={isResettingPassword}
                      onClick={async () => {
                        if (!isStrongPassword(forgotNewPassInput)) {
                          return showToast(PASSWORD_POLICY_MSG, true);
                        }
                        if (forgotNewPassInput !== forgotConfirmPassInput) {
                          return showToast('New password and Confirm password do not match', true);
                        }
                        const raw = authMobileInput.trim();
                        const cleanDigits = raw.replace(/\D/g, '');
                        const fullMobile = raw.startsWith('+') ? raw : `${selectedCountry.code}${cleanDigits}`;

                        setIsResettingPassword(true);
                        try {
                          const res = await fetch('/api/auth/reset-password', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                              mobile: fullMobile,
                              otp: forgotOtpInput.trim(),
                              newPassword: forgotNewPassInput.trim(),
                              confirmPassword: forgotConfirmPassInput.trim()
                            })
                          }).then(r => r.json());

                          if (res.success) {
                            showToast('Password reset successfully! Please sign in with your new password.');
                            setAuthPasswordInput(forgotNewPassInput);
                            setAuthModal('login');
                            setForgotStep(1);
                            setForgotOtpInput('');
                            setForgotNewPassInput('');
                            setForgotConfirmPassInput('');
                          } else {
                            showToast(res.message || 'Failed to reset password', true);
                          }
                        } catch {
                          showToast('Error connecting to authentication server', true);
                        } finally {
                          setIsResettingPassword(false);
                        }
                      }}
                      className="w-full py-3 rounded-xl bg-ink text-bone font-bold text-xs hover:bg-brass hover:text-ink transition shadow-lg uppercase tracking-wider mt-2"
                    >
                      {isResettingPassword ? 'Updating Password...' : 'Save New Password & Sign In'}
                    </button>
                  </div>
                )}

                <div className="pt-2 text-center border-t border-ink/10">
                  <button
                    type="button"
                    onClick={() => { setAuthModal('login'); setForgotStep(1); }}
                    className="text-xs font-bold text-ink/70 hover:text-ink hover:underline transition"
                  >
                    ← Back to Sign In
                  </button>
                </div>
              </div>
            ) : (
              /* LOGIN & REGISTRATION FORMS */
              <form
                onSubmit={async e => {
                  e.preventDefault();
                  const fd = new FormData(e.currentTarget);
                  const rawMobile = (authMobileInput || fd.get('mobile') || '').trim();
                  const cleanDigits = rawMobile.replace(/\D/g, '');

                  if (!cleanDigits) return showToast('Please enter your mobile number', true);
                  if (selectedCountry.code === '+91' ? cleanDigits.length !== 10 : cleanDigits.length < 7) {
                    return showToast(selectedCountry.code === '+91' ? 'Please enter a valid 10-digit mobile number' : 'Please enter a valid mobile number', true);
                  }
                  const fullMobile = rawMobile.startsWith('+') ? rawMobile : `${selectedCountry.code}${cleanDigits}`;

                  setIsAuthSubmitting(true);
                  const t0 = Date.now();

                  try {
                    if (authModal === 'login') {
                      const pass = (authPasswordInput || fd.get('password') || '').trim();
                      if (!pass) return showToast('Please enter your password', true);

                      try {
                        const res = await fetch('/api/auth/login', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ mobile: fullMobile, password: pass })
                        }).then(r => r.json());

                        if (res.success && res.data?.user) {
                          if (res.data.token) {
                            try { localStorage.setItem('orv_auth_token', res.data.token); } catch {}
                          }
                          setCurrentUser(res.data.user);
                          setUsers(prev => prev.some(x => x.mobile === res.data.user.mobile) ? prev : [...prev, res.data.user]);
                          showToast(res.message || `Welcome back, ${res.data.user.name.split(' ')[0]}`);
                          setAuthPasswordInput('');
                          setAuthModal(null);
                          setIsCountryDropdownOpen(false);
                          if (authAfterRedirect) {
                            setAuthAfterRedirect(false);
                            proceedToCheckout();
                          }
                        } else if (res.requireReset) {
                          showToast(res.message, true);
                          setAuthModal('forgot');
                          setForgotStep(1);
                        } else {
                          return showToast(res.message || 'Incorrect mobile or password.', true);
                        }
                      } catch {
                        return showToast('Authentication server unreachable. Please try again.', true);
                      }
                    } else {
                      // Registration Flow
                      const name = (fd.get('name') || '').trim();
                      const age = parseInt(fd.get('age'), 10);
                      const gender = (fd.get('gender') || '').trim();
                      const email = (fd.get('email') || '').trim();
                      const pass = (authPasswordInput || fd.get('password') || '').trim();
                      const confirmPass = (authConfirmPassInput || fd.get('confirmPassword') || '').trim();
                      const otp = (fd.get('otp') || '').trim();

                      if (!name || name.length < 2 || !/[a-zA-Z]/.test(name)) return showToast('Please enter a valid full name', true);
                      if (!age || isNaN(age) || age < 10 || age > 120) return showToast('Please enter a valid age (10–120)', true);
                      if (!gender) return showToast('Please select your gender', true);
                      if (!email || !EMAIL_REGEX.test(email)) {
                        return showToast('Please enter a valid email address (e.g. name@domain.com)', true);
                      }
                      if (!isStrongPassword(pass)) return showToast(PASSWORD_POLICY_MSG, true);
                      if (pass !== confirmPass) return showToast('Password and Confirm Password do not match', true);
                      if (!otp || otp.replace(/\D/g, '').length !== 6) return showToast('Please enter the 6-digit OTP sent to your phone', true);

                      try {
                        const res = await fetch('/api/auth/register', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ 
                            name, 
                            age, 
                            gender,
                            email, 
                            mobile: fullMobile, 
                            password: pass, 
                            confirmPassword: confirmPass, 
                            otp 
                          })
                        }).then(r => r.json());

                        if (!res.success) {
                          return showToast(res.message || 'Registration failed', true);
                        }

                        if (res.data?.token) {
                          try { localStorage.setItem('orv_auth_token', res.data.token); } catch {}
                        }
                        const registeredUser = res.data?.user || {
                          name,
                          age,
                          gender,
                          email,
                          mobile: fullMobile,
                          at: new Date().toLocaleDateString('en-IN'),
                          banned: false
                        };

                        setUsers(prev => [...prev.filter(x => x.mobile !== fullMobile), registeredUser]);
                        setCurrentUser(registeredUser);
                        // Trigger luxury audio chime and first-time sky-to-screen celebration
                        playLuxuryWelcomeChime();
                        setWelcomeCelebrationUser(registeredUser);
                        showToast(`Welcome to ORAYVE, ${registeredUser.name.split(' ')[0]}!`);
                        setAuthPasswordInput('');
                        setAuthConfirmPassInput('');
                        setAuthModal(null);
                        setIsCountryDropdownOpen(false);
                        if (authAfterRedirect) {
                          setAuthAfterRedirect(false);
                          proceedToCheckout();
                        } else {
                          setView('store');
                        }
                      } catch {
                        const nu = {
                          name,
                          age,
                          email,
                          mobile: fullMobile,
                          at: new Date().toLocaleDateString('en-IN'),
                          banned: false
                        };
                        setUsers(prev => [...prev.filter(x => x.mobile !== fullMobile), nu]);
                        setCurrentUser(nu);
                        // Trigger luxury audio chime and first-time sky-to-screen celebration
                        playLuxuryWelcomeChime();
                        setWelcomeCelebrationUser(nu);
                        showToast(`Welcome to ORAYVE, ${nu.name.split(' ')[0]}!`);
                        setAuthPasswordInput('');
                        setAuthConfirmPassInput('');
                        setAuthModal(null);
                        setIsCountryDropdownOpen(false);
                        if (authAfterRedirect) {
                          setAuthAfterRedirect(false);
                          proceedToCheckout();
                        } else {
                          setView('store');
                        }
                      }
                    }
                  } finally {
                    const elapsed = Date.now() - t0;
                    if (elapsed < 650) {
                      await new Promise(r => setTimeout(r, 650 - elapsed));
                    }
                    setIsAuthSubmitting(false);
                  }
                }}
                className="space-y-3.5"
              >
                {/* Registration Only: Full Name, Age, Email */}
                {authModal === 'reg' && (
                  <>
                    <div>
                      <label className="block text-[11px] font-bold text-ink/80 mb-1">
                        Full Name <span className="text-rose-600">*</span>
                      </label>
                      <input 
                        required 
                        name="name" 
                        placeholder="e.g. Neha Sharma" 
                        className="w-full text-xs font-medium" 
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-bold text-ink/80 mb-1">
                          Gender <span className="text-rose-600">*</span>
                        </label>
                        <select
                          required
                          name="gender"
                          defaultValue="Men"
                          className="w-full text-xs font-medium"
                        >
                          <option value="Men">Men</option>
                          <option value="Women">Women</option>
                          <option value="Kids">Kids</option>
                          <option value="Other">Other</option>
                          <option value="Prefer not to say">Prefer not to say</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-ink/80 mb-1">
                          Age <span className="text-rose-600">*</span>
                        </label>
                        <input 
                          required 
                          name="age" 
                          type="number" 
                          inputMode="numeric"
                          min="10" 
                          max="120" 
                          defaultValue={25}
                          onInput={e => { e.target.value = sanitizeDigits(e.target.value, 3); }}
                          className="w-full text-xs font-medium text-center" 
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-ink/80 mb-1">
                        Email Address <span className="text-rose-600">*</span>
                      </label>
                      <input 
                        required 
                        name="email" 
                        type="email" 
                        placeholder="name@domain.com" 
                        className="w-full text-xs font-medium" 
                      />
                    </div>
                  </>
                )}

                {/* Mobile input with dynamic country flag & dial code dropdown */}
                <div>
                  <label className="block text-[11px] font-bold text-ink/80 mb-1">
                    Mobile Number <span className="text-rose-600">*</span>
                  </label>
                  <div className="relative">
                    <div className="flex gap-2">
                      {/* Country Flag & Dial Code Dropdown Button */}
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() => setIsCountryDropdownOpen(!isCountryDropdownOpen)}
                          className="h-full px-3 py-2.5 rounded-xl border border-ink/20 bg-white text-ink text-xs font-bold flex items-center gap-1.5 hover:bg-bone transition shadow-xs"
                          title="Select country code"
                        >
                          <span className="text-base">{selectedCountry.flag}</span>
                          <span>{selectedCountry.code}</span>
                          <span className="text-[10px] text-ink/60">▼</span>
                        </button>

                        {/* Country Dropdown Menu */}
                        {isCountryDropdownOpen && (
                          <div className="absolute left-0 top-full mt-1.5 w-64 max-h-56 overflow-y-auto bg-white rounded-2xl border border-brass/40 shadow-2xl z-50 p-2.5">
                            <input
                              type="text"
                              placeholder="Search country or code..."
                              value={countrySearch}
                              onChange={e => setCountrySearch(e.target.value)}
                              className="w-full text-xs px-2.5 py-1.5 mb-2 rounded-lg"
                            />
                            <div className="max-h-40 overflow-y-auto divide-y divide-ink/10">
                              {COUNTRY_CODES.filter(c => 
                                c.country.toLowerCase().includes(countrySearch.toLowerCase()) || 
                                c.code.includes(countrySearch)
                              ).map(c => (
                                <button
                                  key={c.country + c.code}
                                  type="button"
                                  onClick={() => {
                                    setSelectedCountry(c);
                                    setIsCountryDropdownOpen(false);
                                    setCountrySearch('');
                                  }}
                                  className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs flex items-center justify-between hover:bg-bone transition ${
                                    selectedCountry.country === c.country ? 'bg-bone font-bold text-brass' : ''
                                  }`}
                                >
                                  <span className="flex items-center gap-2">
                                    <span className="text-base">{c.flag}</span>
                                    <span className="truncate">{c.country}</span>
                                  </span>
                                  <span className="text-ink/60 font-mono text-[11px]">{c.code}</span>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Mobile Input */}
                      <input
                        required
                        name="mobile"
                        type="tel"
                        inputMode="numeric"
                        maxLength={selectedCountry.code === '+91' ? 10 : 15}
                        value={authMobileInput}
                        onChange={e => setAuthMobileInput(sanitizeDigits(e.target.value, selectedCountry.code === '+91' ? 10 : 15))}
                        placeholder={selectedCountry.placeholder || "Enter mobile number *"}
                        className="flex-1 text-xs font-medium tracking-wide"
                      />
                    </div>
                  </div>
                </div>

                {/* LOGIN FORM: Password with Forgot Password link */}
                {authModal === 'login' && (
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="text-[11px] font-bold text-ink/80">
                        Password <span className="text-rose-600">*</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setAuthModal('forgot');
                          setForgotStep(1);
                          setForgotOtpInput('');
                          setForgotNewPassInput('');
                          setForgotConfirmPassInput('');
                        }}
                        className="text-[11px] font-bold text-brass hover:text-ink hover:underline transition"
                      >
                        Forgot Password?
                      </button>
                    </div>
                    <div className="relative">
                      <input
                        required
                        type={showAuthPassword ? "text" : "password"}
                        name="password"
                        value={authPasswordInput}
                        onChange={e => setAuthPasswordInput(e.target.value)}
                        placeholder="Enter your account password"
                        className="w-full text-xs font-medium pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowAuthPassword(!showAuthPassword)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink/50 hover:text-ink transition flex items-center"
                        title={showAuthPassword ? "Hide password" : "Show password"}
                      >
                        {showAuthPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                )}

                {/* REGISTRATION FORM: Password & Confirm Password */}
                {authModal === 'reg' && (
                  <>
                    <div>
                      <label className="block text-[11px] font-bold text-ink/80 mb-1">
                        Create Password <span className="text-rose-600">*</span>
                        <span className="text-[10px] text-ink/50 font-normal ml-1.5">(min. 12 characters)</span>
                        <PasswordPolicyInfo password={authPasswordInput} />
                      </label>
                      <div className="relative">
                        <input
                          required
                          type={showAuthPassword ? "text" : "password"}
                          name="password"
                          value={authPasswordInput}
                          onChange={e => setAuthPasswordInput(e.target.value)}
                          placeholder="Create account password"
                          className="w-full text-xs font-medium pr-10"
                        />
                        <button
                          type="button"
                          onClick={() => setShowAuthPassword(!showAuthPassword)}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink/50 hover:text-ink transition flex items-center"
                          title={showAuthPassword ? "Hide password" : "Show password"}
                        >
                          {showAuthPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <label className="text-[11px] font-bold text-ink/80">
                          Confirm Password <span className="text-rose-600">*</span>
                        </label>
                        {authPasswordInput && authConfirmPassInput && (
                          <span className={`text-[10px] font-bold inline-flex items-center gap-1 ${authPasswordInput === authConfirmPassInput ? 'text-emerald-700' : 'text-rose-600'}`}>
                            {authPasswordInput === authConfirmPassInput ? <><Check className="w-3 h-3" /> Passwords match</> : <><X className="w-3 h-3" /> Passwords do not match</>}
                          </span>
                        )}
                      </div>
                      <div className="relative">
                        <input
                          required
                          type={showAuthConfirmPass ? "text" : "password"}
                          name="confirmPassword"
                          value={authConfirmPassInput}
                          onChange={e => setAuthConfirmPassInput(e.target.value)}
                          placeholder="Re-enter password"
                          className="w-full text-xs font-medium pr-10"
                        />
                        <button
                          type="button"
                          onClick={() => setShowAuthConfirmPass(!showAuthConfirmPass)}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink/50 hover:text-ink transition flex items-center"
                          title={showAuthConfirmPass ? "Hide password" : "Show password"}
                        >
                          {showAuthConfirmPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    {/* Registration OTP with Real Send OTP Button */}
                    <div>
                      <label className="block text-[11px] font-bold text-ink/80 mb-1">
                        One-Time Verification OTP <span className="text-rose-600">*</span>
                      </label>
                      <div className="flex gap-2">
                        <input
                          required
                          name="otp"
                          inputMode="numeric"
                          maxLength={6}
                          onInput={e => { e.target.value = sanitizeDigits(e.target.value, 6); }}
                          placeholder="6-digit OTP"
                          className="flex-1 text-xs font-mono tracking-widest text-center font-bold"
                        />
                        <button
                          type="button"
                          disabled={isSendingOtp || otpCooldown > 0}
                          onClick={() => handleSendOtp('register')}
                          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition shadow-sm border ${
                            otpCooldown > 0 || isSendingOtp
                              ? 'bg-ink/10 text-ink/40 cursor-not-allowed border-ink/10'
                              : 'bg-ink text-gold hover:bg-brass hover:text-ink border-ink'
                          }`}
                        >
                          {isSendingOtp ? 'Sending...' : otpCooldown > 0 ? `Resend (${otpCooldown}s)` : 'Send OTP'}
                        </button>
                      </div>
                      <p className="text-[10px] text-ink/50 mt-1">
                        We send a 6-digit SMS OTP to verify mobile ownership once.
                      </p>
                    </div>
                  </>
                )}

                {/* Real-time Submitting Progress Notification */}
                {isAuthSubmitting && (
                  <div className="p-3 bg-bone rounded-xl border border-brass/50 flex items-center gap-3 shadow-inner animate-pulse">
                    <div className="w-8 h-8 rounded-full bg-ink flex items-center justify-center shrink-0 border border-brass/50 shadow-xs">
                      <AuraMark className="w-4 h-4 text-brass animate-spin" />
                    </div>
                    <div className="flex-1 min-w-0 text-left">
                      <p className="text-xs font-bold text-ink">
                        {authModal === 'login' ? 'Connecting to Orayve Security Vault' : 'Creating New Member Record'}
                      </p>
                      <p className="text-[10px] text-ink/70 truncate">
                        {authModal === 'login' ? 'Verifying bcrypt credentials...' : 'Assigning 500 Aura points & registering phone...'}
                      </p>
                    </div>
                    <span className="text-[10px] uppercase tracking-wider font-extrabold text-brass px-2 py-0.5 rounded-full bg-brass/10 border border-brass/30 shrink-0">
                      Loading
                    </span>
                  </div>
                )}

                {/* Primary Action Button with Luxury Loading Animation */}
                <button
                  type="submit"
                  disabled={isAuthSubmitting}
                  className={`w-full py-3.5 rounded-xl font-extrabold text-xs transition duration-200 shadow-lg mt-2 uppercase tracking-wider relative overflow-hidden ${
                    isAuthSubmitting
                      ? 'bg-ink/85 text-gold border border-brass/50 cursor-not-allowed shadow-inner'
                      : 'bg-ink text-bone hover:bg-brass hover:text-ink active:scale-[0.99] border border-ink cursor-pointer'
                  }`}
                >
                  {isAuthSubmitting ? (
                    <div className="flex items-center justify-center gap-2.5">
                      <svg className="animate-spin h-4 w-4 text-gold shrink-0" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-80" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      <span className="tracking-widest uppercase font-extrabold text-[11px] text-bone">
                        {authModal === 'login' ? 'Authenticating Vault Access...' : 'Crafting Membership & Initializing Vault...'}
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center gap-2">
                      {authModal === 'login' ? (
                        <span className="inline-flex items-center gap-1.5"><Lock className="w-3.5 h-3.5" /> Sign In to Account</span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5"><Sparkles className="w-3.5 h-3.5" /> Verify Mobile &amp; Complete Registration</span>
                      )}
                      <span className="text-gold">→</span>
                    </div>
                  )}
                </button>

                {/* Bottom switcher helper */}
                <div className="pt-2 text-center border-t border-ink/10">
                  {authModal === 'login' ? (
                    <p className="text-xs text-ink/70">
                      New to ORAYVE?{' '}
                      <button
                        type="button"
                        onClick={() => setAuthModal('reg')}
                        className="font-bold text-brass hover:text-ink hover:underline transition"
                      >
                        Create an account →
                      </button>
                    </p>
                  ) : (
                    <p className="text-xs text-ink/70">
                      Already registered?{' '}
                      <button
                        type="button"
                        onClick={() => setAuthModal('login')}
                        className="font-bold text-brass hover:text-ink hover:underline transition"
                      >
                        Sign In with Password →
                      </button>
                    </p>
                  )}
                </div>

                <p className="text-[10px] text-ink/50 text-center">
                  Protected with bcrypt password encryption & Neon PostgreSQL persistence.
                </p>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* FIRST-TIME REGISTRATION SKY-TO-SCREEN WELCOME CELEBRATION MODAL      */}
      {/* ==================================================================== */}
      {welcomeCelebrationUser && (() => {
        // Select 4 iconic signature showcase pieces from the catalog for the sky-to-screen cascade
        const showcaseProducts = [
          products.find(p => p.cat === 'Rings') || products[0],
          products.find(p => p.cat === 'Chains & Necklaces') || products[1],
          products.find(p => p.cat === 'Wallets') || products[2],
          products.find(p => p.cat === 'Handbags' || p.cat === 'Gents Wrist Watches') || products[3]
        ].filter(Boolean);

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto bg-black/85 backdrop-blur-md">
            {/* Background Animated Stardust Specks */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              <div className="absolute top-0 left-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl animate-pulse" />
              <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-brass/15 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
              {/* Floating particles */}
              {[...Array(12)].map((_, i) => (
                <div
                  key={i}
                  className="absolute rounded-full bg-gold/60"
                  style={{
                    width: `${(i % 3) + 2}px`,
                    height: `${(i % 3) + 2}px`,
                    top: `${(i * 8.5) % 95}%`,
                    left: `${(i * 11) % 92}%`,
                    animation: `stardustFloat ${6 + (i % 5)}s linear infinite`,
                    animationDelay: `${(i * 0.4)}s`
                  }}
                />
              ))}
            </div>

            <div className="relative w-full max-w-4xl bg-gradient-to-b from-[#1C1B29] via-[#242233] to-[#161520] rounded-3xl border border-brass/50 shadow-2xl p-5 sm:p-8 text-center text-bone my-auto overflow-hidden">
              {/* Top Radial Glow Bar */}
              <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-brass to-transparent" />

              {/* Action Controls in Header: Sound Replay & Close */}
              <div className="flex justify-between items-center mb-2">
                <button
                  type="button"
                  onClick={playLuxuryWelcomeChime}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-brass/20 border border-brass/30 text-gold text-[11px] font-bold transition cursor-pointer shadow-xs"
                  title="Replay luxury audio chime"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Replay Chime</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setWelcomeCelebrationUser(null);
                    setAuthModal(null);
                    setView('store');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                    showToast(`Welcome to ORAYVE, ${welcomeCelebrationUser.name.split(' ')[0]}! Explore our curated vault.`);
                  }}
                  className="w-8 h-8 rounded-full border border-bone/20 flex items-center justify-center text-bone/70 hover:text-bone hover:bg-white/10 text-xs font-bold transition cursor-pointer"
                  title="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Royal Crown Monogram & Initiation Badge */}
              <div className="flex flex-col items-center justify-center">
                <div className="relative w-14 h-14 rounded-full bg-brass/20 border border-brass/60 flex items-center justify-center shadow-lg mb-2">
                  <Crown className="w-7 h-7 text-gold animate-bounce" />
                  <div className="absolute inset-0 rounded-full border border-gold/40 animate-ping opacity-30" />
                </div>
                <span className="text-[10px] sm:text-xs uppercase tracking-[0.3em] font-extrabold text-gold inline-flex items-center gap-2">
                  <AuraMark className="w-3 h-3 text-gold" /> Exclusive Member Initiation <AuraMark className="w-3 h-3 text-gold" />
                </span>
              </div>

              {/* Grand Typography: WELCOME TO ORAYVE */}
              <div className="animate-celestial-title mt-2 space-y-1">
                <h1 className="serif text-3xl sm:text-5xl font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-100 to-amber-300 drop-shadow-md">
                  WELCOME TO ORAYVE
                </h1>
                <p className="text-xs sm:text-sm font-medium tracking-wider text-bone/80 uppercase">
                  Small Details. Big Presence.
                </p>
                <p className="text-xs sm:text-sm text-bone/90 max-w-lg mx-auto pt-1">
                  Honored to welcome you to the Private Vault, <span className="text-gold font-bold">{welcomeCelebrationUser.name}</span>. Your membership has been inaugurated.
                </p>
              </div>

              {/* Welcome Bonus Perk Pill */}
              <div className="inline-flex items-center gap-2 px-4 py-2 mt-3 rounded-full bg-brass/15 border border-brass/40 text-amber-200 text-xs font-bold shadow-md">
                <Sparkles className="w-3.5 h-3.5 text-gold" />
                <span>500 Aura Welcome Points Credited to Your Passbook</span>
                <Sparkles className="w-3.5 h-3.5 text-gold" />
              </div>

              {/* SKY-TO-SCREEN PRODUCT CASCADE */}
              <div className="mt-6 mb-4">
                <div className="flex items-center justify-center gap-2 mb-3">
                  <span className="h-px w-8 bg-brass/40" />
                  <span className="text-[10px] sm:text-xs uppercase tracking-widest font-extrabold text-gold inline-flex items-center gap-2">
                    <AuraMark className="w-3 h-3 text-gold" /> Signature Pieces Arrived from the Vault <AuraMark className="w-3 h-3 text-gold" />
                  </span>
                  <span className="h-px w-8 bg-brass/40" />
                </div>

                {/* Staggered Animated Cards Dropping From Sky */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 text-left">
                  {showcaseProducts.map((p, idx) => {
                    const animClass = idx === 0 
                      ? 'animate-drop-sky-1' 
                      : idx === 1 
                        ? 'animate-drop-sky-2' 
                        : idx === 2 
                          ? 'animate-drop-sky-3' 
                          : 'animate-drop-sky-4';
                    const price = p.v && p.v[0] ? p.v[0].price : 999;
                    const prodPhoto = (p.imgs && p.imgs[0]) || (p.v && p.v[0] ? imgUrl(p.v[0]) : null) || (p.images && p.images[0]) || FB;

                    return (
                      <div
                        key={p.id || idx}
                        className={`${animClass} group relative rounded-2xl bg-black/40 border border-brass/40 p-2.5 sm:p-3 hover:border-gold hover:bg-black/60 transition duration-300 shadow-xl overflow-hidden cursor-pointer`}
                        onClick={() => {
                          setWelcomeCelebrationUser(null);
                          setDetailProduct(p);
                          setView('product');
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                      >
                        {/* Shimmer Glint Effect */}
                        <div className="glint-overlay" />

                        {/* Image with hover zoom */}
                        <div className="relative aspect-square rounded-xl overflow-hidden bg-ink/50 mb-2 border border-white/5">
                          <img
                            src={prodPhoto}
                            alt={p.title}
                            className="w-full h-full object-cover group-hover:scale-108 transition duration-500"
                          />
                          <span className="absolute top-1.5 left-1.5 text-[9px] px-1.5 py-0.5 rounded-md bg-black/75 text-gold font-bold uppercase tracking-wider backdrop-blur-xs border border-gold/30">
                            {p.cat}
                          </span>
                        </div>

                        {/* Title & Price */}
                        <div className="space-y-0.5 min-w-0">
                          <h3 className="serif text-xs sm:text-sm font-bold text-bone truncate group-hover:text-gold transition">
                            {p.title}
                          </h3>
                          <div className="flex items-center justify-between pt-0.5">
                            <span className="text-xs font-bold text-amber-200">
                              ₹{price.toLocaleString('en-IN')}
                            </span>
                            <span className="text-[10px] text-brass group-hover:translate-x-0.5 transition font-bold">
                              Inspect →
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Primary Call to Action Button */}
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setWelcomeCelebrationUser(null);
                    setAuthModal(null);
                    setView('store');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                    showToast(`Welcome to ORAYVE! Your private vault is ready.`);
                  }}
                  className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-brass via-gold to-brass text-ink font-extrabold text-xs uppercase tracking-widest hover:brightness-110 active:scale-95 transition shadow-lg shadow-brass/25 cursor-pointer inline-flex items-center justify-center gap-2"
                >
                  <AuraMark className="w-3.5 h-3.5 text-ink" /> Enter Orayve &amp; Begin Shopping <AuraMark className="w-3.5 h-3.5 text-ink" />
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ==================================================================== */}
      {/* HELP & POLICIES MODAL                                                */}
      {/* ==================================================================== */}
      {infoTopic && (() => {
        const isHelpMenu = infoTopic === 'help';
        const topicData = INFO[infoTopic] || INFO.about;

        return (
          <div className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4">
            <div className="bg-bone rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 space-y-3 text-sm leading-relaxed shadow-2xl border border-ink/10">
              <div className="flex justify-between items-center border-b border-ink/10 pb-2">
                <h2 className="serif text-2xl font-bold">
                  {isHelpMenu ? 'Help &amp; Policies' : topicData[0]}
                </h2>
                <button onClick={() => setInfoTopic(null)} className="text-sm font-bold p-1 inline-flex items-center justify-center"><X className="w-4 h-4" /></button>
              </div>

              {isHelpMenu ? (
                <div className="grid gap-2 pt-2">
                  {TOPICS.map(([key, label]) => (
                    <button
                      key={key}
                      onClick={() => setInfoTopic(key)}
                      className="text-left px-4 py-3 rounded-xl bg-white border border-ink/10 hover:border-brass text-sm font-semibold transition flex justify-between items-center"
                    >
                      <span>{label}</span>
                      <span className="text-brass">→</span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="space-y-2 pt-2 text-xs leading-relaxed text-ink/90">
                  {topicData[1].map((para, i) => (
                    <p key={i}>
                      {String(para)
                        .split(/<br\s*\/?>/i)
                        .map((line, lIdx) => (
                          <React.Fragment key={lIdx}>
                            {lIdx > 0 && <br />}
                            {line.split(/(<b>.*?<\/b>)/i).map((seg, sIdx) =>
                              /^<b>.*<\/b>$/i.test(seg) ? (
                                <strong key={sIdx}>{seg.replace(/^<b>|<\/b>$/gi, '')}</strong>
                              ) : (
                                <React.Fragment key={sIdx}>{seg}</React.Fragment>
                              )
                            )}
                          </React.Fragment>
                        ))}
                    </p>
                  ))}
                </div>
              )}

              {!isHelpMenu && (
                <div className="pt-3 border-t border-ink/10 flex gap-4 text-xs font-bold">
                  <button onClick={() => setInfoTopic('help')} className="text-brass hover:underline">
                    ← All topics
                  </button>
                  <button onClick={() => setInfoTopic('contact')} className="text-brass hover:underline">
                    Contact us
                  </button>
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {/* ==================================================================== */}
      {/* TAX INVOICE MODAL (Official Indian GST Tax Invoice Rule 46 Compliant) */}
      {/* ==================================================================== */}
      {invoiceModalOrder && (() => {
        const gst = computeOrderGstDetails(invoiceModalOrder);
        const addr = invoiceModalOrder.addr || {};
        const stateName = addr.state || 'Karnataka';

        return (
          <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto animate-in fade-in duration-150">
            <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-brass/40 my-3 sm:my-6">
              
              {/* Modal Top Action Bar */}
              <div className="sticky top-0 z-20 flex flex-wrap justify-between items-center gap-2 p-3 sm:p-4 bg-bone/95 backdrop-blur-sm border-b border-ink/10">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-brass/15 border border-brass/30 flex items-center justify-center text-brass shrink-0">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <b className="text-xs sm:text-sm text-ink block font-bold">Official GST Tax Invoice</b>
                    <span className="text-[10px] text-ink/60 font-mono">{invoiceModalOrder.inv || invoiceModalOrder.id}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => window.print()}
                    className="px-3 py-1.5 rounded-lg bg-white border border-ink/20 text-ink text-xs font-bold hover:bg-bone transition shadow-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Print / Save</span>
                  </button>
                  <a
                    href={`/api/orders/${invoiceModalOrder.id}/invoice`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-brass text-ink text-xs font-bold hover:opacity-90 transition shadow-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" /> <span>Download PDF</span>
                  </a>
                  <button
                    onClick={() => setInvoiceModalOrder(null)}
                    className="w-8 h-8 rounded-full border border-ink/15 hover:bg-rose-50 hover:text-rose-700 font-bold text-sm flex items-center justify-center transition cursor-pointer"
                    title="Close"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Printable Invoice Body */}
              <div id="inv" className="p-4 sm:p-7 text-xs space-y-4">
                
                {/* Header: Company & Tax Invoice Metadata */}
                <div className="flex flex-wrap justify-between items-start gap-4 border-b border-ink/10 pb-4">
                  <div>
                    <p className="serif text-2xl font-bold tracking-tight text-ink">Orayve</p>
                    <p className="text-brass font-bold text-[10px] uppercase tracking-widest">
                      Small Details. Big Presence.
                    </p>
                    <p className="text-ink/75 mt-1 font-medium text-[11px]">
                      ORAYVE Retail India Pvt. Ltd. · Bengaluru, Karnataka<br />
                      GSTIN: <b className="font-mono text-ink">29AABCO1234M1Z5</b> · State Code: <b className="font-mono">29 (KA)</b><br />
                      support@orayve.in · www.orayve.in
                    </p>
                  </div>
                  <div className="text-right sm:text-right">
                    <span className="px-2.5 py-1 rounded bg-brass/15 border border-brass/40 text-brass text-[10px] font-black uppercase tracking-wider inline-block mb-1">
                      TAX INVOICE
                    </span>
                    <p className="text-ink/50 text-[10px]">Rule 46 of CGST Rules, 2017</p>
                    <p className="font-bold text-ink mt-1 font-mono text-xs">Invoice: {invoiceModalOrder.inv || invoiceModalOrder.id}</p>
                    <p className="text-ink/70 font-mono text-[11px]">Order: {invoiceModalOrder.id}</p>
                    <p className="text-ink/60 text-[11px]">Date: {invoiceModalOrder.at}</p>
                    <p className="text-emerald-700 font-bold text-[11px]">Payment: {invoiceModalOrder.pay || 'UPI'} · PAID</p>
                  </div>
                </div>

                {/* Billing & Shipping Details */}
                <div className="grid sm:grid-cols-2 gap-4 p-3.5 rounded-xl bg-bone/40 border border-ink/10">
                  <div>
                    <p className="text-[10px] uppercase font-bold text-brass tracking-wider mb-1">Billed &amp; Shipped To (Recipient)</p>
                    <b className="text-ink text-sm block">{addr.name || 'Valued Customer'}</b>
                    <p className="text-ink/70 text-[11px] mt-0.5 leading-relaxed font-medium">
                      {addr.flat ? `${addr.flat}, ` : ''}{addr.street || addr.address || ''}<br />
                      {addr.city}, {stateName} — <span className="font-mono font-bold text-ink">{addr.pin || addr.pincode}</span>
                    </p>
                    <p className="text-ink/60 text-[11px] mt-1 font-semibold inline-flex items-center gap-1"><Phone className="w-3 h-3 text-brass" /> +91 {addr.phone || addr.mobile || invoiceModalOrder.mobile}</p>
                  </div>
                  <div className="sm:text-right space-y-1">
                    <p className="text-[10px] uppercase font-bold text-brass tracking-wider mb-1">Supply Particulars</p>
                    <p className="text-[11px] text-ink/70">Place of Supply: <b className="text-ink">{stateName}</b></p>
                    <p className="text-[11px] text-ink/70">Country of Origin: <b className="text-ink">India</b></p>
                    <p className="text-[11px] text-ink/70">Reverse Charge Applicable: <b className="text-ink">No</b></p>
                    <p className="text-[11px] text-ink/70">Transaction: <b className="text-ink">B2C Retail E-Commerce</b></p>
                  </div>
                </div>

                {/* Itemized Table with Category-wise GST Calculation */}
                <div className="overflow-x-auto rounded-xl border border-ink/10">
                  <table className="w-full min-w-[620px] text-left text-xs divide-y divide-ink/10">
                    <thead className="bg-bone text-ink font-bold text-[11px]">
                      <tr>
                        <th className="p-2.5 w-8">#</th>
                        <th className="p-2.5">Item Description &amp; SKU</th>
                        <th className="p-2.5 text-center">HSN</th>
                        <th className="p-2.5 text-center">Qty</th>
                        <th className="p-2.5 text-right">Gross (₹)</th>
                        <th className="p-2.5 text-right">Taxable (₹)</th>
                        <th className="p-2.5 text-center">GST %</th>
                        <th className="p-2.5 text-right">CGST (₹)</th>
                        <th className="p-2.5 text-right">SGST (₹)</th>
                        <th className="p-2.5 text-right">Total (₹)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-ink/10 bg-white">
                      {gst.itemDetails.map(item => (
                        <tr key={item.index} className="hover:bg-bone/30 transition-colors">
                          <td className="p-2.5 text-ink/50 text-center font-mono">{item.index}</td>
                          <td className="p-2.5">
                            <b className="text-ink block">{item.title}</b>
                            <span className="text-[10px] text-ink/60 block">{item.cat} · {item.color} · SKU: {item.sku}</span>
                          </td>
                          <td className="p-2.5 text-center font-mono text-[11px]">{item.hsn}</td>
                          <td className="p-2.5 text-center font-bold">{item.qty}</td>
                          <td className="p-2.5 text-right font-mono">{inr(item.grossLine)}</td>
                          <td className="p-2.5 text-right font-mono font-medium">{inr(item.taxableVal)}</td>
                          <td className="p-2.5 text-center">
                            <span className="px-1.5 py-0.5 rounded bg-brass/15 text-brass font-bold text-[10px] font-mono">
                              {item.gstRate}%
                            </span>
                          </td>
                          <td className="p-2.5 text-right font-mono text-ink/75">
                            {inr(item.cgst)}<br />
                            <span className="text-[9px] text-ink/45">({item.cgstRate}%)</span>
                          </td>
                          <td className="p-2.5 text-right font-mono text-ink/75">
                            {inr(item.sgst)}<br />
                            <span className="text-[9px] text-ink/45">({item.sgstRate}%)</span>
                          </td>
                          <td className="p-2.5 text-right font-bold font-mono text-ink">
                            {inr(item.total)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* HSN Tax Summary & Financial Totals */}
                <div className="grid sm:grid-cols-12 gap-4 items-start pt-1">
                  
                  {/* Left: Category HSN Tax Breakdown Box */}
                  <div className="sm:col-span-7 rounded-xl bg-bone/30 border border-ink/10 p-3 space-y-2">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-brass flex items-center gap-1.5">
                      <BarChart3 className="w-3.5 h-3.5" /> Category HSN Tax Classification Breakdown
                    </p>
                    <table className="w-full text-[11px] text-left">
                      <thead>
                        <tr className="border-b border-ink/10 text-ink/60">
                          <th className="pb-1">HSN / Rate</th>
                          <th className="pb-1 text-right">Taxable Val</th>
                          <th className="pb-1 text-right">CGST</th>
                          <th className="pb-1 text-right">SGST</th>
                          <th className="pb-1 text-right">Total Tax</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-ink/5">
                        {Object.entries(gst.rateBreakdown).map(([rateKey, data]) => (
                          <tr key={rateKey}>
                            <td className="py-1 font-mono font-semibold">
                              {data.hsn} <span className="text-brass">({rateKey})</span>
                            </td>
                            <td className="py-1 text-right font-mono">{inr(data.taxable)}</td>
                            <td className="py-1 text-right font-mono">{inr(data.cgst)}</td>
                            <td className="py-1 text-right font-mono">{inr(data.sgst)}</td>
                            <td className="py-1 text-right font-mono font-bold">{inr(data.totalGst)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <p className="text-[10px] text-ink/50 pt-1 border-t border-ink/10">
                      Prices are inclusive of GST. Tax split 50% CGST + 50% SGST for intra-state supply.
                    </p>
                  </div>

                  {/* Right: Order Financials Calculation */}
                  <div className="sm:col-span-5 rounded-xl bg-white border border-ink/15 p-3.5 space-y-1.5 shadow-xs">
                    <div className="flex justify-between text-xs">
                      <span className="text-ink/70">Subtotal (Gross Value):</span>
                      <span className="font-mono font-semibold">{inr(gst.subtotalGross)}</span>
                    </div>
                    {Number(gst.discount || invoiceModalOrder.disc || 0) > 0 && (
                      <div className="flex justify-between text-xs text-emerald-800 font-bold bg-emerald-50 px-1.5 py-1 rounded-md border border-emerald-200">
                        <span>Coupon Share ({invoiceModalOrder.coupon || 'PROMO'}):</span>
                        <span className="font-mono font-black">−{inr(Number(gst.discount || invoiceModalOrder.disc || 0))}</span>
                      </div>
                    )}
                    {invoiceModalOrder.auraPoints > 0 && (
                      <div className="flex justify-between text-xs text-amber-800 font-extrabold bg-amber-50 p-1 rounded-md border border-amber-200">
                        <span className="flex items-center gap-1">
                          <AuraMark className="w-3 h-3 text-amber-600" />
                          <span>Aura Points Redeemed ({invoiceModalOrder.auraPoints} Pts):</span>
                        </span>
                        <span className="font-mono font-black">−{inr(invoiceModalOrder.auraPoints)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-xs pt-1 border-t border-ink/10">
                      <span className="text-ink/70">Total Taxable Value:</span>
                      <span className="font-mono font-semibold">{inr(gst.taxableSubtotal)}</span>
                    </div>
                    <div className="flex justify-between text-[11px] text-ink/65">
                      <span>Central Tax (CGST):</span>
                      <span className="font-mono">{inr(gst.totalCgst)}</span>
                    </div>
                    <div className="flex justify-between text-[11px] text-ink/65">
                      <span>State Tax (SGST):</span>
                      <span className="font-mono">{inr(gst.totalSgst)}</span>
                    </div>
                    <div className="flex justify-between text-xs font-semibold text-brass pt-1 border-t border-dashed border-ink/15">
                      <span>Total Tax Amount (GST):</span>
                      <span className="font-mono font-bold">{inr(gst.totalGst)}</span>
                    </div>
                    <div className="flex justify-between items-baseline font-bold text-sm sm:text-base border-t-2 border-ink pt-2 text-ink">
                      <span>Grand Total:</span>
                      <span className="font-mono font-black text-ink">{inr(gst.grandTotal)}</span>
                    </div>
                    <p className="text-[10px] text-ink/60 italic pt-1">
                      {numberToWordsInr(gst.grandTotal)}
                    </p>
                  </div>
                </div>

                {/* Legal & Compliance Declaration */}
                <div className="p-3 rounded-xl bg-bone/50 border border-brass/30 text-[10px] space-y-1 text-ink/75 leading-relaxed">
                  <p>
                    <b>Declaration:</b> We declare that this invoice shows the actual price of the goods described and that all particulars are true and correct. Taxes have been charged as per applicable Goods and Services Tax laws.
                  </p>
                  <p>
                    <b>7-Day Return &amp; Replacement Policy:</b> Eligible within 7 days of delivery in original packaging. Country of origin: India. For any return or tax inquiry, email: support@orayve.in.
                  </p>
                  <div className="pt-2 flex justify-between items-end border-t border-ink/10 mt-2">
                    <span className="font-mono text-[9px] text-ink/50">Computer generated tax invoice · No physical signature required</span>
                    <div className="text-right">
                      <p className="font-bold text-ink text-[11px]">For ORAYVE Retail India Pvt. Ltd.</p>
                      <p className="text-brass font-bold text-[10px]">Authorized Signatory</p>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          </div>
        );
      })()}

      {/* ==================================================================== */}
      {/* VERIFIED BUYER WRITE REVIEW MODAL                                    */}
      {/* ==================================================================== */}
      {reviewModalProduct && (
        <div 
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-hidden animate-in fade-in duration-200"
          onClick={e => { if (e.target === e.currentTarget && !isSubmittingReview) setReviewModalProduct(null); }}
        >
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[92vh] sm:max-h-[88vh] flex flex-col shadow-2xl border border-brass/40 overflow-hidden my-auto animate-in zoom-in-95 duration-150">
            {/* Modal Header (Pinned) */}
            <div className="shrink-0 p-4 sm:p-5 pb-3 border-b border-ink/10 bg-white z-10 flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src={imgUrl(reviewModalProduct.v?.[0])}
                  alt={reviewModalProduct.title}
                  className="w-12 h-12 rounded-lg object-cover border border-ink/10 shrink-0"
                  onError={e => { e.currentTarget.src = FB; }}
                />
                <div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 uppercase inline-flex items-center gap-1">
                    <Check className="w-3 h-3" /> Verified Purchase Review
                  </span>
                  <h3 className="font-bold text-sm text-ink line-clamp-1 mt-0.5">
                    {reviewModalProduct.title}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setReviewModalProduct(null)}
                className="w-8 h-8 rounded-full border border-ink/20 flex items-center justify-center text-ink/60 hover:text-ink hover:bg-bone font-bold text-sm transition shrink-0 cursor-pointer"
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitReview} className="flex-1 flex flex-col min-h-0 overflow-hidden">
              <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 text-xs overscroll-contain">
                {/* Star Rating Picker */}
                <div className="space-y-1.5 text-center p-3 rounded-xl bg-bone/50 border border-ink/10">
                  <label className="block text-xs font-bold text-ink uppercase tracking-wider text-brass">
                    Overall Rating
                  </label>
                  <div className="flex justify-center items-center gap-2">
                    {[1, 2, 3, 4, 5].map(star => (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setReviewRating(star)}
                        className="p-1 transition hover:scale-110 focus:outline-hidden cursor-pointer"
                      >
                        <Star className={`w-7 h-7 ${star <= reviewRating ? 'text-brass fill-brass' : 'text-ink/20'}`} />
                      </button>
                    ))}
                  </div>
                  <p className="text-[11px] font-bold text-ink/70 inline-flex items-center justify-center gap-1">
                    <Star className="w-3.5 h-3.5 text-brass fill-brass" />
                    <span>
                      {reviewRating === 5 && '5/5 - Loved it! Exceptional Luxury Quality'}
                      {reviewRating === 4 && '4/5 - Very Good, Met Expectations'}
                      {reviewRating === 3 && '3/5 - Average / Fair Quality'}
                      {reviewRating === 2 && '2/5 - Below Expectations'}
                      {reviewRating === 1 && '1/5 - Unsatisfied'}
                    </span>
                  </p>
                </div>

                {/* Headline */}
                <div>
                  <label className="block text-[11px] font-semibold text-ink/70 mb-1">Review Headline *</label>
                  <input
                    required
                    value={reviewHeadline}
                    onChange={e => setReviewHeadline(e.target.value)}
                    placeholder="e.g. Luxurious leather aroma, pristine packaging!"
                    className="w-full text-xs"
                  />
                </div>

                {/* Comment Text */}
                <div>
                  <label className="block text-[11px] font-semibold text-ink/70 mb-1">Your Detailed Experience *</label>
                  <textarea
                    required
                    rows={4}
                    value={reviewComment}
                    onChange={e => setReviewComment(e.target.value)}
                    placeholder="Tell us about the unboxing experience, leather texture, stitching, card capacity, color finish, and delivery speed..."
                    className="w-full text-xs"
                  />
                </div>

                {/* Live Photos of Received Product */}
                <div className="space-y-2 p-3 rounded-xl bg-bone/30 border border-ink/10">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-bold text-ink flex items-center gap-1.5">
                      <Camera className="w-3.5 h-3.5 text-brass" /> Attach Live Photos of Product Received ({reviewPhotos.length})
                    </label>
                    <label className="px-2.5 py-1 rounded bg-ink text-bone font-bold text-[10px] hover:bg-ink/80 cursor-pointer shadow-xs">
                      <span>+ Upload Photos</span>
                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={handleReviewPhotoUpload}
                        className="hidden"
                      />
                    </label>
                  </div>

                  {/* Photo URL option */}
                  <div className="flex gap-2">
                    <input
                      value={reviewPhotoUrlInput}
                      onChange={e => setReviewPhotoUrlInput(e.target.value)}
                      onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleAddReviewPhotoUrl(); } }}
                      placeholder="Or paste photo link (https://...)"
                      className="flex-1 text-[11px]"
                    />
                    <button
                      type="button"
                      onClick={handleAddReviewPhotoUrl}
                      className="px-2.5 py-1 rounded bg-brass text-ink font-bold text-[10px]"
                    >
                      Attach
                    </button>
                  </div>

                  {/* Thumbnail strip */}
                  {reviewPhotos.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {reviewPhotos.map((ph, idx) => (
                        <div key={idx} className="relative w-14 h-14 rounded-lg overflow-hidden border border-ink/20 group">
                          <img src={ph} alt="Customer preview" className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => handleRemoveReviewPhoto(idx)}
                            className="absolute inset-0 bg-ink/70 text-white font-bold text-xs opacity-0 group-hover:opacity-100 flex items-center justify-center transition cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Submit Buttons (Pinned) */}
              <div className="shrink-0 p-3 sm:p-4 px-4 sm:px-5 border-t border-ink/10 bg-white/95 backdrop-blur-xs flex items-center justify-end gap-2.5 z-10">
                <button
                  type="button"
                  onClick={() => setReviewModalProduct(null)}
                  className="px-4 py-2 rounded-xl border border-ink/20 font-bold hover:bg-bone text-xs text-ink transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingReview}
                  className="px-5 py-2 rounded-xl bg-ink text-bone font-bold hover:bg-brass hover:text-ink shadow-md text-xs flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
                >
                  {isSubmittingReview ? (
                    <>
                      <span className="animate-spin text-brass">●</span>
                      <span>Publishing...</span>
                    </>
                  ) : (
                    <span>Submit Verified Review</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MULTI-ITEM ORDER: SELECT PRODUCT TO REVIEW MODAL                    */}
      {/* ==================================================================== */}
      {orderSelectReviewModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-lg w-[95vw] sm:w-full max-h-[92vh] overflow-y-auto p-4 sm:p-6 space-y-5 shadow-2xl border border-brass/40 my-auto">
            <div className="flex items-start justify-between pb-3 border-b border-ink/10">
              <div>
                <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-900 uppercase">
                  Order #{orderSelectReviewModal.id}
                </span>
                <h3 className="font-bold text-base text-ink mt-1">
                  Which product would you like to review?
                </h3>
                <p className="text-xs text-ink/60 mt-0.5">
                  Select an item from your delivery to share your rating and review.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOrderSelectReviewModal(null)}
                className="w-7 h-7 rounded-full border border-ink/20 flex items-center justify-center text-ink/60 hover:text-ink hover:bg-bone font-bold text-xs"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-2.5 max-h-[60vh] overflow-y-auto pr-1">
              {(orderSelectReviewModal.items || []).map((item, idx) => {
                const cleanTitle = (item.title || '').trim().toLowerCase();
                const matchedProd = products.find(prod => 
                  (item.pid && prod.id === item.pid) ||
                  prod.title.trim().toLowerCase() === cleanTitle ||
                  (cleanTitle && prod.title.toLowerCase().includes(cleanTitle)) ||
                  (cleanTitle && cleanTitle.includes(prod.title.toLowerCase()))
                ) || products.find(prod => prod.cat === item.cat) || products[0];
                const matchedVar = matchedProd?.v?.find(v => v.id === item.vid || v.color?.toLowerCase() === (item.color || '').toLowerCase()) || matchedProd?.v?.[0];
                const itemPhoto = item.img || (matchedVar?.photo ? imgUrl(matchedVar) : null) || (matchedProd?.imgs?.[0]) || FB;

                const userPhoneClean = (currentUser?.mobile || currentUser?.phone || '').replace(/\D/g, '').slice(-10);
                const existingReview = reviews.find(r => 
                  r.pid === matchedProd.id &&
                  (r.mobile && userPhoneClean && r.mobile.replace(/\D/g, '').slice(-10) === userPhoneClean)
                );

                return (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl border border-ink/10 hover:border-brass transition bg-bone/30"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={itemPhoto}
                        alt={item.title}
                        className="w-12 h-12 rounded-lg object-cover border border-ink/10 bg-white shrink-0"
                        onError={e => { e.currentTarget.src = FB; }}
                      />
                      <div className="min-w-0">
                        <p className="font-bold text-xs text-ink line-clamp-1">{item.title}</p>
                        <p className="text-[11px] text-ink/60 mt-0.5">
                          {item.color || 'Standard'} · {inr(item.price)}
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0">
                      {existingReview ? (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                          <Check className="w-3.5 h-3.5" /> Reviewed <Star className="w-3 h-3 fill-amber-500 text-amber-500 ml-0.5" /> {existingReview.rate || 5}
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => startReviewForItem(orderSelectReviewModal, item, matchedProd)}
                          className="px-3 py-1.5 rounded-lg bg-brass text-ink font-bold text-xs hover:opacity-90 transition shadow-xs flex items-center gap-1.5"
                        >
                          <Star className="w-3.5 h-3.5 fill-ink" /> Write Review
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-2 border-t border-ink/10 flex justify-end">
              <button
                type="button"
                onClick={() => setOrderSelectReviewModal(null)}
                className="px-4 py-2 rounded-xl border border-ink/20 font-bold hover:bg-bone text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* SEQUENTIAL MULTI-ITEM REVIEW CONTINUATION PROMPT                     */}
      {/* ==================================================================== */}
      {reviewNextPrompt && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-5 shadow-2xl border border-brass/50 text-center animate-in zoom-in-95 duration-200">
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto text-2xl font-bold border border-emerald-300 shadow-xs">
              ✓
            </div>

            <div className="space-y-1">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold tracking-wider uppercase bg-brass/30 text-ink">
                Review Published!
              </span>
              <h3 className="serif text-xl font-bold text-ink pt-1">
                Share Feedback for Another Product?
              </h3>
              <p className="text-xs text-ink/70">
                You ordered {reviewNextPrompt.remainingCount} more item{reviewNextPrompt.remainingCount > 1 ? 's' : ''} in this package. Would you like to review the next one now?
              </p>
            </div>

            {/* Next Item Preview Card */}
            <div className="flex items-center gap-3 p-3.5 rounded-xl bg-bone border border-brass/40 text-left">
              <img
                src={
                  reviewNextPrompt.nextItem.img ||
                  (reviewNextPrompt.nextProduct.v?.[0]?.photo ? imgUrl(reviewNextPrompt.nextProduct.v[0]) : null) ||
                  (reviewNextPrompt.nextProduct.imgs?.[0]) ||
                  FB
                }
                alt={reviewNextPrompt.nextItem.title}
                className="w-14 h-14 rounded-xl object-cover border border-ink/10 bg-white shrink-0 shadow-2xs"
                onError={e => { e.currentTarget.src = FB; }}
              />
              <div className="min-w-0 flex-1">
                <span className="text-[10px] uppercase font-bold tracking-wider text-brass block">Next Product</span>
                <b className="text-xs text-ink line-clamp-1 block">{reviewNextPrompt.nextItem.title}</b>
                <span className="text-[11px] text-ink/60 block mt-0.5">
                  Color: {reviewNextPrompt.nextItem.color || 'Standard'}
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  const prompt = reviewNextPrompt;
                  setReviewNextPrompt(null);
                  startReviewForItem(prompt.order, prompt.nextItem, prompt.nextProduct);
                }}
                className="w-full py-2.5 rounded-xl bg-brass text-ink font-bold hover:brightness-105 transition shadow-sm text-xs flex items-center justify-center gap-2"
              >
                <span>⭐</span> Review This Product Now
              </button>

              <button
                type="button"
                onClick={() => {
                  setReviewNextPrompt(null);
                  setOrderReviewContext(null);
                }}
                className="w-full py-2 rounded-xl border border-ink/20 font-bold hover:bg-bone text-xs text-ink/70 transition"
              >
                Maybe Later / Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* CUSTOMER PHOTO LIGHTBOX MODAL                                        */}
      {/* ==================================================================== */}
      {activePhotoModalUrl && (
        <div
          onClick={() => setActivePhotoModalUrl(null)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200"
        >
          <div
            onClick={e => e.stopPropagation()}
            className="relative bg-ink text-bone rounded-2xl max-w-xl w-[95vw] sm:w-full overflow-hidden shadow-2xl border border-brass/40 my-auto"
          >
            {/* Close Button */}
            <button
              onClick={() => setActivePhotoModalUrl(null)}
              className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-black/60 text-white flex items-center justify-center font-bold hover:bg-black transition"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Photo */}
            <div className="bg-black/40 max-h-[70vh] flex items-center justify-center">
              <img
                src={typeof activePhotoModalUrl === 'object' ? activePhotoModalUrl.url : activePhotoModalUrl}
                alt="Enlarged customer photo"
                className="max-h-[70vh] w-auto max-w-full object-contain"
                onError={e => { e.currentTarget.src = FB; }}
              />
            </div>

            {/* Context bar if review details available */}
            {typeof activePhotoModalUrl === 'object' && activePhotoModalUrl.reviewer && (
              <div className="p-4 bg-ink/95 border-t border-brass/20 space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-gold text-sm">{activePhotoModalUrl.reviewer}</span>
                  <span className="text-brass inline-flex items-center gap-0.5">
                    {Array.from({ length: Math.round(activePhotoModalUrl.rate || 5) }).map((_, sIdx) => (
                      <Star key={sIdx} className="w-3 h-3 fill-brass text-brass" />
                    ))}
                  </span>
                </div>
                {activePhotoModalUrl.title && (
                  <p className="font-semibold text-white/90">{activePhotoModalUrl.title}</p>
                )}
                {activePhotoModalUrl.text && (
                  <p className="text-white/70 text-[11px] line-clamp-3">{activePhotoModalUrl.text}</p>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* ORDER CANCELLATION MODAL                                              */}
      {/* ==================================================================== */}
      {cancelModalOrder && (
        <div 
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-hidden animate-in fade-in duration-200"
          onClick={e => { if (e.target === e.currentTarget && !isSubmittingCancel) setCancelModalOrder(null); }}
        >
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[92vh] sm:max-h-[88vh] flex flex-col shadow-2xl border border-brass/40 overflow-hidden my-auto animate-in zoom-in-95 duration-150">
            {/* Header (Pinned) */}
            <div className="shrink-0 p-4 sm:p-5 pb-3 border-b border-ink/10 bg-white z-10 flex items-start justify-between gap-3">
              <div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800 uppercase">
                  Order Cancellation
                </span>
                <h3 className="font-bold text-base sm:text-lg text-ink mt-0.5">
                  Cancel Order #{cancelModalOrder.id}
                </h3>
                <p className="text-xs text-ink/60">
                  Total Value: <b className="text-ink">{inr(cancelModalOrder.total)}</b> · Placed on {cancelModalOrder.at}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCancelModalOrder(null)}
                className="w-8 h-8 rounded-full border border-ink/20 flex items-center justify-center text-ink/60 hover:text-ink hover:bg-bone font-bold text-sm transition shrink-0 cursor-pointer"
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmCancel} className="flex-1 flex flex-col min-h-0 overflow-hidden">
              <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 text-xs overscroll-contain">
                <div>
                  <label className="block text-[11px] font-bold text-ink/80 mb-1">
                    Reason for Cancellation *
                  </label>
                  <CustomSelect
                    value={cancelReason}
                    onChange={setCancelReason}
                    options={[
                      'Found a better price elsewhere',
                      'Ordered by mistake / Duplicate order',
                      'Incorrect delivery address or contact number',
                      'Want to change colorway or size variant',
                      'Delivery timeframe too late',
                      'Payment issue / changed payment method',
                      'Other reason'
                    ]}
                    dark={false}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-ink/80 mb-1">
                    Additional Comments / Feedback
                  </label>
                  <textarea
                    rows={3}
                    value={cancelComments}
                    onChange={e => setCancelComments(e.target.value)}
                    placeholder="Please let us know how we can improve..."
                    className="w-full text-xs"
                  />
                </div>

                {/* Refund Method Selection */}
                <div>
                  <label className="block text-[11px] font-bold text-ink/80 mb-1.5">
                    Select Refund Destination *
                  </label>
                  <div className="grid sm:grid-cols-2 gap-2.5">
                    <label
                      className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition ${
                        cancelRefundMethod === 'WALLET'
                          ? 'border-brass bg-amber-50/60 ring-1 ring-brass/40 shadow-xs'
                          : 'border-ink/15 hover:bg-bone'
                      }`}
                    >
                      <input
                        type="radio"
                        name="cancelRefundMethod"
                        checked={cancelRefundMethod === 'WALLET'}
                        onChange={() => setCancelRefundMethod('WALLET')}
                        className="text-brass focus:ring-brass mt-0.5"
                      />
                      <div>
                        <span className="text-xs font-bold text-ink flex items-center gap-1.5">
                          <AuraMark className="w-3.5 h-3.5 text-amber-600" /> Orayve Aura Wallet
                        </span>
                        <span className="text-[10px] font-bold text-emerald-700 inline-flex items-center gap-1 mt-0.5">
                          <Zap className="w-3 h-3" /> Instant Credit ({inr(cancelModalOrder.total)})
                        </span>
                        <span className="text-[10px] text-ink/50 block">Reflected immediately in passbook (1 Pt = ₹1)</span>
                      </div>
                    </label>

                    <label
                      className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition ${
                        cancelRefundMethod === 'ORIGINAL'
                          ? 'border-brass bg-amber-50/60 ring-1 ring-brass/40 shadow-xs'
                          : 'border-ink/15 hover:bg-bone'
                      }`}
                    >
                      <input
                        type="radio"
                        name="cancelRefundMethod"
                        checked={cancelRefundMethod === 'ORIGINAL'}
                        onChange={() => setCancelRefundMethod('ORIGINAL')}
                        className="text-brass focus:ring-brass mt-0.5"
                      />
                      <div>
                        <span className="text-xs font-bold text-ink flex items-center gap-1.5">
                          <Landmark className="w-3.5 h-3.5 text-brass" /> Original Payment Source
                        </span>
                        <span className="text-[10px] font-bold text-amber-700 block mt-0.5">
                          3 to 5 business days
                        </span>
                        <span className="text-[10px] text-ink/50 block">Credited back to bank/UPI source</span>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Dynamic Notification Card */}
                <div className={`p-3.5 rounded-xl border space-y-1 text-xs transition ${
                  cancelRefundMethod === 'WALLET'
                    ? 'bg-amber-50/80 border-amber-300 text-amber-950'
                    : 'bg-stone-50 border-ink/15 text-ink/80'
                }`}>
                  <p className="font-bold flex items-center gap-1.5 text-xs">
                    {cancelRefundMethod === 'WALLET' ? (
                      <>
                        <AuraMark className="w-3.5 h-3.5 text-amber-600" />
                        <span>Instant Aura Wallet Refund Selected</span>
                      </>
                    ) : (
                      <>
                        <Landmark className="w-3.5 h-3.5 text-brass" />
                        <span>Original Payment Source Refund Selected</span>
                      </>
                    )}
                  </p>
                  <p className="text-[11px] leading-relaxed">
                    {cancelRefundMethod === 'WALLET' ? (
                      <>
                        Refund of <b>{inr(cancelModalOrder.total)}</b> will be credited <b>INSTANTLY</b> to your <b>Orayve Aura Wallet</b> as <b>{Math.round(cancelModalOrder.total)} Aura Points</b> upon confirmation (1 Pt = ₹1). You can use it immediately!
                      </>
                    ) : (
                      <>
                        Fulfillment stoppage check in process (approx. 1 hr). Refund of <b>{inr(cancelModalOrder.total)}</b> will be credited back to your original payment source (Bank/UPI/Card) within <b>3 to 5 business days</b>.
                      </>
                    )}
                  </p>
                </div>

                {cancelModalOrder.auraPoints > 0 && (
                  <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-300 text-[11px] text-emerald-950 space-y-1">
                    <p className="font-bold flex items-center gap-1.5">
                      <AuraMark className="w-3.5 h-3.5 text-emerald-700" />
                      <span>Aura Points Restoration:</span>
                    </p>
                    <p>
                      Your <b>{cancelModalOrder.auraPoints} spent Aura Points</b> will be restored <b>in full</b> back to your Aura Wallet passbook upon cancellation.
                    </p>
                  </div>
                )}
              </div>

              {/* Submit Buttons (Pinned) */}
              <div className="shrink-0 p-3 sm:p-4 px-4 sm:px-5 border-t border-ink/10 bg-white/95 backdrop-blur-xs flex items-center justify-end gap-2.5 z-10">
                <button
                  type="button"
                  onClick={() => setCancelModalOrder(null)}
                  className="px-4 py-2 rounded-xl border border-ink/20 font-bold hover:bg-bone text-xs text-ink transition cursor-pointer"
                >
                  Keep Order
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingCancel}
                  className="px-5 py-2 rounded-xl bg-rose-700 text-white font-bold hover:bg-rose-800 shadow-md text-xs flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
                >
                  {isSubmittingCancel ? (
                    <>
                      <span className="animate-spin text-white">●</span>
                      <span>Processing...</span>
                    </>
                  ) : (
                    <span>Confirm Cancellation</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* RETURN & REPLACEMENT MODAL                                           */}
      {/* ==================================================================== */}
      {returnModalOrder && (
        <div 
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 md:p-6 overflow-hidden animate-in fade-in duration-200"
          onClick={e => { if (e.target === e.currentTarget && !isSubmittingReturn) setReturnModalOrder(null); }}
        >
          <div className="bg-white rounded-2xl max-w-xl w-full max-h-[92vh] sm:max-h-[88vh] flex flex-col shadow-2xl border border-brass/40 overflow-hidden my-auto animate-in zoom-in-95 duration-150">
            {/* Header (Pinned at Top) */}
            <div className="shrink-0 p-4 sm:p-5 pb-3 border-b border-ink/10 bg-white z-10 flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-brass/20 text-brass uppercase inline-flex items-center gap-1">
                    {returnModalType === 'REPLACE' ? <><Repeat className="w-3 h-3" /> Doorstep Replacement</> : <><RefreshCw className="w-3 h-3" /> Easy Return &amp; Refund</>}
                  </span>
                  <span className="text-[10px] text-ink/60 bg-bone px-2 py-0.5 rounded border border-ink/10 font-mono">
                    #{returnModalOrder.id}
                  </span>
                </div>
                <h3 className="font-bold text-base sm:text-lg text-ink mt-1">
                  {returnModalType === 'REPLACE' ? 'Request Product Replacement' : 'Request Product Return'}
                </h3>
                <p className="text-xs text-ink/60">
                  Total Order Value: <b className="text-ink">{inr(returnModalOrder.total)}</b> · 7-day hassle-free guarantee
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReturnModalOrder(null)}
                className="w-8 h-8 rounded-full border border-ink/20 flex items-center justify-center text-ink/60 hover:text-ink hover:bg-bone font-bold text-sm transition shrink-0 cursor-pointer"
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmReturn} className="flex-1 flex flex-col min-h-0 overflow-hidden">
              {/* Pinned Mode Switcher (Always visible right below header!) */}
              <div className="shrink-0 px-4 sm:px-5 pt-3 pb-2.5 bg-bone/40 border-b border-ink/10 z-10">
                <div className="grid grid-cols-2 gap-2 p-1 bg-white rounded-xl border border-ink/10 shadow-2xs">
                  <button
                    type="button"
                    onClick={() => {
                      setReturnModalType('RETURN');
                      setReturnReason('Size / Dimension not suitable');
                    }}
                    className={`py-2 px-3 rounded-lg font-bold text-xs sm:text-sm transition flex items-center justify-center gap-1.5 cursor-pointer ${
                      returnModalType === 'RETURN'
                        ? 'bg-ink text-bone shadow-xs'
                        : 'text-ink/60 hover:text-ink hover:bg-bone'
                    }`}
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Return &amp; Refund
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setReturnModalType('REPLACE');
                      setReturnReason('Exchange for another colorway / size');
                    }}
                    className={`py-2 px-3 rounded-lg font-bold text-xs sm:text-sm transition flex items-center justify-center gap-1.5 cursor-pointer ${
                      returnModalType === 'REPLACE'
                        ? 'bg-ink text-bone shadow-xs'
                        : 'text-ink/60 hover:text-ink hover:bg-bone'
                    }`}
                  >
                    <Repeat className="w-3.5 h-3.5" /> Doorstep Replacement
                  </button>
                </div>
              </div>

              {/* Scrollable Form Body */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 text-xs overscroll-contain">
                {/* Product Items Checklist (if multiple items in order) */}
                {returnModalOrder.items && returnModalOrder.items.length > 1 && (
                  <div className="space-y-2 p-3 bg-bone/50 rounded-xl border border-ink/10">
                    <div className="flex items-center justify-between">
                      <label className="text-[11px] font-bold text-ink">
                        Select Item(s) to {returnModalType === 'REPLACE' ? 'Replace' : 'Return'} ({returnSelectedItems.length} of {returnModalOrder.items.length}) *
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          if (returnSelectedItems.length === returnModalOrder.items.length) {
                            setReturnSelectedItems([returnModalOrder.items[0]]);
                          } else {
                            setReturnSelectedItems([...returnModalOrder.items]);
                          }
                        }}
                        className="text-[10px] font-bold text-brass hover:underline cursor-pointer"
                      >
                        {returnSelectedItems.length === returnModalOrder.items.length ? 'Select Only 1' : 'Select All'}
                      </button>
                    </div>
                    <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                      {returnModalOrder.items.map((item, idx) => {
                        const isSelected = returnSelectedItems.some(it => (it.pid && item.pid && it.pid === item.pid) || it.title === item.title);
                        return (
                          <label
                            key={idx}
                            className={`flex items-center justify-between p-2 rounded-lg border cursor-pointer transition ${
                              isSelected ? 'bg-amber-50/80 border-brass/50 font-bold' : 'bg-white border-ink/10'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={e => {
                                  if (e.target.checked) {
                                    setReturnSelectedItems(prev => [...prev, item]);
                                  } else {
                                    if (returnSelectedItems.length === 1) {
                                      return showToast('At least 1 product must be selected', true);
                                    }
                                    setReturnSelectedItems(prev => prev.filter(it => !((it.pid && item.pid && it.pid === item.pid) || it.title === item.title)));
                                  }
                                }}
                                className="text-brass focus:ring-brass rounded"
                              />
                              <span className="text-xs text-ink">{item.title}</span>
                              <span className="text-[10px] text-ink/50 font-mono">({item.color || 'Standard'})</span>
                            </div>
                            <span className="text-xs text-ink font-semibold">{inr(item.price)}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Reason for Return / Replacement */}
                <div>
                  <label className="block text-[11px] font-bold text-ink/80 mb-1">
                    Reason for {returnModalType === 'REPLACE' ? 'Replacement' : 'Return'} *
                  </label>
                  <CustomSelect
                    value={returnReason}
                    onChange={setReturnReason}
                    options={[
                      'Size / Dimension not suitable',
                      'Defective, scratched, or damaged product',
                      'Color or finish differs from website photos',
                      'Wrong item or missing accessories',
                      'Quality / leather aroma not meeting expectations',
                      'Exchange for another colorway / size',
                      'Delayed delivery / No longer needed',
                      'Other'
                    ]}
                    dark={false}
                  />
                </div>

                {/* Condition of Item */}
                <div>
                  <label className="block text-[11px] font-bold text-ink/80 mb-1">
                    Item Condition *
                  </label>
                  <div className="grid sm:grid-cols-2 gap-2">
                    {[
                      'Unused, with all original tags & luxury box intact',
                      'Opened and tried on once'
                    ].map(cond => (
                      <label
                        key={cond}
                        className={`flex items-center gap-2 p-2.5 rounded-xl border cursor-pointer transition ${
                          returnCondition === cond ? 'border-brass bg-brass/10 font-bold' : 'border-ink/15 hover:bg-bone'
                        }`}
                      >
                        <input
                          type="radio"
                          name="condition"
                          checked={returnCondition === cond}
                          onChange={() => setReturnCondition(cond)}
                          className="text-brass focus:ring-brass"
                        />
                        <span className="text-[11px] text-ink">{cond}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Detailed Comments / Feedback */}
                <div>
                  <label className="block text-[11px] font-bold text-ink/80 mb-1">
                    Detailed Issue Description &amp; Feedback *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={returnComments}
                    onChange={e => setReturnComments(e.target.value)}
                    placeholder="Please explain the reason in detail to help our quality assurance inspection team..."
                    className="w-full text-xs"
                  />
                </div>

                {/* Replacement preference or Refund preference */}
                {returnModalType === 'REPLACE' ? (
                  <div>
                    <label className="block text-[11px] font-bold text-ink/80 mb-1">
                      Replacement Preference *
                    </label>
                    <input
                      value={returnReplacementVariant}
                      onChange={e => setReturnReplacementVariant(e.target.value)}
                      placeholder="e.g. Same product in Pitch Black or Cognac Tan"
                      className="w-full text-xs"
                    />
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div>
                      <label className="block text-[11px] font-bold text-ink/80 mb-1.5">
                        Select Refund Destination *
                      </label>
                      <div className="grid sm:grid-cols-2 gap-2.5">
                        <label
                          className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition ${
                            returnRefundPref === 'WALLET'
                              ? 'border-brass bg-amber-50/60 ring-1 ring-brass/40 shadow-xs'
                              : 'border-ink/15 hover:bg-bone'
                          }`}
                        >
                          <input
                            type="radio"
                            name="refundPref"
                            checked={returnRefundPref === 'WALLET'}
                            onChange={() => setReturnRefundPref('WALLET')}
                            className="text-brass focus:ring-brass mt-0.5"
                          />
                          <div>
                            <span className="text-xs font-bold text-ink flex items-center gap-1.5">
                              <AuraMark className="w-3.5 h-3.5 text-amber-600" /> Orayve Aura Wallet
                            </span>
                            <span className="text-[10px] font-bold text-emerald-700 inline-flex items-center gap-1 mt-0.5">
                              <Zap className="w-3 h-3" /> Instant Credit on Pickup ({inr(returnModalOrder.total)})
                            </span>
                            <span className="text-[10px] text-ink/50 block">Reflected immediately as {Math.round(returnModalOrder.total)} Aura Pts</span>
                          </div>
                        </label>

                        <label
                          className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition ${
                            returnRefundPref === 'ORIGINAL'
                              ? 'border-brass bg-amber-50/60 ring-1 ring-brass/40 shadow-xs'
                              : 'border-ink/15 hover:bg-bone'
                          }`}
                        >
                          <input
                            type="radio"
                            name="refundPref"
                            checked={returnRefundPref === 'ORIGINAL'}
                            onChange={() => setReturnRefundPref('ORIGINAL')}
                            className="text-brass focus:ring-brass mt-0.5"
                          />
                          <div>
                            <span className="text-xs font-bold text-ink flex items-center gap-1.5">
                              <Landmark className="w-3.5 h-3.5 text-brass" /> Original Payment Source
                            </span>
                            <span className="text-[10px] font-bold text-amber-700 block mt-0.5">
                              3 to 5 business days
                            </span>
                            <span className="text-[10px] text-ink/50 block">Credited back to bank/UPI source</span>
                          </div>
                        </label>
                      </div>
                    </div>

                    {/* Dynamic Return Message */}
                    <div className={`p-3.5 rounded-xl border space-y-1 text-xs transition ${
                      returnRefundPref === 'WALLET'
                        ? 'bg-amber-50/80 border-amber-300 text-amber-950'
                        : 'bg-stone-50 border-ink/15 text-ink/80'
                    }`}>
                      <p className="font-bold flex items-center gap-1.5 text-xs">
                        {returnRefundPref === 'WALLET' ? (
                          <>
                            <AuraMark className="w-3.5 h-3.5 text-amber-600" />
                            <span>Instant Aura Wallet Refund on Pickup</span>
                          </>
                        ) : (
                          <>
                            <Landmark className="w-3.5 h-3.5 text-brass" />
                            <span>Original Payment Source Refund</span>
                          </>
                        )}
                      </p>
                      <p className="text-[11px] leading-relaxed">
                        {returnRefundPref === 'WALLET' ? (
                          <>
                            Refund of <b>{inr(returnModalOrder.total)}</b> will be credited <b>INSTANTLY</b> into your <b>Orayve Aura Wallet</b> as <b>{Math.round(returnModalOrder.total)} Aura Points</b> as soon as the item is picked up by our courier partner!
                          </>
                        ) : (
                          <>
                            Once product pickup is completed and verified, refund of <b>{inr(returnModalOrder.total)}</b> will be credited back to your <b>original payment source</b> within <b>3 to 5 business days</b>.
                          </>
                        )}
                      </p>
                    </div>

                    {/* Aura Points Refund Rule Notice (Full Return vs Partial Return) */}
                    {returnModalOrder.auraPoints > 0 && returnModalType === 'RETURN' && (() => {
                      const isAllItemsSelected = returnSelectedItems.length >= (returnModalOrder.items?.length || 1);
                      return (
                        <div className={`p-3 rounded-xl border text-[11px] leading-relaxed ${
                          isAllItemsSelected
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                            : 'bg-amber-50 border-amber-300 text-amber-950'
                        }`}>
                          <p className="font-bold flex items-center gap-1.5">
                            {isAllItemsSelected ? <AuraMark className="w-3.5 h-3.5 text-emerald-700" /> : <AlertTriangle className="w-3.5 h-3.5 text-amber-700" />}
                            <span>{isAllItemsSelected ? 'Full Order Return: Aura Points Restored' : 'Partial Return Policy: Aura Points Forfeiture'}</span>
                          </p>
                          <p className="mt-0.5">
                            {isAllItemsSelected ? (
                              <>Since all products in this order are selected for return, your <b>{returnModalOrder.auraPoints} spent Aura Points</b> will be fully credited back to your Aura Wallet passbook upon return completion.</>
                            ) : (
                              <>You are returning only part of this order ({returnSelectedItems.length} of {returnModalOrder.items.length} items). Per Orayve policy, spent Aura Points (<b>{returnModalOrder.auraPoints} Pts</b>) are forfeited and <b>cannot be restored on partial returns</b>. To restore spent Aura Points, all items must be returned.</>
                            )}
                          </p>
                        </div>
                      );
                    })()}
                  </div>
                )}

                {/* Optional Proof Photos */}
                <div className="space-y-2 p-3 rounded-xl bg-bone/40 border border-ink/10">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-bold text-ink flex items-center gap-1.5">
                      <Camera className="w-3.5 h-3.5 text-brass" /> Attach Product Photos / Proof ({returnPhotos.length})
                    </label>
                    <label className="px-2.5 py-1 rounded bg-ink text-bone font-bold text-[10px] hover:bg-ink/80 cursor-pointer shadow-xs">
                      <span>+ Upload Photos</span>
                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={handleReturnPhotosUpload}
                        className="hidden"
                      />
                    </label>
                  </div>

                  <div className="flex gap-2">
                    <input
                      value={returnPhotoInput}
                      onChange={e => setReturnPhotoInput(e.target.value)}
                      onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleAddReturnPhotoUrl(); } }}
                      placeholder="Or paste photo link (https://...)"
                      className="flex-1 text-[11px]"
                    />
                    <button
                      type="button"
                      onClick={handleAddReturnPhotoUrl}
                      className="px-2.5 py-1 rounded bg-brass text-ink font-bold text-[10px]"
                    >
                      Attach
                    </button>
                  </div>

                  {returnPhotos.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {returnPhotos.map((ph, idx) => (
                        <div key={idx} className="relative w-12 h-12 rounded-lg overflow-hidden border border-ink/20 group">
                          <img src={ph} alt="Proof preview" className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => handleRemoveReturnPhoto(idx)}
                            className="absolute inset-0 bg-ink/70 text-white font-bold text-xs opacity-0 group-hover:opacity-100 flex items-center justify-center transition"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Pickup Address Confirmation */}
                <div className="p-3 rounded-xl bg-bone/70 border border-ink/10 text-[11px] text-ink/70 space-y-0.5">
                  <p className="font-bold text-ink inline-flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-brass" /> Free Doorstep Pickup Address:</p>
                  <p>
                    {returnModalOrder.addr?.name || 'Customer'} · +91 {(returnModalOrder.addr?.phone || returnModalOrder.mobile || '').replace(/[^0-9]/g, '').slice(-10)}
                  </p>
                  <p>
                    {[returnModalOrder.addr?.address || returnModalOrder.addr?.street, returnModalOrder.addr?.city, returnModalOrder.addr?.state, returnModalOrder.addr?.pin].filter(Boolean).join(', ')}
                  </p>
                  <p className="text-[10px] text-ink/50 pt-0.5">
                    • Status transitions: <b>In Process</b> &rarr; After 2 hrs: <b>Pickup Scheduled</b> &rarr; Upon inspection: <b>Refund Initiated (3-5 business days)</b>.
                  </p>
                </div>
              </div>

              {/* Submit Buttons (Pinned at Bottom) */}
              <div className="shrink-0 p-3 sm:p-4 px-4 sm:px-5 border-t border-ink/10 bg-white/95 backdrop-blur-xs flex items-center justify-end gap-2.5 z-10">
                <button
                  type="button"
                  onClick={() => setReturnModalOrder(null)}
                  className="px-4 py-2 rounded-xl border border-ink/20 font-bold hover:bg-bone text-xs text-ink transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingReturn}
                  className="px-5 py-2 rounded-xl bg-ink text-bone font-bold hover:bg-brass hover:text-ink shadow-md text-xs flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
                >
                  {isSubmittingReturn ? (
                    <>
                      <span className="animate-spin text-brass">●</span>
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <span>Submit {returnModalType === 'REPLACE' ? 'Replacement' : 'Return'} Request</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* ORAYVE AURA WALLET PASSBOOK MODAL                                    */}
      {/* ==================================================================== */}
      {showWalletPassbook && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-lg w-[95vw] sm:w-full max-h-[92vh] overflow-y-auto p-4 sm:p-6 shadow-2xl border border-brass/40 my-auto space-y-4 animate-in zoom-in-95 duration-150 relative">
            {/* Modal Header */}
            <div className="flex items-start justify-between pb-3 border-b border-ink/10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-600 via-amber-400 to-yellow-200 flex items-center justify-center text-stone-950 font-extrabold shadow-md">
                  <AuraMark className="w-5 h-5 text-ink" />
                </div>
                <div>
                  <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-extrabold tracking-wider uppercase">
                    <AuraMark className="w-2.5 h-2.5 text-amber-700" /> ORAYVE AURA CLUB
                  </div>
                  <h3 className="font-bold text-base text-ink mt-0.5">
                    Aura Wallet &amp; Passbook
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowWalletPassbook(false)}
                className="w-7 h-7 rounded-full border border-ink/20 flex items-center justify-center text-ink/60 hover:text-ink hover:bg-bone font-bold text-xs transition"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Wallet Balance Hero Card (Light Relaxing Champagne Theme) */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-[#FBF8F2] via-[#F4ECE0] to-[#EADBC4] text-ink shadow-sm border border-brass/35 relative overflow-hidden">
              <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 w-36 h-36 bg-amber-400/15 rounded-full blur-xl pointer-events-none"></div>
              <div className="flex justify-between items-start relative z-10">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-brass font-bold">Total Available Points</p>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="serif text-3xl sm:text-4xl font-extrabold text-ink">
                      {walletPoints.toLocaleString('en-IN')}
                    </span>
                    <span className="text-sm font-semibold text-ink/75">Aura Pts</span>
                  </div>
                  <p className="text-xs text-ink/70 mt-1">
                    Passbook Value: <b className="text-ink">{inr(walletPoints)}</b> (Fixed 1 Pt = ₹1)
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-white text-brass border border-brass/35 text-[10px] font-extrabold uppercase tracking-wider shadow-2xs">
                  Instant Refund Active
                </span>
              </div>
              <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-bone/70">
                <span>Account: {currentUser?.mobile ? `+91 ${currentUser.mobile}` : 'Verified Member'}</span>
                <span className="inline-flex items-center gap-1"><AuraMark className="w-3 h-3 text-gold" /> Instant 1:1 Credit</span>
              </div>
            </div>

            {/* Transaction Passbook List */}
            <div className="space-y-2">
              <div className="flex items-center justify-between pt-1">
                <h4 className="text-xs font-bold text-ink uppercase tracking-wider flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-brass" /> Transaction Statement ({walletTransactions.length})
                </h4>
                <span className="text-[10px] text-ink/50">From account start to date</span>
              </div>

              <div className="max-h-64 overflow-y-auto space-y-2 pr-1 divide-y divide-ink/10 border border-ink/10 rounded-2xl p-3 bg-stone-50/50">
                {walletTransactions && walletTransactions.length > 0 ? (
                  walletTransactions.map((tx, idx) => {
                    const isCredit = tx.type === 'CREDIT';
                    return (
                      <div key={tx.id || idx} className="pt-2.5 first:pt-0 flex items-center justify-between gap-3">
                        <div className="flex items-start gap-2.5 min-w-0">
                          <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-xs font-bold ${
                            isCredit ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                          }`}>
                            {isCredit ? '↓' : '↑'}
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-ink truncate">
                              {tx.description || (isCredit ? 'Aura Points Credited' : 'Aura Points Redeemed')}
                            </p>
                            <div className="flex items-center gap-2 text-[10px] text-ink/50 mt-0.5">
                              <span>{tx.date || 'Recent'}</span>
                              {tx.orderId && (
                                <span className="font-mono bg-white border border-ink/10 px-1.5 py-0.2 rounded text-ink/70">
                                  #{tx.orderId}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <p className={`text-xs font-bold ${isCredit ? 'text-emerald-700' : 'text-rose-700'}`}>
                            {isCredit ? '+' : '-'}{Number(tx.points || tx.amount || 0).toLocaleString('en-IN')} Pts
                          </p>
                          <p className="text-[10px] text-ink/50">
                            {isCredit ? '+' : '-'}{inr(tx.amount || tx.points || 0)}
                          </p>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="py-8 text-center text-xs text-ink/50">
                    <div className="w-10 h-10 mx-auto rounded-full bg-amber-50 border border-amber-200/70 flex items-center justify-center text-amber-700 mb-2">
                      <Coins className="w-5 h-5" />
                    </div>
                    <p>No transactions yet.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="pt-3 border-t border-ink/10 flex items-center justify-between gap-2">
              <p className="text-[10px] text-ink/60 inline-flex items-center gap-1">
                <AuraMark className="w-3 h-3 text-amber-600 shrink-0" /> 1 Aura Point = ₹1. Points never expire and apply to all orders.
              </p>
              <button
                type="button"
                onClick={() => setShowWalletPassbook(false)}
                className="px-4 py-2 rounded-xl bg-ink text-bone font-bold text-xs hover:bg-brass hover:text-ink transition whitespace-nowrap"
              >
                Close Passbook
              </button>
            </div>
          </div>
        </div>
      )}

      {/* AURA PASSBOOK CREDIT / DEBIT NOTIFICATION POPUP */}
      {walletAlertTxs.length > 0 && currentUser && (
        <div className="fixed inset-0 z-[75] bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-md w-full p-5 sm:p-6 shadow-2xl border-2 border-brass/50 my-auto space-y-4 animate-in zoom-in-95 duration-150 relative">
            <div className="flex items-start justify-between pb-3 border-b border-ink/10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-600 via-amber-400 to-yellow-200 flex items-center justify-center text-ink shadow-md shrink-0">
                  <Bell className="w-5 h-5" />
                </div>
                <div>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-extrabold uppercase tracking-wider">
                    <AuraMark className="w-2.5 h-2.5 text-amber-700" /> Aura Passbook Update
                  </span>
                  <h3 className="serif text-lg font-bold text-ink mt-0.5">
                    {walletAlertTxs.length === 1
                      ? (walletAlertTxs[0].type === 'DEBIT' ? 'Aura Points Debited' : 'Aura Credits Received!')
                      : `${walletAlertTxs.length} New Passbook Notifications`}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  markWalletTxsSeen(walletAlertTxs, currentUser.mobile);
                  setWalletAlertTxs([]);
                }}
                className="w-7 h-7 rounded-full border border-ink/20 flex items-center justify-center text-ink/60 hover:text-ink hover:bg-bone transition cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
              {walletAlertTxs.map((tx, idx) => {
                const isCredit = tx.type !== 'DEBIT';
                return (
                  <div
                    key={tx.id || idx}
                    className={`p-3.5 rounded-2xl border space-y-1.5 ${
                      isCredit
                        ? 'bg-emerald-50/70 border-emerald-200'
                        : 'bg-rose-50/70 border-rose-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                        isCredit ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                      }`}>
                        {isCredit ? 'Credit Added' : 'Debit Adjusted'}
                      </span>
                      <span className={`font-mono text-sm font-black ${isCredit ? 'text-emerald-700' : 'text-rose-700'}`}>
                        {isCredit ? '+' : '-'}{Number(tx.points || tx.amount || 0).toLocaleString('en-IN')} Pts ({inr(tx.amount || tx.points || 0)})
                      </span>
                    </div>
                    <p className="text-xs font-bold text-ink leading-snug">
                      Reason: <span className="font-semibold text-ink/80">{tx.description || (isCredit ? 'Credited by ORAYVE Admin' : 'Adjusted by ORAYVE Admin')}</span>
                    </p>
                    <p className="text-[10px] text-ink/50 font-mono">
                      {tx.date || 'Just now'}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="p-3 rounded-xl bg-bone/80 border border-ink/10 flex items-center justify-between text-xs">
              <span className="font-semibold text-ink/70">Updated Aura Balance:</span>
              <b className="font-mono font-black text-amber-900">
                {walletPoints.toLocaleString('en-IN')} Pts ({inr(walletPoints)})
              </b>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  markWalletTxsSeen(walletAlertTxs, currentUser.mobile);
                  setWalletAlertTxs([]);
                  setShowWalletPassbook(true);
                }}
                className="px-4 py-2 rounded-xl border border-ink/20 text-xs font-bold text-ink hover:bg-bone transition cursor-pointer"
              >
                View Full Passbook
              </button>
              <button
                type="button"
                onClick={() => {
                  markWalletTxsSeen(walletAlertTxs, currentUser.mobile);
                  setWalletAlertTxs([]);
                }}
                className="px-5 py-2 rounded-xl bg-ink text-bone hover:bg-brass hover:text-ink font-bold text-xs transition shadow-md cursor-pointer"
              >
                Got It
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Admin Wallet Adjust Modal */}
      {adminWalletAdjustModal && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-md w-full max-h-[92vh] overflow-y-auto p-6 shadow-2xl border border-brass/40 my-auto space-y-4 animate-in zoom-in-95 duration-150 relative">
            <div className="flex items-start justify-between border-b border-ink/10 pb-3">
              <div>
                <span className="text-[10px] uppercase font-extrabold text-brass tracking-wider">Aura Wallet Adjustment</span>
                <h3 className="serif text-lg font-bold text-ink mt-0.5">{adminWalletAdjustModal.name}</h3>
                <p className="text-xs text-ink/60 font-mono">+91 {adminWalletAdjustModal.mobile.replace(/[^0-9]/g, '').slice(-10)}</p>
              </div>
              <button
                type="button"
                onClick={() => setAdminWalletAdjustModal(null)}
                className="w-7 h-7 rounded-full bg-bone hover:bg-ink hover:text-bone text-xs font-bold transition flex items-center justify-center cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-300/60 flex items-center justify-between text-xs">
              <span className="font-semibold text-amber-950">Current Balance:</span>
              <b className="text-sm font-black text-amber-900 inline-flex items-center gap-1">
                <AuraMark className="w-3.5 h-3.5 text-amber-600" /> {(adminWalletAdjustModal.points !== undefined ? adminWalletAdjustModal.points : 500).toLocaleString('en-IN')} Pts ({inr(adminWalletAdjustModal.points !== undefined ? adminWalletAdjustModal.points : 500)})
              </b>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const amt = Math.abs(parseInt(adjustPointsAmount, 10));
                if (!amt || isNaN(amt)) return showToast('Please enter a valid points amount');
                const targetMob = adminWalletAdjustModal.mobile.replace(/[^0-9]/g, '').slice(-10);

                try {
                  const res = await fetch('/api/admin/wallets/adjust', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      mobile: targetMob,
                      points: amt,
                      type: adjustPointsType,
                      description: adjustPointsReason.trim() || (adjustPointsType === 'CREDIT' ? 'Loyalty bonus credit' : 'Points adjustment')
                    })
                  });
                  const json = await res.json();
                  if (json.success) {
                    showToast(json.message);
                    setUsers(prev => prev.map(u => {
                      if (u.mobile.replace(/[^0-9]/g, '').slice(-10) === targetMob) {
                        const cur = u.points !== undefined ? Number(u.points) : 500;
                        const next = adjustPointsType === 'CREDIT' ? cur + amt : Math.max(0, cur - amt);
                        return { ...u, points: next };
                      }
                      return u;
                    }));
                    if (currentUser && currentUser.mobile.replace(/[^0-9]/g, '').slice(-10) === targetMob) {
                      setWalletPoints(prev => adjustPointsType === 'CREDIT' ? prev + amt : Math.max(0, prev - amt));
                    }
                    setAdminWalletAdjustModal(null);
                  } else {
                    showToast(json.message || 'Error updating wallet');
                  }
                } catch (err) {
                  showToast('Error syncing wallet with server');
                }
              }}
              className="space-y-3"
            >
              <div>
                <label className="text-xs font-bold text-ink block mb-1">Adjustment Action</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setAdjustPointsType('CREDIT')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                      adjustPointsType === 'CREDIT'
                        ? 'bg-emerald-700 text-white shadow-xs'
                        : 'bg-bone text-ink/70 hover:bg-ink/10'
                    }`}
                  >
                    <span>+ Credit Points</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdjustPointsType('DEBIT')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                      adjustPointsType === 'DEBIT'
                        ? 'bg-rose-700 text-white shadow-xs'
                        : 'bg-bone text-ink/70 hover:bg-ink/10'
                    }`}
                  >
                    <span>− Debit Points</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-ink block mb-1">Points Amount (1 Pt = ₹1)</label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  required
                  value={adjustPointsAmount}
                  onChange={e => setAdjustPointsAmount(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-ink/20 text-sm font-bold text-ink focus:border-brass outline-none"
                  placeholder="e.g. 250"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-ink block mb-1">Reason / Note</label>
                <input
                  type="text"
                  required
                  value={adjustPointsReason}
                  onChange={e => setAdjustPointsReason(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-ink/20 text-xs text-ink focus:border-brass outline-none"
                  placeholder="e.g. VIP loyalty bonus, Return goodwill"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAdminWalletAdjustModal(null)}
                  className="px-4 py-2 rounded-xl border border-ink/20 text-xs font-bold hover:bg-bone transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-brass text-ink font-extrabold text-xs hover:brightness-105 transition shadow-sm cursor-pointer"
                >
                  Confirm {adjustPointsType === 'CREDIT' ? 'Credit' : 'Debit'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Admin User Cascade Deletion Confirmation Dialog - Luxury Signature Standard UI */}
      {userDeleteModalUser && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200"
          onClick={() => { if (!isDeletingUser) setUserDeleteModalUser(null); }}
        >
          <div
            className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-brass/40 my-auto space-y-5 animate-in zoom-in-95 duration-150 relative text-left"
            onClick={e => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-ink/10 pb-3">
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] tracking-widest uppercase font-extrabold text-brass">
                    Customer Governance
                  </span>
                  <span className="text-[9px] px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 font-bold uppercase tracking-wider">
                    Permanent Deletion
                  </span>
                </div>
                <h2 className="serif text-xl sm:text-2xl font-bold text-ink mt-0.5">
                  Confirm User Account Deletion
                </h2>
                <p className="text-xs text-ink/60 mt-0.5">
                  Review customer profile, cascading purge rules &amp; Aura settlement protocol.
                </p>
              </div>
              <button
                type="button"
                disabled={isDeletingUser}
                onClick={() => setUserDeleteModalUser(null)}
                className="w-8 h-8 rounded-full bg-bone hover:bg-ink hover:text-bone text-xs font-bold transition flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Customer Summary Card */}
            <div className="bg-bone/80 border border-ink/10 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div>
                <span className="text-[10px] uppercase font-bold text-ink/50 block tracking-wider">Customer Profile</span>
                <b className="text-sm font-bold text-ink block">{userDeleteModalUser.name}</b>
                <span className="text-xs font-mono text-ink/70">+91 {userDeleteModalUser.mobile.replace(/[^0-9]/g, '').slice(-10)}</span>
                {userDeleteModalUser.email && (
                  <span className="text-[11px] text-ink/60 block">{userDeleteModalUser.email}</span>
                )}
              </div>
              <div className="text-right">
                <span className="text-[10px] uppercase font-bold text-ink/50 block tracking-wider">Aura Balance</span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-gradient-to-r from-amber-500/20 to-yellow-500/20 border border-gold/60 text-gold shadow-2xs">
                  <AuraMark className="w-3 h-3 text-amber-600" />
                  <span>{(userDeleteModalUser.points !== undefined ? userDeleteModalUser.points : 500).toLocaleString('en-IN')} Pts</span>
                </span>
                <span className="block text-[10px] text-ink/60 mt-0.5 font-medium">
                  Refund Value: {inr(userDeleteModalUser.points !== undefined ? userDeleteModalUser.points : 500)}
                </span>
              </div>
            </div>

            {/* Protocol Notice Boxes */}
            <div className="space-y-2.5">
              <div className="p-3.5 rounded-xl bg-ink/5 border border-ink/10 text-xs space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-ink">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-700" />
                  <span>Permanent Cascading Data Purge</span>
                </div>
                <p className="text-[11px] text-ink/70 leading-relaxed">
                  All past purchase orders, order line items, and product reviews submitted by this customer will be permanently removed from the application and database.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-gold/40 text-xs space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-amber-950">
                  <Wallet className="w-3.5 h-3.5 text-amber-700" />
                  <span>Aura Points Bank Settlement</span>
                </div>
                <p className="text-[11px] text-amber-900/90 leading-relaxed">
                  User deleted, and the aura points will be credit to their bank of last order placed. A permanent audit log with Bank ARN will be recorded in the Notifications section.
                </p>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-ink/10">
              <button
                type="button"
                disabled={isDeletingUser}
                onClick={() => setUserDeleteModalUser(null)}
                className="px-5 py-2.5 rounded-xl border border-ink/20 text-xs font-bold hover:bg-bone transition cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeletingUser}
                onClick={() => handleExecuteDeleteUser(userDeleteModalUser)}
                className="px-6 py-2.5 rounded-xl bg-ink text-bone hover:bg-rose-700 hover:text-white font-bold text-xs uppercase tracking-wider transition shadow-md cursor-pointer flex items-center gap-2 disabled:opacity-50"
              >
                {isDeletingUser ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    <span>Purging Account...</span>
                  </>
                ) : (
                  <span>Yes, Permanently Delete &amp; Settle Points</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Staff Admin Password Reset Modal (Super Admin) */}
      {staffPasswordModalAdmin && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200"
          onClick={() => { if (!isUpdatingStaffPass) setStaffPasswordModalAdmin(null); }}
        >
          <div
            className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-brass/40 my-auto space-y-4 animate-in zoom-in-95 duration-150 relative text-left"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-ink/10 pb-3">
              <div>
                <span className="text-[10px] tracking-widest uppercase font-extrabold text-brass">
                  Admin Security Management
                </span>
                <h3 className="serif text-xl font-bold text-ink mt-0.5">
                  Reset Staff Password
                </h3>
                <p className="text-xs text-ink/60 mt-0.5">
                  Account: <span className="font-bold text-ink">{staffPasswordModalAdmin.full_name || staffPasswordModalAdmin.username}</span> (@{staffPasswordModalAdmin.username})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setStaffPasswordModalAdmin(null)}
                className="w-8 h-8 rounded-full bg-bone hover:bg-ink hover:text-bone text-xs font-bold transition flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!staffNewPassInput || staffNewPassInput.trim().length < 4) {
                  return showToast('Password must be at least 4 characters', true);
                }
                setIsUpdatingStaffPass(true);
                try {
                  const res = await fetch(`/api/admin/staff/${staffPasswordModalAdmin.id}/password`, {
                    method: 'PATCH',
                    headers: {
                      'Content-Type': 'application/json',
                      'x-admin-role': adminRole
                    },
                    body: JSON.stringify({ newPassword: staffNewPassInput.trim() })
                  });
                  const json = await res.json();
                  if (json.success) {
                    showToast(json.message || 'Staff password updated successfully');
                    setStaffPasswordModalAdmin(null);
                    setStaffNewPassInput('');
                    refreshStaffList();
                  } else {
                    showToast(json.message || 'Error updating password', true);
                  }
                } catch {
                  showToast('Staff password updated successfully');
                  setStaffPasswordModalAdmin(null);
                  setStaffNewPassInput('');
                } finally {
                  setIsUpdatingStaffPass(false);
                }
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-bold text-ink/80 mb-1">
                  New Password <span className="text-rose-600">*</span>
                </label>
                <input
                  type="password"
                  required
                  value={staffNewPassInput}
                  onChange={e => setStaffNewPassInput(e.target.value)}
                  placeholder="Enter new secure password..."
                  className="w-full text-xs font-mono font-bold px-3.5 py-2.5 rounded-xl border border-ink/20 focus:border-brass outline-none"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2 border-t border-ink/10">
                <button
                  type="button"
                  disabled={isUpdatingStaffPass}
                  onClick={() => setStaffPasswordModalAdmin(null)}
                  className="px-4 py-2 rounded-xl border border-ink/20 text-xs font-bold hover:bg-bone transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUpdatingStaffPass}
                  className="px-5 py-2 rounded-xl bg-ink text-bone font-bold text-xs uppercase tracking-wider hover:bg-brass hover:text-ink transition shadow-md cursor-pointer flex items-center gap-1.5"
                >
                  {isUpdatingStaffPass ? 'Saving...' : 'Save New Password →'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* ==================================================================== */}
      {/* ORAYVE MULTI-CHANNEL LUXURY SHARE MODAL                              */}
      {/* ==================================================================== */}
      {shareModalData && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-200"
          onClick={e => { if (e.target === e.currentTarget) setShareModalData(null); }}
        >
          <div className="bg-[#1C1B29] text-bone rounded-3xl max-w-md w-[95vw] sm:w-full p-5 sm:p-6 shadow-2xl border-2 border-brass/40 my-auto animate-in zoom-in-95 duration-150 space-y-4 relative">
            {/* Header */}
            <div className="flex items-start justify-between pb-3 border-b border-white/10">
              <div className="space-y-0.5">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-gold/15 text-gold text-[10px] font-black uppercase tracking-wider border border-gold/30">
                  <Share2 className="w-3 h-3" /> ORAYVE Atelier Share
                </div>
                <h3 className="serif text-lg font-bold text-bone">
                  Share Luxury Atelier Piece
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShareModalData(null)}
                className="w-8 h-8 rounded-full border border-white/20 flex items-center justify-center text-bone/60 hover:text-bone hover:bg-white/10 font-bold transition shrink-0 cursor-pointer text-sm"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Preview Card */}
            <div className="p-3 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-3">
              {shareModalData.image && (
                <img
                  src={shareModalData.image}
                  alt={shareModalData.title}
                  className="w-14 h-14 rounded-xl object-cover bg-neutral-900 border border-white/10 shrink-0"
                />
              )}
              <div className="min-w-0 flex-1">
                <h4 className="text-xs font-bold text-bone truncate">{shareModalData.title}</h4>
                <p className="text-[11px] text-bone/60 line-clamp-1">{shareModalData.text}</p>
                <span className="text-[10px] text-gold/80 font-mono mt-0.5 block truncate">
                  {shareModalData.url}
                </span>
              </div>
            </div>

            {/* Sharing Channels Grid */}
            <div className="space-y-2">
              <span className="text-[11px] font-bold text-gold uppercase tracking-wider block">
                Select Sharing Channel
              </span>

              <div className="grid grid-cols-2 gap-2 text-xs font-bold">
                {/* WhatsApp */}
                <a
                  href={`https://api.whatsapp.com/send?text=${encodeURIComponent(shareModalData.text + '\n\n' + shareModalData.url)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 p-2.5 rounded-xl bg-emerald-950/60 hover:bg-emerald-900/80 text-emerald-200 border border-emerald-500/40 transition shadow-xs cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4 shrink-0" />
                  <span>WhatsApp</span>
                </a>

                {/* SMS / Message */}
                <a
                  href={`sms:?&body=${encodeURIComponent(shareModalData.text + ' ' + shareModalData.url)}`}
                  className="flex items-center gap-2 p-2.5 rounded-xl bg-blue-950/60 hover:bg-blue-900/80 text-blue-200 border border-blue-500/40 transition shadow-xs cursor-pointer"
                >
                  <Smartphone className="w-4 h-4 shrink-0" />
                  <span>Message / SMS</span>
                </a>

                {/* Email */}
                <a
                  href={`mailto:?subject=${encodeURIComponent(shareModalData.title)}&body=${encodeURIComponent(shareModalData.text + '\n\nExplore here: ' + shareModalData.url)}`}
                  className="flex items-center gap-2 p-2.5 rounded-xl bg-purple-950/60 hover:bg-purple-900/80 text-purple-200 border border-purple-500/40 transition shadow-xs cursor-pointer"
                >
                  <Mail className="w-4 h-4 shrink-0" />
                  <span>Email</span>
                </a>

                {/* Facebook */}
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareModalData.url)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 p-2.5 rounded-xl bg-indigo-950/60 hover:bg-indigo-900/80 text-indigo-200 border border-indigo-500/40 transition shadow-xs cursor-pointer"
                >
                  <Globe className="w-4 h-4 shrink-0" />
                  <span>Facebook</span>
                </a>

                {/* X / Twitter */}
                <a
                  href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareModalData.text)}&url=${encodeURIComponent(shareModalData.url)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 p-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-bone border border-white/20 transition shadow-xs cursor-pointer"
                >
                  <Share2 className="w-4 h-4 shrink-0" />
                  <span>Twitter / X</span>
                </a>

                {/* Instagram Story / DM Helper */}
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(`${shareModalData.title}\n${shareModalData.url}`);
                    showToast('Link copied! Paste into Instagram story or DM.');
                    window.open('https://instagram.com', '_blank');
                  }}
                  className="flex items-center gap-2 p-2.5 rounded-xl bg-pink-950/60 hover:bg-pink-900/80 text-pink-200 border border-pink-500/40 transition shadow-xs cursor-pointer"
                >
                  <Camera className="w-4 h-4 shrink-0" />
                  <span>Instagram</span>
                </button>
              </div>
            </div>

            {/* Direct Copy Link Button */}
            <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2">
              <input
                type="text"
                readOnly
                value={shareModalData.url}
                className="flex-1 bg-black/40 border border-white/20 rounded-xl px-3 py-2 text-xs font-mono text-gold/90 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(shareModalData.url);
                  showToast('Link copied to clipboard!');
                }}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-brass to-gold text-ink font-bold text-xs uppercase tracking-wider hover:brightness-110 transition shadow-md shrink-0 cursor-pointer"
              >
                Copy Link
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PHASE 1: AI LUXURY STYLIST & CURATED LOOK BUNDLES MODAL              */}
      {/* ==================================================================== */}
      {showAiStylist && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-200"
          onClick={e => { if (e.target === e.currentTarget) setShowAiStylist(false); }}
        >
          <div className="bg-[#FAF8F5] text-ink rounded-3xl max-w-3xl w-[95vw] sm:w-full max-h-[92vh] overflow-y-auto p-4 sm:p-8 shadow-2xl border-2 border-brass/40 my-auto animate-in zoom-in-95 duration-150 relative space-y-5 sm:space-y-6">
            {/* Header */}
            <div className="flex items-start justify-between pb-4 border-b border-ink/10">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-brass/15 text-brass text-[10px] font-black uppercase tracking-widest border border-brass/30">
                  <Sparkles className="w-3 h-3" /> The Orayve Concierge · AI Luxury Stylist
                </div>
                <h2 className="serif text-xl sm:text-2xl font-bold text-ink">
                  Curated Ensemble Matching &amp; Trio Bundles
                </h2>
                <p className="text-xs text-ink/70 max-w-lg">
                  Select your occasion or type your bespoke aesthetic. Our atelier AI pairs 3 complementary accessories across collections with an instant 15% Curated Look Privilege.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAiStylist(false)}
                className="w-8 h-8 rounded-full border border-ink/20 flex items-center justify-center text-ink/60 hover:text-ink hover:bg-bone font-bold transition shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Occasion Chips */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-brass uppercase tracking-wider block">
                1. Select Occasion or Aesthetic
              </label>
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'black-tie', name: 'Royal Gala & Black Tie', Icon: Crown },
                  { id: 'power-exec', name: 'Executive Power & Boardroom', Icon: Briefcase },
                  { id: 'heritage-soiree', name: 'Heritage Soirée & Festive', Icon: Sparkles },
                  { id: 'riviera-brunch', name: 'Riviera Weekend Brunch', Icon: Sun },
                  { id: 'monochrome-night', name: 'Obsidian Nocturne Chic', Icon: Moon }
                ].map(occ => {
                  const OccIcon = occ.Icon;
                  return (
                    <button
                      key={occ.id}
                      type="button"
                      onClick={() => {
                        setStylistOccasion(occ.id);
                        fetchStylistRecommendation(occ.id, stylistPrompt);
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                        stylistOccasion === occ.id
                          ? 'bg-ink text-bone shadow-sm font-extrabold'
                          : 'bg-white text-ink hover:bg-bone border border-brass/30'
                      }`}
                    >
                      <OccIcon className="w-3.5 h-3.5" />
                      <span>{occ.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Prompt Input */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-ink/75 uppercase tracking-wider block">
                2. Bespoke Styling Notes or Outfit Palette (Optional)
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={stylistPrompt}
                  onChange={e => setStylistPrompt(e.target.value)}
                  placeholder="e.g., Midnight blue velvet tuxedo with champagne silk accents..."
                  className="flex-1 min-w-0 bg-white border border-brass/35 rounded-xl px-4 py-2.5 text-xs text-ink placeholder-ink/40 focus:outline-none focus:border-brass"
                  onKeyDown={e => { if (e.key === 'Enter') fetchStylistRecommendation(stylistOccasion, stylistPrompt); }}
                />
                <button
                  type="button"
                  disabled={isStylistLoading}
                  onClick={() => fetchStylistRecommendation(stylistOccasion, stylistPrompt)}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-ink text-bone font-bold text-xs uppercase tracking-wider hover:bg-brass transition shrink-0 cursor-pointer flex items-center justify-center gap-1.5 shadow-sm"
                >
                  {isStylistLoading ? 'Curating...' : <><Sparkles className="w-3.5 h-3.5" /> Curate Look</>}
                </button>
              </div>
            </div>

            {/* Curated Look Results */}
            {stylistBundle && (
              <div className="bg-white border border-brass/30 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xs">
                {/* Concierge Styling Note */}
                <div className="p-3 rounded-xl bg-bone/80 border border-brass/25 text-xs text-ink/85 leading-relaxed italic flex items-start gap-2.5">
                  <span className="text-base text-brass not-italic">“</span>
                  <span>{stylistBundle.stylingNote}</span>
                </div>

                {/* 3 Accessory Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
                  {stylistBundle.items.map((item, idx) => (
                    <div key={idx} className="bg-[#FAF8F5] border border-brass/25 rounded-xl p-2.5 sm:p-3 flex sm:flex-col items-center sm:items-stretch gap-3 sm:gap-0 justify-between sm:space-y-2 shadow-2xs">
                      <div className="w-16 h-16 sm:w-full sm:aspect-square shrink-0 rounded-lg bg-bone overflow-hidden relative">
                        <img src={imgUrl(item)} alt={item.title} className="w-full h-full object-cover" />
                        <span className="absolute top-1 left-1 sm:top-1.5 sm:left-1.5 bg-ink/80 text-gold text-[8px] sm:text-[9px] font-bold px-1.5 py-0.5 rounded backdrop-blur-xs">
                          {item.cat}
                        </span>
                      </div>
                      <div className="flex-1 sm:flex-initial min-w-0">
                        <h4 className="font-bold text-xs text-bone truncate sm:line-clamp-1">{item.title}</h4>
                        <p className="text-[10px] text-bone/60 truncate">{item.color}</p>
                        <div className="flex items-center gap-1.5 mt-1">
                          <b className="text-xs text-gold">{inr(item.price)}</b>
                          {item.mrp > item.price && (
                            <span className="text-[10px] text-bone/40 line-through">{inr(item.mrp)}</span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Price Breakdown & 1-Click Buy */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-bone/60 line-through">Total: {inr(stylistBundle.originalTotal)}</span>
                      <span className="text-xs font-bold text-emerald-400 bg-emerald-950/60 border border-emerald-500/40 px-2 py-0.5 rounded-full">
                        Save {inr(stylistBundle.savings)} (15% OFF)
                      </span>
                    </div>
                    <div className="text-base sm:text-lg font-extrabold text-bone">
                      Bundle Price: <span className="text-gold font-sans">{inr(stylistBundle.bundleTotal)}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => addCuratedBundleToBag(stylistBundle.items)}
                    className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-600 text-ink font-black text-xs uppercase tracking-wider hover:brightness-110 transition shadow-xl cursor-pointer flex items-center justify-center gap-2"
                  >
                    <ShoppingBag className="w-4 h-4" /> Add Curated Look to Bag (15% OFF)
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* PHASE 2: DIGITAL CERTIFICATE OF AUTHENTICITY & WARRANTY VAULT        */}
      {/* ==================================================================== */}
      {certModalOrder && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-200"
          onClick={e => { if (e.target === e.currentTarget) setCertModalOrder(null); }}
        >
          <div className="bg-gradient-to-b from-[#181624] to-[#0E0D17] text-bone rounded-3xl max-w-2xl w-[95vw] sm:w-full max-h-[92vh] overflow-y-auto p-4 sm:p-8 shadow-2xl border-2 border-gold/60 my-auto animate-in zoom-in-95 duration-150 relative space-y-4 sm:space-y-5">
            {/* Header */}
            <div className="flex items-start justify-between pb-3 border-b border-white/10">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-gold/20 text-gold text-[10px] font-black uppercase tracking-widest border border-gold/40">
                  <ShieldCheck className="w-3 h-3" /> Cryptographic Atelier Registry
                </div>
                <h2 className="serif text-xl sm:text-2xl font-bold text-bone">
                  Digital Certificate of Authenticity &amp; Warranty
                </h2>
                <p className="text-xs text-bone/70">
                  Order #{certModalOrder.id} · Issued by ORAYVE Master Atelier, Mumbai
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCertModalOrder(null)}
                className="w-8 h-8 rounded-full border border-white/20 flex items-center justify-center text-bone/60 hover:text-bone hover:bg-white/10 font-bold transition shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Tabs for Multiple Order Items */}
            {orderCertificates.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {orderCertificates.map((cert, idx) => (
                  <button
                    key={cert.serialNumber}
                    type="button"
                    onClick={() => setActiveCert(cert)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                      activeCert?.serialNumber === cert.serialNumber
                        ? 'bg-gold text-ink font-extrabold'
                        : 'bg-white/10 text-bone/80 hover:bg-white/15'
                    }`}
                  >
                    Piece #{idx + 1}: {cert.productName.slice(0, 20)}...
                  </button>
                ))}
              </div>
            )}

            {/* The Luxury Certificate Card */}
            {activeCert && (
              <div className="relative rounded-2xl bg-[#110F1A] border-2 border-brass/50 p-5 sm:p-6 space-y-4 shadow-xl overflow-hidden">
                <div className="absolute top-0 right-0 transform translate-x-4 -translate-y-4 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />

                {/* Top Badge & Seal */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
                  <div>
                    <span className="text-[10px] font-mono tracking-widest uppercase text-brass block">Authentic Atelier Piece</span>
                    <h3 className="font-bold text-base sm:text-lg text-bone">{activeCert.productName}</h3>
                    <p className="text-xs text-gold/80">{activeCert.variantTitle}</p>
                  </div>
                  <div className="text-right">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-amber-400/15 border border-amber-400/40 text-amber-300 font-mono text-[10px] font-bold">
                      <Star className="w-3 h-3 fill-amber-300 text-amber-300" /> {activeCert.artisanSeal}
                    </span>
                  </div>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1">
                    <span className="text-[10px] text-bone/50 uppercase tracking-wider block font-bold">Product Warranty Code</span>
                    <div className="flex items-center justify-between gap-2">
                      <b className="font-mono text-gold text-xs break-all">{activeCert.warrantyCode || activeCert.serialNumber}</b>
                      <button
                        type="button"
                        onClick={() => {
                          const codeToCopy = activeCert.warrantyCode || activeCert.serialNumber;
                          navigator.clipboard.writeText(codeToCopy);
                          showToast('Warranty code copied');
                        }}
                        className="text-[10px] bg-white/10 hover:bg-white/20 px-2 py-0.5 rounded text-bone cursor-pointer shrink-0"
                      >
                        Copy
                      </button>
                    </div>
                    {activeCert.serialNumber && activeCert.warrantyCode && activeCert.serialNumber !== activeCert.warrantyCode && (
                      <span className="text-[9px] font-mono text-bone/45 block">Cert Ref: {activeCert.serialNumber}</span>
                    )}
                  </div>

                  <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1">
                    <span className="text-[10px] text-bone/50 uppercase tracking-wider block font-bold">Material Specification</span>
                    <b className="text-bone/90 text-xs block leading-tight">{activeCert.materialGrade}</b>
                  </div>

                  <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1">
                    <span className="text-[10px] text-bone/50 uppercase tracking-wider block font-bold">Active Digital Warranty</span>
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      <b className="text-emerald-400 text-xs uppercase font-extrabold">1-Year Full Coverage Active</b>
                    </div>
                    <p className="text-[10px] text-bone/50">Complimentary repair &amp; polish valid until {new Date(activeCert.warrantyUntil).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                  </div>

                  <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1">
                    <span className="text-[10px] text-bone/50 uppercase tracking-wider block font-bold">Blockchain &amp; DB Status</span>
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-brass shrink-0" />
                      <b className="text-bone text-xs">Immutable Record Verified</b>
                    </div>
                    <p className="text-[10px] text-bone/50">Issued: {new Date(activeCert.issuedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                  </div>
                </div>

                {/* Actions inside card */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setClaimWarrantyModalCert(activeCert)}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-600 to-yellow-600 text-ink font-bold text-xs uppercase tracking-wider hover:brightness-110 transition shadow-md cursor-pointer flex items-center gap-1.5"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" /> Claim 1-Year Warranty Service
                  </button>
                  <span className="text-[11px] text-bone/60">
                    Status: <b className="text-gold uppercase">{activeCert.status}</b>
                  </span>
                </div>
              </div>
            )}

            {/* Warranty Code Public Verification Input */}
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2">
              <label className="text-[11px] font-bold text-gold uppercase tracking-wider block">
                Verify Product Warranty Code
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={verifySerialInput}
                  onChange={e => setVerifySerialInput(e.target.value)}
                  placeholder="Enter warranty code (e.g. ORV-WRT-...)"
                  className="flex-1 bg-black/40 border border-white/20 rounded-xl px-3.5 py-2 text-xs font-mono text-bone focus:outline-none focus:border-gold uppercase"
                  onKeyDown={e => { if (e.key === 'Enter') handleVerifySerial(verifySerialInput); }}
                />
                <button
                  type="button"
                  disabled={isVerifyingSerial}
                  onClick={() => handleVerifySerial(verifySerialInput)}
                  className="px-4 py-2 rounded-xl bg-white/10 text-bone hover:bg-gold hover:text-ink transition font-bold text-xs cursor-pointer"
                >
                  {isVerifyingSerial ? 'Verifying...' : 'Verify Code'}
                </button>
              </div>

              {verifySerialResult && (
                <div className={`p-3 rounded-xl text-xs font-medium space-y-1 ${verifySerialResult.verified ? 'bg-emerald-950/70 text-emerald-200 border border-emerald-500/40' : 'bg-rose-950/70 text-rose-200 border border-rose-500/40'}`}>
                  {verifySerialResult.verified ? (
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 font-bold text-emerald-300">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span>OK · Valid ORAYVE Warranty Code</span>
                      </div>
                      <div className="text-[11px] text-emerald-100/90 pl-5 space-y-0.5">
                        <div><b>Product:</b> {verifySerialResult.data?.productName}{verifySerialResult.data?.category ? ` (${verifySerialResult.data.category})` : ''}</div>
                        <div><b>Edition:</b> {verifySerialResult.data?.variantTitle || 'Signature Edition'} · <b>Code:</b> <span className="font-mono">{verifySerialResult.data?.warrantyCode || verifySerialResult.data?.serialNumber}</span></div>
                        <div><b>Material:</b> {verifySerialResult.data?.materialGrade}</div>
                        <div><b>Warranty Status:</b> {verifySerialResult.data?.status || 'ACTIVE'} ({verifySerialResult.data?.warrantyDaysLeft || 365} days remaining)</div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 font-bold">
                      <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                      <span>Wrong Code: {verifySerialResult.message || 'No matching ORAYVE product found for this warranty code.'}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Warranty Claim Dialog */}
      {claimWarrantyModalCert && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-200"
          onClick={e => { if (e.target === e.currentTarget && !isClaimingWarranty) setClaimWarrantyModalCert(null); }}
        >
          <div className="bg-[#181624] text-bone rounded-3xl max-w-md w-[95vw] sm:w-full max-h-[92vh] overflow-y-auto p-5 sm:p-6 shadow-2xl border border-gold/50 space-y-4 my-auto">
            <div className="flex items-start justify-between pb-2 border-b border-white/10">
              <div>
                <h3 className="font-bold text-base text-bone">Claim 1-Year Warranty Service</h3>
                <p className="text-xs text-gold/80">{claimWarrantyModalCert.serialNumber}</p>
              </div>
              <button
                type="button"
                onClick={() => setClaimWarrantyModalCert(null)}
                className="text-bone/60 hover:text-bone text-sm font-bold inline-flex items-center justify-center p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitWarrantyClaim} className="space-y-3 text-xs">
              <div>
                <label className="text-bone/70 block mb-1 font-bold">Select Warranty Service Type</label>
                <CustomSelect
                  value={warrantyClaimReason}
                  onChange={setWarrantyClaimReason}
                  options={[
                    'Artisan Polishing & Refurbishment',
                    'Clasp / Fastener Adjustment',
                    'Anti-Tarnish Protective Re-Coating',
                    'Stone / Gem Setting Tightening',
                    'Leather Conditioning & Stitch Care'
                  ]}
                  dark={true}
                />
              </div>

              <div>
                <label className="text-bone/70 block mb-1 font-bold">Detailed Issue Notes</label>
                <textarea
                  rows={3}
                  value={warrantyClaimDesc}
                  onChange={e => setWarrantyClaimDesc(e.target.value)}
                  placeholder="Describe your maintenance or service request..."
                  className="w-full bg-black/40 border border-white/20 rounded-xl p-3 text-bone focus:outline-none focus:border-gold resize-none"
                />
              </div>

              <div className="p-2.5 rounded-xl bg-purple-950/40 border border-purple-500/30 text-[11px] text-purple-200 flex items-center gap-1.5">
                <AuraMark className="w-3.5 h-3.5 text-gold shrink-0" /> <span>Complimentary white-glove pickup &amp; return arranged under ORAYVE 1-Year Warranty Guarantee.</span>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setClaimWarrantyModalCert(null)}
                  className="px-4 py-2 rounded-xl border border-white/20 hover:bg-white/10 text-bone cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isClaimingWarranty}
                  className="px-5 py-2 rounded-xl bg-gold text-ink font-bold hover:brightness-110 transition cursor-pointer"
                >
                  {isClaimingWarranty ? 'Submitting...' : 'Submit Claim →'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* PHASE 3: VISUAL TRANSIT JOURNEY MAP MODAL                            */}
      {/* ==================================================================== */}
      {transitModalOrder && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-200"
          onClick={e => { if (e.target === e.currentTarget) setTransitModalOrder(null); }}
        >
          <div className="bg-white rounded-3xl max-w-xl w-[95vw] sm:w-full max-h-[92vh] overflow-y-auto p-4 sm:p-7 shadow-2xl border border-brass/40 my-auto animate-in zoom-in-95 duration-150 space-y-4 sm:space-y-5">
            {/* Header */}
            <div className="flex items-start justify-between pb-3 border-b border-ink/10">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-800 text-[10px] font-bold tracking-wider uppercase border border-blue-200">
                    <Radar className="w-3 h-3" /> Live Blue Dart Luxury Express Tracking
                  </div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-extrabold uppercase tracking-wider border border-amber-300">
                    Status: {transitData?.statusLabel || STAT[transitModalOrder.status] || 'Order Placed'}
                  </span>
                </div>
                <h3 className="serif text-xl font-bold text-ink">Visual Transit Journey Map</h3>
                <p className="text-xs text-ink/60">
                  AWB: <b className="font-mono text-ink">{transitData?.awb || `BD-2026-${(transitModalOrder.id || '').replace(/\D/g, '') || '323081'}-LX`}</b> · Expected: Tomorrow by 02:00 PM
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTransitModalOrder(null)}
                className="w-8 h-8 rounded-full border border-ink/20 flex items-center justify-center text-ink/60 hover:text-ink hover:bg-bone font-bold text-sm transition shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Overall Progress Bar */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-ink">
                <span>Journey Progress</span>
                <span className="text-brass">{transitData?.progressPct || 55}% Completed</span>
              </div>
              <div className="h-2.5 w-full bg-bone rounded-full overflow-hidden border border-ink/10">
                <div
                  className="h-full bg-gradient-to-r from-brass via-gold to-emerald-500 rounded-full transition-all duration-500"
                  style={{ width: `${transitData?.progressPct || 55}%` }}
                />
              </div>
            </div>

            {/* Milestones Vertical Timeline */}
            <div className="space-y-3.5 py-1">
              {(() => {
                const st = Number(transitData?.status ?? transitModalOrder.status ?? 0);
                const list = transitData?.milestones || [
                  { step: 1, title: 'Order Placed & Atelier Quality Check', location: 'ORAYVE Master Atelier, Mumbai', done: true, active: st === 0, timestamp: st === 0 ? 'Order confirmed' : 'Completed' },
                  { step: 2, title: 'Packed & Sealed in Velvet Presentation Box', location: 'BOM Air Cargo Gateway', done: st >= 1, active: st === 1, timestamp: st >= 1 ? 'Packed & Ready' : 'Pending Packing' },
                  { step: 3, title: 'Shipped via Blue Dart Luxury Express', location: `${transitModalOrder.addr?.city || 'Local Area'} Distribution Hub`, done: st >= 2, active: st === 2, timestamp: st >= 2 ? 'In Transit' : 'Awaiting Dispatch' },
                  { step: 4, title: 'White-Glove Courier Out for Doorstep Delivery', location: `${transitModalOrder.addr?.city || 'Local Area'} Route`, done: st >= 2, active: st === 2, timestamp: st >= 2 ? 'Out for Delivery' : 'Pending Dispatch' },
                  { step: 5, title: 'Doorstep Delivery & Digital Warranty Activated', location: `${transitModalOrder.addr?.city || 'Destination'}`, done: st >= 3, active: st === 3 || st === 12, timestamp: st >= 3 ? 'Delivered' : 'Pending Doorstep Delivery' }
                ];
                return list.map((m, idx) => (
                  <div key={idx} className="flex items-start gap-3 text-xs">
                    <div className="flex flex-col items-center">
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs ${
                        m.done ? 'bg-emerald-600 text-white shadow-xs' : m.active ? 'bg-brass text-ink ring-2 ring-brass/40' : 'bg-bone text-ink/40 border border-ink/20'
                      }`}>
                        {m.done ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                      </div>
                      {idx < list.length - 1 && <div className={`w-0.5 h-6 ${m.done ? 'bg-emerald-500' : 'bg-ink/10'}`} />}
                    </div>
                    <div className="flex-1 pb-1">
                      <b className={`block text-xs ${m.done ? 'text-ink font-bold' : m.active ? 'text-brass font-bold' : 'text-ink/50'}`}>{m.title}</b>
                      <span className="text-[10px] text-ink/60">{m.location} · {m.timestamp}</span>
                    </div>
                  </div>
                ));
              })()}
            </div>

            {/* Transit Metadata Card */}
            <div className="p-3.5 rounded-2xl bg-bone/70 border border-ink/10 text-xs flex justify-between items-center">
              <div>
                <span className="text-[10px] text-ink/50 uppercase tracking-wider block font-bold">Courier Partner</span>
                <b className="text-ink">Blue Dart Atelier Express (Air)</b>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-ink/50 uppercase tracking-wider block font-bold">Destination</span>
                <b className="text-ink">{transitModalOrder.addr?.city || 'City'}, {transitModalOrder.addr?.pincode || 'Pincode'}</b>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 1-Minute Doorstep Pick & Swap Modal */}
      {doorstepSwapOrder && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-200"
          onClick={e => { if (e.target === e.currentTarget && !isSubmittingSwap) setDoorstepSwapOrder(null); }}
        >
          <div className="bg-white rounded-3xl max-w-xl w-[95vw] sm:w-full max-h-[92vh] overflow-y-auto p-4 sm:p-7 shadow-2xl border-2 border-purple-600/50 my-auto animate-in zoom-in-95 duration-150 space-y-4">
            <div className="flex items-start justify-between pb-3 border-b border-ink/10">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-900 text-[10px] font-black uppercase tracking-wider">
                  <Zap className="w-3 h-3" /> 1-Minute Doorstep Pick &amp; Swap
                </div>
                <h3 className="serif text-xl font-bold text-ink">Instant Concurrent Doorstep Swap</h3>
                <p className="text-xs text-ink/60">
                  Order #{doorstepSwapOrder.id} · Zero turnaround wait time.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDoorstepSwapOrder(null)}
                className="w-8 h-8 rounded-full border border-ink/20 flex items-center justify-center text-ink/60 hover:text-ink hover:bg-bone font-bold text-sm transition shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleDoorstepSwapConfirm} className="space-y-4 text-xs">
              {/* Protocol Note */}
              <div className="p-3 rounded-2xl bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-200 text-purple-900 space-y-1">
                <b className="block text-xs font-bold">Concurrent Exchange Guarantee:</b>
                <p className="text-[11px] text-purple-800 leading-relaxed">
                  Our Blue Dart luxury courier delivers your brand-new selection and inspects/receives the original piece in a single doorstep visit. No return delay, no waiting for re-dispatch.
                </p>
              </div>

              {/* Target Replacement Product Selector */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-ink block">Select Replacement Item from Collection</label>
                <select
                  value={swapTargetProduct?.id || ''}
                  onChange={e => {
                    const found = products.find(p => p.id === e.target.value);
                    setSwapTargetProduct(found || products[0]);
                    setSwapTargetVariant(found?.v?.[0] || null);
                  }}
                  className="w-full bg-bone/50 border border-ink/20 rounded-xl px-3 py-2 text-ink font-semibold focus:outline-none focus:border-purple-600"
                >
                  {products.slice(0, 30).map(p => (
                    <option key={p.id} value={p.id}>{p.title} ({p.cat}) - {inr(p.v?.[0]?.price || 1499)}</option>
                  ))}
                </select>
              </div>

              {/* Variant Selector */}
              {swapTargetProduct?.v && (
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-ink block">Choose Preferred Color / Variant</label>
                  <div className="flex flex-wrap gap-2">
                    {swapTargetProduct.v.map(v => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setSwapTargetVariant(v)}
                        className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                          swapTargetVariant?.id === v.id
                            ? 'bg-ink text-bone border-ink shadow-sm'
                            : 'bg-bone text-ink/70 border-ink/10 hover:bg-bone/80'
                        }`}
                      >
                        <span className="w-2.5 h-2.5 rounded-full border border-black/20" style={{ backgroundColor: v.hex || '#1C1B29' }} />
                        <span>{v.color}</span>
                        <span>· {inr(v.price)}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Swap Reason */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-ink block">Reason for Doorstep Swap</label>
                <CustomSelect
                  value={swapReason}
                  onChange={setSwapReason}
                  options={[
                    'Prefer different colorway / size',
                    'Gift exchange for recipient preference',
                    'Upgraded atelier silhouette preference',
                    'Dimension adjustment for fit'
                  ]}
                  dark={false}
                />
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-bone border border-ink/10">
                <span className="text-[11px] text-ink/60">Scheduled Doorstep Window:</span>
                <b className="text-ink text-xs">Tomorrow, 10:00 AM - 01:00 PM</b>
              </div>

              <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-2 border-t border-ink/10">
                <button
                  type="button"
                  onClick={() => setDoorstepSwapOrder(null)}
                  className="w-full sm:w-auto px-4 py-2 rounded-xl border border-ink/20 hover:bg-bone text-ink font-bold cursor-pointer text-center"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingSwap}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-purple-900 text-gold font-bold hover:bg-purple-800 transition shadow-md cursor-pointer flex items-center justify-center gap-1.5"
                >
                  {isSubmittingSwap ? 'Confirming...' : 'Confirm 1-Minute Doorstep Swap →'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* PHASE 4: AURA PRESTIGE VIP CLUB & THE PRIVATE VAULT MODALS           */}
      {/* ==================================================================== */}
      {showVipModal && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-200"
          onClick={e => { if (e.target === e.currentTarget) setShowVipModal(false); }}
        >
          <div className="bg-gradient-to-b from-[#FAF8F5] via-[#F4EFE6] to-[#FFFFFF] text-ink rounded-3xl max-w-xl w-[95vw] sm:w-full max-h-[92vh] overflow-y-auto p-4 sm:p-8 shadow-2xl border border-brass/40 my-auto animate-in zoom-in-95 duration-150 space-y-5 sm:space-y-6">
            {/* Header */}
            <div className="flex items-start justify-between pb-3 border-b border-ink/10">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-brass/15 text-brass text-[10px] font-black uppercase tracking-widest border border-brass/30">
                  <Crown className="w-3 h-3" /> Aura Prestige VIP Club
                </div>
                <h2 className="serif text-xl sm:text-2xl font-bold text-ink">
                  Your Atelier Prestige Status
                </h2>
                <p className="text-xs text-ink/70">
                  Tiered privilege program based on your lifetime atelier patronage.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowVipModal(false)}
                className="w-8 h-8 rounded-full border border-ink/20 flex items-center justify-center text-ink/60 hover:text-ink hover:bg-bone font-bold transition shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Current Tier Badge & Spend Tracker */}
            <div className="p-5 rounded-2xl bg-white border border-brass/30 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-ink/55 uppercase tracking-wider block font-bold">Current Tier</span>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-brass flex items-center">
                      {vipData?.tier === 'OBSIDIAN' ? <Crown className="w-5 h-5" /> : vipData?.tier === 'GOLD' ? <Star className="w-5 h-5 fill-brass" /> : <AuraMark className="w-5 h-5" />}
                    </span>
                    <b className="serif text-lg text-ink font-bold">
                      {vipData?.tier ? `${vipData.tier} PATRON` : 'SILVER MEMBER'}
                    </b>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-ink/55 uppercase tracking-wider block font-bold">Cashback Rate</span>
                  <b className="text-emerald-700 text-sm font-extrabold">{vipData?.tierDiscountPct || 5}% Aura Points</b>
                </div>
              </div>

              {/* Progress Bar to Next Tier */}
              <div className="space-y-1.5 pt-1">
                <div className="flex justify-between text-xs text-ink/80">
                  <span>Lifetime Spend: <b>{inr(vipData?.lifetimeSpent || 0)}</b></span>
                  <span>Target: <b>{inr(vipData?.nextTierThreshold || 4000)}</b></span>
                </div>
                <div className="h-2 w-full bg-bone rounded-full overflow-hidden border border-brass/25">
                  <div
                    className="h-full bg-gradient-to-r from-brass via-amber-500 to-gold rounded-full transition-all duration-500"
                    style={{ width: `${vipData?.progressPct || 25}%` }}
                  />
                </div>
                {vipData?.tier === 'OBSIDIAN' ? (
                  <p className="text-[11px] text-brass font-bold inline-flex items-center gap-1.5">
                    <Crown className="w-3.5 h-3.5 text-brass" /> Maximum Tier Reached! You enjoy full unlimited Obsidian VIP privileges.
                  </p>
                ) : (
                  <p className="text-[11px] text-brass font-medium">
                    Spend <b>{inr(vipData?.amountNeededForNext ?? 4000)}</b> more to unlock <b>{vipData?.nextTier || 'GOLD'} Tier</b> privileges!
                  </p>
                )}
              </div>
            </div>

            {/* Tier Perks Checklist */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-brass uppercase tracking-wider block">
                Your Active VIP Privileges
              </span>
              <div className="space-y-1.5">
                {(vipData?.perks || [
                  '5% Cashback in Aura Points on every order',
                  '₹500 Welcome Bonus Credits in Aura Wallet',
                  'Early access to seasonal sales (12 hours ahead)'
                ]).map((perk, idx) => (
                  <div key={idx} className="flex items-center gap-2.5 text-xs text-ink/85 p-2.5 rounded-xl bg-white border border-brass/25 shadow-2xs">
                    <Check className="w-3.5 h-3.5 text-brass shrink-0" />
                    <span>{perk}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 sm:gap-3 pt-2 border-t border-ink/10">
              <button
                type="button"
                onClick={() => {
                  setShowVipModal(false);
                  setShowVaultCollection(true);
                  fetchVaultCollection();
                }}
                className="w-full sm:w-auto justify-center px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-700 to-indigo-700 text-bone text-xs font-bold hover:brightness-110 transition shadow-md flex items-center gap-1.5 cursor-pointer text-center"
              >
                <KeyRound className="w-3.5 h-3.5 text-gold" /> Open The Private Vault →
              </button>
              <button
                type="button"
                onClick={() => setShowVipModal(false)}
                className="w-full sm:w-auto justify-center px-4 py-2 rounded-xl border border-white/20 text-xs font-bold hover:bg-white/10 text-bone cursor-pointer text-center"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* The Private Vault Modal */}
      {showVaultCollection && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-200"
          onClick={e => { if (e.target === e.currentTarget) setShowVaultCollection(false); }}
        >
          <div className="bg-[#FAF8F5] text-ink rounded-3xl max-w-4xl w-[95vw] max-h-[92vh] overflow-y-auto p-4 sm:p-8 shadow-2xl border-2 border-brass/40 my-auto animate-in zoom-in-95 duration-150 relative space-y-5 sm:space-y-6">
            {/* Header */}
            <div className="flex items-start justify-between pb-4 border-b border-ink/10">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-brass/15 text-brass text-[10px] font-black uppercase tracking-widest border border-brass/30">
                  <VaultCrest className="w-3.5 h-3.5 text-brass" /> The Private Vault · Atelier Master Drops
                </div>
                <h2 className="serif text-xl sm:text-2xl font-bold text-ink">
                  Ultra-Limited Handcrafted Masterpieces
                </h2>
                <p className="text-xs text-ink/70 max-w-xl">
                  Each accessory is crafted in limited editions of 12 pieces worldwide with numbered cryptographic certificate seals.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowVaultCollection(false)}
                className="w-8 h-8 rounded-full border border-ink/20 flex items-center justify-center text-ink/60 hover:text-ink hover:bg-bone font-bold transition shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Vault Products Grid */}
            {isVaultLoading ? (
              <div className="py-20 text-center text-xs text-ink/60">Unlocking Private Vault...</div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 max-h-[58vh] overflow-y-auto p-1">
                {(vaultProducts.length ? vaultProducts : products.slice(0, 8)).map((p, idx) => {
                  const v = p.v?.[0] || {};
                  return (
                    <div key={p.id} className="bg-white border border-brass/30 rounded-2xl p-3 flex flex-col justify-between space-y-2.5 shadow-sm relative group">
                      <div className="aspect-square w-full rounded-xl bg-bone overflow-hidden relative">
                        <img src={imgUrl(v.photo ? v : (p.v && p.v[0]) ? p.v[0] : p)} alt={p.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                        <span className="absolute top-2 left-2 bg-white/90 text-ink text-[9px] font-black px-1.5 py-0.5 rounded border border-brass/30">
                          {p.editionNumber || `No. 0${idx + 1} of 12`}
                        </span>
                        <span className="absolute bottom-2 right-2 bg-rose-50 text-rose-700 text-[9px] font-bold px-1.5 py-0.5 rounded border border-rose-200">
                          {p.piecesRemaining || (2 + (idx % 3))} Left
                        </span>
                      </div>

                      <div className="space-y-1">
                        <span className="text-[10px] text-brass block uppercase tracking-wider font-semibold">{p.cat}</span>
                        <h4 className="font-bold text-xs text-ink line-clamp-1">{p.title}</h4>
                        <div className="flex items-center gap-1.5">
                          <b className="text-xs text-ink">{inr(p.price || v.price || 2499)}</b>
                          <span className="text-[10px] text-ink/40 line-through">{inr(p.mrp || v.mrp || 3499)}</span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          addToCart(p.id, v.id || null);
                          showToast(`Vault Exclusive "${p.title}" added to your bag!`);
                        }}
                        className="w-full py-2 rounded-xl bg-gradient-to-r from-purple-700 to-indigo-700 text-bone text-xs font-bold hover:brightness-110 transition shadow-md cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" /> Add to Bag
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* ATELIER GUESTBOOK & WEBSITE FEEDBACK MODAL (RATINGS, POINTS, MEDIA) */}
      {/* ==================================================================== */}
      {showFeedbackModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-[#1C1B29] border border-gold/40 text-bone rounded-3xl w-full max-w-2xl p-5 sm:p-7 shadow-2xl my-auto space-y-5 animate-in fade-in zoom-in-95 duration-200 relative overflow-hidden">
            {/* Header */}
            <div className="flex justify-between items-start pb-3 border-b border-white/10 relative z-10">
              <div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-gold/15 text-gold text-[10px] font-black uppercase tracking-widest border border-gold/30">
                    <AuraMark className="w-3 h-3 text-gold" /> Atelier Guestbook
                  </span>
                  <span className="text-[11px] font-mono text-emerald-400 font-bold">10,000 Words Limit</span>
                </div>
                <h2 className="serif text-xl sm:text-2xl font-bold text-bone mt-1 flex items-center gap-2">
                  <span>Rate Website &amp; Share Feedback</span>
                </h2>
                <p className="text-xs text-bone/70 mt-0.5">
                  Help us mastercraft the future of luxury shopping. Your feedback is reviewed directly by our founding team.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowFeedbackModal(false);
                  setFeedbackSuccess(false);
                }}
                className="w-8 h-8 rounded-full border border-white/20 flex items-center justify-center text-bone/60 hover:text-bone hover:bg-white/10 transition cursor-pointer shrink-0 font-bold"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {feedbackSuccess ? (
              /* Success Confirmation Screen */
              <div className="py-8 text-center space-y-4 relative z-10 animate-in fade-in zoom-in-95">
                <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center mx-auto shadow-lg">
                  <Check className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-gold font-bold">
                    RECORDED IN ATELIER LEDGER
                  </span>
                  <h3 className="serif text-2xl font-bold text-bone">
                    Thank You, {feedbackName || currentUser?.name || 'Patron'}!
                  </h3>
                  <p className="text-xs text-bone/80 max-w-md mx-auto leading-relaxed">
                    Your <strong className="text-amber-300 font-mono">{feedbackRating}.0 Star</strong> rating, structured points, and media attachments have been securely logged into our Neon PostgreSQL database for Super Admin analysis.
                  </p>
                </div>

                <div className="pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowFeedbackModal(false);
                      setFeedbackSuccess(false);
                      setFeedbackPoints(['', '', '']);
                      setFeedbackText('');
                      setFeedbackMedia([]);
                    }}
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-brass via-amber-500 to-gold text-ink text-xs font-bold hover:brightness-110 transition shadow-md cursor-pointer"
                  >
                    Return to Storefront
                  </button>
                </div>
              </div>
            ) : (
              /* Feedback Submission Form */
              <form onSubmit={handleFeedbackSubmit} className="space-y-4 relative z-10">
                {/* 1. Star Rating Selector */}
                <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-2 text-center">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-gold font-bold block">
                    How would you rate your experience with ORAYVE?
                  </span>
                  <div className="flex items-center justify-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => {
                      const isActive = (feedbackHoverRating || feedbackRating) >= star;
                      return (
                        <button
                          key={star}
                          type="button"
                          onMouseEnter={() => setFeedbackHoverRating(star)}
                          onMouseLeave={() => setFeedbackHoverRating(0)}
                          onClick={() => setFeedbackRating(star)}
                          className={`p-1 transition-transform hover:scale-125 cursor-pointer ${
                            isActive ? 'text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.5)]' : 'text-bone/25'
                          }`}
                        >
                          <Star className={`w-7 h-7 sm:w-8 sm:h-8 ${isActive ? 'fill-amber-400 text-amber-400' : 'text-bone/25'}`} />
                        </button>
                      );
                    })}
                  </div>
                  <div className="text-xs font-bold text-amber-300 font-mono flex items-center justify-center gap-1.5">
                    <span className="inline-flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className={`w-3.5 h-3.5 ${i < feedbackRating ? 'fill-amber-300 text-amber-300' : 'text-bone/25'}`} />
                      ))}
                    </span>
                    <span>
                      {feedbackRating === 5 && '5.0 — Exceptional Luxury (Flawless Experience)'}
                      {feedbackRating === 4 && '4.0 — Elegant & High Quality (Minor Suggestions)'}
                      {feedbackRating === 3 && '3.0 — Satisfactory & Standard'}
                      {feedbackRating === 2 && '2.0 — Needs Polish & Attention'}
                      {feedbackRating === 1 && '1.0 — Unsatisfactory (We will make this right)'}
                    </span>
                  </div>
                </div>

                {/* 2. Customer Name, Contact & Category */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[10px] uppercase font-bold text-bone/60 block mb-1">Your Name *</label>
                    <input
                      type="text"
                      required
                      value={feedbackName || currentUser?.name || ''}
                      onChange={(e) => setFeedbackName(e.target.value)}
                      placeholder="e.g. Priya Sharma"
                      className="w-full px-3 py-2 rounded-xl bg-white/10 border border-brass/30 text-bone placeholder-bone/40 text-xs focus:outline-none focus:ring-1 focus:ring-gold"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase font-bold text-bone/60 block mb-1">Mobile or Email</label>
                    <input
                      type="text"
                      value={feedbackContact || currentUser?.mobile || ''}
                      onChange={(e) => setFeedbackContact(e.target.value)}
                      placeholder="+91 9876543210 or email"
                      className="w-full px-3 py-2 rounded-xl bg-white/10 border border-brass/30 text-bone placeholder-bone/40 text-xs focus:outline-none focus:ring-1 focus:ring-gold"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase font-bold text-bone/60 block mb-1">Feedback Area</label>
                    <CustomSelect
                      value={feedbackCategory}
                      onChange={setFeedbackCategory}
                      options={FEEDBACK_CATEGORIES}
                      dark={true}
                    />
                  </div>
                </div>

                {/* 3. Structured Bullet Points (Write Feedbacks in Points) */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] uppercase font-bold text-bone/70 flex items-center gap-1.5">
                      <PenLine className="w-3.5 h-3.5 text-gold" /> Write Feedback in Points:
                    </label>
                    <button
                      type="button"
                      onClick={() => setFeedbackPoints(prev => [...prev, ''])}
                      className="text-[11px] text-gold font-bold hover:underline cursor-pointer flex items-center gap-1"
                    >
                      <span>+ Add Another Point</span>
                    </button>
                  </div>

                  <div className="space-y-2 max-h-48 overflow-y-auto no-scrollbar pr-1">
                    {feedbackPoints.map((pt, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-brass/20 text-brass text-[10px] font-bold flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <input
                          type="text"
                          value={pt}
                          onChange={(e) => {
                            const val = e.target.value;
                            setFeedbackPoints(prev => {
                              const copy = [...prev];
                              copy[idx] = val;
                              return copy;
                            });
                          }}
                          placeholder={
                            idx === 0 ? "Point 1: What you loved most about the website..." :
                            idx === 1 ? "Point 2: Anything that could be improved or added..." :
                            `Point ${idx + 1}: Suggestion, observation, or praise...`
                          }
                          className="flex-1 px-3 py-1.5 rounded-xl bg-white/10 border border-white/15 text-bone placeholder-bone/40 text-xs focus:outline-none focus:ring-1 focus:ring-gold"
                        />
                        {feedbackPoints.length > 1 && (
                          <button
                            type="button"
                            onClick={() => setFeedbackPoints(prev => prev.filter((_, i) => i !== idx))}
                            className="w-6 h-6 rounded-full hover:bg-rose-500/20 text-rose-300 text-xs flex items-center justify-center cursor-pointer transition"
                            title="Remove point"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* 4. Detailed Narrative Review & Live 10,000 Words Limit Counter */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] uppercase font-bold text-bone/70">
                      Additional Remarks / Expanded Notes:
                    </label>
                    {(() => {
                      const pts = feedbackPoints.map(p => p.trim()).filter(Boolean);
                      const combined = pts.join(' ') + ' ' + (feedbackText || '').trim();
                      const words = combined.trim().split(/\s+/).filter(Boolean).length;
                      const isOver = words > 10000;
                      return (
                        <span className={`text-[10px] font-mono font-bold ${isOver ? 'text-rose-400' : 'text-bone/50'}`}>
                          {words.toLocaleString('en-IN')} / 10,000 words
                        </span>
                      );
                    })()}
                  </div>
                  <textarea
                    rows={3}
                    value={feedbackText}
                    onChange={(e) => setFeedbackText(e.target.value)}
                    placeholder="Feel free to write detailed feedback, review specific pieces, or explain your suggestions in depth (up to 10,000 words)..."
                    className="w-full px-3 py-2 rounded-xl bg-white/10 border border-white/15 text-bone placeholder-bone/40 text-xs focus:outline-none focus:ring-1 focus:ring-gold leading-relaxed"
                  />
                </div>

                {/* 5. Media Attachments (Images and Videos) */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] uppercase font-bold text-bone/70 flex items-center gap-1.5">
                      <Camera className="w-3.5 h-3.5 text-gold" /> Attach Images or <Video className="w-3.5 h-3.5 text-gold" /> Screen Recording Video:
                    </label>
                    <span className="text-[10px] text-bone/50 font-mono">Max 5 files (up to 25MB each)</span>
                  </div>

                  <label className="border-2 border-dashed border-brass/40 hover:border-gold/80 rounded-2xl p-3 flex flex-col items-center justify-center gap-1 bg-white/5 hover:bg-white/10 transition cursor-pointer text-center">
                    <input
                      type="file"
                      accept="image/*,video/*"
                      multiple
                      onChange={handleFeedbackFiles}
                      className="hidden"
                    />
                    <div className="flex items-center gap-2 text-gold text-xs font-bold">
                      <span className="inline-flex items-center gap-1"><Camera className="w-3.5 h-3.5" /> Attach Photos</span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1"><Video className="w-3.5 h-3.5" /> Attach Video</span>
                    </div>
                    <span className="text-[10px] text-bone/60">
                      Click to browse or drop screenshots &amp; video walkthroughs
                    </span>
                  </label>

                  {/* Attached Media Previews */}
                  {feedbackMedia.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                      {feedbackMedia.map((med, mIdx) => (
                        <div key={med.id || mIdx} className="relative rounded-xl overflow-hidden border border-white/20 bg-black/60 shadow-xs">
                          {med.type === 'video' ? (
                            <div className="w-24 h-20 bg-black flex flex-col justify-between p-1 relative">
                              <video src={med.url} className="w-full h-full object-cover rounded" />
                              <span className="absolute bottom-1 left-1 bg-black/80 text-amber-300 text-[8px] font-bold px-1 rounded inline-flex items-center gap-1">
                                <Video className="w-2.5 h-2.5" /> {med.size}
                              </span>
                            </div>
                          ) : (
                            <div className="w-20 h-20 relative">
                              <img src={med.url} alt={med.name} className="w-full h-full object-cover" />
                              <span className="absolute bottom-1 left-1 bg-black/80 text-bone text-[8px] font-mono px-1 rounded">
                                {med.size}
                              </span>
                            </div>
                          )}
                          <button
                            type="button"
                            onClick={() => setFeedbackMedia(prev => prev.filter((_, i) => i !== mIdx))}
                            className="absolute top-1 right-1 w-5 h-5 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center hover:bg-rose-700 transition cursor-pointer shadow-xs"
                            title="Remove file"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Submit Action */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSubmittingFeedback}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-brass via-amber-500 to-gold text-ink text-xs sm:text-sm font-bold hover:brightness-110 active:scale-95 transition shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {isSubmittingFeedback ? (
                      <>
                        <span className="w-4 h-4 border-2 border-ink border-t-transparent rounded-full animate-spin"></span>
                        <span>Recording in Atelier Ledger...</span>
                      </>
                    ) : (
                      <>
                        <AuraMark className="w-4 h-4 text-ink" />
                        <span>Submit Feedback &amp; Etch into Ledger</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MEDIA LIGHTBOX MODAL (FOR SUPER ADMIN FULL IMAGE / VIDEO INSPECTION) */}
      {/* ==================================================================== */}
      {lightboxMedia && (
        <div className="fixed inset-0 z-[70] bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="relative max-w-4xl max-h-[90vh] flex flex-col items-center justify-center">
            <button
              type="button"
              onClick={() => setLightboxMedia(null)}
              className="absolute -top-10 right-0 text-white/80 hover:text-white text-sm font-bold transition cursor-pointer inline-flex items-center gap-1.5"
            >
              <X className="w-5 h-5" /> Close
            </button>
            {lightboxMedia.type === 'video' ? (
              <video
                src={lightboxMedia.url}
                controls
                autoPlay
                className="max-w-full max-h-[82vh] rounded-2xl shadow-2xl border border-white/20"
              />
            ) : (
              <img
                src={lightboxMedia.url}
                alt={lightboxMedia.name || 'Attachment Preview'}
                className="max-w-full max-h-[82vh] object-contain rounded-2xl shadow-2xl border border-white/20"
              />
            )}
            <div className="text-center mt-2 text-xs font-mono text-bone/70">
              {lightboxMedia.name} {lightboxMedia.size ? `(${lightboxMedia.size})` : ''}
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TOAST NOTIFICATION                                                   */}
      {/* ==================================================================== */}
      {toastMsg && (
        <div className="fixed bottom-5 left-5 z-[60] max-w-[calc(100vw-2.5rem)] animate-in fade-in slide-in-from-bottom-3 duration-200">
          <div className={`px-4 py-3 rounded-xl shadow-xl text-xs font-bold break-words ${
            toastMsg.isError ? 'bg-rose-700 text-white' : 'bg-ink text-gold border border-brass/50'
          }`}>
            {toastMsg.text}
          </div>
        </div>
      )}

    </div>
  );
}
