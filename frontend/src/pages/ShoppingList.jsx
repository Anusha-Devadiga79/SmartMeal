import { useState, useMemo } from 'react';
import { Check, X, Plus, Printer, Copy, ShoppingCart, Trash2, RefreshCw, Download, List, Grid } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { generateShoppingList } from '../utils/matchingEngine';
import { RECIPES } from '../data/recipes';
import { getCurrentWeekKey } from '../context/AppContext';
import { INGREDIENT_CATEGORIES } from '../data/recipes';
import clsx from 'clsx';

const CATEGORY_ICONS = {
  Vegetables:'🥦', Fruits:'🍎', Grains:'🌾', Dairy:'🥛',
  Protein:'🥩', Spices:'🌶️', Others:'🫙',
};

function groupByCategory(items) {
  const groups = {};
  items.forEach(i => {
    const cat = i.category || 'Others';
    if (!groups[cat]) groups[cat] = [];
    groups[cat].push(i);
  });
  return groups;
}

export default function ShoppingList() {
  const {
    shoppingList, toggleShoppingItem, removeShoppingItem,
    addCustomShoppingItem, setShoppingList,
    pantry, prefs, mealPlan,
  } = useApp();

  const [newItem,      setNewItem]      = useState('');
  const [newCategory,  setNewCategory]  = useState('Others');
  const [showAddForm,  setShowAddForm]  = useState(false);
  const [copied,       setCopied]       = useState(false);
  const [viewMode,     setViewMode]     = useState('category'); // 'category' | 'recipe'

  const unchecked = shoppingList.filter(i => !i.checked);
  const checked   = shoppingList.filter(i => i.checked);
  const groups    = groupByCategory(unchecked);

  // Per-recipe view
  const recipeGroups = useMemo(() => {
    const map = {};
    unchecked.forEach(item => {
      (item.recipes || ['Other']).forEach(rName => {
        if (!map[rName]) map[rName] = [];
        map[rName].push(item);
      });
    });
    return map;
  }, [unchecked]);

  function handleAddCustom(e) {
    e.preventDefault();
    if (!newItem.trim()) return;
    addCustomShoppingItem({ name: newItem.trim(), quantity: 1, unit: 'item', category: newCategory, recipes: ['custom'] });
    setNewItem(''); setShowAddForm(false);
  }

  function handleRegenerate() {
    const weekData = mealPlan[getCurrentWeekKey()] || {};
    const ids = new Set();
    Object.values(weekData).forEach(day => Object.values(day).forEach(id => { if (id) ids.add(id); }));
    const recipes = RECIPES.filter(r => ids.has(r.id));
    const gen = generateShoppingList(recipes, pantry.map(p => p.name), new Set(prefs.staples || []));
    setShoppingList(gen);
  }

  function copyToClipboard() {
    const text = unchecked.map(i => `• ${i.name} — ${i.quantity} ${i.unit}`).join('\n');
    navigator.clipboard.writeText(text || 'Shopping list is empty').then(() => {
      setCopied(true); setTimeout(() => setCopied(false), 2000);
    });
  }

  function handleDownload() {
    const lines = [
      'SmartMeal — Shopping List',
      `Generated: ${new Date().toLocaleDateString()}`,
      '',
      ...INGREDIENT_CATEGORIES.flatMap(cat => {
        const items = groups[cat];
        if (!items?.length) return [];
        return [`\n[${cat}]`, ...items.map(i => `  • ${i.name} — ${i.quantity} ${i.unit}`)];
      }),
      checked.length > 0 ? `\n[Purchased]\n${checked.map(i => `  ✓ ${i.name}`).join('\n')}` : '',
    ].join('\n');
    const blob = new Blob([lines], { type: 'text/plain' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url; a.download = 'smartmeal-shopping-list.txt'; a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="page-wrapper">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">Shopping List</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">
              {unchecked.length} remaining · {checked.length} purchased
            </p>
          </div>
          <div className="flex flex-wrap gap-2 no-print">
            <button onClick={handleRegenerate} className="btn-secondary text-sm" title="Sync from meal plan">
              <RefreshCw className="w-4 h-4" /> Sync
            </button>
            <button onClick={copyToClipboard} className="btn-secondary text-sm">
              <Copy className="w-4 h-4" /> {copied ? 'Copied!' : 'Copy'}
            </button>
            <button onClick={handleDownload} className="btn-secondary text-sm">
              <Download className="w-4 h-4" /> Download
            </button>
            <button onClick={() => window.print()} className="btn-secondary text-sm">
              <Printer className="w-4 h-4" /> Print
            </button>
          </div>
        </div>

        {/* Progress bar */}
        {shoppingList.length > 0 && (
          <div className="mb-6">
            <div className="flex justify-between text-sm text-gray-500 mb-1.5">
              <span>{checked.length} of {shoppingList.length} purchased</span>
              <span>{Math.round((checked.length / shoppingList.length) * 100)}%</span>
            </div>
            <div className="w-full h-2.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-green-500 rounded-full transition-all duration-500"
                style={{ width: `${(checked.length / shoppingList.length) * 100}%` }}
              />
            </div>
          </div>
        )}

        {/* View toggle */}
        {shoppingList.length > 0 && (
          <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-xl mb-6 w-fit no-print">
            {[['category','By Category'],['recipe','By Recipe']].map(([v,l]) => (
              <button key={v} onClick={() => setViewMode(v)}
                className={clsx('px-4 py-1.5 rounded-lg text-sm font-semibold transition-all',
                  viewMode === v
                    ? 'bg-white dark:bg-gray-700 text-green-700 dark:text-green-400 shadow-sm'
                    : 'text-gray-500 dark:text-gray-400'
                )}>{l}</button>
            ))}
          </div>
        )}

        {/* Empty state */}
        {shoppingList.length === 0 && (
          <div className="text-center py-24 text-gray-400">
            <ShoppingCart className="w-16 h-16 mx-auto mb-4 opacity-20" />
            <p className="text-xl font-semibold text-gray-600 dark:text-gray-300">Your list is empty</p>
            <p className="text-sm mt-2">Add recipes to your planner or tap "Add missing" on any recipe.</p>
            <div className="flex gap-3 justify-center mt-6">
              <button onClick={handleRegenerate} className="btn-primary">
                <RefreshCw className="w-4 h-4" /> Generate from Plan
              </button>
              <button onClick={() => setShowAddForm(true)} className="btn-secondary">
                <Plus className="w-4 h-4" /> Add Item
              </button>
            </div>
          </div>
        )}

        {/* Category view */}
        {viewMode === 'category' && Object.keys(groups).length > 0 && (
          <div className="space-y-5 mb-8">
            {INGREDIENT_CATEGORIES.map(cat => {
              const items = groups[cat];
              if (!items?.length) return null;
              return (
                <div key={cat} className="card overflow-hidden">
                  <div className="flex items-center gap-2 px-5 py-3 bg-gray-50 dark:bg-gray-700/50 border-b border-gray-100 dark:border-gray-700">
                    <span className="text-lg">{CATEGORY_ICONS[cat] || '🥄'}</span>
                    <h3 className="font-semibold text-gray-700 dark:text-gray-200">{cat}</h3>
                    <span className="ml-auto text-sm text-gray-400">{items.length}</span>
                  </div>
                  <ItemList items={items} onToggle={toggleShoppingItem} onRemove={removeShoppingItem} />
                </div>
              );
            })}
          </div>
        )}

        {/* Per-recipe view */}
        {viewMode === 'recipe' && Object.keys(recipeGroups).length > 0 && (
          <div className="space-y-5 mb-8">
            {Object.entries(recipeGroups).map(([recipeName, items]) => (
              <div key={recipeName} className="card overflow-hidden">
                <div className="flex items-center gap-2 px-5 py-3 bg-gray-50 dark:bg-gray-700/50 border-b border-gray-100 dark:border-gray-700">
                  <span className="text-lg">🍳</span>
                  <h3 className="font-semibold text-gray-700 dark:text-gray-200 capitalize">{recipeName}</h3>
                  <span className="ml-auto text-sm text-gray-400">{items.length} items</span>
                </div>
                <ItemList items={items} onToggle={toggleShoppingItem} onRemove={removeShoppingItem} />
              </div>
            ))}
          </div>
        )}

        {/* Purchased section */}
        {checked.length > 0 && (
          <div className="card overflow-hidden mb-6 opacity-70">
            <div className="flex items-center gap-2 px-5 py-3 bg-gray-50 dark:bg-gray-700/50 border-b border-gray-100 dark:border-gray-700">
              <Check className="w-4 h-4 text-green-500" />
              <h3 className="font-semibold text-gray-500 dark:text-gray-400">Purchased ({checked.length})</h3>
              <button
                onClick={() => setShoppingList(shoppingList.filter(i => !i.checked))}
                className="ml-auto text-xs text-red-400 hover:text-red-500 font-medium"
              >
                Clear purchased
              </button>
            </div>
            <div className="divide-y divide-gray-100 dark:divide-gray-700">
              {checked.map(item => (
                <div key={item.id} className="flex items-center gap-3 px-5 py-3">
                  <button onClick={() => toggleShoppingItem(item.id)}
                    className="w-5 h-5 rounded-full bg-green-500 border-2 border-green-500 flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3 text-white" />
                  </button>
                  <span className="flex-1 capitalize text-gray-400 line-through">{item.name}</span>
                  <span className="text-sm text-gray-400">{item.quantity} {item.unit}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Add custom */}
        <div className="card p-5 no-print">
          {!showAddForm ? (
            <button onClick={() => setShowAddForm(true)} className="flex items-center gap-2 text-green-600 font-semibold hover:text-green-700">
              <Plus className="w-5 h-5" /> Add custom item
            </button>
          ) : (
            <form onSubmit={handleAddCustom} className="flex gap-3 flex-wrap">
              <input className="input flex-1 min-w-40" placeholder="Item name" value={newItem}
                onChange={e => setNewItem(e.target.value)} autoFocus />
              <select className="input w-36" value={newCategory} onChange={e => setNewCategory(e.target.value)}>
                {INGREDIENT_CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
              <button type="submit" className="btn-primary">Add</button>
              <button type="button" onClick={() => setShowAddForm(false)} className="btn-secondary">Cancel</button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

function ItemList({ items, onToggle, onRemove }) {
  return (
    <div className="divide-y divide-gray-100 dark:divide-gray-700">
      {items.map(item => (
        <div key={item.id} className="flex items-center gap-3 px-5 py-3 group hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
          <button
            onClick={() => onToggle(item.id)}
            className={clsx(
              'w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all shrink-0',
              item.checked ? 'bg-green-500 border-green-500' : 'border-gray-300 hover:border-green-400'
            )}
          >
            {item.checked && <Check className="w-3 h-3 text-white" />}
          </button>
          <div className="flex-1 min-w-0">
            <span className={clsx('capitalize font-medium',
              item.checked ? 'line-through text-gray-400' : 'text-gray-700 dark:text-gray-200'
            )}>{item.name}</span>
            {item.recipes?.length > 0 && item.recipes[0] !== 'custom' && (
              <p className="text-xs text-gray-400 mt-0.5">For: {item.recipes.join(', ')}</p>
            )}
          </div>
          <span className="text-sm text-gray-500 font-medium shrink-0">{item.quantity} {item.unit}</span>
          <button onClick={() => onRemove(item.id)}
            className="btn-ghost p-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <X className="w-4 h-4 text-red-400" />
          </button>
        </div>
      ))}
    </div>
  );
}
