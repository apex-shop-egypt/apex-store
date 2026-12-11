import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  Award,
  Bell,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  HelpCircle,
  Home,
  LogIn,
  Menu,
  Package,
  ShieldAlert,
  ShoppingBag,
  Sparkles,
  Store,
  Truck,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { ApexLogoMark } from '@/components/common/ApexLogoMark';
import { useAuthPreview } from '@/contexts/AuthPreviewContext';
import { useCart } from '@/contexts/CartContext';
import { cn } from '@/utils/cn';

const DESKTOP_LINKS = [
  { to: '/', label: 'الرئيسية', end: true },
  { to: '/shop', label: 'المتجر', end: false },
  { to: '/orders', label: 'طلباتي', end: false },
  { to: '/policies/about', label: 'قصتنا', end: false },
  { to: '/policies/faq', label: 'الأسئلة', end: false },
];

const SIDEBAR_NAV_LINKS = [
  { to: '/', label: 'الرئيسية', sublabel: 'الواجهة واستكشاف العلامة', icon: Home },
  { to: '/shop', label: 'المتجر الكامل', sublabel: 'كل منتجات APEX والأسعار', icon: Store },
  {
    to: '/shop?filter=bundles',
    label: 'عروض التوفير والباقات',
    sublabel: 'باكدج الشهر الكامل بأفضل سعر',
    icon: Sparkles,
  },
  {
    to: '/orders',
    label: 'طلباتي وتتبّع الشحن',
    sublabel: 'متابعة حالة الطلبات والفواتير',
    icon: Package,
  },
  {
    to: '/#creatine-lab-report',
    label: 'الشهادة والتقرير المخبري',
    sublabel: 'تقرير الفحص المعتمد #87260211890',
    icon: Award,
  },
  {
    to: '/policies/about',
    label: 'قصتنا ورؤية APEX',
    sublabel: 'لماذا أنشأنا APEX؟',
    icon: BookOpen,
  },
  {
    to: '/policies/shipping',
    label: 'سياسة الشحن والاسترجاع',
    sublabel: 'بني سويف والمحافظات',
    icon: Truck,
  },
  {
    to: '/policies/faq',
    label: 'الأسئلة الشائعة',
    sublabel: 'إجابات الجرعات والاستخدام',
    icon: HelpCircle,
  },
];

