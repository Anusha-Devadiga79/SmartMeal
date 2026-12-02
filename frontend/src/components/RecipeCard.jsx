import { Link } from 'react-router-dom';
import { Clock, ChefHat, Heart, Plus, CheckCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import clsx from 'clsx';

function MatchRing({ percent }) {
  const color =
    percent === 100 ? 'text-green-600' :
    percent >= 75   ? 'text-green-500' :
    percent >= 50   ? 'text-orange-500' :
    'text-red-500';
  return (
    <div className={`font-bold text-sm ${color} flex flex-col items-center`}>
      <span className="text-lg leading-none">{percent}%</span>
      <span className="text-xs font-normal text-gray-400">match</span>
    </div>
  );
}

function DietTag({ tag }) {
  const colors = {
    'Vegetarian': 'badge-green',
    'Vegan': 'badge-green',
    'Eggetarian': 'badge-orange',
    'Non-veg': 'badge-red',
    'High protein': 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300 badge',
    'Gluten-free': 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300 badge',
  };
  return <span className={colors[tag] || 'badge-gray'}>{tag}</span>;
}

export default function RecipeCard({ recipe, onAddToPlanner }) {
  const { favourites, toggleFavourite, addRecipeMissingToShopping } = useApp();
  const isFav = favourites.includes(recipe.id);

  const matchPercent = recipe.matchPercent ?? 0;
  const available = recipe.available ?? [];
  const missing = recipe.missing ?? [];

  const canCook = matchPercent === 100;

  return (
    <div className="card-hover group flex flex-col animate-fade-in">
      {/* Image */}
      <div className="relative h-44 overflow-hidden">
        <img
          src={recipe.image}
          alt={recipe.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={e => { e.target.src = 'https://images.unsplash.com/photo-1546548970-71785318a17b?w=600&q=80'; }}
        />
        {/* Match badge */}
        <div className={clsx(
          'absolute top-3 right-3 bg-white/95 backdrop-blur-sm rounded-xl px-2 py-1.5 shadow-sm',
          'dark:bg-gray-800/95'
        )}>
          <MatchRing percent={matchPercent} />
        </div>

        {/* Can cook badge */}
        {canCook && (
          <div className="absolute top-3 left-3 bg-green-600 text-white text-xs font-semibold px-2 py-1 rounded-lg flex items-center gap-1">
            <CheckCircle className="w-3 h-3" /> Ready!
          </div>
        )}

        {/* Favourite button */}
        <button
          onClick={() => toggleFavourite(recipe.id)}
          className="absolute bottom-3 right-3 w-8 h-8 bg-white/90 dark:bg-gray-800/90 rounded-full flex items-center justify-center shadow hover:scale-110 transition-transform"
          aria-label="Toggle favourite"
        >
          <Heart className={clsx('w-4 h-4', isFav ? 'fill-red-500 text-red-500' : 'text-gray-400')} />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 p-4 flex flex-col gap-2">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-gray-800 dark:text-gray-100 text-base leading-snug line-clamp-2">
            {recipe.name}
          </h3>
        </div>

        {/* Meta row */}
        <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400">
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> {recipe.totalTime}m
          </span>
          <span className="flex items-center gap-1">
            <ChefHat className="w-3.5 h-3.5" /> {recipe.difficulty}
          </span>
        </div>

        {/* Diet tags */}
        <div className="flex flex-wrap gap-1">
          {recipe.dietTags.slice(0, 2).map(tag => (
            <DietTag key={tag} tag={tag} />
          ))}
        </div>

        {/* Ingredient summary */}
        <div className="flex gap-3 text-xs mt-1">
          <span className="flex items-center gap-1 text-green-600 font-medium">
            <span className="w-2 h-2 rounded-full bg-green-500 inline-block" />
            {available.length} available
          </span>
          {missing.length > 0 && (
            <span className="flex items-center gap-1 text-red-500 font-medium">
              <span className="w-2 h-2 rounded-full bg-red-400 inline-block" />
              {missing.length} missing
            </span>
          )}
        </div>

        {/* Ingredient chips preview */}
        <div className="flex flex-wrap gap-1 mt-1">
          {[...available.slice(0, 3), ...missing.slice(0, 2)].map((ing, i) => (
            <span
              key={i}
              className={clsx(
                'px-2 py-0.5 rounded-full text-xs font-medium',
                ing.status === 'available'
                  ? 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300'
                  : 'bg-red-100 text-red-600 dark:bg-red-900/50 dark:text-red-300'
              )}
            >
              {ing.name}
            </span>
          ))}
          {(available.length + missing.length) > 5 && (
            <span className="px-2 py-0.5 rounded-full text-xs bg-gray-100 text-gray-500 dark:bg-gray-700">
              +{(available.length + missing.length) - 5}
            </span>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-2 mt-auto pt-3 border-t border-gray-100 dark:border-gray-700">
          <Link
            to={`/recipes/${recipe.id}`}
            className="flex-1 btn-primary text-center justify-center text-sm py-2"
          >
            View Recipe
          </Link>
          {onAddToPlanner ? (
            <button
              onClick={() => onAddToPlanner(recipe)}
              className="btn-secondary text-sm py-2 px-3"
              title="Add to Meal Planner"
            >
              <Plus className="w-4 h-4" />
            </button>
          ) : null}
        </div>

        {/* Add missing to shopping */}
        {missing.length > 0 && (
          <button
            onClick={() => addRecipeMissingToShopping(recipe)}
            className="text-xs text-orange-600 hover:text-orange-700 font-medium text-left hover:underline dark:text-orange-400"
          >
            + Add {missing.length} missing to shopping list
          </button>
        )}
      </div>
    </div>
  );
}
