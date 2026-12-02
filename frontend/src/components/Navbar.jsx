import { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ChefHat, Menu, X, Moon, Sun, ShoppingCart, LogOut, User, Heart } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';

const NAV_LINKS = [
  { to: '/',           label: 'Home' },
  { to: '/pantry',     label: 'My Pantry' },
  { to: '/recipes',    label: 'Find Recipes' },
  { to: '/planner',    label: 'Meal Planner' },
  { to: '/shopping',   label: 'Shopping List' },
  { to: '/dashboard',  label: 'Dashboard' },
  { to: '/about',      label: 'About' },
];

export default function Navbar() {
  const { prefs, toggleDarkMode, shoppingList, pantry } = useApp();
  const { isLoggedIn, isGuest, displayName, signOut } = useAuth();
  const [open, setOpen]         = useState(false);
  const [userMenu, setUserMenu] = useState(false);
  const userMenuRef             = useRef(null);

  // Close user menu when clicking outside
  useEffect(() => {
    if (!userMenu) return;
    function handleClickOutside(e) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [userMenu]);
  const location  = useLocation();
  const navigate  = useNavigate();

  const pendingCount = shoppingList.filter(i => !i.checked).length;

  async function handleSignOut() {
    await signOut();
    navigate('/login');
  }

  return (
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-100 dark:bg-gray-900/95 dark:border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 bg-green-600 rounded-xl flex items-center justify-center group-hover:bg-green-700 transition-colors">
              <ChefHat className="w-5 h-5 text-white" />
            </div>
            <div className="hidden sm:block">
              <span className="font-bold text-gray-900 dark:text-white text-lg leading-tight block">SmartMeal</span>
              <span className="text-xs text-gray-400 leading-tight block">Cook Smart. Eat Fresh.</span>
            </div>
          </Link>

          {/* Desktop nav */}
          <div className="hidden lg:flex items-center gap-5">
            {NAV_LINKS.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                className={location.pathname === to ? 'nav-link-active' : 'nav-link'}
              >
                {label}
              </Link>
            ))}
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-1.5">
            {pantry.length > 0 && (
              <Link to="/pantry" className="hidden sm:flex items-center gap-1 bg-green-50 text-green-700 px-2.5 py-1.5 rounded-full text-sm font-medium hover:bg-green-100 transition-colors dark:bg-green-900/50 dark:text-green-300">
                🥦 {pantry.length}
              </Link>
            )}

            <Link to="/favourites" className="btn-ghost relative" title="Favourites">
              <Heart className="w-5 h-5" />
            </Link>

            <Link to="/shopping" className="relative btn-ghost" title="Shopping list">
              <ShoppingCart className="w-5 h-5" />
              {pendingCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-orange-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                  {pendingCount > 9 ? '9+' : pendingCount}
                </span>
              )}
            </Link>

            <button onClick={toggleDarkMode} className="btn-ghost" title="Toggle dark mode">
              {prefs.darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            {/* User menu */}
            <div className="relative" ref={userMenuRef}>
              <button
                onClick={() => setUserMenu(v => !v)}
                className="flex items-center gap-1.5 btn-ghost rounded-xl px-2 py-1.5"
              >
                <div className="w-7 h-7 rounded-full bg-green-100 dark:bg-green-800 flex items-center justify-center">
                  <User className="w-4 h-4 text-green-700 dark:text-green-300" />
                </div>
                <span className="hidden sm:block text-sm font-medium text-gray-700 dark:text-gray-200 max-w-24 truncate">
                  {isGuest ? 'Guest' : displayName}
                </span>
              </button>

              {userMenu && (
                <div className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-gray-800 rounded-xl shadow-card-hover border border-gray-100 dark:border-gray-700 py-2 z-50 animate-fade-in">
                  <div className="px-4 py-2 border-b border-gray-100 dark:border-gray-700">
                    <p className="text-xs text-gray-400">{isGuest ? 'Guest mode' : 'Signed in as'}</p>
                    <p className="text-sm font-semibold text-gray-700 dark:text-gray-200 truncate">
                      {isGuest ? 'No account' : displayName}
                    </p>
                  </div>
                  <Link to="/dashboard" onClick={() => setUserMenu(false)}
                    className="flex items-center gap-2 px-4 py-2 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700">
                    Dashboard
                  </Link>
                  <Link to="/favourites" onClick={() => setUserMenu(false)}
                    className="flex items-center gap-2 px-4 py-2 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700">
                    <Heart className="w-4 h-4" /> Favourites
                  </Link>
                  <button
                    onClick={() => { setUserMenu(false); handleSignOut(); }}
                    className="flex items-center gap-2 px-4 py-2 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 w-full text-left"
                  >
                    <LogOut className="w-4 h-4" /> {isGuest ? 'Go to Login' : 'Sign Out'}
                  </button>
                </div>
              )}
            </div>

            {/* Mobile hamburger */}
            <button className="lg:hidden btn-ghost" onClick={() => setOpen(!open)}>
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {open && (
          <div className="lg:hidden border-t border-gray-100 dark:border-gray-800 py-3 pb-4 animate-fade-in">
            {NAV_LINKS.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                onClick={() => setOpen(false)}
                className={`block py-2.5 px-2 rounded-lg text-base ${
                  location.pathname === to
                    ? 'nav-link-active bg-green-50 dark:bg-green-900/30'
                    : 'nav-link'
                }`}
              >
                {label}
              </Link>
            ))}
            <button
              onClick={() => { setOpen(false); handleSignOut(); }}
              className="flex items-center gap-2 py-2.5 px-2 text-red-500 w-full"
            >
              <LogOut className="w-4 h-4" /> {isGuest ? 'Go to Login' : 'Sign Out'}
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
