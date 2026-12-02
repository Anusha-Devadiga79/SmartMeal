import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useState } from 'react';
import clsx from 'clsx';

const TIME_OPTIONS = [
  { value: '<15', label: '< 15 min' },
  { value: '15-30', label: '15–30 min' },
  { value: '30-60', label: '30–60 min' },
  { value: '60+', label: '60+ min' },
];

const DIET_OPTIONS = ['Vegetarian', 'Vegan', 'Eggetarian', 'Non-veg', 'High protein', 'Gluten-free'];
const MEAL_OPTIONS = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];
const DIFFICULTY_OPTIONS = ['Easy', 'Medium', 'Hard'];

function ToggleChip({ value, selected, onClick }) {
  return (
    <button
      onClick={() => onClick(value)}
      className={selected ? 'chip-selected' : 'chip-unselected'}
    >
      {value}
    </button>
  );
}

function TimeChip({ value, label, selected, onClick }) {
  return (
    <button
      onClick={() => onClick(value)}
      className={selected === value ? 'chip-selected' : 'chip-unselected'}
    >
      {label}
    </button>
  );
}

export default function FilterBar({ filters, onChange }) {
  const [expanded, setExpanded] = useState(false);

  function toggleArray(key, value) {
    const arr = filters[key] || [];
    onChange({
      ...filters,
      [key]: arr.includes(value) ? arr.filter(v => v !== value) : [...arr, value],
    });
  }

  function toggleTime(value) {
    onChange({ ...filters, maxTime: filters.maxTime === value ? '' : value });
  }

  const activeFilterCount =
    (filters.mealType?.length || 0) +
    (filters.dietTags?.length || 0) +
    (filters.difficulty?.length || 0) +
    (filters.maxTime ? 1 : 0);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-card border border-gray-100 dark:border-gray-700 p-4 space-y-4">
      {/* Search + toggle row */}
      <div className="flex gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search recipes..."
            value={filters.search || ''}
            onChange={e => onChange({ ...filters, search: e.target.value })}
            className="input pl-10"
          />
        </div>
        <button
          onClick={() => setExpanded(v => !v)}
          className={clsx(
            'btn-secondary gap-2 relative',
            activeFilterCount > 0 && 'ring-2 ring-green-400'
          )}
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span className="hidden sm:inline">Filters</span>
          {activeFilterCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-green-600 text-white text-xs rounded-full flex items-center justify-center font-bold">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {/* Expandable filters */}
      {expanded && (
        <div className="space-y-4 animate-slide-up">
          {/* Cooking time */}
          <div>
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">Cooking Time</p>
            <div className="flex flex-wrap gap-2">
              {TIME_OPTIONS.map(opt => (
                <TimeChip key={opt.value} value={opt.value} label={opt.label} selected={filters.maxTime} onClick={toggleTime} />
              ))}
            </div>
          </div>

          {/* Meal type */}
          <div>
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">Meal Type</p>
            <div className="flex flex-wrap gap-2">
              {MEAL_OPTIONS.map(opt => (
                <ToggleChip key={opt} value={opt} selected={(filters.mealType || []).includes(opt)} onClick={v => toggleArray('mealType', v)} />
              ))}
            </div>
          </div>

          {/* Diet */}
          <div>
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">Diet</p>
            <div className="flex flex-wrap gap-2">
              {DIET_OPTIONS.map(opt => (
                <ToggleChip key={opt} value={opt} selected={(filters.dietTags || []).includes(opt)} onClick={v => toggleArray('dietTags', v)} />
              ))}
            </div>
          </div>

          {/* Difficulty */}
          <div>
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">Difficulty</p>
            <div className="flex flex-wrap gap-2">
              {DIFFICULTY_OPTIONS.map(opt => (
                <ToggleChip key={opt} value={opt} selected={(filters.difficulty || []).includes(opt)} onClick={v => toggleArray('difficulty', v)} />
              ))}
            </div>
          </div>

          {/* Clear */}
          {activeFilterCount > 0 && (
            <button
              onClick={() => onChange({ ...filters, mealType: [], dietTags: [], difficulty: [], maxTime: '' })}
              className="flex items-center gap-1.5 text-sm text-red-500 hover:text-red-600 font-medium"
            >
              <X className="w-4 h-4" /> Clear all filters
            </button>
          )}
        </div>
      )}
    </div>
  );
}
