export interface FirebaseEnvInput {
  VITE_FIREBASE_API_KEY?: string;
  VITE_FIREBASE_AUTH_DOMAIN?: string;
  VITE_FIREBASE_PROJECT_ID?: string;
  VITE_FIREBASE_STORAGE_BUCKET?: string;
  VITE_FIREBASE_MESSAGING_SENDER_ID?: string;
  VITE_FIREBASE_APP_ID?: string;
}

export interface FirebaseWebConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

/** Reads Firebase public web SDK configuration from Vite environment variables. */
export function getFirebaseEnvConfig(env: FirebaseEnvInput = import.meta.env): FirebaseWebConfig {
  return {
    apiKey: (env.VITE_FIREBASE_API_KEY ?? '').trim(),
    authDomain: (env.VITE_FIREBASE_AUTH_DOMAIN ?? '').trim(),
    projectId: (env.VITE_FIREBASE_PROJECT_ID ?? '').trim(),
    storageBucket: (env.VITE_FIREBASE_STORAGE_BUCKET ?? '').trim(),
    messagingSenderId: (env.VITE_FIREBASE_MESSAGING_SENDER_ID ?? '').trim(),
    appId: (env.VITE_FIREBASE_APP_ID ?? '').trim(),
  };
}

/** Returns true only when all mandatory Firebase public web config fields are present. */
export function isFirebaseConfigured(env: FirebaseEnvInput = import.meta.env): boolean {
  const cfg = getFirebaseEnvConfig(env);
  return Boolean(cfg.apiKey && cfg.authDomain && cfg.projectId && cfg.appId);
}

const AUTH_ERROR_MESSAGES_AR: Record<string, string> = {
  'auth/invalid-credential': 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
  'auth/wrong-password': 'كلمة المرور غير صحيحة.',
  'auth/user-not-found': 'لا يوجد حساب مسجل بهذا البريد الإلكتروني.',
  'auth/email-already-in-use': 'هذا البريد الإلكتروني مسجل بالفعل. يمكنك تسجيل الدخول.',
  'auth/weak-password': 'كلمة المرور ضعيفة — يرجى اختيار كلمة مرور من 6 أحرف أو أكثر.',
  'auth/invalid-email': 'صيغة البريد الإلكتروني غير صحيحة.',
  'auth/too-many-requests':
    'تم حظر المحاولات مؤقتاً لكثرة الطلبات. يرجى الانتظار قليلاً ثم المحاولة.',
  'auth/network-request-failed': 'تعذر الاتصال بالشبكة. تحقق من اتصالك بالإنترنت.',
  'auth/requires-recent-login': 'لأسباب أمنية، يرجى تسجيل الخروج ثم إعادة الدخول أولاً.',
  'auth/user-disabled': 'تم تعطيل هذا الحساب. تواصل مع إدارة المتجر.',
};

/** Maps Firebase Auth error codes to concise user-friendly Arabic messages. */
export function mapFirebaseAuthErrorAr(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code: unknown }).code)
      : '';
  return AUTH_ERROR_MESSAGES_AR[code] ?? 'حدث خطأ أثناء تنفيذ عملية المصادقة. حاول مرة أخرى.';
}
