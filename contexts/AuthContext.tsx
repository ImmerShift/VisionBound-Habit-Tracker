import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import type { Session } from '@supabase/supabase-js';

export interface User {
  id: string;                 // real Supabase auth user id (uuid)
  name: string;
  role: string;               // 'employee' | 'manager' | 'superadmin' — comes from the DB, never the email
  email: string;
  companyId: number;          // LEGACY SHIM: kept so the still-mock dashboards keep compiling. Remove when they move to the DB.
  companyUuid: string | null; // real tenant id from profiles.company_id (multi-tenant SaaS)
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isCheckingSession: boolean; // true until the saved sign-in (if any) has been checked on startup
  loginWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (email: string, password: string, name?: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => void;
  error: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

/** Fetch the caller's profile row and shape it into the app's User object. */
async function loadUserFromSession(session: Session): Promise<User> {
  const authUser = session.user;
  const { data: profile, error } = await supabase
    .from('profiles')
    .select('name, role, company_id')
    .eq('id', authUser.id)
    .single();

  if (error) {
    // Profile should always exist (created by a DB trigger on signup). If it is
    // momentarily missing, fall back to the least-privileged role rather than
    // locking the user out.
    console.warn('Could not load profile, defaulting to employee:', error.message);
  }

  const emailPrefix = (authUser.email ?? '').split('@')[0];
  return {
    id: authUser.id,
    email: authUser.email ?? '',
    name: profile?.name ?? (emailPrefix ? emailPrefix.charAt(0).toUpperCase() + emailPrefix.slice(1) : 'User'),
    role: profile?.role ?? 'employee',
    companyId: 1,
    companyUuid: profile?.company_id ?? null,
  };
}

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCheckingSession, setIsCheckingSession] = useState(true); // first load only, unlike isLoading
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const applySession = async (session: Session | null) => {
      if (!active) return;
      if (session) {
        setUser(await loadUserFromSession(session));
      } else {
        setUser(null);
      }
    };

    // 1. Load any existing session on first mount.
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      await applySession(session);
      if (active) { setIsLoading(false); setIsCheckingSession(false); }
    });

    // 2. React to future auth changes (login, logout, token refresh, OAuth return).
    // IMPORTANT: never call other Supabase methods (e.g. .from().select()) directly
    // inside this callback — it runs while holding the auth lock, and awaiting a query
    // that needs the same lock deadlocks. Defer the profile load with setTimeout(0).
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setTimeout(() => { void applySession(session); }, 0);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const loginWithEmail = async (email: string, password: string) => {
    setError(null);
    setIsLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) throw new Error(error.message);
      // onAuthStateChange will populate `user`.
    } catch (err: any) {
      setError(err.message || 'Invalid email or password. Please try again.');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const signUpWithEmail = async (email: string, password: string, name?: string) => {
    setError(null);
    setIsLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: { data: name ? { name } : undefined },
      });
      if (error) throw new Error(error.message);
      // If email confirmation is ON, there is no session yet — tell the user to check their inbox.
      if (!data.session) {
        setError('Account created. Please check your email to confirm, then sign in.');
      }
      // If confirmation is OFF, a session exists and onAuthStateChange logs them in.
    } catch (err: any) {
      setError(err.message || 'Could not create your account. Please try again.');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const loginWithGoogle = async () => {
    setError(null);
    setIsLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: window.location.origin },
      });
      // On success the browser redirects to Google; nothing else to do here.
      if (error) throw new Error(error.message);
    } catch (err: any) {
      setError(err.message || 'Google sign-in is not available yet.');
      setIsLoading(false);
      throw err;
    }
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated: !!user,
      isLoading,
      isCheckingSession,
      loginWithEmail,
      signUpWithEmail,
      loginWithGoogle,
      logout,
      error,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

// "Ana Maria Lopez" -> "AM"; used wherever there is no profile photo.
export const getInitials = (name?: string) =>
  (name || '').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('') || '?';

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
