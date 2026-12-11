import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ApexLogoMark } from '@/components/common/ApexLogoMark';
import { useStoreCatalog } from '@/contexts/StoreCatalogContext';

export function EditorialFooter() {
  const { settings, isLiveCatalog } = useStoreCatalog();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleNewsletter = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="relative z-10 border-t border-border-hairline bg-bg-commerce pt-14 pb-10 text-ink-primary">
      <div className="mx-auto max-w-[1080px] px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-[1.8fr_1fr_1fr_1fr]">
          {/* Brand Column + Newsletter (from Apex_Store_Content.docx) */}
          <div className="space-y-4">
            <ApexLogoMark />
            <p className="max-w-sm text-xs sm:text-[13px] leading-relaxed text-ink-secondary">
              {settings.aboutShortAr}
            </p>

            <form onSubmit={handleNewsletter} className="pt-1 max-w-sm space-y-2">
              <p className="text-xs font-semibold text-ink-primary">اشترك في قائمتنا البريدية</p>
              <p className="text-[11px] text-ink-muted">
                اشترك لتحصل على العروض الخاصة، نصائح التغذية والتمرين، وأحدث التحديثات.
              </p>
              <div className="flex gap-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setSubscribed(false);
                  }}
                  placeholder="أدخل بريدك الإلكتروني"
                  className="min-w-0 flex-1 rounded-full border border-border-hairline bg-white px-4 py-2 text-xs text-ink-primary placeholder:text-ink-muted focus:border-apex-gold-deep focus:outline-none"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-full bg-apex-obsidian px-4 py-2 text-xs font-medium text-bg-commerce transition-colors hover:bg-apex-charcoal cursor-pointer"
                >
                  اشتراك
                </button>
              </div>
              {subscribed ? (
                <p className="text-[11px] text-emerald-700">
                  تم تسجيل بريدك للمعاينة — سيتم ربط القائمة البريدية بقاعدة البيانات في المرحلة 3.
                </p>
              ) : null}
            </form>
          </div>

          <div>
            <h3 className="mb-3 text-[11px] font-semibold tracking-[0.14em] text-ink-muted uppercase">
              المنتجات
            </h3>
            <ul className="space-y-2 text-[13px] text-ink-secondary">
              <li>
                <Link to="/products/apex-creatine-one-shot" className="hover:text-ink-primary">
                  Creatine One Shot
                </Link>
              </li>
              <li>
                <Link to="/products/nadure-liquid-drops" className="hover:text-ink-primary">
                  Nadure Drops
                </Link>
              </li>
              <li>
                <Link to="/shop?filter=bundles" className="hover:text-ink-primary">
                  الباندل (عروض التوفير)
                </Link>
              </li>
              <li>
                <Link to="/shop" className="hover:text-ink-primary">
                  جميع المنتجات
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-[11px] font-semibold tracking-[0.14em] text-ink-muted uppercase">
              السياسات
            </h3>
            <ul className="space-y-2 text-[13px] text-ink-secondary">
              <li>
                <Link to="/policies/privacy" className="hover:text-ink-primary">
                  سياسة الخصوصية
                </Link>
              </li>
              <li>
                <Link to="/policies/returns" className="hover:text-ink-primary">
                  سياسة الاسترجاع والاستبدال
                </Link>
              </li>
              <li>
                <Link to="/policies/terms" className="hover:text-ink-primary">
                  الشروط والأحكام
                </Link>
              </li>
              <li>
                <Link to="/policies/shipping" className="hover:text-ink-primary">
                  سياسة الشحن
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-[11px] font-semibold tracking-[0.14em] text-ink-muted uppercase">
              عن APEX
            </h3>
            <ul className="space-y-2 text-[13px] text-ink-secondary">
              <li>
                <Link to="/policies/about" className="hover:text-ink-primary">
                  قصتنا
                </Link>
              </li>
              <li>
                <Link to="/policies/faq" className="hover:text-ink-primary">
                  الأسئلة الشائعة
                </Link>
              </li>
              <li>
                <Link to="/orders" className="hover:text-ink-primary">
                  تتبع طلباتي
                </Link>
              </li>
              <li>
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="text-xs font-medium text-ink-primary hover:underline"
                  dir="ltr"
                >
                  {settings.contactEmail}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-border-hairline pt-6 text-[11px] text-ink-muted">
          <p>
            © {new Date().getFullYear()} APEX Egypt. جميع الحقوق محفوظة — الأسعار بالجنيه المصري.
          </p>
          {!isLiveCatalog ? (
            <span className="rounded-full border border-border-hairline bg-white px-3 py-0.5 text-[10px] text-ink-secondary">
              وضع معاينة الواجهة (بانتظار مفتاح Firebase API في .env.local)
            </span>
          ) : null}
        </div>
      </div>
    </footer>
  );
}
