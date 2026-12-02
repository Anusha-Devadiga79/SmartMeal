import { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, X, Trash2, ShoppingCart, Package } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp, getCurrentWeekKey, getWeekDates } from '../context/AppContext';
import { RECIPES } from '../data/recipes';
import FindRecipeModal from '../components/FindRecipeModal';
import { normalize } from '../utils/matchingEngine';
import clsx from 'clsx';

const DAYS  = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const MEALS = ['Breakfast','Lunch','Dinner','Snack'];

// Aggregate all ingredients required for a list of recipes
function aggregateIngredients(recipes) {
  const map = {};
  recipes.forEach(recipe => {
    recipe.ingredients.forEach(ing => {
      const key = normalize(ing.name);
      if (map[key]) {
        if (map[key].unit === ing.unit) map[key].quantity += ing.quantity;
      } else {
        map[key] = { ...ing, quantity: ing.quantity };
      }
    });
  });
  return Object.values(map);
}

function WeekIngredientsPanel({ recipes }) {
  const { pantry } = useApp();
  const pantrySet  = new Set(pantry.map(p => normalize(p.name)));
  const all        = aggregateIngredients(recipes);
  const have       = all.filter(i => pantrySet.has(normalize(i.name)));
  const need       = all.filter(i => !pantrySet.has(normalize(i.name)) && !i.optional);

  return (
    <div className="card p-6">
      <div className="flex items-center gap-2 mb-4">
        <Package className="w-5 h-5 text-green-600" />
        <h3 className="font-bold text-gray-800 dark:text-gray-100">Total Ingredients This Week</h3>
        <span className="ml-auto badge-green">{all.length} total</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <p className="text-xs font-semibold text-green-600 uppercase tracking-wide mb-2">✓ You have ({have.length})</p>
          <div className="flex flex-wrap gap-1.5">
            {have.map((i,idx) => (
              <span key={idx} className="px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300 capitalize">
                {i.name}
              </span>
            ))}
            {have.length === 0 && <span className="text-xs text-gray-400">None yet — add items to your pantry</span>}
          </div>
        </div>
        <div>
          <p className="text-xs font-semibold text-red-500 uppercase tracking-wide mb-2">✗ Need to buy ({need.length})</p>
          <div className="flex flex-wrap gap-1.5">
            {need.map((i,idx) => (
              <span key={idx} className="px-2.5 py-1 rounded-full text-xs font-medium bg-red-100 text-red-600 dark:bg-red-900/50 dark:text-red-300 capitalize">
                {i.name}
              </span>
            ))}
            {need.length === 0 && <span className="text-xs text-gray-400">🎉 You have everything!</span>}
          </div>
        </div>
      </div>
    </div>
  );
}

function getWeekOffset(baseKey, offset) {
  const d = new Date(baseKey);
  d.setDate(d.getDate() + offset * 7);
  return d.toISOString().split('T')[0];
}

function formatDate(d) {
  return d ? d.toLocaleDateString('en-IN', { day:'numeric', month:'short' }) : '';
}

function MealSlot({ weekKey, day, meal, recipeId, onAddClick, onRemove }) {
  const recipe = recipeId ? RECIPES.find(r => r.id === recipeId) : null;

  return (
    <div className={clsx(
      'min-h-16 rounded-xl border transition-all group',
      recipe
        ? 'border-green-200 bg-green-50 dark:bg-green-900/20 dark:border-green-800 hover:shadow-sm'
        : 'border-dashed border-gray-200 dark:border-gray-700 hover:border-green-400 hover:bg-green-50/50 dark:hover:bg-green-900/10 cursor-pointer'
    )}
      onClick={() => !recipe && onAddClick(day, meal)}
    >
      {recipe ? (
        <div className="p-2 relative">
          <div className="relative">
            <img
              src={recipe.image}
              alt={recipe.name}
              className="w-full h-14 object-cover rounded-lg mb-1.5"
              onError={e => e.target.src='https://images.unsplash.com/photo-1546548970-71785318a17b?w=200&q=80'}
            />
            <button
              onClick={e => { e.stopPropagation(); onRemove(weekKey, day, meal); }}
              className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-xs"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
          <p className="text-xs font-medium text-gray-700 dark:text-gray-300 leading-tight line-clamp-2">{recipe.name}</p>
          <p className="text-xs text-gray-400">{recipe.totalTime}m</p>
        </div>
      ) : (
        <div className="h-full min-h-16 flex flex-col items-center justify-center gap-1 p-2 text-gray-400">
          <Plus className="w-4 h-4" />
          <span className="text-xs">Add</span>
        </div>
      )}
    </div>
  );
}

