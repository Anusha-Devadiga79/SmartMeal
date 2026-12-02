import { Link } from 'react-router-dom';
import { ArrowRight, Leaf, TrendingDown, Calendar, Star, Clock, ChefHat } from 'lucide-react';
import { useApp } from '../context/AppContext';

function FeaturedCard({ recipe }) {
  return (
    <Link to={`/recipes/${recipe.id}`} className="card-hover group overflow-hidden block">
      <div className="h-40 relative overflow-hidden">
        <img src={recipe.image} alt={recipe.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={e => e.target.src='https://images.unsplash.com/photo-1546548970-71785318a17b?w=600&q=80'} />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
        <div className="absolute bottom-3 left-3 text-white">
          <p className="font-semibold text-sm">{recipe.name}</p>
          <p className="text-xs opacity-80 flex items-center gap-1"><Clock className="w-3 h-3" />{recipe.totalTime}m</p>
        </div>
      </div>
    </Link>
  );
}

function Step({ num, icon, title, desc }) {
  return (
    <div className="flex flex-col items-center text-center p-6">
      <div className="w-14 h-14 rounded-2xl bg-green-100 dark:bg-green-900/50 flex items-center justify-center text-2xl mb-4">
        {icon}
      </div>
      <div className="w-8 h-8 rounded-full bg-green-600 text-white text-sm font-bold flex items-center justify-center mb-3">
        {num}
      </div>
      <h3 className="font-bold text-gray-800 dark:text-gray-100 mb-2">{title}</h3>
      <p className="text-sm text-gray-500 dark:text-gray-400">{desc}</p>
    </div>
  );
}

function Benefit({ icon, title, desc }) {
  return (
    <div className="card p-6 flex gap-4 items-start">
      <div className="w-12 h-12 rounded-xl bg-green-100 dark:bg-green-900/50 flex items-center justify-center text-2xl shrink-0">
        {icon}
      </div>
      <div>
        <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-1">{title}</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400">{desc}</p>
      </div>
    </div>
  );
}

export default function Landing() {
  const { matchedRecipes, stats } = useApp();
  const featured = matchedRecipes.slice(0, 6);

  return (
    <div className="page-wrapper">
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-green-700 via-green-600 to-emerald-600 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 right-10 w-64 h-64 rounded-full bg-white" />
          <div className="absolute bottom-10 left-10 w-48 h-48 rounded-full bg-white" />
          <div className="absolute top-1/2 left-1/3 w-32 h-32 rounded-full bg-white" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28 text-center">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-1.5 rounded-full text-sm font-medium mb-6">
            <Leaf className="w-4 h-4" /> Cook Smart. Eat Fresh. Waste Less.
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold leading-tight mb-6">
            Don't Know What to Cook?<br />
            <span className="text-cream-300">Start With What You Have!</span>
          </h1>
          <p className="text-lg md:text-xl text-green-100 max-w-2xl mx-auto mb-10">
            Tell SmartMeal what's in your kitchen. We'll show you exactly what you can cook right now — no extra shopping needed.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/pantry" className="btn-primary bg-white text-green-700 hover:bg-cream-100 text-base px-8 py-3 shadow-lg">
              Explore My Pantry <ArrowRight className="w-5 h-5" />
            </Link>
            <Link to="/recipes" className="bg-white/20 backdrop-blur-sm border border-white/40 text-white hover:bg-white/30 font-semibold px-8 py-3 rounded-xl transition-all inline-flex items-center gap-2 text-base">
              Browse Recipes
            </Link>
          </div>

          {/* Quick stats */}
          <div className="mt-14 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-2xl mx-auto">
            {[
              { n: '33+', label: 'Recipes' },
              { n: stats.pantryCount, label: 'In Pantry' },
              { n: stats.canCookNow, label: 'Can Cook Now' },
              { n: stats.pendingGroceryItems, label: 'Shopping Items' },
            ].map(({ n, label }) => (
              <div key={label} className="bg-white/15 backdrop-blur-sm rounded-2xl p-4 text-center">
                <p className="text-3xl font-extrabold">{n}</p>
                <p className="text-sm text-green-100">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h2 className="section-title mb-3">How It Works</h2>
          <p className="text-gray-500 dark:text-gray-400">Three simple steps to your next meal</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-gray-100 dark:divide-gray-700 bg-white dark:bg-gray-800 rounded-3xl shadow-card">
          <Step num="1" icon="🥦" title="Select Your Ingredients" desc="Tell us what's in your fridge and pantry. Add items by category or search for them." />
          <Step num="2" icon="🍳" title="Discover Recipes" desc="Instantly see recipes ranked by how many ingredients you already have — no guessing." />
          <Step num="3" icon="📋" title="Plan Meals & Shop Smarter" desc="Build your weekly meal plan and auto-generate a shopping list for only the missing items." />
        </div>
      </section>

      {/* Benefits */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="text-center mb-10">
          <h2 className="section-title mb-3">Why SmartMeal?</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <Benefit icon="♻️" title="Reduce Food Waste" desc="Cook recipes that use what you already have before it expires." />
          <Benefit icon="💰" title="Save Money" desc="Stop buying duplicate ingredients. Only shop for what you actually need." />
          <Benefit icon="📅" title="Easy Meal Planning" desc="Plan your whole week in minutes with a visual day-by-day grid." />
          <Benefit icon="⚡" title="Quick Decisions" desc="Stop staring at the fridge wondering what to make for dinner." />
          <Benefit icon="🥗" title="Healthier Eating" desc="Filter by diet type, nutrition and cooking time to match your goals." />
          <Benefit icon="🛒" title="Smart Shopping" desc="Your grocery list auto-updates based on your plan and pantry." />
        </div>
      </section>

      {/* Featured Recipes */}
      <section className="bg-cream-100 dark:bg-gray-800/50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="section-title">Featured Recipes</h2>
              <p className="text-gray-500 dark:text-gray-400 mt-1">Top picks from your current pantry</p>
            </div>
            <Link to="/recipes" className="btn-outline-green">
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          {featured.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <ChefHat className="w-16 h-16 mx-auto mb-4 opacity-30" />
              <p className="font-medium">Add ingredients to your pantry to see recipes</p>
              <Link to="/pantry" className="btn-primary mt-4 inline-flex">Go to Pantry</Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {featured.map(r => <FeaturedCard key={r.id} recipe={r} />)}
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <div className="bg-gradient-to-r from-green-600 to-emerald-600 rounded-3xl p-10 md:p-14 text-white">
          <h2 className="text-3xl md:text-4xl font-extrabold mb-4">Ready to cook smarter?</h2>
          <p className="text-green-100 text-lg mb-8">Build your pantry and discover what you can make right now.</p>
          <Link to="/pantry" className="bg-white text-green-700 hover:bg-cream-100 btn-primary text-base px-8 py-3 shadow-lg">
            Get Started Free <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>
    </div>
  );
}
