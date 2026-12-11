import { Link } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useCart } from '@/contexts/CartContext';
import { formatEgp } from '@/utils/currency';

export function CartDrawer() {
  const {
    items,
    subtotalEgp,
    offerSavingsEgp,
    shippingFeeEgp,
    totalEgp,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
  } = useCart();

  return (
    <AnimatePresence>
      {isDrawerOpen ? (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="سلة المشتريات"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeDrawer}
            className="fixed inset-0 bg-black/45 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex h-full w-full max-w-md flex-col bg-bg-commerce text-ink-primary shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-border-hairline px-5 py-4">
              <div className="flex items-center gap-2">
                <ShoppingBag className="h-4 w-4 text-apex-gold-deep" />
                <h2 className="text-base font-semibold">سلة المشتريات</h2>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="إغلاق السلة"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-black/5 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center py-12">
                  <ShoppingBag className="h-10 w-10 text-ink-muted/50 mb-3" />
                  <p className="text-sm font-medium text-ink-primary">سلة المشتريات فارغة حالياً</p>
                  <p className="mt-1 text-xs text-ink-muted">
                    أضف منتجات APEX أو باكدج التوفير للبدء.
                  </p>
                  <Link
                    to="/shop"
                    onClick={closeDrawer}
                    className="mt-5 rounded-full bg-apex-obsidian px-5 py-2 text-xs font-medium text-bg-commerce"
                  >
                    تصفح المنتجات
                  </Link>
                </div>
              ) : (
                <ul className="space-y-4">
                  {items.map((item) => (
                    <li
                      key={item.key}
                      className="flex gap-3 rounded-2xl border border-border-hairline bg-white p-3"
                    >
                      <img
                        src={item.imageUrl}
                        alt={item.titleAr}
                        className="h-20 w-20 shrink-0 rounded-xl bg-bg-card object-cover"
                      />
                      <div className="flex min-w-0 flex-1 flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-ink-primary">
                              {item.titleAr}
                            </p>
                            <p className="text-[11px] text-ink-muted">{item.unitLabelAr}</p>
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

                        <div className="mt-2 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-full border border-border-hairline bg-bg-commerce">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.key, item.quantity - 1)}
                              aria-label="تقليل الكمية"
                              className="p-1.5 text-ink-secondary hover:text-ink-primary cursor-pointer"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="px-2.5 text-xs font-medium">{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.key, item.quantity + 1)}
                              aria-label="زيادة الكمية"
                              className="p-1.5 text-ink-secondary hover:text-ink-primary cursor-pointer"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>

                          <div className="text-end">
                            <p className="text-sm font-semibold text-ink-primary">
                              {formatEgp(item.unitFinalPriceEgp * item.quantity)}
                            </p>
                            {item.unitOriginalPriceEgp > item.unitFinalPriceEgp ? (
                              <p className="text-[11px] text-ink-muted line-through">
                                {formatEgp(item.unitOriginalPriceEgp * item.quantity)}
                              </p>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {items.length > 0 ? (
              <div className="border-t border-border-hairline bg-white px-5 py-4 space-y-3">
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-ink-secondary">
                    <span>المجموع الفرعي</span>
                    <span>{formatEgp(subtotalEgp)}</span>
                  </div>
                  {offerSavingsEgp > 0 ? (
                    <div className="flex justify-between text-emerald-700 font-medium">
                      <span>توفير العروض والباقات</span>
                      <span>-{formatEgp(offerSavingsEgp)}</span>
                    </div>
                  ) : null}
                  <div className="flex justify-between text-ink-secondary">
                    <span>رسوم الشحن التقديرية</span>
                    <span>{formatEgp(shippingFeeEgp)}</span>
                  </div>
                  <div className="flex justify-between border-t border-border-hairline pt-2 text-sm font-semibold text-ink-primary">
                    <span>الإجمالي التقديري</span>
                    <span>{formatEgp(totalEgp)}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    to="/cart"
                    onClick={closeDrawer}
                    className="inline-flex items-center justify-center rounded-full border border-border-hairline px-4 py-2.5 text-xs font-medium text-ink-primary hover:bg-bg-commerce"
                  >
                    عرض السلة
                  </Link>
                  <Link
                    to="/checkout"
                    onClick={closeDrawer}
                    className="inline-flex items-center justify-center rounded-full bg-apex-obsidian px-4 py-2.5 text-xs font-medium text-bg-commerce hover:bg-apex-charcoal"
                  >
                    إتمام الطلب
                  </Link>
                </div>
              </div>
            ) : null}
          </motion.aside>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
