import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useCart } from '@/contexts/CartContext';
import { formatEgp } from '@/utils/currency';
import { cn } from '@/utils/cn';

gsap.registerPlugin(ScrollTrigger);

interface BeatConfig {
  id: string;
  eyebrow: string;
  lines: Array<{ text: string; weight: 'bold' | 'light' }>;
  body: string;
  hideBodyOnMobile?: boolean;
  polarity: 'dark' | 'light';
  enterStart: number;
  enterEnd: number;
  exitStart: number;
  exitEnd: number;
  lineStagger: number;
  cta?: { label: string; action: 'add-creatine' | 'add-bundle' };
}

const STORY_BEATS: BeatConfig[] = [
  {
    id: 'beat-hero',
    eyebrow: 'APEX CREATINE · ONE SHOT',
    lines: [
      { text: 'أداء أقوى،', weight: 'bold' },
      { text: 'بدون أي تنازلات.', weight: 'light' },
    ],
    body: 'كرياتين مونوهيدرات نقي سريع الامتصاص في أكياس فردية 5 جم — جرعتك اليومية جاهزة في جيبك في أي مكان.',
    hideBodyOnMobile: false,
    polarity: 'light',
    enterStart: 0.0,
    enterEnd: 0.0,
    exitStart: 0.12,
    exitEnd: 0.17,
    lineStagger: 0.01,
    cta: { label: `أضف للسلة · ${formatEgp(400)}`, action: 'add-creatine' },
  },
  {
    id: 'beat-formula',
    eyebrow: 'التركيبة النقية',
    lines: [
      { text: '5 جرام ميكرونايزد،', weight: 'bold' },
      { text: 'في كيس واحد.', weight: 'light' },
    ],
    body: 'بدون سكوب، بدون كلكعة، وبدون أي فوضى — مسحوق نقي فائق الذوبان في الماء أو مباشرة قبل التمرين.',
    hideBodyOnMobile: true,
    polarity: 'light',
    enterStart: 0.2,
    enterEnd: 0.26,
    exitStart: 0.34,
    exitEnd: 0.39,
    lineStagger: 0.015,
  },
  {
    id: 'beat-sweetener',
    eyebrow: 'NADURE LIQUID SUCRALOSE',
    lines: [
      { text: 'تحلية نقية،', weight: 'bold' },
      { text: 'بلا سعرات أو مرارة.', weight: 'light' },
    ],
    body: 'عبوة 15 مل مركّزة تكفي حتى 300 نقطة — طعم السكر الطبيعي لمشروباتك الساخنة والباردة وأنت في التنشيف أو الكيتو.',
    hideBodyOnMobile: true,
    polarity: 'light',
    enterStart: 0.45,
    enterEnd: 0.52,
    exitStart: 0.6,
    exitEnd: 0.64,
    lineStagger: 0.016,
  },
  {
    id: 'beat-usage',
    eyebrow: 'الروتين اليومي',
    lines: [
      { text: 'شوت لتمرينك.', weight: 'bold' },
      { text: 'ونقطتان لقهوتك.', weight: 'light' },
    ],
    body: 'توازن عملي يجمع القوة البدنية مع الالتزام الغذائي بأقل خطوات ممكنة طوال يومك.',
    hideBodyOnMobile: true,
    polarity: 'light',
    enterStart: 0.67,
    enterEnd: 0.73,
    exitStart: 0.8,
    exitEnd: 0.83,
    lineStagger: 0.015,
  },
  {
    id: 'beat-result',
    eyebrow: 'عرض الشهر الكامل',
    lines: [
      { text: '30 شوت كاملة.', weight: 'bold' },
      { text: 'وتوفير 200 ج.م.', weight: 'light' },
    ],
    body: 'احصل على باكدج علبتين APEX Creatine بسعر 600 ج.م بدلاً من 800 ج.م مع توصيل لجميع محافظات مصر.',
    hideBodyOnMobile: false,
    polarity: 'light',
    enterStart: 0.86,
    enterEnd: 0.91,
    exitStart: 0.96,
    exitEnd: 0.995,
    lineStagger: 0.015,
    cta: { label: 'اطلب باكدج التوفير الآن', action: 'add-bundle' },
  },
];

