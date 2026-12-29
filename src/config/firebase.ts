import { getApp, getApps, initializeApp, type FirebaseOptions } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';

export type UserRole = 'admin' | 'user';

export const DEFAULT_DRIVER_ID = 'driver@dispatch.demo';

export const DEMO_ACCOUNTS = {
  admin: {
    email: 'admin@dispatch.demo',
    password: 'Password123!',
    role: 'admin' as const,
  },
  driver: {
    email: DEFAULT_DRIVER_ID,
    password: 'Password123!',
    role: 'user' as const,
  },
};

export function getRoleForEmail(email: string | null | undefined): UserRole {
  if (!email) {
    return 'user';
  }
  return email.trim().toLowerCase() === DEMO_ACCOUNTS.admin.email ? 'admin' : 'user';
}

const apiKey = import.meta.env.VITE_FIREBASE_API_KEY?.trim() ?? '';
const authDomain = import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim() ?? '';
const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim() ?? '';
const storageBucket = import.meta.env.VITE_FIREBASE_STORAGE_BUCKET?.trim() ?? '';
const messagingSenderId = import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim() ?? '';
const appId = import.meta.env.VITE_FIREBASE_APP_ID?.trim() ?? '';

export const isFirebaseConfigured: boolean = Boolean(apiKey && authDomain && projectId);

let authInstance: Auth | null = null;

if (isFirebaseConfigured) {
  const firebaseConfig: FirebaseOptions = {
    apiKey,
    authDomain,
    projectId,
    ...(storageBucket ? { storageBucket } : {}),
    ...(messagingSenderId ? { messagingSenderId } : {}),
    ...(appId ? { appId } : {}),
  };
  const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  authInstance = getAuth(app);
}

export const auth: Auth | null = authInstance;
