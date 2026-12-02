import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Clock, ChefHat, Heart, ShoppingCart, Calendar,
  CheckCircle, XCircle, MinusCircle, ArrowLeft
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { calculateMatch, scaleIngredients } from '../utils/matchingEngine';
import { RECIPES } from '../data/recipes';
import AddToPlannerModal from '../components/AddToPlannerModal';
import clsx from 'clsx';

function NutritionBadge({ icon, label, value, unit }) {
  return (
    <div className="flex flex-col items-center bg-gray-50 dark:bg-gray-700 rounded-xl p-3 text-center">
      <span className="text-xl mb-1">{icon}</span>
      <p className="text-lg font-bold text-gray-800 dark:text-gray-100">
        {value}<span className="text-xs font-normal ml-0.5">{unit}</span>
      </p>
      <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
    </div>
  );
}

function IngredientRow({ ing, status }) {
  const icon = status === 'available' ? (
    <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />
  ) : status === 'optional' ? (
    <MinusCircle className="w-4 h-4 text-gray-400 shrink-0" />
  ) : (
    <XCircle className="w-4 h-4 text-red-400 shrink-0" />
  );

  return (
    <div className="flex items-center gap-3 py-2.5 border-b border-gray-100 dark:border-gray-700 last:border-0">
      {icon}
      <span className="flex-1 capitalize text-gray-700 dark:text-gray-200">{ing.name}</span>
      <span className="text-sm text-gray-500 dark:text-gray-400 font-medium">
        {ing.quantity} {ing.unit}
      </span>
      {ing.optional && <span className="text-xs text-gray-400 italic">optional</span>}
    </div>
  );
}

