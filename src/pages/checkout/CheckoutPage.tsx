import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Banknote,
  Check,
  CheckCircle2,
  Copy,
  MessageCircle,
  ShieldAlert,
  Upload,
  Wallet,
} from 'lucide-react';
import { EmailSpamNotice } from '@/components/common/EmailSpamNotice';
import { useAuthPreview } from '@/contexts/AuthPreviewContext';
import { useCart } from '@/contexts/CartContext';
import { useStoreCatalog } from '@/contexts/StoreCatalogContext';
import { EGYPT_GOVERNORATES } from '@/data/devFixtures';
import { isBackendApiConfigured, submitOrderToWorkersApi } from '@/services/cloudflare/ordersApi';
import type { Order, PaymentMethod, ShippingZone } from '@/types/domain';
import { formatEgp } from '@/utils/currency';
import { BENI_SUEF_GOVERNORATE, getShippingZoneLabelAr } from '@/utils/shipping';
import {
  isValidEgyptianPhone,
  normalizeEgyptianPhone,
  validatePaymentProofFile,
} from '@/utils/validation';
import { cn } from '@/utils/cn';

export function CheckoutPage() {
  const {
    isLiveFirebase,
    user,
    toggleEmailVerifiedPreview,
    resendVerification,
    refreshVerification,
    addSubmittedOrderPreview,
    refreshOrders,
  } = useAuthPreview();
  const { settings } = useStoreCatalog();
  const [verifyNotice, setVerifyNotice] = useState<string | null>(null);
  const {
    items,
    subtotalEgp,
    offerSavingsEgp,
    couponCode,
    couponDiscountEgp,
    shippingFeeEgp,
    totalEgp,
    setShippingDestination,
    clearCart,
  } = useCart();

  const defaultAddr = user?.savedAddresses[0];
  const initialGov = defaultAddr?.governorate ?? 'القاهرة';
  const initialZone: ShippingZone =
    initialGov === BENI_SUEF_GOVERNORATE
      ? defaultAddr?.shippingZone === 'BENI_SUEF_EAST'
        ? 'BENI_SUEF_EAST'
        : 'BENI_SUEF_WEST'
      : 'OTHER';

  const [recipientName, setRecipientName] = useState(
    defaultAddr?.recipientName ?? user?.name ?? '',
  );
  const [phone, setPhone] = useState(defaultAddr?.phone ?? user?.phone ?? '');
  const [governorate, setGovernorate] = useState(initialGov);
  const [shippingZone, setShippingZone] = useState<ShippingZone>(initialZone);
  const [city, setCity] = useState(defaultAddr?.city ?? '');
  const [streetAddress, setStreetAddress] = useState(defaultAddr?.streetAddress ?? '');

  useEffect(() => {
    setShippingDestination(governorate, shippingZone);
  }, [governorate, shippingZone, setShippingDestination]);

  const handleGovernorateChange = (nextGov: string) => {
    setGovernorate(nextGov);
    if (nextGov === BENI_SUEF_GOVERNORATE) {
      setShippingZone('BENI_SUEF_WEST');
    } else {
      setShippingZone('OTHER');
    }
  };

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('INSTAPAY');
  const [senderPhone, setSenderPhone] = useState('');
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [proofPreviewUrl, setProofPreviewUrl] = useState<string | null>(null);
  const [copiedNum, setCopiedNum] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedOrder, setSubmittedOrder] = useState<Order | null>(null);

  const isCod = paymentMethod === 'COD';
  const westFee = settings.shippingZones?.beniSuefWestEgp ?? 30;
  const eastFee = settings.shippingZones?.beniSuefEastEgp ?? 55;
  const otherFee = settings.shippingZones?.otherGovernoratesEgp ?? settings.shippingFeeEgp;

  const eligibleAccounts = useMemo(() => {
    if (paymentMethod === 'COD') return [];
    return settings.paymentAccounts.filter((acc) => {
      if (!acc.isActive) return false;
      return paymentMethod === 'INSTAPAY' ? acc.supportsInstaPay : acc.supportsWallet;
    });
  }, [paymentMethod, settings.paymentAccounts]);

  const [selectedAccountId, setSelectedAccountId] = useState<string>(
    settings.paymentAccounts[0]?.id ?? '',
  );

  const activeAccount =
    eligibleAccounts.find((a) => a.id === selectedAccountId) ?? eligibleAccounts[0];

  const handleCopyNumber = async (num: string) => {
    try {
      await navigator.clipboard.writeText(num);
    } catch {
      // Clipboard fallback ignored cleanly in non-HTTPS environments
    }
    setCopiedNum(num);
    setTimeout(() => setCopiedNum(null), 2000);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setFormError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const check = validatePaymentProofFile(file);
    if (!check.valid) {
      setFormError(check.errorAr);
      setProofFile(null);
      setProofPreviewUrl(null);
      return;
    }

    setProofFile(file);
    if (typeof URL.createObjectURL === 'function') {
      setProofPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleSubmitOrder = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!user) {
      setFormError('يرجى تسجيل الدخول أولاً لإتمام الطلب.');
      return;
    }
    if (!user.emailVerified) {
      setFormError('يجب تفعيل بريدك الإلكتروني أولاً قبل تقديم الطلب.');
      return;
    }
    if (!recipientName.trim() || !city.trim() || !streetAddress.trim()) {
      setFormError('يرجى إكمال بيانات عنوان الشحن بالكامل.');
      return;
    }
    if (recipientName.trim().length < 2) {
      setFormError('يرجى كتابة اسم المستلم (حرفان على الأقل).');
      return;
    }
    if (city.trim().length < 2) {
      setFormError('يرجى كتابة اسم المدينة أو المنطقة (حرفان على الأقل).');
      return;
    }
    if (streetAddress.trim().length < 4) {
      setFormError('يرجى كتابة عنوان الشارع بالتفصيل (4 أحرف على الأقل).');
      return;
    }
    if (
      governorate === BENI_SUEF_GOVERNORATE &&
      shippingZone !== 'BENI_SUEF_WEST' &&
      shippingZone !== 'BENI_SUEF_EAST'
    ) {
      setFormError('يرجى اختيار منطقة بني سويف (غرب أم شرق) لتحديد تكلفة الشحن.');
      return;
    }
    if (!isValidEgyptianPhone(phone)) {
      setFormError('يرجى إدخال رقم هاتف مصري صحيح للتواصل عند الشحن (مثال: 010XXXXXXXX).');
      return;
    }
    if (!isCod) {
      if (!isValidEgyptianPhone(senderPhone)) {
        setFormError('يرجى إدخال رقم الهاتف المحوّل منه بشكل صحيح (11 رقماً).');
        return;
      }
      if (!proofFile) {
        setFormError('يرجى إرفاق صورة لقطة شاشة إثبات الدفع (JPG / PNG / WEBP).');
        return;
      }
    }

    const effectiveZone: ShippingZone =
      governorate === BENI_SUEF_GOVERNORATE ? shippingZone : 'OTHER';

    if (isBackendApiConfigured()) {
      setIsSubmitting(true);
      try {
        const res = await submitOrderToWorkersApi({
          idempotencyKey:
            typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
              ? crypto.randomUUID()
              : `idemp-${Date.now()}-${Math.random().toString(36).slice(2)}`,
          lines: items.map((i) => ({ kind: i.kind, refId: i.refId, quantity: i.quantity })),
          couponCode,
          paymentMethod,
          targetAccountNumber: isCod ? '' : (activeAccount?.number ?? '01023008628'),
          senderPhone: isCod ? '' : normalizeEgyptianPhone(senderPhone),
          shippingAddress: {
            recipientName: recipientName.trim(),
            phone: normalizeEgyptianPhone(phone),
            governorate,
            shippingZone: effectiveZone,
            city: city.trim(),
            streetAddress: streetAddress.trim(),
          },
          proofFile,
        });
        await refreshOrders();
        clearCart();
        setSubmittedOrder(res.order);
      } catch (err) {
        setFormError(
          err instanceof Error ? err.message : 'تعذر إرسال الطلب إلى الخادم. حاول مرة أخرى.',
        );
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    if (isLiveFirebase) {
      setFormError(
        'تعذر تسجيل الطلب لأن خادم الطلبات الخلفي (VITE_API_BASE_URL) غير مربوط في إعدادات المتجر بعد. يرجى إكمال ربط Cloudflare Worker ثم إعادة المحاولة.',
      );
      return;
    }

    const now = new Date().toISOString();
    const orderNum = `APX-2026-${Math.floor(10000 + Math.random() * 89999)}`;
    const newOrder: Order = {
      orderId: `ord-${Date.now()}`,
      orderNumber: orderNum,
      customerId: user.uid,
      items: items.map((i) => ({
        kind: i.kind,
        refId: i.refId,
        titleAr: i.titleAr,
        unitOriginalPriceEgp: i.unitOriginalPriceEgp,
        unitFinalPriceEgp: i.unitFinalPriceEgp,
        quantity: i.quantity,
        lineTotalEgp: i.unitFinalPriceEgp * i.quantity,
      })),
      pricing: {
        subtotalEgp,
        offerSavingsEgp,
        couponCode,
        couponDiscountEgp,
        shippingFeeEgp,
        totalEgp,
      },
      paymentType: isCod ? 'COD' : 'ELECTRONIC',
      paymentMethod,
      paymentStatus: isCod ? 'COD_PENDING' : 'PENDING_REVIEW',
      orderStatus: 'PENDING',
      senderPhone: isCod ? '' : normalizeEgyptianPhone(senderPhone),
      targetAccountNumber: isCod ? '' : (activeAccount?.number ?? '01023008628'),
      shippingAddress: {
        recipientName,
        phone: normalizeEgyptianPhone(phone),
        governorate,
        shippingZone: effectiveZone,
        city,
        streetAddress,
      },
      trackingInfo: {
        carrier: null,
        trackingNumber: null,
        estimatedDeliveryDays:
          governorate === BENI_SUEF_GOVERNORATE ? '24 إلى 48 ساعة' : '2 إلى 3 أيام عمل',
      },
      statusTimeline: [
        {
          fromStatus: null,
          toStatus: 'PENDING',
          note: isCod
            ? 'تم تسجيل طلبك للدفع عند الاستلام، وسيتواصل معك فريق الخدمة على واتساب لتأكيد الطلب.'
            : 'تم رفع إثبات الدفع بنجاح وهو قيد المراجعة الإدارية.',
          timestamp: now,
        },
      ],
      rejectionReason: null,
      createdAt: now,
      confirmedAt: null,
    };

    addSubmittedOrderPreview(newOrder);
    clearCart();
    setSubmittedOrder(newOrder);
  };

  if (submittedOrder) {
    const submittedIsCod =
      submittedOrder.paymentMethod === 'COD' || submittedOrder.paymentType === 'COD';
    return (
      <div className="mx-auto max-w-2xl px-5 pt-32 pb-20">
        <div className="rounded-[24px] border border-emerald-200 bg-white p-8 text-center space-y-5 shadow-sm">
          <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
          <p className="text-xs font-medium tracking-wider text-ink-muted uppercase">
            رقم الطلب: {submittedOrder.orderNumber}
          </p>
          <h1 className="text-2xl font-semibold text-ink-primary">
            {submittedIsCod
              ? 'تم تسجيل طلبك بنجاح (الدفع عند الاستلام).'
              : 'طلبك تحت المراجعة، وسيتم إشعارك بمجرد مراجعة الدفع.'}
          </h1>
          <p className="text-sm text-ink-secondary">
            الحالة الحالية: <strong className="text-amber-700">PENDING — قيد المراجعة</strong>.{' '}
            {submittedIsCod
              ? 'سيأخذ فريق خدمة العملاء رقم هاتفك ويتواصل معك على واتساب لتأكيد الطلب قبل شحنه.'
              : 'لن يُؤكد الدفع نهائياً إلا بعد مراجعة لقطة الشاشة من الإدارة.'}
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              to="/orders"
              className="rounded-full bg-apex-obsidian px-6 py-2.5 text-xs font-semibold text-bg-commerce"
            >
              متابعة طلباتي
            </Link>
            <Link
              to="/shop"
              className="rounded-full border border-border-hairline px-6 py-2.5 text-xs font-medium text-ink-primary"
            >
              العودة للمتجر
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-5 pt-32 pb-20 text-center space-y-4">
        <h1 className="text-2xl font-semibold">سلتك فارغة</h1>
        <p className="text-sm text-ink-secondary">أضف منتجات إلى سلتك أولاً لإتمام الدفع.</p>
        <Link
          to="/shop"
          className="inline-flex rounded-full bg-apex-obsidian px-6 py-2.5 text-sm font-medium text-bg-commerce"
        >
          تصفح المنتجات
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1080px] px-5 sm:px-8 pt-28 pb-20 space-y-8">
      <div>
        <p className="eyebrow-rule text-[11px] font-medium text-ink-muted uppercase">CHECKOUT</p>
        <h1 className="mt-2 text-3xl sm:text-4xl text-ink-primary">
          <span className="font-semibold">إتمام الطلب</span>{' '}
          <span className="font-light text-ink-secondary">والدفع.</span>
        </h1>
      </div>

      {/* Email Verification Gate Banner */}
      {!user ? (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-950">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span>يجب تسجيل الدخول وتفعيل بريدك الإلكتروني قبل إرسال الطلب.</span>
          </div>
          <Link to="/auth/login" className="font-semibold underline">
            تسجيل الدخول
          </Link>
        </div>
      ) : !user.emailVerified ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 flex flex-wrap items-center justify-between gap-3 text-xs text-red-900">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>
              حسابك ({user.email}) غير مفعّل البريد بعد. يُمنع إرسال الطلبات قبل تأكيد البريد
              الإلكتروني.
              {verifyNotice ? ` — ${verifyNotice}` : ''}
            </span>
          </div>
          {isLiveFirebase ? (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  void resendVerification()
                    .then(() => setVerifyNotice('تمت إعادة إرسال رابط التفعيل لبريدك'))
                    .catch((err) =>
                      setVerifyNotice(err instanceof Error ? err.message : 'تعذر الإرسال'),
                    );
                }}
                className="rounded-full border border-red-900/30 bg-white px-3.5 py-1.5 text-[11px] font-medium text-red-900 cursor-pointer"
              >
                إعادة إرسال الرابط
              </button>
              <button
                type="button"
                onClick={() => {
                  void refreshVerification().then((ok) =>
                    setVerifyNotice(ok ? 'تم التفعيل!' : 'لم يتم التفعيل بعد'),
                  );
                }}
                className="rounded-full bg-red-900 px-3.5 py-1.5 text-[11px] font-medium text-white cursor-pointer"
              >
                تحقّق من التفعيل الآن
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={toggleEmailVerifiedPreview}
              className="rounded-full bg-red-900 px-3.5 py-1.5 text-[11px] font-medium text-white cursor-pointer"
            >
              تفعيل المعاينة للاختبار
            </button>
          )}
          <div className="w-full basis-full pt-1">
            <EmailSpamNotice compact />
          </div>
        </div>
      ) : null}

      {isLiveFirebase && !isBackendApiConfigured() ? (
        <div
          role="alert"
          className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950"
        >
          تنبيه إعداد النشر: المتجر مربوط بـ Firebase لكن رابط الخادم الخلفي (
          <code dir="ltr">VITE_API_BASE_URL</code>) غير مضاف في إعدادات Cloudflare بعد — لذلك لن
          تُسجّل الطلبات حتى يتم نشر <code dir="ltr">apex-api</code> وإضافة رابطه.
        </div>
      ) : null}

      <form
        onSubmit={(e) => void handleSubmitOrder(e)}
        className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-8 items-start"
      >
        <div className="space-y-6">
          {/* Shipping Address + Beni Suef vs Other Governorate Fee Selector */}
          <section className="rounded-[22px] border border-border-hairline bg-white p-6 space-y-4">
            <h2 className="text-base font-semibold text-ink-primary">
              1. بيانات التوصيل وتحديد الشحن
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
              <div>
                <label className="mb-1 block text-xs text-ink-secondary">اسم المستلم</label>
                <input
                  type="text"
                  required
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  className="w-full rounded-xl border border-border-hairline bg-bg-commerce px-3.5 py-2.5"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-ink-secondary">
                  رقم الهاتف (للتواصل / الواتساب)
                </label>
                <input
                  type="tel"
                  required
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="010XXXXXXXX"
                  className="w-full rounded-xl border border-border-hairline bg-bg-commerce px-3.5 py-2.5 text-start"
                />
              </div>
              <div>
                <label
                  htmlFor="checkout-governorate"
                  className="mb-1 block text-xs text-ink-secondary"
                >
                  المحافظة
                </label>
                <select
                  id="checkout-governorate"
                  aria-label="المحافظة"
                  value={governorate}
                  onChange={(e) => handleGovernorateChange(e.target.value)}
                  className="w-full rounded-xl border border-border-hairline bg-bg-commerce px-3.5 py-2.5"
                >
                  {EGYPT_GOVERNORATES.map((gov) => (
                    <option key={gov} value={gov}>
                      {gov}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-ink-secondary">المدينة / المنطقة</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="مثال: مدينة نصر أو حي الزهور"
                  className="w-full rounded-xl border border-border-hairline bg-bg-commerce px-3.5 py-2.5"
                />
              </div>

              {governorate === BENI_SUEF_GOVERNORATE ? (
                <div className="sm:col-span-2 rounded-2xl border border-apex-bronze/35 bg-creatine-tint/55 p-4 space-y-2.5">
                  <p className="text-xs font-semibold text-ink-primary">
                    حدد نطاقك داخل بني سويف لحساب قيمة الشحن:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setShippingZone('BENI_SUEF_WEST')}
                      className={cn(
                        'flex items-center justify-between rounded-xl border px-4 py-3 text-xs font-medium transition-all cursor-pointer',
                        shippingZone === 'BENI_SUEF_WEST'
                          ? 'border-apex-obsidian bg-apex-obsidian text-white'
                          : 'border-border-hairline bg-white text-ink-primary hover:bg-bg-commerce',
                      )}
                    >
                      <span>بني سويف غرب</span>
                      <span className="font-bold">{formatEgp(westFee)}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShippingZone('BENI_SUEF_EAST')}
                      className={cn(
                        'flex items-center justify-between rounded-xl border px-4 py-3 text-xs font-medium transition-all cursor-pointer',
                        shippingZone === 'BENI_SUEF_EAST'
                          ? 'border-apex-obsidian bg-apex-obsidian text-white'
                          : 'border-border-hairline bg-white text-ink-primary hover:bg-bg-commerce',
                      )}
                    >
                      <span>بني سويف شرق (بني سويف الجديدة)</span>
                      <span className="font-bold">{formatEgp(eastFee)}</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="sm:col-span-2 rounded-xl border border-border-hairline bg-bg-commerce px-4 py-2.5 flex items-center justify-between text-xs text-ink-secondary">
                  <span>شحن محافظات مصر ({governorate})</span>
                  <strong className="text-ink-primary">{formatEgp(otherFee)} ثابت</strong>
                </div>
              )}

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs text-ink-secondary">العنوان التفصيلي</label>
                <input
                  type="text"
                  required
                  value={streetAddress}
                  onChange={(e) => setStreetAddress(e.target.value)}
                  placeholder="الشارع، رقم العمارة، الشقة، علامة مميزة"
                  className="w-full rounded-xl border border-border-hairline bg-bg-commerce px-3.5 py-2.5"
                />
              </div>
            </div>
          </section>

          {/* Step 2: Payment Type Selection (Electronic vs COD) */}
          <section className="rounded-[22px] border border-border-hairline bg-white p-6 space-y-5">
            <h2 className="text-base font-semibold text-ink-primary">
              2. اختر وسيلة الدفع (إلكتروني أو عند الاستلام)
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setPaymentMethod('INSTAPAY')}
                className={cn(
                  'rounded-2xl border p-4 text-start transition-all cursor-pointer',
                  paymentMethod === 'INSTAPAY'
                    ? 'border-apex-obsidian bg-apex-obsidian text-white'
                    : 'border-border-hairline bg-bg-commerce text-ink-primary',
                )}
              >
                <p className="text-sm font-semibold">إنستا باي (InstaPay)</p>
                <p
                  className={cn(
                    'mt-1 text-[11px]',
                    paymentMethod === 'INSTAPAY' ? 'text-white/75' : 'text-ink-muted',
                  )}
                >
                  دفع إلكتروني برقم الهاتف فقط
                </p>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('WALLET')}
                className={cn(
                  'rounded-2xl border p-4 text-start transition-all cursor-pointer',
                  paymentMethod === 'WALLET'
                    ? 'border-apex-obsidian bg-apex-obsidian text-white'
                    : 'border-border-hairline bg-bg-commerce text-ink-primary',
                )}
              >
                <div className="flex items-center gap-1.5">
                  <Wallet className="h-4 w-4 text-apex-gold" />
                  <p className="text-sm font-semibold">محفظة إلكترونية</p>
                </div>
                <p
                  className={cn(
                    'mt-1 text-[11px]',
                    paymentMethod === 'WALLET' ? 'text-white/75' : 'text-ink-muted',
                  )}
                >
                  دفع إلكتروني (فودافون / أورنج / إتصالات / وي)
                </p>
              </button>

              {settings.codEnabled !== false ? (
                <button
                  type="button"
                  onClick={() => setPaymentMethod('COD')}
                  className={cn(
                    'rounded-2xl border p-4 text-start transition-all cursor-pointer',
                    paymentMethod === 'COD'
                      ? 'border-apex-obsidian bg-apex-obsidian text-white'
                      : 'border-border-hairline bg-bg-commerce text-ink-primary',
                  )}
                >
                  <div className="flex items-center gap-1.5">
                    <Banknote className="h-4 w-4 text-apex-gold" />
                    <p className="text-sm font-semibold">الدفع عند الاستلام</p>
                  </div>
                  <p
                    className={cn(
                      'mt-1 text-[11px]',
                      paymentMethod === 'COD' ? 'text-white/75' : 'text-ink-muted',
                    )}
                  >
                    كاش للمندوب بعد التأكيد واتساب
                  </p>
                </button>
              ) : null}
            </div>

            {/* Matching Recipient Account Cards for Electronic Payments */}
            {!isCod ? (
              <div className="space-y-3 rounded-2xl border border-apex-gold/35 bg-bg-commerce p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-ink-primary">
                    حساب الاستلام المتاح (
                    {paymentMethod === 'INSTAPAY' ? 'إنستا باي' : 'محفظة إلكترونية'})
                  </span>
                  <span className="text-sm font-bold text-ink-primary">
                    المطلوب تحويله: {formatEgp(totalEgp)}
                  </span>
                </div>

                <div className="space-y-2">
                  {eligibleAccounts.map((acc) => {
                    const isSelected = activeAccount?.id === acc.id;
                    return (
                      <div
                        key={acc.id}
                        onClick={() => setSelectedAccountId(acc.id)}
                        className={cn(
                          'flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-white p-3 cursor-pointer',
                          isSelected ? 'border-apex-obsidian' : 'border-border-hairline',
                        )}
                      >
                        <div>
                          <p className="text-xs text-ink-muted">{acc.recipientName}</p>
                          <p
                            className="text-base font-bold tracking-wider text-ink-primary"
                            dir="ltr"
                          >
                            {acc.number}
                          </p>
                          <p className="text-[11px] text-ink-secondary">{acc.instructionsAr}</p>
                        </div>
                        <button
                          type="button"
                          onClick={(ev) => {
                            ev.stopPropagation();
                            void handleCopyNumber(acc.number);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-full border border-border-hairline px-3 py-1.5 text-xs hover:bg-bg-commerce cursor-pointer"
                        >
                          {copiedNum === acc.number ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-600" />
                              <span>تم النسخ</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              <span>نسخ الرقم</span>
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </section>

          {/* Step 3: Conditional Proof Upload OR COD WhatsApp Confirmation */}
          <section className="rounded-[22px] border border-border-hairline bg-white p-6 space-y-4">
            {isCod ? (
              <div className="space-y-3">
                <h2 className="text-base font-semibold text-ink-primary flex items-center gap-2">
                  <MessageCircle className="h-4 w-4 text-emerald-700" />
                  3. تأكيد الطلب عبر واتساب والدفع للمندوب
                </h2>
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/75 p-4 text-xs sm:text-sm text-emerald-950 leading-relaxed space-y-1.5">
                  <p className="font-semibold">لا يلزم تحويل أي مبلغ أو رفع صورة إيصال الآن.</p>
                  <p className="text-xs text-emerald-900">
                    بمجرد الضغط على تأكيد الطلب سيظهر برقم متابعة وحالة <strong>PENDING</strong>،
                    وسيتواصل معك مسؤول خدمة العملاء على رقم هاتفك عبر الواتساب لتأكيد الطلب وشحنه،
                    وتدفع المبلغ كاملاً ({formatEgp(totalEgp)}) نقداً عند الاستلام.
                  </p>
                </div>
              </div>
            ) : (
              <>
                <h2 className="text-base font-semibold text-ink-primary">
                  3. رفع إثبات الدفع الإلكتروني
                </h2>

                <div>
                  <label htmlFor="sender-phone" className="mb-1 block text-xs text-ink-secondary">
                    رقم الهاتف المحوّل منه
                  </label>
                  <input
                    id="sender-phone"
                    type="tel"
                    required
                    dir="ltr"
                    value={senderPhone}
                    onChange={(e) => setSenderPhone(e.target.value)}
                    placeholder="010XXXXXXXX"
                    className="w-full rounded-xl border border-border-hairline bg-bg-commerce px-3.5 py-2.5 text-sm text-start"
                  />
                </div>

                <div>
                  <label htmlFor="proof-upload" className="mb-2 block text-xs text-ink-secondary">
                    صورة إيصال التحويل / لقطة الشاشة (JPG أو PNG أو WEBP بحد أقصى 5 ميجابايت)
                  </label>
                  <label
                    htmlFor="proof-upload"
                    className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border-hairline bg-bg-commerce p-6 text-center hover:border-apex-gold-deep cursor-pointer"
                  >
                    <Upload className="h-6 w-6 text-ink-muted mb-2" />
                    <span className="text-xs font-medium text-ink-primary">
                      {proofFile ? proofFile.name : 'اضغط لاختيار صورة إثبات التحويل'}
                    </span>
                    <input
                      id="proof-upload"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleFileChange}
                      className="sr-only"
                    />
                  </label>

                  {proofPreviewUrl ? (
                    <div className="mt-3 flex items-center gap-3 rounded-xl border border-border-hairline p-2 bg-bg-commerce">
                      <img
                        src={proofPreviewUrl}
                        alt="معاينة إثبات الدفع"
                        className="h-14 w-14 rounded-lg object-cover"
                      />
                      <span className="text-xs text-emerald-700 font-medium">
                        الصورة جاهزة للإرسال الآمن (تُحفظ بصلاحية خاصة للإدارة فقط).
                      </span>
                    </div>
                  ) : null}
                </div>
              </>
            )}

            {formError ? (
              <p role="alert" className="rounded-xl bg-red-50 p-3 text-xs text-red-700">
                {formError}
              </p>
            ) : null}
          </section>
        </div>

        {/* Summary & Submit */}
        <aside className="rounded-[24px] border border-border-hairline bg-white p-6 space-y-4">
          <h2 className="text-lg font-semibold text-ink-primary">ملخص الفاتورة</h2>
          <ul className="space-y-2 text-xs text-ink-secondary">
            {items.map((item) => (
              <li key={item.key} className="flex justify-between gap-2">
                <span className="truncate">
                  {item.titleAr} × {item.quantity}
                </span>
                <span className="font-medium text-ink-primary">
                  {formatEgp(item.unitFinalPriceEgp * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="space-y-2 border-t border-border-hairline pt-3 text-xs">
            <div className="flex justify-between text-ink-secondary">
              <span>المجموع الفرعي</span>
              <span>{formatEgp(subtotalEgp)}</span>
            </div>
            {couponDiscountEgp > 0 ? (
              <div className="flex justify-between text-emerald-700">
                <span>خصم الكوبون ({couponCode})</span>
                <span>-{formatEgp(couponDiscountEgp)}</span>
              </div>
            ) : null}
            <div className="flex justify-between text-ink-secondary gap-2">
              <span className="truncate">
                الشحن — {getShippingZoneLabelAr(governorate, shippingZone)}
              </span>
              <span className="shrink-0 font-medium text-ink-primary">
                {formatEgp(shippingFeeEgp)}
              </span>
            </div>
            <div className="flex justify-between border-t border-border-hairline pt-2 text-base font-semibold text-ink-primary">
              <span>{isCod ? 'المطلوب عند الاستلام' : 'الإجمالي المطلوب'}</span>
              <span>{formatEgp(totalEgp)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={!user?.emailVerified || isSubmitting}
            className="w-full rounded-full bg-apex-obsidian px-6 py-3.5 text-sm font-semibold text-bg-commerce transition-transform duration-150 hover:scale-[1.01] disabled:opacity-45 cursor-pointer"
          >
            {isSubmitting
              ? 'جاري تسجيل الطلب...'
              : isCod
                ? 'تأكيد الطلب (دفع عند الاستلام)'
                : 'إرسال الطلب وإثبات الدفع'}
          </button>

          <p className="text-[11px] leading-relaxed text-ink-muted">
            {isCod
              ? 'تبقى حالة الطلب PENDING حتى يتواصل معك فريق الخدمة عبر واتساب لتأكيد التوصيل.'
              : 'رفع صورة التحويل لا يعني تأكيد الدفع تلقائياً؛ تبقى حالة الطلب PENDING حتى تراجعه الإدارة وتؤكده.'}
          </p>
        </aside>
      </form>
    </div>
  );
}
