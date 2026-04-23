import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import { auth } from './config';

export type AppUser = Pick<User, 'uid' | 'email' | 'displayName'>;

export function mapFirebaseUser(user: User | null): AppUser | null {
  if (!user) return null;
  return {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
  };
}

export async function signUpWithEmail(
  email: string,
  password: string,
): Promise<AppUser> {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  return mapFirebaseUser(cred.user)!;
}

export async function signInWithEmail(
  email: string,
  password: string,
): Promise<AppUser> {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return mapFirebaseUser(cred.user)!;
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

export function onAuthStateChangedListener(
  callback: (user: AppUser | null) => void,
): () => void {
  // If Firebase auth wasn't initialized (e.g. missing env vars), avoid calling into
  // the firebase SDK which will throw. Instead, call the callback with `null`
  // and return a no-op unsubscribe function.
  try {
    if (!auth || typeof (auth as any) !== 'object') {
      if (import.meta.env.DEV) {
        // eslint-disable-next-line no-console
        console.warn('[Firebase] auth unavailable - skipping onAuthStateChanged listener');
      }
      // invoke callback asynchronously to mimic real listener behavior
      setTimeout(() => callback(null), 0);
      return () => {};
    }
    // Safe to call the real SDK listener
    return onAuthStateChanged(auth, (user) => {
      callback(mapFirebaseUser(user));
    });
  } catch (err) {
    if (import.meta.env.DEV) {
      // eslint-disable-next-line no-console
      console.error('[Firebase] Error attaching auth listener, continuing without auth', err);
    }
    setTimeout(() => callback(null), 0);
    return () => {};
  }
}

