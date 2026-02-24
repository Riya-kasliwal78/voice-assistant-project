export const SUBSTITUTES = {
  milk: ['almond milk', 'oat milk', 'soy milk', 'coconut milk', 'lactose-free milk'],
  bread: ['whole wheat bread', 'sourdough', 'gluten-free bread', 'bagels'],
  butter: ['margarine', 'olive oil', 'coconut oil'],
  eggs: ['tofu scramble', 'chia seeds', 'flax eggs'],
  yogurt: ['greek yogurt', 'coconut yogurt', 'soy yogurt'],
  cheese: ['vegan cheese', 'nutritional yeast', 'cottage cheese'],
  chicken: ['tofu', 'tempeh', 'turkey', 'fish'],
  beef: ['ground turkey', 'plant-based meat', 'lentils'],
  rice: ['quinoa', 'cauliflower rice', 'couscous'],
  pasta: ['zucchini noodles', 'chickpea pasta', 'rice noodles'],
  sugar: ['honey', 'maple syrup', 'stevia'],
  coffee: ['tea', 'matcha', 'chicory root'],
};

export function getSubstitutes(itemName) {
  const lower = itemName.toLowerCase();
  for (const [item, alts] of Object.entries(SUBSTITUTES)) {
    if (lower.includes(item)) return alts;
  }
  return [];
}
