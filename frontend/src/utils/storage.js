const PREFIX = 'smartmeal_';

function key(name) { return PREFIX + name; }

export const storage = {
  get(name, defaultVal = null) {
    try {
      const raw = localStorage.getItem(key(name));
      return raw !== null ? JSON.parse(raw) : defaultVal;
    } catch {
      return defaultVal;
    }
  },
  set(name, value) {
    try {
      localStorage.setItem(key(name), JSON.stringify(value));
    } catch {}
  },
  remove(name) {
    try { localStorage.removeItem(key(name)); } catch {}
  },
};

// Pantry helpers
export function loadPantry() {
  return storage.get('pantry', []);
}
export function savePantry(pantry) {
  storage.set('pantry', pantry);
}

// Meal plan helpers
export function loadMealPlan() {
  return storage.get('mealplan', {});
}
export function saveMealPlan(plan) {
  storage.set('mealplan', plan);
}

// Shopping list helpers
export function loadShoppingList() {
  return storage.get('shoppinglist', []);
}
export function saveShoppingList(list) {
  storage.set('shoppinglist', list);
}

// Favourites
export function loadFavourites() {
  return storage.get('favourites', []);
}
export function saveFavourites(favs) {
  storage.set('favourites', favs);
}

// Recently viewed
export function loadRecentlyViewed() {
  return storage.get('recent', []);
}
export function addRecentlyViewed(recipeId) {
  const recent = loadRecentlyViewed();
  const updated = [recipeId, ...recent.filter(id => id !== recipeId)].slice(0, 10);
  storage.set('recent', updated);
}

// User preferences
export function loadPrefs() {
  return storage.get('prefs', { 
    darkMode: false, 
    staples: ['salt','oil','water','olive oil','turmeric','red chili powder','cumin seeds','mustard seeds','pepper','garam masala','coriander powder'] 
  });
}
export function savePrefs(prefs) {
  storage.set('prefs', prefs);
}
