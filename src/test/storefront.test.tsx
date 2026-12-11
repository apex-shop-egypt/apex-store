import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AppRoutes } from '@/app/AppRoutes';
import { AppProviders } from '@/app/providers';
import { resolveCatalogMediaUrl } from '@/services/cloudflare/ordersApi';

function renderStorefront(route: string) {
  return render(
    <AppProviders>
      <MemoryRouter initialEntries={[route]}>
        <AppRoutes />
      </MemoryRouter>
    </AppProviders>,
  );
}

describe('APEX Storefront Phase 2 Journeys', () => {
  it('renders Homepage with Arabic RTL, 3-step ritual, products in EGP, and official email', () => {
    renderStorefront('/');
    expect(document.documentElement.lang).toBe('ar');
    expect(document.documentElement.dir).toBe('rtl');
    expect(screen.getAllByText(/APEX Creatine/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/400 ج\.م/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/600 ج\.م/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/250 ج\.م/).length).toBeGreaterThan(0);
    expect(screen.getAllByText('apex.shop.egypt@gmail.com').length).toBeGreaterThan(0);
    // Lab Report inline open card (#87260211890)
    expect(screen.getAllByText(/87260211890/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/100%/).length).toBeGreaterThan(0);
  });

  it('supports shop filtering and product details page with open Lab Report for Creatine', () => {
    const shopView = renderStorefront('/shop');
    expect(screen.getByRole('heading', { name: /متجر المنتجات والباقات/i })).toBeInTheDocument();
    const searchInput = screen.getByPlaceholderText(/ابحث عن منتج/i);
    fireEvent.change(searchInput, { target: { value: 'Nadure' } });
    expect(screen.getAllByText(/Nadure Drops/i).length).toBeGreaterThan(0);
    shopView.unmount();

    const detailView = renderStorefront('/products/nadure-liquid-drops');
    expect(screen.getByText(/أبرز الفوائد/i)).toBeInTheDocument();
    expect(screen.getByText(/طريقة الاستخدام/i)).toBeInTheDocument();
    detailView.unmount();

    const creatineView = renderStorefront('/products/apex-creatine-one-shot');
    expect(screen.getAllByText(/Alfa Food/i).length).toBeGreaterThan(0);
    creatineView.unmount();
  });

  it('adds item to cart, computes Beni Suef 30/55 vs 80 EGP shipping, and toggles COD vs INSTAPAY/WALLET', () => {
    window.localStorage.clear();
    const shopView = renderStorefront('/shop');
    const addButtons = screen.getAllByRole('button', { name: /أضف للسلة/i });
    fireEvent.click(addButtons[0]);
    shopView.unmount();

    const checkoutView = renderStorefront('/checkout');
    // Default is INSTAPAY -> shows 01023008628 ONLY, hides 01094833047
    expect(screen.getByText('01023008628')).toBeInTheDocument();
    expect(screen.queryByText('01094833047')).not.toBeInTheDocument();

    // Switch to WALLET -> shows BOTH 01023008628 and 01094833047
    fireEvent.click(screen.getByRole('button', { name: /محفظة إلكترونية/i }));
    expect(screen.getByText('01023008628')).toBeInTheDocument();
    expect(screen.getByText('01094833047')).toBeInTheDocument();

    // Select Beni Suef governorate -> updates shipping between West (30 EGP) and East (55 EGP)
    const govSelect = screen.getByLabelText('المحافظة');
    fireEvent.change(govSelect, { target: { value: 'بني سويف' } });
    expect(screen.getByRole('button', { name: /بني سويف غرب/i })).toBeInTheDocument();
    expect(screen.getAllByText(/30 ج\.م/).length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole('button', { name: /بني سويف شرق/i }));
    expect(screen.getAllByText(/55 ج\.م/).length).toBeGreaterThan(0);

    // Switch to COD -> hides screenshot uploader and sender phone input cleanly
    fireEvent.click(screen.getByRole('button', { name: /الدفع عند الاستلام/i }));
    expect(screen.queryByLabelText(/رقم الهاتف المحوّل منه/i)).not.toBeInTheDocument();
    expect(screen.getByText(/لا يلزم تحويل أي مبلغ أو رفع صورة إيصال الآن/i)).toBeInTheDocument();
    checkoutView.unmount();
  });

  it('renders customer account and orders timeline with payment type badge and in-app notification inbox cleanly', () => {
    const acc = renderStorefront('/account');
    expect(screen.getByRole('heading', { name: /حسابي والعناوين/i })).toBeInTheDocument();
    acc.unmount();

    const ord = renderStorefront('/orders');
    expect(screen.getByText('APX-2026-10001')).toBeInTheDocument();
    expect(screen.getAllByText(/دفع إلكتروني/i).length).toBeGreaterThan(0);
    // In-App Notification Inbox starts with 1 unread notification in preview fixture and marks all read cleanly
    expect(screen.getByText(/صندوق الإشعارات/i)).toBeInTheDocument();
    expect(screen.getByText(/1 جديد/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /تحديد الكل كمقروء/i }));
    expect(screen.queryByText(/1 جديد/i)).not.toBeInTheDocument();
    ord.unmount();
  });

  it('renders strong opening hero hook, interactive campaign switcher, lookbook filters, and Spam folder guidance', () => {
    const home = renderStorefront('/');
    expect(screen.getByRole('heading', { name: /طاقتك الصافية/i })).toBeInTheDocument();
    expect(screen.getAllByText(/المجموعة الأساسية/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Nadure Drops/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/باكدج الشهر الكامل/i).length).toBeGreaterThan(0);

    // Hero slide switcher switches cleanly to Nadure highlight
    fireEvent.click(screen.getByRole('button', { name: /^Nadure$/i }));
    expect(screen.getByText(/قطرة تحلية بلا سعرات أو مرارة/i)).toBeInTheDocument();

    // Doubled 8-photo Campaign Lookbook + filters work
    expect(screen.getByRole('button', { name: /كل الحملة \(8\)/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Nadure Drops \(4\)/i }));
    expect(screen.getByText(/قهوتك المثلجة بطعم السكر بلا سعرات/i)).toBeInTheDocument();

    // Header exposes clear Profile CTA and opens/closes Mobile Sidebar drawer
    expect(screen.getByRole('link', { name: /حسابي/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /فتح القائمة الجانبية/i }));
    expect(screen.getByRole('dialog', { name: /القائمة الجانبية للمتجر/i })).toBeInTheDocument();
    expect(screen.getByText(/طلباتي وتتبّع الشحن/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /إغلاق القائمة الجانبية/i }));
    home.unmount();

    const auth = renderStorefront('/auth/register');
    expect(screen.getByText(/الرسائل غير المرغوب فيها \(Spam\)/i)).toBeInTheDocument();
    expect(screen.getByText(/القائمة الجانبية/i)).toBeInTheDocument();
    auth.unmount();
  });

  it('resolves catalog proxy image URLs and Google Drive URLs cleanly alongside static campaign assets', () => {
    expect(resolveCatalogMediaUrl('/campaign/hero-creatine-clean-luxury.jpg')).toBe(
      '/campaign/hero-creatine-clean-luxury.jpg',
    );
    expect(resolveCatalogMediaUrl('/api/v1/media/file123456')).toMatch(
      /\/api\/v1\/media\/file123456$/,
    );
    expect(resolveCatalogMediaUrl('https://drive.google.com/file/d/abcDEF123456/view')).toMatch(
      /\/api\/v1\/media\/abcDEF123456$/,
    );
  });
});
