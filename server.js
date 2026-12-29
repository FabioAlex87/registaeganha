import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const firebaseConfig = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'firebase-applet-config.json'), 'utf8'),
);

const adminApp = initializeApp({ projectId: firebaseConfig.projectId });
const adminAuth = getAuth(adminApp);
const db = getFirestore(adminApp, firebaseConfig.firestoreDatabaseId);

// Comma-separated list of Google account emails that are promoted to admin on sign-in.
const ADMIN_EMAILS = (process.env.ADMIN_EMAILS || '')
  .split(',')
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '32kb' }));

// ---------- helpers ----------
async function verifyRequest(req) {
  const header = req.get('authorization') || '';
  const match = header.match(/^Bearer (.+)$/);
  if (!match) return null;
  try {
    return await adminAuth.verifyIdToken(match[1]);
  } catch {
    return null;
  }
}

function parseEuro(text) {
  if (typeof text === 'number') return text;
  if (!text) return null;
  const n = parseFloat(String(text).replace(/[^\d.,-]/g, '').replace(/\./g, '').replace(',', '.'));
  return Number.isFinite(n) ? n : null;
}

// ---------- API ----------

// Called by the client after every sign-in: upserts the profile and syncs admin bootstrap.
app.post('/api/session', async (req, res) => {
  const token = await verifyRequest(req);
  if (!token) return res.status(401).json({ error: 'unauthenticated' });

  const userRef = db.collection('users').doc(token.uid);
  const snap = await userRef.get();
  const now = FieldValue.serverTimestamp();
  const base = {
    displayName: String(token.name || '').slice(0, 120),
    email: String(token.email || '').slice(0, 200),
    photoURL: String(token.picture || '').slice(0, 500),
    lastLoginAt: now,
  };
  if (snap.exists) {
    await userRef.update(base);
  } else {
    await userRef.set({ ...base, uid: token.uid, status: 'active', prefs: { categories: [] }, createdAt: now });
  }

  const email = String(token.email || '').toLowerCase();
  if (token.email_verified && ADMIN_EMAILS.includes(email)) {
    await db.collection('admins').doc(token.uid).set(
      { uid: token.uid, email, grantedBy: 'bootstrap', createdAt: now },
      { merge: true },
    );
  }
  const adminSnap = await db.collection('admins').doc(token.uid).get();
  const status = snap.exists ? snap.get('status') || 'active' : 'active';
  res.json({ isAdmin: adminSnap.exists, status });
});

// Click counter for "Mais clicados" (server-owned field; clients cannot write it).
const clickWindow = new Map();
app.post('/api/click/:id', async (req, res) => {
  const id = String(req.params.id || '');
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(id)) return res.status(400).end();
  const key = `${req.ip}:${id}`;
  const last = clickWindow.get(key) || 0;
  if (Date.now() - last < 30_000) return res.status(204).end();
  clickWindow.set(key, Date.now());
  if (clickWindow.size > 10_000) clickWindow.clear();
  try {
    const ref = db.collection('products').doc(id);
    const snap = await ref.get();
    if (snap.exists && snap.get('active') === true) {
      await ref.update({ clicks: FieldValue.increment(1) });
    }
  } catch (err) {
    console.error('click error', err);
  }
  res.status(204).end();
});

app.get('/api/health', (_req, res) => res.json({ ok: true }));

// ---------- one-time seed from the legacy JSON catalog ----------
async function seed() {
  const products = db.collection('products');
  const existing = await products.limit(1).get();
  if (existing.empty) {
    const raw = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'products.json'), 'utf8'));
    const batch = db.batch();
    for (const p of raw.products || []) {
      const ref = products.doc(p.id);
      batch.set(ref, {
        title: p.title,
        description: p.description || '',
        category: p.cat,
        price: parseEuro(p.price) ?? 0,
        oldPrice: parseEuro(p.oldPrice),
        img: p.img || '',
        link: p.link,
        isPopular: Boolean(p.isPopular),
        exclusive: false,
        active: true,
        clicks: 0,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
        createdBy: 'seed',
      });
      if (p.coupon) {
        batch.set(db.collection('coupons').doc(p.id), { productId: p.id, code: p.coupon, updatedAt: FieldValue.serverTimestamp() });
      }
    }
    await batch.commit();
    console.log(`Seeded ${raw.products?.length || 0} products`);
  }

  const partners = db.collection('partnerLinks');
  const existingPartners = await partners.limit(1).get();
  if (existingPartners.empty) {
    const raw = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'partners.json'), 'utf8'));
    const batch = db.batch();
    for (const p of raw) {
      const { id, ...rest } = p;
      batch.set(partners.doc(id), {
        img: '',
        ...rest,
        active: true,
        updatedAt: FieldValue.serverTimestamp(),
      });
    }
    await batch.commit();
    console.log(`Seeded ${raw.length} partner links`);
  }
}

// ---------- static SPA ----------
const distDir = path.join(__dirname, 'dist');
app.use(express.static(distDir, { index: false, maxAge: '1h' }));
app.get(/^(?!\/api\/).*/, (_req, res) => {
  res.sendFile(path.join(distDir, 'index.html'));
});

const PORT = Number(process.env.PORT || 8080);
const host = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';
app.listen(PORT, host, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
  seed().catch((err) => console.error('Seed failed', err));
});
