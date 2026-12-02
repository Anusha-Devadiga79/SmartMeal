import { createContext, useContext, useState, useEffect } from 'react';
import { supabase, isSupabaseReady } from '../utils/supabase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);   // null = loading, false = guest
  const [loading, setLoading] = useState(true);
  const [isGuest, setIsGuest] = useState(false);

  useEffect(() => {
    if (!isSupabaseReady()) {
      // No Supabase configured → auto guest mode
      setIsGuest(true);
      setLoading(false);
      return;
    }
    // Get current session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });
    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setIsGuest(false);
    });
    return () => subscription.unsubscribe();
  }, []);

  async function signUp(email, password, name) {
    if (!isSupabaseReady()) return { error: { message: 'Supabase not configured.' } };
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: name } },
    });
    return { data, error };
  }

  async function signIn(email, password) {
    if (!isSupabaseReady()) return { error: { message: 'Supabase not configured.' } };
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    return { data, error };
  }

  async function signOut() {
    if (isSupabaseReady()) await supabase.auth.signOut();
    setUser(null);
    setIsGuest(false);
  }

  function continueAsGuest() {
    setIsGuest(true);
    setUser(null);
  }

  const value = {
    user,
    loading,
    isGuest,
    isLoggedIn: !!user,
    displayName: user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Guest',
    signUp,
    signIn,
    signOut,
    continueAsGuest,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