const SCENE_SRCS = [
  '/campaign/hero-creatine-studio.png',
  '/campaign/story-creatine-micronized.png',
  '/campaign/story-nadure-splash.png',
  '/campaign/story-lifestyle-ritual.png',
] as const;

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function mapRange(p: number, start: number, end: number): number {
  if (end <= start) return p >= start ? 1 : 0;
  return clamp01((p - start) / (end - start));
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  w: number,
  h: number,
  alpha: number,
  scale = 1,
) {
  if (!img.complete || img.naturalWidth === 0 || alpha <= 0.005) return;
  ctx.save();
  ctx.globalAlpha = alpha;

  const imgRatio = img.naturalWidth / img.naturalHeight;
  const viewRatio = w / h;
  let drawW = w;
  let drawH = h;

  if (viewRatio > imgRatio) {
    drawW = w * scale;
    drawH = drawW / imgRatio;
  } else {
    drawH = h * scale;
    drawW = drawH * imgRatio;
  }

  // On portrait mobile screens, bias horizontal crop slightly toward the left subject zone
  // so products stay framed cleanly below top-anchored Arabic copy.
  const isPortrait = w < 768;
  const xBias = isPortrait ? 0.36 : 0.5;
  const x = (w - drawW) * xBias;
  const y = (h - drawH) * (isPortrait ? 0.65 : 0.5);

  ctx.drawImage(img, x, y, drawW, drawH);
  ctx.restore();
}

