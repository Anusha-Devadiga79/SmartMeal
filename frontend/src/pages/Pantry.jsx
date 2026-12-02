import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, Plus, X, Trash2, ChefHat, Package, AlertTriangle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { COMMON_INGREDIENTS, INGREDIENT_CATEGORIES } from '../data/recipes';
import { normalize } from '../utils/matchingEngine';
import clsx from 'clsx';

function CategorySection({ category, items, selectedNames, onToggle, onAddCustom }) {
  const [search, setSearch] = useState('');
  const icon = { Vegetables:'🥦', Fruits:'🍎', Grains:'🌾', Dairy:'🥛', Protein:'🥩', Spices:'🌶️', Others:'🫙' };

  const filtered = items.filter(item => item.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="card p-5">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-xl">{icon[category] || '🥄'}</span>
        <h3 className="font-semibold text-gray-700 dark:text-gray-200">{category}</h3>
        <span className="ml-auto badge-green">
          {selectedNames.filter(n => items.includes(n)).length} selected
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        {items.map(item => {
          const sel = selectedNames.includes(item);
          return (
            <button
              key={item}
              onClick={() => onToggle(item, category)}
              className={clsx(
                'chip transition-all capitalize',
                sel ? 'chip-selected' : 'chip-unselected'
              )}
            >
              {item}
              {sel && <X className="w-3 h-3 ml-1" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function PantryItemRow({ item, onRemove, onUpdate }) {
  const [editingExpiry, setEditingExpiry] = useState(false);
  const daysLeft = item.expiryDate
    ? Math.ceil((new Date(item.expiryDate) - new Date()) / (1000*60*60*24))
    : null;

  return (
    <div className="flex items-center gap-3 py-2.5 border-b border-gray-100 dark:border-gray-700 last:border-0 group">
      <div className="w-7 h-7 rounded-lg bg-green-100 dark:bg-green-900/50 flex items-center justify-center text-xs">
        🥄
      </div>
      <div className="flex-1 min-w-0">
        <span className="font-medium text-gray-700 dark:text-gray-200 capitalize">{item.name}</span>
        {item.quantity && (
          <span className="text-xs text-gray-400 ml-2">{item.quantity} {item.unit}</span>
        )}
        {daysLeft !== null && (
          <span className={clsx(
            'text-xs ml-2 font-medium',
            daysLeft <= 0 ? 'text-red-500' :
            daysLeft <= 3 ? 'text-orange-500' : 'text-gray-400'
          )}>
            {daysLeft <= 0 ? '⚠️ Expired' : daysLeft <= 3 ? `⚠️ ${daysLeft}d left` : `${daysLeft}d`}
          </span>
        )}
      </div>
      <input
        type="date"
        value={item.expiryDate || ''}
        onChange={e => onUpdate(item.id, { expiryDate: e.target.value })}
        title="Set expiry date"
        className="text-xs border border-gray-200 dark:border-gray-600 rounded-lg px-2 py-1 dark:bg-gray-700 dark:text-gray-300 w-32 hidden group-hover:block"
      />
      <button onClick={() => onRemove(item.id)} className="btn-ghost p-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <X className="w-4 h-4 text-red-400" />
      </button>
    </div>
  );
}

export default function Pantry() {
  const { pantry, addToPantry, removeFromPantry, updatePantryItem, clearPantry, stats } = useApp();
  const [globalSearch, setGlobalSearch] = useState('');
  const [customName, setCustomName] = useState('');
  const [customCategory, setCustomCategory] = useState('Others');
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [activeCategory, setActiveCategory] = useState('All');

  const pantryNameSet = useMemo(() => new Set(pantry.map(p => normalize(p.name))), [pantry]);
  const selectedNames = useMemo(() => pantry.map(p => p.name.toLowerCase()), [pantry]);

  function handleToggle(name, category) {
    const normName = normalize(name);
    const existing = pantry.find(p => normalize(p.name) === normName);
    if (existing) {
      removeFromPantry(existing.id);
    } else {
      addToPantry({ name: name.toLowerCase(), category });
    }
  }

  function handleAddCustom(e) {
    e.preventDefault();
    if (!customName.trim()) return;
    addToPantry({ name: customName.toLowerCase().trim(), category: customCategory });
    setCustomName('');
    setShowCustomForm(false);
  }

  const expiringItems = pantry.filter(p => {
    if (!p.expiryDate) return false;
    const d = Math.ceil((new Date(p.expiryDate) - new Date()) / (1000*60*60*24));
    return d >= 0 && d <= 3;
  });

  const filteredPantry = activeCategory === 'All'
    ? pantry
    : pantry.filter(p => p.category === activeCategory);

  return (
    <div className="page-wrapper">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">My Pantry</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">Select ingredients you have at home</p>
          </div>
          <div className="flex gap-3 items-center">
            <span className="badge-green text-sm py-1.5 px-3">
              <Package className="w-4 h-4 inline mr-1" />
              {pantry.length} items
            </span>
            {pantry.length > 0 && (
              <button onClick={clearPantry} className="btn-secondary text-sm text-red-500 hover:text-red-600">
                <Trash2 className="w-4 h-4" /> Clear All
              </button>
            )}
          </div>
        </div>

        {/* Expiry alerts */}
        {expiringItems.length > 0 && (
          <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-2xl p-4 mb-6 flex gap-3">
            <AlertTriangle className="w-5 h-5 text-orange-500 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-orange-700 dark:text-orange-300">Items expiring soon</p>
              <p className="text-sm text-orange-600 dark:text-orange-400 mt-0.5">
                {expiringItems.map(i => i.name).join(', ')} — use these ingredients first!
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: ingredient picker */}
          <div className="lg:col-span-2 space-y-4">
            {/* Global search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                className="input pl-10"
                placeholder="Search ingredients..."
                value={globalSearch}
                onChange={e => setGlobalSearch(e.target.value)}
              />
            </div>

            {/* Category sections */}
            {INGREDIENT_CATEGORIES.map(cat => {
              const items = (COMMON_INGREDIENTS[cat] || []).filter(item =>
                !globalSearch || item.toLowerCase().includes(globalSearch.toLowerCase())
              );
              if (items.length === 0) return null;
              return (
                <CategorySection
                  key={cat}
                  category={cat}
                  items={items}
                  selectedNames={selectedNames}
                  onToggle={handleToggle}
                />
              );
            })}

            {/* Add custom ingredient */}
            <div className="card p-4">
              {!showCustomForm ? (
                <button
                  onClick={() => setShowCustomForm(true)}
                  className="flex items-center gap-2 text-green-600 font-semibold hover:text-green-700"
                >
                  <Plus className="w-5 h-5" /> Add custom ingredient
                </button>
              ) : (
                <form onSubmit={handleAddCustom} className="flex gap-3 flex-wrap">
                  <input
                    className="input flex-1 min-w-40"
                    placeholder="Ingredient name"
                    value={customName}
                    onChange={e => setCustomName(e.target.value)}
                    autoFocus
                  />
                  <select
                    className="input w-36"
                    value={customCategory}
                    onChange={e => setCustomCategory(e.target.value)}
                  >
                    {INGREDIENT_CATEGORIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                  <button type="submit" className="btn-primary">Add</button>
                  <button type="button" onClick={() => setShowCustomForm(false)} className="btn-secondary">Cancel</button>
                </form>
              )}
            </div>
          </div>

          {/* Right: selected pantry */}
          <div className="space-y-4">
            <div className="card sticky top-24 overflow-hidden">
              {/* Header */}
              <div className="bg-gradient-to-r from-green-600 to-emerald-600 px-5 py-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-white text-base">My Pantry</h3>
                    <p className="text-green-100 text-xs mt-0.5">
                      {pantry.length === 0 ? 'Nothing selected yet' : `${pantry.length} ingredient${pantry.length > 1 ? 's' : ''} selected`}
                    </p>
                  </div>
                  {pantry.length > 0 && (
                    <span className="bg-white/20 text-white text-sm font-bold px-3 py-1 rounded-full">
                      {pantry.length}
                    </span>
                  )}
                </div>
              </div>

              {/* Category filter tabs */}
              <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-700 overflow-x-auto">
                <div className="flex gap-1.5 min-w-max">
                  {['All', ...INGREDIENT_CATEGORIES].map(cat => (
                    <button
                      key={cat}
                      onClick={() => setActiveCategory(cat)}
                      className={clsx(
                        'text-xs px-3 py-1.5 rounded-full font-medium transition-all whitespace-nowrap',
                        activeCategory === cat
                          ? 'bg-green-600 text-white shadow-sm'
                          : 'bg-gray-100 text-gray-500 hover:bg-green-50 hover:text-green-700 dark:bg-gray-700 dark:text-gray-400'
                      )}
                    >
                      {cat === 'All' ? '🌿 All' :
                       cat === 'Vegetables' ? '🥦 Veg' :
                       cat === 'Fruits' ? '🍎 Fruits' :
                       cat === 'Grains' ? '🌾 Grains' :
                       cat === 'Dairy' ? '🥛 Dairy' :
                       cat === 'Protein' ? '🥩 Protein' :
                       cat === 'Spices' ? '🌶️ Spices' : '🫙 Other'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Ingredient list */}
              <div className="p-4">
                {pantry.length === 0 ? (
                  <div className="text-center py-10">
                    <div className="w-16 h-16 rounded-2xl bg-gray-100 dark:bg-gray-700 flex items-center justify-center mx-auto mb-3">
                      <Package className="w-8 h-8 text-gray-300 dark:text-gray-500" />
                    </div>
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">No ingredients yet</p>
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">← Select from categories on the left</p>
                  </div>
                ) : (
                  <div className="max-h-[50vh] overflow-y-auto space-y-1 pr-1">
                    {filteredPantry.map(item => (
                      <PantryItemRow
                        key={item.id}
                        item={item}
                        onRemove={removeFromPantry}
                        onUpdate={updatePantryItem}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Footer button */}
              {pantry.length > 0 && (
                <div className="px-4 pb-4">
                  <Link to="/recipes" className="btn-primary w-full justify-center">
                    <ChefHat className="w-4 h-4" />
                    Find Recipes {stats.canCookNow > 0 ? `(${stats.canCookNow} ready now!)` : `(${stats.recipesAvailable} matched)`}
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
