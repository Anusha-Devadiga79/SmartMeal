import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  loadPantry, savePantry,
  loadMealPlan, saveMealPlan,
  loadShoppingList, saveShoppingList,
  loadFavourites, saveFavourites,
  loadRecentlyViewed, addRecentlyViewed as addRecent,
  loadPrefs, savePrefs,
} from '../utils/storage';
import { matchRecipes, generateShoppingList, normalize } from '../utils/matchingEngine';
import { RECIPES } from '../data/recipes';
import { supabase, isSupabaseReady } from '../utils/supabase';

const AppContext = createContext(null);

// ── Supabase DB helpers ──────────────────────────────────────────────────────
async function dbLoad(table, userId) {
  if (!isSupabaseReady() || !userId) return null;
  try {
    const { data, error } = await supabase
      .from(table)
      .select('data')
      .eq('user_id', userId)
      .maybeSingle();
    if (error) return null;
    return data?.data ?? null;
  } catch { return null; }
}

async function dbSave(table, userId, payload) {
  if (!isSupabaseReady() || !userId) return;
  try {
    await supabase.from(table).upsert(
      { user_id: userId, data: payload, updated_at: new Date().toISOString() },
      { onConflict: 'user_id' }
    );
  } catch {}
}

// ── Provider ─────────────────────────────────────────────────────────────────
export function AppProvider({ children, userId = null }) {
  const [pantry,        setPantryState]       = useState([]);
  const [mealPlan,      setMealPlanState]      = useState({});
  const [shoppingList,  setShoppingListState]  = useState([]);
  const [favourites,    setFavouritesState]    = useState([]);
  const [recentlyViewed, setRecentlyViewed]    = useState([]);
  const [prefs, setPrefsState] = useState({ 
    darkMode: false, 
    staples: ['salt','oil','water','olive oil','turmeric','red chili powder','cumin seeds','mustard seeds','pepper','garam masala','coriander powder'] 
  });
  const [matchedRecipes, setMatchedRecipes]    = useState([]);
  const [dbReady,       setDbReady]            = useState(false);

  // ── Bootstrap: load from Supabase if logged in, else localStorage ──────────
  useEffect(() => {
    async function bootstrap() {
      if (userId && isSupabaseReady()) {
        const [p, m, s, f, r, pr] = await Promise.all([
          dbLoad('sm_pantry',    userId),
          dbLoad('sm_mealplan',  userId),
          dbLoad('sm_shopping',  userId),
          dbLoad('sm_favourites',userId),
          dbLoad('sm_recent',    userId),
          dbLoad('sm_prefs',     userId),
        ]);
        setPantryState(      p  ?? loadPantry());
        setMealPlanState(    m  ?? loadMealPlan());
        setShoppingListState(s  ?? loadShoppingList());
        setFavouritesState(  f  ?? loadFavourites());
        setRecentlyViewed(   r  ?? loadRecentlyViewed());
        setPrefsState(       pr ?? loadPrefs());
      } else {
        setPantryState(      loadPantry());
        setMealPlanState(    loadMealPlan());
        setShoppingListState(loadShoppingList());
        setFavouritesState(  loadFavourites());
        setRecentlyViewed(   loadRecentlyViewed());
        setPrefsState(       loadPrefs());
      }
      setDbReady(true);
    }
    bootstrap();
  }, [userId]);

  // ── Dark mode ───────────────────────────────────────────────────────────────
  useEffect(() => {
    document.documentElement.classList.toggle('dark', prefs.darkMode);
  }, [prefs.darkMode]);

  // ── Recompute matched recipes ───────────────────────────────────────────────
  useEffect(() => {
    const names   = pantry.map(p => p.name);
    const staples = new Set(prefs.staples || []);
    setMatchedRecipes(matchRecipes(RECIPES, names, staples, pantry));
  }, [pantry, prefs.staples]);

  // ── Auto-generate shopping list from meal plan ──────────────────────────────
  useEffect(() => {
    if (!dbReady) return;
    const ids = new Set();
    Object.values(mealPlan).forEach(week =>
      Object.values(week).forEach(day =>
        Object.values(day).forEach(id => { if (id) ids.add(id); })
      )
    );
    const planned = RECIPES.filter(r => ids.has(r.id));
    if (!planned.length) return;

    const names   = pantry.map(p => p.name);
    const staples = new Set(prefs.staples || []);
    const gen     = generateShoppingList(planned, names, staples);

    setShoppingListState(prev => {
      const map = {};
      prev.forEach(i => { map[normalize(i.name)] = i; });
      return gen.map(i => ({ ...i, checked: map[normalize(i.name)]?.checked ?? false }));
    });
  }, [mealPlan, pantry, prefs.staples, dbReady]);

  // ── Generic persist helper ──────────────────────────────────────────────────
  function persist(localSaveFn, table, payload) {
    localSaveFn(payload);
    if (userId) dbSave(table, userId, payload);
  }

  // ── Pantry ──────────────────────────────────────────────────────────────────
  const addToPantry = useCallback((item) => {
    setPantryState(prev => {
      if (prev.some(p => normalize(p.name) === normalize(item.name))) return prev;
      const updated = [...prev, { id: Date.now(), ...item }];
      persist(savePantry, 'sm_pantry', updated);
      return updated;
    });
  }, [userId]);

  const removeFromPantry = useCallback((id) => {
    setPantryState(prev => {
      const updated = prev.filter(p => p.id !== id);
      persist(savePantry, 'sm_pantry', updated);
      return updated;
    });
  }, [userId]);

  const updatePantryItem = useCallback((id, changes) => {
    setPantryState(prev => {
      const updated = prev.map(p => p.id === id ? { ...p, ...changes } : p);
      persist(savePantry, 'sm_pantry', updated);
      return updated;
    });
  }, [userId]);

  const clearPantry = useCallback(() => {
    setPantryState([]);
    persist(savePantry, 'sm_pantry', []);
  }, [userId]);

  // ── Meal Plan ────────────────────────────────────────────────────────────────
  const setMealSlot = useCallback((weekKey, day, meal, recipeId) => {
    setMealPlanState(prev => {
      const updated = {
        ...prev,
        [weekKey]: {
          ...(prev[weekKey] || {}),
          [day]: { ...((prev[weekKey]||{})[day]||{}), [meal]: recipeId },
        },
      };
      persist(saveMealPlan, 'sm_mealplan', updated);
      return updated;
    });
  }, [userId]);

  const removeMealSlot = useCallback((weekKey, day, meal) => {
    setMealPlanState(prev => {
      const updated = { ...prev };
      if (updated[weekKey]?.[day]?.[meal]) {
        updated[weekKey] = { ...updated[weekKey] };
        updated[weekKey][day] = { ...updated[weekKey][day] };
        delete updated[weekKey][day][meal];
      }
      persist(saveMealPlan, 'sm_mealplan', updated);
      return updated;
    });
  }, [userId]);

  const clearWeek = useCallback((weekKey) => {
    setMealPlanState(prev => {
      const updated = { ...prev };
      delete updated[weekKey];
      persist(saveMealPlan, 'sm_mealplan', updated);
      return updated;
    });
  }, [userId]);

  // ── Shopping List ────────────────────────────────────────────────────────────
  const toggleShoppingItem = useCallback((id) => {
    setShoppingListState(prev => {
      const updated = prev.map(i => i.id === id ? { ...i, checked: !i.checked } : i);
      persist(saveShoppingList, 'sm_shopping', updated);
      return updated;
    });
  }, [userId]);

  const removeShoppingItem = useCallback((id) => {
    setShoppingListState(prev => {
      const updated = prev.filter(i => i.id !== id);
      persist(saveShoppingList, 'sm_shopping', updated);
      return updated;
    });
  }, [userId]);

  const addCustomShoppingItem = useCallback((item) => {
    setShoppingListState(prev => {
      const updated = [...prev, { id: Date.now().toString(), ...item, checked: false }];
      persist(saveShoppingList, 'sm_shopping', updated);
      return updated;
    });
  }, [userId]);

  const setShoppingList = useCallback((list) => {
    setShoppingListState(list);
    persist(saveShoppingList, 'sm_shopping', list);
  }, [userId]);

  const addRecipeMissingToShopping = useCallback((recipe) => {
    const names   = pantry.map(p => p.name);
    const staples = new Set(prefs.staples || []);
    const gen     = generateShoppingList([recipe], names, staples);
    setShoppingListState(prev => {
      const existing = new Set(prev.map(i => normalize(i.name)));
      const added    = gen.filter(g => !existing.has(normalize(g.name)))
                          .map(g => ({ ...g, id: g.id + '_' + Date.now() }));
      const updated  = [...prev, ...added];
      persist(saveShoppingList, 'sm_shopping', updated);
      return updated;
    });
  }, [pantry, prefs.staples, userId]);

  // ── Favourites ───────────────────────────────────────────────────────────────
  const toggleFavourite = useCallback((recipeId) => {
    setFavouritesState(prev => {
      const updated = prev.includes(recipeId)
        ? prev.filter(id => id !== recipeId)
        : [...prev, recipeId];
      persist(saveFavourites, 'sm_favourites', updated);
      return updated;
    });
  }, [userId]);

  // ── Recently Viewed ──────────────────────────────────────────────────────────
  const addRecentlyViewed = useCallback((recipeId) => {
    addRecent(recipeId);
    const updated = loadRecentlyViewed();
    setRecentlyViewed(updated);
    if (userId) dbSave('sm_recent', userId, updated);
  }, [userId]);

  // ── Preferences ──────────────────────────────────────────────────────────────
  const toggleDarkMode = useCallback(() => {
    setPrefsState(prev => {
      const updated = { ...prev, darkMode: !prev.darkMode };
      persist(savePrefs, 'sm_prefs', updated);
      return updated;
    });
  }, [userId]);

  const updateStaples = useCallback((staples) => {
    setPrefsState(prev => {
      const updated = { ...prev, staples };
      persist(savePrefs, 'sm_prefs', updated);
      return updated;
    });
  }, [userId]);

  // ── Computed stats ────────────────────────────────────────────────────────────
  const stats = {
    pantryCount:          pantry.length,
    recipesAvailable:     matchedRecipes.filter(r => r.matchPercent > 0).length,
    canCookNow:           matchedRecipes.filter(r => r.matchPercent === 100).length,
    plannedMealsThisWeek: (() => {
      const week = mealPlan[getCurrentWeekKey()] || {};
      return Object.values(week).reduce((a, d) => a + Object.values(d).filter(Boolean).length, 0);
    })(),
    pendingGroceryItems:  shoppingList.filter(i => !i.checked).length,
    expiringItems:        pantry.filter(p => {
      if (!p.expiryDate) return false;
      const d = Math.ceil((new Date(p.expiryDate) - new Date()) / 86400000);
      return d >= 0 && d <= 3;
    }).length,
  };

  const value = {
    pantry, addToPantry, removeFromPantry, updatePantryItem, clearPantry,
    mealPlan, setMealSlot, removeMealSlot, clearWeek,
    shoppingList, toggleShoppingItem, removeShoppingItem,
    addCustomShoppingItem, setShoppingList, addRecipeMissingToShopping,
    favourites, toggleFavourite,
    recentlyViewed, addRecentlyViewed,
    prefs, toggleDarkMode, updateStaples,
    matchedRecipes, stats,
    recipes: RECIPES,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

export function getCurrentWeekKey() {
  const now = new Date();
  const diff = now.getDay() === 0 ? -6 : 1 - now.getDay();
  const mon  = new Date(now);
  mon.setDate(now.getDate() + diff);
  mon.setHours(0, 0, 0, 0);
  return mon.toISOString().split('T')[0];
}

export function getWeekDates(weekKey) {
  const start = new Date(weekKey);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return d;
  });
}
