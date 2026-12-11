import { Outlet } from 'react-router-dom';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { EditorialFooter } from '@/components/layout/EditorialFooter';
import { FloatingPillNavbar } from '@/components/layout/FloatingPillNavbar';

export function StorefrontLayout() {
  return (
    <div className="min-h-dvh flex flex-col bg-bg-commerce text-ink-primary">
      <FloatingPillNavbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <EditorialFooter />
      <CartDrawer />
    </div>
  );
}
