import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AppProvider } from './context/AppContext';
import Navbar from './components/Navbar';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Pantry from './pages/Pantry';
import FindRecipes from './pages/FindRecipes';
import RecipeDetail from './pages/RecipeDetail';
import MealPlanner from './pages/MealPlanner';
import ShoppingList from './pages/ShoppingList';
import Dashboard from './pages/Dashboard';
import Favourites from './pages/Favourites';
import About from './pages/About';

// Gates any page that needs data — passes userId into AppProvider
function AppShell() {
  const { user, isGuest, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-gray-500 dark:text-gray-400 text-sm">Loading SmartMeal…</p>
        </div>
      </div>
    );
  }

  // Not logged in and not guest → show login
  if (!user && !isGuest) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="*"      element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <AppProvider userId={user?.id ?? null}>
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/"            element={<Landing />} />
            <Route path="/login"       element={<Navigate to="/" replace />} />
            <Route path="/pantry"      element={<Pantry />} />
            <Route path="/recipes"     element={<FindRecipes />} />
            <Route path="/recipes/:id" element={<RecipeDetail />} />
            <Route path="/planner"     element={<MealPlanner />} />
            <Route path="/shopping"    element={<ShoppingList />} />
            <Route path="/dashboard"   element={<Dashboard />} />
            <Route path="/favourites"  element={<Favourites />} />
            <Route path="/about"       element={<About />} />
            <Route path="*"            element={<Landing />} />
          </Routes>
        </main>
        <footer className="bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 py-5 text-center text-sm text-gray-400">
          <p>🍽️ <strong className="text-gray-600 dark:text-gray-300">SmartMeal</strong> — Cook Smart. Eat Fresh. Waste Less.</p>
        </footer>
      </div>
    </AppProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </AuthProvider>
  );
}
