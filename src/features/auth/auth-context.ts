import { createContext } from 'react';
import type { Session, User } from '@supabase/supabase-js';

export type AuthActionResult = {
  error: string | null;
  requiresEmailConfirmation?: boolean;
};

export type SignUpInput = {
  fullName: string;
  email: string;
  password: string;
};

export type AuthContextValue = {
  session: Session | null;
  user: User | null;
  isLoading: boolean;
  signInWithPassword: (
    email: string,
    password: string,
  ) => Promise<AuthActionResult>;
  signUp: (input: SignUpInput) => Promise<AuthActionResult>;
  signOut: () => Promise<AuthActionResult>;
  sendPasswordResetEmail: (email: string) => Promise<AuthActionResult>;
  updatePassword: (password: string) => Promise<AuthActionResult>;
};

export const AuthContext = createContext<AuthContextValue | undefined>(
  undefined,
);