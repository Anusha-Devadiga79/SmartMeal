import { Link } from 'react-router-dom';
import { ChefHat, Leaf, ArrowRight, CheckCircle, XCircle } from 'lucide-react';

const FEATURES = [
  { icon:'🥦', title:'Smart Pantry',       desc:'Select ingredients by category with optional quantity and expiry tracking.' },
  { icon:'🧠', title:'Matching Engine',     desc:'Scores recipes based on available vs missing ingredients with synonym normalization.' },
  { icon:'📅', title:'Weekly Planner',      desc:'Visual Mon–Sun × Breakfast–Snack grid. Navigate between weeks and save your plan.' },
  { icon:'🛒', title:'Auto Shopping List',  desc:'Auto-generated from your meal plan minus pantry, grouped by category with checkboxes.' },
  { icon:'⚠️', title:'Expiry Alerts',       desc:'Boosts recipes that use soon-to-expire ingredients so nothing goes to waste.' },
  { icon:'🌙', title:'Dark Mode',           desc:'Easy on the eyes at night — toggle with one click from the navbar.' },
];

const TECH = ['React 18','Tailwind CSS 3','React Router 6','Supabase','Lucide Icons','Vite','Pure JS Matching Engine'];

const PROBLEMS = [
  "Staring at the fridge not knowing what to cook",
  "Groceries expiring before they're used",
  "Buying ingredients already in the pantry",
  "No easy way to plan meals and shop smart",
];

const SOLUTIONS = [
  "Instant recipe matching from your pantry ingredients",
  "Match % shows exactly what you can cook right now",
  "Weekly planner with auto-generated shopping list",
  "Expiry tracking to use items before they spoil",
];

export default function About() {
  return (
    <div className="page-wrapper bg-cream-50 dark:bg-gray-900">

      {/* ── Hero Banner ───────────────────────────────────────────── */}
      <section className="bg-gradient-to-br from-green-700 via-green-600 to-emerald-500 text-white py-20 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex w-20 h-20 rounded-3xl bg-white/20 backdrop-blur-sm items-center justify-center mb-6 shadow-xl">
            <ChefHat className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold mb-5 leading-tight">
            About SmartMeal
          </h1>
          <p className="text-lg md:text-xl text-green-100 max-w-2xl mx-auto leading-relaxed">
            SmartMeal helps hostellers and busy professionals discover what they can cook
            with ingredients they already have — reducing waste, saving money, and simplifying meal planning.
          </p>
          <div className="flex items-center justify-center gap-2 mt-6 text-green-200 text-sm font-medium">
            <Leaf className="w-4 h-4" /> Cook Smart. Eat Fresh. Waste Less.
          </div>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">

        {/* ── Problem / Solution ────────────────────────────────────── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Problem */}
          <div className="rounded-3xl border-2 border-red-100 dark:border-red-900/40 bg-white dark:bg-gray-800 p-8 shadow-card">
            <div className="flex items-center gap-3 mb-6">
              <span className="text-3xl">😩</span>
              <h2 className="text-xl font-extrabold text-gray-800 dark:text-gray-100">The Problem</h2>
            </div>
            <ul className="space-y-4">
              {PROBLEMS.map((p, i) => (
                <li key={i} className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-red-100 dark:bg-red-900/50 flex items-center justify-center shrink-0 mt-0.5">
                    <XCircle className="w-4 h-4 text-red-500" />
                  </div>
                  <span className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">{p}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Solution */}
          <div className="rounded-3xl border-2 border-green-100 dark:border-green-900/40 bg-white dark:bg-gray-800 p-8 shadow-card">
            <div className="flex items-center gap-3 mb-6">
              <span className="text-3xl">✨</span>
              <h2 className="text-xl font-extrabold text-gray-800 dark:text-gray-100">Our Solution</h2>
            </div>
            <ul className="space-y-4">
              {SOLUTIONS.map((s, i) => (
                <li key={i} className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-green-100 dark:bg-green-900/50 flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                  </div>
                  <span className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">{s}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* ── Key Features ──────────────────────────────────────────── */}
        <div>
          <div className="text-center mb-10">
            <h2 className="text-3xl font-extrabold text-gray-800 dark:text-gray-100">Key Features</h2>
            <p className="text-gray-500 dark:text-gray-400 mt-2">Everything you need to cook smarter</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map(({ icon, title, desc }) => (
              <div key={title} className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-card border border-gray-100 dark:border-gray-700 hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-200 flex gap-4">
                <div className="w-12 h-12 rounded-2xl bg-green-50 dark:bg-green-900/30 flex items-center justify-center text-2xl shrink-0">
                  {icon}
                </div>
                <div>
                  <h3 className="font-bold text-gray-700 dark:text-gray-200 mb-1">{title}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── How it works ─────────────────────────────────────────── */}
        <div className="bg-white dark:bg-gray-800 rounded-3xl p-8 md:p-12 shadow-card border border-gray-100 dark:border-gray-700">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-extrabold text-gray-800 dark:text-gray-100">How It Works</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { step:'1', icon:'🥦', title:'Select Ingredients', desc:'Tell us what\'s in your kitchen. Choose from categories or add custom items.' },
              { step:'2', icon:'🍳', title:'Discover Recipes',   desc:'Instantly see recipes ranked by how many ingredients you already have.' },
              { step:'3', icon:'🛒', title:'Plan & Shop Smart',  desc:'Build your weekly plan and auto-generate a shopping list for missing items only.' },
            ].map(({ step, icon, title, desc }) => (
              <div key={step} className="text-center relative">
                <div className="w-16 h-16 rounded-2xl bg-green-600 text-white text-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                  {icon}
                </div>
                <div className="absolute -top-2 -right-2 w-7 h-7 bg-orange-500 text-white text-xs font-extrabold rounded-full flex items-center justify-center shadow">
                  {step}
                </div>
                <h3 className="font-bold text-gray-800 dark:text-gray-100 mb-2">{title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Tech Stack ───────────────────────────────────────────── */}
        <div className="bg-white dark:bg-gray-800 rounded-3xl p-8 shadow-card border border-gray-100 dark:border-gray-700">
          <h2 className="text-xl font-extrabold text-gray-800 dark:text-gray-100 mb-5">🛠️ Tech Stack</h2>
          <div className="flex flex-wrap gap-2 mb-5">
            {TECH.map(t => (
              <span key={t} className="px-4 py-2 rounded-full text-sm font-semibold bg-green-50 text-green-700 border border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-800">
                {t}
              </span>
            ))}
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
            Built with a fully client-side architecture — data syncs to Supabase when logged in,
            or falls back to localStorage for guest mode. The matching engine is a pure JS module
            that can be swapped for a real API at any time.
          </p>
        </div>

        {/* ── CTA ──────────────────────────────────────────────────── */}
        <div className="bg-gradient-to-r from-green-600 to-emerald-600 rounded-3xl p-10 md:p-14 text-white text-center shadow-xl">
          <h2 className="text-3xl font-extrabold mb-3">Ready to cook smarter?</h2>
          <p className="text-green-100 mb-8 text-lg">Start with what you have. Waste less. Eat better.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/pantry" className="bg-white text-green-700 hover:bg-green-50 font-bold px-8 py-3 rounded-xl transition-all inline-flex items-center gap-2 justify-center shadow-lg">
              Start Building Your Pantry <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/recipes" className="bg-white/20 backdrop-blur-sm border border-white/40 text-white hover:bg-white/30 font-semibold px-8 py-3 rounded-xl transition-all inline-flex items-center gap-2 justify-center">
              Browse Recipes
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
