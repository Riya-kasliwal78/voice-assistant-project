const ITEM_CATEGORIES = {
  dairy: ['milk', 'cheese', 'yogurt', 'butter', 'cream', 'cottage cheese'],
  produce: ['apple', 'apples', 'banana', 'bananas', 'orange', 'oranges', 'lettuce', 'tomato', 'carrot', 'onion', 'potato', 'broccoli', 'spinach', 'garlic', 'cucumber', 'avocado', 'lemon', 'lime', 'berries', 'grapes'],
  meat: ['chicken', 'beef', 'pork', 'fish', 'salmon', 'turkey', 'bacon', 'sausage'],
  bakery: ['bread', 'bagel', 'bagels', 'croissant', 'muffin', 'tortilla', 'tortillas'],
  snacks: ['chips', 'crackers', 'popcorn', 'nuts', 'cookies', 'candy', 'chocolate'],
  beverages: ['water', 'juice', 'soda', 'coffee', 'tea', 'wine', 'beer'],
  frozen: ['ice cream', 'frozen vegetables', 'frozen pizza', 'frozen fruit'],
  pantry: ['rice', 'pasta', 'beans', 'flour', 'sugar', 'salt', 'oil', 'cereal', 'oatmeal', 'honey', 'jam'],
  household: ['soap', 'shampoo', 'toothpaste', 'tissue', 'paper towel', 'laundry detergent', 'dish soap'],
  personal: ['toothpaste', 'deodorant', 'razor', 'lotion', 'sunscreen'],
};

export function getCategory(itemName) {
  const lower = itemName.toLowerCase().trim();
  for (const [category, items] of Object.entries(ITEM_CATEGORIES)) {
    if (items.some(i => lower.includes(i) || lower === i)) return category;
  }
  return 'other';
}

export const CATEGORY_LABELS = {
  dairy: 'Dairy',
  produce: 'Produce',
  meat: 'Meat & Seafood',
  bakery: 'Bakery',
  snacks: 'Snacks',
  beverages: 'Beverages',
  frozen: 'Frozen',
  pantry: 'Pantry',
  household: 'Household',
  personal: 'Personal Care',
  other: 'Other',
};