export default function RecipeDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { pantry, prefs, favourites, toggleFavourite, addRecipeMissingToShopping, addRecentlyViewed } = useApp();

  // FIX 1: resolve recipe BEFORE any useState that depends on it
  const recipe = RECIPES.find(r => r.id === parseInt(id));

  const [servings, setServings] = useState(recipe?.servings ?? 2);
  // FIX 2: plannerOpen state is now properly wired to the modal below
  const [plannerOpen, setPlannerOpen] = useState(false);

  useEffect(() => {
    if (recipe) {
      setServings(recipe.servings);
      addRecentlyViewed(recipe.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recipe?.id]);

  if (!recipe) {
    return (
      <div className="page-wrapper flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <ChefHat className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <h2 className="text-xl font-bold text-gray-700 dark:text-gray-300">Recipe not found</h2>
          <Link to="/recipes" className="btn-primary mt-4 inline-flex">Back to Recipes</Link>
        </div>
      </div>
    );
  }

  const pantryNames = pantry.map(p => p.name);
  const staples = new Set(prefs.staples || []);
  const { matchPercent, available, missing, optional } = calculateMatch(recipe, pantryNames, staples, pantry);

  const scaledIngredients = scaleIngredients(recipe.ingredients, recipe.servings, servings || recipe.servings);
  const isFav = favourites.includes(recipe.id);

  // Merge ingredients with their availability status
  const enrichedIngredients = scaledIngredients.map(ing => {
    const isAvailable = available.some(a => a.name === ing.name);
    const isOptional  = optional.some(o => o.name === ing.name);
    const status = isAvailable ? 'available' : isOptional ? 'optional' : 'missing';
    return { ...ing, status };
  });

  return (
    <div className="page-wrapper">
      {/* Back button */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <button onClick={() => navigate(-1)} className="btn-secondary mb-6">
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">

          {/* ── Left column ── */}
          <div className="lg:col-span-3 space-y-6">

            {/* Hero image */}
            <div className="relative rounded-3xl overflow-hidden h-64 md:h-80">
              <img
                src={recipe.image}
                alt={recipe.name}
                className="w-full h-full object-cover"
                onError={e => { e.target.src = 'https://images.unsplash.com/photo-1546548970-71785318a17b?w=800&q=80'; }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

              {/* Match badge */}
              <div className={clsx(
                'absolute top-4 right-4 rounded-2xl px-3 py-2 text-white font-bold text-center',
                matchPercent === 100 ? 'bg-green-600' :
                matchPercent >= 75  ? 'bg-green-500' : 'bg-orange-500'
              )}>
                <div className="text-2xl leading-none">{matchPercent}%</div>
                <div className="text-xs font-normal">match</div>
              </div>

              {/* Favourite button */}
              <button
                onClick={() => toggleFavourite(recipe.id)}
                className="absolute top-4 left-4 w-10 h-10 bg-white/90 dark:bg-gray-800/90 rounded-full flex items-center justify-center shadow hover:scale-110 transition-transform"
              >
                <Heart className={clsx('w-5 h-5', isFav ? 'fill-red-500 text-red-500' : 'text-gray-400')} />
              </button>
            </div>

            {/* Title + tags */}
            <div>
              <div className="flex flex-wrap gap-2 mb-3">
                {recipe.mealType.map(m => (
                  <span key={m} className="badge-green">{m}</span>
                ))}
                {recipe.dietTags.map(t => (
                  <span key={t} className="badge-gray">{t}</span>
                ))}
              </div>
              <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-2">{recipe.name}</h1>
              <p className="text-gray-500 dark:text-gray-400 leading-relaxed">{recipe.description}</p>
            </div>

            {/* Time cards */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: 'Prep',  value: recipe.prepTime,  icon: '⏱️' },
                { label: 'Cook',  value: recipe.cookTime,  icon: '🔥' },
                { label: 'Total', value: recipe.totalTime, icon: '⌛' },
              ].map(({ label, value, icon }) => (
                <div key={label} className="card p-4 text-center">
                  <span className="text-2xl">{icon}</span>
                  <p className="text-xl font-bold text-gray-800 dark:text-gray-100 mt-1">{value}m</p>
                  <p className="text-xs text-gray-500">{label}</p>
                </div>
              ))}
            </div>

            {/* Difficulty + servings adjuster */}
            <div className="flex flex-wrap items-center gap-6 p-4 bg-gray-50 dark:bg-gray-800 rounded-2xl">
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-wide">Difficulty</p>
                <p className="font-semibold text-gray-700 dark:text-gray-200 flex items-center gap-1">
                  <ChefHat className="w-4 h-4 text-green-600" /> {recipe.difficulty}
                </p>
              </div>
              <div className="border-l border-gray-200 dark:border-gray-700 pl-6">
                <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Servings</p>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setServings(s => Math.max(1, s - 1))}
                    className="w-7 h-7 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center font-bold hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                  >
                    −
                  </button>
                  <span className="font-bold text-lg text-gray-800 dark:text-gray-100 w-6 text-center">
                    {servings}
                  </span>
                  <button
                    onClick={() => setServings(s => s + 1)}
                    className="w-7 h-7 rounded-full bg-green-100 dark:bg-green-800 text-green-700 dark:text-green-300 flex items-center justify-center font-bold hover:bg-green-200 transition-colors"
                  >
                    +
                  </button>
                  <span className="text-sm text-gray-400">({recipe.servings} orig.)</span>
                </div>
              </div>
            </div>

            {/* Nutrition */}
            {recipe.nutrition && (
              <div>
                <h3 className="font-bold text-gray-800 dark:text-gray-100 mb-3">Nutrition per serving</h3>
                <div className="grid grid-cols-5 gap-2">
                  <NutritionBadge icon="🔥" label="Calories" value={recipe.nutrition.calories} unit="kcal" />
                  <NutritionBadge icon="🥩" label="Protein"  value={recipe.nutrition.protein}  unit="g" />
                  <NutritionBadge icon="🍞" label="Carbs"    value={recipe.nutrition.carbs}    unit="g" />
                  <NutritionBadge icon="🫒" label="Fat"      value={recipe.nutrition.fat}      unit="g" />
                  <NutritionBadge icon="🌿" label="Fiber"    value={recipe.nutrition.fiber}    unit="g" />
                </div>
              </div>
            )}

            {/* Step-by-step instructions */}
            <div>
              <h3 className="font-bold text-gray-800 dark:text-gray-100 mb-4">Instructions</h3>
              <ol className="space-y-4">
                {recipe.steps.map((step, i) => (
                  <li key={i} className="flex gap-4">
                    <span className="w-8 h-8 rounded-full bg-green-600 text-white text-sm font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed pt-1">{step}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* ── Right column — ingredients & actions ── */}
          <div className="lg:col-span-2 space-y-5">

            {/* Ingredient list */}
            <div className="card p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-800 dark:text-gray-100">Ingredients</h3>
                <div className="flex gap-2 text-xs font-medium">
                  <span className="text-green-600">{available.length} ✓</span>
                  <span className="text-red-500">{missing.length} ✗</span>
                  {optional.length > 0 && (
                    <span className="text-gray-400">{optional.length} opt</span>
                  )}
                </div>
              </div>

              {/* Legend */}
              <div className="flex gap-3 text-xs text-gray-500 dark:text-gray-400 mb-4 flex-wrap">
                <span className="flex items-center gap-1">
                  <CheckCircle className="w-3 h-3 text-green-500" /> Available
                </span>
                <span className="flex items-center gap-1">
                  <XCircle className="w-3 h-3 text-red-400" /> Missing
                </span>
                <span className="flex items-center gap-1">
                  <MinusCircle className="w-3 h-3 text-gray-400" /> Optional
                </span>
              </div>

              {enrichedIngredients.map((ing, i) => (
                <IngredientRow key={i} ing={ing} status={ing.status} />
              ))}

              {servings !== recipe.servings && (
                <p className="text-xs text-orange-500 mt-3 italic">
                  * Quantities adjusted for {servings} servings
                </p>
              )}
            </div>

            {/* Action buttons */}
            <div className="space-y-3">
              {/* Add missing to shopping list */}
              {missing.length > 0 && (
                <button
                  onClick={() => addRecipeMissingToShopping(recipe)}
                  className="btn-primary w-full justify-center"
                >
                  <ShoppingCart className="w-4 h-4" />
                  Add {missing.length} Missing to Shopping List
                </button>
              )}

              {/* FIX 3: open modal directly instead of bare Link */}
              <button
                onClick={() => setPlannerOpen(true)}
                className="btn-secondary w-full justify-center"
              >
                <Calendar className="w-4 h-4" />
                Add to Weekly Planner
              </button>
            </div>

            {/* Missing ingredients chips */}
            {missing.length > 0 && (
              <div className="card p-4">
                <p className="text-sm font-semibold text-red-600 dark:text-red-400 mb-3">
                  Missing Ingredients
                </p>
                <div className="flex flex-wrap gap-2">
                  {missing.map((ing, i) => (
                    <span key={i} className="badge-red capitalize">{ing.name}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* FIX 2: modal now renders when plannerOpen is true */}
      {plannerOpen && (
        <AddToPlannerModal
          recipe={recipe}
          onClose={() => setPlannerOpen(false)}
        />
      )}
    </div>
  );
}
