import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import type { ReactNode } from 'react';
import { sendPasswordResetEmail } from 'firebase/auth';
import {
  AppUser,
  onAuthStateChangedListener,
  signInWithEmail,
  signOutUser,
  signUpWithEmail,
} from '../services/firebase/auth';
import { auth } from '../services/firebase/config';
import { linkUserToReferral } from '../modules/referral/referralService';
import { initTawk, closeTawk } from '../services/chat/tawk';

type AuthContextValue = {
  user: AppUser | null;
  loading: boolean;
  error: string | null;
  signUp: (email: string, password: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);



export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChangedListener(async (nextUser) => {
      setUser(nextUser);
      setLoading(false);

      if (nextUser) {
        try {
          // Ensure referral records are linked to this authenticated user.
          await linkUserToReferral({
            userId: nextUser.uid,
            email: nextUser.email ?? null,
          });

          // Initialize/Update Tawk with user info
          // Tawk will identify user by email and restore previous chats
          console.log('[Auth] User logged in, updating Tawk visitor info...');
          initTawk({
            user: {
              uid: nextUser.uid,
              email: nextUser.email,
              displayName: nextUser.displayName,
            },
          });

          console.log('[Auth] Tawk initialized for user:', nextUser.uid);
        } catch (err) {
          console.error('[Auth] Error during post-login setup:', err);
          // Don't fail auth if Tawk setup fails
        }
      } else {
        // User logged out - close Tawk session specifically for user, but we still want the widget for anonymous visitors
        // so we just clear visitor info instead of fully shutting down the widget.
        // Or if we want to reset the chat session:
        console.log('[Auth] User logged out, cleaning up Tawk user session...');
        closeTawk();
        // and re-initialize for anonymous visitor
        initTawk();
      }
    });

    return () => unsubscribe();
  }, []);

  const signUp = useCallback(async (email: string, password: string) => {
    setError(null);
    try {
      setLoading(true);
      await signUpWithEmail(email, password);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to sign up at the moment.';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    setError(null);
    try {
      setLoading(true);
      await signInWithEmail(email, password);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to sign in at the moment.';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    setError(null);
    try {
      setLoading(true);
      await signOutUser();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to sign out at the moment.';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const resetPassword = async (email: string) => {
    if (!email) {
      throw new Error('Please enter your email address');
    }

    await sendPasswordResetEmail(auth, email);
  };

  const value: AuthContextValue = {
    user,
    loading,
    error,
    signUp,
    signIn,
    signOut,
    resetPassword,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}

