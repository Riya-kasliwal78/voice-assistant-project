const functions = require('firebase-functions');
const admin = require('firebase-admin');
const express = require('express');
const cors = require('cors');

admin.initializeApp();
const db = admin.firestore();

const app = express();
app.use(cors({ origin: true }));
app.use(express.json());

const PRODUCTS_COLLECTION = 'products';
const SEED = [
  { id: 'milk', name: 'Milk', price: 60, unit: 'litre', stock: 20 },
  { id: 'almond-milk', name: 'Almond Milk', price: 120, unit: 'litre', stock: 10 },
  { id: 'banana', name: 'Banana', price: 60, unit: 'dozen', stock: 30 },
  { id: 'apple', name: 'Apple', price: 180, unit: 'kg', stock: 15 },
  { id: 'bread', name: 'Bread', price: 40, unit: 'loaf', stock: 25 },
  { id: 'eggs', name: 'Eggs', price: 72, unit: 'dozen', stock: 12 },
  { id: 'rice', name: 'Rice', price: 80, unit: 'kg', stock: 40 },
  { id: 'salt', name: 'Salt', price: 25, unit: 'kg', stock: 50 },
  { id: 'water', name: 'Water', price: 40, unit: '1L', stock: 100 },
];

async function getInventory() {
  const snapshot = await db.collection(PRODUCTS_COLLECTION).get();
  if (snapshot.empty) {
    const batch = db.batch();
    for (const p of SEED) {
      const ref = db.collection(PRODUCTS_COLLECTION).doc(p.id);
      batch.set(ref, p);
    }
    await batch.commit();
    return SEED;
  }
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
}

app.get('/health', (req, res) => {
  res.json({ ok: true });
});

app.get('/api/products', async (req, res) => {
  try {
    const items = await getInventory();
    res.json({ items });
  } catch (e) {
    console.error('getInventory error:', e);
    res.status(500).json({ error: 'Failed to load products' });
  }
});

app.post('/api/admin/products/:id/stock', async (req, res) => {
  const id = String(req.params.id || '').toLowerCase();
  const newStock = Math.max(0, parseInt(req.body.stock, 10) || 0);
  try {
    const ref = db.collection(PRODUCTS_COLLECTION).doc(id);
    const snap = await ref.get();
    if (!snap.exists) {
      return res.status(404).json({ ok: false, error: 'Product not found' });
    }
    await ref.update({ stock: newStock });
    const product = { id, ...snap.data(), stock: newStock };
    res.json({ ok: true, product });
  } catch (e) {
    console.error('updateStock error:', e);
    res.status(500).json({ ok: false, error: e.message });
  }
});

app.post('/api/checkout/validate', async (req, res) => {
  const items = Array.isArray(req.body.items) ? req.body.items : [];
  try {
    const inventory = await getInventory();
    const invMap = new Map(inventory.map((p) => [p.id, { ...p }]));

    const results = [];
    for (const line of items) {
      const id = String(line.id || '').toLowerCase();
      const requestedQty = Math.max(1, parseInt(line.requestedQty, 10) || 1);
      const product = invMap.get(id);

      if (!product) {
        results.push({
          id,
          requestedQty,
          allowedQty: 0,
          status: 'not_found',
          message: 'Product does not exist in inventory',
        });
        continue;
      }

      if (product.stock <= 0) {
        results.push({
          id: product.id,
          name: product.name,
          requestedQty,
          allowedQty: 0,
          status: 'out_of_stock',
          message: 'Out of stock',
        });
        continue;
      }

      if (product.stock < requestedQty) {
        results.push({
          id: product.id,
          name: product.name,
          requestedQty,
          allowedQty: product.stock,
          status: 'partial',
          message: `Only ${product.stock} available`,
        });
        product.stock = 0;
      } else {
        results.push({
          id: product.id,
          name: product.name,
          requestedQty,
          allowedQty: requestedQty,
          status: 'ok',
          message: 'Full quantity available',
        });
        product.stock -= requestedQty;
      }
    }

    const batch = db.batch();
    for (const [id, p] of invMap) {
      const ref = db.collection(PRODUCTS_COLLECTION).doc(id);
      batch.update(ref, { stock: p.stock });
    }
    await batch.commit();

    res.json({ items: results });
  } catch (e) {
    console.error('checkout/validate error:', e);
    res.status(500).json({ error: e.message });
  }
});

exports.api = functions.https.onRequest(app);