export default function MealPlanner() {
  const { mealPlan, setMealSlot, removeMealSlot, clearWeek } = useApp();
  const [weekOffset, setWeekOffset] = useState(0);
  const [addModal, setAddModal] = useState(null); // { day, meal }

  const currentBaseKey = getCurrentWeekKey();
  const weekKey = getWeekOffset(currentBaseKey, weekOffset);
  const weekDates = getWeekDates(weekKey);
  const weekData = mealPlan[weekKey] || {};

  // Collect all recipe IDs in this week
  const weekRecipeIds = new Set();
  Object.values(weekData).forEach(day =>
    Object.values(day).forEach(id => { if (id) weekRecipeIds.add(id); })
  );
  const weekRecipes = RECIPES.filter(r => weekRecipeIds.has(r.id));

  // Count total meals
  const mealCount = [...weekRecipeIds].length;

  function handleAddClick(day, meal) {
    setAddModal({ day, meal });
  }

  function handleSelectRecipe(recipe) {
    if (!addModal) return;
    setMealSlot(weekKey, addModal.day, addModal.meal, recipe.id);
    setAddModal(null);
  }

  return (
    <div className="page-wrapper">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">Weekly Meal Planner</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">{mealCount} meals planned this week</p>
          </div>
          <div className="flex items-center gap-3">
            {mealCount > 0 && (
              <Link to="/shopping" className="btn-primary text-sm">
                <ShoppingCart className="w-4 h-4" /> Shopping List
              </Link>
            )}
            {mealCount > 0 && (
              <button onClick={() => clearWeek(weekKey)} className="btn-secondary text-sm text-red-500">
                <Trash2 className="w-4 h-4" /> Clear Week
              </button>
            )}
          </div>
        </div>

        {/* Week navigation */}
        <div className="flex items-center justify-between mb-6 bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-card border border-gray-100 dark:border-gray-700">
          <button
            onClick={() => setWeekOffset(w => w - 1)}
            className="btn-ghost"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="text-center">
            <p className="font-bold text-gray-800 dark:text-gray-100">
              {weekOffset === 0 ? 'This Week' : weekOffset === 1 ? 'Next Week' : weekOffset === -1 ? 'Last Week' : `Week of ${formatDate(weekDates[0])}`}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {formatDate(weekDates[0])} – {formatDate(weekDates[6])}
            </p>
          </div>
          <button
            onClick={() => setWeekOffset(w => w + 1)}
            className="btn-ghost"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Grid — desktop */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr>
                <th className="w-24 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide px-2">Meal</th>
                {DAYS.map((day, i) => (
                  <th key={day} className="py-3 text-center min-w-28">
                    <p className="text-sm font-semibold text-gray-700 dark:text-gray-200">{day.slice(0,3)}</p>
                    <p className="text-xs text-gray-400">{formatDate(weekDates[i])}</p>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {MEALS.map(meal => (
                <tr key={meal}>
                  <td className="py-2 px-2">
                    <span className="text-sm font-semibold text-gray-600 dark:text-gray-300">{meal}</span>
                  </td>
                  {DAYS.map(day => (
                    <td key={day} className="py-2 px-1">
                      <MealSlot
                        weekKey={weekKey}
                        day={day}
                        meal={meal}
                        recipeId={weekData[day]?.[meal]}
                        onAddClick={handleAddClick}
                        onRemove={removeMealSlot}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile — card per day */}
        <div className="md:hidden space-y-4">
          {DAYS.map((day, i) => (
            <div key={day} className="card overflow-hidden">
              <div className="bg-green-600 text-white px-4 py-2 flex items-center justify-between">
                <span className="font-semibold">{day}</span>
                <span className="text-sm opacity-80">{formatDate(weekDates[i])}</span>
              </div>
              <div className="grid grid-cols-2 gap-3 p-4">
                {MEALS.map(meal => (
                  <div key={meal}>
                    <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">{meal}</p>
                    <MealSlot
                      weekKey={weekKey}
                      day={day}
                      meal={meal}
                      recipeId={weekData[day]?.[meal]}
                      onAddClick={handleAddClick}
                      onRemove={removeMealSlot}
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Week summary */}
        {weekRecipes.length > 0 && (
          <div className="mt-8 space-y-5">
            {/* Recipe thumbnails */}
            <div className="card p-6">
              <h3 className="font-bold text-gray-800 dark:text-gray-100 mb-4">
                Week Summary — {weekRecipes.length} unique recipes
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {weekRecipes.map(r => (
                  <Link key={r.id} to={`/recipes/${r.id}`} className="flex gap-2 items-center hover:bg-gray-50 dark:hover:bg-gray-700 p-2 rounded-xl transition-colors">
                    <img src={r.image} alt={r.name} className="w-10 h-10 rounded-lg object-cover shrink-0"
                      onError={e => e.target.src='https://images.unsplash.com/photo-1546548970-71785318a17b?w=100&q=80'} />
                    <div>
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-200 leading-tight line-clamp-1">{r.name}</p>
                      <p className="text-xs text-gray-400">{r.totalTime}m</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* All ingredients needed this week */}
            <WeekIngredientsPanel recipes={weekRecipes} />
          </div>
        )}
      </div>

      {addModal && (
        <FindRecipeModal
          slotLabel={`${addModal.day} – ${addModal.meal}`}
          onSelect={handleSelectRecipe}
          onClose={() => setAddModal(null)}
        />
      )}
    </div>
  );
}
