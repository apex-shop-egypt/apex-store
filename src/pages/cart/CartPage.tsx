import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, ShieldCheck, ShoppingBag, Tag, Trash2 } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { formatEgp } from '@/utils/currency';

export function CartPage() {
  const {
    items,
    subtotalEgp,
    offerSavingsEgp,
    couponCode,
    couponDiscountEgp,
    shippingFeeEgp,
    totalEgp,
    updateQuantity,
    removeItem,
    applyCouponAsync,
    clearCoupon,
  } = useCart();

  const [codeInput, setCodeInput] = useState('');
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const [couponFeedback, setCouponFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const handleApplyCoupon = async (e: FormEvent) => {
    e.preventDefault();
    setApplyingCoupon(true);
    const res = await applyCouponAsync(codeInput);
    setCouponFeedback({ ok: res.ok, msg: res.messageAr });
    setApplyingCoupon(false);
  };

  return (
    <div className="mx-auto max-w-[1080px] px-5 sm:px-8 pt-28 pb-20 space-y-8">
      <div>
        <p className="eyebrow-rule text-[11px] font-medium text-ink-muted uppercase">CART</p>
        <h1 className="mt-2 text-3xl sm:text-4xl text-ink-primary">
          <span className="font-semibold">سلة</span>{' '}
          <span className="font-light text-ink-secondary">المشتريات.</span>
        </h1>
      </div>

      {items.length === 0 ? (
        <div className="rounded-[24px] border border-border-hairline bg-white p-12 text-center space-y-4">
          <ShoppingBag className="mx-auto h-12 w-12 text-ink-muted/45" />
          <h2 className="text-lg font-semibold text-ink-primary">سلة المشتريات فارغة</h2>
          <p className="text-sm text-ink-secondary">
            استكشف منتجات APEX وباكدج التوفير الشهري لإضافتها إلى سلتك.
          </p>
          <Link
            to="/shop"
            className="inline-flex rounded-full bg-apex-obsidian px-7 py-3 text-sm font-medium text-bg-commerce"
          >
            تصفح المتجر
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[1.25fr_0.75fr] gap-8 items-start">
          <div className="space-y-4">
            {items.map((item) => (
              <div
                key={item.key}
                className="flex flex-col sm:flex-row gap-4 rounded-[20px] border border-border-hairline bg-white p-4 sm:p-5"
              >
                <img
                  src={item.imageUrl}
                  alt={item.titleAr}
                  className="h-24 w-24 shrink-0 rounded-2xl bg-bg-card object-cover"
                />
                <div className="flex flex-1 flex-col justify-between gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-base font-semibold text-ink-primary">{item.titleAr}</h2>
                      <p className="text-xs text-ink-muted">{item.unitLabelAr}</p>
                      <p className="mt-1 text-xs text-ink-secondary">
                        سعر الوحدة: {formatEgp(item.unitFinalPriceEgp)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.key)}
                      aria-label={`حذف ${item.titleAr}`}
                      className="text-ink-muted hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="inline-flex items-center rounded-full border border-border-hairline bg-bg-commerce">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.key, item.quantity - 1)}
                        aria-label="تقليل الكمية"
                        className="p-2 text-ink-secondary hover:text-ink-primary cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-7 text-center text-xs font-semibold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.key, item.quantity + 1)}
                        aria-label="زيادة الكمية"
                        className="p-2 text-ink-secondary hover:text-ink-primary cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="text-end">
                      <p className="text-base font-semibold text-ink-primary">
                        {formatEgp(item.unitFinalPriceEgp * item.quantity)}
                      </p>
                      {item.unitOriginalPriceEgp > item.unitFinalPriceEgp ? (
                        <p className="text-xs text-ink-muted line-through">
                          {formatEgp(item.unitOriginalPriceEgp * item.quantity)}
                        </p>
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <aside className="rounded-[24px] border border-border-hairline bg-white p-6 space-y-5">
            <h2 className="text-lg font-semibold text-ink-primary">ملخص الطلب</h2>

            <form onSubmit={(e) => void handleApplyCoupon(e)} className="space-y-2">
              <label
                htmlFor="coupon-input"
                className="text-xs font-medium text-ink-secondary block"
              >
                كود الخصم (اختياري)
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="pointer-events-none absolute top-1/2 start-3 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
                  <input
                    id="coupon-input"
                    type="text"
                    value={codeInput}
                    onChange={(e) => setCodeInput(e.target.value)}
                    placeholder="مثال: APEX10"
                    className="w-full rounded-full border border-border-hairline bg-bg-commerce py-2 ps-9 pe-3 text-xs uppercase"
                  />
                </div>
                <button
                  type="submit"
                  disabled={applyingCoupon}
                  className="rounded-full border border-border-hairline px-4 py-2 text-xs font-medium hover:bg-bg-commerce cursor-pointer disabled:opacity-50"
                >
                  {applyingCoupon ? '...' : 'تطبيق'}
                </button>
              </div>
              {couponFeedback ? (
                <p
                  className={`text-[11px] ${couponFeedback.ok ? 'text-emerald-700' : 'text-red-600'}`}
                >
                  {couponFeedback.msg}
                </p>
              ) : null}
              {couponCode ? (
                <button
                  type="button"
                  onClick={() => {
                    clearCoupon();
                    setCouponFeedback(null);
                  }}
                  className="text-[11px] text-ink-muted underline cursor-pointer"
                >
                  إزالة الكوبون ({couponCode})
                </button>
              ) : null}
            </form>

            <div className="space-y-2.5 border-t border-border-hairline pt-4 text-sm">
              <div className="flex justify-between text-ink-secondary">
                <span>المجموع الفرعي</span>
                <span>{formatEgp(subtotalEgp)}</span>
              </div>
              {offerSavingsEgp > 0 ? (
                <div className="flex justify-between text-emerald-700">
                  <span>توفير العروض</span>
                  <span>-{formatEgp(offerSavingsEgp)}</span>
                </div>
              ) : null}
              {couponDiscountEgp > 0 ? (
                <div className="flex justify-between text-emerald-700">
                  <span>خصم الكوبون ({couponCode})</span>
                  <span>-{formatEgp(couponDiscountEgp)}</span>
                </div>
              ) : null}
              <div className="flex justify-between text-ink-secondary">
                <span>رسوم الشحن التقديرية (حسب المنطقة)</span>
                <span>{formatEgp(shippingFeeEgp)}</span>
              </div>
              <div className="flex justify-between border-t border-border-hairline pt-3 text-base font-semibold text-ink-primary">
                <span>الإجمالي النهائي</span>
                <span>{formatEgp(totalEgp)}</span>
              </div>
            </div>

            <div className="rounded-xl bg-bg-commerce p-3 text-[11px] leading-relaxed text-ink-secondary flex items-start gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0 text-apex-gold-deep mt-0.5" />
              <span>
                تتم إعادة حساب كافة الأسعار والخصومات والتحقق من المخزون نهائياً على الخادم الآمن قبل
                إنشاء الطلب.
              </span>
            </div>

            <Link
              to="/checkout"
              className="flex w-full items-center justify-center rounded-full bg-apex-obsidian px-6 py-3.5 text-sm font-semibold text-bg-commerce hover:bg-apex-charcoal"
            >
              متابعة للدفع وإتمام الطلب
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
