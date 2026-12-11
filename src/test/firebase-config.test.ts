import { describe, expect, it } from 'vitest';
import { isFirebaseConfigured, mapFirebaseAuthErrorAr } from '@/services/firebase/config';

describe('Firebase Storefront Config & Auth Error Mapping', () => {
  it('returns false when VITE_FIREBASE_API_KEY or required identifiers are missing', () => {
    expect(
      isFirebaseConfigured({
        VITE_FIREBASE_API_KEY: '',
        VITE_FIREBASE_AUTH_DOMAIN: 'apex-610b7.firebaseapp.com',
        VITE_FIREBASE_PROJECT_ID: 'apex-610b7',
        VITE_FIREBASE_APP_ID: '1:442665578464:web:6fabc6d450ad13d0550585',
      }),
    ).toBe(false);
  });

  it('returns true when all required Firebase public web config fields are populated', () => {
    expect(
      isFirebaseConfigured({
        VITE_FIREBASE_API_KEY: 'AIzaSyTestPublicWebKey',
        VITE_FIREBASE_AUTH_DOMAIN: 'apex-610b7.firebaseapp.com',
        VITE_FIREBASE_PROJECT_ID: 'apex-610b7',
        VITE_FIREBASE_APP_ID: '1:442665578464:web:6fabc6d450ad13d0550585',
      }),
    ).toBe(true);
  });

  it('maps Firebase auth error codes to clear Arabic messages', () => {
    expect(mapFirebaseAuthErrorAr({ code: 'auth/invalid-credential' })).toContain('غير صحيحة');
    expect(mapFirebaseAuthErrorAr({ code: 'auth/email-already-in-use' })).toContain('مسجل بالفعل');
    expect(mapFirebaseAuthErrorAr({ code: 'auth/weak-password' })).toContain('ضعيفة');
    expect(mapFirebaseAuthErrorAr(new Error('unknown'))).toContain('حدث خطأ');
  });
});
