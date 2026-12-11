import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Bell,
  CheckCheck,
  ChevronDown,
  PackageCheck,
  RefreshCw,
  Truck,
} from 'lucide-react';
import { useAuthPreview } from '@/contexts/AuthPreviewContext';
import type { OrderStatus } from '@/types/domain';
import { formatEgp } from '@/utils/currency';
import {
  getPaymentMethodLabelAr,
  getPaymentTypeLabelAr,
  getShippingZoneLabelAr,
} from '@/utils/shipping';
import { cn } from '@/utils/cn';

const STATUS_BADGE: Record<OrderStatus, { label: string; cls: string }> = {
  PENDING: { label: 'قيد المراجعة', cls: 'bg-amber-100 text-amber-900' },
  CONFIRMED: { label: 'تم تأكيد الدفع', cls: 'bg-emerald-100 text-emerald-900' },
  PROCESSING: { label: 'قيد التجهيز', cls: 'bg-blue-100 text-blue-900' },
  SHIPPED: { label: 'تم الشحن', cls: 'bg-indigo-100 text-indigo-900' },
  DELIVERED: { label: 'تم التسليم', cls: 'bg-emerald-200 text-emerald-950' },
  REJECTED: { label: 'مرفوض', cls: 'bg-red-100 text-red-900' },
  CANCELLED: { label: 'ملغي', cls: 'bg-neutral-200 text-neutral-800' },
};

