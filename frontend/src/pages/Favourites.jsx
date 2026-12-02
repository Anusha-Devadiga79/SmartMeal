import { Link } from 'react-router-dom';
import { Heart, ChefHat } from 'lucide-react';
import { useApp } from '../context/AppContext';
import RecipeCard from '../components/RecipeCard';
import AddToPlannerModal from '../components/AddToPlannerModal';
import { useState } from 'react';

export default function Favourites() {
  const { favourites, matchedRecipes } = useApp();
  const [plannerRecipe, setPlannerRecipe] = useState(null);

  const favRecipes = matchedRecipes.filter(r => favourites.includes(r.id));

  return (
    <div className="page-wrapper">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center gap-3 mb-8">
          <Heart className="w-7 h-7 text-red-500 fill-red-500" />
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">Favourites</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-0.5">{favRecipes.length} saved recipes</p>
          </div>
        </div>

        {favRecipes.length === 0 ? (
          <div className="text-center py-24 text-gray-400">
            <Heart className="w-16 h-16 mx-auto mb-4 opacity-20" />
            <p className="text-xl font-semibold text-gray-600 dark:text-gray-300">No favourites yet</p>
            <p className="text-sm mt-2">Tap the ❤️ on any recipe card to save it here.</p>
            <Link to="/recipes" className="btn-primary mt-6 inline-flex">
              <ChefHat className="w-4 h-4" /> Browse Recipes
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {favRecipes.map(recipe => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                onAddToPlanner={() => setPlannerRecipe(recipe)}
              />
            ))}
          </div>
        )}
      </div>

      {plannerRecipe && (
        <AddToPlannerModal recipe={plannerRecipe} onClose={() => setPlannerRecipe(null)} />
      )}
    </div>
  );
}
