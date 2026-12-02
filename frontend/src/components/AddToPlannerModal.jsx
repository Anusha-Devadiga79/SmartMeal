import { useState } from 'react';
import { X, Calendar } from 'lucide-react';
import { useApp, getCurrentWeekKey, getWeekDates } from '../context/AppContext';

const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const MEALS = ['Breakfast','Lunch','Dinner','Snack'];

export default function AddToPlannerModal({ recipe, onClose }) {
  const { setMealSlot } = useApp();
  const [selectedDay, setSelectedDay] = useState('Monday');
  const [selectedMeal, setSelectedMeal] = useState('Dinner');

  const weekKey = getCurrentWeekKey();
  const weekDates = getWeekDates(weekKey);
  const dayDateMap = {};
  DAYS.forEach((d, i) => { dayDateMap[d] = weekDates[i]; });

  function handleSave() {
    setMealSlot(weekKey, selectedDay, selectedMeal, recipe.id);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
      <div
        className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-md p-6 animate-slide-up"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-green-600" />
            <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100">Add to Planner</h2>
          </div>
          <button onClick={onClose} className="btn-ghost"><X className="w-5 h-5" /></button>
        </div>

        <div className="flex gap-3 items-start mb-5">
          <img src={recipe.image} alt={recipe.name} className="w-14 h-14 rounded-xl object-cover" onError={e => e.target.src='https://images.unsplash.com/photo-1546548970-71785318a17b?w=200&q=80'} />
          <div>
            <p className="font-semibold text-gray-800 dark:text-gray-100">{recipe.name}</p>
            <p className="text-sm text-gray-500">{recipe.totalTime}m • {recipe.difficulty}</p>
          </div>
        </div>

        {/* Day selector */}
        <div className="mb-4">
          <p className="text-sm font-semibold text-gray-600 dark:text-gray-300 mb-2">Day</p>
          <div className="grid grid-cols-4 gap-2">
            {DAYS.map(day => (
              <button
                key={day}
                onClick={() => setSelectedDay(day)}
                className={`py-2 rounded-xl text-sm font-medium transition-all ${
                  selectedDay === day
                    ? 'bg-green-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300'
                }`}
              >
                <span className="block">{day.slice(0,3)}</span>
                <span className="block text-xs opacity-70">
                  {dayDateMap[day]?.getDate()}/{(dayDateMap[day]?.getMonth()||0)+1}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Meal selector */}
        <div className="mb-6">
          <p className="text-sm font-semibold text-gray-600 dark:text-gray-300 mb-2">Meal</p>
          <div className="flex gap-2 flex-wrap">
            {MEALS.map(meal => (
              <button
                key={meal}
                onClick={() => setSelectedMeal(meal)}
                className={`chip transition-all ${
                  selectedMeal === meal ? 'chip-selected' : 'chip-unselected'
                }`}
              >
                {meal}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-3">
          <button onClick={onClose} className="btn-secondary flex-1 justify-center">Cancel</button>
          <button onClick={handleSave} className="btn-primary flex-1 justify-center">Add to Plan</button>
        </div>
      </div>
    </div>
  );
}
