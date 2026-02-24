const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const DATA_FILE = path.join(__dirname, 'inventory.json');

function loadInventory() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      const seed = [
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
      fs.writeFileSync(DATA_FILE, JSON.stringify(seed, null, 2), 'utf8');
      return seed;
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(raw || '[]');
  } catch (e) {
    console.error('Failed to load inventory:', e);
    return [];
  }
}

function saveInventory(items) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(items, null, 2), 'utf8');
  } catch (e) {
    console.error('Failed to save inventory:', e);
  }
}

let inventory = loadInventory();

// Simple health check
app.get('/health', (req, res) => {
  res.json({ ok: true });
});

// Convenience: landing page goes to admin UI
app.get('/', (req, res) => {
  res.redirect('/admin');
});

// Admin UI (basic HTML dashboard for stock updates)
app.get('/admin', (req, res) => {
  // Serve the static admin HTML; redirect keeps URL simple
  res.redirect('/admin.html');
});

// Public: list products with stock
app.get('/api/products', (req, res) => {
  res.json({ items: inventory });
});

// Admin: update stock for a single product
app.post('/api/admin/products/:id/stock', (req, res) => {
  const id = String(req.params.id || '').toLowerCase();
  const newStock = Math.max(0, parseInt(req.body.stock, 10) || 0);
  const product = inventory.find((p) => p.id === id);

  if (!product) {
    return res.status(404).json({ ok: false, error: 'Product not found' });
  }

  product.stock = newStock;
  saveInventory(inventory);

  res.json({ ok: true, product });
});

app.post('/api/checkout/validate', (req, res) => {
  const items = Array.isArray(req.body.items) ? req.body.items : [];

  const results = [];
  const updatedInventory = [...inventory];

  for (const line of items) {
    const id = String(line.id || '').toLowerCase();
    const requestedQty = Math.max(1, parseInt(line.requestedQty, 10) || 1);
    const product = updatedInventory.find((p) => p.id === id);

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
      continue;
    }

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

  inventory = updatedInventory;
  saveInventory(inventory);

  res.json({ items: results });
});

app.listen(PORT, () => {
  console.log(`Inventory backend listening on http://localhost:${PORT}`);
});

