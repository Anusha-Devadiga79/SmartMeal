import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChefHat, Mail, Lock, User, Eye, EyeOff, Leaf } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { isSupabaseReady } from '../utils/supabase';

export default function Login() {
  const { signIn, signUp, continueAsGuest } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode]         = useState('login'); // 'login' | 'signup'
  const [name, setName]         = useState('');
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw]     = useState(false);
  const [error, setError]       = useState('');
  const [info, setInfo]         = useState('');
  const [busy, setBusy]         = useState(false);

  const noSupabase = !isSupabaseReady();

  async function handleSubmit(e) {
    e.preventDefault();
    setError(''); setInfo('');
    if (!email || !password) { setError('Please enter email and password.'); return; }
    if (mode === 'signup' && !name.trim()) { setError('Please enter your name.'); return; }
    if (password.length < 6) { setError('Password must be at least 6 characters.'); return; }

    setBusy(true);
    if (mode === 'signup') {
      const { data, error: err } = await signUp(email, password, name);
      setBusy(false);
      if (err) { setError(err.message); return; }
      setInfo('Account created! Check your email to confirm, then log in.');
      setMode('login');
    } else {
      const { error: err } = await signIn(email, password);
      setBusy(false);
      if (err) { setError(err.message); return; }
      navigate('/dashboard');
    }
  }

  function handleGuest() {
    continueAsGuest();
    navigate('/');
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-cream-50 to-emerald-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex flex-col items-center gap-2">
            <div className="w-16 h-16 bg-green-600 rounded-2xl flex items-center justify-center shadow-lg">
              <ChefHat className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">SmartMeal</h1>
            <span className="flex items-center gap-1 text-sm text-green-600 font-medium">
              <Leaf className="w-3.5 h-3.5" /> Cook Smart. Eat Fresh. Waste Less.
            </span>
          </Link>
        </div>

        <div className="card p-8 shadow-card-hover">
          {/* Tabs */}
          <div className="flex bg-gray-100 dark:bg-gray-700 rounded-xl p-1 mb-6">
            {['login','signup'].map(m => (
              <button
                key={m}
                onClick={() => { setMode(m); setError(''); setInfo(''); }}
                className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${
                  mode === m
                    ? 'bg-white dark:bg-gray-600 text-green-700 dark:text-green-300 shadow-sm'
                    : 'text-gray-500 dark:text-gray-400'
                }`}
              >
                {m === 'login' ? 'Log In' : 'Sign Up'}
              </button>
            ))}
          </div>

          {noSupabase && (
            <div className="bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-700 rounded-xl p-3 mb-5 text-sm text-amber-700 dark:text-amber-300">
              ⚠️ Supabase not configured — use <strong>Continue as Guest</strong> to explore the app. See README for setup.
            </div>
          )}

          {error && (
            <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-700 rounded-xl p-3 mb-5 text-sm text-red-700 dark:text-red-300">
              {error}
            </div>
          )}
          {info && (
            <div className="bg-green-50 dark:bg-green-900/30 border border-green-200 rounded-xl p-3 mb-5 text-sm text-green-700 dark:text-green-300">
              {info}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  className="input pl-10"
                  type="text"
                  placeholder="Your name"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  autoComplete="name"
                />
              </div>
            )}
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                className="input pl-10"
                type="email"
                placeholder="Email address"
                value={email}
                onChange={e => setEmail(e.target.value)}
                autoComplete="email"
              />
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                className="input pl-10 pr-10"
                type={showPw ? 'text' : 'password'}
                placeholder="Password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              />
              <button
                type="button"
                onClick={() => setShowPw(v => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <button
              type="submit"
              disabled={busy || noSupabase}
              className="btn-primary w-full justify-center py-3 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {busy ? 'Please wait…' : mode === 'login' ? 'Log In' : 'Create Account'}
            </button>
          </form>

          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
            <span className="text-xs text-gray-400">or</span>
            <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
          </div>

          <button
            onClick={handleGuest}
            className="btn-secondary w-full justify-center py-3"
          >
            Continue as Guest
          </button>

          <p className="text-xs text-center text-gray-400 mt-5">
            Guest data is saved in your browser only.<br />
            Create an account to sync across devices.
          </p>
        </div>
      </div>
    </div>
  );
}
