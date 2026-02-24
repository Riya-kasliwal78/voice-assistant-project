/**
 * Canonical database of valid shopping items.
 * All user input is matched against this list - only close matches are accepted.
 * Uses grocery catalog for product info and indicative prices.
 */
import { GROCERY_CATALOG, getProductByName } from './groceryCatalog';

const CANONICAL_ITEMS = [...new Set(GROCERY_CATALOG.map((p) => p.name))];

/** Map plurals to canonical singular for consolidating list items */
const PLURAL_TO_SINGULAR = {
  bananas: 'banana', apples: 'apple', oranges: 'orange', tomatoes: 'tomato',
  potatoes: 'potato', onions: 'onion', carrots: 'carrot', lemons: 'lemon',
  limes: 'lime', grapes: 'grapes', berries: 'berries', eggs: 'eggs',
  tortillas: 'tortilla', bagels: 'bagel',
};

export function toCanonicalItemName(name) {
  const lower = name.trim().toLowerCase();
  return PLURAL_TO_SINGULAR[lower] || lower;
}

function levenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  const d = Array(m + 1).fill(null).map(() => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) d[i][0] = i;
  for (let j = 0; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
    }
  }
  return d[m][n];
}

function similarity(a, b) {
  if (a === b) return 1;
  const maxLen = Math.max(a.length, b.length);
  if (maxLen === 0) return 1;
  const dist = levenshtein(a, b);
  return 1 - dist / maxLen;
}

/**
 * Match user input to the closest canonical item.
 * Returns { item, score, product } if match is good enough, else null.
 * product includes name, category, price (₹), unit.
 */
export function matchToDatabase(rawInput) {
  const raw = rawInput.trim().toLowerCase();
  if (!raw || raw.length < 2) return null;

  let best = { item: null, score: 0 };

  for (const item of CANONICAL_ITEMS) {
    let score = 0;
    if (raw === item) score = 1;
    else if (raw.includes(item) || item.includes(raw)) score = 0.85;
    else {
      const sim = similarity(raw, item);
      if (sim > 0.6) score = sim;
      else if (raw.split(/\s+/).some((w) => w.length >= 2 && similarity(w, item) > 0.7)) score = 0.75;
    }
    if (score > best.score) best = { item, score };
  }

  if (best.score < 0.6) return null;
  const product = getProductByName(best.item);
  const canonicalName = toCanonicalItemName(best.item);
  const canonicalProduct = getProductByName(canonicalName) || product;
  return {
    ...best,
    item: canonicalName,
    product: canonicalProduct || { name: canonicalName, price: null, unit: '' },
  };
}

export function getCanonicalItems() {
  return [...CANONICAL_ITEMS];
}

export { GROCERY_CATALOG, getProductByName } from './groceryCatalog';

/** Find a list item that matches the raw input or canonical name. */
export function findMatchingListItem(items, rawInput, canonicalItem) {
  const targets = [rawInput.toLowerCase().trim(), canonicalItem].filter(Boolean);
  return items.find((i) => {
    const iname = i.name.toLowerCase();
    return targets.some((t) => iname === t || iname.includes(t) || t.includes(iname));
  });
}

/**
 * Find related products when user input doesn't match exactly.
 * e.g. "milkshake" -> milk, almond milk, oat milk (items containing "milk")
 * e.g. "choclate" -> chocolate (fuzzy)
 */
export function findRelatedItems(rawInput) {
  const raw = rawInput.trim().toLowerCase();
  if (!raw || raw.length < 2) return [];

  const results = [];
  const seen = new Set();
  const keywords = [];

  for (const product of GROCERY_CATALOG) {
    const name = product.name.toLowerCase();
    if (raw.includes(name) || name.includes(raw)) {
      if (!seen.has(name)) {
        seen.add(name);
        results.push(product);
        if (name.length >= 2) keywords.push(name);
      }
    }
  }

  for (const kw of keywords) {
    for (const product of GROCERY_CATALOG) {
      const name = product.name.toLowerCase();
      if (name.includes(kw) && !seen.has(name)) {
        seen.add(name);
        results.push(product);
      }
    }
  }

  if (results.length > 0) return results;

  for (const product of GROCERY_CATALOG) {
    const name = product.name.toLowerCase();
    const sim = similarity(raw, name);
    if (sim > 0.5 && !seen.has(name)) {
      seen.add(name);
      results.push(product);
    }
  }

  return results;
}

export function getBestSuggestionFromRelated(relatedProducts, rawInput) {
  const raw = rawInput.toLowerCase();
  for (const p of relatedProducts) {
    if (raw.includes(p.name) || raw === p.name) return p;
  }
  return relatedProducts[0] || null;
}
