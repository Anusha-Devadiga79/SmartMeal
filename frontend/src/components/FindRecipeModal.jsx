import { useState, useMemo } from 'react';
import { X, Search, Clock, ChefHat } from 'lucide-react';
import { useApp } from '../context/AppContext';
import clsx from 'clsx';

export default function FindRecipeModal({ slotLabel, onSelect, onClose }) {
  const { matchedRecipes } = useApp();
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    if (!search) return matchedRecipes.slice(0, 20);
    return matchedRecipes.filter(r =>
      r.name.toLowerCase().includes(search.toLowerCase())
    ).slice(0, 20);
  }, [matchedRecipes, search]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
      <div
        className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-lg max-h-[80vh] flex flex-col animate-slide-up"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-gray-700">
          <div>
            <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100">Select Recipe</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">for {slotLabel}</p>
          </div>
          <button onClick={onClose} className="btn-ghost"><X className="w-5 h-5" /></button>
        </div>

        {/* Search */}
        <div className="p-4 border-b border-gray-100 dark:border-gray-700">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              className="input pl-10"
              placeholder="Search recipes..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              autoFocus
            />
          </div>
        </div>

        {/* Recipe list */}
        <div className="overflow-y-auto flex-1 p-2">
          {filtered.map(r => (
            <button
              key={r.id}
              onClick={() => onSelect(r)}
              className="w-full flex items-center gap-3 p-3 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-xl transition-colors text-left"
            >
              <img
                src={r.image}
                alt={r.name}
                className="w-12 h-12 rounded-xl object-cover shrink-0"
                onError={e => e.target.src='https://images.unsplash.com/photo-1546548970-71785318a17b?w=100&q=80'}
              />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-700 dark:text-gray-200 truncate">{r.name}</p>
                <div className="flex items-center gap-3 text-xs text-gray-400 mt-0.5">
                  <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{r.totalTime}m</span>
                  <span className="flex items-center gap-1"><ChefHat className="w-3 h-3" />{r.difficulty}</span>
                </div>
              </div>
              <div className={clsx(
                'text-sm font-bold px-2 py-1 rounded-lg',
                r.matchPercent === 100 ? 'bg-green-100 text-green-700' :
                r.matchPercent >= 75 ? 'bg-green-50 text-green-600' :
                r.matchPercent >= 50 ? 'bg-orange-50 text-orange-600' :
                'bg-gray-100 text-gray-500'
              )}>
                {r.matchPercent}%
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
