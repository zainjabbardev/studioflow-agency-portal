import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '../../lib/supabase';
import {
  AuthContext,
  type AuthActionResult,
  type AuthContextValue,
  type SignUpInput,
} from './auth-context';

type AuthProviderProps = {
  children: ReactNode;
};

function getFriendlyAuthMessage(message: string) {
  const normalizedMessage = message.toLowerCase();

  if (normalizedMessage.includes('invalid login credentials')) {
    return 'Incorrect email or password.';
  }

  if (normalizedMessage.includes('email not confirmed')) {
    return 'Confirm your email address before signing in.';
  }

  if (normalizedMessage.includes('rate limit')) {
    return 'Too many attempts. Wait a moment, then try again.';
  }

  return message;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const applySession = useCallback((nextSession: Session | null) => {
    setSession(nextSession);
    setUser(nextSession?.user ?? null);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function loadInitialSession() {
      const { data } = await supabase.auth.getSession();

      if (isMounted) {
        applySession(data.session);
      }
    }

    void loadInitialSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (isMounted) {
        applySession(nextSession);
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [applySession]);

  const signInWithPassword = useCallback(
    async (email: string, password: string): Promise<AuthActionResult> => {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      return {
        error: error ? getFriendlyAuthMessage(error.message) : null,
      };
    },
    [],
  );

  const signUp = useCallback(
    async ({
      fullName,
      email,
      password,
    }: SignUpInput): Promise<AuthActionResult> => {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
          },
          emailRedirectTo: `${window.location.origin}/login`,
        },
      });

      return {
        error: error ? getFriendlyAuthMessage(error.message) : null,
        requiresEmailConfirmation: !data.session,
      };
    },
    [],
  );

  const signOut = useCallback(async (): Promise<AuthActionResult> => {
    const { error } = await supabase.auth.signOut();

    return {
      error: error ? getFriendlyAuthMessage(error.message) : null,
    };
  }, []);

  const sendPasswordResetEmail = useCallback(
    async (email: string): Promise<AuthActionResult> => {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      return {
        error: error ? getFriendlyAuthMessage(error.message) : null,
      };
    },
    [],
  );

  const updatePassword = useCallback(
    async (password: string): Promise<AuthActionResult> => {
      const { error } = await supabase.auth.updateUser({ password });

      return {
        error: error ? getFriendlyAuthMessage(error.message) : null,
      };
    },
    [],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user,
      isLoading,
      signInWithPassword,
      signUp,
      signOut,
      sendPasswordResetEmail,
      updatePassword,
    }),
    [
      session,
      user,
      isLoading,
      signInWithPassword,
      signUp,
      signOut,
      sendPasswordResetEmail,
      updatePassword,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}