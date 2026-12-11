import { Route, Routes } from 'react-router-dom';
import { StorefrontLayout } from '@/components/layout/StorefrontLayout';
import { AccountPage } from '@/pages/account/AccountPage';
import { AuthPage } from '@/pages/auth/AuthPage';
import { CartPage } from '@/pages/cart/CartPage';
import { CheckoutPage } from '@/pages/checkout/CheckoutPage';
import { HomePage } from '@/pages/home/HomePage';
import { NotFoundPage } from '@/pages/home/NotFoundPage';
import { OrdersPage } from '@/pages/orders/OrdersPage';
import { PolicyPage } from '@/pages/policies/PolicyPage';
import { ProductDetailsPage } from '@/pages/product-details/ProductDetailsPage';
import { ShopPage } from '@/pages/shop/ShopPage';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<StorefrontLayout />}>
        <Route index element={<HomePage />} />
        <Route path="/shop" element={<ShopPage />} />
        <Route path="/products/:slug" element={<ProductDetailsPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/account" element={<AccountPage />} />
        <Route path="/orders" element={<OrdersPage />} />
        <Route path="/auth/login" element={<AuthPage mode="login" />} />
        <Route path="/auth/register" element={<AuthPage mode="register" />} />
        <Route path="/auth/reset-password" element={<AuthPage mode="reset-password" />} />
        <Route path="/policies/about" element={<PolicyPage slug="about" />} />
        <Route path="/policies/faq" element={<PolicyPage slug="faq" />} />
        <Route path="/policies/shipping" element={<PolicyPage slug="shipping" />} />
        <Route path="/policies/returns" element={<PolicyPage slug="returns" />} />
        <Route path="/policies/privacy" element={<PolicyPage slug="privacy" />} />
        <Route path="/policies/terms" element={<PolicyPage slug="terms" />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
