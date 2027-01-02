import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import PDFDocument from 'pdfkit';
import nodemailer from 'nodemailer';
import { pool, initDatabase } from './db.js';
import { encryptAes256Gcm, decryptAes256Gcm, verifyRazorpaySignature } from './crypto.js';
import { DEFAULT_HERITAGE_ARTICLES } from './heritageSeed.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const IS_PROD = process.env.NODE_ENV === 'production';
const JWT_SECRET = process.env.JWT_SECRET || (IS_PROD ? crypto.randomBytes(32).toString('hex') : 'orayve-local-dev-jwt-secret-change-in-prod');
if (IS_PROD && !process.env.JWT_SECRET) {
  console.warn('[SECURITY] WARNING: JWT_SECRET env var is not set in production; using ephemeral runtime key.');
}
const SUPER_ADMIN_PASS = process.env.SUPER_ADMIN_PASS || (IS_PROD ? crypto.randomBytes(24).toString('hex') : 'Aura@2210');
if (IS_PROD && !process.env.SUPER_ADMIN_PASS) {
  console.warn('[SECURITY] WARNING: SUPER_ADMIN_PASS env var is not set in production; generated ephemeral random admin secret.');
}

let ADMIN_USERS = [
  {
    id: 'admin_super_01',
    username: 'superadmin',
    full_name: 'Executive Super Admin',
    email: 'admin@orayve.in',
    password_hash: bcrypt.hashSync(SUPER_ADMIN_PASS, 10),
    role: 'SUPER_ADMIN',
    is_active: true,
    created_at: new Date().toISOString()
  }
];

// Helper to load admin users from PostgreSQL
async function loadAdminUsersFromDb() {
  if (!pool) return;
  try {
    const q = await pool.query(`
      CREATE TABLE IF NOT EXISTS public.admin_users (
        id VARCHAR(64) PRIMARY KEY,
        username VARCHAR(100) UNIQUE NOT NULL,
        full_name VARCHAR(255) NOT NULL,
        email VARCHAR(255),
        password_hash TEXT NOT NULL,
        role VARCHAR(32) NOT NULL DEFAULT 'VIEWER_ADMIN',
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);
    const res = await pool.query('SELECT id, username, full_name, email, password_hash, role, is_active, created_at FROM public.admin_users;');
    if (res.rows.length > 0) {
      ADMIN_USERS = [
        ADMIN_USERS[0],
        ...res.rows.filter(r => r.username !== 'superadmin')
      ];
    }
  } catch (err) {
    console.error('[DB] Error loading admin users:', err.message);
  }
}
loadAdminUsersFromDb();

// ============================================================================
// REAL SERVER-SIDE JWT AUTHENTICATION, RBAC & OWNERSHIP GUARDS
// ============================================================================
function extractJwtToken(req, allowQueryToken = false) {
  const authHeader = req.headers['authorization'] || '';
  if (typeof authHeader === 'string' && authHeader.toLowerCase().startsWith('bearer ')) {
    return authHeader.slice(7).trim();
  }
  if (allowQueryToken && req.query && typeof req.query.token === 'string' && req.query.token.trim()) {
    return req.query.token.trim();
  }
  return '';
}

function getOptionalUser(req) {
  const token = extractJwtToken(req, false);
  if (!token) return null;
  try {
    return jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    return null;
  }
}

const requireAuth = (req, res, next) => {
  const token = extractJwtToken(req, false);
  if (!token) {
    return res.status(401).json({ success: false, message: 'Authentication required. Please sign in.' });
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] });
    req.user = decoded;
    return next();
  } catch {
    return res.status(401).json({ success: false, message: 'Session expired or invalid token. Please sign in again.' });
  }
};

const requireStreamAuth = (req, res, next) => {
  const token = extractJwtToken(req, true);
  if (!token) {
    return res.status(401).json({ success: false, message: 'Authentication required. Please sign in.' });
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] });
    req.user = decoded;
    return next();
  } catch {
    return res.status(401).json({ success: false, message: 'Session expired or invalid token.' });
  }
};

const isAdminRole = (role) => role === 'SUPER_ADMIN' || role === 'VIEWER_ADMIN' || role === 'ADMIN';

const requireAdmin = (req, res, next) => {
  const token = extractJwtToken(req, false);
  if (!token) {
    return res.status(401).json({ success: false, message: 'Admin authentication required.' });
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] });
    if (!isAdminRole(decoded.role)) {
      return res.status(403).json({ success: false, message: 'Access Denied: Admin privileges required.' });
    }
    req.user = decoded;
    return next();
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired admin session.' });
  }
};

const guardSuperAdminWrite = (req, res, next) => {
  const token = extractJwtToken(req, false);
  if (!token) {
    return res.status(401).json({ success: false, message: 'Super Admin authentication required.' });
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] });
    if (decoded.role !== 'SUPER_ADMIN') {
      return res.status(403).json({
        success: false,
        message: 'Access Denied: Read-only Viewer Admin cannot perform modification operations. Super Admin privileges required.'
      });
    }
    req.user = decoded;
    return next();
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired Super Admin session.' });
  }
};

function orderBelongsToUser(order, user) {
  if (!order || !user) return false;
  if (isAdminRole(user.role)) return true;
  const userMob = String(user.mobile || '').replace(/[^0-9]/g, '').slice(-10);
  if (!userMob) return false;
  const orderMob = String(order.mobile || order.user_mobile || order.addr?.phone || order.addr?.mobile || '').replace(/[^0-9]/g, '').slice(-10);
  return orderMob === userMob;
}

// Enforce JWT auth & RBAC globally across all /api/admin/* endpoints (except /api/admin/login)
app.use('/api/admin', (req, res, next) => {
  if (req.path === '/login' && req.method === 'POST') return next();
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') {
    return requireAdmin(req, res, next);
  }
  return guardSuperAdminWrite(req, res, next);
});

app.set('trust proxy', 1);
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginResourcePolicy: { policy: 'cross-origin' }
}));

const ALLOWED_ORIGINS_LIST = (process.env.ALLOWED_ORIGINS || 'https://orayve.in,https://www.orayve.in,https://orayve-backend.onrender.com,http://localhost:5000,http://localhost:5173')
  .split(',')
  .map(s => s.trim())
  .filter(Boolean);
if (process.env.NODE_ENV !== 'production') {
  for (const localOrigin of [`http://localhost:${PORT}`, `http://127.0.0.1:${PORT}`, 'http://localhost:5173']) {
    if (!ALLOWED_ORIGINS_LIST.includes(localOrigin)) ALLOWED_ORIGINS_LIST.push(localOrigin);
  }
}

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || ALLOWED_ORIGINS_LIST.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error('Origin not allowed by CORS policy'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']
}));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ limit: '2mb', extended: true }));

// ============================================================================
// CATALOG DATA GENERATOR (13 Categories x 20 Products = 260 Products)
// Exactly matching index-14.html specifications
// ============================================================================
const PRE = 'Savile Kensington Sovereign Verona Noir Heritage Regent Oslo Caspian Atelier Meridian Vanguard Imperial Valet Echelon Monolith Solstice Aurelia Celeste Bespoke'.split(' ');
const SW = {
  L: [['Pitch Black', '#1C1B29'], ['Cognac Tan', '#8B5A2B'], ['Espresso', '#4A3123']],
  G: [['Champagne Gold', '#D6B98C'], ['Rose Gold', '#D49B8B'], ['Polished Silver', '#C0C5CE']],
  F: [['Ink Navy', '#1F2D42'], ['Burgundy', '#5E2129'], ['Emerald', '#1E4D3B']]
};

const CAT_DEFS = [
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

let CATEGORIES = CAT_DEFS.map(c => ({ name: c[0], hsn: c[1] }));
let PRODUCTS = [];
let prodCount = 0;

// Guaranteed-unique Product Warranty Code registry (prevents duplicates across all existing & future products)
const USED_WARRANTY_CODES = new Set();
function generateUniqueWarrantyCode(pidHint = '', deterministicSeed = '') {
  const cleanHint = String(pidHint || '').replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 4) || 'ORV';
  if (deterministicSeed) {
    const hash = crypto.createHash('sha256').update(`ORAYVE-WRT-${deterministicSeed}`).digest('hex').slice(0, 6).toUpperCase();
    const candidate = `ORV-WRT-${cleanHint}-${hash}`;
    if (!USED_WARRANTY_CODES.has(candidate)) {
      USED_WARRANTY_CODES.add(candidate);
      return candidate;
    }
  }
  let code = '';
  do {
    const randHex = crypto.randomBytes(3).toString('hex').toUpperCase();
    code = `ORV-WRT-${cleanHint}-${randHex}`;
  } while (USED_WARRANTY_CODES.has(code));
  USED_WARRANTY_CODES.add(code);
  return code;
}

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

function getSizesForProduct(cat = '', title = '', customSizes = null) {
  if (Array.isArray(customSizes) && customSizes.length > 0) {
    return customSizes.map(s => String(s || '').trim()).filter(Boolean).slice(0, 12);
  }
  const c = String(cat || '').toLowerCase();
  const t = String(title || '').toLowerCase();
  if (c === 'shoes') return ['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11'];
  if (c === 'sandals') return ['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11'];
  if (c === "men's belts") return ['28"', '30"', '32"', '34"', '36"', '38"', '40"'];
  if (c === 'ladies belts') return ['S (26–28")', 'M (29–32")', 'L (33–36")', 'XL (37–40")'];
  if (c === 'rings') return ['US 6', 'US 7', 'US 8', 'US 9', 'US 10', 'US 11'];
  if (c === 'socks') return ['Free Size (UK 6–10)', 'UK 6–8', 'UK 9–11'];
  if (c === 'kids collection') {
    if (t.includes('sneaker') || t.includes('shoe') || t.includes('sandal')) {
      return ['UK 1C', 'UK 2C', 'UK 3C', 'UK 4C', 'UK 5C'];
    }
    if (t.includes('sock')) return ['2–4 Yrs', '5–7 Yrs', '8–10 Yrs'];
    return ['Standard Junior'];
  }
  return [];
}

function buildSizeStockMap(sizes = [], totalStock = 0, existingSizeStock = null) {
  if (!Array.isArray(sizes) || sizes.length === 0) return {};
  const map = {};
  if (existingSizeStock && typeof existingSizeStock === 'object' && !Array.isArray(existingSizeStock) && Object.keys(existingSizeStock).length > 0) {
    for (const sz of sizes) {
      map[sz] = Math.max(0, parseInt(existingSizeStock[sz] ?? 0, 10) || 0);
    }
    return map;
  }
  const safeTotal = Math.max(0, parseInt(totalStock, 10) || 0);
  if (safeTotal === 0) {
    for (const sz of sizes) map[sz] = 0;
    return map;
  }
  const perSize = Math.max(1, Math.floor(safeTotal / sizes.length));
  for (const sz of sizes) map[sz] = perSize;
  return map;
}

CAT_DEFS.forEach(([cat, hsn, sk, base, noun, sty, sw, ph], ci) => {
  const photos = ph.split(' ');

  for (let i = 0; i < 20; i++) {
    prodCount++;
    const price = base + (i % 6) * 150;
    const d = 20 + (i * 7) % 21;
    const mrp = Math.round(price / (1 - d / 100));
    const id = 'p' + prodCount;
    const prodTitle = `${PRE[i]} ${sty[i % 4]} ${noun}`;
    PRODUCTS.push({
      id,
      warrantyCode: generateUniqueWarrantyCode(sk, id),
      title: prodTitle,
      cat,
      targetGender: inferTargetGender(cat, prodTitle, prodCount),
      design: sty[i % 4],
      hsn,
      rate: +(4.4 + ((ci + i) % 7) * 0.1).toFixed(1),
      rev: 24 + (prodCount * 17) % 210,
      views: 450 + (prodCount * 131) % 2100,
      sold: i % 5 ? 35 + (prodCount * 13) % 140 : 12 + i % 8,
      coupon: true,
      imgs: [],
      sizes: getSizesForProduct(cat, prodTitle),
      v: SW[sw].map(([c, h], k) => ({
        id: id + 'v' + k,
        sku: `ORV-${sk}-${String(i + 1).padStart(2, '0')}-${k + 1}`,
        color: c,
        hex: h,
        photo: photos[(i + k) % photos.length],
        mrp: mrp + k * 50,
        d,
        price: price + k * 50,
        stock: (prodCount + k * 3) % 14 ? 18 + (prodCount * 5 + k * 7) % 48 : 6
      }))
    });
  }
});

let COUPONS = [
  { code: 'WELCOME15', type: 'P', val: 15, max: 500, min: 500, on: true },
  { code: 'ORAYVE200', type: 'F', val: 200, max: 200, min: 999, on: true }
];

let USERS = [
  { name: 'Rohit Sharma', age: 29, email: 'rohit@example.com', mobile: '9876543210', password_hash: bcrypt.hashSync('orayve@123', 10), at: '23/11/2026', banned: false },
  { name: 'Ankit Kumar', age: 26, email: 'ankit@orayve.in', mobile: '9988776655', password_hash: bcrypt.hashSync('orayve@123', 10), at: '23/11/2026', banned: false }
];

let ADDRESSES = [
  { id: 'a1', m: '9876543210', name: 'Rohit Sharma', phone: '9876543210', street: 'Flat 402, Lotus Tower, Indiranagar', city: 'Bengaluru', pin: '560038' }
];

let ORDERS = [];
let ADMIN_NOTIFICATIONS = [];
let ORDER_NOTIFICATIONS = [];

function buildPersonalisedThankYou({ name = 'Valued Patron', gender = '', age = null, orderId = '' }) {
  const firstName = String(name || 'Valued Patron').trim().split(/\s+/)[0] || 'Valued Patron';
  const g = String(gender || '').toLowerCase();
  const numAge = parseInt(age, 10);

  let poolNotes = [
    `Thank you for choosing Orayve India, ${firstName}. Every stitch in your order ${orderId} carries Kanpur's finest leathercraft heritage, curated to elevate your everyday presence.`,
    `We are honoured to craft for you, ${firstName}. Your Orayve India selection (${orderId}) is being hand-inspected at our atelier before insured dispatch.`,
    `Small details make a big presence — thank you for trusting Orayve India with order ${orderId}, ${firstName}. We hope this piece stays with you for years to come.`
  ];

  if (g.includes('women') || g === 'female') {
    poolNotes = (!isNaN(numAge) && numAge >= 35)
      ? [
          `Grace in every detail — thank you, ${firstName}, for welcoming Orayve India (${orderId}) into your timeless wardrobe.`,
          `Crafted with quiet elegance for a discerning taste. Thank you for ordering with Orayve India, ${firstName}.`,
          `Dear ${firstName}, your hand-finished Orayve India piece (${orderId}) is being prepared with care and timeless refinement.`
        ]
      : [
          `Effortless poise meets modern craft — thank you, ${firstName}, for choosing Orayve India (${orderId})!`,
          `Designed to turn heads wherever you step, ${firstName}. Thank you for your Orayve India order (${orderId}).`,
          `Thank you for ordering from Orayve India, ${firstName}! Your signature piece (${orderId}) is being packed in our luxury keepsake box.`
        ];
  } else if (g.includes('men') || g === 'male') {
    poolNotes = (!isNaN(numAge) && numAge >= 35)
      ? [
          `Built with enduring character and solid brass hardware — thank you, ${firstName}, for choosing Orayve India (${orderId}).`,
          `Timeless Kanpur craftsmanship for a gentleman of distinction. Thank you for your order (${orderId}), ${firstName}.`,
          `Dear ${firstName}, your Orayve India piece (${orderId}) is undergoing final quality inspection before express dispatch.`
        ]
      : [
          `Sharp, confident, and unmistakable — thank you, ${firstName}, for ordering with Orayve India (${orderId})!`,
          `Elevate every room you walk into, ${firstName}. Thank you for choosing Orayve India (${orderId}).`,
          `Thank you for your order (${orderId}), ${firstName}! Our Kanpur atelier team is preparing your signature piece now.`
        ];
  } else if (g.includes('kid') || (!isNaN(numAge) && numAge > 0 && numAge <= 17)) {
    poolNotes = [
      `A special Orayve India surprise is on its way for you, ${firstName}! Thank you for your order (${orderId}).`,
      `Playful comfort meets genuine craft — thank you for ordering from Orayve India (${orderId}), ${firstName}!`,
      `Thank you, ${firstName}! Your Orayve India package (${orderId}) is being packed with extra care.`
    ];
  }

  return poolNotes[Math.floor(Math.random() * poolNotes.length)];
}

async function dispatchOrderNotification({ orderNumber, userMobile, userEmail = '', eventType, subject, messageBody, htmlBody = '', whatsappText = '', attachments = [] }) {
  const cleanMob = String(userMobile || '').replace(/[^0-9]/g, '').slice(-10);
  if (!cleanMob) return null;
  let resolvedEmail = String(userEmail || '').trim();
  if (!resolvedEmail) {
    const matchedU = USERS.find(u => String(u.mobile || '').replace(/[^0-9]/g, '').slice(-10) === cleanMob);
    if (matchedU?.email) resolvedEmail = matchedU.email;
  }
  if (!resolvedEmail && pool) {
    try {
      const emQ = await pool.query(
        "SELECT email FROM public.users WHERE RIGHT(regexp_replace(mobile_number, '[^0-9]', '', 'g'), 10) = $1 AND email IS NOT NULL AND email <> '' LIMIT 1;",
        [cleanMob]
      );
      if (emQ.rows[0]?.email) resolvedEmail = String(emQ.rows[0].email).trim();
    } catch {}
  }
  const id = `onotif_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  const channels = ['IN_APP'];
  let emailSent = false;
  let emailErr = '';
  let waSent = false;

  if (process.env.FAST2SMS_API_KEY) channels.push('SMS');

  // 1. Automatic Email Dispatch (HTTPS APIs: Resend / Brevo / Gmail Apps Script Webhook, or Nodemailer SMTP)
  if (resolvedEmail) {
    const mappedResendAttachments = (Array.isArray(attachments) ? attachments : []).map(a => ({
      filename: a.filename,
      content: Buffer.isBuffer(a.content) ? a.content.toString('base64') : String(a.content || '')
    }));

    if (process.env.GMAIL_WEBHOOK_URL) {
      try {
        const gwRes = await fetch(process.env.GMAIL_WEBHOOK_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            to: resolvedEmail,
            senderName: 'Orayve India',
            subject: subject || 'Orayve India Order Update',
            text: messageBody || '',
            html: htmlBody || '',
            attachments: mappedResendAttachments
          })
        });
        if (gwRes.ok) {
          emailSent = true;
          channels.push('EMAIL');
        } else {
          emailErr = `GMAIL_WEBHOOK_HTTP_${gwRes.status}`;
        }
      } catch (e) {
        emailErr = e.message || 'GMAIL_WEBHOOK_ERROR';
      }
    } else if (process.env.RESEND_API_KEY) {
      try {
        const emRes = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            from: process.env.RESEND_FROM_EMAIL || 'Orayve India <orders@orayve.in>',
            to: [resolvedEmail],
            subject: subject || 'ORAYVE Order Update',
            text: messageBody || '',
            ...(htmlBody ? { html: htmlBody } : {}),
            ...(mappedResendAttachments.length ? { attachments: mappedResendAttachments } : {})
          })
        });
        if (emRes.ok) {
          emailSent = true;
          channels.push('EMAIL');
        } else {
          emailErr = `RESEND_HTTP_${emRes.status}`;
        }
      } catch (e) {
        emailErr = e.message || 'RESEND_ERROR';
        console.warn('[Email/Resend] Dispatch failed:', e.message);
      }
    } else if (process.env.BREVO_API_KEY) {
      try {
        const brRes = await fetch('https://api.brevo.com/v3/smtp/email', {
          method: 'POST',
          headers: {
            'api-key': process.env.BREVO_API_KEY,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            sender: { name: 'Orayve India', email: process.env.BREVO_FROM_EMAIL || process.env.GMAIL_USER || 'orayveindia@gmail.com' },
            to: [{ email: resolvedEmail }],
            subject: subject || 'Orayve India Order Update',
            textContent: messageBody || '',
            ...(htmlBody ? { htmlContent: htmlBody } : {}),
            ...(mappedResendAttachments.length ? { attachment: mappedResendAttachments.map(a => ({ name: a.filename, content: a.content })) } : {})
          })
        });
        if (brRes.ok) {
          emailSent = true;
          channels.push('EMAIL');
        } else {
          emailErr = `BREVO_HTTP_${brRes.status}`;
        }
      } catch (e) {
        emailErr = e.message || 'BREVO_ERROR';
      }
    } else if ((process.env.SMTP_USER && process.env.SMTP_PASS) || (process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD)) {
      try {
        const smtpUser = process.env.SMTP_USER || process.env.GMAIL_USER;
        const smtpPass = process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD;
        const transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST || 'smtp.gmail.com',
          port: parseInt(process.env.SMTP_PORT || '465', 10),
          secure: (process.env.SMTP_PORT || '465') === '465',
          connectionTimeout: 8000,
          greetingTimeout: 8000,
          socketTimeout: 10000,
          auth: { user: smtpUser, pass: smtpPass }
        });
        await transporter.sendMail({
          from: process.env.SMTP_FROM || `Orayve India <${smtpUser}>`,
          to: resolvedEmail,
          subject: subject || 'ORAYVE Order Update',
          text: messageBody || '',
          ...(htmlBody ? { html: htmlBody } : {}),
          ...(Array.isArray(attachments) && attachments.length > 0 ? { attachments } : {})
        });
        emailSent = true;
        channels.push('EMAIL');
      } catch (e) {
        emailErr = e.message || 'SMTP_ERROR';
        console.warn('[Email/SMTP] Dispatch failed:', e.message);
      }
    }
  }

  // 2. Automatic WhatsApp Dispatch (Meta WhatsApp Cloud API or Custom Webhook)
  let waErr = '';
  const waBody = whatsappText || messageBody || '';
  if (process.env.WHATSAPP_CLOUD_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID) {
    try {
      const waRes = await fetch(`https://graph.facebook.com/v20.0/${String(process.env.WHATSAPP_PHONE_NUMBER_ID).trim()}/messages`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${String(process.env.WHATSAPP_CLOUD_TOKEN).trim()}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: `91${cleanMob}`,
          type: 'text',
          text: { body: waBody }
        })
      });
      const waJson = await waRes.json().catch(() => ({}));
      if (waRes.ok) {
        waSent = true;
        channels.push('WHATSAPP');
        saveWhatsappMessage({
          waMessageId: waJson?.messages?.[0]?.id || '',
          mobile: cleanMob,
          name: '',
          direction: 'OUTBOUND',
          text: waBody,
          status: 'SENT'
        }).catch(() => {});
      } else {
        const metaCode = waJson?.error?.code ? `_${waJson.error.code}` : '';
        waErr = `WA_HTTP_${waRes.status}${metaCode}`;
        console.warn(`[WhatsApp/Cloud] Order ${orderNumber} dispatch failed (${waRes.status}):`, waJson?.error?.message || JSON.stringify(waJson));
      }
    } catch (e) {
      waErr = e.message || 'WA_ERR';
      console.warn('[WhatsApp/Cloud] Dispatch failed:', e.message);
    }
  } else if (process.env.WHATSAPP_WEBHOOK_URL) {
    try {
      const whRes = await fetch(process.env.WHATSAPP_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ to: `91${cleanMob}`, orderNumber, eventType, message: waBody })
      });
      if (whRes.ok) {
        waSent = true;
        channels.push('WHATSAPP');
      } else {
        waErr = `WA_WH_HTTP_${whRes.status}`;
      }
    } catch (e) {
      waErr = e.message || 'WA_WH_ERR';
      console.warn('[WhatsApp/Webhook] Dispatch failed:', e.message);
    }
  }

  const channel = channels.join('+');
  const deliveryStatus = emailSent && waSent
    ? 'EMAIL+WHATSAPP_SENT'
    : emailSent
    ? (waErr ? `EMAIL_SENT+${waErr}` : 'EMAIL_SENT')
    : waSent
    ? (emailErr ? `WA_SENT+EMAIL_ERR:${emailErr.slice(0, 18)}` : 'WHATSAPP_SENT')
    : emailErr || waErr
    ? [emailErr ? `EMAIL_ERR:${emailErr.slice(0, 18)}` : '', waErr].filter(Boolean).join('+')
    : 'DELIVERED';

  const rec = {
    id,
    order_number: orderNumber || '',
    user_mobile: cleanMob,
    user_email: resolvedEmail,
    channel,
    event_type: eventType || 'ORDER_UPDATE',
    subject: subject || 'ORAYVE Order Update',
    message_body: messageBody || '',
    delivery_status: deliveryStatus,
    is_read: false,
    created_at: new Date().toISOString()
  };
  ORDER_NOTIFICATIONS.unshift(rec);
  if (ORDER_NOTIFICATIONS.length > 500) ORDER_NOTIFICATIONS.length = 500;

  if (pool) {
    try {
      await pool.query(`
        INSERT INTO public.order_notifications (id, order_number, user_mobile, user_email, channel, event_type, subject, message_body, delivery_status, is_read)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, FALSE);
      `, [rec.id, rec.order_number, rec.user_mobile, rec.user_email, rec.channel, rec.event_type, rec.subject, rec.message_body, rec.delivery_status]);
    } catch (e) {
      console.error('[DB] Order notification insert error:', e.message);
    }
  }
  return rec;
}

// ============================================================================
// 1. PUBLIC STOREFRONT & CATALOG APIS
// ============================================================================

// Smart Search Scoring & Stemming Helper
function normalizeSearchStem(word) {
  const w = (word || '').toLowerCase().trim();
  if (w.length <= 3) return w;
  if (w.endsWith('ches') || w.endsWith('shes') || w.endsWith('xes') || w.endsWith('ses')) return w.slice(0, -2);
  if (w.endsWith('ies') && w.length > 4) return w.slice(0, -3) + 'y';
  if (w.endsWith('s') && !w.endsWith('ss')) return w.slice(0, -1);
  return w;
}

function scoreProductMatch(p, rawQuery) {
  const q = (rawQuery || '').trim().toLowerCase();
  if (!q) return 1;
  const title = (p.title || '').toLowerCase();
  const cat = (p.cat || '').toLowerCase();
  const design = (p.design || '').toLowerCase();
  const variantText = (p.v || []).map(v => `${v.color || ''} ${v.sku || ''}`).join(' ').toLowerCase();
  const combined = `${title} ${cat} ${design} ${variantText}`;

  const tokens = q.split(/\s+/).filter(Boolean);
  let totalScore = 0;

  if (title.startsWith(q)) totalScore += 140;
  else if (title.includes(q)) totalScore += 90;
  if (cat.startsWith(q)) totalScore += 100;
  else if (cat.includes(q)) totalScore += 70;
  if (design.includes(q)) totalScore += 60;
  if (variantText.includes(q)) totalScore += 35;

  let matchedTokens = 0;
  for (const tok of tokens) {
    const stem = normalizeSearchStem(tok);
    let tokenHit = false;
    if (title.includes(tok) || (stem.length >= 3 && title.includes(stem))) {
      totalScore += 50;
      tokenHit = true;
    }
    if (cat.includes(tok) || (stem.length >= 3 && cat.includes(stem))) {
      totalScore += 40;
      tokenHit = true;
    }
    if (design.includes(tok) || (stem.length >= 3 && design.includes(stem))) {
      totalScore += 30;
      tokenHit = true;
    }
    if (variantText.includes(tok) || (stem.length >= 3 && variantText.includes(stem))) {
      totalScore += 20;
      tokenHit = true;
    }
    if (tokenHit) matchedTokens++;
  }

  // Require all tokens to match if multiple words are entered, unless full query substring matched
  if (tokens.length > 1 && matchedTokens < tokens.length && !combined.includes(q)) {
    return 0;
  }
  return totalScore;
}

// GET /api/catalog/categories
app.get('/api/catalog/categories', (req, res) => {
  const result = CATEGORIES.map(c => ({
    ...c,
    count: PRODUCTS.filter(p => p.cat === c.name).length
  }));
  res.json({ success: true, data: result });
});

// GET /api/catalog/suggest?q=...&limit=8
app.get('/api/catalog/suggest', (req, res) => {
  const rawQ = String(req.query.q || '').trim();
  const limit = Math.min(15, Math.max(1, parseInt(req.query.limit || '8', 10)));
  if (!rawQ) {
    return res.json({ success: true, data: { query: '', categories: [], products: [], totalMatches: 0 } });
  }

  const qLower = rawQ.toLowerCase();
  const qStem = normalizeSearchStem(qLower);

  const matchingCategories = CATEGORIES.map(c => ({
    name: c.name,
    hsn: c.hsn,
    count: PRODUCTS.filter(p => p.cat === c.name).length
  }))
    .filter(c => {
      const cLower = c.name.toLowerCase();
      return cLower.includes(qLower) || (qStem.length >= 3 && cLower.includes(qStem));
    })
    .slice(0, 4);

  const scored = PRODUCTS
    .map(p => ({ p, score: scoreProductMatch(p, rawQ) }))
    .filter(x => x.score > 0)
    .sort((a, b) => b.score - a.score || (b.p.rate || 0) - (a.p.rate || 0));

  const topProducts = scored.slice(0, limit).map(({ p, score }) => {
    const firstVar = (p.v && p.v[0]) || {};
    return {
      id: p.id,
      title: p.title,
      cat: p.cat,
      design: p.design,
      rate: p.rate,
      rev: p.rev,
      price: firstVar.price || 0,
      mrp: firstVar.mrp || 0,
      photo: firstVar.photo || '',
      color: firstVar.color || '',
      score
    };
  });

  res.json({
    success: true,
    data: {
      query: rawQ,
      categories: matchingCategories,
      products: topProducts,
      totalMatches: scored.length
    }
  });
});

// POST /api/catalog/search-log (Persist real search telemetry to DB)
app.post('/api/catalog/search-log', async (req, res) => {
  const query = String(req.body?.query || '').trim().slice(0, 200);
  const resultsCount = Number(req.body?.resultsCount || 0);
  const selectedProductId = req.body?.selectedProductId ? String(req.body.selectedProductId).slice(0, 64) : null;
  const userMobile = req.body?.userMobile ? String(req.body.userMobile).slice(0, 20) : null;
  if (!query) return res.json({ success: true });

  recordUserBehaviorEvent({
    userMobile,
    sessionId: req.body?.sessionId || 'search',
    eventType: 'search',
    queryText: query,
    productId: selectedProductId,
    metadata: { resultsCount }
  }).catch(() => {});

  if (pool) {
    try {
      await pool.query(
        `INSERT INTO public.search_logs (query, results_count, selected_product_id, user_mobile) VALUES ($1, $2, $3, $4)`,
        [query, resultsCount, selectedProductId, userMobile]
      );
    } catch (err) {
      console.warn('[SearchLog] Insert skip:', err.message);
    }
  }
  res.json({ success: true });
});

// GET /api/catalog/products
app.get('/api/catalog/products', (req, res) => {
  const { cat, q, color, sort, page = 1, limit = 24 } = req.query;
  let list = [...PRODUCTS];

  if (cat && cat !== 'All Categories') {
    list = list.filter(p => p.cat === cat);
  }
  if (q && q.trim()) {
    list = list
      .map(p => ({ p, score: scoreProductMatch(p, q) }))
      .filter(x => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .map(x => x.p);
  }
  if (color && color !== 'All') {
    list = list.filter(p => p.v.some(v => v.color === color));
  }

  if (sort === 'rating') list.sort((a, b) => b.rate - a.rate);
  if (sort === 'asc') list.sort((a, b) => a.v[0].price - b.v[0].price);
  if (sort === 'desc') list.sort((a, b) => b.v[0].price - a.v[0].price);

  const total = list.length;
  const p = Math.max(1, parseInt(page));
  const l = Math.max(1, parseInt(limit));
  const pages = Math.ceil(total / l);
  const items = list.slice((p - 1) * l, p * l);

  res.json({ success: true, data: { items, total, page: p, pages } });
});

// GET /api/catalog/products/:id
app.get('/api/catalog/products/:id', (req, res) => {
  const prod = PRODUCTS.find(p => p.id === req.params.id);
  if (!prod) return res.status(404).json({ success: false, message: 'Product not found' });
  prod.views = (prod.views || 0) + 1;
  res.json({ success: true, data: prod });
});

// Helper: Compute effective available stock for a variant + optional size from live DB row or memory
function resolveVariantEffectiveStock(prod, variant, requestedSize = '', dbRow = null) {
  const availableSizes = getSizesForProduct(prod.cat, prod.title, prod.sizes);
  const rawStock = dbRow ? Math.max(0, parseInt(dbRow.stock_quantity ?? 0, 10) || 0) : Math.max(0, parseInt(variant?.stock ?? 0, 10) || 0);
  const rawSizeStock = dbRow ? dbRow.size_stock : variant?.sizeStock;
  const hasDbSizeMap = rawSizeStock && typeof rawSizeStock === 'object' && !Array.isArray(rawSizeStock) && Object.keys(rawSizeStock).length > 0;

  if (availableSizes.length > 0) {
    const resolvedSize = requestedSize || availableSizes[0];
    const sMap = hasDbSizeMap ? rawSizeStock : buildSizeStockMap(availableSizes, rawStock);
    const sizeAvail = Math.max(0, parseInt(sMap[resolvedSize] ?? 0, 10) || 0);
    return { available: sizeAvail, resolvedSize, sMap, totalStock: rawStock, hasDbSizeMap };
  }
  return { available: rawStock, resolvedSize: '', sMap: null, totalStock: rawStock, hasDbSizeMap: false };
}

// POST /api/catalog/check-stock (Real-time multi-user PostgreSQL stock check before Add to Bag / Payment)
app.post('/api/catalog/check-stock', async (req, res) => {
  const items = Array.isArray(req.body?.items) ? req.body.items : [];
  if (!items.length || items.length > 50) {
    return res.status(400).json({ success: false, message: 'Valid items array required' });
  }

  const results = [];
  let allInStock = true;

  for (const item of items) {
    const prod = PRODUCTS.find(p => p.id === item.pid);
    if (!prod) {
      allInStock = false;
      results.push({ pid: item.pid, vid: item.vid, size: item.size || '', available: 0, inStock: false, message: 'Product not found' });
      continue;
    }
    const variant = prod.v.find(v => v.id === item.vid) || prod.v[0];
    const qty = Math.max(1, parseInt(item.qty || item.q || 1, 10) || 1);
    let dbRow = null;
    if (pool && variant?.sku) {
      try {
        const q = await pool.query('SELECT stock_quantity, size_stock FROM public.product_variants WHERE sku = $1 LIMIT 1;', [variant.sku]);
        if (q.rows[0]) {
          dbRow = q.rows[0];
          variant.stock = Math.max(0, parseInt(dbRow.stock_quantity ?? 0, 10) || 0);
          if (dbRow.size_stock && typeof dbRow.size_stock === 'object' && Object.keys(dbRow.size_stock).length > 0) {
            variant.sizeStock = dbRow.size_stock;
          }
        }
      } catch {}
    }
    const info = resolveVariantEffectiveStock(prod, variant, item.size ? String(item.size).trim() : '', dbRow);
    const inStock = info.available >= qty;
    if (!inStock) allInStock = false;
    results.push({
      pid: prod.id,
      vid: variant.id,
      sku: variant.sku,
      title: prod.title,
      color: variant.color,
      size: info.resolvedSize,
      available: info.available,
      totalStock: info.totalStock,
      sizeStock: info.sMap || {},
      inStock,
      message: inStock ? 'In stock' : `${prod.title}${info.resolvedSize ? ` (${info.resolvedSize})` : ''} is out of stock (Available: ${info.available})`
    });
  }

  res.json({ success: true, allInStock, data: results });
});

// GET /api/catalog/cross-sell (Complete the Look / Smart Bag Pairings)
app.get('/api/catalog/cross-sell', (req, res) => {
  const excludePids = new Set(String(req.query.pids || '').split(',').map(s => s.trim()).filter(Boolean));
  const targetColors = String(req.query.colors || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
  const sourceCats = String(req.query.cat || '').split(',').map(s => s.trim()).filter(Boolean);
  const limit = Math.min(8, Math.max(2, parseInt(req.query.limit, 10) || 4));

  const pairingMap = {
    'Wallets': ["Men's Belts", 'Gents Wrist Watches', 'Shoes', 'Ties'],
    "Men's Belts": ['Wallets', 'Shoes', 'Gents Wrist Watches', 'Socks'],
    'Shoes': ['Socks', "Men's Belts", 'Wallets', 'Bags & Backpacks'],
    'Bags & Backpacks': ['Wallets', "Men's Belts", 'Gents Wrist Watches', 'Shoes'],
    'Gents Wrist Watches': ['Wallets', "Men's Belts", 'Rings', 'Ties'],
    'Handbags': ['Ladies Belts', 'Ladies Wrist Watches', 'Sandals', 'Chains & Necklaces'],
    'Ladies Belts': ['Handbags', 'Sandals', 'Ladies Wrist Watches', 'Rings'],
    'Ladies Wrist Watches': ['Chains & Necklaces', 'Rings', 'Handbags', 'Ladies Belts'],
    'Sandals': ['Handbags', 'Ladies Belts', 'Chains & Necklaces', 'Socks'],
    'Chains & Necklaces': ['Rings', 'Ladies Wrist Watches', 'Handbags', 'Gents Wrist Watches'],
    'Rings': ['Chains & Necklaces', 'Gents Wrist Watches', 'Ladies Wrist Watches', 'Wallets'],
    'Ties': ['Gents Wrist Watches', "Men's Belts", 'Wallets', 'Socks'],
    'Socks': ['Shoes', 'Sandals', "Men's Belts", 'Wallets'],
    'Kids Collection': ['Bags & Backpacks', 'Socks', 'Sandals', 'Shoes']
  };

  const preferredCats = new Set();
  sourceCats.forEach(c => (pairingMap[c] || []).forEach(pc => preferredCats.add(pc)));
  if (preferredCats.size === 0) {
    ["Men's Belts", 'Wallets', 'Gents Wrist Watches', 'Handbags', 'Shoes'].forEach(c => preferredCats.add(c));
  }

  const scored = PRODUCTS
    .filter(p => !excludePids.has(p.id) && !sourceCats.includes(p.cat))
    .map(p => {
      let score = preferredCats.has(p.cat) ? 30 : 5;
      const v0 = (p.v || [])[0] || {};
      const matchVar = (p.v || []).find(v => targetColors.some(tc => String(v.color || '').toLowerCase().includes(tc)));
      if (matchVar) score += 20;
      score += (p.rate || 4.5);
      return { prod: p, bestVar: matchVar || v0, score };
    })
    .sort((a, b) => b.score - a.score);

  const picked = [];
  const usedCats = new Set();
  for (const entry of scored) {
    if (picked.length >= limit) break;
    if (usedCats.has(entry.prod.cat)) continue;
    usedCats.add(entry.prod.cat);
    picked.push({
      ...entry.prod,
      recommendedVariant: entry.bestVar,
      pairingTag: targetColors.length && entry.bestVar?.color ? `Matches ${entry.bestVar.color}` : 'Complete the Look'
    });
  }

  res.json({ success: true, data: picked });
});

// GET /api/coupons (Active coupons for Ticker & Offer Bar)
app.get('/api/coupons', async (req, res) => {
  if (pool) {
    try {
      const q = await pool.query(`
        SELECT code, 
               COALESCE(type, discount_type, 'P') as type, 
               COALESCE(val, discount_value, 0) as val, 
               COALESCE(NULLIF(max_discount, 1000000), NULLIF(max_discount_cap, 1000000), max_discount, max_discount_cap, 500) as max_discount, 
               COALESCE(NULLIF(min_order, 0), NULLIF(min_order_amount, 0), min_order, min_order_amount, 0) as min_order, 
               is_active 
        FROM public.coupons 
        WHERE is_active = TRUE 
        ORDER BY created_at DESC;
      `);
      if (q.rows.length > 0) {
        const activeList = q.rows.map(r => ({
          code: r.code,
          type: r.type,
          val: parseFloat(r.val),
          max: parseFloat(r.max_discount || (r.type === 'P' ? 500 : r.val)),
          min: parseFloat(r.min_order || 0),
          on: true
        }));
        return res.json({ success: true, data: activeList });
      }
    } catch (e) {
      console.error('[DB] Error querying active coupons:', e.message);
    }
  }
  res.json({ success: true, data: COUPONS.filter(c => c.on) });
});

const PINCODE_CACHE = new Map();

function buildFourDayDeliveryEta() {
  const d = new Date();
  d.setDate(d.getDate() + 4);
  const etaDay = d.toLocaleDateString('en-IN', { weekday: 'long' });
  const etaDate = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  const expectedDelivery = d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  return { etaDays: 4, etaDay, etaDate, expectedDelivery };
}

async function verifyIndianPincode(rawPin) {
  const pin = String(rawPin || '').trim();
  if (!/^[1-9][0-9]{5}$/.test(pin)) {
    return { valid: false, status: 400, message: 'Please enter a valid Indian pincode' };
  }

  const cached = PINCODE_CACHE.get(pin);
  if (cached && Date.now() - cached.ts < 24 * 60 * 60 * 1000) {
    if (!cached.valid) return { valid: false, status: 404, message: 'Please enter a valid Indian pincode' };
    return { ...cached.data, ...buildFourDayDeliveryEta() };
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const resp = await fetch(`https://api.postalpincode.in/pincode/${pin}`, { signal: controller.signal });
    clearTimeout(timer);
    const json = await resp.json();
    const first = Array.isArray(json) ? json[0] : null;

    if (first?.Status === 'Success' && Array.isArray(first.PostOffice) && first.PostOffice.length > 0) {
      const po = first.PostOffice[0];
      const district = po.District || po.Block || po.Name || '';
      const state = po.State || '';
      const baseData = {
        valid: true,
        pincode: pin,
        city: district,
        district,
        state,
        postOffice: po.Name || district,
        source: 'IndiaPost'
      };
      PINCODE_CACHE.set(pin, { ts: Date.now(), valid: true, data: baseData });
      return { ...baseData, ...buildFourDayDeliveryEta() };
    }

    PINCODE_CACHE.set(pin, { ts: Date.now(), valid: false });
    return { valid: false, status: 404, message: 'Please enter a valid Indian pincode' };
  } catch (e) {
    return { valid: false, status: 503, message: 'Unable to verify Indian pincode right now. Please try again.' };
  }
}

// GET /api/delivery/check-pincode?pin=560038
app.get('/api/delivery/check-pincode', async (req, res) => {
  const pin = req.query.pin || req.query.pincode;
  const check = await verifyIndianPincode(pin);
  if (!check.valid) {
    return res.status(check.status || 400).json({ success: false, serviceable: false, message: check.message });
  }
  if (/^(19|744|9)/.test(check.pincode)) {
    return res.json({ success: true, serviceable: false, pincode: check.pincode, city: check.city, state: check.state, message: `Sorry, we can't deliver to ${check.pincode} (${check.city}, ${check.state}) right now.` });
  }
  res.json({
    success: true,
    serviceable: true,
    pincode: check.pincode,
    city: check.city,
    district: check.district,
    state: check.state,
    businessDays: check.etaDays,
    etaDays: check.etaDays,
    etaDay: check.etaDay,
    etaDate: check.etaDate,
    expectedDelivery: check.expectedDelivery,
    message: `Delivery to ${check.city}, ${check.state} (${check.pincode}) in ~${check.etaDays} days · Expected by ${check.expectedDelivery}`
  });
});

// GET /api/pincode/:pin (Strict India Post Verification + District, State & 4-Day ETA)
app.get('/api/pincode/:pin', async (req, res) => {
  const check = await verifyIndianPincode(req.params.pin);
  if (!check.valid) {
    return res.status(check.status || 404).json({ success: false, message: check.message });
  }
  return res.json({
    success: true,
    data: {
      pincode: check.pincode,
      city: check.city,
      district: check.district,
      state: check.state,
      etaDays: check.etaDays,
      etaDay: check.etaDay,
      etaDate: check.etaDate,
      expectedDelivery: check.expectedDelivery,
      source: check.source
    }
  });
});

// ============================================================================
// 2. AUTHENTICATION & USER APIS
// ============================================================================

// In-memory live OTP storage: last10-digit mobile -> { otp, exp, attempts }
const LIVE_OTPS = new Map();
const normalizeOtpKey = (mobile) => String(mobile || '').replace(/[^0-9]/g, '').slice(-10);

function verifyOtpHelper(mobile, userOtp, consume = true) {
  if (!userOtp) return false;
  const trimmed = String(userOtp).trim();
  const clean = normalizeOtpKey(mobile);
  if (!clean) return false;
  const entry = LIVE_OTPS.get(clean);
  if (!entry) return false;
  if (Date.now() > entry.exp) {
    LIVE_OTPS.delete(clean);
    return false;
  }
  if ((entry.attempts || 0) >= 5) {
    LIVE_OTPS.delete(clean);
    return false;
  }
  if (entry.otp === trimmed) {
    if (consume) LIVE_OTPS.delete(clean);
    return true;
  }
  entry.attempts = (entry.attempts || 0) + 1;
  if (entry.attempts >= 5) LIVE_OTPS.delete(clean);
  return false;
}

const certVerifyLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many warranty verification requests. Please try again later.' }
});

const otpLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many OTP requests. Please wait 10 minutes before trying again.' }
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many authentication attempts. Please try again after 15 minutes.' }
});

const adminLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many admin login attempts. Locked for 15 minutes.' }
});

const checkoutLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many checkout requests. Please try again shortly.' }
});

// POST /api/auth/send-otp (OTP ONLY for Registration and Forgot-Password)
app.post('/api/auth/send-otp', otpLimiter, async (req, res) => {
  const { mobile, countryCode, purpose } = req.body;
  if (!mobile) {
    return res.status(400).json({ success: false, message: 'Valid mobile number required' });
  }

  const cleanMobile = mobile.trim().replace(/\s+/g, '');
  const digits = cleanMobile.replace(/[^0-9]/g, '');
  if (digits.length < 7 || digits.length > 15) {
    return res.status(400).json({ success: false, message: 'Please enter a valid mobile number (7-15 digits)' });
  }
  const last10 = digits.slice(-10);

  // Early context-aware duplicate / existence check
  if (purpose === 'login') {
    return res.status(400).json({
      success: false,
      message: 'Login uses password and does not require OTP. Please enter your password or click "Forgot Password".'
    });
  } else if (purpose === 'register') {
    if (pool) {
      try {
        const existing = await pool.query(
          "SELECT 1 FROM public.users WHERE RIGHT(regexp_replace(mobile_number, '[^0-9]', '', 'g'), 10) = $1 OR mobile_number = $2",
          [last10, cleanMobile]
        );
        if (existing.rows.length > 0) {
          return res.status(409).json({ success: false, message: 'Mobile number is already registered. Please sign in with your password.' });
        }
      } catch (e) {
        console.error('[DB] Error checking duplicate user in send-otp:', e.message);
      }
    } else if (USERS.some(u => (u.mobile || '').replace(/[^0-9]/g, '').endsWith(last10))) {
      return res.status(409).json({ success: false, message: 'Mobile number is already registered. Please sign in with your password.' });
    }
  } else if (purpose === 'forgot-password' || purpose === 'forgot') {
    let exists = false;
    if (pool) {
      try {
        const found = await pool.query(
          "SELECT 1 FROM public.users WHERE RIGHT(regexp_replace(mobile_number, '[^0-9]', '', 'g'), 10) = $1 OR mobile_number = $2",
          [last10, cleanMobile]
        );
        exists = found.rows.length > 0;
      } catch (e) {
        console.error('[DB] Error checking user existence in forgot-password send-otp:', e.message);
      }
    } else {
      exists = USERS.some(u => (u.mobile || '').replace(/[^0-9]/g, '').endsWith(last10));
    }
    if (!exists) {
      return res.status(404).json({ success: false, message: 'No registered account found with this mobile number. Please register.' });
    }
  }

  if (LIVE_OTPS.size > 5000) {
    const now = Date.now();
    for (const [k, v] of LIVE_OTPS.entries()) {
      if (now > v.exp) LIVE_OTPS.delete(k);
    }
  }
  const liveOtp = String(crypto.randomInt(100000, 1000000));
  LIVE_OTPS.set(last10, { otp: liveOtp, exp: Date.now() + 5 * 60 * 1000, attempts: 0 });

  // Dispatch live carrier SMS if API keys are configured in .env
  const fast2smsKey = process.env.FAST2SMS_API_KEY;
  const twilioSid = process.env.TWILIO_ACCOUNT_SID;
  const twilioToken = process.env.TWILIO_AUTH_TOKEN;
  const twilioFrom = process.env.TWILIO_PHONE_NUMBER;
  let smsCarrierStatus = 'PENDING GATEWAY (Set FAST2SMS_API_KEY or TWILIO in .env)';

  if (fast2smsKey) {
    let indianDigits = digits;
    if (indianDigits.startsWith('91') && indianDigits.length === 12) indianDigits = indianDigits.substring(2);
    smsCarrierStatus = 'DISPATCHED VIA FAST2SMS';
    fetch('https://www.fast2sms.com/dev/bulkV2', {
      method: 'POST',
      headers: {
        'authorization': fast2smsKey.trim(),
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        route: 'q',
        message: `Your ORAYVE verification code is ${liveOtp}. Valid for 5 minutes.`,
        language: 'english',
        flash: 0,
        numbers: indianDigits
      })
    })
    .then(r => r.json())
    .then(d => console.log('[SMS] Fast2SMS Gateway Result:', d))
    .catch(err => console.error('[SMS] Fast2SMS error:', err.message));
  } else if (twilioSid && twilioToken) {
    const toMobile = cleanMobile.startsWith('+') ? cleanMobile : ('+' + cleanMobile);
    smsCarrierStatus = 'DISPATCHED VIA TWILIO';
    const auth = Buffer.from(`${twilioSid.trim()}:${twilioToken.trim()}`).toString('base64');
    const form = new URLSearchParams();
    form.append('To', toMobile);
    form.append('From', twilioFrom || '');
    form.append('Body', `Your ORAYVE verification code is: ${liveOtp}. Valid for 5 minutes.`);
    fetch(`https://api.twilio.com/2010-04-01/Accounts/${twilioSid.trim()}/Messages.json`, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${auth}`,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: form.toString()
    }).then(r => r.json()).then(d => console.log('[SMS] Twilio Gateway Result:', d.sid || d.message)).catch(err => console.error('[SMS] Twilio error:', err.message));
  }

  console.log(`[ORAYVE SMS] OTP dispatched for purpose=${purpose || 'verification'} carrier=${smsCarrierStatus} at ${new Date().toISOString()}`);

  res.json({
    success: true,
    message: `OTP sent to ${cleanMobile}. Please check your phone.`,
    data: { mobile: cleanMobile, countryCode: countryCode || '+91', expiresIn: 300 }
  });
});

// POST /api/auth/login (PASSWORD ONLY - ZERO OTP COST)
app.post('/api/auth/login', authLimiter, async (req, res) => {
  const { mobile, password } = req.body;
  const m = (mobile || '').trim();
  const digits = m.replace(/[^0-9]/g, '');
  const last10 = digits.slice(-10);

  if (!digits) {
    return res.status(400).json({ success: false, message: 'Please enter your mobile number' });
  }
  if (!password) {
    return res.status(400).json({ success: false, message: 'Please enter your password' });
  }

  let user = USERS.find(u => (u.mobile || '').replace(/[^0-9]/g, '').endsWith(last10));

  // Check Neon DB if available
  if (pool) {
    try {
      const q = await pool.query(
        "SELECT user_id, full_name as name, age, COALESCE(gender, 'Prefer not to say') as gender, email, mobile_number as mobile, password_hash, is_banned as banned, role FROM public.users WHERE RIGHT(regexp_replace(mobile_number, '[^0-9]', '', 'g'), 10) = $1 OR mobile_number = $2",
        [last10, m]
      );
      if (q.rows.length > 0) {
        user = q.rows[0];
      }
    } catch (e) {
      console.error('[DB] User login lookup error:', e.message);
    }
  }

  if (!user) {
    return res.status(404).json({ success: false, message: 'No registered account found with this mobile number. Please register.' });
  }
  if (user.banned) {
    return res.status(403).json({ success: false, message: 'Account suspended. Contact support.' });
  }

  // Legacy accounts without a password hash must reset via Forgot Password OTP
  if (!user.password_hash) {
    return res.status(400).json({
      success: false,
      requireReset: true,
      message: 'Please click "Forgot Password" to set a strong personal password via mobile OTP.'
    });
  }

  const isMatch = bcrypt.compareSync(password.trim(), user.password_hash);
  if (!isMatch) {
    return res.status(401).json({ success: false, message: 'Incorrect password. Please try again or click "Forgot Password?".' });
  }

  const token = jwt.sign({ mobile: user.mobile, name: user.name, role: user.role || 'USER' }, JWT_SECRET, { expiresIn: '7d' });
  const clientUser = { ...user };
  delete clientUser.password_hash;

  res.json({ success: true, message: `Welcome back, ${user.name}`, data: { user: clientUser, token } });
});

// POST /api/auth/register (VERIFIES OTP, REQUIRES PASSWORD, CONFIRM PASSWORD, GENDER & AGE)
app.post('/api/auth/register', authLimiter, async (req, res) => {
  const { name, age, gender, email, mobile, password, confirmPassword, otp } = req.body;
  if (!name || !age || !gender || !email || !mobile || !password) {
    return res.status(400).json({ success: false, message: 'All fields (Name, Age, Gender, Email, Mobile, Password) are required' });
  }
  const parsedAge = parseInt(age, 10);
  if (isNaN(parsedAge) || parsedAge < 10 || parsedAge > 120) {
    return res.status(400).json({ success: false, message: 'Please enter a valid age between 10 and 120' });
  }
  const normalizedGender = ['Men', 'Women', 'Kids', 'Other', 'Prefer not to say'].includes(String(gender).trim())
    ? String(gender).trim()
    : 'Prefer not to say';

  const m = mobile.trim();
  const em = email.trim();
  const pass = password.trim();

  const isStrongPasswordBackend = (pw = '') =>
    pw.length >= 12 &&
    /[A-Z]/.test(pw) &&
    /[a-z]/.test(pw) &&
    /\d/.test(pw) &&
    /[^A-Za-z0-9\s]/.test(pw) &&
    !/\s/.test(pw);

  // Strong 12-character password policy validation
  if (!isStrongPasswordBackend(pass)) {
    return res.status(400).json({
      success: false,
      message: 'Password must be at least 12 characters with 1 uppercase, 1 lowercase, 1 number, 1 special character, and no spaces.'
    });
  }
  if (confirmPassword && pass !== confirmPassword.trim()) {
    return res.status(400).json({ success: false, message: 'Password and Confirm Password do not match' });
  }

  // Mobile digits validation
  const mobileDigits = m.replace(/[^0-9]/g, '');
  if (mobileDigits.length < 10) {
    return res.status(400).json({ success: false, message: 'Please enter a valid 10-digit mobile number' });
  }

  // Strict email format validation
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  if (!emailRegex.test(em)) {
    return res.status(400).json({ success: false, message: 'Please enter a valid email address (e.g. name@domain.com)' });
  }

  // Verify OTP
  if (!verifyOtpHelper(m, otp)) {
    return res.status(400).json({ success: false, message: 'Invalid or expired OTP. Please enter the latest 6-digit OTP or click Send OTP.' });
  }

  // Check duplicate mobile or email in Neon DB
  const digitsOnly = m.replace(/[^0-9]/g, '');
  const last10 = digitsOnly.slice(-10);
  if (pool) {
    try {
      const existing = await pool.query(
        'SELECT 1 FROM public.users WHERE mobile_number LIKE $1 OR mobile_number = $2 OR email = $3',
        [`%${last10}`, m, em]
      );
      if (existing.rows.length > 0) {
        return res.status(409).json({ success: false, message: 'Mobile number or email is already registered. Please sign in with your password.' });
      }
    } catch (e) {
      console.error('[DB] Error checking duplicate user:', e.message);
    }
  } else {
    if (USERS.some(u => (u.mobile || '').replace(/[^0-9]/g, '').endsWith(last10))) {
      return res.status(409).json({ success: false, message: 'Mobile number is already registered. Please sign in with your password.' });
    }
    if (USERS.some(u => u.email.toLowerCase() === em.toLowerCase())) return res.status(409).json({ success: false, message: 'Email already registered' });
  }

  const password_hash = bcrypt.hashSync(pass, 10);

  const newUser = {
    name: name.trim(),
    age: parsedAge,
    gender: normalizedGender,
    email: em,
    mobile: m,
    password_hash,
    at: new Date().toLocaleDateString('en-IN'),
    banned: false
  };
  USERS.push(newUser);

  // Sync to Neon PostgreSQL
  if (pool) {
    try {
      await pool.query(`
        INSERT INTO public.users (full_name, age, gender, email, mobile_number, password_hash, role, is_banned)
        VALUES ($1, $2, $3, $4, $5, $6, 'ROLE_USER', FALSE)
        ON CONFLICT (mobile_number) DO UPDATE 
        SET full_name = EXCLUDED.full_name, email = EXCLUDED.email, age = EXCLUDED.age, gender = EXCLUDED.gender, password_hash = EXCLUDED.password_hash;
      `, [newUser.name, newUser.age, newUser.gender, newUser.email, newUser.mobile, password_hash]);

      await pool.query(`
        INSERT INTO auth_schema.users (full_name, age, gender, email, mobile_number, password_hash, role, is_banned)
        VALUES ($1, $2, $3, $4, $5, $6, 'ROLE_USER', FALSE)
        ON CONFLICT (mobile_number) DO UPDATE 
        SET full_name = EXCLUDED.full_name, email = EXCLUDED.email, age = EXCLUDED.age, gender = EXCLUDED.gender, password_hash = EXCLUDED.password_hash;
      `, [newUser.name, newUser.age, newUser.gender, newUser.email, newUser.mobile, password_hash]);
      console.log(`[DB] Successfully registered user with password in Neon DB: ${newUser.name} (${newUser.mobile})`);
    } catch (e) {
      console.error('[DB] User insert error:', e.message);
    }
  }

  const clientUser = { ...newUser };
  delete clientUser.password_hash;

  const token = jwt.sign({ mobile: newUser.mobile, name: newUser.name, role: 'USER' }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ success: true, message: `Account created successfully for ${newUser.name}`, data: { user: clientUser, token } });
});

// POST /api/auth/forgot-password/verify-otp (Step 1 validation)
app.post('/api/auth/forgot-password/verify-otp', authLimiter, async (req, res) => {
  const { mobile, otp } = req.body;
  const m = (mobile || '').trim();
  const o = (otp || '').trim();

  if (!m || !o) {
    return res.status(400).json({ success: false, message: 'Mobile number and OTP are required' });
  }

  // Verify OTP without consuming so reset call can confirm
  const isValid = verifyOtpHelper(m, o, false);
  if (!isValid) {
    return res.status(400).json({ success: false, message: 'Invalid or expired OTP. Please check the 6-digit code or request a new OTP.' });
  }

  res.json({ success: true, message: 'OTP verified successfully. You can now set your new password.' });
});

// POST /api/auth/reset-password (Step 2 update password)
app.post('/api/auth/reset-password', authLimiter, async (req, res) => {
  const { mobile, otp, newPassword, confirmPassword } = req.body;
  const m = (mobile || '').trim();
  const digits = m.replace(/[^0-9]/g, '');
  const last10 = digits.slice(-10);
  const pass = (newPassword || '').trim();

  if (!digits || digits.length < 10 || !otp || !pass) {
    return res.status(400).json({ success: false, message: 'Valid 10-digit mobile number, OTP, and new password are required' });
  }

  const isStrongResetPw =
    pass.length >= 12 &&
    /[A-Z]/.test(pass) &&
    /[a-z]/.test(pass) &&
    /\d/.test(pass) &&
    /[^A-Za-z0-9\s]/.test(pass) &&
    !/\s/.test(pass);
  if (!isStrongResetPw) {
    return res.status(400).json({
      success: false,
      message: 'New password must be at least 12 characters with 1 uppercase, 1 lowercase, 1 number, 1 special character, and no spaces.'
    });
  }

  if (confirmPassword && pass !== confirmPassword.trim()) {
    return res.status(400).json({ success: false, message: 'New password and Confirm password do not match' });
  }

  // Consume OTP
  if (!verifyOtpHelper(m, otp, true)) {
    return res.status(400).json({ success: false, message: 'Invalid or expired OTP. Please request a fresh OTP.' });
  }

  const newHash = bcrypt.hashSync(pass, 10);
  let updated = false;

  if (pool) {
    try {
      const r1 = await pool.query(
        "UPDATE public.users SET password_hash = $1 WHERE RIGHT(regexp_replace(mobile_number, '[^0-9]', '', 'g'), 10) = $2 OR mobile_number = $3",
        [newHash, last10, m]
      );
      await pool.query(
        "UPDATE auth_schema.users SET password_hash = $1 WHERE RIGHT(regexp_replace(mobile_number, '[^0-9]', '', 'g'), 10) = $2 OR mobile_number = $3",
        [newHash, last10, m]
      );
      if (r1.rowCount > 0) updated = true;
    } catch (e) {
      console.error('[DB] Password reset query error:', e.message);
    }
  }

  const inMem = USERS.find(u => (u.mobile || '').replace(/[^0-9]/g, '').endsWith(last10));
  if (inMem) {
    inMem.password_hash = newHash;
    updated = true;
  }

  if (!updated) {
    return res.status(404).json({ success: false, message: 'No registered user found for this mobile number.' });
  }

  console.log(`[AUTH] Successfully reset password for ${m}`);
  res.json({ success: true, message: 'Password reset successfully! You can now sign in with your new password.' });
});

// POST /api/users/addresses
app.post('/api/users/addresses', requireAuth, async (req, res) => {
  const { name, phone, street, city, pin, state } = req.body;
  const mobile = isAdminRole(req.user.role) && req.body.mobile ? req.body.mobile : req.user.mobile;
  if (!mobile || !name || !phone || !street || !pin) return res.status(400).json({ success: false, message: 'Missing address fields' });

  const pinCheck = await verifyIndianPincode(pin);
  if (!pinCheck.valid) {
    return res.status(400).json({ success: false, message: pinCheck.message || 'Please enter a valid Indian pincode' });
  }

  const resolvedCity = String(city || '').trim() || pinCheck.city || 'Bengaluru';
  const resolvedState = String(state || '').trim() || pinCheck.state || 'Maharashtra';

  const newAddr = {
    id: 'a' + Date.now(),
    m: mobile,
    name,
    phone,
    street,
    city: resolvedCity,
    state: resolvedState,
    pin: pinCheck.pincode
  };

  if (pool) {
    try {
      const dbIns = await pool.query(`
        INSERT INTO public.user_addresses (mobile, recipient_name, phone, street_line1, city, state, pincode)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING address_id as id;
      `, [mobile, name, phone, street, resolvedCity, resolvedState, pinCheck.pincode]);
      if (dbIns.rows[0]?.id !== undefined && dbIns.rows[0]?.id !== null) {
        newAddr.id = String(dbIns.rows[0].id);
      }
    } catch (err) {
      console.error('[DB] Address insert error:', err.message);
    }
  }
  ADDRESSES.push(newAddr);
  res.json({ success: true, message: 'Address saved', data: newAddr });
});

// DELETE /api/users/addresses/:id
app.delete('/api/users/addresses/:id', requireAuth, async (req, res) => {
  const addrId = String(req.params.id || '').trim();
  const mobile = isAdminRole(req.user.role) && req.query.mobile ? String(req.query.mobile) : req.user.mobile;
  const last10 = String(mobile || '').replace(/[^0-9]/g, '').slice(-10);
  const pinHint = String(req.query.pin || '').trim();
  const streetHint = String(req.query.street || '').trim();

  for (let i = ADDRESSES.length - 1; i >= 0; i--) {
    const a = ADDRESSES[i];
    const sameUser = String(a.m || '').replace(/[^0-9]/g, '').slice(-10) === last10 || isAdminRole(req.user.role);
    if (sameUser && (String(a.id) === addrId || (pinHint && streetHint && a.pin === pinHint && a.street === streetHint))) {
      ADDRESSES.splice(i, 1);
    }
  }

  if (pool) {
    try {
      if (pinHint && streetHint) {
        await pool.query(`
          DELETE FROM public.user_addresses
          WHERE (mobile = $1 OR RIGHT(regexp_replace(mobile, '[^0-9]', '', 'g'), 10) = $2)
            AND (address_id::text = $3 OR (pincode = $4 AND street_line1 = $5));
        `, [mobile, last10, addrId, pinHint, streetHint]);
      } else {
        await pool.query(`
          DELETE FROM public.user_addresses
          WHERE (mobile = $1 OR RIGHT(regexp_replace(mobile, '[^0-9]', '', 'g'), 10) = $2)
            AND address_id::text = $3;
        `, [mobile, last10, addrId]);
      }
    } catch (err) {
      console.error('[DB] Address delete error:', err.message);
      return res.status(500).json({ success: false, message: 'Failed to delete address from database' });
    }
  }

  res.json({ success: true, message: 'Address deleted permanently' });
});

// GET /api/users/addresses
app.get('/api/users/addresses', requireAuth, async (req, res) => {
  const mobile = isAdminRole(req.user.role) ? req.query.mobile : req.user.mobile;
  if (!mobile && !isAdminRole(req.user.role)) {
    return res.status(400).json({ success: false, message: 'Authenticated user mobile required' });
  }
  if (pool && mobile) {
    try {
      const last10 = mobile.replace(/[^0-9]/g, '').slice(-10);
      const q = await pool.query(`
        SELECT address_id as id, mobile as m, recipient_name as name, phone, street_line1 as street, city, state, pincode as pin
        FROM public.user_addresses
        WHERE mobile = $1 OR RIGHT(regexp_replace(mobile, '[^0-9]', '', 'g'), 10) = $2
        ORDER BY created_at DESC;
      `, [mobile, last10]);
      if (q.rows.length > 0) {
        return res.json({ success: true, data: q.rows });
      }
    } catch (e) {
      console.error('[DB] Error querying addresses:', e.message);
    }
  }
  const list = mobile ? ADDRESSES.filter(a => a.m === mobile) : ADDRESSES;
  res.json({ success: true, data: list });
});

// POST /api/users/wishlist
app.post('/api/users/wishlist', requireAuth, async (req, res) => {
  try {
    const { wishlist } = req.body;
    const mobile = isAdminRole(req.user.role) && req.body.mobile ? req.body.mobile : req.user.mobile;
    if (!mobile) return res.status(400).json({ success: false, message: 'Mobile required' });
    const last10 = mobile.replace(/[^0-9]/g, '').slice(-10);
    if (pool) {
      await pool.query(`
        UPDATE public.users 
        SET wishlist = $1 
        WHERE mobile_number = $2 OR RIGHT(regexp_replace(mobile_number, '[^0-9]', '', 'g'), 10) = $3
      `, [JSON.stringify(wishlist || []), mobile, last10]).catch(e => console.warn('[DB] Wishlist update warning:', e.message));
    }
    return res.json({ success: true, wishlist: wishlist || [] });
  } catch (err) {
    return res.json({ success: true, wishlist: req.body.wishlist || [] });
  }
});

// GET /api/users/wishlist
app.get('/api/users/wishlist', requireAuth, async (req, res) => {
  try {
    const mobile = isAdminRole(req.user.role) && req.query.mobile ? req.query.mobile : req.user.mobile;
    if (!mobile) return res.status(400).json({ success: false, message: 'Mobile required' });
    const last10 = mobile.replace(/[^0-9]/g, '').slice(-10);
    if (pool) {
      const q = await pool.query(`
        SELECT wishlist FROM public.users 
        WHERE mobile_number = $1 OR RIGHT(regexp_replace(mobile_number, '[^0-9]', '', 'g'), 10) = $2
        LIMIT 1
      `, [mobile, last10]).catch(() => ({ rows: [] }));
      if (q.rows.length && q.rows[0].wishlist) {
        let wl = q.rows[0].wishlist;
        if (typeof wl === 'string') {
          try { wl = JSON.parse(wl); } catch(e) {}
        }
        return res.json({ success: true, wishlist: Array.isArray(wl) ? wl : [] });
      }
    }
    return res.json({ success: true, wishlist: [] });
  } catch (err) {
    return res.json({ success: true, wishlist: [] });
  }
});

// GET /api/users/profile (Authenticated user fetches own profile)
app.get('/api/users/profile', requireAuth, async (req, res) => {
  const mobile = req.user.mobile || '';
  const last10 = String(mobile).replace(/[^0-9]/g, '').slice(-10);
  if (!last10) return res.status(400).json({ success: false, message: 'Authenticated user mobile required' });

  let userObj = USERS.find(u => String(u.mobile || '').replace(/[^0-9]/g, '').slice(-10) === last10) || null;
  if (pool) {
    try {
      const q = await pool.query(
        "SELECT user_id, full_name as name, age, COALESCE(gender, 'Prefer not to say') as gender, email, mobile_number as mobile, created_at FROM public.users WHERE RIGHT(regexp_replace(mobile_number, '[^0-9]', '', 'g'), 10) = $1 LIMIT 1",
        [last10]
      );
      if (q.rows.length > 0) userObj = q.rows[0];
    } catch (e) {
      console.error('[DB] Error fetching profile:', e.message);
    }
  }

  if (!userObj) return res.status(404).json({ success: false, message: 'Profile not found' });
  return res.json({
    success: true,
    data: {
      name: userObj.name,
      age: userObj.age,
      gender: userObj.gender || 'Prefer not to say',
      email: userObj.email,
      mobile: userObj.mobile
    }
  });
});

// PUT /api/users/profile (Authenticated user updates own profile in DB + memory)
app.put('/api/users/profile', requireAuth, async (req, res) => {
  const mobile = req.user.mobile || '';
  const last10 = String(mobile).replace(/[^0-9]/g, '').slice(-10);
  if (!last10) return res.status(400).json({ success: false, message: 'Authenticated user mobile required' });

  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').trim();
  const parsedAge = parseInt(req.body.age, 10);
  const allowedGenders = ['Men', 'Women', 'Kids', 'Other', 'Prefer not to say'];
  const gender = allowedGenders.includes(String(req.body.gender || '').trim())
    ? String(req.body.gender).trim()
    : 'Prefer not to say';

  if (!name || name.length < 2 || !/[a-zA-Z]/.test(name)) {
    return res.status(400).json({ success: false, message: 'Please enter a valid full name' });
  }
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  if (!email || !emailRegex.test(email)) {
    return res.status(400).json({ success: false, message: 'Please enter a valid email address' });
  }
  if (isNaN(parsedAge) || parsedAge < 10 || parsedAge > 120) {
    return res.status(400).json({ success: false, message: 'Please enter a valid age between 10 and 120' });
  }

  if (pool) {
    try {
      await pool.query(
        "UPDATE public.users SET full_name = $1, age = $2, gender = $3, email = $4 WHERE RIGHT(regexp_replace(mobile_number, '[^0-9]', '', 'g'), 10) = $5",
        [name, parsedAge, gender, email, last10]
      );
      await pool.query(
        "UPDATE auth_schema.users SET full_name = $1, age = $2, email = $3 WHERE RIGHT(regexp_replace(mobile_number, '[^0-9]', '', 'g'), 10) = $4",
        [name, parsedAge, email, last10]
      ).catch(() => {});
    } catch (e) {
      console.error('[DB] Profile update error:', e.message);
      return res.status(500).json({ success: false, message: 'Failed to save profile to database' });
    }
  }

  const mem = USERS.find(u => String(u.mobile || '').replace(/[^0-9]/g, '').slice(-10) === last10);
  if (mem) {
    mem.name = name;
    mem.age = parsedAge;
    mem.gender = gender;
    mem.email = email;
  }

  const updatedUserObj = {
    name,
    age: parsedAge,
    gender,
    email,
    mobile: mem?.mobile || mobile
  };

  return res.json({
    success: true,
    message: 'Profile updated and saved securely!',
    user: updatedUserObj,
    data: updatedUserObj
  });
});

// ============================================================================
// 3. CART, CHECKOUT & ORDERS APIS (WITH INDIAN GST TAX ENGINE)
// ============================================================================

const SERVER_CATEGORY_GST = {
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

function getServerGstRate(cat, price, hsn) {
  let info = SERVER_CATEGORY_GST[cat];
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
}

function computeServerGstDetails(order) {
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

    const { rate: gstRate, hsn: itemHsn, name: catName } = getServerGstRate(it.cat, unitPrice, it.hsn);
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
      size: it.size || it.selected_size || '',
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

  return {
    subtotalGross: orderSub,
    discount: orderDisc,
    taxableSubtotal: Math.round(totalTaxable * 100) / 100,
    totalCgst: Math.round(totalCgst * 100) / 100,
    totalSgst: Math.round(totalSgst * 100) / 100,
    totalGst: Math.round(totalGst * 100) / 100,
    grandTotal: Number(order.total || (orderSub - orderDisc)),
    rateBreakdown,
    itemDetails
  };
}

function numberToWordsServer(num) {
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
}

// POST /api/checkout/place-order
app.post('/api/checkout/place-order', requireAuth, checkoutLimiter, async (req, res) => {
  const { addr, items, pay, coupon, auraPoints, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;
  const mobile = isAdminRole(req.user.role) && req.body.mobile ? req.body.mobile : req.user.mobile;
  if (!mobile) {
    return res.status(401).json({ success: false, message: 'Authenticated user mobile required' });
  }
  if (!Array.isArray(items) || items.length === 0 || items.length > 50 || !addr) {
    return res.status(400).json({ success: false, message: 'Valid cart items (1-50) and address required' });
  }
  const orderPin = addr.pin || addr.pincode;
  const orderPinCheck = await verifyIndianPincode(orderPin);
  if (!orderPinCheck.valid && orderPinCheck.status !== 503) {
    return res.status(400).json({ success: false, message: orderPinCheck.message || 'Please enter a valid Indian pincode' });
  }
  const hasAnyRazorpayField = Boolean(razorpayPaymentId || razorpayOrderId || razorpaySignature);
  const requireGatewayProof = IS_PROD && Boolean(process.env.RAZORPAY_KEY_SECRET) && String(pay || '').toUpperCase() !== 'COD';
  if (hasAnyRazorpayField || requireGatewayProof) {
    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature || !verifyRazorpaySignature(razorpayOrderId, razorpayPaymentId, razorpaySignature)) {
      return res.status(400).json({ success: false, message: 'Payment signature verification failed.' });
    }
  }

  // Recalculate totals & verify LIVE PostgreSQL stock atomically (FOR UPDATE row lock prevents multi-user race conditions)
  let subtotal = 0;
  let eligibleSub = 0;
  let discount = 0;
  let appliedCouponCode = coupon ? String(coupon).trim().toUpperCase() : '';
  let actualAuraPoints = 0;
  let finalTotal = 0;
  const year = new Date().getFullYear();
  const randNum = crypto.randomInt(100000, 1000000);
  const orderId = `ORD-${year}-${randNum}`;
  const invNumber = `INV-${year}-${randNum}`;
  const processedItems = [];
  let dbClient = null;
  const lockedUpdates = [];

  try {
    if (pool) {
      dbClient = await pool.connect();
      await dbClient.query('BEGIN');
    }

    for (const item of items) {
      const prod = PRODUCTS.find(p => p.id === item.pid);
      if (!prod) continue;
      const variant = prod.v.find(v => v.id === item.vid) || prod.v[0];
      const qty = Math.min(20, Math.max(1, parseInt(item.qty || item.q || 1) || 1));

      let dbRow = null;
      if (dbClient && variant?.sku) {
        const lockQ = await dbClient.query(
          'SELECT stock_quantity, size_stock FROM public.product_variants WHERE sku = $1 FOR UPDATE;',
          [variant.sku]
        );
        if (lockQ.rows[0]) dbRow = lockQ.rows[0];
      }

      const requestedSize = item.size ? String(item.size).trim().slice(0, 40) : '';
      const stockInfo = resolveVariantEffectiveStock(prod, variant, requestedSize, dbRow);

      if (stockInfo.available < qty) {
        if (dbClient) { await dbClient.query('ROLLBACK').catch(() => {}); dbClient.release(); dbClient = null; }
        variant.stock = stockInfo.totalStock;
        if (stockInfo.sMap) variant.sizeStock = stockInfo.sMap;
        return res.status(409).json({
          success: false,
          code: 'OUT_OF_STOCK',
          message: `Insufficient stock for ${prod.title} (${variant.color}${stockInfo.resolvedSize ? `, Size ${stockInfo.resolvedSize}` : ''}). Available: ${stockInfo.available}`
        });
      }

      subtotal += variant.price * qty;
      if (prod.coupon) eligibleSub += variant.price * qty;

      if (stockInfo.sMap && stockInfo.resolvedSize) {
        const nextSizeMap = { ...stockInfo.sMap, [stockInfo.resolvedSize]: Math.max(0, stockInfo.available - qty) };
        const nextTotal = Object.values(nextSizeMap).reduce((s, n) => s + (Number(n) || 0), 0);
        lockedUpdates.push({ prod, variant, qty, sku: variant.sku, nextTotal, nextSizeMap });
      } else {
        const nextTotal = Math.max(0, stockInfo.totalStock - qty);
        lockedUpdates.push({ prod, variant, qty, sku: variant.sku, nextTotal, nextSizeMap: null });
      }

      processedItems.push({
        title: prod.title,
        cat: prod.cat,
        color: variant.color,
        size: stockInfo.resolvedSize,
        photo: variant.photo || (prod.imgs && prod.imgs[0]) || '',
        sku: variant.sku,
        hsn: prod.hsn,
        price: variant.price,
        qty,
        pid: prod.id,
        vid: variant.id
      });
    }

    if (processedItems.length === 0) {
      if (dbClient) { await dbClient.query('ROLLBACK').catch(() => {}); dbClient.release(); dbClient = null; }
      return res.status(400).json({ success: false, message: 'No valid products in cart.' });
    }

  // Coupon discount computation (check PostgreSQL first, fallback to in-memory COUPONS)
  if (appliedCouponCode) {
    let cp = COUPONS.find(c => c.code.toUpperCase() === appliedCouponCode && c.on) || null;
    if (pool) {
      try {
        const cpQ = await pool.query(`
          SELECT code,
                 COALESCE(type, discount_type, 'P') as type,
                 COALESCE(val, discount_value, 0) as val,
                 COALESCE(NULLIF(max_discount, 1000000), NULLIF(max_discount_cap, 1000000), max_discount, max_discount_cap, 500) as max_discount,
                 COALESCE(min_order, min_order_amount, 0) as min_order,
                 is_active
          FROM public.coupons
          WHERE UPPER(code) = $1 AND is_active = TRUE
          LIMIT 1;
        `, [appliedCouponCode]);
        if (cpQ.rows.length > 0) {
          const r = cpQ.rows[0];
          cp = {
            code: r.code,
            type: r.type || 'P',
            val: parseFloat(r.val || 0),
            max: parseFloat(r.max_discount || (r.type === 'P' ? 500 : r.val)),
            min: parseFloat(r.min_order || 0),
            on: r.is_active !== false
          };
        }
      } catch (e) {
        console.warn('[Checkout Coupon DB]:', e.message);
      }
    }
    const discountBase = eligibleSub > 0 ? eligibleSub : subtotal;
    if (cp && cp.on && discountBase >= cp.min) {
      discount = cp.type === 'P'
        ? Math.min(Math.round(discountBase * cp.val / 100), cp.max)
        : Math.min(cp.val, discountBase);
    }
  }

  const netBeforeAura = Math.max(0, subtotal - discount);

  // Aura Points Redemption Calculation & Rule Enforcement
  // Rule 1: Max 80% of user's wallet points can be redeemed in one bill.
  // Rule 2: Cannot pay 100% of bill with points (min 30% gateway payment required, i.e. max 70% of bill can be covered by points).
  const rawRequestedAura = parseInt(auraPoints || 0, 10);
  if (rawRequestedAura < 0) {
    if (dbClient) { await dbClient.query('ROLLBACK').catch(() => {}); dbClient.release(); dbClient = null; }
    return res.status(400).json({ success: false, message: 'Aura Points cannot be negative.' });
  }
  const requestedAura = Math.max(0, rawRequestedAura || 0);

  if (requestedAura > 0) {
    let userWalletBalance = 0;
    const cleanMob = mobile.replace(/[^0-9]/g, '').slice(-10);
    if (pool && cleanMob) {
      try {
        const wQ = await pool.query('SELECT balance_points FROM public.user_wallets WHERE user_mobile = $1', [cleanMob]);
        if (wQ.rows.length) {
          userWalletBalance = Math.max(0, parseInt(wQ.rows[0].balance_points) || 0);
        }
      } catch (e) {
        console.warn('[DB] Error checking wallet for checkout:', e.message);
      }
    } else if (!pool && cleanMob) {
      const memUser = USERS.find(u => String(u.mobile || '').replace(/[^0-9]/g, '').slice(-10) === cleanMob);
      userWalletBalance = Math.max(0, parseInt(memUser?.points ?? 500) || 0);
    }

    const maxFromWallet = Math.floor(userWalletBalance * 0.80);
    const maxFromBill = Math.max(0, Math.floor(netBeforeAura * 0.70));
    const allowedLimit = Math.min(maxFromWallet, maxFromBill);
    if (requestedAura > userWalletBalance || requestedAura > allowedLimit) {
      if (dbClient) { await dbClient.query('ROLLBACK').catch(() => {}); dbClient.release(); dbClient = null; }
      return res.status(400).json({
        success: false,
        message: `Insufficient or invalid Aura Points (${requestedAura} requested, max usable ${allowedLimit} Pts from balance ${userWalletBalance} Pts). Please adjust before paying.`
      });
    }
    actualAuraPoints = requestedAura;
  }

  finalTotal = Math.max(0, netBeforeAura - actualAuraPoints);

  // Deduct Aura points atomically BEFORE decrementing stock or creating the order
  if (actualAuraPoints > 0) {
    const debited = await debitWallet(mobile, actualAuraPoints, orderId, `Aura Points redemption for Order #${orderId}`);
    if (!debited) {
      if (dbClient) { await dbClient.query('ROLLBACK').catch(() => {}); dbClient.release(); dbClient = null; }
      return res.status(409).json({ success: false, message: 'Insufficient Aura Points balance or concurrent redemption conflict.' });
    }
    ADMIN_NOTIFICATIONS.unshift({
      id: `notif_${Date.now()}`,
      title: '✦ Aura Points Redeemed',
      message: `Customer ${mobile} redeemed ${actualAuraPoints} Aura Points (-₹${actualAuraPoints}) on Order #${orderId}. Net Paid: ₹${finalTotal}.`,
      type: 'WALLET',
      date: 'Just now',
      unread: true
    });
  }

  // Commit atomic stock deduction in Neon PostgreSQL AND sync memory
  for (const lu of lockedUpdates) {
    lu.variant.stock = lu.nextTotal;
    if (lu.nextSizeMap) lu.variant.sizeStock = lu.nextSizeMap;
    lu.prod.sold = (lu.prod.sold || 0) + lu.qty;
    if (dbClient) {
      if (lu.nextSizeMap) {
        await dbClient.query(
          'UPDATE public.product_variants SET stock_quantity = $1, size_stock = $2::jsonb WHERE sku = $3;',
          [lu.nextTotal, JSON.stringify(lu.nextSizeMap), lu.sku]
        );
      } else {
        await dbClient.query(
          'UPDATE public.product_variants SET stock_quantity = $1 WHERE sku = $2;',
          [lu.nextTotal, lu.sku]
        );
      }
      await dbClient.query(
        'UPDATE public.products SET total_units_sold = COALESCE(total_units_sold, 0) + $1 WHERE title = $2;',
        [lu.qty, lu.prod.title]
      );
    }
  }
  if (dbClient) {
    await dbClient.query('COMMIT');
    dbClient.release();
    dbClient = null;
  }
  } catch (txErr) {
    if (dbClient) { await dbClient.query('ROLLBACK').catch(() => {}); dbClient.release(); dbClient = null; }
    console.error('[Checkout Transaction Error]:', txErr.message);
    return res.status(500).json({ success: false, message: 'Checkout transaction failed. No stock or points were deducted.' });
  }

  const gstBreakdown = computeServerGstDetails({
    sub: subtotal,
    disc: discount,
    total: finalTotal,
    items: processedItems
  });

  const trackingAwb = `BD-${year}-${randNum}-LX`;
  const courierPartner = 'Blue Dart Luxury';
  const transitHub = 'BOM Air Cargo Central';
  const etaTimestamp = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString();

  const orderRecord = {
    id: orderId,
    inv: invNumber,
    mobile: mobile || 'Guest',
    at: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
    status: 0, // 0: ORDER PLACED, 1: IN TRANSIT, 2: OUT FOR DELIVERY, 3: DELIVERED
    pay: pay || 'UPI',
    coupon: coupon || '',
    sub: subtotal,
    disc: discount,
    auraPoints: actualAuraPoints,
    total: finalTotal,
    addr,
    items: processedItems,
    gst: gstBreakdown,
    trackingAwb,
    courierPartner,
    transitHub,
    etaTimestamp,
    swapType: null
  };

  ORDERS.unshift(orderRecord);

  // Track ordered items into user-wise behavior profile
  (processedItems || []).forEach(it => {
    const prod = PRODUCTS.find(p => p.id === it.pid || p.title === it.title);
    recordUserBehaviorEvent({
      userMobile: mobile || null,
      userName: addr?.name || null,
      sessionId: req.body?.sessionId || 'checkout',
      eventType: 'order',
      productId: prod?.id || it.pid || null,
      productTitle: it.title || prod?.title || null,
      category: prod?.cat || null,
      color: it.color || prod?.v?.[0]?.color || null,
      price: it.price || prod?.p || null,
      metadata: { orderId }
    }).catch(() => {});
  });

  // Persist order and line items to Neon PostgreSQL before responding
  if (pool) {
    try {
      const ordInsertRes = await pool.query(`
        INSERT INTO public.orders (order_number, invoice_number, user_mobile, shipping_address_snapshot, subtotal_amount, discount_amount, final_amount, payment_method, payment_status, order_status, coupon_code, aura_points_redeemed, tracking_awb, courier_partner, transit_hub, eta_timestamp)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'PAID', 0, $9, $10, $11, $12, $13, $14)
        RETURNING order_id;
      `, [orderId, invNumber, mobile, JSON.stringify({ ...addr, gst: gstBreakdown }), subtotal, discount, finalTotal, pay, coupon || '', actualAuraPoints, trackingAwb, courierPartner, transitHub, etaTimestamp]);

      const oId = ordInsertRes.rows[0]?.order_id;
      if (oId) {
        for (let idx = 0; idx < processedItems.length; idx++) {
          const item = processedItems[idx];
          await pool.query(`
            INSERT INTO public.order_items (order_id, product_id, product_title, category_name, color_name, selected_size, sku, hsn_code, unit_price, quantity)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10);
          `, [oId, item.pid || 'p1', item.title, item.cat, item.color, item.size || '', item.sku, item.hsn, item.price, item.qty]).catch(e => console.error('[DB] Item insert error:', e.message));

          const certSerial = `ORV-${year}-${randNum}-${idx + 1}`;
          const materialGrade = item.title.includes('Leather') || item.cat === 'Wallets' || item.cat === "Men's Belts"
            ? 'Grade A1 Full-Grain Italian Calfskin Leather'
            : item.cat === 'Chains & Necklaces' || item.cat === 'Rings'
            ? '18K Micro-Plated Surgical Steel Grade 316L'
            : item.cat === 'Gents Wrist Watches' || item.cat === 'Ladies Wrist Watches'
            ? 'Sapphire Crystal & Japanese Quartz Movement (Atelier Grade)'
            : 'Atelier Certified Premium Luxury Alloy & Anti-Tarnish Finish';
          const seals = ['SEAL-OBSIDIAN-CERTIFIED', 'SEAL-AURUM-CERTIFIED', 'SEAL-LUMIERE-CERTIFIED', 'SEAL-VELVET-CERTIFIED'];
          const seal = seals[idx % seals.length];
          const matchedCatalogProd = PRODUCTS.find(p => p.id === item.pid || p.title === item.title);
          const prodWarrantyCode = matchedCatalogProd?.warrantyCode || generateUniqueWarrantyCode(item.cat || 'ORV', item.pid || item.title);

          await pool.query(`
            INSERT INTO public.authenticity_certificates (certificate_id, order_id, user_mobile, product_id, product_name, variant_title, serial_number, warranty_code, material_grade, artisan_seal, issued_at, warranty_until, status)
            VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, $8, $9, NOW(), NOW() + INTERVAL '1 year', 'ACTIVE')
            ON CONFLICT (serial_number) DO NOTHING;
          `, [oId, mobile || 'Guest', item.pid || 'p1', item.title, item.color || 'Standard', certSerial, prodWarrantyCode, materialGrade, seal]).catch(e => console.error('[DB] Cert insert error:', e.message));
        }

        if (mobile) {
          const cleanMob = mobile.replace(/[^0-9]/g, '').slice(-10);
          pool.query(`
            UPDATE public.users 
            SET lifetime_spent = COALESCE(lifetime_spent, 0) + $1,
                vip_tier = CASE 
                  WHEN COALESCE(lifetime_spent, 0) + $1 >= 10000 THEN 'OBSIDIAN'
                  WHEN COALESCE(lifetime_spent, 0) + $1 >= 4000 THEN 'GOLD'
                  ELSE 'SILVER'
                END
            WHERE RIGHT(regexp_replace(mobile_number, '[^0-9]', '', 'g'), 10) = $2 OR mobile_number = $2;
          `, [finalTotal, cleanMob]).catch(e => console.error('[DB] VIP tier update error:', e.message));
        }
      }
    } catch (e) {
      console.error('[DB] Order insert error:', e.message);
    }
  }
  const cleanMobUser = String(mobile || '').replace(/[^0-9]/g, '').slice(-10);
  let matchedProfile = USERS.find(u => String(u.mobile || '').replace(/[^0-9]/g, '').slice(-10) === cleanMobUser) || {};
  if ((!matchedProfile.email || !matchedProfile.name) && pool && cleanMobUser) {
    try {
      const uQ = await pool.query(
        "SELECT full_name as name, email, gender, age FROM public.users WHERE RIGHT(regexp_replace(mobile_number, '[^0-9]', '', 'g'), 10) = $1 LIMIT 1;",
        [cleanMobUser]
      );
      if (uQ.rows[0]) matchedProfile = { ...matchedProfile, ...uQ.rows[0] };
    } catch {}
  }
  const customerName = String(addr?.name || matchedProfile.name || req.user?.name || 'Valued Customer').trim();
  const customerGender = matchedProfile.gender || req.user?.gender || '';
  const customerAge = matchedProfile.age ?? req.user?.age ?? null;
  const thankYouNote = buildPersonalisedThankYou({ name: customerName, gender: customerGender, age: customerAge, orderId });

  const billLines = processedItems.map(it =>
    `• ${it.title} (${it.color}${it.size ? `, Size: ${it.size}` : ''}) x${it.qty} @ ₹${it.price} = ₹${it.price * it.qty}`
  ).join('\n');
  const resolveEmailImg = (raw) => {
    const s = String(raw || '').trim();
    if (!s) return 'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=240&q=80';
    if (s.startsWith('http://') || s.startsWith('https://')) return s;
    if (s.startsWith('/')) return `https://orayve-backend.onrender.com${s}`;
    return `https://images.unsplash.com/${s.startsWith('photo-') ? s : `photo-${s}`}?auto=format&fit=crop&w=240&q=80`;
  };
  const billHtmlRows = processedItems.map(it => {
    const imgSrc = resolveEmailImg(it.photo);
    const thumb = `<img src="${imgSrc}" alt="${it.title}" width="54" height="54" style="width:54px;height:54px;max-width:54px;object-fit:cover;border-radius:8px;border:1px solid #E5E0D5;display:block;" />`;
    return `<tr>
      <td style="padding:10px 6px;border-bottom:1px solid #EFECE6;width:60px;vertical-align:top;">${thumb}</td>
      <td style="padding:10px 6px;border-bottom:1px solid #EFECE6;vertical-align:top;word-break:break-word;">
        <div style="font-weight:700;color:#1C1B29;font-size:13px;line-height:1.3;">${it.title}</div>
        <div style="font-size:11px;color:#666;margin-top:2px;">${it.color} · SKU: ${it.sku}</div>
        <div style="font-size:11px;color:#1C1B29;margin-top:4px;">
          <span style="display:inline-block;background:#F3EFE7;border:1px solid #E0D6C3;border-radius:4px;padding:1px 6px;font-weight:700;">Size: ${it.size || 'Standard'}</span>
          <span style="margin-left:6px;">Qty: <b>${it.qty}</b></span>
          <span style="margin-left:6px;">Rate: ₹${Number(it.price).toLocaleString('en-IN')}</span>
        </div>
      </td>
      <td style="padding:10px 6px;border-bottom:1px solid #EFECE6;width:78px;text-align:right;vertical-align:top;font-weight:700;font-size:13px;color:#1C1B29;white-space:nowrap;">₹${Number(it.price * it.qty).toLocaleString('en-IN')}</td>
    </tr>`;
  }).join('');
  const billHtml = `<div style="font-family:Arial,sans-serif;max-width:620px;width:100%;box-sizing:border-box;margin:0 auto;padding:16px;background:#FAF8F5;color:#1C1B29;border:1px solid #C5A059;border-radius:14px;">
    <div style="border-bottom:1px solid #E5E0D5;padding-bottom:10px;margin-bottom:12px;">
      <h2 style="margin:0 0 2px;font-size:18px;letter-spacing:1px;color:#1C1B29;">Orayve India · Official GST Tax Invoice</h2>
      <p style="margin:0;font-size:12px;color:#666;">Order <b>${orderId}</b> · Invoice <b>${invNumber}</b> · AWB: ${trackingAwb}</p>
    </div>
    <div style="background:#FFFFFF;border:1px solid #E5E0D5;border-radius:10px;padding:12px;margin-bottom:12px;">
      <p style="margin:0 0 6px;font-size:14px;font-weight:700;color:#1C1B29;">Dear ${customerName},</p>
      <p style="margin:0;font-size:13px;line-height:1.5;color:#444;">${thankYouNote}</p>
    </div>
    <table style="width:100%;table-layout:fixed;border-collapse:collapse;background:#FFFFFF;font-size:12px;border:1px solid #E5E0D5;border-radius:8px;">
      <thead>
        <tr style="background:#F3EFE7;color:#1C1B29;">
          <th style="padding:8px 6px;width:60px;text-align:left;">Item</th>
          <th style="padding:8px 6px;text-align:left;">Product, Size, Qty &amp; Price</th>
          <th style="padding:8px 6px;width:78px;text-align:right;">Total</th>
        </tr>
      </thead>
      <tbody>${billHtmlRows}</tbody>
    </table>
    <table style="width:100%;border-collapse:collapse;margin-top:12px;background:#FFFFFF;border:1px solid #E5E0D5;border-radius:10px;font-size:13px;">
      <tr><td style="padding:8px 12px;color:#555;">Subtotal (Gross Value)</td><td style="padding:8px 12px;text-align:right;font-weight:700;">₹${Number(subtotal).toLocaleString('en-IN')}</td></tr>
      ${discount > 0 ? `<tr><td style="padding:6px 12px;color:#1E4D3B;">Coupon Discount (${appliedCouponCode || 'PROMO'})</td><td style="padding:6px 12px;text-align:right;font-weight:700;color:#1E4D3B;">-₹${Number(discount).toLocaleString('en-IN')}</td></tr>` : ''}
      ${actualAuraPoints > 0 ? `<tr><td style="padding:6px 12px;color:#B8905C;">Aura Points Redeemed</td><td style="padding:6px 12px;text-align:right;font-weight:700;color:#B8905C;">-₹${Number(actualAuraPoints).toLocaleString('en-IN')}</td></tr>` : ''}
      <tr><td style="padding:10px 12px;border-top:1px solid #EFECE6;font-size:15px;font-weight:700;color:#1C1B29;">Grand Total Paid (Incl. GST)</td><td style="padding:10px 12px;border-top:1px solid #EFECE6;text-align:right;font-size:15px;font-weight:700;color:#1C1B29;">₹${Number(finalTotal).toLocaleString('en-IN')}</td></tr>
    </table>
    <p style="margin:12px 0 0;font-size:11px;color:#666;">Your legal PDF GST Tax Invoice (matching the website invoice) is attached to this email.</p>
  </div>`;

  let pdfAttachments = [];
  try {
    const pdfBuf = await generateInvoicePdfBuffer(orderRecord);
    if (pdfBuf) {
      pdfAttachments = [{ filename: `ORAYVE_GST_INVOICE_${orderId}.pdf`, content: pdfBuf, contentType: 'application/pdf' }];
    }
  } catch (e) {
    console.warn('[PDF Email Attachment] Generation warning:', e.message);
  }

  await dispatchOrderNotification({
    orderNumber: orderId,
    userMobile: mobile,
    userEmail: req.user?.email || matchedProfile.email || '',
    eventType: 'ORDER_CONFIRMED',
    subject: `Orayve India Order & GST Bill · ${orderId}`,
    messageBody: `Dear ${customerName},\n\n${thankYouNote}\n\nOrder ${orderId} (Invoice ${invNumber}) for ₹${finalTotal} is confirmed. Tracking AWB: ${trackingAwb}.\n\n${billLines}`,
    htmlBody: billHtml,
    whatsappText: `*Orayve India Official GST Tax Invoice*\nDear ${customerName},\n${thankYouNote}\n\nOrder: ${orderId}\nInvoice: ${invNumber}\nAWB: ${trackingAwb}\n\n${billLines}\n\n*Total Paid: ₹${finalTotal}*\nThank you for choosing Orayve India!`,
    attachments: pdfAttachments
  });
  res.json({ success: true, message: `Order ${orderId} placed successfully!`, data: orderRecord });
});

// GET /api/orders (Fetches authenticated user's orders, or all orders for Admin)
app.get('/api/orders', requireAuth, async (req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  const mobile = isAdminRole(req.user.role) ? (req.query.mobile || '') : req.user.mobile;
  if (!isAdminRole(req.user.role) && !mobile) {
    return res.status(403).json({ success: false, message: 'Access denied' });
  }

  if (pool) {
    try {
      let queryStr = `
        SELECT 
          o.order_id,
          o.order_number as id,
          o.invoice_number as inv,
          o.user_mobile as mobile,
          o.shipping_address_snapshot as addr,
          o.subtotal_amount as sub,
          o.discount_amount as disc,
          o.aura_points_redeemed as "auraPoints",
          o.final_amount as total,
          o.payment_method as pay,
          o.order_status as status,
          o.coupon_code as coupon,
          o.created_at as at,
          o.delivered_at as "deliveredAt",
          o.completed_at as "completedAt",
          o.cancel_info as "cancelInfo",
          o.return_info as "returnInfo",
          o.tracking_awb as "trackingAwb",
          o.courier_partner as "courierPartner",
          o.transit_hub as "transitHub",
          o.eta_timestamp as "etaTimestamp",
          o.swap_type as "swapType",
          COALESCE(
            json_agg(
              json_build_object(
                'pid', oi.product_id,
                'title', oi.product_title,
                'cat', oi.category_name,
                'color', oi.color_name,
                'size', COALESCE(oi.selected_size, ''),
                'sku', oi.sku,
                'hsn', oi.hsn_code,
                'price', oi.unit_price,
                'qty', oi.quantity
              )
            ) FILTER (WHERE oi.order_item_id IS NOT NULL), '[]'
          ) as items
        FROM public.orders o
        LEFT JOIN public.order_items oi ON oi.order_id = o.order_id
      `;

      const params = [];
      if (mobile) {
        const cleanDigits = mobile.replace(/[^0-9]/g, '');
        const last10 = cleanDigits.slice(-10);
        queryStr += ` WHERE o.user_mobile LIKE $1 OR o.user_mobile = $2`;
        params.push(`%${last10}`, mobile);
      }

      queryStr += ` GROUP BY o.order_id ORDER BY o.created_at DESC;`;

      const q = await pool.query(queryStr, params);
      const nowMs = Date.now();

      const dbOrders = q.rows.map(r => {
        let parsedAddr = r.addr;
        try {
          if (typeof r.addr === 'string') parsedAddr = JSON.parse(r.addr);
        } catch {}

        let cancelInfo = r.cancelInfo;
        try {
          if (typeof cancelInfo === 'string') cancelInfo = JSON.parse(cancelInfo);
        } catch {}

        let returnInfo = r.returnInfo;
        try {
          if (typeof returnInfo === 'string') returnInfo = JSON.parse(returnInfo);
        } catch {}

        let currentStatus = parseInt(r.status) || 0;
        let needsDbSync = false;
        let deliveredAt = r.deliveredAt;
        let completedAt = r.completedAt;

        // Auto-progression: 1 hr after cancellation requested -> Refund Initiated
        if (currentStatus === 4 && cancelInfo && cancelInfo.requestedAt) {
          const elapsedMs = nowMs - new Date(cancelInfo.requestedAt).getTime();
          if (elapsedMs >= 1 * 60 * 60 * 1000) {
            currentStatus = 5; // REFUND_INITIATED
            cancelInfo.status = 'REFUND_INITIATED';
            cancelInfo.refundInitiatedAt = new Date().toISOString();
            needsDbSync = true;
          }
        }

        // Auto-progression: 2 hrs after return/replace requested -> Pickup Scheduled
        if (currentStatus === 6 && returnInfo && returnInfo.requestedAt) {
          const elapsedMs = nowMs - new Date(returnInfo.requestedAt).getTime();
          if (elapsedMs >= 2 * 60 * 60 * 1000) {
            currentStatus = 7; // PICKUP_SCHEDULED
            returnInfo.status = 'PICKUP_SCHEDULED';
            returnInfo.pickupScheduledAt = new Date().toISOString();
            needsDbSync = true;
          }
        } else if (currentStatus === 9 && returnInfo && returnInfo.requestedAt) {
          const elapsedMs = nowMs - new Date(returnInfo.requestedAt).getTime();
          if (elapsedMs >= 2 * 60 * 60 * 1000) {
            currentStatus = 10; // REPLACEMENT_PICKUP
            returnInfo.status = 'PICKUP_SCHEDULED';
            returnInfo.pickupScheduledAt = new Date().toISOString();
            needsDbSync = true;
          }
        }

        // Auto-progression: 7 days after delivery (status 3 or 11) -> Completed (12)
        if (currentStatus === 3 || currentStatus === 11) {
          const deliveryTime = deliveredAt ? new Date(deliveredAt).getTime() : new Date(r.at).getTime();
          if (!isNaN(deliveryTime) && (nowMs - deliveryTime) >= 7 * 24 * 60 * 60 * 1000) {
            currentStatus = 12; // COMPLETED
            completedAt = new Date().toISOString();
            needsDbSync = true;
          }
        }

        if (needsDbSync) {
          pool.query(
            'UPDATE public.orders SET order_status = $1, cancel_info = $2, return_info = $3, delivered_at = $4, completed_at = $5 WHERE order_number = $6',
            [currentStatus, cancelInfo ? JSON.stringify(cancelInfo) : null, returnInfo ? JSON.stringify(returnInfo) : null, deliveredAt, completedAt, r.id]
          ).catch(e => console.error('[DB] Auto-progression update error:', e.message));
        }

        const mappedOrder = {
          id: r.id,
          inv: r.inv,
          mobile: r.mobile,
          at: new Date(r.at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
          status: currentStatus,
          pay: r.pay,
          coupon: r.coupon || '',
          sub: parseFloat(r.sub),
          disc: parseFloat(r.disc || 0),
          auraPoints: parseInt(r.auraPoints) || 0,
          total: parseFloat(r.total),
          addr: parsedAddr,
          items: r.items || [],
          deliveredAt,
          completedAt,
          cancelInfo,
          returnInfo,
          trackingAwb: r.trackingAwb || `BD-${new Date(r.at).getFullYear()}-${(r.id || '').replace(/\D/g, '') || '323081'}-LX`,
          courierPartner: r.courierPartner || 'Blue Dart Luxury',
          transitHub: r.transitHub || 'BOM Air Cargo Central',
          etaTimestamp: r.etaTimestamp || new Date(new Date(r.at).getTime() + 3 * 24 * 3600 * 1000).toISOString(),
          swapType: r.swapType || null
        };
        mappedOrder.gst = parsedAddr?.gst || computeServerGstDetails(mappedOrder);
        return mappedOrder;
      });

      if (!mobile && dbOrders.length > 0) {
        ORDERS = dbOrders;
      }

      return res.json({ success: true, data: dbOrders });
    } catch (e) {
      console.error('[DB] Error fetching orders:', e.message);
    }
  }

  // Fallback for in-memory orders
  const nowMs = Date.now();
  ORDERS.forEach(order => {
    if (!order.gst) order.gst = computeServerGstDetails(order);
    if (order.status === 4 && order.cancelInfo?.requestedAt) {
      const elapsedMs = nowMs - new Date(order.cancelInfo.requestedAt).getTime();
      if (elapsedMs >= 1 * 60 * 60 * 1000) {
        order.status = 5;
        order.cancelInfo.status = 'REFUND_INITIATED';
      }
    } else if (order.status === 6 && order.returnInfo?.requestedAt) {
      const elapsedMs = nowMs - new Date(order.returnInfo.requestedAt).getTime();
      if (elapsedMs >= 2 * 60 * 60 * 1000) {
        order.status = 7;
        order.returnInfo.status = 'PICKUP_SCHEDULED';
      }
    } else if (order.status === 9 && order.returnInfo?.requestedAt) {
      const elapsedMs = nowMs - new Date(order.returnInfo.requestedAt).getTime();
      if (elapsedMs >= 2 * 60 * 60 * 1000) {
        order.status = 10;
        order.returnInfo.status = 'PICKUP_SCHEDULED';
      }
    } else if (order.status === 3 || order.status === 11) {
      const deliveryTime = order.deliveredAt ? new Date(order.deliveredAt).getTime() : new Date(order.at).getTime();
      if (!isNaN(deliveryTime) && (nowMs - deliveryTime) >= 7 * 24 * 60 * 60 * 1000) {
        order.status = 12;
        order.completedAt = new Date().toISOString();
      }
    }
  });

  const list = (mobile ? ORDERS.filter(o => o.mobile === mobile) : ORDERS).map(o => {
    if (!o.gst) o.gst = computeServerGstDetails(o);
    return o;
  });
  res.json({ success: true, data: list });
});

// GET /api/admin/orders (Dedicated Admin Orders + Returns/Cancellations endpoint)
app.get('/api/admin/orders', requireAdmin, async (req, res) => {
  if (pool) {
    try {
      const q = await pool.query(`
        SELECT o.order_id, o.order_number as id, o.invoice_number as inv, o.user_mobile as mobile,
               o.shipping_address_snapshot as addr, o.subtotal_amount as sub, o.discount_amount as disc,
               o.aura_points_redeemed as "auraPoints", o.final_amount as total, o.payment_method as pay,
               o.order_status as status, o.coupon_code as coupon, o.tracking_awb as "trackingAwb",
               o.courier_partner as "courierPartner", o.transit_hub as "transitHub",
               o.cancel_info as "cancelInfo", o.return_info as "returnInfo", o.created_at,
               COALESCE(
                 json_agg(
                   json_build_object(
                     'title', oi.product_title,
                     'cat', oi.category_name,
                     'color', oi.color_name,
                     'size', oi.selected_size,
                     'sku', oi.sku,
                     'hsn', oi.hsn_code,
                     'price', oi.unit_price,
                     'qty', oi.quantity
                   )
                 ) FILTER (WHERE oi.sku IS NOT NULL OR oi.product_title IS NOT NULL), '[]'
               ) as items
        FROM public.orders o
        LEFT JOIN public.order_items oi ON oi.order_id = o.order_id
        GROUP BY o.order_id
        ORDER BY o.created_at DESC
        LIMIT 500;
      `);
      const dbOrders = q.rows.map(r => {
        let parsedAddr = r.addr;
        try { if (typeof r.addr === 'string') parsedAddr = JSON.parse(r.addr); } catch {}
        let parsedCancel = r.cancelInfo;
        try { if (typeof r.cancelInfo === 'string') parsedCancel = JSON.parse(r.cancelInfo); } catch {}
        let parsedReturn = r.returnInfo;
        try { if (typeof r.returnInfo === 'string') parsedReturn = JSON.parse(r.returnInfo); } catch {}
        const mapped = {
          ...r,
          at: r.created_at ? new Date(r.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '',
          addr: parsedAddr || {},
          cancelInfo: parsedCancel || null,
          returnInfo: parsedReturn || null,
          items: Array.isArray(r.items) ? r.items : []
        };
        mapped.gst = parsedAddr?.gst || computeServerGstDetails(mapped);
        return mapped;
      });
      if (dbOrders.length > 0) ORDERS = dbOrders;
      return res.json({ success: true, data: dbOrders });
    } catch (e) {
      console.error('[DB] Admin orders fetch error:', e.message);
    }
  }
  const fallback = ORDERS.map(o => ({ ...o, gst: o.gst || computeServerGstDetails(o) }));
  return res.json({ success: true, data: fallback });
});

function generateInvoicePdfBuffer(order) {
  return new Promise((resolve, reject) => {
    const cleanPdfStr = (v, max = 80) => String(v ?? '').replace(/[\r\n\x00-\x1F\x7F]/g, ' ').trim().slice(0, max);
    const doc = new PDFDocument({ margin: 35, size: 'A4' });
    const chunks = [];
    doc.on('data', chunk => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

  const gst = computeServerGstDetails(order);

  // Header
  doc.fontSize(20).font('Helvetica-Bold').fillColor('#1C1B29').text('O R A Y V E', 35, 35, { tracking: 3 });
  doc.fontSize(8.5).font('Helvetica-Bold').fillColor('#B8905C').text('Small Details. Big Presence.');
  doc.fontSize(7.5).font('Helvetica').fillColor('#555555')
    .text('ORAYVE Retail India Pvt. Ltd. · support@orayve.in · www.orayve.in')
    .text('GSTIN: 29AABCO1234M1Z5 · State: Karnataka (Code: 29)');

  // Right Header Meta
  const invNumber = cleanPdfStr(order.inv || order.id, 40);
  const ordNumber = cleanPdfStr(order.id, 40);
  const ordDate = cleanPdfStr(order.at || new Date().toLocaleDateString('en-IN'), 40);
  const recipient = cleanPdfStr(order.addr?.name || 'Valued Customer', 60);
  const streetStr = cleanPdfStr(order.addr?.street || order.addr?.address || '', 120);
  const cityStr = cleanPdfStr(order.addr?.city || 'Bengaluru', 50);
  const stateStr = cleanPdfStr(order.addr?.state || 'Karnataka', 50);
  const pinStr = cleanPdfStr(order.addr?.pin || order.addr?.pincode || '560001', 12);
  const phoneStr = cleanPdfStr(order.addr?.phone || order.addr?.mobile || order.mobile || '', 20);

  doc.fontSize(10).font('Helvetica-Bold').fillColor('#1C1B29').text('TAX INVOICE', 350, 35, { align: 'right', width: 210 });
  doc.fontSize(7.5).font('Helvetica').fillColor('#555555');
  doc.text('Rule 46 of CGST Rules, 2017', 350, 48, { align: 'right', width: 210 });
  doc.text(`Invoice No: ${invNumber}`, 350, 58, { align: 'right', width: 210 });
  doc.text(`Order ID: ${ordNumber}`, 350, 68, { align: 'right', width: 210 });
  doc.text(`Invoice Date: ${ordDate}`, 350, 78, { align: 'right', width: 210 });
  doc.font('Helvetica-Bold').fillColor('#1E4D3B').text(`Payment: ${order ? order.pay : 'UPI'} · PAID`, 350, 88, { align: 'right', width: 210 });

  doc.strokeColor('#B8905C').lineWidth(1).moveTo(35, 102).lineTo(560, 102).stroke();

  // Billed / Shipped To Card
  doc.rect(35, 108, 525, 48).fill('#F9F7F2');
  doc.fillColor('#B8905C').fontSize(7.5).font('Helvetica-Bold').text('BILLED & SHIPPED TO (RECIPIENT):', 42, 113);
  doc.fillColor('#1C1B29').fontSize(8.5).font('Helvetica-Bold').text(recipient, 42, 123);
  doc.fillColor('#444444').fontSize(7.5).font('Helvetica').text(`${streetStr}, ${cityStr}, ${stateStr} - ${pinStr} · Phone: +91 ${phoneStr}`, 42, 134);

  doc.fillColor('#B8905C').fontSize(7.5).font('Helvetica-Bold').text('SUPPLY PARTICULARS:', 380, 113);
  doc.fillColor('#444444').fontSize(7.5).font('Helvetica')
    .text(`Place of Supply: ${stateStr}`, 380, 123)
    .text('Reverse Charge Applicable: No', 380, 133);

  // Items Table Header
  const tableTop = 164;
  doc.rect(35, tableTop, 525, 18).fill('#F3EFE7');
  doc.fillColor('#1C1B29').fontSize(7.5).font('Helvetica-Bold');
  doc.text('Item Description & SKU', 40, tableTop + 5);
  doc.text('HSN', 205, tableTop + 5);
  doc.text('Qty', 255, tableTop + 5);
  doc.text('Gross (₹)', 285, tableTop + 5, { align: 'right', width: 45 });
  doc.text('Taxable (₹)', 335, tableTop + 5, { align: 'right', width: 45 });
  doc.text('GST%', 385, tableTop + 5, { align: 'center', width: 30 });
  doc.text('CGST (₹)', 420, tableTop + 5, { align: 'right', width: 40 });
  doc.text('SGST (₹)', 465, tableTop + 5, { align: 'right', width: 40 });
  doc.text('Total (₹)', 510, tableTop + 5, { align: 'right', width: 45 });

  let y = tableTop + 22;
  doc.font('Helvetica').fontSize(7).fillColor('#333333');

  gst.itemDetails.forEach((it, idx) => {
    if (idx % 2 === 1) {
      doc.rect(35, y - 2, 525, 18).fill('#FCFBF9');
    }
    doc.fillColor('#1C1B29').font('Helvetica-Bold').text(it.title, 40, y, { width: 160, lineBreak: false });
    doc.font('Helvetica').fillColor('#666666').text(`${it.cat ? `${it.cat} · ` : ''}${it.color}${it.size ? ` · Size: ${it.size}` : ''} · SKU: ${it.sku}`, 40, y + 8, { width: 160, lineBreak: false });
    doc.fillColor('#333333');
    doc.text(it.hsn, 205, y);
    doc.text(String(it.qty), 255, y);
    doc.text(`₹${it.grossLine.toLocaleString('en-IN')}`, 285, y, { align: 'right', width: 45 });
    doc.text(`₹${it.taxableVal.toLocaleString('en-IN')}`, 335, y, { align: 'right', width: 45 });
    doc.text(`${it.gstRate}%`, 385, y, { align: 'center', width: 30 });
    doc.text(`₹${it.cgst.toLocaleString('en-IN')}`, 420, y, { align: 'right', width: 40 });
    doc.text(`₹${it.sgst.toLocaleString('en-IN')}`, 465, y, { align: 'right', width: 40 });
    doc.font('Helvetica-Bold').fillColor('#1C1B29').text(`₹${it.total.toLocaleString('en-IN')}`, 510, y, { align: 'right', width: 45 });
    y += 19;
  });

  doc.strokeColor('#E0E0E0').lineWidth(0.5).moveTo(35, y + 2).lineTo(560, y + 2).stroke();
  y += 8;

  // HSN Breakdown Summary Table (Left) & Financial Totals (Right)
  const summaryBoxY = y;
  
  // Left: HSN Table
  doc.rect(35, summaryBoxY, 280, 75).fill('#F9F7F2');
  doc.fillColor('#B8905C').fontSize(7.5).font('Helvetica-Bold').text('HSN TAX CLASSIFICATION SUMMARY', 42, summaryBoxY + 6);
  doc.fillColor('#555555').fontSize(6.5).font('Helvetica');
  doc.text('HSN / Rate', 42, summaryBoxY + 18);
  doc.text('Taxable Val', 115, summaryBoxY + 18);
  doc.text('CGST', 170, summaryBoxY + 18);
  doc.text('SGST', 215, summaryBoxY + 18);
  doc.text('Total Tax', 260, summaryBoxY + 18);

  let hsnY = summaryBoxY + 28;
  Object.entries(gst.rateBreakdown).forEach(([rateKey, data]) => {
    doc.fillColor('#222222').fontSize(6.5);
    doc.text(`${data.hsn} (${rateKey})`, 42, hsnY);
    doc.text(`₹${data.taxable.toLocaleString('en-IN')}`, 115, hsnY);
    doc.text(`₹${data.cgst.toLocaleString('en-IN')}`, 170, hsnY);
    doc.text(`₹${data.sgst.toLocaleString('en-IN')}`, 215, hsnY);
    doc.text(`₹${data.totalGst.toLocaleString('en-IN')}`, 260, hsnY);
    hsnY += 10;
  });

  // Right: Totals (Dynamic cursor so Coupon Share & Aura Points never overlap)
  const hasCoupon = gst.discount > 0;
  const hasAura = Boolean(order && order.auraPoints > 0);
  const boxH = 75 + (hasCoupon ? 11 : 0) + (hasAura ? 11 : 0);
  doc.rect(325, summaryBoxY, 235, boxH).fill('#FFFFFF');
  doc.strokeColor('#E5E0D5').lineWidth(0.5).rect(325, summaryBoxY, 235, boxH).stroke();

  let finY = summaryBoxY + 6;
  doc.fontSize(7.5).font('Helvetica').fillColor('#555555');
  doc.text('Subtotal (Gross Value):', 335, finY);
  doc.font('Helvetica-Bold').fillColor('#1C1B29').text(`₹${gst.subtotalGross.toLocaleString('en-IN')}`, 450, finY, { align: 'right', width: 100 });
  finY += 11;

  if (hasCoupon) {
    doc.font('Helvetica-Bold').fillColor('#1E4D3B').text(`Coupon Share (${order.coupon || 'PROMO'}):`, 335, finY);
    doc.text(`-₹${gst.discount.toLocaleString('en-IN')}`, 450, finY, { align: 'right', width: 100 });
    finY += 11;
  }

  if (hasAura) {
    doc.font('Helvetica-Bold').fillColor('#B8905C').text(`Aura Points Redeemed (${order.auraPoints} Pts):`, 335, finY);
    doc.text(`-₹${order.auraPoints.toLocaleString('en-IN')}`, 450, finY, { align: 'right', width: 100 });
    finY += 11;
  }

  doc.font('Helvetica').fillColor('#555555').text('Total Taxable Value:', 335, finY);
  doc.text(`₹${gst.taxableSubtotal.toLocaleString('en-IN')}`, 450, finY, { align: 'right', width: 100 });
  finY += 11;

  doc.text('Total GST (CGST + SGST):', 335, finY);
  doc.text(`₹${gst.totalGst.toLocaleString('en-IN')}`, 450, finY, { align: 'right', width: 100 });
  finY += 11;

  doc.strokeColor('#B8905C').lineWidth(1).moveTo(335, finY).lineTo(550, finY).stroke();
  finY += 5;

  doc.fontSize(9).font('Helvetica-Bold').fillColor('#1C1B29').text('Grand Total:', 335, finY);
  doc.fontSize(10).font('Helvetica-Bold').fillColor('#1C1B29').text(`₹${gst.grandTotal.toLocaleString('en-IN')}`, 450, finY - 1, { align: 'right', width: 100 });

  // Amount in words
  doc.fontSize(6.5).font('Helvetica-Oblique').fillColor('#666666').text(numberToWordsServer(gst.grandTotal), 35, summaryBoxY + boxH + 7, { width: 525 });

  // Statutory Footer
  doc.rect(35, 735, 525, 65).fill('#F3EFE7');
  doc.fillColor('#1C1B29').fontSize(7.5).font('Helvetica-Bold');
  doc.text('LEGAL COMPLIANCE & STATUTORY DECLARATION', 42, 742);
  doc.font('Helvetica').fontSize(6.5).fillColor('#444444');
  doc.text('• We declare that this invoice shows the actual price of the goods described and that all particulars are true and correct.', 42, 752);
  doc.text('• Central GST (CGST) and State GST (SGST) are collected under Rule 46 of the CGST Rules, 2017. Prices are inclusive of all taxes.', 42, 762);
  doc.text('• 7-Day Return & Replacement Policy: Eligible within 7 days of delivery in original luxury packaging. Origin: India.', 42, 772);
  doc.text('• Computer generated invoice. Authorized Signatory for ORAYVE Retail India Pvt. Ltd.', 42, 782);

  doc.end();
  });
}

// GET /api/orders/:id/invoice (Stream Legal PDF GST Tax Invoice — Owner or Admin only, with DB fallback)
app.get('/api/orders/:id/invoice', requireAuth, async (req, res) => {
  let order = ORDERS.find(o => o.id === req.params.id || o.inv === req.params.id);
  if (!order && pool) {
    try {
      const q = await pool.query(`
        SELECT order_id, order_number as id, invoice_number as inv, user_mobile as mobile,
               shipping_address_snapshot as addr, subtotal_amount as sub, discount_amount as disc,
               aura_points_redeemed as "auraPoints", final_amount as total, payment_method as pay,
               order_status as status, coupon_code as coupon, created_at as at
        FROM public.orders
        WHERE order_number = $1 OR invoice_number = $1
        LIMIT 1;
      `, [req.params.id]);
      if (q.rows.length > 0) {
        const r = q.rows[0];
        let parsedAddr = r.addr;
        try { if (typeof r.addr === 'string') parsedAddr = JSON.parse(r.addr); } catch {}
        const itQ = await pool.query('SELECT product_title as title, color_name as color, selected_size as size, sku, hsn_code as hsn, unit_price as price, quantity as qty FROM public.order_items WHERE order_id = $1;', [r.order_id]);
        order = { ...r, addr: parsedAddr || {}, items: itQ.rows || [] };
      }
    } catch (e) {
      console.error('[DB] Invoice fallback error:', e.message);
    }
  }
  if (!order) {
    return res.status(404).json({ success: false, message: 'Invoice / Order not found' });
  }
  if (!orderBelongsToUser(order, req.user)) {
    return res.status(403).json({ success: false, message: 'Access denied: you do not own this invoice' });
  }
  const cleanPdfStr = (v, max = 80) => String(v ?? '').replace(/[\r\n\x00-\x1F\x7F]/g, ' ').trim().slice(0, max);
  const pdfBuffer = await generateInvoicePdfBuffer(order);
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=ORAYVE_GST_INVOICE_${cleanPdfStr(order.id, 40).replace(/[^A-Za-z0-9_-]/g, '')}.pdf`);
  res.send(pdfBuffer);
});

// ============================================================================
// 4. ADMIN CONSOLE & OPERATIONS APIS
// ============================================================================

// POST /api/admin/login (Uses bcrypt verification for Super Admin and Sub-Admin accounts)
app.post('/api/admin/login', adminLoginLimiter, async (req, res) => {
  const { passcode, username, password } = req.body;
  const inputKey = (passcode || password || '').trim();
  const inputUser = (username || '').trim().toLowerCase();

  // 1. Super Admin Authentication (bcrypt verified)
  if ((!inputUser || inputUser === 'superadmin') && inputKey && bcrypt.compareSync(inputKey, ADMIN_USERS[0].password_hash)) {
    const token = jwt.sign({ role: 'SUPER_ADMIN', username: 'superadmin', id: 'admin_super_01' }, JWT_SECRET, { expiresIn: '24h' });
    return res.json({
      success: true,
      role: 'SUPER_ADMIN',
      name: 'Super Admin',
      username: 'superadmin',
      message: 'Super Admin console unlocked with full CRUD permissions',
      token
    });
  }

  // 2. Staff / Sub-Admin Authentication (bcrypt only)
  let staff = ADMIN_USERS.find(u =>
    u.username !== 'superadmin' &&
    ((u.username && u.username.toLowerCase() === inputUser) ||
    (u.email && u.email.toLowerCase() === inputUser))
  );

  if (!staff && pool && inputUser) {
    try {
      const q = await pool.query(
        'SELECT id, username, full_name, email, password_hash, role, is_active FROM public.admin_users WHERE LOWER(username) = $1 OR LOWER(email) = $1;',
        [inputUser]
      );
      if (q.rows.length) {
        staff = q.rows[0];
      }
    } catch (e) {
      console.error('[DB] Admin login error:', e.message);
    }
  }

  if (staff && staff.password_hash) {
    if (staff.is_active === false) {
      return res.status(403).json({ success: false, message: 'Admin account has been suspended by Super Admin' });
    }

    const isBcrypt = staff.password_hash.startsWith('$2');
    const matches = isBcrypt && bcrypt.compareSync(inputKey, staff.password_hash);
    if (matches) {
      const role = staff.role || 'VIEWER_ADMIN';
      const token = jwt.sign({ role, username: staff.username, id: staff.id }, JWT_SECRET, { expiresIn: '24h' });
      return res.json({
        success: true,
        role,
        name: staff.full_name || staff.username,
        username: staff.username,
        message: role === 'SUPER_ADMIN' ? 'Super Admin console unlocked' : 'Staff Admin console unlocked (Read-Only Access)',
        token
      });
    }
  }

  res.status(401).json({ success: false, message: 'Invalid admin credentials or passcode' });
});

// POST /api/admin/register (Super Admin registers Staff Admin with Read-Only Viewer permissions)
app.post('/api/admin/register', guardSuperAdminWrite, async (req, res) => {
  const { username, full_name, email, password } = req.body;
  const uname = (username || '').trim().toLowerCase();
  const fname = (full_name || '').trim();
  const pass = (password || '').trim();
  const em = (email || '').trim().toLowerCase();

  if (!uname || !pass || !fname) {
    return res.status(400).json({ success: false, message: 'Full name, username, and password are required' });
  }
  const strongStaffPw =
    pass.length >= 12 &&
    /[A-Z]/.test(pass) &&
    /[a-z]/.test(pass) &&
    /\d/.test(pass) &&
    /[^A-Za-z0-9\s]/.test(pass) &&
    !/\s/.test(pass);
  if (!strongStaffPw) {
    return res.status(400).json({
      success: false,
      message: 'Staff password must be at least 12 characters with 1 uppercase, 1 lowercase, 1 number, 1 special character, and no spaces.'
    });
  }

  if (uname === 'superadmin') {
    return res.status(400).json({ success: false, message: 'Username "superadmin" is reserved for Super Admin' });
  }

  // Check if username exists
  const existing = ADMIN_USERS.find(u => u.username && u.username.toLowerCase() === uname);
  if (existing) {
    return res.status(409).json({ success: false, message: 'Username already registered as admin' });
  }

  const salt = bcrypt.genSaltSync(10);
  const passwordHash = bcrypt.hashSync(pass, salt);
  const newStaff = {
    id: 'admin_' + Date.now(),
    username: uname,
    full_name: fname,
    email: em || null,
    password_hash: passwordHash,
    role: 'VIEWER_ADMIN', // Strict zero-power viewer
    is_active: true,
    created_at: new Date().toISOString()
  };

  ADMIN_USERS.push(newStaff);

  if (pool) {
    try {
      await pool.query(`
        INSERT INTO public.admin_users (id, username, full_name, email, password_hash, role, is_active)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        ON CONFLICT (username) DO UPDATE 
        SET full_name = EXCLUDED.full_name, email = EXCLUDED.email, password_hash = EXCLUDED.password_hash;
      `, [newStaff.id, newStaff.username, newStaff.full_name, newStaff.email, newStaff.password_hash, newStaff.role, newStaff.is_active]);
    } catch (e) {
      console.error('[DB] Error persisting new staff admin:', e.message);
    }
  }

  const token = jwt.sign({ role: 'VIEWER_ADMIN', username: newStaff.username, id: newStaff.id }, JWT_SECRET, { expiresIn: '7d' });
  res.json({
    success: true,
    message: 'Staff Admin successfully registered with Viewer (Read-Only) permissions',
    data: {
      id: newStaff.id,
      username: newStaff.username,
      name: newStaff.full_name,
      role: newStaff.role
    },
    token
  });
});

// GET /api/admin/staff (List all admin accounts for Super Admin)
app.get('/api/admin/staff', async (req, res) => {
  if (pool) {
    try {
      const q = await pool.query('SELECT id, username, full_name, email, role, is_active, created_at FROM public.admin_users ORDER BY created_at ASC;');
      const dbStaff = q.rows;
      const superAdminEntry = {
        id: 'admin_super_01',
        username: 'superadmin',
        full_name: 'Executive Super Admin',
        email: 'admin@orayve.in',
        role: 'SUPER_ADMIN',
        is_active: true,
        created_at: 'System Initialized'
      };
      const merged = [superAdminEntry, ...dbStaff.filter(s => s.username !== 'superadmin')];
      return res.json({ success: true, data: merged });
    } catch (e) {
      console.error('[DB] Error querying staff admins:', e.message);
    }
  }
  const safeList = ADMIN_USERS.map(u => ({
    id: u.id,
    username: u.username,
    full_name: u.full_name,
    email: u.email,
    role: u.role,
    is_active: u.is_active,
    created_at: u.created_at
  }));
  res.json({ success: true, data: safeList });
});

// PATCH /api/admin/staff/:id/password (Super Admin resets sub-admin password)
app.patch('/api/admin/staff/:id/password', guardSuperAdminWrite, async (req, res) => {
  const staffId = req.params.id;
  const { newPassword } = req.body;
  const np = String(newPassword || '').trim();
  const strongStaffPw =
    np.length >= 12 &&
    /[A-Z]/.test(np) &&
    /[a-z]/.test(np) &&
    /\d/.test(np) &&
    /[^A-Za-z0-9\s]/.test(np) &&
    !/\s/.test(np);
  if (!strongStaffPw) {
    return res.status(400).json({
      success: false,
      message: 'New password must be at least 12 characters with 1 uppercase, 1 lowercase, 1 number, 1 special character, and no spaces.'
    });
  }

  const staff = ADMIN_USERS.find(u => u.id === staffId);
  const hash = bcrypt.hashSync(newPassword.trim(), 10);
  if (staff) {
    staff.password_hash = hash;
  }

  if (pool) {
    try {
      await pool.query('UPDATE public.admin_users SET password_hash = $1, updated_at = NOW() WHERE id = $2;', [hash, staffId]);
    } catch (e) {
      console.error('[DB] Error updating staff password:', e.message);
    }
  }

  res.json({ success: true, message: 'Staff admin password updated successfully' });
});

// DELETE /api/admin/staff/:id (Super Admin revokes staff admin access)
app.delete('/api/admin/staff/:id', guardSuperAdminWrite, async (req, res) => {
  const staffId = req.params.id;
  if (staffId === 'admin_super_01') {
    return res.status(403).json({ success: false, message: 'Super Admin account cannot be deleted' });
  }

  ADMIN_USERS = ADMIN_USERS.filter(u => u.id !== staffId);
  if (pool) {
    try {
      await pool.query('DELETE FROM public.admin_users WHERE id = $1;', [staffId]);
    } catch (e) {
      console.error('[DB] Error deleting staff admin:', e.message);
    }
  }
  res.json({ success: true, message: 'Staff admin access revoked' });
});

// ============================================================================
// VISITOR COUNTER & REAL-TIME ANALYTICS (PERSISTENT IN NEON DB)
// ============================================================================

// In-memory fallback visitor tracking when DB pool is not configured
const MEMORY_VISITORS = {
  totalVisits: 1,
  uniqueVisitors: 1,
  sessions: new Map()
};

// POST /api/analytics/visit (Record session heartbeat / new page visit)
app.post('/api/analytics/visit', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  const { sessionId, path = '/', userAgent = '', isNewSession = false, isHeartbeat = false, userId = null, userName = null } = req.body;
  const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1';
  const ipHash = crypto.createHash('md5').update(String(ip)).digest('hex').substring(0, 16);

  let totalVisits = MEMORY_VISITORS.totalVisits;
  let uniqueVisitors = MEMORY_VISITORS.uniqueVisitors;
  let liveActiveCount = 1;

  if (pool) {
    try {
      // 1. Increment total_visits ONLY on actual visits (not 30s heartbeats or SPA view switches),
      //    and unique_visitors ONLY when isNewSession === true
      const incRes = await pool.query(`
        UPDATE public.visitor_counters
        SET total_visits = total_visits + (CASE WHEN $1 = false THEN 1 ELSE 0 END),
            unique_visitors = unique_visitors + (CASE WHEN $2 = true THEN 1 ELSE 0 END),
            updated_at = NOW()
        WHERE id = 'global_storefront'
        RETURNING total_visits, unique_visitors;
      `, [Boolean(isHeartbeat), Boolean(isNewSession)]);

      if (incRes.rows && incRes.rows.length) {
        totalVisits = Math.max(1, parseInt(incRes.rows[0].total_visits, 10) || 1);
        uniqueVisitors = Math.max(1, parseInt(incRes.rows[0].unique_visitors, 10) || 1);
      }

      // 2. Upsert visitor session
      if (sessionId) {
        await pool.query(`
          INSERT INTO public.visitor_sessions (session_id, user_id, user_name, ip_hash, user_agent, path, last_seen)
          VALUES ($1, $2, $3, $4, $5, $6, NOW())
          ON CONFLICT (session_id) DO UPDATE
          SET last_seen = NOW(), path = $6, user_name = COALESCE($3, visitor_sessions.user_name);
        `, [sessionId, userId, userName, ipHash, (userAgent || '').substring(0, 500), (path || '/').substring(0, 255)]);
      }

      // 3. Count sessions active in the last 5 minutes
      const liveRes = await pool.query(`
        SELECT COUNT(DISTINCT session_id) as live_count
        FROM public.visitor_sessions
        WHERE last_seen > NOW() - INTERVAL '5 minutes';
      `);

      if (liveRes.rows && liveRes.rows.length) {
        liveActiveCount = Math.max(1, parseInt(liveRes.rows[0].live_count, 10) || 1);
      }

      // Cleanup old sessions older than 1 day to keep DB tidy
      pool.query(`DELETE FROM public.visitor_sessions WHERE last_seen < NOW() - INTERVAL '1 day';`).catch(() => {});
    } catch (e) {
      console.error('[DB] Error recording visit:', e.message);
    }
  } else {
    if (!isHeartbeat) MEMORY_VISITORS.totalVisits += 1;
    if (isNewSession && sessionId && !MEMORY_VISITORS.sessions.has(sessionId)) {
      MEMORY_VISITORS.uniqueVisitors += 1;
    }
    if (sessionId) {
      MEMORY_VISITORS.sessions.set(sessionId, {
        session_id: sessionId,
        user_name: userName || null,
        path,
        user_agent: userAgent,
        last_seen: new Date().toISOString()
      });
    }
    const cutoff = Date.now() - 5 * 60 * 1000;
    let live = 0;
    for (const [k, s] of MEMORY_VISITORS.sessions.entries()) {
      const t = new Date(s.last_seen).getTime();
      if (t >= cutoff) live++;
      else if (Date.now() - t > 24 * 3600 * 1000) MEMORY_VISITORS.sessions.delete(k);
    }
    totalVisits = MEMORY_VISITORS.totalVisits;
    uniqueVisitors = MEMORY_VISITORS.uniqueVisitors;
    liveActiveCount = Math.max(1, live);
  }

  res.json({
    success: true,
    data: {
      totalVisits,
      uniqueVisitors,
      liveActiveCount
    }
  });
});

// GET /api/analytics/visitors (Fetch current visitor counts and live active patrons)
app.get('/api/analytics/visitors', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  let totalVisits = MEMORY_VISITORS.totalVisits;
  let uniqueVisitors = MEMORY_VISITORS.uniqueVisitors;
  let liveActiveCount = 1;
  let recentSessions = [];

  const optUser = getOptionalUser(req);
  const isAuthedAdmin = Boolean(optUser && isAdminRole(optUser.role));

  if (pool) {
    try {
      const counterRes = await pool.query('SELECT total_visits, unique_visitors FROM public.visitor_counters WHERE id = $1', ['global_storefront']);
      if (counterRes.rows && counterRes.rows.length) {
        totalVisits = Math.max(1, parseInt(counterRes.rows[0].total_visits, 10) || 1);
        uniqueVisitors = Math.max(1, parseInt(counterRes.rows[0].unique_visitors, 10) || 1);
      }

      const liveRes = await pool.query(`
        SELECT COUNT(DISTINCT session_id) as live_count
        FROM public.visitor_sessions
        WHERE last_seen > NOW() - INTERVAL '5 minutes';
      `);
      if (liveRes.rows && liveRes.rows.length) {
        liveActiveCount = Math.max(1, parseInt(liveRes.rows[0].live_count, 10) || 1);
      }

      if (isAuthedAdmin) {
        const recentRes = await pool.query(`
          SELECT session_id, user_name, path, user_agent, last_seen, created_at
          FROM public.visitor_sessions
          ORDER BY last_seen DESC
          LIMIT 25;
        `);
        if (recentRes.rows) {
          recentSessions = recentRes.rows;
        }
      }
    } catch (e) {
      console.error('[DB] Error fetching visitor stats:', e.message);
    }
  } else {
    const cutoff = Date.now() - 5 * 60 * 1000;
    const allSess = Array.from(MEMORY_VISITORS.sessions.values()).sort((a, b) => new Date(b.last_seen) - new Date(a.last_seen));
    liveActiveCount = Math.max(1, allSess.filter(s => new Date(s.last_seen).getTime() >= cutoff).length);
    recentSessions = allSess.slice(0, 25);
  }

  const isAdminCaller = isAdminRole(getOptionalUser(req)?.role);
  res.json({
    success: true,
    data: {
      totalVisits,
      uniqueVisitors,
      liveActiveCount,
      recentSessions: isAdminCaller ? recentSessions : []
    }
  });
});

// ============================================================================
// ATELIER GUESTBOOK & WEBSITE FEEDBACK SYSTEM
// ============================================================================

// POST /api/feedback (Submit website rating & point-by-point feedback with media)
app.post('/api/feedback', async (req, res) => {
  try {
    const {
      name,
      contact,
      rating,
      category = 'Overall Experience',
      feedbackPoints = [],
      feedbackText = '',
      wordCount = 0,
      mediaAttachments = [],
      deviceInfo = {},
      userId = null
    } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Please provide your name.' });
    }

    const numRating = parseInt(rating, 10);
    if (isNaN(numRating) || numRating < 1 || numRating > 5) {
      return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5 stars.' });
    }

    const safeText = String(feedbackText || '').slice(0, 15000);
    const computedWordCount = safeText.trim() ? safeText.trim().split(/\s+/).length : 0;
    if (computedWordCount > 2500) {
      return res.status(400).json({ success: false, message: 'Feedback exceeds the maximum 2,500 words limit.' });
    }
    const safeMedia = Array.isArray(mediaAttachments) ? mediaAttachments.slice(0, 5) : [];

    const feedbackId = 'fb_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);

    if (pool) {
      await pool.query(`
        INSERT INTO public.website_feedbacks (
          id, user_id, name, contact, rating, category,
          feedback_points, feedback_text, word_count,
          media_attachments, device_info, status, created_at
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'NEW', NOW())
      `, [
        feedbackId,
        userId,
        name.trim(),
        contact ? contact.trim() : null,
        numRating,
        category,
        JSON.stringify(Array.isArray(feedbackPoints) ? feedbackPoints : []),
        safeText.trim(),
        computedWordCount,
        JSON.stringify(safeMedia),
        JSON.stringify(deviceInfo || {})
      ]);
    }

    res.json({
      success: true,
      message: 'Thank you for your valuable feedback! It has been recorded into the ORAYVE Atelier Ledger.',
      data: {
        feedbackId
      }
    });
  } catch (err) {
    console.error('[Feedback] Submission error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to submit feedback. Please try again.' });
  }
});

// GET /api/admin/feedbacks (Super Admin only: full analytics, star ratings, and media)
app.get('/api/admin/feedbacks', guardSuperAdminWrite, async (req, res) => {
  try {
    let feedbacks = [];
    let totalCount = 0;
    let avgRating = 0;
    let ratingDist = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    let mediaCount = 0;

    if (pool) {
      const q = await pool.query(`
        SELECT * FROM public.website_feedbacks
        ORDER BY created_at DESC;
      `);
      feedbacks = q.rows || [];
      totalCount = feedbacks.length;

      if (totalCount > 0) {
        const sum = feedbacks.reduce((acc, f) => acc + (parseInt(f.rating, 10) || 5), 0);
        avgRating = Number((sum / totalCount).toFixed(1));

        feedbacks.forEach(f => {
          const r = parseInt(f.rating, 10);
          if (ratingDist[r] !== undefined) ratingDist[r]++;
          const media = Array.isArray(f.media_attachments) ? f.media_attachments : [];
          mediaCount += media.length;
        });
      }
    }

    res.json({
      success: true,
      data: {
        totalFeedbacks: totalCount,
        averageRating: avgRating,
        ratingDistribution: ratingDist,
        totalMediaAttachments: mediaCount,
        feedbacks
      }
    });
  } catch (err) {
    console.error('[Feedback] Admin fetch error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to retrieve feedbacks.' });
  }
});

// PUT /api/admin/feedbacks/:id/status (Super Admin status update & notes)
app.put('/api/admin/feedbacks/:id/status', guardSuperAdminWrite, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, adminNotes } = req.body;

    if (pool) {
      await pool.query(`
        UPDATE public.website_feedbacks
        SET status = COALESCE($1, status),
            admin_notes = COALESCE($2, admin_notes),
            updated_at = NOW()
        WHERE id = $3;
      `, [status, adminNotes, id]);
    }

    res.json({ success: true, message: 'Feedback updated successfully.' });
  } catch (err) {
    console.error('[Feedback] Admin update error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to update feedback status.' });
  }
});

// ============================================================================
// AI ATELIER CONCIERGE CHATBOT & USER-WISE BEHAVIOR ANALYTICS (DB-PERSISTED)
// ============================================================================
const CHATBOT_LOGS = [];
const MEMORY_USER_EVENTS = [];
const MEMORY_USER_PROFILES = new Map();

function getProfileKey(userMobile, sessionId) {
  const cleanMob = userMobile ? String(userMobile).replace(/[^0-9]/g, '').slice(-10) : '';
  if (cleanMob) return cleanMob;
  if (sessionId) return `sess:${String(sessionId).slice(0, 96)}`;
  return 'anon';
}

function pushUniqueCapped(arr = [], val, maxLen = 15) {
  if (!val) return arr;
  const filtered = arr.filter(x => x !== val);
  filtered.unshift(val);
  return filtered.slice(0, maxLen);
}

function applyEventToProfile(profile, evt) {
  const weights = {
    order: 8,
    wishlist_add: 5,
    chatbot_ask: 4,
    product_view: 3,
    search: 3,
    category_view: 2,
    wishlist_remove: 0
  };
  const w = weights[evt.eventType] ?? 1;

  if (evt.userName && (!profile.user_name || profile.user_name === 'Guest Patron')) {
    profile.user_name = evt.userName;
  }
  if (evt.userMobile) {
    profile.user_mobile = evt.userMobile;
  }

  profile.category_scores = profile.category_scores || {};
  profile.color_scores = profile.color_scores || {};
  profile.recent_searches = Array.isArray(profile.recent_searches) ? profile.recent_searches : [];
  profile.viewed_product_ids = Array.isArray(profile.viewed_product_ids) ? profile.viewed_product_ids : [];
  profile.wishlisted_product_ids = Array.isArray(profile.wishlisted_product_ids) ? profile.wishlisted_product_ids : [];
  profile.ordered_product_ids = Array.isArray(profile.ordered_product_ids) ? profile.ordered_product_ids : [];
  profile.recent_queries = Array.isArray(profile.recent_queries) ? profile.recent_queries : [];

  if (evt.category && w > 0) {
    profile.category_scores[evt.category] = Number((Number(profile.category_scores[evt.category] || 0) + w).toFixed(2));
  }
  if (evt.color && w > 0) {
    profile.color_scores[evt.color] = Number((Number(profile.color_scores[evt.color] || 0) + w).toFixed(2));
  }

  if (evt.eventType === 'search' && evt.queryText) {
    profile.recent_searches = pushUniqueCapped(profile.recent_searches, evt.queryText, 15);
    profile.search_count = (profile.search_count || 0) + 1;
    // Infer category affinity from matching catalog items for search query
    const matched = PRODUCTS.filter(p => scoreProductMatch(p, evt.queryText) > 0).slice(0, 5);
    matched.forEach(m => {
      if (m.cat) profile.category_scores[m.cat] = Number((Number(profile.category_scores[m.cat] || 0) + 1.5).toFixed(2));
    });
  } else if (evt.eventType === 'product_view' && evt.productId) {
    profile.viewed_product_ids = pushUniqueCapped(profile.viewed_product_ids, evt.productId, 30);
    profile.view_count = (profile.view_count || 0) + 1;
  } else if (evt.eventType === 'category_view') {
    profile.view_count = (profile.view_count || 0) + 1;
  } else if (evt.eventType === 'wishlist_add' && evt.productId) {
    profile.wishlisted_product_ids = pushUniqueCapped(profile.wishlisted_product_ids, evt.productId, 40);
    profile.wishlist_count = (profile.wishlist_count || 0) + 1;
  } else if (evt.eventType === 'wishlist_remove' && evt.productId) {
    profile.wishlisted_product_ids = profile.wishlisted_product_ids.filter(id => id !== evt.productId);
  } else if (evt.eventType === 'order' && evt.productId) {
    profile.ordered_product_ids = pushUniqueCapped(profile.ordered_product_ids, evt.productId, 40);
    profile.order_count = (profile.order_count || 0) + 1;
  } else if (evt.eventType === 'chatbot_ask' && evt.queryText) {
    profile.recent_queries = pushUniqueCapped(profile.recent_queries, evt.queryText, 15);
    profile.chat_count = (profile.chat_count || 0) + 1;
  }

  const priceNum = Number(evt.price || 0);
  if (priceNum > 0) {
    const prevMin = Number(profile.avg_price_min || 0);
    const prevMax = Number(profile.avg_price_max || 0);
    profile.avg_price_min = prevMin > 0 ? Math.min(prevMin, priceNum) : Math.round(priceNum * 0.75);
    profile.avg_price_max = prevMax > 0 ? Math.max(prevMax, priceNum) : Math.round(priceNum * 1.25);
  }

  profile.total_events = (profile.total_events || 0) + 1;
  profile.last_active_at = new Date().toISOString();
  profile.updated_at = new Date().toISOString();
  return profile;
}

async function recordUserBehaviorEvent(rawEvt = {}) {
  const cleanMob = rawEvt.userMobile ? String(rawEvt.userMobile).replace(/[^0-9]/g, '').slice(-10) : null;
  const sessionId = rawEvt.sessionId ? String(rawEvt.sessionId).slice(0, 120) : 'anon';
  const profileKey = getProfileKey(cleanMob, sessionId);
  const eventType = String(rawEvt.eventType || 'view').slice(0, 32);

  let prod = null;
  if (rawEvt.productId) {
    prod = PRODUCTS.find(p => p.id === rawEvt.productId) || null;
  }

  const evt = {
    eventId: 'evt_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
    userMobile: cleanMob || null,
    userName: rawEvt.userName ? String(rawEvt.userName).slice(0, 120) : (cleanMob ? `Patron ${cleanMob.slice(-4)}` : 'Guest Patron'),
    sessionId,
    eventType,
    productId: rawEvt.productId || prod?.id || null,
    productTitle: rawEvt.productTitle || prod?.title || null,
    category: rawEvt.category || prod?.cat || null,
    color: rawEvt.color || prod?.v?.[0]?.color || null,
    price: rawEvt.price ?? prod?.p ?? null,
    queryText: rawEvt.queryText ? String(rawEvt.queryText).slice(0, 400) : null,
    metadata: rawEvt.metadata || {},
    deviceType: rawEvt.deviceType || 'Desktop',
    createdAt: new Date().toISOString()
  };

  MEMORY_USER_EVENTS.unshift(evt);
  if (MEMORY_USER_EVENTS.length > 1000) MEMORY_USER_EVENTS.length = 1000;

  let memProf = MEMORY_USER_PROFILES.get(profileKey) || {
    profile_key: profileKey,
    user_mobile: cleanMob || null,
    user_name: evt.userName,
    category_scores: {},
    color_scores: {},
    recent_searches: [],
    viewed_product_ids: [],
    wishlisted_product_ids: [],
    ordered_product_ids: [],
    recent_queries: [],
    avg_price_min: 0,
    avg_price_max: 0,
    total_events: 0,
    search_count: 0,
    view_count: 0,
    wishlist_count: 0,
    order_count: 0,
    chat_count: 0
  };
  memProf = applyEventToProfile(memProf, evt);
  MEMORY_USER_PROFILES.set(profileKey, memProf);

  if (pool) {
    pool.query(`
      INSERT INTO public.user_behavior_events (
        event_id, user_mobile, user_name, session_id, event_type,
        product_id, product_title, category, color, price, query_text, metadata, device_type
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13);
    `, [
      evt.eventId, evt.userMobile, evt.userName, evt.sessionId, evt.eventType,
      evt.productId, evt.productTitle, evt.category, evt.color, evt.price, evt.queryText,
      JSON.stringify(evt.metadata || {}), evt.deviceType
    ]).catch(e => console.warn('[BehaviorEvent DB]:', e.message));

    try {
      const existing = await pool.query(`SELECT * FROM public.user_preference_profiles WHERE profile_key = $1`, [profileKey]);
      let dbProf = existing.rows[0] || {
        profile_key: profileKey,
        user_mobile: cleanMob || null,
        user_name: evt.userName,
        category_scores: {},
        color_scores: {},
        recent_searches: [],
        viewed_product_ids: [],
        wishlisted_product_ids: [],
        ordered_product_ids: [],
        recent_queries: [],
        avg_price_min: 0,
        avg_price_max: 0,
        total_events: 0,
        search_count: 0,
        view_count: 0,
        wishlist_count: 0,
        order_count: 0,
        chat_count: 0
      };
      dbProf = applyEventToProfile(dbProf, evt);
      await pool.query(`
        INSERT INTO public.user_preference_profiles (
          profile_key, user_mobile, user_name, category_scores, color_scores,
          recent_searches, viewed_product_ids, wishlisted_product_ids, ordered_product_ids, recent_queries,
          avg_price_min, avg_price_max, total_events, search_count, view_count, wishlist_count, order_count, chat_count,
          last_active_at, updated_at
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,NOW(),NOW())
        ON CONFLICT (profile_key) DO UPDATE SET
          user_mobile = COALESCE(EXCLUDED.user_mobile, public.user_preference_profiles.user_mobile),
          user_name = COALESCE(NULLIF(EXCLUDED.user_name, 'Guest Patron'), public.user_preference_profiles.user_name),
          category_scores = EXCLUDED.category_scores,
          color_scores = EXCLUDED.color_scores,
          recent_searches = EXCLUDED.recent_searches,
          viewed_product_ids = EXCLUDED.viewed_product_ids,
          wishlisted_product_ids = EXCLUDED.wishlisted_product_ids,
          ordered_product_ids = EXCLUDED.ordered_product_ids,
          recent_queries = EXCLUDED.recent_queries,
          avg_price_min = EXCLUDED.avg_price_min,
          avg_price_max = EXCLUDED.avg_price_max,
          total_events = EXCLUDED.total_events,
          search_count = EXCLUDED.search_count,
          view_count = EXCLUDED.view_count,
          wishlist_count = EXCLUDED.wishlist_count,
          order_count = EXCLUDED.order_count,
          chat_count = EXCLUDED.chat_count,
          last_active_at = NOW(),
          updated_at = NOW();
      `, [
        profileKey, dbProf.user_mobile, dbProf.user_name,
        JSON.stringify(dbProf.category_scores || {}),
        JSON.stringify(dbProf.color_scores || {}),
        JSON.stringify(dbProf.recent_searches || []),
        JSON.stringify(dbProf.viewed_product_ids || []),
        JSON.stringify(dbProf.wishlisted_product_ids || []),
        JSON.stringify(dbProf.ordered_product_ids || []),
        JSON.stringify(dbProf.recent_queries || []),
        Number(dbProf.avg_price_min || 0),
        Number(dbProf.avg_price_max || 0),
        Number(dbProf.total_events || 0),
        Number(dbProf.search_count || 0),
        Number(dbProf.view_count || 0),
        Number(dbProf.wishlist_count || 0),
        Number(dbProf.order_count || 0),
        Number(dbProf.chat_count || 0)
      ]);
    } catch (e) {
      console.warn('[UserProfile DB upsert]:', e.message);
    }
  }
  return memProf;
}

function buildPersonalizedRecommendations(profile, limit = 10) {
  const catScores = profile?.category_scores || {};
  const colorScores = profile?.color_scores || {};
  const recentSearches = Array.isArray(profile?.recent_searches) ? profile.recent_searches : [];
  const viewedIds = Array.isArray(profile?.viewed_product_ids) ? profile.viewed_product_ids : [];
  const wishIds = Array.isArray(profile?.wishlisted_product_ids) ? profile.wishlisted_product_ids : [];
  const orderedIds = Array.isArray(profile?.ordered_product_ids) ? profile.ordered_product_ids : [];
  const recentQueries = Array.isArray(profile?.recent_queries) ? profile.recent_queries : [];

  const hasSignals =
    Object.keys(catScores).length > 0 ||
    recentSearches.length > 0 ||
    viewedIds.length > 0 ||
    wishIds.length > 0 ||
    orderedIds.length > 0 ||
    recentQueries.length > 0;

  if (!hasSignals) {
    // Curated Kanpur signature fallback when user has no prior signals yet
    const curated = PRODUCTS.slice(0, limit).map(p => ({
      ...p,
      recommendationReason: 'Kanpur Signature Curated'
    }));
    return { personalized: false, products: curated, topCategories: [], topColors: [] };
  }

  const topCategories = Object.entries(catScores).sort((a, b) => b[1] - a[1]).map(x => x[0]).slice(0, 3);
  const topColors = Object.entries(colorScores).sort((a, b) => b[1] - a[1]).map(x => x[0]).slice(0, 3);
  const pMin = Number(profile?.avg_price_min || 0);
  const pMax = Number(profile?.avg_price_max || 0);

  const scored = PRODUCTS.map(p => {
    let score = 0;
    let reason = 'Curated for your style';

    const catScore = Number(catScores[p.cat] || 0);
    if (catScore > 0) {
      score += catScore * 5;
      reason = `Based on your ${p.cat} interest`;
    }

    const colorMatch = (p.v || []).find(v => colorScores[v.color] > 0);
    if (colorMatch) {
      score += Number(colorScores[colorMatch.color] || 0) * 4;
      if (catScore <= 0) reason = `Matches your ${colorMatch.color} preference`;
    }

    for (const sTerm of recentSearches.slice(0, 5)) {
      if (scoreProductMatch(p, sTerm) > 0) {
        score += 18;
        reason = `Matches your search "${sTerm}"`;
        break;
      }
    }

    for (const qTerm of recentQueries.slice(0, 4)) {
      if (scoreProductMatch(p, qTerm) > 0) {
        score += 14;
        reason = 'From your AI Concierge chat';
        break;
      }
    }

    if (wishIds.includes(p.id)) {
      score += 22;
      reason = 'In your Wishlist';
    } else if (viewedIds.includes(p.id)) {
      score += 10;
      reason = 'Recently viewed by you';
    }

    if (orderedIds.includes(p.id)) {
      score += 6;
    }

    if (pMin > 0 && pMax > 0 && p.p >= pMin * 0.7 && p.p <= pMax * 1.3) {
      score += 5;
    }

    return { product: p, score, reason };
  });

  scored.sort((a, b) => b.score - a.score);
  const topProducts = scored
    .filter(x => x.score > 0)
    .slice(0, limit)
    .map(x => ({ ...x.product, recommendationReason: x.reason, matchScore: x.score }));

  // Pad if fewer than limit
  if (topProducts.length < limit) {
    const usedIds = new Set(topProducts.map(x => x.id));
    for (const p of PRODUCTS) {
      if (!usedIds.has(p.id)) {
        topProducts.push({ ...p, recommendationReason: 'Kanpur Atelier Pick', matchScore: 1 });
        usedIds.add(p.id);
        if (topProducts.length >= limit) break;
      }
    }
  }

  return { personalized: true, products: topProducts, topCategories, topColors };
}

// POST /api/analytics/track (Track search, product_view, category_view, wishlist_add/remove, order)
app.post('/api/analytics/track', async (req, res) => {
  const authed = getOptionalUser(req);
  const safeBody = { ...(req.body || {}), userMobile: authed?.mobile || null };
  const prof = await recordUserBehaviorEvent(safeBody);
  res.json({ success: true, data: { totalEvents: prof.total_events || 0 } });
});

// GET /api/recommendations (Personalized "Suggested for You" products)
app.get('/api/recommendations', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  const authed = getOptionalUser(req);
  const cleanMob = authed?.mobile ? String(authed.mobile).replace(/[^0-9]/g, '').slice(-10) : '';
  const sessionId = req.query.sessionId ? String(req.query.sessionId).slice(0, 120) : '';
  const limit = Math.min(20, Math.max(4, parseInt(req.query.limit) || 10));

  let profile = null;
  if (pool && (cleanMob || sessionId)) {
    try {
      const keys = [];
      if (cleanMob) keys.push(cleanMob);
      if (sessionId) keys.push(`sess:${sessionId}`);
      const q = await pool.query(
        `SELECT * FROM public.user_preference_profiles WHERE profile_key = ANY($1::varchar[]) ORDER BY last_active_at DESC LIMIT 2`,
        [keys]
      );
      if (q.rows && q.rows.length > 0) {
        profile = q.rows.find(r => r.profile_key === cleanMob) || q.rows[0];
      }
    } catch (e) {
      console.warn('[Recommendations DB]:', e.message);
    }
  }
  if (!profile) {
    profile = (cleanMob && MEMORY_USER_PROFILES.get(cleanMob)) || (sessionId && MEMORY_USER_PROFILES.get(`sess:${sessionId}`)) || null;
  }

  // Enrich logged-in user with existing orders/wishlist if profile is sparse
  if (cleanMob) {
    const userOrders = ORDERS.filter(o => String(o.mobile || '').replace(/[^0-9]/g, '').slice(-10) === cleanMob);
    if (userOrders.length > 0) {
      profile = profile || { category_scores: {}, color_scores: {}, ordered_product_ids: [] };
      profile.category_scores = { ...(profile.category_scores || {}) };
      profile.ordered_product_ids = [...(profile.ordered_product_ids || [])];
      userOrders.forEach(ord => {
        (ord.items || []).forEach(it => {
          const prod = PRODUCTS.find(p => p.id === it.pid || p.title === it.title);
          if (prod) {
            profile.category_scores[prod.cat] = Math.max(Number(profile.category_scores[prod.cat] || 0), 8);
            if (!profile.ordered_product_ids.includes(prod.id)) profile.ordered_product_ids.push(prod.id);
          }
        });
      });
    }
  }

  const result = buildPersonalizedRecommendations(profile, limit);
  res.json({
    success: true,
    data: {
      personalized: result.personalized,
      topCategories: result.topCategories,
      topColors: result.topColors,
      recentSearches: profile?.recent_searches || [],
      products: result.products
    }
  });
});

function detectConsumerSentiment(text = '') {
  const q = text.toLowerCase();
  if (/(thank|love|amazing|great|awesome|perfect|beautiful|good|nice|happy|best|excellent|kanpur)/i.test(q)) {
    return 'positive';
  }
  if (/(bad|issue|problem|wrong|delay|late|slow|broken|fail|error|worst|not working|refund|cancel|angry)/i.test(q)) {
    return 'frustrated';
  }
  if (/(\?|show|find|under|below|above|between|price|color|colour|available|stock|how|what|which|status|check|verify|wallet|points|coupon|discount)/i.test(q)) {
    return 'curious';
  }
  return 'neutral';
}

app.post('/api/chatbot/ask', async (req, res) => {
  const { message = '', sessionId = '', userName = null, deviceType = 'Desktop' } = req.body;
  const raw = String(message || '').trim().slice(0, 500);
  if (!raw) {
    return res.status(400).json({ success: false, message: 'Message is required' });
  }

  const authedUser = getOptionalUser(req);
  const q = raw.toLowerCase();
  const sentiment = detectConsumerSentiment(raw);
  // Only expose personal wallet/order data if caller presents a valid signed JWT
  const cleanMob = authedUser?.mobile ? String(authedUser.mobile).replace(/[^0-9]/g, '').slice(-10) : '';

  let intent = 'general';
  let reply = '';
  let matchedProducts = [];
  let actions = [];
  let quickReplies = [
    'Leather wallets under ₹1,500',
    'Available coupons & offers',
    'Check my Aura wallet',
    'Track my latest order'
  ];

  // Pre-parse product shopping signals (price ceiling, color, category) so product queries never collide with wallet/heritage
  const underMatch = q.match(/(?:under|below|less than|upto|up to|<)\s*₹?\s*([\d,]{3,8})/i);
  const maxPrice = underMatch ? parseInt(underMatch[1].replace(/,/g, ''), 10) : null;
  const knownColors = ['black', 'pitch black', 'cognac', 'tan', 'brown', 'espresso', 'oxblood', 'navy', 'emerald', 'gold', 'silver', 'rose', 'champagne', 'olive', 'burgundy', 'charcoal'];
  const matchedColor = knownColors.find(c => q.includes(c)) || null;
  const matchedCatObj = CATEGORIES.find(c => {
    const cl = c.name.toLowerCase();
    return q.includes(cl) || cl.split(/[\s&']+/).some(w => w.length >= 4 && q.includes(w.replace(/s$/, '')));
  });

  // 1. Warranty validation check
  const wrtMatch = raw.match(/\b(ORV-[A-Z0-9-]+)\b/i);
  if (wrtMatch || /(warranty|authentic|serial|certificate)/i.test(q)) {
    intent = 'warranty_check';
    if (wrtMatch) {
      const code = wrtMatch[1].toUpperCase();
      const prod = PRODUCTS.find(p => String(p.warrantyCode || '').toUpperCase() === code);
      if (prod) {
        reply = `Valid ORAYVE Warranty Code (${code})! Authentic Kanpur-curated piece: "${prod.title}" (${prod.cat}), 1-Year Atelier Warranty Active.`;
        matchedProducts = [{
          id: prod.id,
          title: prod.title,
          cat: prod.cat,
          price: prod.v?.[0]?.price || 999,
          mrp: prod.v?.[0]?.mrp || 1499,
          color: prod.v?.[0]?.color || 'Signature',
          photo: prod.v?.[0]?.photo || (prod.imgs && prod.imgs[0]) || '',
          warrantyCode: prod.warrantyCode
        }];
        actions.push({ label: `Inspect ${prod.title.slice(0, 22)}`, type: 'OPEN_PRODUCT', pid: prod.id });
      } else {
        reply = `Wrong warranty code: "${code}" was not found in the ORAYVE Kanpur Atelier registry. Please double-check the code printed on your Warranty Card.`;
      }
    } else {
      reply = 'You can verify any ORAYVE product by pasting its Warranty Code (e.g. ORV-WRT-...) right here, or open My Orders → Authenticity & Warranty.';
      actions.push({ label: 'Open My Orders & Warranty', type: 'OPEN_VIEW', view: 'orders' });
    }
  }
  // 2. Order status / tracking
  else if (/(order|track|delivery|ship|dispatch|status|ord-)/i.test(q)) {
    intent = 'order_status';
    const ordMatch = raw.match(/\b(ORD-\d{4}-\d+)\b/i);
    let userOrders = [];
    if (ordMatch) {
      const found = ORDERS.find(o => o.id.toUpperCase() === ordMatch[1].toUpperCase());
      if (found) userOrders = [found];
    } else if (cleanMob) {
      userOrders = ORDERS.filter(o => (o.mobile || o.addr?.phone || '').replace(/[^0-9]/g, '').slice(-10) === cleanMob);
    }

    const STATUS_NAMES = ['Order Placed', 'Packed at Atelier', 'Shipped & Out for Delivery', 'Delivered', 'Cancel Requested', 'Refund Initiated', 'Return Requested', 'Pickup Scheduled', 'Return Refunded', 'Replacement Requested', 'Replacement Pickup', 'Replacement Delivered', 'Completed'];
    if (userOrders.length > 0) {
      const latest = userOrders[0];
      const stName = STATUS_NAMES[latest.status] || 'In Progress';
      reply = `Your latest order #${latest.id} (₹${Number(latest.total || 0).toLocaleString('en-IN')}) is currently "${stName}". You can open the live Visual Transit Map or view your order history below.`;
      actions.push({ label: `Track #${latest.id} Transit Map`, type: 'OPEN_TRANSIT', orderId: latest.id });
      actions.push({ label: 'Open My Orders', type: 'OPEN_VIEW', view: 'orders' });
    } else if (!cleanMob && !ordMatch) {
      reply = 'Sign in to check your live order status automatically, or share your Order ID (like ORD-2026-...) right here!';
      actions.push({ label: 'Sign In / View Orders', type: 'OPEN_VIEW', view: 'orders' });
    } else {
      reply = 'No orders found for your account yet. Explore our Kanpur-crafted leather collections and enjoy instant express delivery!';
      actions.push({ label: 'Explore Collections', type: 'OPEN_VIEW', view: 'store' });
    }
  }
  // 3. Wallet balance / Aura points (explicit wallet/aura/balance/passbook queries without price/color shopping filters)
  else if (/(aura|points|passbook|balance|credit|debit|\bmy wallet\b|\bwallet status\b)/i.test(q) && !maxPrice && !matchedColor) {
    intent = 'wallet_status';
    if (cleanMob) {
      const u = USERS.find(x => (x.mobile || '').replace(/[^0-9]/g, '').slice(-10) === cleanMob);
      let pts = u && u.points !== undefined ? u.points : 500;
      if (pool) {
        try {
          const wq = await pool.query('SELECT balance_points FROM public.user_wallets WHERE user_mobile = $1', [cleanMob]);
          if (wq.rows.length > 0) pts = parseInt(wq.rows[0].balance_points, 10);
        } catch {}
      }
      reply = `Your ORAYVE Aura Wallet balance is ${pts.toLocaleString('en-IN')} Pts (worth ₹${pts.toLocaleString('en-IN')}, redeemable at 1 Pt = ₹1 across all Kanpur collections).`;
      actions.push({ label: 'Open Aura Passbook', type: 'OPEN_PASSBOOK' });
    } else {
      reply = 'Every ORAYVE member receives 500 Aura Welcome Points (₹500 value) on sign-up! Sign in to view your live Aura Passbook and credit/debit history.';
      actions.push({ label: 'Sign In to Check Wallet', type: 'OPEN_AUTH' });
    }
  }
  // 4. Coupons & discounts
  else if (/(coupon|promo|voucher|discount|offer)/i.test(q)) {
    intent = 'coupon_inquiry';
    const active = COUPONS.filter(c => c.on);
    if (active.length > 0) {
      const listStr = active.map(c => `${c.code} (${c.type === 'P' ? `${c.val}% OFF` : `₹${c.val} FLAT OFF`} on min ₹${c.min})`).join(' · ');
      reply = `Active ORAYVE Vouchers: ${listStr}. You can apply any of these in 1 click inside your Bag!`;
    } else {
      reply = 'Explore our curated Kanpur leather accessories and pair 3 pieces with our AI Stylist for 15% OFF!';
    }
    actions.push({ label: 'Go to Bag & Coupons', type: 'OPEN_VIEW', view: 'cart' });
    actions.push({ label: 'Open AI Stylist (15% OFF)', type: 'OPEN_STYLIST' });
  }
  // 5. Kanpur Heritage & Brand Story (only when not filtering by price, color, or category)
  else if (/(kanpur|craftsmanship|craft|artisan|origin|made in|tannery|brand)/i.test(q) && !maxPrice && !matchedColor && !matchedCatObj) {
    intent = 'heritage_info';
    reply = 'ORAYVE is proudly rooted in Kanpur — India’s historic, world-famous Leather Capital. Every wallet, belt, handbag, and travel piece is crafted from Grade A1 full-grain leather curated from Kanpur’s finest master tanneries and finished with cryptographic authenticity seals.';
    actions.push({ label: 'Browse Leather Wallets', type: 'FILTER_CATEGORY', cat: 'Wallets' });
    actions.push({ label: "Browse Men's Belts", type: 'FILTER_CATEGORY', cat: "Men's Belts" });
  }
  // 6. Dynamic Product, Category, Price Range & Color Availability Search
  else {
    if (maxPrice || matchedColor) intent = 'price_color_search';
    else if (matchedCatObj) intent = 'product_search';

    let results = [...PRODUCTS];
    if (matchedCatObj) {
      results = results.filter(p => p.cat === matchedCatObj.name);
    }
    if (matchedColor) {
      results = results.filter(p => (p.v || []).some(v => v.color.toLowerCase().includes(matchedColor)));
    }
    if (maxPrice) {
      results = results.filter(p => (p.v || []).some(v => v.price <= maxPrice));
    }

    // Score remaining text relevance if no strict filter or to rank matches
    if (!matchedCatObj && !matchedColor && !maxPrice) {
      const scored = results.map(p => ({ p, score: scoreProductMatch(p, raw) })).filter(x => x.score > 0).sort((a, b) => b.score - a.score);
      if (scored.length > 0) {
        intent = 'product_search';
        results = scored.map(x => x.p);
      } else {
        results = [];
      }
    }

    if (results.length > 0) {
      matchedProducts = results.slice(0, 4).map(p => {
        const bestVar = (matchedColor ? p.v.find(v => v.color.toLowerCase().includes(matchedColor)) : null) || p.v[0] || {};
        const colorsAvail = (p.v || []).filter(v => (v.stock || 0) > 0).map(v => v.color);
        return {
          id: p.id,
          title: p.title,
          cat: p.cat,
          price: bestVar.price || 999,
          mrp: bestVar.mrp || 1499,
          color: bestVar.color || 'Signature',
          colorsAvailable: colorsAvail,
          inStock: colorsAvail.length > 0,
          photo: bestVar.photo || (p.imgs && p.imgs[0]) || '',
          warrantyCode: p.warrantyCode
        };
      });

      const filterSummary = [
        matchedCatObj?.name,
        matchedColor ? `in ${matchedColor}` : null,
        maxPrice ? `under ₹${maxPrice.toLocaleString('en-IN')}` : null
      ].filter(Boolean).join(' ');

      reply = `Found ${results.length} Kanpur-curated ${filterSummary || 'matching'} piece${results.length > 1 ? 's' : ''}. Tap any product below to inspect colors, stock & warranty, or apply this filter to the storefront!`;
      if (matchedCatObj) {
        actions.push({ label: `View All ${matchedCatObj.name}`, type: 'FILTER_CATEGORY', cat: matchedCatObj.name });
      } else {
        actions.push({ label: `Show Results in Store`, type: 'SEARCH_QUERY', query: raw });
      }
    } else {
      reply = `I'm the ORAYVE Kanpur Atelier Concierge! Ask me about any of our ${PRODUCTS.length} pieces across ${CATEGORIES.length} collections (e.g., "Wallets under ₹1,500", "Black handbags", "Track my order", "My Aura wallet", or paste a Warranty Code).`;
      actions.push({ label: 'Browse All Collections', type: 'OPEN_VIEW', view: 'store' });
    }
  }

  const interactionId = 'chat_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
  const logRecord = {
    interaction_id: interactionId,
    session_id: sessionId || 'anon',
    user_mobile: cleanMob || null,
    user_name: userName || 'Guest Patron',
    user_message: raw,
    bot_reply: reply,
    detected_intent: intent,
    sentiment,
    matched_products_count: matchedProducts.length,
    action_taken: actions[0]?.type || null,
    device_type: deviceType || 'Desktop',
    created_at: new Date().toISOString()
  };

  CHATBOT_LOGS.unshift(logRecord);
  if (CHATBOT_LOGS.length > 300) CHATBOT_LOGS.length = 300;

  if (pool) {
    pool.query(`
      INSERT INTO public.chatbot_interactions (
        interaction_id, session_id, user_mobile, user_name, user_message,
        bot_reply, detected_intent, sentiment, matched_products_count, action_taken, device_type
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11);
    `, [
      logRecord.interaction_id,
      logRecord.session_id,
      logRecord.user_mobile,
      logRecord.user_name,
      logRecord.user_message,
      logRecord.bot_reply,
      logRecord.detected_intent,
      logRecord.sentiment,
      logRecord.matched_products_count,
      logRecord.action_taken,
      logRecord.device_type
    ]).catch(e => console.error('[Chatbot DB insert error]:', e.message));
  }

  // Track AI question into user-wise behavior profile
  recordUserBehaviorEvent({
    userMobile: cleanMob || null,
    userName: userName || 'Guest Patron',
    sessionId: sessionId || 'anon',
    eventType: 'chatbot_ask',
    productId: matchedProducts[0]?.id || null,
    category: matchedProducts[0]?.cat || null,
    price: matchedProducts[0]?.p || null,
    queryText: raw,
    metadata: { intent, sentiment },
    deviceType: deviceType || 'Desktop'
  }).catch(() => {});

  res.json({
    success: true,
    data: {
      interactionId,
      reply,
      intent,
      sentiment,
      matchedProducts,
      actions,
      quickReplies
    }
  });
});

// GET /api/admin/chatbot/analytics (Super Admin & Viewer Admin AI Bot & User-Wise Behavior Statistics)
app.get('/api/admin/chatbot/analytics', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  let logs = [...CHATBOT_LOGS];
  let rawProfiles = Array.from(MEMORY_USER_PROFILES.values());

  if (pool) {
    try {
      const q = await pool.query(`
        SELECT interaction_id, session_id, user_mobile, user_name, user_message,
               bot_reply, detected_intent, sentiment, matched_products_count, action_taken, device_type, created_at
        FROM public.chatbot_interactions
        ORDER BY created_at DESC
        LIMIT 250;
      `);
      if (q.rows) logs = q.rows;

      const pq = await pool.query(`
        SELECT * FROM public.user_preference_profiles
        ORDER BY last_active_at DESC
        LIMIT 100;
      `);
      if (pq.rows && pq.rows.length > 0) {
        rawProfiles = pq.rows;
      }
    } catch (e) {
      console.error('[Chatbot Admin Analytics DB error]:', e.message);
    }
  }

  const totalQueries = logs.length;
  const uniqueSessions = new Set(logs.map(l => l.session_id).filter(Boolean)).size;
  const mobileCount = logs.filter(l => String(l.device_type || '').toLowerCase().includes('mobile')).length;
  const desktopCount = Math.max(0, totalQueries - mobileCount);

  const sentimentBreakdown = { positive: 0, curious: 0, neutral: 0, frustrated: 0 };
  const intentBreakdown = {};
  logs.forEach(l => {
    const s = l.sentiment || 'neutral';
    sentimentBreakdown[s] = (sentimentBreakdown[s] || 0) + 1;
    const it = l.detected_intent || 'general';
    intentBreakdown[it] = (intentBreakdown[it] || 0) + 1;
  });

  // Resolve product titles for user-wise profile intelligence
  const prodById = new Map(PRODUCTS.map(p => [p.id, p]));
  const userProfiles = rawProfiles.map(prof => {
    const catScores = prof.category_scores || {};
    const colorScores = prof.color_scores || {};
    const topCategories = Object.entries(catScores)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([name, score]) => ({ name, score }));
    const topColors = Object.entries(colorScores)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([name, score]) => ({ name, score }));
    const resolveList = (ids = []) =>
      (Array.isArray(ids) ? ids : []).slice(0, 8).map(id => {
        const p = prodById.get(id);
        return p ? { id: p.id, title: p.title, cat: p.cat, price: p.p } : { id, title: id, cat: '', price: 0 };
      });
    const recs = buildPersonalizedRecommendations(prof, 4);
    return {
      profileKey: prof.profile_key,
      userMobile: prof.user_mobile || null,
      userName: prof.user_name || (prof.user_mobile ? `Patron ${String(prof.user_mobile).slice(-4)}` : 'Guest Session'),
      totalEvents: Number(prof.total_events || 0),
      searchCount: Number(prof.search_count || 0),
      viewCount: Number(prof.view_count || 0),
      wishlistCount: Number(prof.wishlist_count || 0),
      orderCount: Number(prof.order_count || 0),
      chatCount: Number(prof.chat_count || 0),
      topCategories,
      topColors,
      recentSearches: Array.isArray(prof.recent_searches) ? prof.recent_searches.slice(0, 8) : [],
      recentQueries: Array.isArray(prof.recent_queries) ? prof.recent_queries.slice(0, 8) : [],
      viewedProducts: resolveList(prof.viewed_product_ids),
      wishlistedProducts: resolveList(prof.wishlisted_product_ids),
      orderedProducts: resolveList(prof.ordered_product_ids),
      recommendedSample: recs.products.slice(0, 3).map(p => ({ id: p.id, title: p.title, cat: p.cat, price: p.p })),
      lastActiveAt: prof.last_active_at || prof.updated_at
    };
  });

  const behaviorSummary = {
    trackedUsersCount: userProfiles.length,
    totalTrackedEvents: userProfiles.reduce((s, u) => s + u.totalEvents, 0),
    totalSearches: userProfiles.reduce((s, u) => s + u.searchCount, 0),
    totalProductViews: userProfiles.reduce((s, u) => s + u.viewCount, 0),
    totalWishlistSignals: userProfiles.reduce((s, u) => s + u.wishlistCount, 0),
    totalOrderSignals: userProfiles.reduce((s, u) => s + u.orderCount, 0)
  };

  res.json({
    success: true,
    data: {
      totalQueries,
      uniqueSessions,
      mobileCount,
      desktopCount,
      sentimentBreakdown,
      intentBreakdown,
      interactions: logs,
      behaviorSummary,
      userProfiles
    }
  });
});

// GET /api/admin/analytics
app.get('/api/admin/analytics', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  let revenue = ORDERS.reduce((s, o) => s + (Number(o.total) || 0), 0);
  let totalOrders = ORDERS.length;
  let totalUnitsSold = ORDERS.reduce((s, o) => {
    return s + (o.items || []).reduce((is, it) => is + Number(it.qty || it.q || 1), 0);
  }, 0);
  const categorySales = {};

  if (pool) {
    try {
      const qAgg = await pool.query(`
        SELECT COUNT(*)::int as cnt, COALESCE(SUM(final_amount), 0) as rev
        FROM public.orders
        WHERE COALESCE(order_status, 0) != -1;
      `);
      if (qAgg.rows && qAgg.rows.length) {
        totalOrders = Number(qAgg.rows[0].cnt || 0);
        revenue = Math.round(Number(qAgg.rows[0].rev || 0));
      }

      const qSold = await pool.query('SELECT COALESCE(SUM(quantity), 0)::int as total FROM public.order_items;');
      if (qSold.rows && qSold.rows.length) {
        totalUnitsSold = parseInt(qSold.rows[0].total, 10) || 0;
      }

      const qCats = await pool.query(`
        SELECT COALESCE(category_name, 'Accessories') as cat,
               COALESCE(SUM(quantity), 0)::int as units,
               COALESCE(SUM(unit_price * quantity), 0) as rev
        FROM public.order_items
        GROUP BY COALESCE(category_name, 'Accessories');
      `);
      if (qCats.rows && qCats.rows.length) {
        qCats.rows.forEach(r => {
          categorySales[r.cat] = { units: Number(r.units || 0), revenue: Math.round(Number(r.rev || 0)) };
        });
      }
    } catch (e) {
      console.error('[DB] Error querying real admin analytics:', e.message);
    }
  }

  if (Object.keys(categorySales).length === 0) {
    ORDERS.forEach(o => {
      (o.items || []).forEach(it => {
        const cat = it.cat || 'Accessories';
        const c = categorySales[cat] || (categorySales[cat] = { units: 0, revenue: 0 });
        const q = Number(it.qty || it.q || 1);
        const pr = Number(it.price || 0);
        c.units += q;
        c.revenue += pr * q;
      });
    });
  }

  const avgOrderValue = totalOrders > 0 ? Math.round(revenue / totalOrders) : 0;
  const lowStock = PRODUCTS.flatMap(p => (p.v || []).filter(v => (v.stock || 0) <= 10).map(v => ({
    product: p.title,
    color: v.color,
    sku: v.sku,
    stock: v.stock
  })));

  // Products to boost (high views, low conversion < 1.8%)
  const boost = PRODUCTS.filter(p => (p.views || 0) >= 1200 && ((p.sold || 0) / (p.views || 1)) * 100 < 1.8)
    .sort((a, b) => ((a.sold || 0) / (a.views || 1)) - ((b.sold || 0) / (b.views || 1)))
    .slice(0, 6)
    .map(p => ({ title: p.title, views: p.views, sold: p.sold }));

  res.json({
    success: true,
    data: {
      revenue,
      ordersCount: totalOrders,
      totalUnitsSold,
      avgOrderValue,
      liveProductsCount: PRODUCTS.length,
      lowStockCount: lowStock.length,
      lowStockAlerts: lowStock.slice(0, 15),
      categorySales,
      productsToBoost: boost
    }
  });
});

// Helper to credit points to User's Aura Wallet
async function creditWallet(mobile, points, orderId, description) {
  if (!mobile || !points) return false;
  const cleanMob = mobile.replace(/[^0-9]/g, '').slice(-10);
  const pts = Math.round(Number(points));
  if (!Number.isFinite(pts) || pts <= 0) return false;

  if (pool) {
    try {
      await pool.query(`
        INSERT INTO public.user_wallets (user_mobile, balance_points, updated_at)
        VALUES ($1, $2, NOW())
        ON CONFLICT (user_mobile) 
        DO UPDATE SET balance_points = public.user_wallets.balance_points + $2, updated_at = NOW();
      `, [cleanMob, pts]);

      await pool.query(`
        INSERT INTO public.wallet_transactions (user_mobile, type, points, amount, order_id, description, status)
        VALUES ($1, 'CREDIT', $2, $3, $4, $5, 'SUCCESS');
      `, [cleanMob, pts, pts, orderId || null, description || 'Aura Points Credited']);
      return true;
    } catch (e) {
      console.error('[DB] creditWallet error:', e.message);
      return false;
    }
  } else {
    const u = USERS.find(x => String(x.mobile || '').replace(/[^0-9]/g, '').slice(-10) === cleanMob);
    if (u) u.points = (Number(u.points ?? 500) || 0) + pts;
    const prevTxs = MEMORY_WALLET_TXS.get(cleanMob) || [];
    prevTxs.unshift({
      id: 'tx_cr_' + Date.now(),
      type: 'CREDIT',
      points: pts,
      amount: pts,
      orderId: orderId || null,
      description: description || 'Aura Points Credited',
      status: 'SUCCESS',
      date: new Date().toLocaleDateString('en-IN')
    });
    MEMORY_WALLET_TXS.set(cleanMob, prevTxs.slice(0, 100));
    return true;
  }
}

// Helper to atomically debit points from User's Aura Wallet (prevents double-spend race conditions)
async function debitWallet(mobile, points, orderId, description) {
  if (!mobile || !points) return false;
  const cleanMob = mobile.replace(/[^0-9]/g, '').slice(-10);
  const pts = Math.round(Number(points));
  if (!Number.isFinite(pts) || pts <= 0) return false;

  if (pool) {
    try {
      const upd = await pool.query(`
        UPDATE public.user_wallets
        SET balance_points = balance_points - $2, updated_at = NOW()
        WHERE user_mobile = $1 AND balance_points >= $2
        RETURNING balance_points;
      `, [cleanMob, pts]);

      if (upd.rowCount === 0) return false;

      await pool.query(`
        INSERT INTO public.wallet_transactions (user_mobile, type, points, amount, order_id, description, status)
        VALUES ($1, 'DEBIT', $2, $3, $4, $5, 'SUCCESS');
      `, [cleanMob, pts, pts, orderId || null, description || 'Aura Points Redeemed']);
      return true;
    } catch (e) {
      console.error('[DB] debitWallet error:', e.message);
      return false;
    }
  } else {
    const u = USERS.find(x => String(x.mobile || '').replace(/[^0-9]/g, '').slice(-10) === cleanMob);
    const curBal = u ? Number(u.points ?? 500) : 500;
    if (curBal < pts) return false;
    if (u) u.points = curBal - pts;
    const prevTxs = MEMORY_WALLET_TXS.get(cleanMob) || [];
    prevTxs.unshift({
      id: 'tx_db_' + Date.now(),
      type: 'DEBIT',
      points: pts,
      amount: pts,
      orderId: orderId || null,
      description: description || 'Aura Points Redeemed',
      status: 'SUCCESS',
      date: new Date().toLocaleDateString('en-IN')
    });
    MEMORY_WALLET_TXS.set(cleanMob, prevTxs.slice(0, 100));
    return true;
  }
}

// In-memory fallback wallet ledger when DB pool is not configured
const MEMORY_WALLET_TXS = new Map();

// GET /api/wallet (Fetches authenticated user's Aura Credit Points and passbook history)
app.get('/api/wallet', requireAuth, async (req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  const mobile = isAdminRole(req.user.role) && req.query.mobile ? req.query.mobile : req.user.mobile;
  if (!mobile) {
    return res.status(400).json({ success: false, message: 'Mobile number required' });
  }

  const cleanMob = mobile.replace(/[^0-9]/g, '').slice(-10);

  if (pool) {
    try {
      let walletQ = await pool.query('SELECT balance_points FROM public.user_wallets WHERE user_mobile = $1', [cleanMob]);
      if (walletQ.rows.length === 0) {
        // Initialize new wallet with 500 welcome points
        await pool.query('INSERT INTO public.user_wallets (user_mobile, balance_points) VALUES ($1, 500) ON CONFLICT DO NOTHING;', [cleanMob]);
        await pool.query(`
          INSERT INTO public.wallet_transactions (user_mobile, type, points, amount, description, status)
          VALUES ($1, 'CREDIT', 500, 500, 'Welcome to ORAYVE Aura Club Membership Bonus', 'SUCCESS');
        `, [cleanMob]);
        walletQ = await pool.query('SELECT balance_points FROM public.user_wallets WHERE user_mobile = $1', [cleanMob]);
      }

      const balance = walletQ.rows.length ? parseInt(walletQ.rows[0].balance_points) : 500;

      const txQ = await pool.query(`
        SELECT transaction_id as id, type, points, amount, order_id as "orderId",
               description, status, to_char(created_at, 'DD Mon YYYY, HH:MI AM') as date
        FROM public.wallet_transactions
        WHERE user_mobile = $1
        ORDER BY created_at DESC;
      `, [cleanMob]);

      return res.json({
        success: true,
        data: {
          mobile: cleanMob,
          points: balance,
          currencyValue: balance,
          rate: '1 Aura Point = ₹1.00',
          transactions: txQ.rows
        }
      });
    } catch (e) {
      console.error('[DB] Wallet fetch error:', e.message);
    }
  }

  const u = USERS.find(x => (x.mobile || '').replace(/[^0-9]/g, '').slice(-10) === cleanMob);
  const memPts = u && u.points !== undefined ? u.points : 500;
  const memTxs = MEMORY_WALLET_TXS.get(cleanMob) || [
    {
      id: 'tx_init',
      type: 'CREDIT',
      points: 500,
      amount: 500,
      description: 'Welcome to ORAYVE Aura Club Membership Bonus',
      status: 'SUCCESS',
      date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    }
  ];

  res.json({
    success: true,
    data: {
      mobile: cleanMob,
      points: memPts,
      currencyValue: memPts,
      rate: '1 Aura Point = ₹1.00',
      transactions: memTxs
    }
  });
});

// POST /api/orders/:id/cancel (Authenticated order owner or Admin requests cancellation before delivery)
app.post('/api/orders/:id/cancel', requireAuth, async (req, res) => {
  const { reason, comments, refundMethod } = req.body;
  const orderId = req.params.id;

  let order = ORDERS.find(o => o.id === orderId);
  if (!order && pool) {
    try {
      const q = await pool.query('SELECT order_number as id, user_mobile as mobile, final_amount as total, order_status as status, cancel_info as "cancelInfo" FROM public.orders WHERE order_number = $1;', [orderId]);
      if (q.rows.length) order = q.rows[0];
    } catch (e) {}
  }

  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found' });
  }
  if (!orderBelongsToUser(order, req.user)) {
    return res.status(403).json({ success: false, message: 'Access denied: you do not own this order' });
  }

  if (parseInt(order.status) >= 4) {
    return res.status(409).json({
      success: false,
      message: 'Cancellation has already been requested or processed for this order.'
    });
  }
  if (parseInt(order.status) >= 3) {
    return res.status(400).json({ 
      success: false, 
      message: 'Delivered or completed orders cannot be cancelled. Please use Return or Replacement within the eligible window.' 
    });
  }

  const isWalletRefund = String(refundMethod || '').toUpperCase().includes('WALLET');
  const targetRefundMethod = isWalletRefund
    ? 'Orayve Aura Wallet (Instant Credit)'
    : 'Original Payment Source (Bank/UPI within 3-5 days)';

  // If wallet refund selected, refund is initiated INSTANTLY
  const nextStatus = isWalletRefund ? 5 : 4; // 5 = REFUND_INITIATED, 4 = CANCEL_REQUESTED

  const cancelData = {
    requestedAt: new Date().toISOString(),
    reason: reason || 'Customer requested order cancellation',
    comments: comments || '',
    refundMethod: targetRefundMethod,
    status: isWalletRefund ? 'REFUND_CREDITED' : 'IN_PROCESS',
    refundInitiatedAt: isWalletRefund ? new Date().toISOString() : null
  };

  if (order) {
    order.status = nextStatus;
    order.cancelInfo = cancelData;
    const inMem = ORDERS.find(o => o.id === orderId);
    if (inMem) {
      inMem.status = nextStatus;
      inMem.cancelInfo = cancelData;
    }
  }

  let dbUpdated = !pool;
  if (pool) {
    try {
      const upd = await pool.query(
        'UPDATE public.orders SET order_status = $1, cancel_info = $2 WHERE order_number = $3 AND order_status < 3 RETURNING order_number;',
        [nextStatus, JSON.stringify(cancelData), orderId]
      );
      dbUpdated = upd.rowCount > 0;
    } catch (e) {
      console.error('[DB] Order cancel update error:', e.message);
    }
  }

  // If wallet refund: credit points to user's wallet only if transition succeeded atomically
  if (dbUpdated && isWalletRefund) {
    const refundPoints = Math.round(Number(order.total || 0));
    const userMob = order.mobile || order.addr?.phone || order.addr?.mobile;
    await creditWallet(userMob, refundPoints, orderId, `Instant Cancellation Refund for Order #${orderId}`);
  }

  // Restore spent Aura points upon full cancellation
  if (dbUpdated && order.auraPoints > 0) {
    const userMob = order.mobile || order.addr?.phone || order.addr?.mobile;
    await creditWallet(userMob, order.auraPoints, orderId, `Restoration of ${order.auraPoints} spent Aura Points from cancelled Order #${orderId}`);
  }

  res.json({
    success: true,
    message: isWalletRefund
      ? `Cancellation processed. ₹${order.total} has been refunded instantly to your Orayve Aura Wallet!`
      : 'Cancellation request received. Verification is in process.',
    data: { id: orderId, status: nextStatus, cancelInfo: cancelData }
  });
});

// POST /api/orders/:id/return (Authenticated order owner or Admin requests return or replacement)
app.post('/api/orders/:id/return', requireAuth, async (req, res) => {
  const { type, reason, condition, comments, items, refundMethod, replacementVariant, exchangeSize, photos } = req.body;
  const orderId = req.params.id;

  let order = ORDERS.find(o => o.id === orderId);
  if (!order && pool) {
    try {
      const q = await pool.query('SELECT order_number as id, user_mobile as mobile, final_amount as total, order_status as status, return_info as "returnInfo" FROM public.orders WHERE order_number = $1;', [orderId]);
      if (q.rows.length) order = q.rows[0];
    } catch (e) {}
  }

  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found' });
  }
  if (!orderBelongsToUser(order, req.user)) {
    return res.status(403).json({ success: false, message: 'Access denied: you do not own this order' });
  }

  const curStatus = parseInt(order.status);
  if (curStatus === 12) {
    return res.status(400).json({ 
      success: false, 
      message: 'This order is marked as Completed. Returns and replacements cannot be requested after order completion.' 
    });
  }
  if (curStatus !== 3 && curStatus !== 11) {
    return res.status(409).json({
      success: false,
      message: 'Only delivered orders are eligible for a return or replacement request.'
    });
  }

  const orderDeliveredDate = new Date(order.deliveredAt || order.at).getTime();
  if (!isNaN(orderDeliveredDate) && (Date.now() - orderDeliveredDate) > (7 * 24 * 60 * 60 * 1000)) {
    return res.status(400).json({ 
      success: false, 
      message: 'The 7-day return and replacement window for this order has expired.' 
    });
  }

  const isReplace = (type || '').toUpperCase() === 'REPLACE';
  const cleanExchangeSize = isReplace && exchangeSize ? String(exchangeSize).trim().slice(0, 40) : '';
  if (isReplace && cleanExchangeSize) {
    const targetItem = (Array.isArray(items) && items.length ? items[0] : (order.items && order.items[0])) || null;
    if (targetItem) {
      const prod = PRODUCTS.find(p => (targetItem.pid && p.id === targetItem.pid) || p.title === targetItem.title);
      if (prod) {
        const variant = prod.v.find(v => v.id === targetItem.vid || v.color === targetItem.color) || prod.v[0];
        const prodSizes = getSizesForProduct(prod.cat, prod.title, prod.sizes);
        if (variant && prodSizes.length > 0) {
          const sMap = variant.sizeStock && typeof variant.sizeStock === 'object' ? variant.sizeStock : buildSizeStockMap(prodSizes, variant.stock);
          if (Number(sMap[cleanExchangeSize] ?? 0) < 1) {
            return res.status(400).json({
              success: false,
              message: `Size ${cleanExchangeSize} is currently out of stock. Please try again after some time when restocked or choose Return & Refund.`
            });
          }
        }
      }
    }
  }

  const isWalletRefund = !isReplace && String(refundMethod || '').toUpperCase().includes('WALLET');
  const targetRefundMethod = isWalletRefund
    ? 'Orayve Aura Wallet (Instant Credit upon pickup)'
    : 'Original Payment Source (Bank/UPI within 3-5 days)';

  const nextStatus = isReplace ? 9 : 6; // REPLACEMENT_REQUESTED (9) or RETURN_REQUESTED (6)

  const returnData = {
    type: isReplace ? 'REPLACE' : 'RETURN',
    requestedAt: new Date().toISOString(),
    reason: reason || (isReplace ? 'Exchange requested' : 'Return requested'),
    condition: condition || 'Unused, tags and luxury packaging intact',
    comments: comments || '',
    items: Array.isArray(items) && items.length ? items : (order.items || []),
    refundMethod: isReplace ? 'Exchange Variant' : targetRefundMethod,
    replacementVariant: cleanExchangeSize ? `Size Exchange: ${cleanExchangeSize}${replacementVariant ? ` (${replacementVariant})` : ''}` : (replacementVariant || 'Same Colorway Replacement'),
    exchangeSize: cleanExchangeSize,
    photos: Array.isArray(photos) ? photos : [],
    status: 'IN_PROCESS'
  };

  if (order) {
    order.status = nextStatus;
    order.returnInfo = returnData;
    const inMem = ORDERS.find(o => o.id === orderId);
    if (inMem) {
      inMem.status = nextStatus;
      inMem.returnInfo = returnData;
    }
  }

  if (pool) {
    try {
      await pool.query(
        'UPDATE public.orders SET order_status = $1, return_info = $2 WHERE order_number = $3;',
        [nextStatus, JSON.stringify(returnData), orderId]
      );
    } catch (e) {
      console.error('[DB] Order return update error:', e.message);
    }
  }

  res.json({
    success: true,
    message: `${isReplace ? 'Replacement' : 'Return'} request submitted. Pickup assignment is in process.`,
    data: { id: orderId, status: nextStatus, returnInfo: returnData }
  });
});

// POST /api/orders/:id/simulate-time (Fast-forward simulation for local dev testing only)
app.post('/api/orders/:id/simulate-time', guardSuperAdminWrite, async (req, res) => {
  if (IS_PROD) {
    return res.status(403).json({ success: false, message: 'Simulation endpoint is disabled in production.' });
  }
  const { advanceHours = 1 } = req.body;
  const orderId = req.params.id;

  const order = ORDERS.find(o => o.id === orderId);
  if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

  const msToSubtract = Number(advanceHours) * 60 * 60 * 1000;

  if (order.cancelInfo && order.cancelInfo.requestedAt) {
    const oldTime = new Date(order.cancelInfo.requestedAt).getTime();
    order.cancelInfo.requestedAt = new Date(oldTime - msToSubtract).toISOString();
  }
  if (order.returnInfo && order.returnInfo.requestedAt) {
    const oldTime = new Date(order.returnInfo.requestedAt).getTime();
    order.returnInfo.requestedAt = new Date(oldTime - msToSubtract).toISOString();
  }

  // Check transitions
  if (order.status === 4 && order.cancelInfo) {
    order.status = 5; // REFUND_INITIATED
    order.cancelInfo.status = 'REFUND_INITIATED';
    order.cancelInfo.refundInitiatedAt = new Date().toISOString();
  } else if (order.status === 6 && order.returnInfo) {
    order.status = 7; // PICKUP_SCHEDULED
    order.returnInfo.status = 'PICKUP_SCHEDULED';
    order.returnInfo.pickupScheduledAt = new Date().toISOString();
  } else if (order.status === 7 && order.returnInfo) {
    order.status = 8; // RETURN_REFUNDED
    order.returnInfo.status = 'REFUND_INITIATED';
    order.returnInfo.refundInitiatedAt = new Date().toISOString();
  } else if (order.status === 9 && order.returnInfo) {
    order.status = 10; // REPLACE_PICKUP
    order.returnInfo.status = 'PICKUP_SCHEDULED';
    order.returnInfo.pickupScheduledAt = new Date().toISOString();
  } else if (order.status === 10 && order.returnInfo) {
    order.status = 11; // REPLACE_DELIVERED
    order.returnInfo.status = 'COMPLETED';
    order.returnInfo.deliveredAt = new Date().toISOString();
    order.deliveredAt = new Date().toISOString();
  } else if ((order.status === 3 || order.status === 11) && Number(advanceHours) >= 24) {
    order.status = 12; // COMPLETED
    order.completedAt = new Date().toISOString();
  }

  if (pool) {
    try {
      await pool.query(
        'UPDATE public.orders SET order_status = $1, cancel_info = $2, return_info = $3, completed_at = COALESCE(completed_at, $4) WHERE order_number = $5;',
        [order.status, order.cancelInfo ? JSON.stringify(order.cancelInfo) : null, order.returnInfo ? JSON.stringify(order.returnInfo) : null, order.completedAt || null, orderId]
      );
    } catch (e) {
      console.error('[DB] Time simulation update error:', e.message);
    }
  }

  res.json({ success: true, message: `Fast-forwarded by ${advanceHours} hour(s)`, data: order });
});

// ============================================================================
// PHASE 1: AI LUXURY STYLIST & CURATED LOOK BUNDLES ("THE ORAYVE CONCIERGE")
// ============================================================================
const STYLIST_OCCASIONS = [
  {
    id: 'black-tie',
    name: 'Royal Gala & Black Tie',
    tagline: 'High-society elegance, lustrous metals & evening sparkle',
    categories: ['Gents Wrist Watches', 'Ladies Wrist Watches', 'Chains & Necklaces', 'Rings', 'Handbags'],
    palette: ['Gold', 'Obsidian', 'Emerald', 'Ruby'],
    icon: '👑'
  },
  {
    id: 'power-exec',
    name: 'Executive Power & Boardroom',
    tagline: 'Tailored leather accents, sharp timepieces & confident minimalist finishes',
    categories: ['Wallets', "Men's Belts", 'Gents Wrist Watches', 'Ties'],
    palette: ['Black', 'Tan', 'Silver', 'Navy'],
    icon: '💼'
  },
  {
    id: 'heritage-soiree',
    name: 'Heritage Soirée & Festive Elegance',
    tagline: 'Traditional artistry, polished brass, gold tones & rich textures',
    categories: ['Chains & Necklaces', 'Rings', 'Handbags', 'Ladies Wrist Watches'],
    palette: ['Gold', 'Rose Gold', 'Crimson', 'Emerald'],
    icon: '✨'
  },
  {
    id: 'riviera-brunch',
    name: 'Sun-Drenched Riviera Weekend',
    tagline: 'Breezy luxury, soft neutrals, handcrafted leather & effortless charm',
    categories: ['Sandals', 'Ladies Belts', 'Bags & Backpacks', 'Socks'],
    palette: ['Tan', 'Beige', 'White', 'Cognac'],
    icon: '🥂'
  },
  {
    id: 'monochrome-night',
    name: 'Obsidian Nocturne & Contemporary Chic',
    tagline: 'Bold monochrome tones, sleek textures and statement silhouettes',
    categories: ['Rings', 'Wallets', 'Chains & Necklaces', 'Shoes'],
    palette: ['Black', 'Gunmetal', 'Charcoal', 'Silver'],
    icon: '🌙'
  }
];

// GET /api/stylist/presets
app.get('/api/stylist/presets', (req, res) => {
  res.json({
    success: true,
    data: {
      occasions: STYLIST_OCCASIONS,
      bundleDiscountPct: 15
    }
  });
});

// POST /api/stylist/recommend
app.post('/api/stylist/recommend', (req, res) => {
  const { occasionId, prompt = '', gender = 'All', excludePids = [] } = req.body || {};
  const occasion = STYLIST_OCCASIONS.find(o => o.id === occasionId) || STYLIST_OCCASIONS[0];
  const promptLower = String(prompt || '').toLowerCase();
  const excludedSet = new Set(Array.isArray(excludePids) ? excludePids : []);

  // Parse budget hint (e.g. "under 4000", "below 3500")
  const budgetMatch = promptLower.match(/(?:under|below|within|max|budget)\s*(?:rs\.?|inr|₹)?\s*(\d{3,6})/);
  const maxBundleBudget = budgetMatch ? parseInt(budgetMatch[1], 10) : null;
  const targetPerItemMax = maxBundleBudget ? Math.max(499, Math.round(maxBundleBudget / 2.6)) : null;

  // Parse color & keyword hints
  const knownColors = ['black', 'tan', 'brown', 'cognac', 'gold', 'rose gold', 'silver', 'navy', 'blue', 'emerald', 'green', 'crimson', 'red', 'ruby', 'white', 'beige', 'obsidian', 'charcoal', 'gunmetal', 'champagne'];
  const promptColors = knownColors.filter(c => promptLower.includes(c));
  const targetColors = promptColors.length ? promptColors : (occasion.palette || []).map(c => c.toLowerCase());

  const catSynonyms = [
    { keys: ['watch', 'timepiece', 'wrist'], cats: ['Gents Wrist Watches', 'Ladies Wrist Watches'] },
    { keys: ['wallet', 'cardholder', 'purse'], cats: ['Wallets'] },
    { keys: ['belt', 'strap'], cats: ["Men's Belts", 'Ladies Belts'] },
    { keys: ['handbag', 'tote', 'clutch'], cats: ['Handbags'] },
    { keys: ['bag', 'backpack', 'duffel', 'travel'], cats: ['Bags & Backpacks', 'Handbags'] },
    { keys: ['shoe', 'loafer', 'oxford', 'boot', 'sneaker'], cats: ['Shoes'] },
    { keys: ['sandal', 'heel', 'flat'], cats: ['Sandals'] },
    { keys: ['ring', 'band'], cats: ['Rings'] },
    { keys: ['chain', 'necklace', 'pendant'], cats: ['Chains & Necklaces'] },
    { keys: ['tie', 'cravat', 'formal'], cats: ['Ties'] },
    { keys: ['sock'], cats: ['Socks'] }
  ];
  const promptCats = new Set();
  for (const entry of catSynonyms) {
    if (entry.keys.some(k => promptLower.includes(k))) {
      entry.cats.forEach(c => promptCats.add(c));
    }
  }

  const effectiveGender = gender && gender !== 'All'
    ? gender
    : (/\b(women|woman|ladies|her|she|girl)\b/.test(promptLower) ? 'Women' : (/\b(men|man|gents|him|he|boy|tuxedo)\b/.test(promptLower) ? 'Men' : 'All'));

  const scoreProductAndVariant = (prod) => {
    const variants = Array.isArray(prod.v) && prod.v.length ? prod.v : [{ id: 'v1', color: 'Classic', price: 999, mrp: 1299, stock: 10, photo: '' }];
    let bestVariant = variants[0];
    let bestVariantScore = -999;

    for (const v of variants) {
      let vScore = 0;
      const vColor = String(v.color || '').toLowerCase();
      if (targetColors.some(tc => vColor.includes(tc) || tc.includes(vColor))) vScore += 14;
      if (promptColors.some(pc => vColor.includes(pc))) vScore += 18;
      if (targetPerItemMax && Number(v.price) <= targetPerItemMax) vScore += 12;
      if ((v.stock ?? 5) > 0) vScore += 5;
      if (vScore > bestVariantScore) {
        bestVariantScore = vScore;
        bestVariant = v;
      }
    }

    let score = bestVariantScore + Math.random() * 6;
    if ((occasion.categories || []).includes(prod.cat)) score += 20;
    if (promptCats.has(prod.cat)) score += 28;
    const titleDesc = `${prod.title || ''} ${prod.desc || ''} ${prod.cat || ''}`.toLowerCase();
    for (const word of promptLower.split(/\s+/).filter(w => w.length >= 3)) {
      if (titleDesc.includes(word)) score += 8;
    }
    if (effectiveGender === 'Men') {
      if (/ladies|handbag|sandal/i.test(prod.cat) && !/men|gents/i.test(prod.cat)) score -= 18;
      if (/gents|men/i.test(prod.cat)) score += 10;
    } else if (effectiveGender === 'Women') {
      if (/gents|men's|ties/i.test(prod.cat)) score -= 18;
      if (/ladies|handbag|sandal/i.test(prod.cat)) score += 10;
    }
    if (excludedSet.has(prod.id)) score -= 45;

    return { prod, bestVariant, score };
  };

  const ranked = PRODUCTS.map(scoreProductAndVariant).sort((a, b) => b.score - a.score);
  const roles = ['01 · Anchor Piece', '02 · Signature Accent', '03 · Finishing Touch'];
  const selectedItems = [];
  const usedCats = new Set();

  for (const entry of ranked) {
    if (selectedItems.length >= 3) break;
    if (usedCats.has(entry.prod.cat)) continue;
    const { prod, bestVariant } = entry;
    const roleLabel = roles[selectedItems.length] || 'Curated Piece';
    const allVariants = (Array.isArray(prod.v) ? prod.v : [bestVariant]).slice(0, 6).map(v => ({
      id: v.id,
      color: v.color || 'Classic',
      price: Number(v.price) || 999,
      mrp: Number(v.mrp) || Math.round((Number(v.price) || 999) * 1.3),
      stock: v.stock ?? 8,
      photo: v.photo || (prod.imgs && prod.imgs[0]) || ''
    }));

    selectedItems.push({
      pid: prod.id,
      vid: bestVariant.id,
      title: prod.title,
      cat: prod.cat,
      desc: prod.desc || `Handcrafted Kanpur ${String(prod.cat || 'luxury').toLowerCase()} piece tailored for ${occasion.name}.`,
      role: roleLabel,
      pairingReason: selectedItems.length === 0
        ? `Sets the visual tone in ${bestVariant.color} for ${occasion.name}.`
        : selectedItems.length === 1
        ? `Balances texture & proportion alongside your anchor piece.`
        : `Completes the ${effectiveGender !== 'All' ? effectiveGender + ' ' : ''}atelier silhouette seamlessly.`,
      color: bestVariant.color,
      photo: bestVariant.photo || (prod.imgs && prod.imgs[0]) || '',
      price: Number(bestVariant.price) || 999,
      mrp: Number(bestVariant.mrp) || Math.round((Number(bestVariant.price) || 999) * 1.3),
      rate: prod.rate || 4.9,
      stock: bestVariant.stock ?? 8,
      variants: allVariants
    });
    usedCats.add(prod.cat);
  }

  const originalTotal = selectedItems.reduce((acc, it) => acc + (Number(it.price) || 0), 0);
  const discountPct = 15;
  const bundleDiscount = Math.round(originalTotal * (discountPct / 100));
  const bundleTotal = Math.max(0, originalTotal - bundleDiscount);

  const bundleId = `BNDL-${Date.now().toString().slice(-6)}`;
  const stylingNote = prompt && prompt.trim()
    ? `Curated for "${prompt.trim()}" (${occasion.name}): Pairing ${selectedItems[0]?.title || 'signature piece'} (${selectedItems[0]?.color || 'Classic'}) with ${selectedItems[1]?.title || 'atelier accent'} and ${selectedItems[2]?.title || 'finishing touch'}.`
    : `Curated for ${occasion.name}: Harmonizing ${selectedItems[0]?.title || 'signature accessory'} in ${selectedItems[0]?.color || 'Classic'} with the refined silhouette of ${selectedItems[1]?.title || 'atelier accent'} and the finishing gleam of ${selectedItems[2]?.title || 'luxury piece'}.`;

  res.json({
    success: true,
    data: {
      bundleId,
      occasionId: occasion.id,
      occasionName: occasion.name,
      tagline: occasion.tagline,
      palette: occasion.palette || ['Gold', 'Obsidian', 'Champagne'],
      matchScore: prompt && prompt.trim() ? 98 : 96,
      gender: effectiveGender,
      stylingNote,
      items: selectedItems,
      originalTotal,
      discountPct,
      savings: bundleDiscount,
      bundleTotal
    }
  });
});

// ============================================================================
// PHASE 2: DIGITAL CERTIFICATE OF AUTHENTICITY & WARRANTY VAULT
// ============================================================================
app.get('/api/certificates/:orderId', requireAuth, async (req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  const { orderId } = req.params;
  const memOrder = ORDERS.find(o => o.id === orderId);
  if (memOrder && !orderBelongsToUser(memOrder, req.user)) {
    return res.status(403).json({ success: false, message: 'Access denied: you do not own this order' });
  }

  if (pool) {
    try {
      const q = await pool.query(`
        SELECT c.certificate_id as "certificateId", c.order_id as "orderId", c.user_mobile as "userMobile",
               c.product_id as "productId", c.product_name as "productName", c.variant_title as "variantTitle",
               c.serial_number as "serialNumber", c.warranty_code as "warrantyCode", c.material_grade as "materialGrade", c.artisan_seal as "artisanSeal",
               c.issued_at as "issuedAt", c.warranty_until as "warrantyUntil", c.status,
               o.order_number as "orderNumber"
        FROM public.authenticity_certificates c
        LEFT JOIN public.orders o ON o.order_id = c.order_id
        WHERE c.order_id::text = $1 OR o.order_number = $1
        ORDER BY c.issued_at DESC;
      `, [orderId]);

      if (q.rows.length > 0) {
        const ownerMismatch = q.rows.some(row => !orderBelongsToUser({ user_mobile: row.userMobile }, req.user));
        if (ownerMismatch) {
          return res.status(403).json({ success: false, message: 'Access denied: you do not own these certificates' });
        }
        const enriched = q.rows.map(row => {
          const prod = PRODUCTS.find(p => p.id === row.productId || p.title === row.productName);
          return {
            ...row,
            warrantyCode: row.warrantyCode || prod?.warrantyCode || row.serialNumber
          };
        });
        return res.json({ success: true, data: enriched });
      }
    } catch (e) {
      console.error('[DB] Error fetching certificates:', e.message);
    }
  }

  if (!memOrder) {
    return res.status(404).json({ success: false, message: 'Order or certificates not found' });
  }

  // Fallback: check order items and generate certificate entries linked to each product's unique warrantyCode
  const matchedOrder = ORDERS.find(o => o.id === orderId);
  const items = matchedOrder?.items || [
    { pid: PRODUCTS[0]?.id, title: PRODUCTS[0]?.title || 'Kensington Slim Cardholder Leather Wallet', cat: 'Wallets', color: 'Midnight Noir', price: 1499 }
  ];

  const now = new Date();
  const nextYear = new Date(now.getTime() + 365 * 24 * 3600 * 1000);
  const orderNumClean = (orderId || '').replace(/\D/g, '') || '323081';

  const certificates = items.map((it, idx) => {
    const matchedProd = PRODUCTS.find(p => p.id === it.pid || p.title === it.title);
    const prodWarrantyCode = matchedProd?.warrantyCode || generateUniqueWarrantyCode(it.cat || 'ORV', it.pid || it.title);
    return {
      certificateId: `cert_${orderNumClean}_${idx + 1}`,
      orderId: orderId,
      orderNumber: orderId,
      productId: matchedProd?.id || it.pid || `p${idx + 1}`,
      productName: it.title,
      variantTitle: it.color || 'Signature Atelier Edition',
      serialNumber: `ORV-2026-${orderNumClean}-${idx + 1}`,
      warrantyCode: prodWarrantyCode,
      materialGrade: (it.title && it.title.includes('Leather')) || it.cat === 'Wallets'
        ? 'Grade A1 Full-Grain Italian Calfskin Leather'
        : it.cat === 'Chains & Necklaces' || it.cat === 'Rings'
        ? '18K Micro-Plated Surgical Steel Grade 316L'
        : 'Atelier Certified Premium Alloy & Anti-Tarnish Finish',
      artisanSeal: idx % 2 === 0 ? 'SEAL-OBSIDIAN-CERTIFIED' : 'SEAL-AURUM-CERTIFIED',
      issuedAt: now.toISOString(),
      warrantyUntil: nextYear.toISOString(),
      status: 'ACTIVE'
    };
  });

  res.json({ success: true, data: certificates });
});

// GET /api/certificates/verify/:serial
app.get('/api/certificates/verify/:serial', certVerifyLimiter, async (req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  const code = String(req.params.serial || '').trim().toUpperCase();
  if (!code) {
    return res.status(400).json({ success: false, verified: false, message: 'Please enter a warranty code to verify.' });
  }

  // 1. Check PostgreSQL authenticity_certificates (by warranty_code or serial_number) and public.products (by warranty_code)
  if (pool) {
    try {
      const q = await pool.query(`
        SELECT certificate_id as "certificateId", serial_number as "serialNumber", warranty_code as "warrantyCode",
               product_name as "productName", variant_title as "variantTitle", material_grade as "materialGrade",
               artisan_seal as "artisanSeal", issued_at as "issuedAt", warranty_until as "warrantyUntil", status
        FROM public.authenticity_certificates
        WHERE UPPER(serial_number) = $1 OR UPPER(COALESCE(warranty_code, '')) = $1
        LIMIT 1;
      `, [code]);

      if (q.rows.length > 0) {
        const cert = q.rows[0];
        const expiry = new Date(cert.warrantyUntil || Date.now() + 365 * 24 * 3600 * 1000);
        const daysLeft = Math.max(0, Math.ceil((expiry.getTime() - Date.now()) / (24 * 3600 * 1000)));
        return res.json({
          success: true,
          verified: true,
          data: {
            ...cert,
            warrantyCode: cert.warrantyCode || cert.serialNumber,
            warrantyDaysLeft: daysLeft,
            isWarrantyValid: daysLeft > 0 && cert.status === 'ACTIVE'
          }
        });
      }

      const qp = await pool.query(`
        SELECT product_id as "productId", title as "productName", category_name as "category",
               design_style as "designStyle", warranty_code as "warrantyCode"
        FROM public.products
        WHERE UPPER(COALESCE(warranty_code, '')) = $1
        LIMIT 1;
      `, [code]);

      if (qp.rows.length > 0) {
        const prod = qp.rows[0];
        return res.json({
          success: true,
          verified: true,
          data: {
            ...prod,
            serialNumber: prod.warrantyCode,
            variantTitle: prod.designStyle || 'Signature Atelier Edition',
            materialGrade: prod.category === 'Wallets' || prod.category === "Men's Belts"
              ? 'Grade A1 Full-Grain Italian Calfskin Leather'
              : 'ORAYVE Certified Atelier Craftsmanship',
            artisanSeal: 'SEAL-OBSIDIAN-CERTIFIED',
            status: 'ACTIVE',
            warrantyDaysLeft: 365,
            isWarrantyValid: true
          }
        });
      }
    } catch (e) {
      console.error('[DB] Cert verify error:', e.message);
    }
  }

  // 2. Check in-memory PRODUCTS catalog by unique product warrantyCode
  const matchedProd = PRODUCTS.find(p => String(p.warrantyCode || '').toUpperCase() === code);
  if (matchedProd) {
    return res.json({
      success: true,
      verified: true,
      data: {
        productId: matchedProd.id,
        productName: matchedProd.title,
        category: matchedProd.cat,
        variantTitle: matchedProd.v?.[0]?.color || matchedProd.design || 'Signature Atelier Edition',
        serialNumber: matchedProd.warrantyCode,
        warrantyCode: matchedProd.warrantyCode,
        materialGrade: matchedProd.title?.includes('Leather') || matchedProd.cat === 'Wallets' || matchedProd.cat === "Men's Belts"
          ? 'Grade A1 Full-Grain Italian Calfskin Leather'
          : 'ORAYVE Certified Atelier Craftsmanship',
        artisanSeal: 'SEAL-OBSIDIAN-CERTIFIED',
        status: 'ACTIVE',
        warrantyDaysLeft: 365,
        isWarrantyValid: true
      }
    });
  }

  // 3. Check in-memory ORDERS certificates (ORV-YYYY-ORDER-IDX)
  for (const o of ORDERS) {
    const cleanNum = (o.id || '').replace(/\D/g, '') || '323081';
    const items = o.items || [];
    for (let idx = 0; idx < items.length; idx++) {
      const it = items[idx];
      const expectedSerial = `ORV-2026-${cleanNum}-${idx + 1}`;
      if (expectedSerial.toUpperCase() === code) {
        const prod = PRODUCTS.find(p => p.id === it.pid || p.title === it.title);
        return res.json({
          success: true,
          verified: true,
          data: {
            productId: prod?.id || it.pid,
            productName: it.title,
            category: it.cat || prod?.cat,
            variantTitle: it.color || 'Signature Edition',
            serialNumber: expectedSerial,
            warrantyCode: prod?.warrantyCode || expectedSerial,
            materialGrade: 'ORAYVE Certified Atelier Craftsmanship',
            artisanSeal: 'SEAL-OBSIDIAN-CERTIFIED',
            status: 'ACTIVE',
            warrantyDaysLeft: 365,
            isWarrantyValid: true
          }
        });
      }
    }
  }

  res.status(404).json({
    success: false,
    verified: false,
    message: 'Wrong warranty code. No matching ORAYVE product found for this code.'
  });
});

// POST /api/certificates/claim-warranty
app.post('/api/certificates/claim-warranty', requireAuth, async (req, res) => {
  const { serialNumber, claimReason, description } = req.body;
  const contactMobile = req.user.mobile || '';
  if (!serialNumber) {
    return res.status(400).json({ success: false, message: 'Serial number required' });
  }

  if (pool) {
    try {
      const certQ = await pool.query(
        'SELECT user_mobile FROM public.authenticity_certificates WHERE serial_number = $1 OR serial_number = $2 LIMIT 1;',
        [serialNumber, serialNumber.toUpperCase()]
      );
      if (certQ.rows.length === 0) {
        return res.status(404).json({ success: false, message: 'Certificate serial number not found' });
      }
      if (!orderBelongsToUser({ user_mobile: certQ.rows[0].user_mobile }, req.user)) {
        return res.status(403).json({ success: false, message: 'Access denied: you do not own this warranty certificate' });
      }
      await pool.query(`
        UPDATE public.authenticity_certificates 
        SET status = 'WARRANTY_CLAIMED'
        WHERE serial_number = $1 OR serial_number = $2;
      `, [serialNumber, serialNumber.toUpperCase()]);
    } catch (e) {
      console.error('[DB] Error updating certificate warranty status:', e.message);
    }
  }

  ADMIN_NOTIFICATIONS.unshift({
    id: `notif_${Date.now()}`,
    title: '🛡 Digital Warranty Claim Received',
    message: `Customer ${contactMobile || 'User'} filed warranty claim for Certificate #${serialNumber}: "${claimReason || 'Artisan Service'}".`,
    type: 'ORDER',
    date: 'Just now',
    unread: true
  });

  res.json({
    success: true,
    message: `Warranty claim registered for ${serialNumber}. Our Senior Atelier Concierge will contact you within 24 hours.`
  });
});

// ============================================================================
// PHASE 3: VISUAL TRANSIT JOURNEY MAP & 1-MINUTE DOORSTEP PICK & SWAP
// ============================================================================
app.get('/api/orders/:orderId/transit', requireAuth, async (req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  const { orderId } = req.params;
  let order = ORDERS.find(o => o.id === orderId);
  if (order && !orderBelongsToUser(order, req.user)) {
    return res.status(403).json({ success: false, message: 'Access denied: you do not own this order' });
  }

  if (pool) {
    try {
      const q = await pool.query(`
        SELECT order_number as id, user_mobile as mobile, order_status as status, shipping_address_snapshot as addr,
               tracking_awb as "trackingAwb", courier_partner as "courierPartner", transit_hub as "transitHub",
               delivered_at as "deliveredAt", completed_at as "completedAt"
        FROM public.orders
        WHERE order_number = $1
        LIMIT 1;
      `, [orderId]);
      if (q.rows.length > 0) {
        const r = q.rows[0];
        if (!orderBelongsToUser(r, req.user)) {
          return res.status(403).json({ success: false, message: 'Access denied: you do not own this order' });
        }
        let parsedAddr = r.addr;
        try { if (typeof r.addr === 'string') parsedAddr = JSON.parse(r.addr); } catch {}
        order = {
          ...(order || {}),
          id: r.id,
          mobile: r.mobile,
          status: parseInt(r.status) || 0,
          addr: parsedAddr || order?.addr || { city: 'Bengaluru', pincode: '560001' },
          trackingAwb: r.trackingAwb || order?.trackingAwb,
          courierPartner: r.courierPartner || order?.courierPartner,
          transitHub: r.transitHub || order?.transitHub,
          deliveredAt: r.deliveredAt,
          completedAt: r.completedAt
        };
      }
    } catch (e) {
      console.error('[DB] Transit fetch error:', e.message);
    }
  }

  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found' });
  }

  const status = parseInt(order.status) || 0;
  const STATUS_LABELS = {
    0: 'Order Placed',
    1: 'Packed at Atelier',
    2: 'Shipped & Out for Delivery',
    3: 'Delivered',
    4: 'Cancellation Requested',
    5: 'Cancelled · Refund Initiated',
    6: 'Return Requested',
    7: 'Return Pickup Scheduled',
    8: 'Return Refunded',
    9: 'Replacement Requested',
    10: 'Replacement Pickup Scheduled',
    11: 'Replacement Delivered',
    12: 'Order Completed'
  };

  const progressMap = { 0: 20, 1: 45, 2: 80, 3: 100, 4: 50, 5: 100, 6: 35, 7: 70, 8: 100, 9: 40, 10: 75, 11: 100, 12: 100 };
  const progressPct = progressMap[status] !== undefined ? progressMap[status] : 20;
  const destCity = order.addr?.city || 'Destination City';
  const destPin = order.addr?.pincode || order.addr?.pin || '';

  let milestones;
  if (status === 4 || status === 5) {
    milestones = [
      { step: 1, title: 'Order Placed & Logged', location: 'ORAYVE Atelier Registry', done: true, timestamp: 'Completed' },
      { step: 2, title: 'Cancellation Requested by Patron', location: 'Dispatch Intercepted', done: true, timestamp: 'Logged' },
      { step: 3, title: status === 5 ? 'Refund Initiated / Credited' : 'Cancellation Verification in Progress', location: status === 5 ? 'Aura Wallet / Bank Settlement' : 'Atelier Operations', done: status === 5, active: status === 4, timestamp: status === 5 ? 'Completed' : 'In Progress' }
    ];
  } else if (status === 6 || status === 7 || status === 8) {
    milestones = [
      { step: 1, title: 'Original Order Delivered', location: `${destCity} ${destPin}`.trim(), done: true, timestamp: 'Completed' },
      { step: 2, title: 'Return Request Approved', location: 'ORAYVE Concierge', done: true, timestamp: 'Logged' },
      { step: 3, title: 'Reverse Courier Pickup', location: `${destCity} Doorstep`, done: status >= 7, active: status === 6, timestamp: status >= 7 ? 'Pickup Scheduled' : 'Awaiting Pickup Slot' },
      { step: 4, title: 'Return QC & Refund Settled', location: 'ORAYVE Master Atelier', done: status === 8, active: status === 7, timestamp: status === 8 ? 'Refund Completed' : 'Pending Pickup & QC' }
    ];
  } else if (status === 9 || status === 10 || status === 11) {
    milestones = [
      { step: 1, title: 'Original Order Delivered', location: `${destCity} ${destPin}`.trim(), done: true, timestamp: 'Completed' },
      { step: 2, title: 'Doorstep Replacement Initiated', location: 'ORAYVE Master Atelier', done: true, timestamp: 'Logged' },
      { step: 3, title: 'Replacement Dispatched & Pickup Assigned', location: `${destCity} Express Hub`, done: status >= 10, active: status === 9, timestamp: status >= 10 ? 'In Transit' : 'Preparing Replacement' },
      { step: 4, title: 'Replacement Delivered & Swapped', location: `${destCity} ${destPin}`.trim(), done: status === 11, active: status === 10, timestamp: status === 11 ? 'Delivered' : 'Scheduled' }
    ];
  } else {
    milestones = [
      { step: 1, title: 'Order Placed & Atelier Quality Check', location: 'ORAYVE Master Atelier, Mumbai', done: true, active: status === 0, timestamp: status === 0 ? 'Order confirmed · Preparing velvet box' : 'Completed' },
      { step: 2, title: 'Packed & Sealed in Velvet Presentation Box', location: order.transitHub || 'BOM Air Cargo Gateway', done: status >= 1, active: status === 1, timestamp: status >= 1 ? 'Packed & Ready for Courier' : 'Pending Packing' },
      { step: 3, title: 'Shipped via Blue Dart Luxury Express', location: `${destCity} Distribution Hub`, done: status >= 2, active: status === 2, timestamp: status >= 2 ? 'In Transit / Out for Delivery' : 'Awaiting Dispatch' },
      { step: 4, title: 'White-Glove Courier Out for Doorstep Delivery', location: `${destCity} Local Route`, done: status >= 2, active: status === 2, timestamp: status >= 2 ? 'Out for Delivery' : 'Pending Dispatch' },
      { step: 5, title: 'Doorstep Delivery & Digital Warranty Activated', location: `${destCity}${destPin ? `, ${destPin}` : ''}`, done: status >= 3, active: status === 3 || status === 12, timestamp: status >= 3 ? 'Delivered & Verified' : 'Expected within 24-48 hrs' }
    ];
  }

  res.json({
    success: true,
    data: {
      orderId: order.id,
      awb: order.trackingAwb || `BD-2026-${(order.id || '').replace(/\D/g, '') || '323081'}-LX`,
      courier: order.courierPartner || 'Blue Dart Luxury Express',
      transitHub: order.transitHub || 'BOM Air Cargo Gateway',
      city: destCity,
      pincode: destPin,
      status,
      statusLabel: STATUS_LABELS[status] || 'In Progress',
      progressPct,
      eta: 'Tomorrow by 02:00 PM',
      milestones
    }
  });
});

// POST /api/orders/:orderId/doorstep-swap
app.post('/api/orders/:orderId/doorstep-swap', requireAuth, async (req, res) => {
  const { orderId } = req.params;
  const { swapSku, swapTitle, swapColor, swapPrice, reason, originalSku } = req.body;

  let order = ORDERS.find(o => o.id === orderId);
  if (!order && pool) {
    try {
      const q = await pool.query('SELECT order_number as id, user_mobile as mobile, order_status as status FROM public.orders WHERE order_number = $1;', [orderId]);
      if (q.rows.length) order = q.rows[0];
    } catch (e) {}
  }
  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found' });
  }
  if (!orderBelongsToUser(order, req.user)) {
    return res.status(403).json({ success: false, message: 'Access denied: you do not own this order' });
  }
  const curSwapStatus = parseInt(order.status);
  if (curSwapStatus !== 3 && curSwapStatus !== 11) {
    return res.status(409).json({ success: false, message: 'Only delivered orders are eligible for doorstep replacement swap.' });
  }

  const swapInfo = {
    type: 'INSTANT_DOORSTEP_SWAP',
    status: 'PICKUP_SCHEDULED',
    requestedAt: new Date().toISOString(),
    pickupScheduledAt: new Date().toISOString(),
    swapSku: swapSku || 'ORV-SWAP-SKU',
    swapTitle: swapTitle || 'Replacement Atelier Item',
    swapColor: swapColor || 'Selected Color',
    swapPrice: swapPrice || 0,
    originalSku: originalSku || '',
    reason: reason || 'Variant or Color preference',
    doorstepProtocol: 'Instant Concurrent Exchange: Courier hands you the new item and inspects/receives the original piece simultaneously.',
    riderAssigned: 'Blue Dart Luxury Courier Partner',
    slotTime: 'Tomorrow, 10:00 AM - 01:00 PM'
  };

  if (order) {
    order.status = 9; // REPLACEMENT_REQUESTED
    order.swapType = 'INSTANT_DOORSTEP';
    order.returnInfo = swapInfo;
  }

  if (pool) {
    try {
      await pool.query(`
        UPDATE public.orders 
        SET order_status = 9,
            swap_type = 'INSTANT_DOORSTEP',
            return_info = $1
        WHERE order_number = $2 OR order_id::text = $2;
      `, [JSON.stringify(swapInfo), orderId]);
    } catch (e) {
      console.error('[DB] Doorstep swap update error:', e.message);
    }
  }

  ADMIN_NOTIFICATIONS.unshift({
    id: `notif_${Date.now()}`,
    title: '⚡ 1-Minute Doorstep Pick & Swap Scheduled',
    message: `Order #${orderId}: Doorstep swap scheduled for "${swapTitle}" (${swapColor}). Courier will deliver new and collect original in a single visit.`,
    type: 'RETURN',
    date: 'Just now',
    unread: true
  });

  res.json({
    success: true,
    message: '1-Minute Doorstep Pick & Swap confirmed! The delivery partner will deliver your new selection and collect the original piece in a single doorstep visit.',
    data: { orderId, status: 9, returnInfo: swapInfo }
  });
});

// ============================================================================
// PHASE 4: AURA PRESTIGE VIP CLUB & PRIVATE VAULT DROPS
// ============================================================================
app.get('/api/vip/status', requireAuth, async (req, res) => {
  const mobile = isAdminRole(req.user.role) && req.query.mobile ? req.query.mobile : req.user.mobile;
  const cleanMob = (mobile || '').replace(/[^0-9]/g, '').slice(-10);

  let lifetimeSpent = 0;

  if (pool && cleanMob) {
    try {
      const q = await pool.query(`
        SELECT COALESCE(SUM(final_amount), 0) as total 
        FROM public.orders 
        WHERE user_mobile LIKE $1 OR user_mobile = $2;
      `, [`%${cleanMob}`, cleanMob]);
      if (q.rows.length) {
        lifetimeSpent = parseFloat(q.rows[0].total) || 0;
      }
    } catch (e) {
      console.error('[DB] VIP spent query error:', e.message);
    }
  }

  if (!lifetimeSpent && ORDERS.length) {
    lifetimeSpent = ORDERS
      .filter(o => !cleanMob || (o.mobile && o.mobile.includes(cleanMob)))
      .reduce((acc, o) => acc + (parseFloat(o.total) || 0), 0);
  }

  let tier = 'SILVER';
  let tierDiscountPct = 5;
  let nextTier = 'GOLD';
  let nextTierThreshold = 4000;
  let amountNeededForNext = Math.max(0, 4000 - lifetimeSpent);
  let progressPct = Math.min(100, Math.round((lifetimeSpent / 4000) * 100));

  if (lifetimeSpent >= 10000) {
    tier = 'OBSIDIAN';
    tierDiscountPct = 15;
    nextTier = 'MAXIMUM (OBSIDIAN PATRON)';
    nextTierThreshold = 10000;
    amountNeededForNext = 0;
    progressPct = 100;
  } else if (lifetimeSpent >= 4000) {
    tier = 'GOLD';
    tierDiscountPct = 10;
    nextTier = 'OBSIDIAN';
    nextTierThreshold = 10000;
    amountNeededForNext = Math.max(0, 10000 - lifetimeSpent);
    progressPct = Math.min(100, Math.round(((lifetimeSpent - 4000) / 6000) * 100));
  }

  const perks = {
    SILVER: [
      '5% Cashback in Aura Points on every order',
      '₹500 Welcome Bonus Credits in Aura Wallet',
      'Early access to seasonal sales (12 hours ahead)'
    ],
    GOLD: [
      '10% Cashback in Aura Points on every order',
      'Complimentary Atelier Velvet Gift Packaging',
      'Priority Dispatch & 24-Hour Delivery Lane',
      'Doorstep Pick & Swap Free Access'
    ],
    OBSIDIAN: [
      '15% Cashback in Aura Points on every order',
      'Exclusive Access to "The Private Vault" Limited Drops',
      'Dedicated 1-on-1 Personal Luxury Stylist Concierge',
      'Complimentary 1-Minute Doorstep Pick & Swap on all orders',
      'Private Invitations to New Collection Previews'
    ]
  };

  res.json({
    success: true,
    data: {
      mobile: cleanMob || 'Guest',
      tier,
      tierDiscountPct,
      lifetimeSpent,
      nextTier,
      nextTierThreshold,
      amountNeededForNext,
      progressPct,
      isVaultUnlocked: tier === 'OBSIDIAN' || tier === 'GOLD',
      perks: perks[tier] || perks.SILVER,
      allTiers: [
        { name: 'SILVER', spendRange: '₹0 - ₹3,999', badge: '✦ Silver Tier', color: '#A0AEC0' },
        { name: 'GOLD', spendRange: '₹4,000 - ₹9,999', badge: '★ Gold VIP', color: '#D4AF37' },
        { name: 'OBSIDIAN', spendRange: '₹10,000+', badge: '👑 Obsidian VIP', color: '#805AD5' }
      ]
    }
  });
});

// GET /api/catalog/vault-products
app.get('/api/catalog/vault-products', (req, res) => {
  let vaultItems = PRODUCTS.filter(p => p.isVaultExclusive);
  if (vaultItems.length === 0) {
    vaultItems = PRODUCTS.slice(0, 8);
  }

  const formatted = vaultItems.map((p, idx) => ({
    id: p.id,
    title: p.title,
    cat: p.cat,
    rate: p.rate || 4.9,
    rev: p.rev || 42,
    price: p.v && p.v[0] ? p.v[0].price : 2499,
    mrp: p.v && p.v[0] ? (p.v[0].mrp || Math.round(p.v[0].price * 1.4)) : 3499,
    photo: (p.v && p.v[0] && p.v[0].photo) || (p.imgs && p.imgs[0]) || '',
    v: p.v || [],
    isVaultExclusive: true,
    limitedCraftedPieces: 8 + (idx % 7),
    piecesRemaining: 2 + (idx % 4),
    editionNumber: `No. 0${idx + 1} of 12`,
    artisanSeal: 'OBSIDIAN ATELIER CERTIFIED'
  }));

  res.json({
    success: true,
    data: {
      collection: 'The Private Vault: Atelier Masterpieces',
      description: 'Hand-numbered, ultra-limited accessory drops exclusively for Aura Gold & Obsidian VIP Members.',
      items: formatted
    }
  });
});

// PUT /api/admin/orders/:id/status
app.put('/api/admin/orders/:id/status', guardSuperAdminWrite, async (req, res) => {
  const { status, cancelInfo, returnInfo } = req.body;
  const nextStatus = parseInt(status);
  const order = ORDERS.find(o => o.id === req.params.id);
  if (order) {
    order.status = nextStatus;
    if (cancelInfo !== undefined) order.cancelInfo = cancelInfo;
    if (returnInfo !== undefined) order.returnInfo = returnInfo;
    if (nextStatus === 3 || nextStatus === 11) {
      if (!order.deliveredAt) order.deliveredAt = new Date().toISOString();
    }
    if (nextStatus === 12) {
      order.completedAt = new Date().toISOString();
    }
  }

  if (pool) {
    try {
      let updateSql = 'UPDATE public.orders SET order_status = $1';
      const params = [nextStatus];
      let pIdx = 2;

      if (cancelInfo !== undefined) {
        updateSql += `, cancel_info = $${pIdx++}`;
        params.push(cancelInfo ? JSON.stringify(cancelInfo) : null);
      }
      if (returnInfo !== undefined) {
        updateSql += `, return_info = $${pIdx++}`;
        params.push(returnInfo ? JSON.stringify(returnInfo) : null);
      }
      if (nextStatus === 3 || nextStatus === 11) {
        updateSql += `, delivered_at = COALESCE(delivered_at, NOW())`;
      }
      if (nextStatus === 12) {
        updateSql += `, completed_at = NOW()`;
      }

      updateSql += ` WHERE order_number = $${pIdx};`;
      params.push(req.params.id);

      await pool.query(updateSql, params);
    } catch (e) {
      console.error('[DB] Update order status error:', e.message);
    }
  }

  // If status is refunded (5 or 8) and refundMethod is wallet, credit points immediately!
  if (order && (nextStatus === 5 || nextStatus === 8)) {
    const isWallet = String(order?.cancelInfo?.refundMethod || order?.returnInfo?.refundMethod || '').toUpperCase().includes('WALLET');
    if (isWallet) {
      const userMob = order.mobile || order.addr?.phone || order.addr?.mobile;
      creditWallet(userMob, order.total, order.id, `${nextStatus === 5 ? 'Cancellation' : 'Return'} Refund for Order #${order.id}`).catch(() => {});
    }

    // Restore spent Aura points ONLY if full order cancellation or full order return (forfeited on partial returns)
    const isFullReturnOrCancel = (nextStatus === 5) || (order?.returnInfo?.items?.length >= (order?.items?.length || 1));
    if (isFullReturnOrCancel && order.auraPoints > 0) {
      const userMob = order.mobile || order.addr?.phone || order.addr?.mobile;
      creditWallet(userMob, order.auraPoints, order.id, `Restoration of ${order.auraPoints} spent Aura Points from ${nextStatus === 5 ? 'cancelled' : 'full return of'} Order #${order.id}`).catch(() => {});
    }
  }

  if (order) {
    const statusLabelMap = {
      0: 'Order Placed',
      1: 'In Transit',
      2: 'Out for Delivery',
      3: 'Delivered',
      4: 'Cancellation Requested',
      5: 'Cancelled & Refunded',
      6: 'Return Requested',
      7: 'Return Pickup Scheduled',
      8: 'Returned & Refunded'
    };
    const label = statusLabelMap[nextStatus] || `Status Updated (${nextStatus})`;
    await dispatchOrderNotification({
      orderNumber: req.params.id,
      userMobile: order.mobile || order.addr?.phone || order.addr?.mobile,
      eventType: `STATUS_${nextStatus}`,
      subject: `Order ${req.params.id} · ${label}`,
      messageBody: `Update for your ORAYVE order ${req.params.id}: status is now "${label}".${order.trackingAwb ? ` Tracking AWB: ${order.trackingAwb}.` : ''}`
    });
  }

  res.json({ success: true, message: 'Order status updated', data: { id: req.params.id, status: nextStatus, cancelInfo, returnInfo } });
});

// POST /api/admin/products
app.post('/api/admin/products', guardSuperAdminWrite, (req, res) => {
  const { title, cat, targetGender, design, coupon, imgs, variants, sizes } = req.body;
  if (!title || !cat || !variants || !variants.length) {
    return res.status(400).json({ success: false, message: 'Title, category, and variants required' });
  }

  const pid = 'p' + Date.now();
  const catObj = CATEGORIES.find(c => c.name === cat);
  const hsn = catObj ? catObj.hsn : '71171990';
  const catCode = cat.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() || 'ORV';
  const warrantyCode = generateUniqueWarrantyCode(catCode);
  const resolvedGender = ['Men', 'Women', 'Kids', 'Unisex'].includes(targetGender) ? targetGender : inferTargetGender(cat, title, 0);
  const resolvedSizes = getSizesForProduct(cat, title, sizes);

  const newProd = {
    id: pid,
    warrantyCode,
    title: title.trim(),
    cat,
    targetGender: resolvedGender,
    design: (design || 'Classic').trim(),
    hsn,
    rate: 4.8,
    rev: 1,
    views: 0,
    sold: 0,
    coupon: Boolean(coupon),
    imgs: imgs || [],
    sizes: resolvedSizes,
    v: variants.map((x, k) => ({
      id: `${pid}v${k}`,
      sku: `ORV-${cat.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}-${k + 1}`,
      color: x.color,
      hex: x.hex || '#1C1B29',
      photo: x.photo || (imgs && imgs[0]) || '',
      mrp: Math.max(x.mrp || x.price, x.price),
      d: Math.round((1 - x.price / Math.max(x.mrp || x.price, x.price)) * 100),
      price: x.price,
      stock: Math.max(0, x.stock || 0)
    }))
  };

  PRODUCTS.unshift(newProd);

  if (pool) {
    try {
      pool.query(`
        INSERT INTO public.products (product_id, title, category_name, target_gender, slug, design_style, hsn_code, imgs, total_units_sold, warranty_code)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 0, $9)
        ON CONFLICT (product_id) DO NOTHING;
      `, [newProd.id, newProd.title, newProd.cat, newProd.targetGender, newProd.id, newProd.design, newProd.hsn, JSON.stringify(newProd.imgs), newProd.warrantyCode]).catch(() => {});

      for (const v of newProd.v) {
        v.sizeStock = buildSizeStockMap(newProd.sizes, v.stock, v.sizeStock);
        pool.query(`
          INSERT INTO public.product_variants (variant_id, product_id, sku, color_name, color_hex, photo_url, mrp_price, discount_percent, sale_price, stock_quantity, size_stock)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11::jsonb)
          ON CONFLICT (sku) DO UPDATE SET stock_quantity = EXCLUDED.stock_quantity, size_stock = EXCLUDED.size_stock;
        `, [v.id, newProd.id, v.sku, v.color, v.hex, v.photo, v.mrp, v.d, v.price, v.stock, JSON.stringify(v.sizeStock || {})]).catch(() => {});
      }
    } catch (e) {
      console.error('[DB] Error persisting product to Neon:', e.message);
    }
  }

  res.json({ success: true, message: 'Product published', data: newProd });
});

// PUT /api/admin/products/:id
app.put('/api/admin/products/:id', guardSuperAdminWrite, async (req, res) => {
  const index = PRODUCTS.findIndex(p => p.id === req.params.id);
  if (index === -1) return res.status(404).json({ success: false, message: 'Product not found' });
  
  const existing = PRODUCTS[index];
  const { title, cat, design, coupon, imgs, variants, sizes } = req.body;

  PRODUCTS[index] = {
    ...existing,
    title: title ? title.trim() : existing.title,
    cat: cat || existing.cat,
    design: design ? design.trim() : existing.design,
    coupon: coupon !== undefined ? Boolean(coupon) : existing.coupon,
    imgs: imgs || existing.imgs,
    sizes: sizes !== undefined ? getSizesForProduct(cat || existing.cat, title || existing.title, sizes) : (existing.sizes || getSizesForProduct(existing.cat, existing.title)),
    v: variants ? variants.map((x, k) => {
      const prodSizes = sizes !== undefined ? getSizesForProduct(cat || existing.cat, title || existing.title, sizes) : (existing.sizes || getSizesForProduct(existing.cat, existing.title));
      const rawStk = Math.max(0, Number(x.stock) || 0);
      const sStock = buildSizeStockMap(prodSizes, rawStk, x.sizeStock || existing.v[k]?.sizeStock);
      const finalStk = prodSizes.length > 0 && x.sizeStock ? Object.values(sStock).reduce((s, n) => s + (Number(n) || 0), 0) : rawStk;
      return {
        id: `${existing.id}v${k}`,
        sku: existing.v[k] ? existing.v[k].sku : `ORV-${(cat || existing.cat).slice(0, 3).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}-${k + 1}`,
        color: x.color,
        hex: x.hex || existing.v[k]?.hex || '#1C1B29',
        photo: x.photo || existing.v[k]?.photo || (imgs && imgs[0]) || '',
        mrp: Math.max(Number(x.mrp) || Number(x.price) || 0, Number(x.price) || 0),
        d: Math.round((1 - (Number(x.price) || 0) / Math.max(Number(x.mrp) || Number(x.price) || 1, Number(x.price) || 1)) * 100),
        price: Number(x.price) || 0,
        stock: finalStk,
        sizeStock: sStock
      };
    }) : existing.v
  };

  if (pool) {
    try {
      await pool.query(`
        UPDATE public.products 
        SET title = $1, category_name = $2, design_style = $3, imgs = $4, sizes = $5::jsonb
        WHERE product_id = $6;
      `, [PRODUCTS[index].title, PRODUCTS[index].cat, PRODUCTS[index].design, JSON.stringify(PRODUCTS[index].imgs), JSON.stringify(PRODUCTS[index].sizes || []), req.params.id]);

      if (variants && variants.length) {
        for (const v of PRODUCTS[index].v) {
          await pool.query(`
            INSERT INTO public.product_variants (variant_id, product_id, sku, color_name, color_hex, photo_url, mrp_price, discount_percent, sale_price, stock_quantity, size_stock)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11::jsonb)
            ON CONFLICT (sku) DO UPDATE SET 
              color_name = EXCLUDED.color_name,
              color_hex = EXCLUDED.color_hex,
              photo_url = EXCLUDED.photo_url,
              mrp_price = EXCLUDED.mrp_price,
              discount_percent = EXCLUDED.discount_percent,
              sale_price = EXCLUDED.sale_price,
              stock_quantity = EXCLUDED.stock_quantity,
              size_stock = EXCLUDED.size_stock;
          `, [v.id, req.params.id, v.sku, v.color, v.hex, v.photo, v.mrp, v.d, v.price, v.stock, JSON.stringify(v.sizeStock || {})]);
        }
      }
    } catch (e) {
      console.error('[DB] Error updating product in Neon:', e.message);
    }
  }

  res.json({ success: true, message: 'Product updated', data: PRODUCTS[index] });
});

// DELETE /api/admin/products/:id
app.delete('/api/admin/products/:id', guardSuperAdminWrite, async (req, res) => {
  const index = PRODUCTS.findIndex(p => p.id === req.params.id);
  if (index === -1) return res.status(404).json({ success: false, message: 'Product not found' });
  PRODUCTS.splice(index, 1);

  if (pool) {
    try {
      await pool.query('DELETE FROM public.products WHERE product_id = $1;', [req.params.id]);
      await pool.query('DELETE FROM public.product_variants WHERE product_id = $1;', [req.params.id]);
    } catch (e) {
      console.error('[DB] Error deleting product from Neon:', e.message);
    }
  }

  res.json({ success: true, message: 'Product deleted' });
});

// ============================================================================
// VERIFIED BUYER REVIEWS & RATINGS (Live Photos & Text)
// ============================================================================

let PRODUCT_REVIEWS = [
  {
    id: 'rev_1',
    pid: 'p1',
    pTitle: 'Savile Bifold Leather Wallet',
    name: 'Rohit Sharma',
    mobile: '+919876543210',
    date: '20 Nov 2026',
    rate: 5,
    title: 'Superb leather finish & compact design',
    text: 'Great finish and feels genuinely premium for the price. The packaging was lovely and arrived securely in 2 days.',
    photos: [],
    verified: true,
    helpful: 5
  },
  {
    id: 'rev_2',
    pid: 'p1',
    pTitle: 'Savile Bifold Leather Wallet',
    name: 'Neha Kapoor',
    mobile: '+919876543211',
    date: '22 Nov 2026',
    rate: 5,
    title: 'Looks exactly like photos',
    text: 'The stitching is precise and the card slots fit cards without stretching. Highly recommend Orayve for daily carry.',
    photos: [],
    verified: true,
    helpful: 3
  }
];

// GET /api/catalog/products/:id/reviews
app.get('/api/catalog/products/:id/reviews', async (req, res) => {
  const pid = req.params.id;
  if (pool) {
    try {
      const q = await pool.query(`
        SELECT review_id as id, product_id as pid, product_title as "pTitle",
               user_name as name, user_mobile as mobile, rating as rate,
               headline as title, comment as text, photos,
               is_verified_purchase as verified, helpful_votes as helpful,
               to_char(created_at, 'DD Mon YYYY') as date
        FROM public.product_reviews
        WHERE product_id = $1
        ORDER BY created_at DESC;
      `, [pid]);
      if (q.rows.length > 0) {
        return res.json({ success: true, data: q.rows });
      }
    } catch (e) {
      console.error('[DB] Error fetching reviews:', e.message);
    }
  }

  const list = PRODUCT_REVIEWS.filter(r => r.pid === pid);
  res.json({ success: true, data: list });
});

// POST /api/catalog/products/:id/reviews (Authenticated Strict Verified Buyer of THIS product)
app.post('/api/catalog/products/:id/reviews', requireAuth, async (req, res) => {
  const pid = req.params.id;
  const { name, rate, title, text, photos, pTitle } = req.body;
  const mobile = req.user.mobile || '';
  if (!mobile || !rate || !text) {
    return res.status(400).json({ success: false, message: 'Rating, review comment, and authenticated account are required.' });
  }

  const cleanMob = String(mobile).replace(/[^0-9]/g, '').slice(-10);
  const catalogProd = PRODUCTS.find(p => p.id === pid);
  const targetTitle = pTitle || catalogProd?.title || '';

  // Verify purchase of THIS specific product from Neon DB orders or in-memory orders
  let isVerified = false;
  let verifiedProductTitle = targetTitle;

  if (pool) {
    try {
      const qCheck = await pool.query(`
        SELECT oi.product_title 
        FROM public.orders o
        JOIN public.order_items oi ON oi.order_id = o.order_id
        WHERE (RIGHT(regexp_replace(COALESCE(o.user_mobile, ''), '[^0-9]', '', 'g'), 10) = $1
            OR RIGHT(regexp_replace(COALESCE(o.shipping_address_snapshot->>'phone', ''), '[^0-9]', '', 'g'), 10) = $1)
          AND (oi.product_id = $2 OR oi.product_title = $3)
        LIMIT 1;
      `, [cleanMob, pid, targetTitle]);

      if (qCheck.rows.length > 0) {
        isVerified = true;
        if (!verifiedProductTitle) verifiedProductTitle = qCheck.rows[0].product_title;
      }
    } catch (e) {
      console.error('[DB] Purchase verification error:', e.message);
    }
  }

  if (!isVerified) {
    const userOrder = ORDERS.find(o => {
      const om = (o.mobile || o.addr?.phone || o.addr?.mobile || '').replace(/[^0-9]/g, '').slice(-10);
      if (om !== cleanMob) return false;
      return Array.isArray(o.items) && o.items.some(it => it.pid === pid || (targetTitle && it.title === targetTitle));
    });
    if (userOrder) {
      isVerified = true;
    }
  }

  if (!isVerified) {
    return res.status(403).json({
      success: false,
      message: 'Verified Purchase Required: Only buyers who have ordered this product from Orayve can post reviews.'
    });
  }

  const newRev = {
    id: `rev_${Date.now()}`,
    pid,
    pTitle: verifiedProductTitle || pid,
    name: (name || 'Verified Buyer').trim(),
    mobile,
    date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
    rate: Math.min(5, Math.max(1, parseInt(rate) || 5)),
    title: (title || 'Verified Purchase').trim(),
    text: text.trim(),
    photos: Array.isArray(photos) ? photos : [],
    verified: true,
    helpful: 0
  };

  PRODUCT_REVIEWS.unshift(newRev);

  if (pool) {
    try {
      await pool.query(`
        INSERT INTO public.product_reviews (product_id, product_title, user_name, user_mobile, rating, headline, comment, photos, is_verified_purchase)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, TRUE);
      `, [newRev.pid, newRev.pTitle, newRev.name, newRev.mobile, newRev.rate, newRev.title, newRev.text, JSON.stringify(newRev.photos)]);
    } catch (e) {
      console.error('[DB] Insert review error:', e.message);
    }
  }

  res.json({ success: true, message: 'Verified review published successfully!', data: newRev });
});

// Categories CRUD
app.post('/api/admin/categories', guardSuperAdminWrite, async (req, res) => {
  const { name, hsn } = req.body;
  if (!name) return res.status(400).json({ success: false, message: 'Category name required' });
  const trimName = name.trim();
  const trimHsn = (hsn || '').trim();
  if (CATEGORIES.some(c => c.name.toLowerCase() === trimName.toLowerCase())) {
    return res.status(409).json({ success: false, message: 'Category already exists' });
  }
  const newCat = { name: trimName, hsn: trimHsn };
  CATEGORIES.push(newCat);

  if (pool) {
    try {
      const slug = trimName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      await pool.query(`
        INSERT INTO public.categories (name, slug, hsn_code, is_active)
        VALUES ($1, $2, $3, TRUE)
        ON CONFLICT (name) DO NOTHING;
      `, [trimName, slug, trimHsn]);
      pool.query(`
        INSERT INTO catalog_schema.categories (name, slug, hsn_code, is_active)
        VALUES ($1, $2, $3, TRUE)
        ON CONFLICT (name) DO NOTHING;
      `, [trimName, slug, trimHsn]).catch(() => {});
    } catch (e) {
      console.error('[DB] Error inserting category in DB:', e.message);
    }
  }

  res.json({ success: true, message: 'Category created', data: newCat });
});

app.put('/api/admin/categories/:name', guardSuperAdminWrite, async (req, res) => {
  const oldName = req.params.name;
  const { name, hsn } = req.body;
  const cat = CATEGORIES.find(c => c.name === oldName);
  if (!cat) return res.status(404).json({ success: false, message: 'Category not found' });

  const trimName = (name || oldName).trim();
  const trimHsn = (hsn || cat.hsn || '').trim();
  cat.name = trimName;
  cat.hsn = trimHsn;

  // Cascade update to in-memory products
  PRODUCTS.forEach(p => {
    if (p.cat === oldName) {
      p.cat = trimName;
      p.hsn = trimHsn;
    }
  });

  if (pool) {
    try {
      const newSlug = trimName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      await pool.query(`
        UPDATE public.categories 
        SET name = $1, slug = $2, hsn_code = $3
        WHERE name = $4;
      `, [trimName, newSlug, trimHsn, oldName]);
      await pool.query(`
        UPDATE public.products
        SET category_name = $1, hsn_code = $2
        WHERE category_name = $3;
      `, [trimName, trimHsn, oldName]);
      pool.query(`
        UPDATE catalog_schema.categories 
        SET name = $1, slug = $2, hsn_code = $3
        WHERE name = $4;
      `, [trimName, newSlug, trimHsn, oldName]).catch(() => {});
    } catch (e) {
      console.error('[DB] Error updating category in DB:', e.message);
    }
  }

  res.json({ success: true, message: 'Category updated and products cascaded', data: cat });
});

app.delete('/api/admin/categories/:name', guardSuperAdminWrite, async (req, res) => {
  const name = req.params.name;
  if (PRODUCTS.some(p => p.cat === name)) {
    return res.status(400).json({ success: false, message: 'Cannot delete: Delete or move its products first' });
  }
  CATEGORIES = CATEGORIES.filter(c => c.name !== name);

  if (pool) {
    try {
      await pool.query('DELETE FROM public.categories WHERE name = $1;', [name]);
      pool.query('DELETE FROM catalog_schema.categories WHERE name = $1;', [name]).catch(() => {});
    } catch (e) {
      console.error('[DB] Error deleting category from DB:', e.message);
    }
  }

  res.json({ success: true, message: 'Category deleted' });
});

// Users CRUD (Admin)
app.get('/api/admin/users', async (req, res) => {
  if (pool) {
    try {
      const q = await pool.query(`
        SELECT u.full_name as name, COALESCE(u.age, 25) as age, COALESCE(u.gender, 'Not set') as gender, COALESCE(u.email, '') as email, 
               u.mobile_number as mobile, COALESCE(u.is_banned, FALSE) as banned, 
               COALESCE(to_char(u.created_at, 'DD/MM/YYYY'), '23/11/2026') as at,
               COALESCE(w.balance_points, 500) as points,
               COALESCE(to_char(w.updated_at, 'DD/MM/YYYY HH24:MI'), 'Active') as wallet_updated
        FROM public.users u
        LEFT JOIN public.user_wallets w ON (w.user_mobile = u.mobile_number OR w.user_mobile = RIGHT(u.mobile_number, 10))
        ORDER BY u.created_at DESC;
      `);
      if (q.rows.length > 0) {
        return res.json({ success: true, data: q.rows });
      }
    } catch (e) {
      console.error('[DB] Error fetching users:', e.message);
    }
  }
  const mapped = USERS.map(u => {
    const { password_hash, ...safeU } = u;
    return { ...safeU, points: safeU.points !== undefined ? safeU.points : 500 };
  });
  res.json({ success: true, data: mapped });
});

// Real-Time SSE Clients for Instant User Aura Wallet Updates
const WALLET_SSE_CLIENTS = new Map();

function pushWalletSseUpdate(cleanMob, payload) {
  const clients = WALLET_SSE_CLIENTS.get(cleanMob);
  if (!clients || clients.size === 0) return;
  const msg = `event: wallet_update\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const clientRes of clients) {
    try {
      clientRes.write(msg);
    } catch {}
  }
}

app.get('/api/wallet/stream', requireStreamAuth, (req, res) => {
  const cleanMob = String(isAdminRole(req.user.role) && req.query.mobile ? req.query.mobile : (req.user.mobile || '')).replace(/[^0-9]/g, '').slice(-10);
  if (!cleanMob) return res.status(400).end();

  // Global SSE cap (prevent connection exhaustion DoS)
  let totalSse = 0;
  for (const s of WALLET_SSE_CLIENTS.values()) totalSse += s.size;
  if (totalSse >= 500) {
    return res.status(503).json({ success: false, message: 'Live stream capacity reached.' });
  }

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();
  res.write(':connected\n\n');

  if (!WALLET_SSE_CLIENTS.has(cleanMob)) WALLET_SSE_CLIENTS.set(cleanMob, new Set());
  const userSet = WALLET_SSE_CLIENTS.get(cleanMob);
  if (userSet.size >= 4) {
    const oldest = userSet.values().next().value;
    userSet.delete(oldest);
    try { oldest.end(); } catch {}
  }
  userSet.add(res);

  const keepalive = setInterval(() => {
    try { res.write(':ping\n\n'); } catch {}
  }, 25000);

  req.on('close', () => {
    clearInterval(keepalive);
    const set = WALLET_SSE_CLIENTS.get(cleanMob);
    if (set) {
      set.delete(res);
      if (set.size === 0) WALLET_SSE_CLIENTS.delete(cleanMob);
    }
  });
});

// Admin Aura Wallet Points Adjustment API
app.post('/api/admin/wallets/adjust', guardSuperAdminWrite, async (req, res) => {
  const { mobile, points, type, description } = req.body;
  if (!mobile || points === undefined) {
    return res.status(400).json({ success: false, message: 'Mobile and points required' });
  }
  const cleanMob = String(mobile).replace(/[^0-9]/g, '').slice(-10);
  const numPoints = Number(points);
  const delta = Math.round(numPoints);
  if (!Number.isFinite(numPoints) || delta === 0) {
    return res.status(400).json({ success: false, message: 'Points change must be a valid non-zero number' });
  }
  const isCredit = type !== 'DEBIT';
  const change = isCredit ? Math.abs(delta) : -Math.abs(delta);

  let newBalance = 500;
  if (pool) {
    try {
      const q = await pool.query(`
        INSERT INTO public.user_wallets (user_mobile, balance_points, updated_at)
        VALUES ($1, GREATEST(0, 500 + $2), NOW())
        ON CONFLICT (user_mobile)
        DO UPDATE SET balance_points = GREATEST(0, public.user_wallets.balance_points + $2), updated_at = NOW()
        RETURNING balance_points;
      `, [cleanMob, change]);

      if (q.rows.length > 0) newBalance = q.rows[0].balance_points;

      await pool.query(`
        INSERT INTO public.wallet_transactions (user_mobile, type, points, amount, description, status)
        VALUES ($1, $2, $3::int, $4::numeric, $5, 'SUCCESS');
      `, [cleanMob, isCredit ? 'CREDIT' : 'DEBIT', Math.abs(delta), Math.abs(delta), description || (isCredit ? 'Admin loyalty bonus' : 'Admin adjustment')]);
    } catch (e) {
      console.error('[DB] Admin wallet adjust error:', e.message);
    }
  }

  const u = USERS.find(x => x.mobile.replace(/[^0-9]/g, '').slice(-10) === cleanMob);
  if (u) {
    u.points = Math.max(0, (u.points || 500) + change);
    newBalance = u.points;
  }

  const existingMemTxs = MEMORY_WALLET_TXS.get(cleanMob) || [
    {
      id: 'tx_init',
      type: 'CREDIT',
      points: 500,
      amount: 500,
      description: 'Welcome to ORAYVE Aura Club Membership Bonus',
      status: 'SUCCESS',
      date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    }
  ];
  const newTx = {
    id: 'tx_adj_' + Date.now(),
    type: isCredit ? 'CREDIT' : 'DEBIT',
    points: Math.abs(delta),
    amount: Math.abs(delta),
    description: description || (isCredit ? 'Admin loyalty bonus' : 'Admin adjustment'),
    status: 'SUCCESS',
    date: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
  };
  MEMORY_WALLET_TXS.set(cleanMob, [newTx, ...existingMemTxs]);

  // Push instant real-time update to any live connected user browser
  pushWalletSseUpdate(cleanMob, { balancePoints: newBalance, transaction: newTx });

  res.json({
    success: true,
    message: `Wallet successfully ${isCredit ? 'credited' : 'adjusted'} by ${Math.abs(delta)} points. New balance: ${newBalance} Pts`,
    data: { mobile: cleanMob, points: newBalance, transaction: newTx }
  });
});

app.post('/api/admin/users', async (req, res) => {
  const { name, age, email, mobile, password, gender } = req.body;
  if (!name || !age || !email || !mobile) return res.status(400).json({ success: false, message: 'All fields required' });
  const m = mobile.trim();
  const em = email.trim();
  const normalizedGender = ['Men', 'Women', 'Kids', 'Other', 'Prefer not to say'].includes(String(gender || '').trim())
    ? String(gender).trim()
    : 'Prefer not to say';
  const passHash = password && String(password).trim().length >= 8 ? bcrypt.hashSync(String(password).trim(), 10) : null;

  if (pool) {
    try {
      const existing = await pool.query('SELECT 1 FROM public.users WHERE mobile_number = $1 OR email = $2', [m, em]);
      if (existing.rows.length > 0) return res.status(409).json({ success: false, message: 'User already exists' });
      await pool.query(`
        INSERT INTO public.users (full_name, age, gender, email, mobile_number, password_hash, role, is_banned)
        VALUES ($1, $2, $3, $4, $5, $6, 'ROLE_USER', FALSE)
        ON CONFLICT (mobile_number) DO NOTHING;
      `, [name.trim(), parseInt(age), normalizedGender, em, m, passHash]);
      await pool.query(`
        INSERT INTO auth_schema.users (full_name, age, gender, email, mobile_number, password_hash, role, is_banned)
        VALUES ($1, $2, $3, $4, $5, $6, 'ROLE_USER', FALSE)
        ON CONFLICT (mobile_number) DO NOTHING;
      `, [name.trim(), parseInt(age), normalizedGender, em, m, passHash]);
    } catch (e) {
      console.error('[DB] Admin user create error:', e.message);
    }
  } else {
    if (USERS.some(u => u.mobile === m)) return res.status(409).json({ success: false, message: 'Mobile exists' });
  }

  const nu = { name: name.trim(), age: parseInt(age), gender: normalizedGender, email: em, mobile: m, password_hash: passHash, at: new Date().toLocaleDateString('en-IN'), banned: false };
  USERS.push(nu);
  const { password_hash: _ph, ...safeNu } = nu;
  res.json({ success: true, message: 'User created', data: safeNu });
});

app.patch('/api/admin/users/:mobile/ban', guardSuperAdminWrite, async (req, res) => {
  const m = req.params.mobile;
  let bannedVal = req.body.banned !== undefined ? !!req.body.banned : true;

  const u = USERS.find(u => u.mobile === m);
  if (u) {
    u.banned = req.body.banned !== undefined ? !!req.body.banned : !u.banned;
    bannedVal = u.banned;
  }

  if (pool) {
    try {
      await pool.query('UPDATE public.users SET is_banned = $1 WHERE mobile_number = $2;', [bannedVal, m]);
      await pool.query('UPDATE auth_schema.users SET is_banned = $1 WHERE mobile_number = $2;', [bannedVal, m]);
    } catch (e) {
      console.error('[DB] Admin user ban error:', e.message);
    }
  }

  res.json({ success: true, message: bannedVal ? 'User banned' : 'User unbanned', data: { mobile: m, banned: bannedVal } });
});

// DELETE /api/admin/users/:mobile (Cascading Deletion of User, Past Orders, Reviews, and Aura Bank Refund Settlement)
app.delete('/api/admin/users/:mobile', guardSuperAdminWrite, async (req, res) => {
  const m = (req.params.mobile || '').trim();
  const cleanDigits = m.replace(/[^0-9]/g, '');
  const last10 = cleanDigits.slice(-10);

  if (!last10) {
    return res.status(400).json({ success: false, message: 'Valid mobile number required' });
  }

  // 1. Identify Target User Information
  let targetUser = USERS.find(u => (u.mobile || '').replace(/[^0-9]/g, '').endsWith(last10));
  if (!targetUser && pool) {
    try {
      const uRes = await pool.query(
        "SELECT full_name as name, mobile_number as mobile, email, age, wallet_points as points, created_at FROM public.users WHERE RIGHT(regexp_replace(mobile_number, '[^0-9]', '', 'g'), 10) = $1 OR mobile_number = $2",
        [last10, cleanDigits]
      );
      if (uRes.rows.length) targetUser = uRes.rows[0];
    } catch (e) {
      console.error('[DB] Error finding user for cascade deletion:', e.message);
    }
  }

  const userName = targetUser ? (targetUser.name || targetUser.full_name || 'Customer') : 'Customer';
  const userMobile = targetUser ? (targetUser.mobile || targetUser.mobile_number || m) : m;
  const userPoints = targetUser && targetUser.points !== undefined ? targetUser.points : (targetUser && targetUser.wallet_points !== undefined ? targetUser.wallet_points : 500);

  // 2. Locate User's Past Orders & Last Placed Order
  const userOrdersInMem = ORDERS.filter(o => {
    const oMob = (o.mobile || o.addr?.phone || o.addr?.mobile || '').replace(/[^0-9]/g, '');
    return oMob.endsWith(last10);
  });

  let dbOrders = [];
  let lastOrderInfo = userOrdersInMem[0] || null;

  if (pool) {
    try {
      const oRes = await pool.query(`
        SELECT order_id, order_number, payment_method, shipping_address_snapshot, created_at 
        FROM public.orders 
        WHERE RIGHT(regexp_replace(COALESCE(user_mobile, ''), '[^0-9]', '', 'g'), 10) = $1
           OR RIGHT(regexp_replace(COALESCE(shipping_address_snapshot::jsonb->>'phone', ''), '[^0-9]', '', 'g'), 10) = $1
        ORDER BY created_at DESC;
      `, [last10]);
      dbOrders = oRes.rows;
      if (oRes.rows.length && !lastOrderInfo) {
        lastOrderInfo = {
          id: oRes.rows[0].order_number,
          pay: oRes.rows[0].payment_method
        };
      }
    } catch (e) {
      console.error('[DB] Error finding orders for deleted user:', e.message);
    }
  }

  const lastOrderNum = lastOrderInfo ? (lastOrderInfo.id || lastOrderInfo.order_number) : (userOrdersInMem[0]?.id || 'ORD-LAST');
  const lastOrderPayment = lastOrderInfo ? (lastOrderInfo.pay || lastOrderInfo.payment_method || 'UPI / Bank Source') : 'Original Bank / Payment Method';
  const deletedOrdersCount = Math.max(userOrdersInMem.length, dbOrders.length);

  // 3. Count User Reviews
  const userReviewsInMem = PRODUCT_REVIEWS.filter(r => (r.mobile && r.mobile.replace(/[^0-9]/g, '').endsWith(last10)));
  let deletedReviewsCount = userReviewsInMem.length;

  if (pool) {
    try {
      const rRes = await pool.query(`
        SELECT count(*) as count FROM public.product_reviews
        WHERE RIGHT(regexp_replace(COALESCE(user_mobile, ''), '[^0-9]', '', 'g'), 10) = $1;
      `, [last10]);
      if (rRes.rows.length) {
        deletedReviewsCount = Math.max(deletedReviewsCount, parseInt(rRes.rows[0].count) || 0);
      }
    } catch (e) {
      console.error('[DB] Error counting reviews for user:', e.message);
    }
  }

  // 4. Cascade Delete from Neon PostgreSQL
  if (pool) {
    try {
      // Delete reviews
      await pool.query(`
        DELETE FROM public.product_reviews 
        WHERE RIGHT(regexp_replace(COALESCE(user_mobile, ''), '[^0-9]', '', 'g'), 10) = $1;
      `, [last10]);

      // Delete order items and orders
      if (dbOrders.length > 0) {
        const orderIds = dbOrders.map(o => o.order_id);
        await pool.query(`DELETE FROM public.order_items WHERE order_id = ANY($1::int[]);`, [orderIds]);
        await pool.query(`DELETE FROM public.orders WHERE order_id = ANY($1::int[]);`, [orderIds]);
      } else {
        await pool.query(`
          DELETE FROM public.orders 
          WHERE RIGHT(regexp_replace(COALESCE(user_mobile, ''), '[^0-9]', '', 'g'), 10) = $1;
        `, [last10]);
      }

      // Delete user
      await pool.query(`
        DELETE FROM public.users 
        WHERE RIGHT(regexp_replace(mobile_number, '[^0-9]', '', 'g'), 10) = $1 OR mobile_number = $2;
      `, [last10, cleanDigits]);
      await pool.query(`
        DELETE FROM auth_schema.users 
        WHERE RIGHT(regexp_replace(mobile_number, '[^0-9]', '', 'g'), 10) = $1 OR mobile_number = $2;
      `, [last10, cleanDigits]);

      console.log(`[DB] Cascade deleted user ${userName} (${m}): ${deletedOrdersCount} orders, ${deletedReviewsCount} reviews.`);
    } catch (e) {
      console.error('[DB] Admin user cascade delete error:', e.message);
    }
  }

  // 5. Cascade Delete from Memory
  USERS = USERS.filter(u => !(u.mobile || '').replace(/[^0-9]/g, '').endsWith(last10));
  ADDRESSES = ADDRESSES.filter(a => !(a.m || a.phone || '').replace(/[^0-9]/g, '').endsWith(last10));
  ORDERS = ORDERS.filter(o => !((o.mobile || o.addr?.phone || o.addr?.mobile || '').replace(/[^0-9]/g, '').endsWith(last10)));
  PRODUCT_REVIEWS = PRODUCT_REVIEWS.filter(r => !(r.mobile && r.mobile.replace(/[^0-9]/g, '').endsWith(last10)));

  // 6. Generate Aura Points Bank Refund Settlement Notification
  const randArn = 'ARN-REF-' + Math.floor(10000000 + Math.random() * 90000000);
  const settleMessage = `User ${userName} (+91 ${userMobile}) deleted, and the ${userPoints} aura points will be credit to their bank of last order placed (${lastOrderNum}). Bank ARN: ${randArn}. ${deletedOrdersCount} past order(s) and ${deletedReviewsCount} review(s) purged.`;

  const newNotif = {
    id: 'NOTIF-' + Date.now() + '-' + Math.floor(100 + Math.random() * 900),
    type: 'USER_DELETED_SETTLEMENT',
    title: 'User Deleted & Aura Points Bank Refund Initiated',
    userName,
    userMobile,
    auraPoints: userPoints,
    refundAmount: userPoints,
    lastOrder: lastOrderNum,
    paymentSource: lastOrderPayment,
    arn: randArn,
    message: `User deleted, and the aura points will be credit to their bank of last order placed.`,
    fullMessage: settleMessage,
    deletedOrdersCount,
    deletedReviewsCount,
    timestamp: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
    createdAt: new Date().toISOString()
  };

  ADMIN_NOTIFICATIONS.unshift(newNotif);

  // Persist notification to Neon DB
  if (pool) {
    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS public.admin_notifications (
          id VARCHAR(64) PRIMARY KEY,
          type VARCHAR(64) NOT NULL,
          title VARCHAR(255) NOT NULL,
          user_name VARCHAR(255),
          user_mobile VARCHAR(32),
          aura_points INT DEFAULT 0,
          refund_amount NUMERIC(10, 2) DEFAULT 0,
          last_order VARCHAR(64),
          arn VARCHAR(64),
          message TEXT NOT NULL,
          deleted_orders_count INT DEFAULT 0,
          deleted_reviews_count INT DEFAULT 0,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
      `);
      await pool.query(`
        INSERT INTO public.admin_notifications (id, type, title, user_name, user_mobile, aura_points, refund_amount, last_order, arn, message, deleted_orders_count, deleted_reviews_count)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12);
      `, [
        newNotif.id,
        newNotif.type,
        newNotif.title,
        newNotif.userName,
        newNotif.userMobile,
        newNotif.auraPoints,
        newNotif.refundAmount,
        newNotif.lastOrder,
        newNotif.arn,
        newNotif.message,
        newNotif.deletedOrdersCount,
        newNotif.deletedReviewsCount
      ]);
    } catch (e) {
      console.error('[DB] Error persisting admin notification:', e.message);
    }
  }

  res.json({
    success: true,
    message: `User deleted, and the aura points will be credit to their bank of last order placed.`,
    notification: newNotif,
    deletedOrdersCount,
    deletedReviewsCount,
    auraPointsRefunded: userPoints,
    lastOrder: lastOrderNum
  });
});

// GET /api/admin/notifications (List all system audit & settlement notifications)
app.get('/api/admin/notifications', async (req, res) => {
  if (pool) {
    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS public.admin_notifications (
          id VARCHAR(64) PRIMARY KEY,
          type VARCHAR(64) NOT NULL,
          title VARCHAR(255) NOT NULL,
          user_name VARCHAR(255),
          user_mobile VARCHAR(32),
          aura_points INT DEFAULT 0,
          refund_amount NUMERIC(10, 2) DEFAULT 0,
          last_order VARCHAR(64),
          arn VARCHAR(64),
          message TEXT NOT NULL,
          deleted_orders_count INT DEFAULT 0,
          deleted_reviews_count INT DEFAULT 0,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
      `);
      const q = await pool.query(`
        SELECT id, type, title, user_name as "userName", user_mobile as "userMobile",
               aura_points as "auraPoints", refund_amount as "refundAmount",
               last_order as "lastOrder", arn, message,
               deleted_orders_count as "deletedOrdersCount",
               deleted_reviews_count as "deletedReviewsCount",
               to_char(created_at, 'DD Mon YYYY, HH12:MI AM') as timestamp,
               created_at as "createdAt"
        FROM public.admin_notifications
        ORDER BY created_at DESC;
      `);
      if (q.rows.length > 0) {
        return res.json({ success: true, data: q.rows });
      }
    } catch (e) {
      console.error('[DB] Error querying notifications:', e.message);
    }
  }
  res.json({ success: true, data: ADMIN_NOTIFICATIONS });
});

// DELETE /api/admin/notifications/:id (Delete individual notification)
app.delete('/api/admin/notifications/:id', guardSuperAdminWrite, async (req, res) => {
  const notifId = req.params.id;
  ADMIN_NOTIFICATIONS = ADMIN_NOTIFICATIONS.filter(n => n.id !== notifId);
  if (pool) {
    try {
      await pool.query('DELETE FROM public.admin_notifications WHERE id = $1;', [notifId]);
    } catch (e) {}
  }
  res.json({ success: true, message: 'Notification removed' });
});

// DELETE /api/admin/notifications (Clear all notifications)
app.delete('/api/admin/notifications', guardSuperAdminWrite, async (req, res) => {
  ADMIN_NOTIFICATIONS = [];
  if (pool) {
    try {
      await pool.query('DELETE FROM public.admin_notifications;');
    } catch (e) {}
  }
  res.json({ success: true, message: 'All notifications cleared' });
});

// Coupons CRUD (Admin) - Full PostgreSQL Persistence
app.get('/api/admin/coupons', async (req, res) => {
  if (pool) {
    try {
      const q = await pool.query(`
        SELECT code, 
               COALESCE(type, discount_type, 'P') as type, 
               COALESCE(val, discount_value, 0) as val, 
               COALESCE(NULLIF(max_discount, 1000000), NULLIF(max_discount_cap, 1000000), max_discount, max_discount_cap, 500) as max_discount, 
               COALESCE(NULLIF(min_order, 0), NULLIF(min_order_amount, 0), min_order, min_order_amount, 0) as min_order, 
               is_active 
        FROM public.coupons 
        ORDER BY created_at DESC;
      `);
      if (q.rows.length > 0) {
        const allList = q.rows.map(r => ({
          code: r.code,
          type: r.type,
          val: parseFloat(r.val),
          max: parseFloat(r.max_discount || (r.type === 'P' ? 500 : r.val)),
          min: parseFloat(r.min_order || 0),
          on: Boolean(r.is_active)
        }));
        return res.json({ success: true, data: allList });
      }
    } catch (e) {
      console.error('[DB] Error querying admin coupons:', e.message);
    }
  }
  res.json({ success: true, data: COUPONS });
});

app.post('/api/admin/coupons', guardSuperAdminWrite, async (req, res) => {
  const { code, type, val, max, min, on } = req.body;
  const cd = (code || '').trim().toUpperCase();
  if (!cd) return res.status(400).json({ success: false, message: 'Coupon code is required' });

  const couponType = type === 'F' ? 'F' : 'P';
  const valNum = Number(val) || 0;
  const maxNum = couponType === 'P' ? Math.min(9999999, Number(max) || 9999999) : valNum;
  const minNum = Number(min) || 0;
  const isOn = on !== undefined ? Boolean(on) : true;

  const newC = { code: cd, type: couponType, val: valNum, max: maxNum, min: minNum, on: isOn };

  // In-memory update/upsert
  const idx = COUPONS.findIndex(c => c.code === cd);
  if (idx !== -1) {
    COUPONS[idx] = newC;
  } else {
    COUPONS.push(newC);
  }

  // PostgreSQL persistence
  if (pool) {
    try {
      await pool.query(`
        INSERT INTO public.coupons (code, type, val, max_discount, min_order, discount_type, discount_value, max_discount_cap, min_order_amount, is_active, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW())
        ON CONFLICT (code) DO UPDATE SET
          type = EXCLUDED.type,
          val = EXCLUDED.val,
          max_discount = EXCLUDED.max_discount,
          min_order = EXCLUDED.min_order,
          discount_type = EXCLUDED.discount_type,
          discount_value = EXCLUDED.discount_value,
          max_discount_cap = EXCLUDED.max_discount_cap,
          min_order_amount = EXCLUDED.min_order_amount,
          is_active = EXCLUDED.is_active,
          updated_at = NOW();
      `, [cd, couponType, valNum, maxNum, minNum, couponType === 'P' ? 'PERCENT' : 'FLAT', valNum, maxNum, minNum, isOn]);

      pool.query(`
        INSERT INTO order_schema.coupons (code, discount_type, discount_value, min_order_amount, max_discount_cap, is_active)
        VALUES ($1, $2, $3, $4, $5, $6)
        ON CONFLICT (code) DO UPDATE SET
          discount_type = EXCLUDED.discount_type,
          discount_value = EXCLUDED.discount_value,
          min_order_amount = EXCLUDED.min_order_amount,
          max_discount_cap = EXCLUDED.max_discount_cap,
          is_active = EXCLUDED.is_active;
      `, [cd, couponType === 'P' ? 'PERCENT' : 'FLAT', valNum, minNum, maxNum, isOn]).catch(() => {});
    } catch (e) {
      console.error('[DB] Error saving coupon to database:', e.message);
    }
  }

  res.json({ success: true, message: 'Coupon created & persisted successfully', data: newC });
});

app.put('/api/admin/coupons/:code', guardSuperAdminWrite, async (req, res) => {
  const oldCode = req.params.code.toUpperCase();
  const { code, type, val, max, min, on } = req.body;
  const newCode = (code || oldCode).trim().toUpperCase();

  const couponType = type === 'F' ? 'F' : 'P';
  const valNum = Number(val) || 0;
  const maxNum = couponType === 'P' ? Math.min(9999999, Number(max) || 9999999) : valNum;
  const minNum = Number(min) || 0;
  const isOn = on !== undefined ? Boolean(on) : true;

  const updatedC = { code: newCode, type: couponType, val: valNum, max: maxNum, min: minNum, on: isOn };

  // In-memory update
  const idx = COUPONS.findIndex(c => c.code === oldCode);
  if (idx !== -1) {
    COUPONS[idx] = updatedC;
  } else {
    COUPONS.push(updatedC);
  }

  if (pool) {
    try {
      if (oldCode !== newCode) {
        await pool.query('DELETE FROM public.coupons WHERE code = $1;', [oldCode]);
      }
      await pool.query(`
        INSERT INTO public.coupons (code, type, val, max_discount, min_order, discount_type, discount_value, max_discount_cap, min_order_amount, is_active, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW())
        ON CONFLICT (code) DO UPDATE SET
          type = EXCLUDED.type,
          val = EXCLUDED.val,
          max_discount = EXCLUDED.max_discount,
          min_order = EXCLUDED.min_order,
          discount_type = EXCLUDED.discount_type,
          discount_value = EXCLUDED.discount_value,
          max_discount_cap = EXCLUDED.max_discount_cap,
          min_order_amount = EXCLUDED.min_order_amount,
          is_active = EXCLUDED.is_active,
          updated_at = NOW();
      `, [newCode, couponType, valNum, maxNum, minNum, couponType === 'P' ? 'PERCENT' : 'FLAT', valNum, maxNum, minNum, isOn]);
    } catch (e) {
      console.error('[DB] Error updating coupon in DB:', e.message);
    }
  }

  res.json({ success: true, message: 'Coupon updated & persisted successfully', data: updatedC });
});

app.patch('/api/admin/coupons/:code/toggle', guardSuperAdminWrite, async (req, res) => {
  const cd = req.params.code.toUpperCase();
  const c = COUPONS.find(x => x.code === cd);
  const nextOn = c ? !c.on : true;
  if (c) c.on = nextOn;

  if (pool) {
    try {
      await pool.query('UPDATE public.coupons SET is_active = NOT is_active, updated_at = NOW() WHERE code = $1;', [cd]);
      pool.query('UPDATE order_schema.coupons SET is_active = NOT is_active WHERE code = $1;', [cd]).catch(() => {});
    } catch (e) {
      console.error('[DB] Error toggling coupon in DB:', e.message);
    }
  }

  res.json({ success: true, message: `Coupon is now ${nextOn ? 'Active' : 'Paused'}`, data: c || { code: cd, on: nextOn } });
});

app.delete('/api/admin/coupons/:code', guardSuperAdminWrite, async (req, res) => {
  const cd = req.params.code.toUpperCase();
  COUPONS = COUPONS.filter(c => c.code !== cd);

  if (pool) {
    try {
      await pool.query('DELETE FROM public.coupons WHERE code = $1;', [cd]);
      pool.query('DELETE FROM order_schema.coupons WHERE code = $1;', [cd]).catch(() => {});
    } catch (e) {
      console.error('[DB] Error deleting coupon in DB:', e.message);
    }
  }

  res.json({ success: true, message: 'Coupon deleted from database successfully' });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ONLINE',
    brand: 'ORAYVE',
    tagline: 'Small Details. Big Presence.',
    products: PRODUCTS.length,
    categories: CATEGORIES.length,
    users: USERS.length,
    database: pool ? 'Neon PostgreSQL 16' : 'Resilient In-Memory',
    timestamp: new Date().toISOString()
  });
});

// Hydrate initial orders from Neon PostgreSQL
async function loadOrdersFromDatabase() {
  if (!pool) return;
  try {
    const q = await pool.query(`
      SELECT 
        o.order_id,
        o.order_number as id,
        o.invoice_number as inv,
        o.user_mobile as mobile,
        o.shipping_address_snapshot as addr,
        o.subtotal_amount as sub,
        o.discount_amount as disc,
        o.final_amount as total,
        o.payment_method as pay,
        o.order_status as status,
        o.coupon_code as coupon,
        o.created_at as at,
        o.cancel_info as "cancelInfo",
        o.return_info as "returnInfo",
        o.delivered_at as "deliveredAt",
        o.completed_at as "completedAt",
        o.aura_points_redeemed as "auraPoints",
        COALESCE(
          json_agg(
            json_build_object(
              'title', oi.product_title,
              'cat', oi.category_name,
              'color', oi.color_name,
              'sku', oi.sku,
              'hsn', oi.hsn_code,
              'price', oi.unit_price,
              'qty', oi.quantity
            )
          ) FILTER (WHERE oi.order_item_id IS NOT NULL), '[]'
        ) as items
      FROM public.orders o
      LEFT JOIN public.order_items oi ON oi.order_id = o.order_id
      GROUP BY o.order_id
      ORDER BY o.created_at DESC;
    `);
    if (q.rows.length > 0) {
      ORDERS = q.rows.map(r => {
        let parsedAddr = r.addr;
        try {
          if (typeof r.addr === 'string') parsedAddr = JSON.parse(r.addr);
        } catch {}
        let parsedCancel = r.cancelInfo;
        try {
          if (typeof r.cancelInfo === 'string') parsedCancel = JSON.parse(r.cancelInfo);
        } catch {}
        let parsedReturn = r.returnInfo;
        try {
          if (typeof r.returnInfo === 'string') parsedReturn = JSON.parse(r.returnInfo);
        } catch {}
        return {
          id: r.id,
          inv: r.inv,
          mobile: r.mobile,
          at: new Date(r.at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
          status: parseInt(r.status) || 0,
          pay: r.pay,
          coupon: r.coupon || '',
          sub: parseFloat(r.sub),
          disc: parseFloat(r.disc || 0),
          auraPoints: parseInt(r.auraPoints) || 0,
          total: parseFloat(r.total),
          addr: parsedAddr,
          cancelInfo: parsedCancel || undefined,
          returnInfo: parsedReturn || undefined,
          deliveredAt: r.deliveredAt || undefined,
          completedAt: r.completedAt || undefined,
          items: r.items || []
        };
      });
      console.log(`[DB] Successfully loaded ${ORDERS.length} orders from Neon PostgreSQL.`);
    }
  } catch (e) {
    console.error('[DB] Failed loading initial orders from Neon:', e.message);
  }
}

// Hydrate categories from PostgreSQL
async function loadCategoriesFromDatabase() {
  if (!pool) return;
  try {
    const q = await pool.query('SELECT name, hsn_code FROM public.categories ORDER BY category_id ASC;');
    if (q.rows.length > 0) {
      const dbCats = q.rows.map(r => ({ name: r.name, hsn: r.hsn_code || '' }));
      const seen = new Set();
      const merged = [];
      for (const c of [...CATEGORIES, ...dbCats]) {
        if (!seen.has(c.name.toLowerCase())) {
          seen.add(c.name.toLowerCase());
          merged.push(c);
        }
      }
      CATEGORIES = merged;
      console.log(`[DB] Successfully loaded ${CATEGORIES.length} categories from PostgreSQL.`);
    } else {
      for (const c of CATEGORIES) {
        const slug = c.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        await pool.query(`
          INSERT INTO public.categories (name, slug, hsn_code, is_active)
          VALUES ($1, $2, $3, TRUE)
          ON CONFLICT (name) DO NOTHING;
        `, [c.name, slug, c.hsn]);
      }
    }
  } catch (e) {
    console.error('[DB] Failed loading categories from database:', e.message);
  }
}

// Hydrate coupons from PostgreSQL
async function loadCouponsFromDatabase() {
  if (!pool) return;
  try {
    const q = await pool.query(`
      SELECT code, 
             COALESCE(type, discount_type, 'P') as type, 
             COALESCE(val, discount_value, 0) as val, 
             COALESCE(NULLIF(max_discount, 1000000), NULLIF(max_discount_cap, 1000000), max_discount, max_discount_cap, 500) as max_discount, 
             COALESCE(NULLIF(min_order, 0), NULLIF(min_order_amount, 0), min_order, min_order_amount, 0) as min_order, 
             is_active 
      FROM public.coupons 
      ORDER BY created_at ASC;
    `);
    if (q.rows.length > 0) {
      COUPONS = q.rows.map(r => ({
        code: r.code,
        type: r.type,
        val: parseFloat(r.val),
        max: parseFloat(r.max_discount || (r.type === 'P' ? 500 : r.val)),
        min: parseFloat(r.min_order || 0),
        on: Boolean(r.is_active)
      }));
      console.log(`[DB] Successfully loaded ${COUPONS.length} coupons from PostgreSQL.`);
    } else {
      for (const c of COUPONS) {
        await pool.query(`
          INSERT INTO public.coupons (code, type, val, max_discount, min_order, discount_type, discount_value, max_discount_cap, min_order_amount, is_active)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
          ON CONFLICT (code) DO NOTHING;
        `, [c.code, c.type, c.val, c.max, c.min, c.type === 'P' ? 'PERCENT' : 'FLAT', c.val, c.max, c.min, c.on]);
      }
    }
  } catch (e) {
    console.error('[DB] Failed loading coupons from database:', e.message);
  }
}

// Hydrate users from PostgreSQL
async function loadUsersFromDatabase() {
  if (!pool) return;
  try {
    const q = await pool.query(`
      SELECT full_name as name, age, email, mobile_number as mobile, password_hash,
             is_banned as banned, to_char(created_at, 'DD/MM/YYYY') as at
      FROM public.users
      ORDER BY created_at ASC;
    `);
    if (q.rows.length > 0) {
      const dbUsers = q.rows.map(r => ({
        name: r.name,
        age: r.age || 25,
        email: r.email || '',
        mobile: r.mobile,
        password_hash: r.password_hash,
        at: r.at || '23/11/2026',
        banned: Boolean(r.banned)
      }));
      const mobMap = new Map();
      USERS.forEach(u => mobMap.set(u.mobile, u));
      dbUsers.forEach(u => mobMap.set(u.mobile, u));
      USERS = Array.from(mobMap.values());
      console.log(`[DB] Successfully loaded ${USERS.length} users from PostgreSQL.`);
    }
  } catch (e) {
    console.error('[DB] Failed loading users from database:', e.message);
  }
}

// Hydrate user addresses from PostgreSQL
async function loadAddressesFromDatabase() {
  if (!pool) return;
  try {
    const q = await pool.query(`
      SELECT address_id as id, mobile as m, recipient_name as name, phone, street_line1 as street, city, state, pincode as pin
      FROM public.user_addresses
      ORDER BY created_at ASC;
    `);
    if (q.rows.length > 0) {
      const dbAddrs = q.rows.map(r => ({
        id: r.id,
        m: r.m,
        name: r.name,
        phone: r.phone,
        street: r.street,
        city: r.city,
        state: r.state,
        pin: r.pin
      }));
      const idMap = new Map();
      ADDRESSES.forEach(a => idMap.set(a.id, a));
      dbAddrs.forEach(a => idMap.set(a.id, a));
      ADDRESSES = Array.from(idMap.values());
      console.log(`[DB] Successfully loaded ${ADDRESSES.length} addresses from PostgreSQL.`);
    }
  } catch (e) {
    console.error('[DB] Failed loading addresses from database:', e.message);
  }
}

// Synchronize product catalog (including custom admin products) from Neon PostgreSQL
async function loadInventoryFromDatabase() {
  if (!pool) return;
  try {
    await pool.query('ALTER TABLE public.products ADD COLUMN IF NOT EXISTS warranty_code TEXT UNIQUE;').catch(() => {});
    await pool.query('ALTER TABLE public.authenticity_certificates ADD COLUMN IF NOT EXISTS warranty_code TEXT;').catch(() => {});

    // 1. Load any custom products created by admin in public.products
    const qPAll = await pool.query(`
      SELECT p.product_id, p.title, p.category_name, p.design_style, p.hsn_code, p.imgs, p.total_units_sold, p.rating_avg, p.review_count, p.warranty_code,
             COALESCE(
               json_agg(
                 json_build_object(
                   'id', pv.variant_id,
                   'sku', pv.sku,
                   'color', pv.color_name,
                   'hex', pv.color_hex,
                   'photo', pv.photo_url,
                   'mrp', pv.mrp_price,
                   'd', pv.discount_percent,
                   'price', pv.sale_price,
                   'stock', pv.stock_quantity,
                   'sizeStock', COALESCE(pv.size_stock, '{}'::jsonb)
                 )
               ) FILTER (WHERE pv.variant_id IS NOT NULL), '[]'
             ) as variants
      FROM public.products p
      LEFT JOIN public.product_variants pv ON pv.product_id = p.product_id
      GROUP BY p.product_id;
    `);

    const existingIds = new Set(PRODUCTS.map(p => p.id));
    for (const row of qPAll.rows) {
      if (!existingIds.has(row.product_id)) {
        let imgs = [];
        try {
          imgs = typeof row.imgs === 'string' ? JSON.parse(row.imgs) : (row.imgs || []);
        } catch {}
        const customProd = {
          id: row.product_id,
          warrantyCode: row.warranty_code || generateUniqueWarrantyCode(row.category_name || 'ORV', row.product_id),
          title: row.title,
          cat: row.category_name,
          design: row.design_style || 'Classic Signature',
          hsn: row.hsn_code || '71171990',
          rate: parseFloat(row.rating_avg) || 4.8,
          rev: parseInt(row.review_count) || 1,
          views: 0,
          sold: parseInt(row.total_units_sold) || 0,
          coupon: true,
          imgs: imgs,
          v: (row.variants || []).map(v => {
            const pSizes = getSizesForProduct(row.category_name, row.title);
            const rawStk = parseInt(v.stock || 0);
            const sStock = buildSizeStockMap(pSizes, rawStk, v.sizeStock);
            return {
              id: v.id,
              sku: v.sku,
              color: v.color,
              hex: v.hex || '#1C1B29',
              photo: v.photo || (imgs[0] || ''),
              mrp: parseFloat(v.mrp || v.price),
              d: parseFloat(v.d || 0),
              price: parseFloat(v.price),
              stock: rawStk,
              sizeStock: sStock
            };
          })
        };
        customProd.sizes = getSizesForProduct(customProd.cat, customProd.title);
        PRODUCTS.unshift(customProd);
        existingIds.add(row.product_id);
      }
    }

    // 2. Synchronize product stock (including per-size stock) and sales counters
    const qV = await pool.query('SELECT sku, stock_quantity, size_stock FROM public.product_variants;');
    const stockMap = new Map();
    const sizeStockMap = new Map();
    qV.rows.forEach(r => {
      stockMap.set(r.sku, r.stock_quantity);
      if (r.size_stock && typeof r.size_stock === 'object' && Object.keys(r.size_stock).length > 0) {
        sizeStockMap.set(r.sku, r.size_stock);
      }
    });

    const qP = await pool.query('SELECT product_id, title, total_units_sold, warranty_code FROM public.products;');
    const soldMap = new Map();
    const wcMap = new Map();
    qP.rows.forEach(r => {
      soldMap.set(r.title, r.total_units_sold);
      if (r.warranty_code) {
        wcMap.set(r.product_id, r.warranty_code);
        USED_WARRANTY_CODES.add(r.warranty_code);
      }
    });

    for (const p of PRODUCTS) {
      if (soldMap.has(p.title)) {
        p.sold = soldMap.get(p.title);
      }
      if (wcMap.has(p.id)) {
        p.warrantyCode = wcMap.get(p.id);
      } else if (p.warrantyCode) {
        pool.query('UPDATE public.products SET warranty_code = $1 WHERE product_id = $2 AND warranty_code IS NULL;', [p.warrantyCode, p.id]).catch(() => {});
      }
      const pSizes = getSizesForProduct(p.cat, p.title, p.sizes);
      for (const v of p.v) {
        if (stockMap.has(v.sku)) {
          v.stock = stockMap.get(v.sku);
        }
        if (pSizes.length > 0) {
          const dbSizeObj = sizeStockMap.get(v.sku) || null;
          v.sizeStock = buildSizeStockMap(pSizes, v.stock, dbSizeObj);
          if (dbSizeObj) {
            v.stock = Object.values(v.sizeStock).reduce((s, n) => s + (Number(n) || 0), 0);
          }
        }
      }
    }

    try {
      const qVEx = await pool.query('SELECT product_id FROM public.products WHERE is_vault_exclusive = TRUE;');
      const vaultSet = new Set(qVEx.rows.map(r => r.product_id));
      for (const p of PRODUCTS) {
        if (vaultSet.has(p.id)) {
          p.isVaultExclusive = true;
        }
      }
    } catch (e) {
      console.warn('[DB] Vault sync warning:', e.message);
    }
    console.log(`[DB] Synchronized product catalog (${PRODUCTS.length} total products) from Neon PostgreSQL.`);
  } catch (e) {
    console.error('[DB] Failed synchronizing inventory from Neon:', e.message);
  }
}

// User Notification Center: GET /api/notifications & PATCH /api/notifications/read-all
app.get('/api/notifications', requireAuth, async (req, res) => {
  const cleanMob = String(req.user.mobile || '').replace(/[^0-9]/g, '').slice(-10);
  if (!cleanMob) return res.json({ success: true, unreadCount: 0, data: [] });

  let list = ORDER_NOTIFICATIONS.filter(n => n.user_mobile === cleanMob);
  if (pool) {
    try {
      const q = await pool.query(
        'SELECT * FROM public.order_notifications WHERE user_mobile = $1 ORDER BY created_at DESC LIMIT 40;',
        [cleanMob]
      );
      if (q.rows.length > 0) list = q.rows;
    } catch (e) {
      console.error('[DB] Fetch user notifications error:', e.message);
    }
  }
  const unreadCount = list.filter(n => !n.is_read).length;
  res.json({ success: true, unreadCount, data: list });
});

app.patch('/api/notifications/read-all', requireAuth, async (req, res) => {
  const cleanMob = String(req.user.mobile || '').replace(/[^0-9]/g, '').slice(-10);
  ORDER_NOTIFICATIONS.forEach(n => {
    if (n.user_mobile === cleanMob) n.is_read = true;
  });
  if (pool && cleanMob) {
    await pool.query('UPDATE public.order_notifications SET is_read = TRUE WHERE user_mobile = $1;', [cleanMob]).catch(() => {});
  }
  res.json({ success: true, message: 'All notifications marked as read' });
});

app.get('/api/admin/order-notifications', async (req, res) => {
  let list = ORDER_NOTIFICATIONS.slice(0, 60);
  if (pool) {
    try {
      const q = await pool.query('SELECT * FROM public.order_notifications ORDER BY created_at DESC LIMIT 60;');
      if (q.rows.length > 0) list = q.rows;
    } catch {}
  }
  res.json({ success: true, data: list });
});

// ============================================================================
// WHATSAPP CLOUD API WEBHOOK (PUBLIC) & ADMIN 2-WAY INBOX APIS
// ============================================================================
let WHATSAPP_MESSAGES = [];
const WA_VERIFY_TOKEN = process.env.WHATSAPP_VERIFY_TOKEN || 'orayve_wa_verify_2027';

async function saveWhatsappMessage({ waMessageId = '', mobile, name = '', direction = 'INBOUND', text, status = 'RECEIVED' }) {
  const cleanMob = String(mobile || '').replace(/[^0-9]/g, '').slice(-10);
  if (!cleanMob || !text) return null;
  const rec = {
    id: `wamsg_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    wa_message_id: String(waMessageId || ''),
    customer_mobile: cleanMob,
    customer_name: String(name || '').trim() || `Customer +91 ${cleanMob}`,
    direction,
    message_text: String(text || '').slice(0, 2000),
    status,
    created_at: new Date().toISOString()
  };
  WHATSAPP_MESSAGES.unshift(rec);
  if (WHATSAPP_MESSAGES.length > 400) WHATSAPP_MESSAGES.length = 400;
  if (pool) {
    pool.query(`
      INSERT INTO public.whatsapp_messages (id, wa_message_id, customer_mobile, customer_name, direction, message_text, status)
      VALUES ($1, $2, $3, $4, $5, $6, $7);
    `, [rec.id, rec.wa_message_id, rec.customer_mobile, rec.customer_name, rec.direction, rec.message_text, rec.status]).catch(() => {});
  }
  return rec;
}

// Meta Webhook Verification: GET /api/webhooks/whatsapp
app.get('/api/webhooks/whatsapp', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];
  if (mode === 'subscribe' && token === WA_VERIFY_TOKEN && challenge) {
    return res.status(200).send(String(challenge));
  }
  return res.status(403).send('Verification failed');
});

// Meta Incoming WhatsApp Messages & Statuses: POST /api/webhooks/whatsapp
app.post('/api/webhooks/whatsapp', async (req, res) => {
  try {
    const entries = Array.isArray(req.body?.entry) ? req.body.entry : [];
    for (const entry of entries) {
      const changes = Array.isArray(entry?.changes) ? entry.changes : [];
      for (const ch of changes) {
        const val = ch?.value || {};
        const contacts = Array.isArray(val.contacts) ? val.contacts : [];
        const messages = Array.isArray(val.messages) ? val.messages : [];
        for (const msg of messages) {
          const fromRaw = msg.from || '';
          const contact = contacts.find(c => c.wa_id === fromRaw) || contacts[0];
          const custName = contact?.profile?.name || '';
          const msgBody = msg.text?.body || msg.button?.text || `[${msg.type || 'message'}]`;
          await saveWhatsappMessage({
            waMessageId: msg.id || '',
            mobile: fromRaw,
            name: custName,
            direction: 'INBOUND',
            text: msgBody,
            status: 'RECEIVED'
          });
          ADMIN_NOTIFICATIONS.unshift({
            id: `notif_wa_${Date.now()}`,
            title: '💬 New WhatsApp Customer Query',
            message: `${custName || fromRaw}: "${String(msgBody).slice(0, 120)}"`,
            type: 'WHATSAPP',
            date: 'Just now',
            unread: true
          });
        }
      }
    }
  } catch (e) {
    console.warn('[WhatsApp Webhook Error]:', e.message);
  }
  res.status(200).send('EVENT_RECEIVED');
});

// Admin: GET /api/admin/whatsapp-messages
app.get('/api/admin/whatsapp-messages', async (req, res) => {
  let list = WHATSAPP_MESSAGES.slice(0, 150);
  if (pool) {
    try {
      const q = await pool.query('SELECT * FROM public.whatsapp_messages ORDER BY created_at DESC LIMIT 150;');
      if (q.rows.length > 0) list = q.rows;
    } catch {}
  }
  res.json({ success: true, data: list });
});

// Super Admin: POST /api/admin/whatsapp-reply
app.post('/api/admin/whatsapp-reply', guardSuperAdminWrite, async (req, res) => {
  const cleanMob = String(req.body?.mobile || '').replace(/[^0-9]/g, '').slice(-10);
  const text = String(req.body?.message || '').trim();
  if (cleanMob.length !== 10 || !text) {
    return res.status(400).json({ success: false, message: 'Valid 10-digit mobile and reply message required' });
  }
  if (!process.env.WHATSAPP_CLOUD_TOKEN || !process.env.WHATSAPP_PHONE_NUMBER_ID) {
    return res.status(400).json({ success: false, message: 'WHATSAPP_CLOUD_TOKEN and WHATSAPP_PHONE_NUMBER_ID are not configured on server' });
  }
  try {
    const waRes = await fetch(`https://graph.facebook.com/v20.0/${String(process.env.WHATSAPP_PHONE_NUMBER_ID).trim()}/messages`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${String(process.env.WHATSAPP_CLOUD_TOKEN).trim()}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: `91${cleanMob}`,
        type: 'text',
        text: { body: text }
      })
    });
    const waJson = await waRes.json().catch(() => ({}));
    if (!waRes.ok) {
      return res.status(400).json({ success: false, message: waJson?.error?.message || `Meta API HTTP ${waRes.status}` });
    }
    const saved = await saveWhatsappMessage({
      waMessageId: waJson?.messages?.[0]?.id || '',
      mobile: cleanMob,
      name: req.body?.name || '',
      direction: 'OUTBOUND',
      text,
      status: 'SENT'
    });
    res.json({ success: true, message: 'WhatsApp reply sent', data: saved });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message || 'Failed to send WhatsApp reply' });
  }
});

// ============================================================================
// KANPUR HERITAGE & CRAFT ENCYCLOPEDIA (DB + IN-MEMORY CACHE + SUPER ADMIN CRUD)
// ============================================================================
let HERITAGE_ARTICLES = DEFAULT_HERITAGE_ARTICLES.map(a => ({ ...a }));

function normalizeHeritageRow(row) {
  let parsedFacts = [];
  if (Array.isArray(row.facts)) parsedFacts = row.facts;
  else if (typeof row.facts === 'string') {
    try { parsedFacts = JSON.parse(row.facts); } catch { parsedFacts = []; }
  }
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    subtitle: row.subtitle || '',
    section_type: row.section_type || 'category_craft',
    category: row.category || 'Kanpur History',
    era: row.era || 'Craft Evolution · Past to Present',
    read_time: row.read_time || '3 min read',
    hero_image: row.hero_image || '',
    then_image: row.then_image || '',
    now_image: row.now_image || '',
    then_fact: row.then_fact || '',
    now_fact: row.now_fact || '',
    summary: row.summary || '',
    content: row.content || '',
    facts: parsedFacts,
    is_published: row.is_published !== false,
    sort_order: Number(row.sort_order) || 100,
    created_at: row.created_at || new Date().toISOString(),
    updated_at: row.updated_at || new Date().toISOString()
  };
}

async function loadHeritageFromDatabase() {
  if (!pool) return;
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS public.heritage_articles (
        id VARCHAR(64) PRIMARY KEY,
        slug VARCHAR(140) UNIQUE NOT NULL,
        title VARCHAR(255) NOT NULL,
        subtitle TEXT,
        section_type VARCHAR(64) NOT NULL DEFAULT 'category_craft',
        category VARCHAR(120) NOT NULL DEFAULT 'Kanpur History',
        era VARCHAR(120),
        read_time VARCHAR(32) DEFAULT '3 min read',
        hero_image TEXT,
        then_image TEXT,
        now_image TEXT,
        then_fact TEXT,
        now_fact TEXT,
        summary TEXT,
        content TEXT,
        facts JSONB DEFAULT '[]'::jsonb,
        is_published BOOLEAN DEFAULT TRUE,
        sort_order INT DEFAULT 100,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);

    const countRes = await pool.query('SELECT COUNT(*)::int AS cnt FROM public.heritage_articles;');
    const existingCount = countRes.rows[0]?.cnt || 0;
    if (existingCount === 0) {
      for (const a of DEFAULT_HERITAGE_ARTICLES) {
        await pool.query(`
          INSERT INTO public.heritage_articles (
            id, slug, title, subtitle, section_type, category, era, read_time,
            hero_image, then_image, now_image, then_fact, now_fact,
            summary, content, facts, is_published, sort_order
          ) VALUES (
            $1, $2, $3, $4, $5, $6, $7, $8,
            $9, $10, $11, $12, $13,
            $14, $15, $16::jsonb, $17, $18
          ) ON CONFLICT (id) DO NOTHING;
        `, [
          a.id, a.slug, a.title, a.subtitle, a.section_type, a.category, a.era, a.read_time,
          a.hero_image, a.then_image, a.now_image, a.then_fact, a.now_fact,
          a.summary, a.content, JSON.stringify(a.facts || []), a.is_published !== false, a.sort_order || 100
        ]);
      }
    } else {
      // Sync updated authentic images for unedited default seed rows
      for (const a of DEFAULT_HERITAGE_ARTICLES) {
        await pool.query(`
          UPDATE public.heritage_articles
          SET hero_image = $1, then_image = $2, now_image = $3
          WHERE id = $4 AND updated_at = created_at;
        `, [a.hero_image, a.then_image, a.now_image, a.id]);
      }
    }

    const res = await pool.query('SELECT * FROM public.heritage_articles ORDER BY sort_order ASC, created_at ASC;');
    if (res.rows.length > 0) {
      HERITAGE_ARTICLES = res.rows.map(normalizeHeritageRow);
    }
    console.log(`[DB] Successfully loaded ${HERITAGE_ARTICLES.length} Kanpur Heritage Encyclopedia articles from PostgreSQL.`);
  } catch (err) {
    console.error('[DB] Failed loading heritage articles:', err.message);
  }
}

// Public: GET /api/heritage (list published articles with optional section, category, or search q)
app.get('/api/heritage', (req, res) => {
  const { section, category, q } = req.query;
  const queryLower = String(q || '').trim().toLowerCase();
  const list = HERITAGE_ARTICLES
    .filter(a => a.is_published !== false)
    .filter(a => !section || section === 'all' || a.section_type === section)
    .filter(a => !category || category === 'All' || a.category.toLowerCase() === String(category).toLowerCase())
    .filter(a => {
      if (!queryLower) return true;
      const hay = `${a.title} ${a.subtitle} ${a.category} ${a.era} ${a.summary} ${a.content} ${a.then_fact} ${a.now_fact} ${(a.facts || []).join(' ')}`.toLowerCase();
      return hay.includes(queryLower);
    })
    .sort((a, b) => (a.sort_order || 100) - (b.sort_order || 100));

  res.json({ success: true, data: list });
});

// Admin: GET /api/admin/heritage (all articles including drafts)
app.get('/api/admin/heritage', (req, res) => {
  const list = [...HERITAGE_ARTICLES].sort((a, b) => (a.sort_order || 100) - (b.sort_order || 100));
  res.json({ success: true, data: list });
});

// Super Admin: POST /api/admin/heritage (create new article or section)
app.post('/api/admin/heritage', async (req, res) => {
  const body = req.body || {};
  const title = String(body.title || '').trim();
  if (title.length < 3) {
    return res.status(400).json({ success: false, message: 'Article title must be at least 3 characters.' });
  }
  const id = `her-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const rawSlug = String(body.slug || title).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const slug = `${rawSlug || 'article'}-${Date.now().toString(36).slice(-4)}`;
  const factsArr = Array.isArray(body.facts)
    ? body.facts.map(f => String(f || '').trim()).filter(Boolean)
    : String(body.facts || '').split('\n').map(f => f.trim()).filter(Boolean);

  const newArticle = normalizeHeritageRow({
    id,
    slug,
    title,
    subtitle: String(body.subtitle || '').trim(),
    section_type: body.section_type === 'kanpur_history' ? 'kanpur_history' : 'category_craft',
    category: String(body.category || 'Kanpur History').trim(),
    era: String(body.era || 'Craft Evolution · Past to Present').trim(),
    read_time: String(body.read_time || '3 min read').trim(),
    hero_image: String(body.hero_image || '').trim(),
    then_image: String(body.then_image || '').trim(),
    now_image: String(body.now_image || '').trim(),
    then_fact: String(body.then_fact || '').trim(),
    now_fact: String(body.now_fact || '').trim(),
    summary: String(body.summary || '').trim(),
    content: String(body.content || '').trim(),
    facts: factsArr,
    is_published: body.is_published !== false,
    sort_order: Number(body.sort_order) || 50,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  });

  if (pool) {
    try {
      await pool.query(`
        INSERT INTO public.heritage_articles (
          id, slug, title, subtitle, section_type, category, era, read_time,
          hero_image, then_image, now_image, then_fact, now_fact,
          summary, content, facts, is_published, sort_order
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8,
          $9, $10, $11, $12, $13,
          $14, $15, $16::jsonb, $17, $18
        );
      `, [
        newArticle.id, newArticle.slug, newArticle.title, newArticle.subtitle,
        newArticle.section_type, newArticle.category, newArticle.era, newArticle.read_time,
        newArticle.hero_image, newArticle.then_image, newArticle.now_image,
        newArticle.then_fact, newArticle.now_fact, newArticle.summary,
        newArticle.content, JSON.stringify(newArticle.facts), newArticle.is_published, newArticle.sort_order
      ]);
    } catch (err) {
      console.error('[DB] Failed inserting heritage article:', err.message);
      return res.status(500).json({ success: false, message: 'Database error while saving article.' });
    }
  }

  HERITAGE_ARTICLES.push(newArticle);
  res.status(201).json({ success: true, data: newArticle });
});

// Super Admin: PUT /api/admin/heritage/:id (edit/update any article or section)
app.put('/api/admin/heritage/:id', async (req, res) => {
  const { id } = req.params;
  const idx = HERITAGE_ARTICLES.findIndex(a => a.id === id);
  if (idx === -1) {
    return res.status(404).json({ success: false, message: 'Article not found.' });
  }
  const existing = HERITAGE_ARTICLES[idx];
  const body = req.body || {};
  const title = body.title !== undefined ? String(body.title).trim() : existing.title;
  if (!title || title.length < 3) {
    return res.status(400).json({ success: false, message: 'Article title must be at least 3 characters.' });
  }

  let factsArr = existing.facts;
  if (body.facts !== undefined) {
    factsArr = Array.isArray(body.facts)
      ? body.facts.map(f => String(f || '').trim()).filter(Boolean)
      : String(body.facts || '').split('\n').map(f => f.trim()).filter(Boolean);
  }

  const updated = normalizeHeritageRow({
    ...existing,
    ...body,
    id: existing.id,
    slug: existing.slug,
    title,
    facts: factsArr,
    updated_at: new Date().toISOString()
  });

  if (pool) {
    try {
      await pool.query(`
        UPDATE public.heritage_articles
        SET title = $1, subtitle = $2, section_type = $3, category = $4, era = $5, read_time = $6,
            hero_image = $7, then_image = $8, now_image = $9, then_fact = $10, now_fact = $11,
            summary = $12, content = $13, facts = $14::jsonb, is_published = $15, sort_order = $16,
            updated_at = NOW()
        WHERE id = $17;
      `, [
        updated.title, updated.subtitle, updated.section_type, updated.category, updated.era, updated.read_time,
        updated.hero_image, updated.then_image, updated.now_image, updated.then_fact, updated.now_fact,
        updated.summary, updated.content, JSON.stringify(updated.facts), updated.is_published, updated.sort_order,
        id
      ]);
    } catch (err) {
      console.error('[DB] Failed updating heritage article:', err.message);
      return res.status(500).json({ success: false, message: 'Database error while updating article.' });
    }
  }

  HERITAGE_ARTICLES[idx] = updated;
  res.json({ success: true, data: updated });
});

// Super Admin: DELETE /api/admin/heritage/:id
app.delete('/api/admin/heritage/:id', async (req, res) => {
  const { id } = req.params;
  const idx = HERITAGE_ARTICLES.findIndex(a => a.id === id);
  if (idx === -1) {
    return res.status(404).json({ success: false, message: 'Article not found.' });
  }
  if (pool) {
    try {
      await pool.query('DELETE FROM public.heritage_articles WHERE id = $1;', [id]);
    } catch (err) {
      console.error('[DB] Failed deleting heritage article:', err.message);
      return res.status(500).json({ success: false, message: 'Database error while deleting article.' });
    }
  }
  HERITAGE_ARTICLES.splice(idx, 1);
  res.json({ success: true, message: 'Article deleted.' });
});

// ============================================================================
// SERVE PRODUCTION FRONTEND DIRECTLY FROM BACKEND (MIRROR ON RENDER)
// ============================================================================
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const candidates = [
  path.join(__dirname, '..', 'Deployed live', 'Live'),
  path.join(__dirname, '..', 'orayve-frontend', 'dist'),
  path.join(__dirname, 'public')
];
const frontendDist = candidates.find(dir => fs.existsSync(path.join(dir, 'index.html')));

if (frontendDist) {
  console.log(`[ORAYVE] Serving static frontend from: ${frontendDist}`);

  const SITE_BASE = (process.env.SITE_URL || 'https://orayve.in').replace(/\/+$/, '');
  const escapeHtmlAttr = (str) => String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  const escapeXml = (str) => String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

  // Dynamic robots.txt
  app.get('/robots.txt', (req, res) => {
    const base = req.get('host')?.includes('localhost') ? `${req.protocol}://${req.get('host')}` : SITE_BASE;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send([
      'User-agent: *',
      'Allow: /',
      'Disallow: /api/admin',
      'Disallow: /api/checkout',
      'Disallow: /api/wallet',
      'Disallow: /api/users',
      'Disallow: /api/orders',
      `Sitemap: ${base}/sitemap.xml`
    ].join('\n'));
  });

  // Dynamic XML Sitemap covering Home, All Categories (Orayve Shoes, Orayve Bags, etc.), and All Products
  app.get('/sitemap.xml', (req, res) => {
    const base = req.get('host')?.includes('localhost') ? `${req.protocol}://${req.get('host')}` : SITE_BASE;
    const today = new Date().toISOString().slice(0, 10);
    const urls = [
      { loc: `${base}/`, changefreq: 'daily', priority: '1.0' }
    ];
    for (const c of CATEGORIES) {
      if (c && c.name) {
        urls.push({
          loc: `${base}/?cat=${encodeURIComponent(c.name)}&browse=1`,
          changefreq: 'daily',
          priority: '0.9'
        });
      }
    }
    for (const p of PRODUCTS) {
      if (p && p.id) {
        urls.push({
          loc: `${base}/?product=${encodeURIComponent(p.id)}`,
          changefreq: 'weekly',
          priority: '0.8'
        });
      }
    }
    urls.push({
      loc: `${base}/?view=heritage`,
      changefreq: 'weekly',
      priority: '0.9'
    });
    for (const art of HERITAGE_ARTICLES) {
      if (art && art.is_published !== false && art.slug) {
        urls.push({
          loc: `${base}/?view=heritage&article=${encodeURIComponent(art.slug)}`,
          changefreq: 'weekly',
          priority: '0.85'
        });
      }
    }
    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...urls.map(u => `  <url><loc>${escapeXml(u.loc)}</loc><lastmod>${today}</lastmod><changefreq>${u.changefreq}</changefreq><priority>${u.priority}</priority></url>`),
      '</urlset>'
    ].join('\n');
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(xml);
  });

  app.use(express.static(frontendDist, {
    index: false,
    setHeaders: (res, filePath) => {
      if (filePath.endsWith('.html')) {
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
      } else if (filePath.includes(`${path.sep}assets${path.sep}`)) {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      }
    }
  }));

  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/assets/') || /\.(js|css|map|png|jpg|jpeg|svg|webp|ico|xml|txt)$/i.test(req.path)) {
      return next();
    }
    const indexPath = path.join(frontendDist, 'index.html');
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    try {
      let html = fs.readFileSync(indexPath, 'utf8');
      const base = SITE_BASE;
      const qProduct = typeof req.query.product === 'string' ? req.query.product.trim() : '';
      const qCat = typeof req.query.cat === 'string' ? req.query.cat.trim() : '';
      const qView = typeof req.query.view === 'string' ? req.query.view.trim() : '';
      const qArticle = typeof req.query.article === 'string' ? req.query.article.trim() : '';

      let pageTitle = 'ORAYVE — Small Details. Big Presence. | Bags, Shoes, Wallets, Watches & Belts';
      let pageDesc = 'Shop ORAYVE (Orayve.in) for handcrafted Kanpur full-grain leather wallets, bags & backpacks, shoes, luxury watches, belts, handbags & accessories.';
      let canonicalUrl = `${base}/`;
      let ogImage = 'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=1200&q=85';
      let extraJsonLd = null;

      if (qProduct) {
        const prod = PRODUCTS.find(p => p.id === qProduct);
        if (prod) {
          const v0 = prod.v?.[0] || {};
          pageTitle = `${prod.title} — ORAYVE ${prod.cat} | Orayve.in`;
          pageDesc = `Buy ${prod.title} (${prod.cat}) at ORAYVE. Handcrafted Kanpur leathercraft priced at ₹${v0.price || prod.p} with 7-day return & authenticity warranty.`;
          canonicalUrl = `${base}/?product=${encodeURIComponent(prod.id)}`;
          if (v0.photo) ogImage = v0.photo;
          extraJsonLd = {
            '@context': 'https://schema.org',
            '@type': 'Product',
            name: prod.title,
            category: prod.cat,
            sku: v0.sku || prod.id,
            image: ogImage,
            description: pageDesc,
            brand: { '@type': 'Brand', name: 'ORAYVE' },
            offers: {
              '@type': 'Offer',
              url: canonicalUrl,
              priceCurrency: 'INR',
              price: Number(v0.price || prod.p || 999),
              availability: (v0.stock ?? 10) > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock'
            },
            aggregateRating: {
              '@type': 'AggregateRating',
              ratingValue: Number(prod.rate || 4.8),
              reviewCount: Number(prod.rev || 12)
            }
          };
        }
      } else if (qView === 'heritage') {
        const art = qArticle ? HERITAGE_ARTICLES.find(a => a.slug === qArticle || a.id === qArticle) : null;
        if (art) {
          pageTitle = `${art.title} | Kanpur Heritage Encyclopedia — ORAYVE`;
          pageDesc = art.summary || art.subtitle || 'Explore Kanpur leathercraft history and category evolution at ORAYVE.';
          canonicalUrl = `${base}/?view=heritage&article=${encodeURIComponent(art.slug)}`;
          if (art.hero_image) ogImage = art.hero_image;
          extraJsonLd = {
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: art.title,
            description: pageDesc,
            image: ogImage,
            author: { '@type': 'Organization', name: 'ORAYVE Atelier' },
            publisher: { '@type': 'Organization', name: 'ORAYVE', url: base },
            mainEntityOfPage: canonicalUrl
          };
        } else {
          pageTitle = 'Kanpur Heritage & Craft Encyclopedia (1778–Present) | ORAYVE';
          pageDesc = 'Explore the complete history of Kanpur leathercraft from 1778 to present, plus craft evolution stories across every ORAYVE category.';
          canonicalUrl = `${base}/?view=heritage`;
        }
      } else if (qCat && qCat !== 'All Categories') {
        const catItems = PRODUCTS.filter(p => p.cat.toLowerCase() === qCat.toLowerCase());
        const matchedCatName = catItems[0]?.cat || qCat;
        pageTitle = `ORAYVE ${matchedCatName} — Handcrafted Luxury ${matchedCatName} | Orayve.in`;
        pageDesc = `Shop ORAYVE ${matchedCatName} (${catItems.length} curated pieces). Handcrafted Kanpur full-grain leather & precision accessories with 7-day return & warranty.`;
        canonicalUrl = `${base}/?cat=${encodeURIComponent(matchedCatName)}&browse=1`;
        if (catItems[0]?.v?.[0]?.photo) ogImage = catItems[0].v[0].photo;
        extraJsonLd = {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: `ORAYVE ${matchedCatName}`,
          url: canonicalUrl,
          description: pageDesc,
          mainEntity: {
            '@type': 'ItemList',
            numberOfItems: catItems.length,
            itemListElement: catItems.slice(0, 10).map((it, idx) => ({
              '@type': 'ListItem',
              position: idx + 1,
              name: it.title,
              url: `${base}/?product=${encodeURIComponent(it.id)}`
            }))
          }
        };
      } else {
        extraJsonLd = {
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: 'ORAYVE Collections',
          itemListElement: CATEGORIES.map((c, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: `ORAYVE ${c.name}`,
            url: `${base}/?cat=${encodeURIComponent(c.name)}&browse=1`
          }))
        };
      }

      html = html
        .replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtmlAttr(pageTitle)}</title>`)
        .replace(/<meta name="description" content="[^"]*"\s*\/?>/i, `<meta name="description" content="${escapeHtmlAttr(pageDesc)}" />`)
        .replace(/<link rel="canonical" href="[^"]*"\s*\/?>/i, `<link rel="canonical" href="${escapeHtmlAttr(canonicalUrl)}" />`)
        .replace(/<meta property="og:title" content="[^"]*"\s*\/?>/i, `<meta property="og:title" content="${escapeHtmlAttr(pageTitle)}" />`)
        .replace(/<meta property="og:description" content="[^"]*"\s*\/?>/i, `<meta property="og:description" content="${escapeHtmlAttr(pageDesc)}" />`)
        .replace(/<meta property="og:url" content="[^"]*"\s*\/?>/i, `<meta property="og:url" content="${escapeHtmlAttr(canonicalUrl)}" />`)
        .replace(/<meta property="og:image" content="[^"]*"\s*\/?>/i, `<meta property="og:image" content="${escapeHtmlAttr(ogImage)}" />`);

      if (extraJsonLd) {
        const safeJson = JSON.stringify(extraJsonLd).replace(/</g, '\\u003c');
        html = html.replace('</head>', `  <script type="application/ld+json">${safeJson}</script>\n  </head>`);
      }

      const catLinksHtml = CATEGORIES.map(c => `<li><a href="/?cat=${encodeURIComponent(c.name)}&browse=1">ORAYVE ${escapeHtmlAttr(c.name)}</a></li>`).join('');
      const noscriptSeo = `<noscript><main><h1>${escapeHtmlAttr(pageTitle)}</h1><p>${escapeHtmlAttr(pageDesc)}</p><ul>${catLinksHtml}</ul></main></noscript>`;
      html = html.replace('<div id="root"></div>', `<div id="root"></div>\n    ${noscriptSeo}`);

      return res.status(200).type('html').send(html);
    } catch {
      return res.sendFile(indexPath);
    }
  });
}

app.listen(PORT, '0.0.0.0', async () => {
  console.log(`[ORAYVE] API Server listening on 0.0.0.0:${PORT}`);
  await initDatabase();
  await loadAdminUsersFromDb();
  await loadCategoriesFromDatabase();
  await loadCouponsFromDatabase();
  await loadUsersFromDatabase();
  await loadAddressesFromDatabase();
  await loadOrdersFromDatabase();
  await loadInventoryFromDatabase();
  await loadHeritageFromDatabase();
});
