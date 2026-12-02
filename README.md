# 🍽️ SmartMeal – Your Kitchen, Your Recipes

> **Cook Smart. Eat Fresh. Waste Less.**

SmartMeal is a fully client-side React web app that helps hostellers and busy professionals discover recipes they can cook right now — using only the ingredients they already have.

---

## ✨ Features

| Feature | Details |
|---|---|
| **Smart Pantry** | Select ingredients by category (Veg, Fruits, Grains, Dairy, Protein, Spices, Others). Add custom items. Set optional expiry dates. |
| **Matching Engine** | Scores every recipe: `match% = available essential / total essential × 100`. Normalizes synonyms (capsicum=bell pepper, curd=yogurt, brinjal=eggplant, coriander=cilantro). Boosts recipes that use expiring ingredients. |
| **Find Recipes** | Filter by time, diet, meal type, difficulty. Tabs: All / Can Cook Now (100%) / Need Ingredients. Ingredient chips: green=available, red=missing. |
| **Recipe Detail** | Full instructions, nutrition panel, serving scaler, available/missing ingredient list, "Add missing to shopping list", "Add to planner". |
| **Weekly Planner** | Mon–Sun grid × Breakfast/Lunch/Dinner/Snack. Navigate between weeks. Recipes shown with image. |
| **Shopping List** | Auto-generated from meal plan minus pantry. Grouped by category. Checkbox, add custom, copy, print. |
| **Dashboard** | Key stats at a glance, suggested recipes, expiry alerts, recently viewed, waste-reduction tips. |
| **Dark Mode** | Toggle from navbar. |
| **localStorage Persistence** | Pantry, meal plan, shopping list and preferences all survive page refresh. |

---

## 🗂️ Folder Structure

```
smartmeal/
└── frontend/
    ├── public/
    │   └── favicon.svg
    ├── src/
    │   ├── components/
    │   │   ├── Navbar.jsx
    │   │   ├── RecipeCard.jsx
    │   │   ├── FilterBar.jsx
    │   │   ├── AddToPlannerModal.jsx
    │   │   └── FindRecipeModal.jsx
    │   ├── context/
    │   │   └── AppContext.jsx      ← global state + localStorage sync
    │   ├── data/
    │   │   └── recipes.js          ← 33 seed recipes + ingredient categories
    │   ├── pages/
    │   │   ├── Landing.jsx
    │   │   ├── Pantry.jsx
    │   │   ├── FindRecipes.jsx
    │   │   ├── RecipeDetail.jsx
    │   │   ├── MealPlanner.jsx
    │   │   ├── ShoppingList.jsx
    │   │   ├── Dashboard.jsx
    │   │   └── About.jsx
    │   ├── utils/
    │   │   ├── matchingEngine.js   ← pure JS matching, filtering, shopping list generation
    │   │   └── storage.js          ← localStorage helpers
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── package.json
    ├── tailwind.config.js
    ├── postcss.config.js
    └── vite.config.js
```

---

## 🚀 Setup Instructions

### Prerequisites

- **Node.js** v18 or higher — download from [nodejs.org](https://nodejs.org/en/download)
- **npm** v8+ (bundled with Node.js)

### Install & Run

```bash
# 1. Navigate to the frontend folder
cd smartmeal/frontend

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

The app opens at **http://localhost:5173**

### Build for Production

```bash
npm run build      # outputs to dist/
npm run preview    # preview the production build locally
```

---

## 🧠 Matching Engine (`src/utils/matchingEngine.js`)

The matching engine is a pure JavaScript module with no external dependencies:

- **`normalize(name)`** — lowercases, trims, removes trailing 's', resolves synonyms.
- **`calculateMatch(recipe, pantryItems, staples, pantryWithExpiry)`** — returns `{ matchPercent, available[], missing[], optional[], expiryBoost }`.
- **`matchRecipes(recipes, pantryItems, ...)`** — matches and sorts all recipes. Sort order: `matchPercent+expiryBoost DESC → missing ASC → totalTime ASC`.
- **`filterRecipes(matched, filters)`** — applies search, mealType, dietTags, difficulty, maxTime and tab filters.
- **`generateShoppingList(recipes, pantryItems, staples)`** — returns deduped, categorized shopping items for missing ingredients only.
- **`scaleIngredients(ingredients, originalServings, targetServings)`** — scales all quantities.

**Staples** (salt, oil, water, olive oil) are always treated as available unless the user removes them from preferences.

---

## 🎨 Design

- **Palette**: green-600 primary, cream-50 background, orange-500 accent
- **Components**: rounded cards (`rounded-2xl`), warm shadows, hover lift effects
- **Responsive**: single-column mobile → 2-col tablet → 3–4 col desktop
- **Dark mode**: class-based, toggled from the navbar

---

## 📦 Tech Stack

| Library | Version | Purpose |
|---|---|---|
| React | 18.2 | UI |
| React Router | 6.21 | Client-side routing |
| Tailwind CSS | 3.4 | Styling |
| Lucide React | 0.303 | Icons |
| Vite | 5.0 | Build tool |
| clsx | 2.1 | Conditional classes |

No backend required. All data is stored in `localStorage`.

---

## 🌱 Extending to a Backend

The matching engine and storage layer are fully decoupled:

1. Replace `loadPantry()` / `savePantry()` calls in `AppContext.jsx` with API calls.
2. The `matchingEngine.js` module can run on Node.js unchanged — import it in an Express route.
3. Add JWT auth middleware; the guest flow already works without login.

---

## 📋 Recipe Dataset

33 recipes covering:
- **Indian**: Poha, Upma, Dal Tadka, Paneer Butter Masala, Veg Pulao, Khichdi, Idli Sambar, Chana Masala, Aloo Paratha, Aloo Gobi, Paneer Bhurji, Egg Bhurji, Tomato Rice, Chicken Curry, Raita, Masala Chai
- **International**: Egg Fried Rice, Veg Fried Rice, Pasta Aglio e Olio, Pasta Arrabiata, Greek Yogurt Parfait, French Toast, Banana Pancakes, Vegetable Soup, Vegetable Stir Fry
- **Quick**: Plain Omelette (7m), Masala Oats (15m), Bread Upma (15m), Fried Egg Sandwich (8m), Maggi Noodles (13m)
