const rarityWeights = {
  consumer: 79.92,
  industrial: 15.98,
  milspec: 3.2,
  restricted: 0.64,
  classified: 0.16,
  covert: 0.06,
  knife: 0.04,
  gloves: 0.026
};

const selectItemByRarity = (items) => {
  const roll = Math.random() * 100;
  let cumulative = 0;
  let selectedRarity = 'consumer';

  for (const [rarity, weight] of Object.entries(rarityWeights)) {
    cumulative += weight;
    if (roll <= cumulative) {
      selectedRarity = rarity;
      break;
    }
  }

  const itemsByRarity = items.filter(item => item.rarity === selectedRarity);
  
  if (itemsByRarity.length === 0) {
    const fallbackItems = items.filter(item => item.rarity === 'milspec');
    return fallbackItems[Math.floor(Math.random() * fallbackItems.length)];
  }

  const totalWeight = itemsByRarity.reduce((sum, item) => sum + item.probability, 0);
  let itemRoll = Math.random() * totalWeight;
  
  for (const item of itemsByRarity) {
    itemRoll -= item.probability;
    if (itemRoll <= 0) {
      return item;
    }
  }

  return itemsByRarity[itemsByRarity.length - 1];
};

const generateFloatValue = (wear) => {
  const ranges = {
    'factory-new': [0, 0.07],
    'minimal-wear': [0.07, 0.15],
    'field-tested': [0.15, 0.38],
    'well-worn': [0.38, 0.45],
    'battle-scarred': [0.45, 1.0]
  };
  
  const [min, max] = ranges[wear] || [0, 1];
  return min + Math.random() * (max - min);
};

const generateWear = () => {
  const weights = {
    'factory-new': 3,
    'minimal-wear': 24,
    'field-tested': 43,
    'well-worn': 18,
    'battle-scarred': 12
  };
  
  const total = Object.values(weights).reduce((a, b) => a + b, 0);
  let roll = Math.random() * total;
  
  for (const [wear, weight] of Object.entries(weights)) {
    roll -= weight;
    if (roll <= 0) return wear;
  }
  
  return 'field-tested';
};

module.exports = {
  selectItemByRarity,
  generateFloatValue,
  generateWear,
  rarityWeights
};