export function FloatingPillNavbar() {
  const { user, unreadNotificationsCount } = useAuthPreview();
  const { itemCount, openDrawer } = useCart();
  const location = useLocation();
  const [badgePulseKey, setBadgePulseKey] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (itemCount > 0) {
      setBadgePulseKey((k) => k + 1);
    }
  }, [itemCount]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname, location.search, location.hash]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const profileFirstName = user?.name?.trim()?.split(/\s+/)[0] || '';

  return (
    <>
      <header className="fixed top-[max(12px,env(safe-area-inset-top))] inset-x-0 z-50 flex justify-center px-2.5 sm:px-4 pointer-events-none">
        <nav
          aria-label="التنقل الرئيسي"
          className="pill-nav-glass pointer-events-auto inline-flex max-w-full items-center gap-1.5 sm:gap-3 md:gap-5 rounded-full px-2 sm:ps-4 sm:pe-1.5 py-1.5 text-ink-primary"
        >
          {/* Mobile Sidebar Drawer Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="فتح القائمة الجانبية"
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-full border border-border-hairline bg-bg-surface/90 text-ink-primary transition-colors hover:bg-white cursor-pointer"
          >
            <Menu className="h-4 w-4" />
          </button>

          <Link to="/" className="shrink-0 px-1 py-1" aria-label="APEX الصفحة الرئيسية">
            <ApexLogoMark />
          </Link>

          <ul className="hidden md:flex items-center gap-4 text-[13px] font-medium">
            {DESKTOP_LINKS.map((link) => (
              <li key={link.to}>
                <NavLink
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) =>
                    cn(
                      'transition-colors px-1 py-1',
                      isActive
                        ? 'text-ink-primary font-semibold'
                        : 'text-ink-secondary hover:text-ink-primary',
                    )
                  }
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            {user ? (
              <Link
                to="/orders#notifications"
                aria-label={`الإشعارات، ${unreadNotificationsCount} غير مقروءة`}
                className="relative inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full text-ink-primary transition-colors hover:bg-black/5"
              >
                <Bell className="h-4 w-4" />
                {unreadNotificationsCount > 0 ? (
                  <span className="absolute -top-0.5 -end-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-apex-gold px-1 text-[10px] font-semibold text-white">
                    {unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount}
                  </span>
                ) : null}
              </Link>
            ) : null}

            {/* Always visible Profile / Account pill (on Mobile AND Desktop) */}
            <Link
              to={user ? '/account' : '/auth'}
              aria-label={user ? 'حسابي' : 'تسجيل الدخول وحسابي'}
              className={cn(
                'inline-flex h-8.5 sm:h-9 items-center gap-1.5 rounded-full px-2.5 sm:px-3 text-[11px] sm:text-xs font-medium transition-colors',
                user
                  ? 'border border-emerald-200 bg-emerald-50/90 text-emerald-950 hover:bg-emerald-100'
                  : 'border border-border-hairline bg-bg-surface/90 text-ink-primary hover:bg-white',
              )}
            >
              <User className="h-3.5 w-3.5 shrink-0" />
              <span className="whitespace-nowrap">
                {user ? profileFirstName || 'حسابي' : 'حسابي'}
              </span>
            </Link>

            <button
              type="button"
              onClick={openDrawer}
              aria-label={`سلة المشتريات، ${itemCount} عناصر`}
              className="relative inline-flex h-8.5 w-8.5 sm:h-9 sm:w-9 items-center justify-center rounded-full text-ink-primary transition-colors hover:bg-black/5 cursor-pointer"
            >
              <ShoppingBag className="h-4 w-4" />
              <motion.span
                key={badgePulseKey}
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.22 }}
                className="absolute top-0.5 end-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-ink-primary px-1 text-[10px] font-semibold text-white"
              >
                {itemCount}
              </motion.span>
            </button>

            <Link
              to="/shop"
              className="inline-flex min-h-8.5 sm:min-h-9 items-center justify-center rounded-full bg-apex-obsidian px-3.5 sm:px-4.5 py-1.5 text-xs sm:text-[13px] font-medium text-bg-commerce transition-all duration-150 hover:bg-apex-charcoal active:scale-[0.98]"
            >
              تسوّق
            </Link>
          </div>
        </nav>
      </header>

      {/* Mobile Slide-Over Sidebar Drawer (RTL right side) */}
      <AnimatePresence>
        {mobileMenuOpen ? (
          <div
            className="fixed inset-0 z-[60] md:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="القائمة الجانبية للمتجر"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            />

            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 36 }}
              className="fixed inset-y-0 start-0 flex w-[86vw] max-w-[340px] flex-col bg-bg-commerce border-e border-border-hairline shadow-2xl"
            >
              {/* Drawer Header */}
              <div className="flex items-center justify-between border-b border-border-hairline px-5 py-4 bg-bg-surface">
                <Link to="/" onClick={() => setMobileMenuOpen(false)} aria-label="APEX الرئيسية">
                  <ApexLogoMark />
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="إغلاق القائمة الجانبية"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border-hairline bg-white text-ink-primary hover:bg-bg-card cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Scrollable Drawer Body */}
              <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
                {/* Profile Summary / Quick Login Card */}
                <div className="rounded-[20px] border border-border-hairline bg-bg-surface p-4 space-y-3">
                  {user ? (
                    <>
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-apex-obsidian text-apex-gold font-semibold text-sm">
                          {(user.name || user.email || 'A').trim().charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-ink-primary">
                            {user.name || 'عميل APEX'}
                          </p>
                          <p className="truncate text-[11px] text-ink-muted" dir="ltr">
                            {user.email}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 text-[11px]">
                        {user.emailVerified ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 font-medium text-emerald-900">
                            <CheckCircle2 className="h-3 w-3" /> البريد موثق وجاهز للطلب
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 font-medium text-amber-900">
                            <ShieldAlert className="h-3 w-3" /> بانتظار تأكيد البريد الإلكتروني
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <Link
                          to="/account"
                          onClick={() => setMobileMenuOpen(false)}
                          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-apex-obsidian px-3 py-2 text-xs font-semibold text-bg-commerce"
                        >
                          <User className="h-3.5 w-3.5 text-apex-gold" />
                          <span>ملفي الشخصي</span>
                        </Link>
                        <Link
                          to="/orders"
                          onClick={() => setMobileMenuOpen(false)}
                          className="inline-flex items-center justify-center gap-1.5 rounded-full border border-border-hairline bg-white px-3 py-2 text-xs font-semibold text-ink-primary"
                        >
                          <Package className="h-3.5 w-3.5" />
                          <span>طلباتي</span>
                        </Link>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-creatine-tint text-apex-gold-deep">
                          <User className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-ink-primary">حسابك في APEX</p>
                          <p className="text-[11px] text-ink-secondary">
                            سجّل الدخول لمتابعة طلباتك وعناوين الشحن.
                          </p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <Link
                          to="/auth"
                          onClick={() => setMobileMenuOpen(false)}
                          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-apex-obsidian px-3 py-2 text-xs font-semibold text-bg-commerce"
                        >
                          <LogIn className="h-3.5 w-3.5 text-apex-gold" />
                          <span>دخول</span>
                        </Link>
                        <Link
                          to="/auth?mode=register"
                          onClick={() => setMobileMenuOpen(false)}
                          className="inline-flex items-center justify-center gap-1.5 rounded-full border border-border-hairline bg-white px-3 py-2 text-xs font-semibold text-ink-primary"
                        >
                          <UserPlus className="h-3.5 w-3.5" />
                          <span>حساب جديد</span>
                        </Link>
                      </div>
                    </>
                  )}
                </div>

                {/* Main Navigation Items */}
                <div className="space-y-1.5">
                  <p className="px-2 text-[10px] font-semibold tracking-wider text-ink-muted uppercase">
                    تصفح المتجر
                  </p>
                  {SIDEBAR_NAV_LINKS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.to}
                        to={item.to}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center gap-3 rounded-2xl border border-transparent px-3 py-2.5 transition-colors hover:border-border-hairline hover:bg-bg-surface"
                      >
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-bg-card text-ink-primary">
                          <Icon className="h-4 w-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-ink-primary">{item.label}</p>
                          <p className="truncate text-[11px] text-ink-muted">{item.sublabel}</p>
                        </div>
                        <ChevronLeft className="h-4 w-4 text-ink-muted shrink-0" />
                      </Link>
                    );
                  })}
                </div>
              </div>

              {/* Drawer Footer */}
              <div className="border-t border-border-hairline bg-bg-surface p-4 space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openDrawer();
                  }}
                  className="flex w-full items-center justify-between rounded-full bg-apex-obsidian px-5 py-3 text-xs font-semibold text-bg-commerce cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2">
                    <ShoppingBag className="h-4 w-4 text-apex-gold" />
                    <span>فتح سلة المشتريات</span>
                  </span>
                  <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px]">
                    {itemCount} عناصر
                  </span>
                </button>
                <p className="text-center text-[11px] text-ink-muted" dir="ltr">
                  apex.shop.egypt@gmail.com
                </p>
              </div>
            </motion.aside>
          </div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
