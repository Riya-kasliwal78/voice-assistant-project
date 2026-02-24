import { useState, useEffect, useCallback } from 'react';
import { db } from '../lib/firebase';
import { getCategory } from '../lib/categories';
import { toCanonicalItemName } from '../lib/itemsDatabase';
import { getSubstitutes } from '../lib/substitutes';
import { getSeasonalSuggestions, SALE_ITEMS } from '../lib/seasonal';
import { collection, addDoc } from 'firebase/firestore';

const STORAGE_KEY = 'voice-shopping-list';
const HISTORY_KEY = 'voice-shopping-history';

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveToStorage(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function loadHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function addToHistory(itemName) {
  const history = loadHistory();
  const entry = { name: itemName.toLowerCase(), date: Date.now() };
  const updated = [entry, ...history.filter((h) => h.name !== entry.name)].slice(0, 50);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
}

export function useShoppingList() {
  const [items, setItems] = useState(loadFromStorage);
  const [loading, setLoading] = useState(false);
  const [useFirebase, setUseFirebase] = useState(!!db);

  useEffect(() => {
    saveToStorage(items);
  }, [items]);

  const addItem = useCallback(
    async (name, quantity = 1, productInfo = null) => {
      const itemName = toCanonicalItemName(name);
      if (!itemName) return { success: false, message: 'Invalid item name' };

      const category = productInfo?.category || getCategory(itemName);
      const newItem = {
        id: crypto.randomUUID(),
        name: itemName,
        quantity,
        category,
        addedAt: Date.now(),
        price: productInfo?.price ?? null,
        unit: productInfo?.unit ?? '',
      };

      setItems((prev) => {
        const existing = prev.find((i) => toCanonicalItemName(i.name) === itemName || i.name === itemName);
        if (existing) {
          return prev.map((i) =>
            toCanonicalItemName(i.name) === itemName || i.name === itemName
              ? { ...i, name: itemName, quantity: i.quantity + quantity, price: i.price ?? productInfo?.price, unit: i.unit || productInfo?.unit }
              : i
          );
        }
        return [...prev, newItem];
      });

      addToHistory(itemName);

      if (useFirebase && db) {
        try {
          await addDoc(collection(db, 'items'), newItem);
        } catch (e) {
          console.warn('Firebase sync failed:', e);
        }
      }

      return { success: true, item: newItem };
    },
    [useFirebase]
  );

  const removeItem = useCallback((idOrName) => {
    setItems((prev) => prev.filter((i) => i.id !== idOrName && i.name !== idOrName));
    return { success: true };
  }, []);

  const updateQuantity = useCallback((id, delta) => {
    setItems((prev) =>
      prev.map((i) => {
        if (i.id !== id) return i;
        const qty = Math.max(1, i.quantity + delta);
        return { ...i, quantity: qty };
      })
    );
  }, []);

  const clearList = useCallback(() => {
    setItems([]);
  }, []);

  const getSuggestions = useCallback(() => {
    const history = loadHistory();
    const historyNames = [...new Set(history.slice(0, 10).map((h) => h.name))];
    const seasonal = getSeasonalSuggestions();
    const lowStock = historyNames.filter((h) => !items.some((i) => i.name === h));
    return {
      lowStock: lowStock.slice(0, 3).map((name) => ({
        type: 'lowStock',
        text: `It looks like you're running low on ${name}`,
        item: name,
      })),
      seasonal: seasonal.slice(0, 3).map((name) => ({
        type: 'seasonal',
        text: `${name} is in season right now`,
        item: name,
      })),
      onSale: SALE_ITEMS.slice(0, 3).map((name) => ({
        type: 'sale',
        text: `${name} is often on sale`,
        item: name,
      })),
    };
  }, [items]);

  const getSubstituteSuggestions = useCallback((itemName) => {
    return getSubstitutes(itemName);
  }, []);

  return {
    items,
    loading,
    addItem,
    removeItem,
    updateQuantity,
    clearList,
    getSuggestions,
    getSubstituteSuggestions,
  };
}
