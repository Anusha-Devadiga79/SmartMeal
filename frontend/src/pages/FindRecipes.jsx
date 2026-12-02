import { useState, useMemo } from 'react';
import { ChefHat, Package, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { filterRecipes } from '../utils/matchingEngine';
import RecipeCard from '../components/RecipeCard';
import FilterBar from '../components/FilterBar';
import AddToPlannerModal from '../components/AddToPlannerModal';
import clsx from 'clsx';

const TABS = [
  { id: 'all', label: 'All Recipes' },
  { id: 'can-cook', label: '✅ Can Cook Now' },
  { id: 'missing', label: '🛒 Need Ingredients' },
];

export default function FindRecipes() {
  const { matchedRecipes, pantry } = useApp();
  const [filters, setFilters] = useState({
    search: '',
    mealType: [],
    dietTags: [],
    difficulty: [],
    maxTime: '',
    tab: 'all',
  });
  const [plannerRecipe, setPlannerRecipe] = useState(null);

  const displayedRecipes = useMemo(
    () => filterRecipes(matchedRecipes, filters),
    [matchedRecipes, filters]
  );

  const canCookCount = matchedRecipes.filter(r => r.matchPercent === 100).length;
  const missingCount = matchedRecipes.filter(r => r.matchPercent > 0 && r.matchPercent < 100).length;
  const totalMatched = matchedRecipes.length;

  function setTab(tab) {
    setFilters(f => ({ ...f, tab }));
  }

  return (
    <div className="page-wrapper">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">Find Recipes</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            {pantry.length === 0
              ? 'Add ingredients to your pantry to see matching recipes'
              : `${totalMatched} recipes use your pantry ingredients`}
          </p>
        </div>

        {/* No pantry nudge */}
        {pantry.length === 0 && (
          <div className="bg-cream-100 dark:bg-gray-800 border border-cream-300 dark:border-gray-700 rounded-2xl p-6 mb-6 flex items-center gap-4">
            <Package className="w-10 h-10 text-orange-400 shrink-0" />
            <div className="flex-1">
              <p className="font-semibold text-gray-700 dark:text-gray-200">Your pantry is empty</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Add ingredients to see which recipes you can cook right now.</p>
            </div>
            <Link to="/pantry" className="btn-primary shrink-0">
              Add Ingredients <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}

        {/* Has pantry but no matching recipes */}
        {pantry.length > 0 && totalMatched === 0 && (
          <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-2xl p-6 mb-6 flex items-center gap-4">
            <Package className="w-10 h-10 text-amber-400 shrink-0" />
            <div className="flex-1">
              <p className="font-semibold text-gray-700 dark:text-gray-200">No recipes match your current pantry</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Your pantry has {pantry.length} item{pantry.length > 1 ? 's' : ''} but none of the recipes use them directly. Try adding common ingredients like rice, onion, tomato, eggs or dal.
              </p>
            </div>
            <Link to="/pantry" className="btn-primary shrink-0">
              Update Pantry <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}

        {/* Filters */}
        <div className="mb-6">
          <FilterBar filters={filters} onChange={setFilters} />
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-xl mb-6 w-fit">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setTab(tab.id)}
              className={clsx(
                'px-4 py-2 rounded-lg text-sm font-semibold transition-all',
                filters.tab === tab.id
                  ? 'bg-white dark:bg-gray-700 text-green-700 dark:text-green-400 shadow-sm'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
              )}
            >
              {tab.label}
              {tab.id === 'can-cook' && canCookCount > 0 && (
                <span className="ml-1.5 bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300 text-xs px-1.5 py-0.5 rounded-full">
                  {canCookCount}
                </span>
              )}
              {tab.id === 'missing' && missingCount > 0 && (
                <span className="ml-1.5 bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300 text-xs px-1.5 py-0.5 rounded-full">
                  {missingCount}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Recipe grid */}
        {displayedRecipes.length === 0 && totalMatched > 0 ? (
          <div className="text-center py-24 text-gray-400">
            <ChefHat className="w-16 h-16 mx-auto mb-4 opacity-20" />
            <p className="text-xl font-semibold">No recipes match your filters</p>
            <p className="text-sm mt-2">Try adjusting filters or adding more ingredients to your pantry</p>
            <button
              onClick={() => setFilters({ search:'', mealType:[], dietTags:[], difficulty:[], maxTime:'', tab:'all' })}
              className="btn-primary mt-6"
            >
              Clear Filters
            </button>
          </div>
        ) : displayedRecipes.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {displayedRecipes.map(recipe => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                onAddToPlanner={() => setPlannerRecipe(recipe)}
              />
            ))}
          </div>
        ) : null}
      </div>

      {plannerRecipe && (
        <AddToPlannerModal recipe={plannerRecipe} onClose={() => setPlannerRecipe(null)} />
      )}
    </div>
  );
}
