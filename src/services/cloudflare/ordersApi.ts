import { getFirebaseClients } from '@/services/firebase/client';
import { isFirebaseConfigured } from '@/services/firebase/config';
import type { Order, PaymentMethod, ShippingZone } from '@/types/domain';

export function getApiBaseUrl(): string {
  return (import.meta.env.VITE_API_BASE_URL ?? '').trim().replace(/\/+$/, '');
}

export function isBackendApiConfigured(): boolean {
  return Boolean(getApiBaseUrl()) && isFirebaseConfigured();
}

export function resolveCatalogMediaUrl(rawUrl?: string | null): string {
  const url = (rawUrl ?? '').trim();
  if (!url) return '';
  if (url.startsWith('/api/v1/media/')) {
    const base = getApiBaseUrl();
    return base ? `${base}${url}` : url;
  }
  const driveFileMatch = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]{8,})/);
  if (driveFileMatch?.[1]) {
    const base = getApiBaseUrl();
    return base
      ? `${base}/api/v1/media/${driveFileMatch[1]}`
      : `/api/v1/media/${driveFileMatch[1]}`;
  }
  const driveIdMatch = url.match(/drive\.google\.com\/(?:open|uc)\?[^#]*id=([a-zA-Z0-9_-]{8,})/);
  if (driveIdMatch?.[1]) {
    const base = getApiBaseUrl();
    return base ? `${base}/api/v1/media/${driveIdMatch[1]}` : `/api/v1/media/${driveIdMatch[1]}`;
  }
  return url;
}

export interface QuoteApiResult {
  subtotalEgp: number;
  offerSavingsEgp: number;
  couponCode: string | null;
  couponDiscountEgp: number;
  shippingFeeEgp: number;
  totalEgp: number;
}

export async function fetchCheckoutQuoteFromApi(input: {
  lines: Array<{ kind: 'PRODUCT' | 'BUNDLE'; refId: string; quantity: number }>;
  couponCode?: string | null;
  governorate?: string;
  shippingZone?: ShippingZone;
}): Promise<QuoteApiResult> {
  const baseUrl = getApiBaseUrl();
  const { auth } = getFirebaseClients();
  const currentUser = auth.currentUser;
  if (!baseUrl || !currentUser) {
    throw new Error('AUTH_OR_API_MISSING');
  }

  const idToken = await currentUser.getIdToken();
  const res = await fetch(`${baseUrl}/api/v1/checkout/quote`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify(input),
  });
  const json = (await res.json().catch(() => null)) as {
    ok?: boolean;
    quote?: QuoteApiResult;
    error?: { message?: string; messageAr?: string };
  } | null;
  if (!res.ok || !json?.ok || !json.quote) {
    throw new Error(
      json?.error?.messageAr ||
        json?.error?.message ||
        'تعذر التحقق من الأسعار والكوبون من الخادم.',
    );
  }
  return json.quote;
}

export interface SubmitOrderApiInput {
  idempotencyKey: string;
  lines: Array<{ kind: 'PRODUCT' | 'BUNDLE'; refId: string; quantity: number }>;
  couponCode: string | null;
  paymentMethod: PaymentMethod;
  targetAccountNumber: string;
  senderPhone: string;
  shippingAddress: {
    recipientName: string;
    phone: string;
    governorate: string;
    shippingZone: ShippingZone;
    city: string;
    streetAddress: string;
    landmark?: string;
  };
  proofFile?: File | null;
}

export async function submitOrderToWorkersApi(
  input: SubmitOrderApiInput,
): Promise<{ ok: boolean; messageAr: string; order: Order }> {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) {
    throw new Error('لم يتم ضبط رابط الخادم الخلفي (VITE_API_BASE_URL).');
  }

  const { auth } = getFirebaseClients();
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('يرجى تسجيل الدخول أولاً لإتمام الطلب.');
  }

  // Force refresh ID token so email verification status & custom claims are always up to date
  const idToken = await currentUser.getIdToken(true);
  const payload = {
    lines: input.lines,
    couponCode: input.couponCode,
    paymentMethod: input.paymentMethod,
    targetAccountNumber: input.paymentMethod === 'COD' ? '' : input.targetAccountNumber,
    senderPhone: input.paymentMethod === 'COD' ? '' : input.senderPhone,
    shippingAddress: input.shippingAddress,
  };

  let res: Response;
  if (input.paymentMethod === 'COD') {
    res = await fetch(`${baseUrl}/api/v1/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
        'X-Idempotency-Key': input.idempotencyKey,
      },
      body: JSON.stringify(payload),
    });
  } else {
    if (!input.proofFile) {
      throw new Error('يرجى إرفاق صورة إيصال التحويل لإتمام الدفع الإلكتروني.');
    }
    const formData = new FormData();
    formData.append('payload', JSON.stringify(payload));
    formData.append('proof', input.proofFile);
    res = await fetch(`${baseUrl}/api/v1/orders`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${idToken}`,
        'X-Idempotency-Key': input.idempotencyKey,
      },
      body: formData,
    });
  }

  const json = (await res.json().catch(() => null)) as {
    ok?: boolean;
    messageAr?: string;
    order?: Order;
    error?: { message?: string; messageAr?: string };
  } | null;

  if (!res.ok || !json?.ok || !json.order) {
    throw new Error(
      json?.error?.messageAr ||
        json?.error?.message ||
        'تعذر تسجيل الطلب حالياً. تأكد من الاتصال بالإنترنت.',
    );
  }

  return {
    ok: true,
    messageAr:
      json.messageAr ||
      (input.paymentMethod === 'COD'
        ? 'تم تسجيل طلبك للدفع عند الاستلام بنجاح، وسيتواصل معك فريق خدمة العملاء على واتساب لتأكيد الطلب.'
        : 'طلبك تحت المراجعة، وسيتم إشعارك بمجرد مراجعة الدفع.'),
    order: json.order,
  };
}