function drawFullBleedStage(canvas: HTMLCanvasElement, progress: number, imgs: HTMLImageElement[]) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const cssW = canvas.clientWidth || 1280;
  const cssH = canvas.clientHeight || 800;
  const targetW = Math.round(cssW * dpr);
  const targetH = Math.round(cssH * dpr);

  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }

  ctx.save();
  ctx.scale(dpr, dpr);

  // Unified Warm Alabaster / Light Beige Campaign backdrop (#F7F4EF)
  ctx.fillStyle = '#F7F4EF';
  ctx.fillRect(0, 0, cssW, cssH);

  // Scene weights with smooth photographic cross-dissolves + subtle dolly zoom
  const s1Alpha = 1 - mapRange(progress, 0.18, 0.27);
  const s2Enter = mapRange(progress, 0.16, 0.27);
  const s2Exit = 1 - mapRange(progress, 0.37, 0.48);
  const s2Alpha = Math.min(s2Enter, s2Exit);

  const s3Enter = mapRange(progress, 0.36, 0.48);
  const s3Exit = 1 - mapRange(progress, 0.64, 0.74);
  const s3Alpha = Math.min(s3Enter, s3Exit);

  const s4Alpha = mapRange(progress, 0.63, 0.75);

  const z1 = 1 + mapRange(progress, 0, 0.25) * 0.05;
  const z2 = 1 + mapRange(progress, 0.16, 0.45) * 0.06;
  const z3 = 1 + mapRange(progress, 0.38, 0.72) * 0.05;
  const z4 = 1 + mapRange(progress, 0.65, 1.0) * 0.05;

  if (imgs[0]) drawCoverImage(ctx, imgs[0], cssW, cssH, s1Alpha, z1);
  if (imgs[1]) drawCoverImage(ctx, imgs[1], cssW, cssH, s2Alpha, z2);
  if (imgs[2]) drawCoverImage(ctx, imgs[2], cssW, cssH, s3Alpha, z3);
  if (imgs[3]) drawCoverImage(ctx, imgs[3], cssW, cssH, s4Alpha, z4);

  // Warm Light Beige Directional Contrast Scrim protecting dark RTL text legibility
  const isMobile = cssW < 768;
  if (isMobile) {
    const grad = ctx.createLinearGradient(0, 0, 0, cssH * 0.56);
    grad.addColorStop(0, 'rgba(247, 244, 239, 0.94)');
    grad.addColorStop(0.65, 'rgba(247, 244, 239, 0.58)');
    grad.addColorStop(1, 'rgba(247, 244, 239, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, cssW, cssH * 0.56);
  } else {
    const grad = ctx.createLinearGradient(cssW, 0, cssW * 0.42, 0);
    grad.addColorStop(0, 'rgba(247, 244, 239, 0.95)');
    grad.addColorStop(0.55, 'rgba(247, 244, 239, 0.62)');
    grad.addColorStop(1, 'rgba(247, 244, 239, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(cssW * 0.42, 0, cssW * 0.58, cssH);
  }

  ctx.restore();
}

export function HeroScrollyStage() {
  const trackRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scrollCueRef = useRef<HTMLDivElement>(null);
  const beatRefs = useRef<Array<HTMLDivElement | null>>([]);
  const lineRefs = useRef<Array<Array<HTMLSpanElement | null>>>(STORY_BEATS.map(() => []));
  const lastProgressRef = useRef<number>(-1);

  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );

  const { addProduct, addOfferBundle } = useCart();

  const handleCta = (action: 'add-creatine' | 'add-bundle') => {
    if (action === 'add-creatine') addProduct('prod-creatine-oneshot', 1);
    if (action === 'add-bundle') addOfferBundle('offer-creatine-bundle', 1);
  };

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;

    const track = trackRef.current;
    const canvas = canvasRef.current;
    if (!track || !canvas) return;

    const loadedImgs = SCENE_SRCS.map((src) => {
      const img = new Image();
      img.src = src;
      return img;
    });

    const applyProgress = (progress: number, force = false) => {
      if (!force && Math.abs(progress - lastProgressRef.current) < 0.0005) return;
      lastProgressRef.current = progress;

      drawFullBleedStage(canvas, progress, loadedImgs);

      // Desktop-only SCROLL cue fades out at first scroll (Skill Section 8.3)
      if (scrollCueRef.current) {
        const cueFade = 1 - easeOutCubic(mapRange(progress, 0.005, 0.04));
        scrollCueRef.current.style.opacity = String(cueFade);
        scrollCueRef.current.style.transform = `translate3d(0, ${(1 - cueFade) * 6}px, 0)`;
      }

      // Per-line masked vertical clip interpolation (Skill Section 8.2 & 8.6)
      STORY_BEATS.forEach((beat, bIdx) => {
        const el = beatRefs.current[bIdx];
        if (!el) return;

        const exitP = easeOutCubic(mapRange(progress, beat.exitStart, beat.exitEnd));
        const visible = progress >= beat.enterStart && progress <= beat.exitEnd;
        el.style.visibility = visible ? 'visible' : 'hidden';
        el.style.pointerEvents = visible && beat.cta && exitP < 0.45 ? 'auto' : 'none';
        el.style.opacity = String(1 - exitP);
        el.style.transform = `translate3d(0, ${-14 * exitP}px, 0)`;

        const lines = lineRefs.current[bIdx] ?? [];
        lines.forEach((lineEl, lIdx) => {
          if (!lineEl) return;
          if (beat.enterEnd === beat.enterStart) {
            const y = -exitP * 105;
            lineEl.style.transform = `translate3d(0, ${y}%, 0)`;
            return;
          }
          const offset = lIdx * beat.lineStagger;
          const enterP = easeOutCubic(
            mapRange(progress, beat.enterStart + offset, beat.enterEnd + offset),
          );
          const y = (1 - enterP) * 105 - exitP * 105;
          lineEl.style.transform = `translate3d(0, ${y}%, 0)`;
        });
      });
    };

    loadedImgs.forEach((img) => {
      img.onload = () => applyProgress(Math.max(0, lastProgressRef.current), true);
    });

    // Motionless initial hero resting frame (scrollY = 0)
    applyProgress(0, true);

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: track,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.35,
        onUpdate: (self) => applyProgress(self.progress),
      });
    }, trackRef);

    const handleResize = () => {
      applyProgress(ScrollTrigger.getAll()[0]?.progress ?? 0, true);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      ctx.revert();
    };
  }, [reducedMotion]);

  if (reducedMotion) {
    return (
      <section className="relative overflow-hidden bg-bg-commerce px-5 pt-28 pb-16 text-ink-primary">
        <img
          src="/campaign/hero-creatine-studio.png"
          alt="APEX Creatine One Shot"
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="relative z-10 mx-auto max-w-[1080px] space-y-5">
          <p className="eyebrow-rule text-[11px] font-medium text-apex-gold-deep">
            APEX CREATINE · ONE SHOT
          </p>
          <h1 className="text-3xl sm:text-5xl leading-tight">
            <span className="font-semibold">أداء أقوى،</span>{' '}
            <span className="font-light text-ink-secondary">بدون أي تنازلات.</span>
          </h1>
          <p className="max-w-xl text-sm sm:text-base text-ink-secondary leading-relaxed">
            {STORY_BEATS[0].body}
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => handleCta('add-creatine')}
              className="rounded-full bg-apex-obsidian px-6 py-3 text-xs sm:text-sm font-semibold text-bg-commerce cursor-pointer"
            >
              أضف للسلة · {formatEgp(400)}
            </button>
            <Link
              to="/shop"
              className="border-b border-ink-primary/60 pb-0.5 text-xs sm:text-sm text-ink-primary hover:opacity-80"
            >
              استكشف المتجر
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={trackRef}
      aria-label="رحلة منتجات APEX السينمائية"
      className="relative h-[480vh] w-full bg-bg-commerce"
    >
      <div className="sticky top-0 h-dvh w-full overflow-hidden">
        {/* Instant LCP Poster Image underneath Canvas (Skill Section 15.1) */}
        <img
          src="/campaign/hero-creatine-studio.png"
          alt=""
          aria-hidden="true"
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover"
        />

        {/* Full-Bleed Scroll-Scrubbed 4-Scene Campaign Canvas */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="absolute inset-0 h-full w-full block"
        />

        {/* 5 Editorial Story Beats (Skill Section 8.2 & 10) */}
        <div className="relative z-10 h-full w-full pointer-events-none">
          {STORY_BEATS.map((beat, bIdx) => {
            const isDarkBg = beat.polarity === 'dark';
            return (
              <div
                key={beat.id}
                ref={(el) => {
                  beatRefs.current[bIdx] = el;
                }}
                style={{
                  visibility: bIdx === 0 ? 'visible' : 'hidden',
                  pointerEvents: bIdx === 0 ? 'auto' : 'none',
                }}
                className={cn(
                  'absolute inset-x-5 top-22 md:top-1/2 md:inset-x-auto md:start-[5vw] md:-translate-y-1/2 md:max-w-[430px]',
                  isDarkBg ? 'text-white' : 'text-ink-primary',
                )}
              >
                <p
                  className={cn(
                    'eyebrow-rule text-[10px] sm:text-[11px] font-medium uppercase',
                    isDarkBg ? 'text-apex-gold' : 'text-ink-secondary',
                  )}
                >
                  {beat.eyebrow}
                </p>

                <h2 className="mt-2.5 text-[28px] sm:text-[34px] md:text-[46px] leading-[1.12] tracking-[-0.02em]">
                  {beat.lines.map((line, lIdx) => (
                    <span key={line.text} className="line-mask">
                      <span
                        ref={(el) => {
                          if (!lineRefs.current[bIdx]) lineRefs.current[bIdx] = [];
                          lineRefs.current[bIdx][lIdx] = el;
                        }}
                        className={cn(
                          'line-inner',
                          line.weight === 'bold'
                            ? 'font-semibold'
                            : isDarkBg
                              ? 'font-light text-white/88'
                              : 'font-light text-ink-secondary',
                        )}
                      >
                        {line.text}
                      </span>
                    </span>
                  ))}
                </h2>

                <p
                  className={cn(
                    'mt-3 max-w-[34ch] text-[13px] sm:text-[15px] leading-relaxed',
                    beat.hideBodyOnMobile ? 'hidden md:block' : 'block',
                    isDarkBg ? 'text-white/85' : 'text-ink-secondary',
                  )}
                >
                  {beat.body}
                </p>

                {beat.cta ? (
                  <div className="mt-5 flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={() => handleCta(beat.cta!.action)}
                      className={cn(
                        'rounded-full px-6 py-2.5 text-xs sm:text-[13px] font-semibold transition-all duration-150 hover:scale-[1.02] active:scale-[0.98] cursor-pointer',
                        isDarkBg
                          ? 'bg-[#FAF8F6] text-ink-primary hover:bg-white shadow-md'
                          : 'bg-apex-obsidian text-bg-commerce hover:bg-apex-charcoal shadow-md',
                      )}
                    >
                      {beat.cta.label}
                    </button>

                    {bIdx === 0 ? (
                      <a
                        href="#showcase-commerce"
                        className="border-b border-ink-primary/65 pb-0.5 text-xs sm:text-[13px] font-medium text-ink-primary transition-opacity hover:opacity-80"
                      >
                        شاهد التفاصيل
                      </a>
                    ) : null}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>

        {/* Desktop-Only Scroll Cue */}
        <div
          ref={scrollCueRef}
          aria-hidden="true"
          className="hidden md:inline-flex absolute bottom-7 start-[5vw] z-10 items-center gap-2.5 text-[10px] font-medium tracking-[0.18em] text-ink-secondary uppercase pointer-events-none"
        >
          <span>مرّر للأسفل</span>
          <span className="h-3.5 w-px bg-apex-gold-deep/75" />
        </div>
      </div>
    </section>
  );
}
