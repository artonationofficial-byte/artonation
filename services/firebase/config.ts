import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getAuth, browserLocalPersistence, setPersistence, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';
import { getStorage, FirebaseStorage } from 'firebase/storage';

type FirebaseServices = {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
  storage: FirebaseStorage;
};

let cached: FirebaseServices | null = null;

function createFirebaseServices(): FirebaseServices {
  const config = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
  };

  if (!config.apiKey || !config.projectId || !config.appId) {
    if (import.meta.env.DEV) {
      // Surface a clear configuration error during development.
      // eslint-disable-next-line no-console
      console.error(
        '[Firebase] Missing configuration. Check your VITE_FIREBASE_* env variables in .env.local.',
      );
    }
  }

  try {
    const app = getApps().length === 0 ? initializeApp(config) : getApps()[0]!;
    const auth = getAuth(app);
    const db = getFirestore(app);
    const storage = getStorage(app);

    // Ensure durable sessions across reloads.
    setPersistence(auth, browserLocalPersistence).catch((err) => {
      if (import.meta.env.DEV) {
        // eslint-disable-next-line no-console
        console.warn('[Firebase] Failed to set auth persistence', err);
      }
    });

    return { app, auth, db, storage };
  } catch (err) {
    if (import.meta.env.DEV) {
      // eslint-disable-next-line no-console
      console.error('[Firebase] Initialization failed, continuing without Firebase', err);
    }
    // Return harmless placeholders so importing modules don't throw during SSR or dev when config is missing.
    const placeholder: any = {};
    return { app: placeholder as FirebaseApp, auth: placeholder as Auth, db: placeholder as Firestore, storage: placeholder as FirebaseStorage };
  }
}

export function getFirebase(): FirebaseServices {
  if (!cached) {
    cached = createFirebaseServices();
  }
  return cached;
}

export const firebaseApp = getFirebase().app;
export const auth = getFirebase().auth;
export const db = getFirebase().db;
export const storage = getFirebase().storage;

