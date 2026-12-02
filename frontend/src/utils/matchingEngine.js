/**
 * SmartMeal Matching Engine
 * Core logic for matching pantry ingredients to recipes.
 */

// Synonym map — normalize ingredient names
const SYNONYMS = {
  'capsicum': 'bell pepper',
  'bell pepper': 'bell pepper',
  'curd': 'yogurt',
  'dahi': 'yogurt',
  'brinjal': 'eggplant',
  'baingan': 'eggplant',
  'coriander': 'cilantro',
  'cilantro': 'cilantro',
  'green coriander': 'cilantro',
  'scallion': 'spring onion',
  'green onion': 'spring onion',
  'corn flour': 'cornflour',
  'maize flour': 'cornflour',
  'chilli': 'chili',
  'chilly': 'chili',
  'lentil': 'dal',
  'toor dal': 'dal',
  'moong dal': 'dal',
  'masoor dal': 'dal',
  'chickpea': 'chickpeas',
  'chole': 'chickpeas',
  'chana': 'chickpeas',
  'paneer': 'paneer',
  'cottage cheese': 'paneer',
  'semolina': 'semolina',
  'rava': 'semolina',
  'suji': 'semolina',
  'flattened rice': 'flattened rice',
  'beaten rice': 'flattened rice',
  'poha': 'flattened rice',
  'aval': 'flattened rice',
};

// Staples — always available unless explicitly disabled
const DEFAULT_STAPLES = new Set([
  'salt', 'oil', 'water', 'olive oil',
  'turmeric', 'red chili powder', 'cumin seeds', 'mustard seeds',
  'pepper', 'garam masala', 'coriander powder'
]);

// Normalize an ingredient name
export function normalize(name) {
  if (!name) return '';
  let n = name.toLowerCase().trim();

  // Remove trailing 's' for simple plural handling (tomatoes → tomato, etc.)
  // but be careful: "peas" should stay "peas", "spinach" stays
  const noPlural = n.replace(/(?<=[a-z]{3})s$/, '');

  const resolved = SYNONYMS[n] || SYNONYMS[noPlural] || n;
  return resolved;
}

/**
 * Calculate match for a single recipe against pantry items.
 *
 * @param {Object} recipe - Recipe object from data
 * @param {string[]} pantryItems - Array of normalized pantry ingredient names
 * @param {Set<string>} staples - Set of staple ingredient names
 * @param {Object[]} pantryWithExpiry - Full pantry entries {name, expiryDate} for boost calc
 * @returns {{ matchPercent, available, missing, optional, expiryBoost }}
 */
export function calculateMatch(recipe, pantryItems, staples = DEFAULT_STAPLES, pantryWithExpiry = []) {
  const pantrySet = new Set([
    ...pantryItems.map(normalize),
    ...Array.from(staples),
  ]);

  const available = [];
  const missing = [];
  const optional = [];
  let essentialTotal = 0;
  let essentialAvailable = 0;

  for (const ing of recipe.ingredients) {
    const normName = normalize(ing.name);

    if (ing.optional) {
      if (pantrySet.has(normName)) {
        optional.push({ ...ing, status: 'available' });
      } else {
        optional.push({ ...ing, status: 'missing' });
      }
      continue;
    }

    essentialTotal++;
    if (pantrySet.has(normName)) {
      available.push({ ...ing, status: 'available' });
      essentialAvailable++;
    } else {
      missing.push({ ...ing, status: 'missing' });
    }
  }

  const matchPercent = essentialTotal === 0 ? 100 :
    Math.round((essentialAvailable / essentialTotal) * 100);

  // Expiry boost: recipes that use soon-expiring ingredients get boosted
  const today = new Date();
  const soonDays = 3;
  let expiryBoost = 0;
  for (const pantryItem of pantryWithExpiry) {
    if (!pantryItem.expiryDate) continue;
    const exp = new Date(pantryItem.expiryDate);
    const daysLeft = Math.ceil((exp - today) / (1000 * 60 * 60 * 24));
    if (daysLeft >= 0 && daysLeft <= soonDays) {
      const normPantry = normalize(pantryItem.name);
      const usedInRecipe = [...available, ...optional.filter(o => o.status === 'available')]
        .some(a => normalize(a.name) === normPantry);
      if (usedInRecipe) expiryBoost += (soonDays - daysLeft + 1) * 5;
    }
  }

  return {
    matchPercent,
    available,
    missing,
    optional,
    essentialTotal,
    essentialAvailable,
    expiryBoost,
  };
}

