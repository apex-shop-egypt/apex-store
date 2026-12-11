import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ShoppingBag, Sparkles } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useCart } from '@/contexts/CartContext';
import { useStoreCatalog } from '@/contexts/StoreCatalogContext';
import { formatEgp } from '@/utils/currency';
import { cn } from '@/utils/cn';

interface ShowcaseSlide {
  id: string;
  stepNum: string;
  tabLabel: string;
  eyebrow: string;
  titleBold: string;
  titleLight: string;
  description: string;
  badge: string;
  priceEgp: number;
  compareAtEgp?: number;
  imageUrl: string;
  imageAlt: string;
  detailsPath: string;
  ctaLabel: string;
  onAdd: () => void;
}

export function HeroScrollyStage() {
  const prefersReduced = useReducedMotion();
  const { addProduct, addOfferBundle } = useCart();
  const { products, offers } = useStoreCatalog();
  const trackRef = useRef<HTMLDivElement>(null);

  const creatine =
    products.find((p) => p.productId === 'prod-creatine-oneshot' || p.slug.includes('creatine')) ??
    products[0];
  const nadure =
    products.find((p) => p.productId === 'prod-nadure-drops' || p.slug.includes('nadure')) ??
    products[1];
  const bundle = offers[0];

  const slides: ShowcaseSlide[] = [
    {
      id: 'creatine',
      stepNum: '01',
      tabLabel: 'APEX Creatine',
      eyebrow: 'APEX CREATINE · ONE SHOT',
      titleBold: 'أداء أقوى،',
      titleLight: 'بدون أي تنازلات.',
      description:
        creatine?.shortDescriptionAr ??
        'كرياتين مونوهيدرات نقي سريع الامتصاص في أكياس فردية 5 جم — جرعتك اليومية جاهزة في جيبك في أي مكان.',
      badge: creatine?.unitLabelAr ?? '15 كيس × 5 جم',
      priceEgp: creatine?.priceEgp ?? 400,
      imageUrl: creatine?.images[0]?.url ?? '/campaign/hero-creatine-studio.png',
      imageAlt: creatine?.nameAr ?? 'APEX Creatine One Shot',
      detailsPath: `/products/${creatine?.slug ?? 'apex-creatine-one-shot'}`,
      ctaLabel: `أضف للسلة · ${formatEgp(creatine?.priceEgp ?? 400)}`,
      onAdd: () => addProduct(creatine?.productId ?? 'prod-creatine-oneshot', 1),
    },
    {
      id: 'nadure',
      stepNum: '02',
      tabLabel: 'Nadure Drops',
      eyebrow: 'NADURE LIQUID SUCRALOSE',
      titleBold: 'تحلية نقية،',
      titleLight: 'بلا سعرات أو مرارة.',
      description:
        nadure?.shortDescriptionAr ??
        'عبوة 15 مل مركّزة تكفي حتى 300 نقطة — طعم السكر الطبيعي لمشروباتك الساخنة والباردة وأنت في التنشيف أو الكيتو.',
      badge: nadure?.unitLabelAr ?? 'عبوة 15 مل · 300 نقطة',
      priceEgp: nadure?.priceEgp ?? 250,
      imageUrl: nadure?.images[0]?.url ?? '/campaign/story-nadure-splash.png',
      imageAlt: nadure?.nameAr ?? 'Nadure Drops',
      detailsPath: `/products/${nadure?.slug ?? 'nadure-liquid-drops'}`,
      ctaLabel: `أضف للسلة · ${formatEgp(nadure?.priceEgp ?? 250)}`,
      onAdd: () => addProduct(nadure?.productId ?? 'prod-nadure-drops', 1),
    },
    {
      id: 'bundle',
      stepNum: '03',
      tabLabel: 'باكدج التوفير',
      eyebrow: 'عرض الشهر الكامل',
      titleBold: '30 شوت كاملة،',
      titleLight: 'وتوفير 200 ج.م.',
      description:
        bundle?.descriptionAr ??
        'احصل على باكدج علبتين APEX Creatine بسعر 600 ج.م بدلاً من 800 ج.م تكفيك شهر كامل من التمرين المتواصل.',
      badge: bundle?.unitLabelAr ?? 'علبتان · خصم 25%',
      priceEgp: bundle?.discountedPriceEgp ?? 600,
      compareAtEgp: bundle?.originalPriceEgp ?? 800,
      imageUrl: bundle?.imageUrl ?? '/campaign/bundle-two-boxes-vip.png',
      imageAlt: bundle?.titleAr ?? 'باكدج التوفير APEX Creatine',
      detailsPath: '/shop?filter=bundles',
      ctaLabel: `اطلب الباكدج · ${formatEgp(bundle?.discountedPriceEgp ?? 600)}`,
      onAdd: () => addOfferBundle(bundle?.offerId ?? 'offer-creatine-bundle', 1),
    },
  ];

  const [activeIndex, setActiveIndex] = useState(0);
  const current = slides[activeIndex] ?? slides[0];

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % slides.length);

  return (
    <section
      aria-label="أبرز منتجات وباقات APEX"
      className="bg-bg-commerce pt-24 sm:pt-28 pb-10 border-b border-border-hairline"
    >
      <div className="mx-auto max-w-[1160px] px-4 sm:px-8 space-y-6">
        {/* Top Switcher Bar + Smooth Next/Prev Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {slides.map((slide, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-pressed={active}
                  className={cn(
                    'inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                    active
                      ? 'bg-apex-obsidian text-bg-commerce shadow-sm'
                      : 'border border-border-hairline bg-bg-surface text-ink-secondary hover:text-ink-primary',
                  )}
                >
                  <span
                    className={cn(
                      'font-sans text-[11px]',
                      active ? 'text-apex-gold' : 'text-ink-muted',
                    )}
                  >
                    {slide.stepNum}
                  </span>
                  <span>{slide.tabLabel}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={goPrev}
              aria-label="المنتج السابق"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border-hairline bg-bg-surface text-ink-primary hover:bg-bg-card cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="المنتج التالي"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border-hairline bg-bg-surface text-ink-primary hover:bg-bg-card cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Smooth GPU Featured Stage (Zero Canvas / Zero Scroll-Hijacking) */}
        <div className="overflow-hidden rounded-[28px] border border-border-hairline bg-bg-surface shadow-[0_18px_50px_rgba(22,20,18,0.06)]">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={prefersReduced ? false : { opacity: 0.2, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? undefined : { opacity: 0.2, y: -8 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-1 md:grid-cols-[1.05fr_0.95fr] items-center"
            >
              {/* Copy & Actions */}
              <div className="p-6 sm:p-10 lg:p-12 space-y-5 order-2 md:order-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="eyebrow-rule text-[10px] sm:text-[11px] font-medium text-apex-gold-deep uppercase">
                    {current.eyebrow}
                  </p>
                  <span className="inline-flex items-center gap-1 rounded-full bg-creatine-tint px-2.5 py-0.5 text-[11px] font-medium text-apex-gold-deep">
                    <Sparkles className="h-3 w-3" />
                    {current.badge}
                  </span>
                </div>

                <h1 className="text-3xl sm:text-4xl lg:text-[46px] leading-[1.12] tracking-[-0.02em] text-ink-primary">
                  <span className="font-semibold block">{current.titleBold}</span>
                  <span className="font-light text-ink-secondary block">{current.titleLight}</span>
                </h1>

                <p className="max-w-[44ch] text-sm sm:text-[15px] leading-relaxed text-ink-secondary">
                  {current.description}
                </p>

                <div className="flex flex-wrap items-baseline gap-3">
                  <span className="text-2xl font-bold text-ink-primary">
                    {formatEgp(current.priceEgp)}
                  </span>
                  {current.compareAtEgp ? (
                    <span className="text-sm text-ink-muted line-through">
                      {formatEgp(current.compareAtEgp)}
                    </span>
                  ) : null}
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={current.onAdd}
                    className="inline-flex items-center gap-2 rounded-full bg-apex-obsidian px-6 py-3 text-xs sm:text-sm font-semibold text-bg-commerce shadow-sm transition-transform duration-150 hover:bg-apex-charcoal active:scale-[0.98] cursor-pointer"
                  >
                    <ShoppingBag className="h-4 w-4 text-apex-gold" />
                    <span>{current.ctaLabel}</span>
                  </button>

                  <Link
                    to={current.detailsPath}
                    className="rounded-full border border-border-hairline bg-bg-commerce px-5 py-3 text-xs sm:text-sm font-medium text-ink-primary hover:bg-white transition-colors"
                  >
                    التفاصيل الكاملة
                  </Link>
                </div>
              </div>

              {/* Clean Studio Visual */}
              <div className="relative aspect-[4/3] md:aspect-[4/3.6] bg-bg-card overflow-hidden order-1 md:order-2">
                <img
                  src={current.imageUrl}
                  alt={current.imageAlt}
                  fetchPriority="high"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Native Smooth Horizontal Swipe Track (3 Flagship Products) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[11px] text-ink-muted px-1">
            <span>اختر أو مرّر بين المنتجات الثلاثة الرئيسية بسلاسة</span>
            <Link to="/shop" className="font-medium text-ink-primary underline underline-offset-4">
              عرض كل المتجر
            </Link>
          </div>
          <div
            ref={trackRef}
            className="flex md:grid md:grid-cols-3 gap-4 overflow-x-auto snap-x snap-mandatory pb-2 md:pb-0 md:overflow-visible"
          >
            {slides.map((slide, idx) => {
              const active = idx === activeIndex;
              return (
                <article
                  key={slide.id}
                  onClick={() => setActiveIndex(idx)}
                  className={cn(
                    'w-[80vw] max-w-[320px] md:w-auto md:max-w-none shrink-0 snap-center rounded-[20px] border p-3.5 transition-all cursor-pointer flex items-center gap-3.5',
                    active
                      ? 'border-apex-obsidian/40 bg-white shadow-sm'
                      : 'border-border-hairline bg-bg-surface hover:bg-white',
                  )}
                >
                  <img
                    src={slide.imageUrl}
                    alt={slide.imageAlt}
                    loading="eager"
                    decoding="async"
                    className="h-20 w-20 rounded-2xl object-cover bg-bg-card shrink-0"
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="text-[10px] font-semibold text-apex-gold-deep">
                      {slide.stepNum} · {slide.badge}
                    </p>
                    <h2 className="text-sm font-semibold text-ink-primary truncate">
                      {slide.tabLabel}
                    </h2>
                    <div className="flex items-center justify-between gap-2 pt-0.5">
                      <span className="text-xs font-bold text-ink-primary">
                        {formatEgp(slide.priceEgp)}
                      </span>
                      <button
                        type="button"
                        onClick={(ev) => {
                          ev.stopPropagation();
                          slide.onAdd();
                        }}
                        className="rounded-full bg-apex-obsidian px-3 py-1 text-[11px] font-medium text-bg-commerce hover:bg-apex-charcoal cursor-pointer"
                      >
                        + للسلة
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
