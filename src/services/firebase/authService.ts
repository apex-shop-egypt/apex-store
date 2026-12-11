import {
  createUserWithEmailAndPassword,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User as FirebaseUser,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, Timestamp, updateDoc } from 'firebase/firestore';
import { getFirebaseClients } from '@/services/firebase/client';
import type { CustomerUser, SavedAddress } from '@/types/domain';

function toIsoDate(value: unknown, fallback?: string | null): string {
  if (value instanceof Timestamp) return value.toDate().toISOString();
  if (typeof value === 'string' && value.trim()) return value;
  return fallback ?? new Date().toISOString();
}

/** Ensures a CUSTOMER profile document exists in Firestore matching strict create security rules. */
export async function ensureCustomerUserDoc(
  fbUser: FirebaseUser,
  overrideName?: string,
): Promise<CustomerUser> {
  const { db } = getFirebaseClients();
  const userRef = doc(db, 'users', fbUser.uid);
  const snap = await getDoc(userRef);

  if (!snap.exists()) {
    const displayName = (overrideName ?? fbUser.displayName ?? 'عميل APEX').trim().slice(0, 120);
    const email = fbUser.email ?? '';
    await setDoc(userRef, {
      uid: fbUser.uid,
      name: displayName || 'عميل APEX',
      email,
      phone: null,
      role: 'CUSTOMER',
      isActive: true,
      savedAddresses: [],
      stats: {
        orderCount: 0,
        totalConfirmedSpentEgp: 0,
      },
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return {
      uid: fbUser.uid,
      name: displayName || 'عميل APEX',
      email,
      phone: null,
      emailVerified: fbUser.emailVerified,
      createdAt: fbUser.metadata.creationTime ?? new Date().toISOString(),
      savedAddresses: [],
    };
  }

  const data = snap.data() as Record<string, unknown>;
  const rawAddresses = Array.isArray(data.savedAddresses)
    ? (data.savedAddresses as SavedAddress[])
    : [];

  return {
    uid: fbUser.uid,
    name: typeof data.name === 'string' ? data.name : (fbUser.displayName ?? 'عميل APEX'),
    email: typeof data.email === 'string' ? data.email : (fbUser.email ?? ''),
    phone: typeof data.phone === 'string' ? data.phone : null,
    emailVerified: fbUser.emailVerified,
    createdAt: toIsoDate(data.createdAt, fbUser.metadata.creationTime),
    savedAddresses: rawAddresses,
  };
}

export async function registerWithEmail(
  name: string,
  email: string,
  password: string,
): Promise<FirebaseUser> {
  const { auth } = getFirebaseClients();
  const cleanName = name.trim().slice(0, 120) || 'عميل APEX';
  const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
  await updateProfile(cred.user, { displayName: cleanName });
  await ensureCustomerUserDoc(cred.user, cleanName);
  await sendEmailVerification(cred.user);
  return cred.user;
}

export async function loginWithEmail(email: string, password: string): Promise<FirebaseUser> {
  const { auth } = getFirebaseClients();
  const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
  return cred.user;
}

export async function logoutUser(): Promise<void> {
  const { auth } = getFirebaseClients();
  await signOut(auth);
}

export async function sendResetPassword(email: string): Promise<void> {
  const { auth } = getFirebaseClients();
  await sendPasswordResetEmail(auth, email.trim());
}

export async function resendVerificationEmail(): Promise<void> {
  const { auth } = getFirebaseClients();
  if (!auth.currentUser) {
    throw new Error('No authenticated user');
  }
  await sendEmailVerification(auth.currentUser);
}

export async function refreshCurrentUserVerification(): Promise<boolean> {
  const { auth } = getFirebaseClients();
  if (!auth.currentUser) return false;
  await reload(auth.currentUser);
  if (auth.currentUser.emailVerified) {
    // Force-refresh JWT so Cloudflare Workers immediately sees email_verified: true
    await auth.currentUser.getIdToken(true);
  }
  return auth.currentUser.emailVerified;
}

export async function persistSavedAddresses(
  uid: string,
  savedAddresses: SavedAddress[],
): Promise<void> {
  const { db } = getFirebaseClients();
  const userRef = doc(db, 'users', uid);
  await updateDoc(userRef, {
    savedAddresses: savedAddresses.slice(0, 10),
    updatedAt: serverTimestamp(),
  });
}