/**
 * Match and sort a list of recipes against pantry.
 * Sorting: 100% first → fewest missing → higher % → shorter cook time → expiry boost.
 * Only returns recipes that match at least 1 real (non-staple) pantry ingredient.
 */
export function matchRecipes(recipes, pantryItems, staples = DEFAULT_STAPLES, pantryWithExpiry = []) {
  const pantrySet = new Set(pantryItems.map(normalize));

  const results = recipes.map(recipe => {
    const match = calculateMatch(recipe, pantryItems, staples, pantryWithExpiry);

    // Count how many REAL (non-staple) pantry items match this recipe
    const realPantryMatches = match.available.filter(
      ing => pantrySet.has(normalize(ing.name))
    ).length;

    return { ...recipe, ...match, realPantryMatches };
  });

  // If pantry has real ingredients, only show recipes that use at least 1 of them
  // AND have at least 50% match
  const hasRealPantry = pantryItems.length > 0;
  const filtered = hasRealPantry
    ? results.filter(r => r.realPantryMatches > 0 && r.matchPercent >= 50)
    : results;

  filtered.sort((a, b) => {
    const scoreA = a.matchPercent + a.expiryBoost;
    const scoreB = b.matchPercent + b.expiryBoost;
    if (scoreB !== scoreA) return scoreB - scoreA;
    if (a.missing.length !== b.missing.length) return a.missing.length - b.missing.length;
    return a.totalTime - b.totalTime;
  });

  return filtered;
}

/**
 * Filter matched recipes by user-selected filters.
 */
export function filterRecipes(matchedRecipes, filters) {
  let result = [...matchedRecipes];

  if (filters.search) {
    const q = filters.search.toLowerCase();
    result = result.filter(r =>
      r.name.toLowerCase().includes(q) ||
      r.description.toLowerCase().includes(q)
    );
  }

  if (filters.mealType && filters.mealType.length > 0) {
    result = result.filter(r =>
      r.mealType.some(m => filters.mealType.includes(m))
    );
  }

  if (filters.dietTags && filters.dietTags.length > 0) {
    result = result.filter(r =>
      filters.dietTags.every(d => r.dietTags.includes(d))
    );
  }

  if (filters.difficulty && filters.difficulty.length > 0) {
    result = result.filter(r => filters.difficulty.includes(r.difficulty));
  }

  if (filters.maxTime) {
    const timeMap = {
      '<15': t => t < 15,
      '15-30': t => t >= 15 && t <= 30,
      '30-60': t => t > 30 && t <= 60,
      '60+': t => t > 60,
    };
    const fn = timeMap[filters.maxTime];
    if (fn) result = result.filter(r => fn(r.totalTime));
  }

  if (filters.tab === 'can-cook') {
    result = result.filter(r => r.matchPercent === 100);
  } else if (filters.tab === 'missing') {
    result = result.filter(r => r.matchPercent > 0 && r.matchPercent < 100);
  }

  return result;
}

/**
 * Scale ingredient quantities by a serving multiplier.
 */
export function scaleIngredients(ingredients, originalServings, targetServings) {
  const ratio = targetServings / originalServings;
  return ingredients.map(ing => ({
    ...ing,
    quantity: Math.round(ing.quantity * ratio * 100) / 100,
  }));
}

/**
 * Generate a shopping list from an array of recipes, subtracting pantry items.
 * Merges duplicate ingredients across recipes.
 */
export function generateShoppingList(recipes, pantryItems, staples = DEFAULT_STAPLES) {
  const pantrySet = new Set([
    ...pantryItems.map(normalize),
    ...Array.from(staples),
  ]);

  const merged = {}; // key: normalized name → { name, quantity, unit, category, recipes[] }

  for (const recipe of recipes) {
    for (const ing of recipe.ingredients) {
      if (ing.optional) continue; // optionals never go on shopping list
      const normName = normalize(ing.name);
      if (pantrySet.has(normName)) continue; // already have it

      if (merged[normName]) {
        // Merge quantities if same unit
        if (merged[normName].unit === ing.unit) {
          merged[normName].quantity += ing.quantity;
        }
        if (!merged[normName].recipes.includes(recipe.name)) {
          merged[normName].recipes.push(recipe.name);
        }
      } else {
        merged[normName] = {
          id: normName,
          name: ing.name,
          quantity: ing.quantity,
          unit: ing.unit,
          category: ing.category,
          recipes: [recipe.name],
          checked: false,
        };
      }
    }
  }

  return Object.values(merged);
}

export { DEFAULT_STAPLES };
