import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, Mail, ShoppingBag, Sparkles, Truck } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { HeroScrollyStage } from '@/components/home/HeroScrollyStage';
import { LabReportShowcase } from '@/components/product/LabReportShowcase';
import { OfferBundleCard, ProductCard } from '@/components/product/ProductCard';
import { useCart } from '@/contexts/CartContext';
import { useStoreCatalog } from '@/contexts/StoreCatalogContext';
import { DEV_FAQS, DEV_TESTIMONIALS } from '@/data/devFixtures';
import { formatEgp } from '@/utils/currency';
import { cn } from '@/utils/cn';

const RITUAL_STEPS = [
  {
    num: '01',
    title: 'افتح الكيس اليومي',
    desc: 'كيس واحد (5 جم كرياتين صافي) في أي وقت دون سكوب أو تحضير مسبق.',
  },
  {
    num: '02',
    title: 'أضف قطرتين Nadure',
    desc: 'تحلية طبيعية المذاق لمشروباتك الساخنة والباردة بدون سعرات أو مرارة.',
  },
  {
    num: '03',
    title: 'توصيل مرن لكل المحافظات',
    desc: 'شحن لبني سويف (غرب 30 ج.م · شرق 55 ج.م) وباقي المحافظات 80 ج.م مع إمكانية الدفع عند الاستلام.',
  },
];

const LOOKBOOK_CARDS = [
  {
    id: 'lb-1',
    image: '/campaign/prod-creatine-lifestyle.png',
    eyebrow: 'في الجيم والتمرين',
    title: 'جرعتك في جيبك قبل كل تمرين',
    caption: 'أكياس محكمة الغلق سهلة الحمل في الجيب أو شنطة التمرين دون فوضى.',
    ctaLabel: 'اطلب Creatine',
    to: '/products/apex-creatine-one-shot',
  },
  {
    id: 'lb-2',
    image: '/campaign/story-nadure-splash.png',
    eyebrow: 'نقاء التحلية',
    title: 'قطرة واحدة تكفي كوباً كاملاً',
    caption: 'حلاوة نقية من السكرالوز السائل بدون مرارة أو سعرات حرارية إضافية.',
    ctaLabel: 'اطلب Nadure',
    to: '/products/nadure-liquid-drops',
  },
  {
    id: 'lb-3',
    image: '/campaign/story-lifestyle-ritual.png',
    eyebrow: 'الروتين المتكامل',
    title: 'قهوة الصباح + كرياتين التمرين',
    caption: 'ثنائي يومي ذكي مصمم للحفاظ على أدائك ونظامك الغذائي بأبسط شكل.',
    ctaLabel: 'تصفح المتجر',
    to: '/shop',
  },
];

