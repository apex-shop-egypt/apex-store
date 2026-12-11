import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, Award, CheckCircle2, ShieldCheck, ShoppingBag, Sparkles } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useCart } from '@/contexts/CartContext';
import { useStoreCatalog } from '@/contexts/StoreCatalogContext';
import { formatEgp } from '@/utils/currency';
import { cn } from '@/utils/cn';

interface ShowcaseCardItem {
  id: string;
  stepNum: string;
  badge: string;
  title: string;
  subtitle: string;
  priceEgp: number;
  compareAtEgp?: number;
  imageUrl: string;
  imageAlt: string;
  detailsPath: string;
  ctaLabel: string;
  highlight?: boolean;
  onAdd: () => void;
}

interface HeroSlide {
  id: string;
  tag: string;
  title: string;
  sublabel: string;
  imageUrl: string;
  imageAlt: string;
  priceEgp: number;
  detailsPath: string;
  quickAddLabel: string;
  onQuickAdd: () => void;
}

export function HeroScrollyStage() {
  const prefersReduced = useReducedMotion();
  const { addProduct, addOfferBundle } = useCart();
  const { products, offers } = useStoreCatalog();
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [autoCyclePaused, setAutoCyclePaused] = useState(false);

  const creatine =
    products.find((p) => p.productId === 'prod-creatine-oneshot' || p.slug.includes('creatine')) ??
    products[0];
  const nadure =
    products.find((p) => p.productId === 'prod-nadure-drops' || p.slug.includes('nadure')) ??
    products[1];
  const bundle = offers[0];

  const heroSlides: HeroSlide[] = [
    {
      id: 'creatine-hero',
      tag: 'CREATINE ONE SHOT · 15×5g',
      title: 'أكياس 5 جم جاهزة في جيبك',
      sublabel: 'كرياتين مونوهيدرات ميكرونايزد نقي 100% بدون سكوب أو فوضى',
      imageUrl: '/campaign/hero-creatine-clean-luxury.jpg',
      imageAlt: 'عبوة وأكياس APEX Creatine One Shot على الحجر البيج الدافئ',
      priceEgp: creatine?.priceEgp ?? 400,
      detailsPath: `/products/${creatine?.slug ?? 'apex-creatine-one-shot'}`,
      quickAddLabel: `أضف Creatine · ${formatEgp(creatine?.priceEgp ?? 400)}`,
      onQuickAdd: () => addProduct(creatine?.productId ?? 'prod-creatine-oneshot', 1),
    },
    {
      id: 'nadure-hero',
      tag: 'NADURE DROPS · 300 نقطة',
      title: 'قطرة تحلية بلا سعرات أو مرارة',
      sublabel: 'سكرالوز سائل للقهوة والدايت والكيتو في عبوة 15 مل اقتصادية',
      imageUrl: '/campaign/camp-nadure-macro-dropper.jpg',
      imageAlt: 'قطرة Nadure النقية أثناء تحلية القهوة على خلفية بيج دافئة',
      priceEgp: nadure?.priceEgp ?? 250,
      detailsPath: `/products/${nadure?.slug ?? 'nadure-liquid-drops'}`,
      quickAddLabel: `أضف Nadure · ${formatEgp(nadure?.priceEgp ?? 250)}`,
      onQuickAdd: () => addProduct(nadure?.productId ?? 'prod-nadure-drops', 1),
    },
    {
      id: 'bundle-hero',
      tag: 'BUNDLE · وفر 200 ج.م',
      title: 'باكدج الشهر الكامل (30 شوت)',
      sublabel: 'عبوتان Creatine One Shot تكفيان 30 يوماً متواصلة بأوفر سعر',
      imageUrl: bundle?.imageUrl ?? '/campaign/bundle-two-boxes-vip.png',
      imageAlt: 'باكدج الشهر الكامل عبوتين APEX Creatine One Shot',
      priceEgp: bundle?.discountedPriceEgp ?? 600,
      detailsPath: '/shop?filter=bundles',
      quickAddLabel: `اطلب الباكدج · ${formatEgp(bundle?.discountedPriceEgp ?? 600)}`,
      onQuickAdd: () => addOfferBundle(bundle?.offerId ?? 'offer-creatine-bundle', 1),
    },
  ];

  useEffect(() => {
    if (prefersReduced || autoCyclePaused) return;
    const timer = window.setInterval(() => {
      setActiveSlideIdx((idx) => (idx + 1) % heroSlides.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [prefersReduced, autoCyclePaused, heroSlides.length]);

  const activeSlide = heroSlides[activeSlideIdx] ?? heroSlides[0];

  const trioItems: ShowcaseCardItem[] = [
    {
      id: 'creatine',
      stepNum: '01',
      badge: creatine?.unitLabelAr ?? '15 كيس × 5 جم',
      title: 'APEX Creatine One Shot',
      subtitle:
        creatine?.shortDescriptionAr ??
        'كرياتين مونوهيدرات ميكرونايزد نقي 100% — جرعتك جاهزة في جيبك بدون سكوب أو فوضى.',
      priceEgp: creatine?.priceEgp ?? 400,
      imageUrl: creatine?.images[0]?.url ?? '/campaign/prod-creatine-podium.png',
      imageAlt: creatine?.nameAr ?? 'APEX Creatine One Shot',
      detailsPath: `/products/${creatine?.slug ?? 'apex-creatine-one-shot'}`,
      ctaLabel: 'أضف للسلة',
      onAdd: () => addProduct(creatine?.productId ?? 'prod-creatine-oneshot', 1),
    },
    {
      id: 'nadure',
      stepNum: '02',
      badge: nadure?.unitLabelAr ?? 'عبوة 15 مل · 300 نقطة',
      title: 'Nadure Drops',
      subtitle:
        nadure?.shortDescriptionAr ??
        'تحلية نقية بمذاق السكر الطبيعي لمشروباتك الساخنة والباردة بلا سعرات أو مرارة.',
      priceEgp: nadure?.priceEgp ?? 250,
      imageUrl: nadure?.images[0]?.url ?? '/campaign/prod-nadure-podium.png',
      imageAlt: nadure?.nameAr ?? 'Nadure Drops',
      detailsPath: `/products/${nadure?.slug ?? 'nadure-liquid-drops'}`,
      ctaLabel: 'أضف للسلة',
      onAdd: () => addProduct(nadure?.productId ?? 'prod-nadure-drops', 1),
    },
    {
      id: 'bundle',
      stepNum: '03',
      badge: 'الأوفر · وفر 200 ج.م',
      title: 'باكدج الشهر الكامل',
      subtitle:
        bundle?.descriptionAr ??
        'علبتان APEX Creatine One Shot (إجمالي 30 شوت تكفي شهراً كاملاً بأفضل قيمة).',
      priceEgp: bundle?.discountedPriceEgp ?? 600,
      compareAtEgp: bundle?.originalPriceEgp ?? 800,
      imageUrl: bundle?.imageUrl ?? '/campaign/bundle-two-boxes-vip.png',
      imageAlt: bundle?.titleAr ?? 'باكدج الشهر الكامل APEX Creatine',
      detailsPath: '/shop?filter=bundles',
      ctaLabel: 'اطلب الباكدج',
      highlight: true,
      onAdd: () => addOfferBundle(bundle?.offerId ?? 'offer-creatine-bundle', 1),
    },
  ];

  return (
    <div className="bg-bg-commerce border-b border-border-hairline">
      {/* 1. Conversion-First Editorial Opening Hook (Copy Above Fold on Mobile, Interactive Gallery Stage) */}
      <section
        aria-label="افتتاحية متجر APEX"
        className="relative overflow-hidden pt-20 sm:pt-26 pb-10 sm:pb-14"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 start-[-10%] h-[380px] w-[380px] rounded-full bg-apex-gold/12 blur-3xl"
        />

        <div className="relative mx-auto max-w-[1180px] px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-[1.02fr_0.98fr] gap-7 lg:gap-12 items-center">
            {/* Editorial Copy FIRST on both Mobile and Desktop so hook hits immediately above the fold */}
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-4 sm:space-y-5 order-1"
            >
              <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-apex-bronze/35 bg-creatine-tint/85 px-3 py-1.5 text-[11px] font-semibold text-apex-gold-deep">
                <ShieldCheck className="h-3.5 w-3.5 text-apex-bronze shrink-0" />
                <span>نقاء مخبري معتمد 100% · تقرير #87260211890</span>
              </div>

              <h1 className="text-[32px] sm:text-5xl lg:text-[56px] leading-[1.1] tracking-[-0.025em] text-ink-primary">
                <span className="font-semibold block">طاقتك الصافية،</span>
                <span className="font-light text-ink-secondary block mt-1">
                  بدون سكوب. بدون سكر.
                </span>
              </h1>

              <p className="max-w-[46ch] text-[13px] sm:text-base lg:text-[17px] leading-relaxed text-ink-secondary">
                مكملات ذكية مصممة ليومك السريع في الجيم والشغل:{' '}
                <strong className="font-semibold text-ink-primary">أكياس كرياتين 5 جم</strong> جاهزة
                في جيبك مع <strong className="font-semibold text-ink-primary">قطرات Nadure</strong>{' '}
                الخالية من السعرات — بأعلى نقاء ومذاق متوازن بدون أي تنازلات.
              </p>

              {/* High-Clarity Hook Actions */}
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => addOfferBundle(bundle?.offerId ?? 'offer-creatine-bundle', 1)}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-apex-obsidian px-5 sm:px-7 py-3 sm:py-3.5 text-xs sm:text-sm font-semibold text-bg-commerce shadow-[0_14px_30px_rgba(20,18,16,0.16)] transition-all duration-150 hover:bg-apex-charcoal active:scale-[0.98] cursor-pointer"
                >
                  <Sparkles className="h-4 w-4 text-apex-gold shrink-0" />
                  <span>اطلب باكدج الشهر · {formatEgp(bundle?.discountedPriceEgp ?? 600)}</span>
                </button>

                <a
                  href="#flagship-trio"
                  className="inline-flex items-center justify-center gap-1.5 rounded-full border border-border-hairline bg-bg-surface px-4 sm:px-5 py-3 sm:py-3.5 text-xs sm:text-sm font-medium text-ink-primary hover:bg-white transition-colors"
                >
                  <span>استكشف المنتجات</span>
                  <ArrowDown className="h-3.5 w-3.5 text-ink-secondary" />
                </a>

                <a
                  href="#creatine-lab-report"
                  className="inline-flex items-center gap-1.5 px-2 py-2 text-xs sm:text-[13px] font-medium text-apex-gold-deep underline underline-offset-4 hover:opacity-80"
                >
                  <Award className="h-3.5 w-3.5" />
                  <span>التقرير المخبري</span>
                </a>
              </div>

              {/* Clean Conversion Trust Bar */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 border-t border-border-hairline pt-4 text-[11px] sm:text-xs text-ink-secondary">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700 shrink-0" />
                  <span>نقاء 100% وخالٍ من الشوائب</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700 shrink-0" />
                  <span>دفع عند الاستلام أو إنستا باي</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700 shrink-0" />
                  <span>شحن لبني سويف والمحافظات</span>
                </div>
              </div>
            </motion.div>

            {/* Unobstructed Interactive Editorial Stage (3 Hero Shots, Clean Controls BELOW Image) */}
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, scale: 0.985 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="order-2 space-y-3"
              onMouseEnter={() => setAutoCyclePaused(true)}
              onMouseLeave={() => setAutoCyclePaused(false)}
            >
              {/* Clean Studio Frame — Zero text boxes blocking the product sachets or bottle */}
              <div className="relative aspect-[4/3] overflow-hidden rounded-[26px] sm:rounded-[30px] border border-border-hairline bg-bg-card shadow-[0_24px_60px_rgba(22,20,18,0.10)]">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={activeSlide.id}
                    src={activeSlide.imageUrl}
                    alt={activeSlide.imageAlt}
                    fetchPriority={activeSlideIdx === 0 ? 'high' : undefined}
                    decoding="async"
                    initial={prefersReduced ? false : { opacity: 0.25, scale: 1.02 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={prefersReduced ? undefined : { opacity: 0.25 }}
                    transition={{ duration: 0.35, ease: 'easeOut' }}
                    className="h-full w-full object-cover"
                  />
                </AnimatePresence>

                <span className="absolute top-3.5 start-3.5 rounded-full bg-[#FCFBF9]/90 backdrop-blur-md px-3 py-1 text-[10px] font-semibold tracking-wider text-apex-gold-deep border border-border-hairline uppercase">
                  {activeSlide.tag}
                </span>
              </div>

              {/* Clean Gallery Control Bar BELOW image (never overlaps product packaging) */}
              <div className="rounded-[20px] border border-border-hairline bg-bg-surface p-3 sm:p-3.5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs sm:text-sm font-semibold text-ink-primary truncate">
                      {activeSlide.title}
                    </p>
                    <p className="text-[11px] text-ink-secondary truncate">
                      {activeSlide.sublabel}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <Link
                      to={activeSlide.detailsPath}
                      className="rounded-full border border-border-hairline bg-white px-3 py-1.5 text-[11px] font-medium text-ink-primary hover:bg-bg-card whitespace-nowrap"
                    >
                      التفاصيل
                    </Link>
                    <button
                      type="button"
                      onClick={activeSlide.onQuickAdd}
                      className="inline-flex items-center gap-1.5 rounded-full bg-apex-obsidian px-3.5 py-1.5 text-[11px] font-semibold text-bg-commerce hover:bg-apex-charcoal cursor-pointer whitespace-nowrap"
                    >
                      <ShoppingBag className="h-3 w-3 text-apex-gold" />
                      <span>{activeSlide.quickAddLabel}</span>
                    </button>
                  </div>
                </div>

                {/* 3 Thumbnail Switcher Strip */}
                <div className="grid grid-cols-3 gap-2 pt-1 border-t border-border-hairline">
                  {heroSlides.map((slide, idx) => (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => {
                        setAutoCyclePaused(true);
                        setActiveSlideIdx(idx);
                      }}
                      className={cn(
                        'flex items-center gap-2 rounded-xl border p-1.5 text-start transition-all cursor-pointer',
                        idx === activeSlideIdx
                          ? 'border-apex-obsidian bg-white shadow-xs'
                          : 'border-transparent bg-bg-commerce/70 opacity-75 hover:opacity-100',
                      )}
                    >
                      <img
                        src={slide.imageUrl}
                        alt=""
                        className="h-9 w-11 shrink-0 rounded-lg object-cover bg-bg-card"
                      />
                      <span className="min-w-0 flex-1 truncate text-[10px] sm:text-[11px] font-semibold text-ink-primary">
                        {idx === 0 ? 'Creatine' : idx === 1 ? 'Nadure' : 'باكدج الشهر'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. Silky Smooth 3-Product Showcase Trio (Desktop 3-Column Grid + Mobile Horizontal Snap) */}
      <section
        id="flagship-trio"
        aria-label="المنتجات والباقة الأساسية"
        className="mx-auto max-w-[1180px] px-4 sm:px-8 pb-12 sm:pb-14 pt-2 space-y-5"
      >
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow-rule text-[11px] font-medium text-ink-muted uppercase">
              ESSENTIALS
            </p>
            <h2 className="mt-1 text-xl sm:text-2xl text-ink-primary">
              <span className="font-semibold">المجموعة الأساسية.</span>{' '}
              <span className="font-light text-ink-secondary">اختيارات جاهزة للطلب الفوري.</span>
            </h2>
          </div>
          <Link
            to="/shop"
            className="text-xs font-semibold text-ink-primary underline underline-offset-4"
          >
            عرض المتجر الكامل
          </Link>
        </div>

        <div className="flex md:grid md:grid-cols-3 gap-4 sm:gap-5 overflow-x-auto snap-x snap-mandatory pb-2 md:pb-0 md:overflow-visible">
          {trioItems.map((item) => (
            <article
              key={item.id}
              className={cn(
                'group w-[82vw] max-w-[330px] md:w-auto md:max-w-none shrink-0 snap-center overflow-hidden rounded-[24px] border flex flex-col justify-between transition-shadow hover:shadow-md',
                item.highlight
                  ? 'border-apex-bronze/45 bg-creatine-tint/35'
                  : 'border-border-hairline bg-bg-surface',
              )}
            >
              <div>
                <Link
                  to={item.detailsPath}
                  className="relative block aspect-[4/3.1] overflow-hidden bg-bg-card"
                >
                  <img
                    src={item.imageUrl}
                    alt={item.imageAlt}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <span
                    className={cn(
                      'absolute top-3 start-3 rounded-full px-3 py-1 text-[10px] font-semibold backdrop-blur-xs',
                      item.highlight
                        ? 'bg-apex-obsidian text-apex-gold'
                        : 'bg-white/90 text-ink-primary',
                    )}
                  >
                    {item.badge}
                  </span>
                </Link>

                <div className="p-5 pb-3 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-ink-muted">
                    <span>{item.stepNum}</span>
                    <span>APEX EGYPT</span>
                  </div>
                  <Link to={item.detailsPath} className="block">
                    <h3 className="text-lg font-semibold text-ink-primary hover:underline">
                      {item.title}
                    </h3>
                  </Link>
                  <p className="text-xs leading-relaxed text-ink-secondary line-clamp-2">
                    {item.subtitle}
                  </p>
                </div>
              </div>

              <div className="px-5 pb-5 pt-1 flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-baseline gap-2 shrink-0">
                  <span className="text-base sm:text-lg font-bold text-ink-primary whitespace-nowrap">
                    {formatEgp(item.priceEgp)}
                  </span>
                  {item.compareAtEgp ? (
                    <span className="text-xs text-ink-muted line-through whitespace-nowrap">
                      {formatEgp(item.compareAtEgp)}
                    </span>
                  ) : null}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <Link
                    to={item.detailsPath}
                    className="rounded-full border border-border-hairline bg-white px-3 py-2 text-[11px] font-medium text-ink-primary hover:bg-bg-card whitespace-nowrap"
                  >
                    التفاصيل
                  </Link>
                  <button
                    type="button"
                    onClick={item.onAdd}
                    className="inline-flex items-center gap-1.5 rounded-full bg-apex-obsidian px-3.5 py-2 text-[11px] font-semibold text-bg-commerce hover:bg-apex-charcoal cursor-pointer whitespace-nowrap"
                  >
                    <ShoppingBag className="h-3.5 w-3.5 text-apex-gold shrink-0" />
                    <span>{item.ctaLabel}</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
