/**
 * Indian grocery product catalog with indicative prices (₹).
 * Inspired by BigBasket categories - NOT scraped. Curated reference prices.
 * Prices are approximate and may vary by brand, city, and time.
 * Source: Public knowledge of typical Indian grocery price ranges.
 */

export const GROCERY_CATALOG = [
  // Fruits & Vegetables
  { name: 'apple', category: 'produce', price: 180, unit: 'kg' },
  { name: 'apples', category: 'produce', price: 180, unit: 'kg' },
  { name: 'banana', category: 'produce', price: 60, unit: 'dozen' },
  { name: 'bananas', category: 'produce', price: 60, unit: 'dozen' },
  { name: 'orange', category: 'produce', price: 80, unit: 'kg' },
  { name: 'oranges', category: 'produce', price: 80, unit: 'kg' },
  { name: 'kiwi', category: 'produce', price: 120, unit: 'pack' },
  { name: 'citrus', category: 'produce', price: 90, unit: 'kg' },
  { name: 'mango', category: 'produce', price: 100, unit: 'kg' },
  { name: 'papaya', category: 'produce', price: 40, unit: 'kg' },
  { name: 'pomegranate', category: 'produce', price: 120, unit: 'kg' },
  { name: 'watermelon', category: 'produce', price: 30, unit: 'kg' },
  { name: 'grapes', category: 'produce', price: 150, unit: 'kg' },
  { name: 'strawberries', category: 'produce', price: 300, unit: 'box' },
  { name: 'berries', category: 'produce', price: 250, unit: 'pack' },
  { name: 'tomato', category: 'produce', price: 40, unit: 'kg' },
  { name: 'tomatoes', category: 'produce', price: 40, unit: 'kg' },
  { name: 'potato', category: 'produce', price: 35, unit: 'kg' },
  { name: 'potatoes', category: 'produce', price: 35, unit: 'kg' },
  { name: 'onion', category: 'produce', price: 45, unit: 'kg' },
  { name: 'onions', category: 'produce', price: 45, unit: 'kg' },
  { name: 'carrot', category: 'produce', price: 50, unit: 'kg' },
  { name: 'carrots', category: 'produce', price: 50, unit: 'kg' },
  { name: 'cucumber', category: 'produce', price: 30, unit: 'kg' },
  { name: 'lettuce', category: 'produce', price: 60, unit: 'head' },
  { name: 'spinach', category: 'produce', price: 40, unit: 'bunch' },
  { name: 'broccoli', category: 'produce', price: 80, unit: 'piece' },
  { name: 'cauliflower', category: 'produce', price: 50, unit: 'piece' },
  { name: 'cabbage', category: 'produce', price: 30, unit: 'kg' },
  { name: 'beans', category: 'produce', price: 80, unit: 'kg' },
  { name: 'peas', category: 'produce', price: 100, unit: 'kg' },
  { name: 'garlic', category: 'produce', price: 150, unit: 'kg' },
  { name: 'ginger', category: 'produce', price: 120, unit: 'kg' },
  { name: 'avocado', category: 'produce', price: 150, unit: 'piece' },
  { name: 'lemon', category: 'produce', price: 60, unit: 'kg' },
  { name: 'lemons', category: 'produce', price: 60, unit: 'kg' },
  { name: 'lime', category: 'produce', price: 60, unit: 'kg' },
  { name: 'limes', category: 'produce', price: 60, unit: 'kg' },
  // Dairy & Eggs
  { name: 'milk', category: 'dairy', price: 60, unit: 'litre' },
  { name: 'almond milk', category: 'dairy', price: 120, unit: 'litre' },
  { name: 'oat milk', category: 'dairy', price: 130, unit: 'litre' },
  { name: 'soy milk', category: 'dairy', price: 80, unit: 'litre' },
  { name: 'coconut milk', category: 'dairy', price: 100, unit: '400ml' },
  { name: 'curd', category: 'dairy', price: 50, unit: '500g' },
  { name: 'yogurt', category: 'dairy', price: 50, unit: '500g' },
  { name: 'cheese', category: 'dairy', price: 200, unit: '200g' },
  { name: 'butter', category: 'dairy', price: 55, unit: '100g' },
  { name: 'cream', category: 'dairy', price: 80, unit: '200ml' },
  { name: 'cottage cheese', category: 'dairy', price: 100, unit: '200g' },
  { name: 'paneer', category: 'dairy', price: 100, unit: '200g' },
  { name: 'eggs', category: 'dairy', price: 72, unit: 'dozen' },
  // Bakery
  { name: 'bread', category: 'bakery', price: 40, unit: 'loaf' },
  { name: 'bagel', category: 'bakery', price: 60, unit: 'pack' },
  { name: 'bagels', category: 'bakery', price: 60, unit: 'pack' },
  { name: 'croissant', category: 'bakery', price: 80, unit: 'pack' },
  { name: 'muffin', category: 'bakery', price: 50, unit: 'piece' },
  { name: 'tortilla', category: 'bakery', price: 80, unit: 'pack' },
  { name: 'tortillas', category: 'bakery', price: 80, unit: 'pack' },
  // Staples & Pantry
  { name: 'rice', category: 'pantry', price: 80, unit: 'kg' },
  { name: 'atta', category: 'pantry', price: 55, unit: 'kg' },
  { name: 'flour', category: 'pantry', price: 55, unit: 'kg' },
  { name: 'pasta', category: 'pantry', price: 80, unit: 'pack' },
  { name: 'sugar', category: 'pantry', price: 50, unit: 'kg' },
  { name: 'salt', category: 'pantry', price: 25, unit: 'kg' },
  { name: 'oil', category: 'pantry', price: 180, unit: 'litre' },
  { name: 'dal', category: 'pantry', price: 120, unit: 'kg' },
  { name: 'lentils', category: 'pantry', price: 100, unit: 'kg' },
  { name: 'cereal', category: 'pantry', price: 200, unit: 'pack' },
  { name: 'oatmeal', category: 'pantry', price: 150, unit: 'pack' },
  { name: 'honey', category: 'pantry', price: 250, unit: '500g' },
  { name: 'jam', category: 'pantry', price: 100, unit: 'jar' },
  { name: 'turmeric', category: 'pantry', price: 150, unit: '100g' },
  { name: 'coriander', category: 'pantry', price: 80, unit: '100g' },
  { name: 'cumin', category: 'pantry', price: 100, unit: '100g' },
  { name: 'chilli powder', category: 'pantry', price: 80, unit: '100g' },
  // Beverages
  { name: 'water', category: 'beverages', price: 40, unit: '1L' },
  { name: 'juice', category: 'beverages', price: 120, unit: '1L' },
  { name: 'soda', category: 'beverages', price: 50, unit: 'bottle' },
  { name: 'coffee', category: 'beverages', price: 400, unit: '200g' },
  { name: 'tea', category: 'beverages', price: 250, unit: '500g' },
  // Snacks
  { name: 'chips', category: 'snacks', price: 20, unit: 'pack' },
  { name: 'crackers', category: 'snacks', price: 80, unit: 'pack' },
  { name: 'popcorn', category: 'snacks', price: 100, unit: 'pack' },
  { name: 'nuts', category: 'snacks', price: 400, unit: '500g' },
  { name: 'cookies', category: 'snacks', price: 50, unit: 'pack' },
  { name: 'candy', category: 'snacks', price: 50, unit: 'pack' },
  { name: 'chocolate', category: 'snacks', price: 50, unit: 'bar' },
  { name: 'biscuits', category: 'snacks', price: 40, unit: 'pack' },
  // Meat & Seafood
  { name: 'chicken', category: 'meat', price: 220, unit: 'kg' },
  { name: 'fish', category: 'meat', price: 300, unit: 'kg' },
  { name: 'salmon', category: 'meat', price: 600, unit: 'kg' },
  // Household
  { name: 'soap', category: 'household', price: 40, unit: 'piece' },
  { name: 'shampoo', category: 'household', price: 150, unit: 'bottle' },
  { name: 'toothpaste', category: 'household', price: 100, unit: 'tube' },
  { name: 'tissue', category: 'household', price: 80, unit: 'pack' },
  { name: 'paper towel', category: 'household', price: 100, unit: 'roll' },
  { name: 'laundry detergent', category: 'household', price: 200, unit: 'bottle' },
  { name: 'dish soap', category: 'household', price: 80, unit: 'bottle' },
  { name: 'deodorant', category: 'household', price: 150, unit: 'piece' },
  { name: 'razor', category: 'household', price: 100, unit: 'pack' },
  { name: 'lotion', category: 'household', price: 200, unit: 'bottle' },
  { name: 'sunscreen', category: 'household', price: 350, unit: 'bottle' },
  // Frozen
  { name: 'ice cream', category: 'frozen', price: 150, unit: 'tub' },
  { name: 'frozen vegetables', category: 'frozen', price: 100, unit: 'pack' },
  { name: 'frozen pizza', category: 'frozen', price: 200, unit: 'pack' },
  { name: 'frozen fruit', category: 'frozen', price: 150, unit: 'pack' },
];

const nameToProduct = new Map();
GROCERY_CATALOG.forEach((p) => nameToProduct.set(p.name.toLowerCase(), p));

export function getProductByName(name) {
  return nameToProduct.get(name?.toLowerCase()?.trim());
}

export function getAllProducts() {
  return [...GROCERY_CATALOG];
}
