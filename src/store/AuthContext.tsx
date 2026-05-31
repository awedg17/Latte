import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signUp: (input: { email: string; username: string; password: string }) => Promise<{ ok: boolean; message?: string }>;
  signIn: (input: { identifier: string; password: string }) => Promise<{ ok: boolean; message?: string }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function normalizeUsername(username: string) {
  return username.trim().toLowerCase();
}

function isEmail(value: string) {
  return value.includes('@');
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;

      setSession(data.session);
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setLoading(false);
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  async function signUp(input: { email: string; username: string; password: string }) {
    const email = input.email.trim().toLowerCase();
    const username = normalizeUsername(input.username);
    const password = input.password;

    if (!email || !username || !password) {
      return { ok: false, message: 'Email, username, and password are required.' };
    }

    if (username.length < 3 || username.length > 24) {
      return { ok: false, message: 'Username must be 3–24 characters.' };
    }

    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      return { ok: false, message: 'Username can only use letters, numbers, and underscore.' };
    }

    if (password.length < 6) {
      return { ok: false, message: 'Password must be at least 6 characters.' };
    }

    const { data: existingEmail } = await supabase.rpc('get_email_by_username', {
      login_username: username
    });

    if (existingEmail) {
      return { ok: false, message: 'Username is already taken.' };
    }

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          username,
          display_name: username
        }
      }
    });

    if (error) {
      return { ok: false, message: error.message };
    }

    return { ok: true, message: 'Account created successfully.' };
  }

  async function signIn(input: { identifier: string; password: string }) {
    const identifier = input.identifier.trim();
    const password = input.password;

    if (!identifier || !password) {
      return { ok: false, message: 'Email/username and password are required.' };
    }

    let email = identifier.toLowerCase();

    if (!isEmail(identifier)) {
      const { data, error } = await supabase.rpc('get_email_by_username', {
        login_username: normalizeUsername(identifier)
      });

      if (error || !data) {
        return { ok: false, message: 'Invalid email/username or password.' };
      }

      email = data;
    }

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      return { ok: false, message: 'Invalid email/username or password.' };
    }

    return { ok: true };
  }

  async function signOut() {
    await supabase.auth.signOut();
  }

  const value = useMemo<AuthContextValue>(
    () => ({
      user: session?.user || null,
      session,
      loading,
      signUp,
      signIn,
      signOut
    }),
    [session, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return context;
}