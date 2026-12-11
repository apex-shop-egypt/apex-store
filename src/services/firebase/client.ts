import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import { browserLocalPersistence, getAuth, setPersistence, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getFirebaseEnvConfig, isFirebaseConfigured } from '@/services/firebase/config';

interface FirebaseClients {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
}

let cachedClients: FirebaseClients | null = null;
let persistenceApplied = false;

/** Lazily initializes and returns singleton Firebase App, Auth (Arabic + persistent), and Firestore clients. */
export function getFirebaseClients(): FirebaseClients {
  if (!isFirebaseConfigured()) {
    throw new Error('Firebase web configuration is incomplete (VITE_FIREBASE_API_KEY missing).');
  }

  if (!cachedClients) {
    const cfg = getFirebaseEnvConfig();
    const app = getApps().length > 0 ? getApp() : initializeApp(cfg);
    const auth = getAuth(app);
    auth.languageCode = 'ar';
    const db = getFirestore(app);
    cachedClients = { app, auth, db };
  }

  if (!persistenceApplied) {
    persistenceApplied = true;
    void setPersistence(cachedClients.auth, browserLocalPersistence).catch(() => {
      // Fallback safely if storage persistence is blocked by browser privacy settings
    });
  }

  return cachedClients;
}