export function OrdersPage() {
  const {
    user,
    orders,
    notifications,
    unreadNotificationsCount,
    isLiveFirebase,
    refreshOrders,
    markNotificationRead,
    markAllNotificationsRead,
  } = useAuthPreview();
  const [expandedOrderId, setExpandedOrderId] = useState<string>(orders[0]?.orderId ?? '');
  const [refreshing, setRefreshing] = useState(false);

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-5 pt-32 pb-20 text-center space-y-4">
        <h1 className="text-2xl font-semibold">سجل دخولك لعرض طلباتك</h1>
        <Link
          to="/auth/login"
          className="inline-flex rounded-full bg-apex-obsidian px-6 py-2.5 text-sm text-bg-commerce"
        >
          تسجيل الدخول
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1080px] px-5 sm:px-8 pt-28 pb-20 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow-rule text-[11px] font-medium text-ink-muted uppercase">MY ORDERS</p>
          <h1 className="mt-2 text-3xl sm:text-4xl text-ink-primary">
            <span className="font-semibold">طلباتي</span>{' '}
            <span className="font-light text-ink-secondary">وتتبع الشحن.</span>
          </h1>
        </div>
        {isLiveFirebase ? (
          <button
            type="button"
            disabled={refreshing}
            onClick={() => {
              setRefreshing(true);
              void refreshOrders().finally(() => setRefreshing(false));
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-border-hairline bg-white px-4 py-2 text-xs font-medium text-ink-primary hover:bg-bg-card cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={cn('h-3.5 w-3.5', refreshing && 'animate-spin')} />
            <span>تحديث حالة الطلبات</span>
          </button>
        ) : null}
      </div>

      {/* Customer In-App Notification Center */}
      <section
        id="notifications"
        aria-label="إشعارات الطلبات"
        className="rounded-[22px] border border-border-hairline bg-white p-5 sm:p-6 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-bg-commerce text-apex-gold-deep">
              <Bell className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm sm:text-base font-semibold text-ink-primary">
                صندوق الإشعارات
                {unreadNotificationsCount > 0 ? (
                  <span className="ms-2 inline-flex rounded-full bg-apex-gold px-2 py-0.5 text-[11px] font-semibold text-white">
                    {unreadNotificationsCount} جديد
                  </span>
                ) : null}
              </h2>
              <p className="text-[11px] text-ink-muted">
                تنبيهات فورية عند استلام الطلب، تأكيد أو رفض الدفع، الشحن، والتسليم.
              </p>
            </div>
          </div>

          {unreadNotificationsCount > 0 ? (
            <button
              type="button"
              onClick={() => void markAllNotificationsRead()}
              className="inline-flex items-center gap-1.5 rounded-full border border-border-hairline bg-bg-commerce px-3.5 py-1.5 text-xs font-medium text-ink-primary hover:bg-bg-card cursor-pointer"
            >
              <CheckCheck className="h-3.5 w-3.5 text-emerald-700" />
              <span>تحديد الكل كمقروء</span>
            </button>
          ) : null}
        </div>

        {notifications.length === 0 ? (
          <p className="rounded-xl bg-bg-commerce px-4 py-3 text-xs text-ink-muted">
            لا توجد إشعارات جديدة حالياً — ستظهر هنا تحديثات حالة الطلبات والدفع فور صدورها.
          </p>
        ) : (
          <div className="space-y-2.5 max-h-72 overflow-y-auto pe-1">
            {notifications.slice(0, 8).map((notif) => (
              <button
                key={notif.notificationId}
                type="button"
                onClick={() => {
                  if (!notif.isRead) {
                    void markNotificationRead(notif.notificationId);
                  }
                  setExpandedOrderId(notif.orderId);
                }}
                className={cn(
                  'w-full text-start rounded-2xl border p-3.5 transition-colors cursor-pointer',
                  notif.isRead
                    ? 'border-border-hairline bg-bg-commerce/60 hover:bg-bg-commerce'
                    : 'border-apex-gold/40 bg-creatine-tint/50 hover:bg-creatine-tint',
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      {!notif.isRead ? (
                        <span
                          aria-label="غير مقروء"
                          className="h-2 w-2 rounded-full bg-apex-gold shrink-0"
                        />
                      ) : null}
                      <p className="text-xs sm:text-sm font-semibold text-ink-primary">
                        {notif.titleAr}
                      </p>
                    </div>
                    <p className="text-xs text-ink-secondary leading-relaxed">{notif.bodyAr}</p>
                  </div>
                  <span className="shrink-0 text-[11px] text-ink-muted">
                    {new Date(notif.createdAt).toLocaleDateString('ar-EG')}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {orders.length === 0 ? (
        <div className="rounded-[24px] border border-border-hairline bg-white p-10 text-center space-y-3">
          <PackageCheck className="mx-auto h-10 w-10 text-ink-muted/45" />
          <p className="text-sm text-ink-secondary">لم تقم بأي طلبات بعد.</p>
          <Link
            to="/shop"
            className="inline-flex rounded-full bg-apex-obsidian px-6 py-2.5 text-xs text-bg-commerce"
          >
            ابدأ التسوق
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const badge = STATUS_BADGE[order.orderStatus];
            const isOpen = expandedOrderId === order.orderId;
            return (
              <article
                key={order.orderId}
                className="rounded-[22px] border border-border-hairline bg-white p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="text-base font-semibold text-ink-primary" dir="ltr">
                        {order.orderNumber}
                      </h2>
                      <span
                        className={cn(
                          'rounded-full px-3 py-0.5 text-[11px] font-semibold',
                          badge.cls,
                        )}
                      >
                        {badge.label}
                      </span>
                      <span
                        className={cn(
                          'rounded-full px-3 py-0.5 text-[11px] font-semibold',
                          order.paymentMethod === 'COD' || order.paymentType === 'COD'
                            ? 'bg-creatine-tint text-apex-gold-deep'
                            : 'bg-bg-card text-ink-primary',
                        )}
                      >
                        {getPaymentTypeLabelAr(order.paymentMethod, order.paymentType)}
                      </span>
                    </div>
                    <p className="text-xs text-ink-muted">
                      تاريخ الطلب: {new Date(order.createdAt).toLocaleString('ar-EG')} · الوسيلة:{' '}
                      {getPaymentMethodLabelAr(order.paymentMethod)}
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="text-lg font-semibold text-ink-primary">
                      {formatEgp(order.pricing.totalEgp)}
                    </span>
                    <button
                      type="button"
                      onClick={() => setExpandedOrderId(isOpen ? '' : order.orderId)}
                      className="inline-flex items-center gap-1 rounded-full border border-border-hairline px-3.5 py-1.5 text-xs font-medium cursor-pointer"
                    >
                      <span>التفاصيل</span>
                      <ChevronDown
                        className={cn('h-3.5 w-3.5 transition-transform', isOpen && 'rotate-180')}
                      />
                    </button>
                  </div>
                </div>

                {isOpen ? (
                  <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-border-hairline pt-5 text-xs sm:text-[13px]">
                    <div className="space-y-4">
                      <div>
                        <h3 className="font-semibold text-ink-primary mb-2">المنتجات</h3>
                        <ul className="space-y-1.5 text-ink-secondary">
                          {order.items.map((it) => (
                            <li key={it.refId} className="flex justify-between">
                              <span>
                                {it.titleAr} × {it.quantity}
                              </span>
                              <span className="font-medium text-ink-primary">
                                {formatEgp(it.lineTotalEgp)}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="rounded-xl bg-bg-commerce p-3.5 space-y-1">
                        <p className="font-semibold text-ink-primary flex items-center gap-1.5">
                          <Truck className="h-3.5 w-3.5" />
                          بيانات الشحن والتتبع والملخص المالي
                        </p>
                        <p className="text-ink-secondary">
                          {order.shippingAddress.governorate} — {order.shippingAddress.city} —{' '}
                          {order.shippingAddress.streetAddress}
                        </p>
                        <p className="text-ink-muted">
                          نطاق الشحن:{' '}
                          {getShippingZoneLabelAr(
                            order.shippingAddress.governorate,
                            order.shippingAddress.shippingZone,
                          )}{' '}
                          · {formatEgp(order.pricing.shippingFeeEgp)}
                        </p>
                        {order.pricing.couponDiscountEgp > 0 ? (
                          <p className="text-emerald-700 font-medium">
                            خصم كوبون ({order.pricing.couponCode}): -
                            {formatEgp(order.pricing.couponDiscountEgp)}
                          </p>
                        ) : null}
                        <p className="text-ink-muted">
                          حالة الدفع:{' '}
                          {order.paymentMethod === 'COD' || order.paymentType === 'COD'
                            ? order.orderStatus === 'DELIVERED'
                              ? 'تم التحصيل عند التسليم'
                              : order.orderStatus === 'PENDING'
                                ? 'بانتظار التأكيد عبر واتساب'
                                : 'مؤكد — الدفع نقداً للمندوب'
                            : order.confirmedAt
                              ? `مؤكد (${new Date(order.confirmedAt).toLocaleString('ar-EG')})`
                              : 'بانتظار مراجعة التحويل من الإدارة'}
                        </p>
                        {order.rejectionReason ? (
                          <p className="mt-1.5 flex items-start gap-1.5 rounded-lg bg-red-50 border border-red-200 p-2 text-red-800">
                            <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                            <span>سبب الرفض: {order.rejectionReason}</span>
                          </p>
                        ) : null}
                        {order.trackingInfo.trackingNumber ? (
                          <p className="text-ink-primary font-medium" dir="ltr">
                            {order.trackingInfo.carrier}: {order.trackingInfo.trackingNumber}
                          </p>
                        ) : null}
                      </div>
                    </div>

                    <div>
                      <h3 className="font-semibold text-ink-primary mb-3">الخط الزمني للطلب</h3>
                      <ol className="space-y-3 border-s border-border-hairline ps-4">
                        {order.statusTimeline.map((ev, idx) => (
                          <li key={`${ev.toStatus}-${idx}`} className="relative">
                            <span className="absolute -start-[21px] top-1 h-2.5 w-2.5 rounded-full bg-apex-gold" />
                            <p className="font-semibold text-ink-primary">
                              {STATUS_BADGE[ev.toStatus]?.label ?? ev.toStatus}
                            </p>
                            {ev.note ? <p className="text-ink-secondary">{ev.note}</p> : null}
                            <p className="text-[11px] text-ink-muted">
                              {new Date(ev.timestamp).toLocaleString('ar-EG')}
                            </p>
                          </li>
                        ))}
                      </ol>
                    </div>
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