export function HomePage() {
  const { addProduct } = useCart();
  const { categories, products, offers, settings } = useStoreCatalog();
  const [openFaqId, setOpenFaqId] = useState<string>(DEV_FAQS[0]?.id ?? '');
  const [creatineImgIdx, setCreatineImgIdx] = useState(0);
  const [nadureImgIdx, setNadureImgIdx] = useState(0);

  const creatineProduct =
    products.find((p) => p.productId === 'prod-creatine-oneshot' || p.slug.includes('creatine')) ??
    products[0];
  const nadureProduct =
    products.find((p) => p.productId === 'prod-nadure-drops' || p.slug.includes('nadure')) ??
    products[1];
  const primaryOffer = offers[0];

  return (
    <div>
      {/* 1. Full-Bleed 4-Scene Studio Cinema Scrubber (Beats 1-5) */}
      <HeroScrollyStage />

      {/* 2. Feathered Curtain Transition into Calm Alabaster Commerce */}
      <div id="showcase-commerce" className="commerce-curtain bg-bg-commerce pb-20">
        <div className="mx-auto max-w-[1080px] px-5 sm:px-8 space-y-24">
          {/* Editorial Spotlight #1: APEX Creatine One Shot + Interactive Angle Switcher + 3-Step Ritual */}
          {creatineProduct ? (
            <section aria-label="عرض منتج APEX Creatine One Shot" className="pt-4">
              <div className="grid grid-cols-1 md:grid-cols-[0.95fr_1.05fr] gap-8 lg:gap-14 items-center">
                <div className="space-y-3">
                  <div className="aspect-[4/4.2] overflow-hidden rounded-[22px] bg-bg-card shadow-[0_18px_48px_rgba(22,20,18,0.06)]">
                    <img
                      src={creatineProduct.images[creatineImgIdx]?.url}
                      alt={creatineProduct.images[creatineImgIdx]?.altAr ?? creatineProduct.nameAr}
                      className="h-full w-full object-cover transition-all duration-500"
                    />
                  </div>
                  <div className="flex gap-2.5">
                    {creatineProduct.images.slice(0, 3).map((img, idx) => (
                      <button
                        key={img.fileId}
                        type="button"
                        aria-label={`عرض زاوية ${idx + 1} لمنتج كرياتين`}
                        onClick={() => setCreatineImgIdx(idx)}
                        className={cn(
                          'h-16 w-16 overflow-hidden rounded-xl border-2 transition-all cursor-pointer',
                          idx === creatineImgIdx
                            ? 'border-apex-obsidian opacity-100'
                            : 'border-transparent opacity-60 hover:opacity-100',
                        )}
                      >
                        <img src={img.url} alt="" className="h-full w-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-5">
                  <span className="inline-flex rounded-full bg-creatine-tint px-3 py-1 text-[11px] font-medium text-apex-gold-deep">
                    الأكثر مبيعاً · مكملات الأداء
                  </span>
                  <h2 className="text-3xl sm:text-4xl text-ink-primary">
                    <span className="font-semibold">{creatineProduct.titleBoldPart}</span>{' '}
                    <span className="font-light text-ink-secondary">
                      {creatineProduct.titleLightPart}
                    </span>
                  </h2>
                  <p className="text-sm leading-relaxed text-ink-secondary">
                    {creatineProduct.descriptionAr}
                  </p>

                  <div className="flex items-baseline gap-3">
                    <span className="text-2xl font-semibold text-ink-primary">
                      {formatEgp(creatineProduct.priceEgp)}
                    </span>
                    <span className="text-xs text-ink-muted">{creatineProduct.unitLabelAr}</span>
                  </div>

                  <dl className="space-y-3 border-t border-border-hairline pt-4 text-xs sm:text-[13px]">
                    {creatineProduct.specs.map((row) => (
                      <div key={row.keyLabel} className="grid grid-cols-[120px_1fr] gap-4">
                        <dt className="font-medium text-ink-muted">{row.keyLabel}</dt>
                        <dd className="text-ink-primary">{row.valueText}</dd>
                      </div>
                    ))}
                  </dl>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => addProduct(creatineProduct.productId, 1)}
                      className="inline-flex items-center gap-2 rounded-full bg-apex-obsidian px-7 py-3 text-xs sm:text-sm font-semibold text-bg-commerce transition-all duration-150 hover:bg-apex-charcoal active:scale-[0.98] cursor-pointer"
                    >
                      <ShoppingBag className="h-4 w-4 text-apex-gold" />
                      <span>أضف للسلة</span>
                    </button>
                    <Link
                      to={`/products/${creatineProduct.slug}`}
                      className="rounded-full border border-border-hairline bg-bg-surface px-5 py-3 text-xs sm:text-sm font-medium text-ink-primary hover:bg-white"
                    >
                      عرض كل الصور والتفاصيل
                    </Link>
                  </div>
                </div>
              </div>

              {/* 3-Step Usage Ritual Strip with Top Hairline Dividers */}
              <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
                {RITUAL_STEPS.map((step) => (
                  <div key={step.num} className="border-t border-border-hairline pt-4">
                    <span className="text-[11px] font-medium text-ink-muted font-sans">
                      {step.num}
                    </span>
                    <h3 className="mt-2 text-[15px] font-semibold text-ink-primary">
                      {step.title}
                    </h3>
                    <p className="mt-1.5 text-xs sm:text-[13px] leading-relaxed text-ink-secondary">
                      {step.desc}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {/* Certified Lab Test Report Showcase — Already Open & Ready */}
          <LabReportShowcase compact />

          {/* Editorial Spotlight #2 (Reversed Horizontal Layout): Nadure Drops */}
          {nadureProduct ? (
            <section
              aria-label="عرض منتج Nadure Drops"
              className="rounded-[28px] border border-border-hairline bg-bg-surface p-6 sm:p-10"
            >
              <div className="grid grid-cols-1 md:grid-cols-[1.05fr_0.95fr] gap-8 lg:gap-14 items-center">
                <div className="space-y-5 order-2 md:order-1">
                  <div className="flex flex-wrap gap-2">
                    <span className="rounded-full bg-nadure-tint px-3 py-1 text-[11px] font-medium text-nadure-plum">
                      300 قطرة مركّزة
                    </span>
                    <span className="rounded-full bg-bg-card px-3 py-1 text-[11px] font-medium text-ink-secondary">
                      مناسب للكيتو والتنشيف
                    </span>
                    <span className="rounded-full bg-bg-card px-3 py-1 text-[11px] font-medium text-ink-secondary">
                      بدون مرارة
                    </span>
                  </div>

                  <h2 className="text-3xl sm:text-4xl text-ink-primary">
                    <span className="font-semibold">{nadureProduct.titleBoldPart}</span>{' '}
                    <span className="font-light text-ink-secondary">
                      {nadureProduct.titleLightPart}
                    </span>
                  </h2>
                  <p className="text-sm leading-relaxed text-ink-secondary">
                    {nadureProduct.descriptionAr}
                  </p>

                  <div className="flex items-baseline gap-3">
                    <span className="text-2xl font-semibold text-ink-primary">
                      {formatEgp(nadureProduct.priceEgp)}
                    </span>
                    <span className="text-xs text-ink-muted">{nadureProduct.unitLabelAr}</span>
                  </div>

                  <dl className="space-y-3 border-t border-border-hairline pt-4 text-xs sm:text-[13px]">
                    {nadureProduct.specs.map((row) => (
                      <div key={row.keyLabel} className="grid grid-cols-[120px_1fr] gap-4">
                        <dt className="font-medium text-ink-muted">{row.keyLabel}</dt>
                        <dd className="text-ink-primary">{row.valueText}</dd>
                      </div>
                    ))}
                  </dl>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => addProduct(nadureProduct.productId, 1)}
                      className="inline-flex items-center gap-2 rounded-full bg-apex-obsidian px-7 py-3 text-xs sm:text-sm font-semibold text-bg-commerce transition-all duration-150 hover:bg-apex-charcoal active:scale-[0.98] cursor-pointer"
                    >
                      <ShoppingBag className="h-4 w-4 text-apex-gold" />
                      <span>أضف للسلة</span>
                    </button>
                    <Link
                      to={`/products/${nadureProduct.slug}`}
                      className="rounded-full border border-border-hairline bg-bg-commerce px-5 py-3 text-xs sm:text-sm font-medium text-ink-primary hover:bg-white"
                    >
                      استكشف تفاصيل Nadure
                    </Link>
                  </div>
                </div>

                <div className="space-y-3 order-1 md:order-2">
                  <div className="aspect-[4/4.2] overflow-hidden rounded-[22px] bg-bg-card shadow-[0_18px_48px_rgba(22,20,18,0.06)]">
                    <img
                      src={nadureProduct.images[nadureImgIdx]?.url}
                      alt={nadureProduct.images[nadureImgIdx]?.altAr ?? nadureProduct.nameAr}
                      className="h-full w-full object-cover transition-all duration-500"
                    />
                  </div>
                  <div className="flex gap-2.5">
                    {nadureProduct.images.slice(0, 3).map((img, idx) => (
                      <button
                        key={img.fileId}
                        type="button"
                        aria-label={`عرض زاوية ${idx + 1} لمنتج ناديور`}
                        onClick={() => setNadureImgIdx(idx)}
                        className={cn(
                          'h-16 w-16 overflow-hidden rounded-xl border-2 transition-all cursor-pointer',
                          idx === nadureImgIdx
                            ? 'border-nadure-plum opacity-100'
                            : 'border-transparent opacity-60 hover:opacity-100',
                        )}
                      >
                        <img src={img.url} alt="" className="h-full w-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          ) : null}

          {/* 3. VIP Dual-Box Basalt Bundle Offer */}
          {primaryOffer ? (
            <section aria-label="العروض الخاصة والباقات" className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="eyebrow-rule text-[11px] font-medium text-ink-muted uppercase">
                    SPECIAL OFFER
                  </p>
                  <h2 className="mt-1.5 text-2xl sm:text-3xl text-ink-primary">
                    <span className="font-semibold">عروض التوفير</span>{' '}
                    <span className="font-light text-ink-secondary">وباقات APEX.</span>
                  </h2>
                </div>
                <Link
                  to="/shop?filter=bundles"
                  className="text-xs font-medium text-ink-primary underline underline-offset-4"
                >
                  عرض كل الباقات
                </Link>
              </div>
              <OfferBundleCard offer={primaryOffer} />
            </section>
          ) : null}

          {/* 4. Campaign Lookbook Bento Gallery (3 Lifestyle Angles) */}
          <section aria-label="حملة الروتين اليومي" className="space-y-6">
            <div>
              <p className="eyebrow-rule text-[11px] font-medium text-ink-muted uppercase">
                CAMPAIGN LOOKBOOK
              </p>
              <h2 className="mt-1.5 text-2xl sm:text-3xl text-ink-primary">
                <span className="font-semibold">حملة APEX</span>{' '}
                <span className="font-light text-ink-secondary">في كل لحظة من يومك.</span>
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {LOOKBOOK_CARDS.map((card) => (
                <article
                  key={card.id}
                  className="group overflow-hidden rounded-[22px] border border-border-hairline bg-bg-surface flex flex-col"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-bg-card">
                    <img
                      src={card.image}
                      alt={card.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-medium text-apex-gold-deep">{card.eyebrow}</p>
                      <h3 className="mt-1 text-base font-semibold text-ink-primary">
                        {card.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                        {card.caption}
                      </p>
                    </div>
                    <Link
                      to={card.to}
                      className="text-xs font-semibold text-ink-primary underline underline-offset-4"
                    >
                      {card.ctaLabel}
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* 5. Featured Products Grid */}
          <section aria-label="المنتجات المميزة" className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="eyebrow-rule text-[11px] font-medium text-ink-muted uppercase">
                  FEATURED PRODUCTS
                </p>
                <h2 className="mt-1.5 text-2xl sm:text-3xl text-ink-primary">
                  <span className="font-semibold">المنتجات</span>{' '}
                  <span className="font-light text-ink-secondary">المميزة.</span>
                </h2>
              </div>
              <Link
                to="/shop"
                className="text-xs font-medium text-ink-primary underline underline-offset-4"
              >
                فتح المتجر الكامل
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {products.map((product) => (
                <ProductCard key={product.productId} product={product} />
              ))}
            </div>
          </section>

          {/* 6. Product Categories */}
          <section aria-label="تصنيفات المنتجات" className="space-y-6">
            <div>
              <p className="eyebrow-rule text-[11px] font-medium text-ink-muted uppercase">
                CATEGORIES
              </p>
              <h2 className="mt-1.5 text-2xl sm:text-3xl text-ink-primary">
                <span className="font-semibold">تصفح حسب</span>{' '}
                <span className="font-light text-ink-secondary">التصنيف.</span>
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {categories.map((cat) => (
                <Link
                  key={cat.categoryId}
                  to={`/shop?category=${cat.slug}`}
                  className="group rounded-[20px] border border-border-hairline bg-bg-surface p-5 transition-all hover:border-ink-primary/25 hover:shadow-sm"
                >
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: cat.accentHex }}
                  />
                  <h3 className="mt-3 text-base font-semibold text-ink-primary">{cat.nameAr}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                    {cat.descriptionAr}
                  </p>
                </Link>
              ))}
            </div>
          </section>

          {/* 7. About the Brand ("قصتنا") */}
          <section
            aria-label="عن APEX"
            className="rounded-[24px] border border-border-hairline bg-bg-surface p-6 sm:p-10"
          >
            <div className="grid grid-cols-1 md:grid-cols-[0.85fr_1.15fr] gap-8 items-start">
              <div>
                <p className="eyebrow-rule text-[11px] font-medium text-ink-muted uppercase">
                  OUR STORY
                </p>
                <h2 className="mt-2 text-2xl sm:text-3xl text-ink-primary">
                  <span className="font-semibold">قصتنا</span>{' '}
                  <span className="font-light text-ink-secondary">في APEX.</span>
                </h2>
              </div>
              <div className="space-y-4 text-sm leading-loose text-ink-secondary">
                <p>{settings.aboutFullAr}</p>
                <Link
                  to="/policies/about"
                  className="inline-block text-xs font-semibold text-ink-primary underline underline-offset-4"
                >
                  اقرأ المزيد عن رؤية APEX
                </Link>
              </div>
            </div>
          </section>

          {/* 8. Customer Testimonials (Clearly labeled dev fixtures) */}
          <section aria-label="آراء العملاء" className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <p className="eyebrow-rule text-[11px] font-medium text-ink-muted uppercase">
                  TESTIMONIALS
                </p>
                <h2 className="mt-1.5 text-2xl sm:text-3xl text-ink-primary">
                  <span className="font-semibold">تجارب</span>{' '}
                  <span className="font-light text-ink-secondary">المستخدمين.</span>
                </h2>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-creatine-tint px-3 py-1 text-[11px] text-apex-gold-deep">
                <Sparkles className="h-3 w-3" />
                بيانات معاينة قابلة للتعديل من الإدارة
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {DEV_TESTIMONIALS.map((item) => (
                <blockquote
                  key={item.id}
                  className="rounded-[20px] border border-border-hairline bg-bg-surface p-5 flex flex-col justify-between gap-4"
                >
                  <p className="text-xs sm:text-[13px] leading-relaxed text-ink-secondary">
                    “{item.quote}”
                  </p>
                  <footer className="border-t border-border-hairline pt-3">
                    <p className="text-xs font-semibold text-ink-primary">{item.name}</p>
                    <p className="text-[10px] text-ink-muted">{item.role}</p>
                  </footer>
                </blockquote>
              ))}
            </div>
          </section>

          {/* 9. FAQ Accordion */}
          <section aria-label="الأسئلة الشائعة" className="space-y-6">
            <div>
              <p className="eyebrow-rule text-[11px] font-medium text-ink-muted uppercase">FAQ</p>
              <h2 className="mt-1.5 text-2xl sm:text-3xl text-ink-primary">
                <span className="font-semibold">الأسئلة</span>{' '}
                <span className="font-light text-ink-secondary">الشائعة.</span>
              </h2>
            </div>

            <div className="divide-y divide-border-hairline rounded-[22px] border border-border-hairline bg-bg-surface">
              {DEV_FAQS.map((faq) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <div key={faq.id} className="px-5 sm:px-6">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
                      className="flex w-full items-center justify-between gap-4 py-4 text-start text-sm font-medium text-ink-primary cursor-pointer"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown
                        className={cn(
                          'h-4 w-4 shrink-0 text-ink-muted transition-transform duration-200',
                          isOpen && 'rotate-180',
                        )}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen ? (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.22 }}
                          className="overflow-hidden"
                        >
                          <p className="pb-4 text-xs sm:text-[13px] leading-relaxed text-ink-secondary">
                            {faq.answer}
                          </p>
                        </motion.div>
                      ) : null}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 10. Contact & Shipping Assurances */}
          <section aria-label="التواصل والشحن" className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="rounded-[22px] border border-border-hairline bg-bg-surface p-6 space-y-3">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-bg-card text-ink-primary">
                <Mail className="h-4 w-4" />
              </div>
              <h3 className="text-base font-semibold text-ink-primary">تواصل مع خدمة عملاء APEX</h3>
              <p className="text-xs sm:text-[13px] text-ink-secondary">
                للاستفسارات أو مساعدة الطلبات، تواصل معنا عبر البريد الرسمي وسيتم إضافة رقم الواتساب
                قريباً من لوحة الإدارة.
              </p>
              <a
                href={`mailto:${settings.contactEmail}`}
                dir="ltr"
                className="inline-block text-sm font-semibold text-apex-gold-deep hover:underline"
              >
                {settings.contactEmail}
              </a>
            </div>

            <div className="rounded-[22px] border border-border-hairline bg-bg-surface p-6 space-y-3">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-bg-card text-ink-primary">
                <Truck className="h-4 w-4" />
              </div>
              <h3 className="text-base font-semibold text-ink-primary">
                شحن بني سويف ({formatEgp(settings.shippingZones?.beniSuefWestEgp ?? 30)}–
                {formatEgp(settings.shippingZones?.beniSuefEastEgp ?? 55)}) والمحافظات (
                {formatEgp(settings.shippingZones?.otherGovernoratesEgp ?? settings.shippingFeeEgp)}
                )
              </h3>
              <p className="text-xs sm:text-[13px] text-ink-secondary">
                {settings.estimatedDeliveryAr}. {settings.returnPolicySummaryAr}
              </p>
              <Link
                to="/policies/shipping"
                className="inline-block text-xs font-semibold text-ink-primary underline underline-offset-4"
              >
                مراجعة سياسة الشحن والاسترجاع
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
