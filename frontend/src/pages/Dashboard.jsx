import { Link } from 'react-router-dom';
import {
  Package, ChefHat, CheckCircle, Calendar, ShoppingCart,
  AlertTriangle, Clock, ArrowRight, Lightbulb, Heart
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { RECIPES } from '../data/recipes';
import { getCurrentWeekKey, getWeekDates } from '../context/AppContext';

const WASTE_TIPS = [
  "🥦 Use leafy greens within 2–3 days of purchase.",
  "🧅 Store onions in a cool, dry place away from potatoes.",
  "🍅 Keep tomatoes at room temperature for best flavor.",
  "🥚 Eggs stay fresh for 3–5 weeks in the refrigerator.",
  "🍋 Freeze lemon juice in ice cubes for later use.",
  "🌿 Wrap fresh herbs in a damp paper towel to extend life.",
  "🍞 Freeze bread before it goes stale — toast straight from frozen.",
  "🥛 Use leftover milk in chai, oats or baking.",
];

function StatCard({ icon: Icon, label, value, color, to }) {
  const content = (
    <div className={`card-hover p-5 flex items-center gap-4 ${to ? 'cursor-pointer' : ''}`}>
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
      <div>
        <p className="text-2xl font-extrabold text-gray-800 dark:text-gray-100">{value}</p>
        <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
      </div>
    </div>
  );
  return to ? <Link to={to}>{content}</Link> : content;
}

function RecipeRow({ recipe }) {
  return (
    <Link to={`/recipes/${recipe.id}`} className="flex items-center gap-3 p-3 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-xl transition-colors group">
      <img
        src={recipe.image}
        alt={recipe.name}
        className="w-12 h-12 rounded-xl object-cover shrink-0"
        onError={e => e.target.src='https://images.unsplash.com/photo-1546548970-71785318a17b?w=100&q=80'}
      />
      <div className="flex-1 min-w-0">
        <p className="font-medium text-gray-700 dark:text-gray-200 truncate">{recipe.name}</p>
        <p className="text-xs text-gray-400 flex items-center gap-1">
          <Clock className="w-3 h-3" /> {recipe.totalTime}m
        </p>
      </div>
      <div className={`text-sm font-bold px-2 py-1 rounded-lg ${
        recipe.matchPercent === 100 ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300' :
        'bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300'
      }`}>
        {recipe.matchPercent}%
      </div>
      <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-gray-500 transition-colors" />
    </Link>
  );
}

export default function Dashboard() {
  const { stats, matchedRecipes, recentlyViewed, pantry, shoppingList, mealPlan, favourites } = useApp();
  const { displayName, isGuest } = useAuth();

  const recentRecipes   = recentlyViewed.slice(0,5).map(id => matchedRecipes.find(r => r.id === id)).filter(Boolean);
  const suggestedRecipes = matchedRecipes.filter(r => r.matchPercent === 100).slice(0,5);
  const favCount        = favourites.length;

  const expiringItems = pantry.filter(p => {
    if (!p.expiryDate) return false;
    const d = Math.ceil((new Date(p.expiryDate) - new Date()) / 86400000);
    return d >= 0 && d <= 3;
  });

  const randomTip = WASTE_TIPS[new Date().getDay() % WASTE_TIPS.length];

  // Week overview
  const weekKey  = getCurrentWeekKey();
  const weekDates = getWeekDates(weekKey);
  const weekData  = mealPlan[weekKey] || {};
  const DAYS_SHORT = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const MEALS_SHORT = ['Breakfast','Lunch','Dinner','Snack'];

  return (
    <div className="page-wrapper">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">
            {isGuest ? 'Dashboard' : `Hello, ${displayName} 👋`}
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Your kitchen at a glance</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          <StatCard icon={Package}       label="In Pantry"      value={stats.pantryCount}          color="bg-green-500"   to="/pantry" />
          <StatCard icon={ChefHat}       label="Recipes Found"  value={stats.recipesAvailable}     color="bg-blue-500"    to="/recipes" />
          <StatCard icon={CheckCircle}   label="Can Cook Now"   value={stats.canCookNow}            color="bg-emerald-500" to="/recipes" />
          <StatCard icon={Calendar}      label="Planned Meals"  value={stats.plannedMealsThisWeek} color="bg-purple-500"  to="/planner" />
          <StatCard icon={ShoppingCart}  label="Need to Buy"    value={stats.pendingGroceryItems}  color="bg-orange-500"  to="/shopping" />
          <StatCard icon={Heart}         label="Favourites"     value={favCount}                   color="bg-red-500"     to="/favourites" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Suggested recipes */}
          <div className="lg:col-span-2 space-y-6">
            <div className="card p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-gray-800 dark:text-gray-100">Suggested Recipes</h2>
                <Link to="/recipes" className="text-sm text-green-600 hover:text-green-700 font-medium flex items-center gap-1">
                  View all <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              {suggestedRecipes.length === 0 ? (
                <div className="text-center py-10 text-gray-400">
                  <ChefHat className="w-10 h-10 mx-auto mb-2 opacity-30" />
                  <p className="text-sm">Add ingredients to get suggestions</p>
                  <Link to="/pantry" className="btn-primary mt-3 inline-flex text-sm">Go to Pantry</Link>
                </div>
              ) : (
                <div className="space-y-1">
                  {suggestedRecipes.map(r => <RecipeRow key={r.id} recipe={r} />)}
                </div>
              )}
            </div>

            {/* Week overview mini-grid */}
            <div className="card p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-gray-800 dark:text-gray-100">This Week's Plan</h2>
                <Link to="/planner" className="text-sm text-green-600 font-medium flex items-center gap-1">
                  Edit <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr>
                      <th className="text-left text-gray-400 pb-2 pr-3 font-medium">Meal</th>
                      {DAYS_SHORT.map((d, i) => (
                        <th key={d} className="text-center text-gray-500 dark:text-gray-400 pb-2 px-1 font-medium min-w-14">
                          <span className="block">{d}</span>
                          <span className="text-gray-400 font-normal">{weekDates[i]?.getDate()}</span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {MEALS_SHORT.map(meal => (
                      <tr key={meal} className="border-t border-gray-100 dark:border-gray-700">
                        <td className="py-2 pr-3 text-gray-500 dark:text-gray-400 font-medium whitespace-nowrap">{meal}</td>
                        {['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'].map(day => {
                          const rid = weekData[day]?.[meal];
                          const rec = rid ? RECIPES.find(r => r.id === rid) : null;
                          return (
                            <td key={day} className="py-1 px-1 text-center">
                              {rec ? (
                                <Link to={`/recipes/${rec.id}`} title={rec.name}>
                                  <img src={rec.image} alt={rec.name}
                                    className="w-10 h-8 object-cover rounded-lg mx-auto hover:opacity-80 transition-opacity"
                                    onError={e => e.target.src='https://images.unsplash.com/photo-1546548970-71785318a17b?w=50&q=80'} />
                                </Link>
                              ) : (
                                <Link to="/planner" className="block w-10 h-8 rounded-lg border border-dashed border-gray-200 dark:border-gray-700 mx-auto hover:border-green-400 transition-colors" />
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Right column */}
          <div className="space-y-5">
            {/* Waste reduction tip */}
            <div className="card p-5 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/30 dark:to-emerald-900/30 border-green-100 dark:border-green-800">
              <div className="flex items-center gap-2 mb-2">
                <Lightbulb className="w-4 h-4 text-green-600" />
                <p className="font-semibold text-green-700 dark:text-green-300 text-sm">Waste Reduction Tip</p>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-300">{randomTip}</p>
            </div>

            {/* Expiry alert */}
            {expiringItems.length > 0 && (
              <div className="card p-5 border-orange-200 dark:border-orange-800 bg-orange-50 dark:bg-orange-900/20">
                <div className="flex items-center gap-2 mb-3">
                  <AlertTriangle className="w-4 h-4 text-orange-500" />
                  <p className="font-semibold text-orange-700 dark:text-orange-300 text-sm">Expiring Soon</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {expiringItems.map(i => {
                    const d = Math.ceil((new Date(i.expiryDate) - new Date()) / 86400000);
                    return (
                      <span key={i.id} className="text-xs bg-orange-100 dark:bg-orange-900/50 text-orange-700 dark:text-orange-300 px-2 py-1 rounded-lg capitalize">
                        {i.name} ({d}d)
                      </span>
                    );
                  })}
                </div>
                <Link to="/recipes" className="text-xs text-orange-600 hover:underline mt-2 block">
                  → Find recipes using these ingredients
                </Link>
              </div>
            )}

            {/* Recently viewed */}
            {recentRecipes.length > 0 && (
              <div className="card p-5">
                <h3 className="font-bold text-gray-800 dark:text-gray-100 mb-3 text-sm">Recently Viewed</h3>
                <div className="space-y-1">
                  {recentRecipes.map(r => (
                    <Link key={r.id} to={`/recipes/${r.id}`} className="flex items-center gap-2 p-2 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-xl transition-colors">
                      <img src={r.image} alt={r.name} className="w-8 h-8 rounded-lg object-cover"
                        onError={e => e.target.src='https://images.unsplash.com/photo-1546548970-71785318a17b?w=50&q=80'} />
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-200 truncate flex-1">{r.name}</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Quick links */}
            <div className="card p-5 space-y-2">
              <h3 className="font-bold text-gray-700 dark:text-gray-200 text-sm mb-3">Quick Actions</h3>
              <Link to="/pantry"      className="btn-secondary w-full justify-center text-sm"><Package className="w-4 h-4" /> Update Pantry</Link>
              <Link to="/recipes"     className="btn-primary  w-full justify-center text-sm"><ChefHat className="w-4 h-4" /> Find Recipes</Link>
              <Link to="/planner"     className="btn-secondary w-full justify-center text-sm"><Calendar className="w-4 h-4" /> Meal Planner</Link>
              <Link to="/favourites"  className="btn-secondary w-full justify-center text-sm"><Heart className="w-4 h-4" /> Favourites</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
