import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, LogOut, MapPin, Plus, ShieldAlert } from 'lucide-react';
import { EmailSpamNotice } from '@/components/common/EmailSpamNotice';
import { useAuthPreview } from '@/contexts/AuthPreviewContext';
import { EGYPT_GOVERNORATES } from '@/data/devFixtures';
import type { ShippingZone } from '@/types/domain';
import { BENI_SUEF_GOVERNORATE } from '@/utils/shipping';

export function AccountPage() {
  const {
    isLiveFirebase,
    user,
    orders,
    unreadNotificationsCount,
    logoutPreview,
    toggleEmailVerifiedPreview,
    resendVerification,
    refreshVerification,
    addSavedAddress,
  } = useAuthPreview();

  const [verifyNotice, setVerifyNotice] = useState<string | null>(null);
  const [label, setLabel] = useState('المنزل');
  const [city, setCity] = useState('');
  const [governorate, setGovernorate] = useState('القاهرة');
  const [shippingZone, setShippingZone] = useState<ShippingZone>('OTHER');
  const [streetAddress, setStreetAddress] = useState('');
  const [addrPhone, setAddrPhone] = useState('');

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-5 pt-32 pb-20 text-center space-y-4">
        <h1 className="text-2xl font-semibold text-ink-primary">يرجى تسجيل الدخول</h1>
        <p className="text-sm text-ink-secondary">
          سجّل دخولك للوصول إلى ملفك الشخصي، عناوين الشحن المحفوظة، وسجل طلباتك.
        </p>
        <div className="flex justify-center gap-3">
          <Link
            to="/auth/login"
            className="rounded-full bg-apex-obsidian px-6 py-2.5 text-sm font-medium text-bg-commerce"
          >
            تسجيل الدخول
          </Link>
          <Link
            to="/auth/register"
            className="rounded-full border border-border-hairline px-6 py-2.5 text-sm font-medium text-ink-primary"
          >
            إنشاء حساب
          </Link>
        </div>
      </div>
    );
  }

  const handleAddAddress = (e: FormEvent) => {
    e.preventDefault();
    if (!city.trim() || !streetAddress.trim()) return;
    addSavedAddress({
      label,
      recipientName: user.name,
      phone: addrPhone || user.phone || '01000000000',
      governorate,
      shippingZone: governorate === BENI_SUEF_GOVERNORATE ? shippingZone : 'OTHER',
      city,
      streetAddress,
      isDefault: false,
    });
    setCity('');
    setStreetAddress('');
    setAddrPhone('');
  };

  return (
    <div className="mx-auto max-w-[1080px] px-5 sm:px-8 pt-28 pb-20 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow-rule text-[11px] font-medium text-ink-muted uppercase">ACCOUNT</p>
          <h1 className="mt-2 text-3xl sm:text-4xl text-ink-primary">
            <span className="font-semibold">حسابي</span>{' '}
            <span className="font-light text-ink-secondary">والعناوين.</span>
          </h1>
        </div>
        <button
          type="button"
          onClick={logoutPreview}
          className="inline-flex items-center gap-2 rounded-full border border-border-hairline bg-white px-4 py-2 text-xs font-medium text-ink-primary hover:bg-bg-card cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>تسجيل الخروج</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[0.9fr_1.1fr] gap-8">
        {/* Profile Details */}
        <section className="rounded-[22px] border border-border-hairline bg-white p-6 space-y-4">
          <h2 className="text-base font-semibold text-ink-primary">البيانات الشخصية</h2>
          <dl className="space-y-3 text-xs sm:text-sm">
            <div>
              <dt className="text-ink-muted">الاسم</dt>
              <dd className="font-medium text-ink-primary">{user.name}</dd>
            </div>
            <div>
              <dt className="text-ink-muted">البريد الإلكتروني</dt>
              <dd className="flex flex-wrap items-center gap-2 font-medium text-ink-primary">
                <span dir="ltr">{user.email}</span>
                {user.emailVerified ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] text-emerald-800">
                    <CheckCircle2 className="h-3 w-3" />
                    مفعّل
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-[11px] text-red-800">
                    <ShieldAlert className="h-3 w-3" />
                    غير مفعّل
                  </span>
                )}
              </dd>
            </div>
            <div>
              <dt className="text-ink-muted">رقم الهاتف</dt>
              <dd className="font-medium text-ink-primary" dir="ltr">
                {user.phone ?? 'غير مضاف'}
              </dd>
            </div>
            <div>
              <dt className="text-ink-muted">تاريخ إنشاء الحساب</dt>
              <dd className="font-medium text-ink-primary">
                {new Date(user.createdAt).toLocaleDateString('ar-EG')}
              </dd>
            </div>
          </dl>

          <div className="flex flex-wrap gap-3 border-t border-border-hairline pt-4">
            {isLiveFirebase && !user.emailVerified ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    void resendVerification()
                      .then(() =>
                        setVerifyNotice('تم إرسال رابط التفعيل إلى بريدك الإلكتروني مجدداً.'),
                      )
                      .catch((err) =>
                        setVerifyNotice(
                          err instanceof Error ? err.message : 'تعذر إعادة إرسال رابط التفعيل.',
                        ),
                      );
                  }}
                  className="rounded-full border border-border-hairline px-4 py-2 text-xs font-medium hover:bg-bg-commerce cursor-pointer"
                >
                  إعادة إرسال رابط التفعيل
                </button>
                <button
                  type="button"
                  onClick={() => {
                    void refreshVerification().then((verified) =>
                      setVerifyNotice(
                        verified
                          ? 'تم تأكيد تفعيل بريدك الإلكتروني بنجاح!'
                          : 'لم يتم تأكيد البريد بعد — اضغط على الرابط في بريدك أولاً.',
                      ),
                    );
                  }}
                  className="rounded-full border border-apex-obsidian px-4 py-2 text-xs font-medium hover:bg-bg-commerce cursor-pointer"
                >
                  تحقّق من التفعيل الآن
                </button>
              </>
            ) : !isLiveFirebase ? (
              <button
                type="button"
                onClick={toggleEmailVerifiedPreview}
                className="rounded-full border border-border-hairline px-4 py-2 text-xs font-medium hover:bg-bg-commerce cursor-pointer"
              >
                تبديل حالة التفعيل (للاختبار)
              </button>
            ) : null}
            <Link
              to="/orders"
              className="rounded-full bg-apex-obsidian px-5 py-2 text-xs font-medium text-bg-commerce"
            >
              عرض سجل الطلبات ({orders.length})
            </Link>
            <Link
              to="/orders#notifications"
              className="rounded-full border border-border-hairline px-4 py-2 text-xs font-medium text-ink-primary hover:bg-bg-commerce"
            >
              الإشعارات {unreadNotificationsCount > 0 ? `(${unreadNotificationsCount} جديد)` : ''}
            </Link>
          </div>
          {verifyNotice ? (
            <p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-900">{verifyNotice}</p>
          ) : null}
          {!user.emailVerified ? <EmailSpamNotice compact /> : null}
        </section>

        {/* Saved Addresses */}
        <section className="rounded-[22px] border border-border-hairline bg-white p-6 space-y-5">
          <h2 className="text-base font-semibold text-ink-primary">عناوين الشحن المحفوظة</h2>

          <div className="space-y-3">
            {user.savedAddresses.length === 0 ? (
              <p className="text-xs text-ink-muted">لا توجد عناوين محفوظة بعد.</p>
            ) : (
              user.savedAddresses.map((addr) => (
                <div
                  key={addr.id}
                  className="rounded-2xl border border-border-hairline bg-bg-commerce p-4 text-xs space-y-1"
                >
                  <div className="flex items-center gap-2 font-semibold text-ink-primary">
                    <MapPin className="h-3.5 w-3.5 text-apex-gold-deep" />
                    <span>{addr.label}</span>
                    {addr.isDefault ? (
                      <span className="rounded-full bg-apex-obsidian px-2 py-0.5 text-[10px] text-apex-gold">
                        افتراضي
                      </span>
                    ) : null}
                  </div>
                  <p className="text-ink-secondary">
                    {addr.governorate} — {addr.city} — {addr.streetAddress}
                  </p>
                  <p className="text-ink-muted" dir="ltr">
                    {addr.phone}
                  </p>
                </div>
              ))
            )}
          </div>

          <form
            onSubmit={handleAddAddress}
            className="border-t border-border-hairline pt-4 space-y-3"
          >
            <p className="text-xs font-semibold text-ink-primary flex items-center gap-1.5">
              <Plus className="h-3.5 w-3.5" />
              إضافة عنوان جديد
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <input
                type="text"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="التسمية (مثال: العمل)"
                className="rounded-xl border border-border-hairline bg-bg-commerce px-3 py-2"
              />
              <select
                value={governorate}
                onChange={(e) => {
                  const nextGov = e.target.value;
                  setGovernorate(nextGov);
                  setShippingZone(nextGov === BENI_SUEF_GOVERNORATE ? 'BENI_SUEF_WEST' : 'OTHER');
                }}
                className="rounded-xl border border-border-hairline bg-bg-commerce px-3 py-2"
              >
                {EGYPT_GOVERNORATES.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
              {governorate === BENI_SUEF_GOVERNORATE ? (
                <select
                  value={shippingZone}
                  onChange={(e) => setShippingZone(e.target.value as ShippingZone)}
                  className="sm:col-span-2 rounded-xl border border-border-hairline bg-creatine-tint/50 px-3 py-2"
                >
                  <option value="BENI_SUEF_WEST">بني سويف غرب (شحن 30 ج.م)</option>
                  <option value="BENI_SUEF_EAST">بني سويف شرق (شحن 55 ج.م)</option>
                </select>
              ) : null}
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="المدينة / المنطقة"
                className="rounded-xl border border-border-hairline bg-bg-commerce px-3 py-2"
              />
              <input
                type="tel"
                dir="ltr"
                value={addrPhone}
                onChange={(e) => setAddrPhone(e.target.value)}
                placeholder="010XXXXXXXX"
                className="rounded-xl border border-border-hairline bg-bg-commerce px-3 py-2 text-start"
              />
              <input
                type="text"
                value={streetAddress}
                onChange={(e) => setStreetAddress(e.target.value)}
                placeholder="العنوان التفصيلي"
                className="sm:col-span-2 rounded-xl border border-border-hairline bg-bg-commerce px-3 py-2"
              />
            </div>
            <button
              type="submit"
              className="rounded-full bg-apex-obsidian px-5 py-2 text-xs font-medium text-bg-commerce cursor-pointer"
            >
              حفظ العنوان
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
