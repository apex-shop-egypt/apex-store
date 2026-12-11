import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Bell, ShoppingBag, User } from 'lucide-react';
import { motion } from 'motion/react';
import { ApexLogoMark } from '@/components/common/ApexLogoMark';
import { useAuthPreview } from '@/contexts/AuthPreviewContext';
import { useCart } from '@/contexts/CartContext';
import { cn } from '@/utils/cn';

const DESKTOP_LINKS = [
  { to: '/', label: 'الرئيسية', end: true },
  { to: '/shop', label: 'المتجر', end: false },
  { to: '/policies/about', label: 'قصتنا', end: false },
  { to: '/policies/faq', label: 'الأسئلة', end: false },
];

export function FloatingPillNavbar() {
  const { user, unreadNotificationsCount } = useAuthPreview();
  const { itemCount, openDrawer } = useCart();
  const [badgePulseKey, setBadgePulseKey] = useState(0);

  useEffect(() => {
    if (itemCount > 0) {
      setBadgePulseKey((k) => k + 1);
    }
  }, [itemCount]);

  return (
    <header className="fixed top-[max(14px,env(safe-area-inset-top))] inset-x-0 z-50 flex justify-center px-3 pointer-events-none">
      {/* Faithful to Skill Section 7.1 & 12.3:
          Desktop = Brand + Anchor Links + Bag(badge) + Shop Pill
          Mobile  = Streamlined Brand + Bag(badge) + Shop Pill (NO hamburger menu) */}
      <nav
        aria-label="التنقل الرئيسي"
        className="pill-nav-glass pointer-events-auto inline-flex max-w-full items-center gap-3 md:gap-5 rounded-full ps-4 pe-1.5 py-1.5 text-ink-primary"
      >
        <Link to="/" className="shrink-0 py-1" aria-label="APEX الصفحة الرئيسية">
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

        <div className="flex items-center gap-1.5 shrink-0">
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

          <Link
            to="/account"
            aria-label="حسابي"
            className="hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-full text-ink-primary transition-colors hover:bg-black/5"
          >
            <User className="h-4 w-4" />
          </Link>

          <button
            type="button"
            onClick={openDrawer}
            aria-label={`سلة المشتريات، ${itemCount} عناصر`}
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-full text-ink-primary transition-colors hover:bg-black/5 cursor-pointer"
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
            className="inline-flex min-h-9 items-center justify-center rounded-full bg-apex-obsidian px-4.5 py-1.5 text-xs sm:text-[13px] font-medium text-bg-commerce transition-all duration-150 hover:bg-apex-charcoal active:scale-[0.98]"
          >
            تسوّق
          </Link>
        </div>
      </nav>
    </header>
  );
}
