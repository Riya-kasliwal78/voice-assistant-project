const MONTH = new Date().getMonth();

export const SEASONAL_ITEMS = {
  0: ['oranges', 'grapefruit', 'winter squash', 'kale'],
  1: ['citrus', 'broccoli', 'cauliflower'],
  2: ['asparagus', 'peas', 'strawberries', 'spring greens'],
  3: ['berries', 'lettuce', 'radishes'],
  4: ['strawberries', 'cherries', 'zucchini'],
  5: ['peaches', 'watermelon', 'corn', 'tomatoes'],
  6: ['berries', 'cucumbers', 'beans'],
  7: ['corn', 'melons', 'peppers'],
  8: ['apples', 'pumpkins', 'squash'],
  9: ['apples', 'pumpkins', 'cranberries'],
  10: ['sweet potatoes', 'brussels sprouts', 'winter squash'],
  11: ['citrus', 'pears', 'pomegranates'],
};

export const SALE_ITEMS = ['bread', 'milk', 'eggs', 'cereal', 'pasta', 'rice'];

export function getSeasonalSuggestions() {
  return SEASONAL_ITEMS[MONTH] || [];
}
