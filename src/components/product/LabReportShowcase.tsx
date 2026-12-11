import { useState } from 'react';
import {
  Award,
  CheckCircle2,
  Download,
  Expand,
  FileCheck2,
  FlaskConical,
  ShieldCheck,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { cn } from '@/utils/cn';

const LAB_METRICS = [
  { label: 'نسبة النقاء (Purity)', value: '100%', standard: 'ISO 1871 : 2009' },
  { label: 'البروتين الصافي (Protein)', value: '100%', standard: 'ISO 1871 : 2009' },
  { label: 'الشوائب والأجسام الغريبة', value: '0%', standard: 'فحص فيزيائي مباشر' },
  { label: 'نسبة الدهون (Fat Content)', value: '0%', standard: 'AOAC 963.15/2023' },
  { label: 'نسبة الرماد (Ash)', value: '0.05%', standard: 'ISO 2171 : 2023' },
  {
    label: 'المحتوى الميكروبي (TPC)',
    value: '1 × 10³ CFU/gm',
    standard: 'ISO 4833-1-2013 Amd 1:2022',
  },
];

const PDF_REPORT_URL = '/docs/creatine-lab-report-87260211890.pdf';
const PAGE_IMAGES = [
  {
    src: '/docs/lab-report-page-1.png',
    label: 'الصفحة 1 — جدول النتائج المعتمد',
    alt: 'التقرير الطبي الأصلي لمعمل ألفا AMG — الصفحة الأولى نتائج تحليل كرياتين مونوهيدريت #87260211890',
  },
  {
    src: '/docs/lab-report-page-2.png',
    label: 'الصفحة 2 — اعتماد د. م. عبدالمنعم',
    alt: 'التقرير الطبي الأصلي لمعمل ألفا AMG — الصفحة الثانية التوقيع المعتمد Dr M. Abdelmonaem',
  },
] as const;

interface LabReportShowcaseProps {
  compact?: boolean;
}

export function LabReportShowcase({ compact = false }: LabReportShowcaseProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activePage, setActivePage] = useState<0 | 1>(0);

  return (
    <section
      id="creatine-lab-report"
      aria-label="التقرير المخبري المعتمد لمنتج APEX Creatine One Shot"
      className={compact ? 'space-y-6' : 'py-16 sm:py-24 px-5 sm:px-8'}
    >
      <div className={compact ? '' : 'mx-auto max-w-[1200px]'}>
        <div className="rounded-[28px] border border-border-hairline bg-bg-surface shadow-[0_24px_60px_rgba(20,18,16,0.06)] overflow-hidden">
          {/* Header Strip — Warm Beige Luxury Editorial */}
          <div className="border-b border-border-hairline bg-creatine-tint/55 px-6 sm:px-9 py-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-apex-gold-deep border border-apex-bronze/25">
                  <ShieldCheck className="h-3.5 w-3.5 text-apex-bronze" />
                  شهادة تحليل مخبري معتمدة #87260211890
                </span>
                <span className="rounded-full bg-bg-card px-3 py-1 text-[11px] font-medium text-ink-secondary">
                  تاريخ التقرير: 18.02.2026
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl text-ink-primary tracking-tight">
                <span className="font-semibold">شفافية مختبرية 100%.</span>{' '}
                <span className="font-light text-ink-secondary">
                  التقرير الطبي الكامل مفتوح للمعاينة.
                </span>
              </h2>
              <p className="max-w-2xl text-xs sm:text-sm text-ink-secondary leading-relaxed">
                لأنك تستحق معرفة كل تفصيلة تدخل جسمك، نضع بين يديك نتيجة الفحص الفعلي لعينة{' '}
                <strong className="font-semibold text-ink-primary">
                  منتج كرياتين - مونوهيدريت
                </strong>{' '}
                الصادر من معامل{' '}
                <span className="font-semibold" dir="ltr">
                  Alfa Food &amp; Water Labs (AMG)
                </span>{' '}
                وموقّع من <span dir="ltr">Dr M. Abdelmonaem</span>.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-full border border-border-hairline bg-white px-4 py-2.5 text-xs font-medium text-ink-primary hover:bg-bg-card transition-colors cursor-pointer"
              >
                <Expand className="h-3.5 w-3.5 text-apex-bronze" />
                تكبير الشهادة
              </button>
              <a
                href={PDF_REPORT_URL}
                target="_blank"
                rel="noopener noreferrer"
                download="87260211890-منتج-كرياتين-مونوهيدريت.pdf"
                className="inline-flex items-center gap-2 rounded-full bg-apex-obsidian px-5 py-2.5 text-xs font-medium text-bg-commerce hover:bg-apex-charcoal transition-colors"
              >
                <Download className="h-3.5 w-3.5 text-apex-gold" />
                تحميل PDF الرسمي
              </a>
            </div>
          </div>

          {/* Body: Split Clinical Results & Always-Open Original Certificate Image */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
            {/* Structured Clinical Breakdown */}
            <div className="lg:col-span-6 p-6 sm:p-8 lg:border-l border-border-hairline bg-white space-y-6">
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-border-hairline">
                <div className="flex items-center gap-2.5">
                  <div className="h-10 w-10 rounded-2xl bg-creatine-tint flex items-center justify-center text-apex-gold-deep">
                    <FlaskConical className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-ink-primary">
                      النتائج القياسية المعتمدة — AMG Lab
                    </p>
                    <p className="text-[11px] text-ink-muted" dir="ltr">
                      Sample Code: 87260211890 · Creatine Monohydrate
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-semibold text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  مطابق 100%
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {LAB_METRICS.map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-2xl border border-border-hairline bg-bg-commerce/65 p-4 space-y-1 transition-colors hover:bg-bg-card/70"
                  >
                    <p className="text-[11px] text-ink-muted">{metric.label}</p>
                    <p className="text-xl font-bold text-ink-primary" dir="ltr">
                      {metric.value}
                    </p>
                    <p className="text-[10px] text-apex-gold-deep font-medium" dir="ltr">
                      {metric.standard}
                    </p>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl border border-apex-bronze/25 bg-creatine-tint/45 p-4 flex items-start gap-3">
                <Award className="h-5 w-5 shrink-0 text-apex-gold-deep mt-0.5" />
                <div className="space-y-1 text-xs leading-relaxed text-ink-secondary">
                  <p className="font-semibold text-ink-primary">
                    اعتماد رسمي: الرطوبة 11.13% · خالي تماماً من الدهون والشوائب
                  </p>
                  <p>
                    المعمل المعتمد: <span dir="ltr">Alfa Food &amp; Water Labs (AMG)</span> — موقّع
                    من <span dir="ltr">Dr M. Abdelmonaem</span> ومرفق الوثيقة الأصلية مفتوحة
                    للمراجعة الفورية بجانب هذا الملخص.
                  </p>
                </div>
              </div>
            </div>

            {/* Always-Open Crisp Original Certificate Document (No dark browser PDF chrome) */}
            <div className="lg:col-span-6 p-5 sm:p-7 bg-bg-card/65 flex flex-col justify-between gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-secondary px-1">
                <span className="inline-flex items-center gap-1.5 font-medium text-ink-primary">
                  <FileCheck2 className="h-4 w-4 text-apex-bronze" />
                  وثيقة التقرير الطبي الرسمية (مفتوحة وجاهزة)
                </span>
                <div className="inline-flex rounded-full bg-white p-0.5 border border-border-hairline">
                  <button
                    type="button"
                    onClick={() => setActivePage(0)}
                    className={cn(
                      'rounded-full px-3 py-1 text-[11px] font-medium transition-colors cursor-pointer',
                      activePage === 0 ? 'bg-apex-obsidian text-white' : 'text-ink-secondary',
                    )}
                  >
                    صفحة 1
                  </button>
                  <button
                    type="button"
                    onClick={() => setActivePage(1)}
                    className={cn(
                      'rounded-full px-3 py-1 text-[11px] font-medium transition-colors cursor-pointer',
                      activePage === 1 ? 'bg-apex-obsidian text-white' : 'text-ink-secondary',
                    )}
                  >
                    صفحة 2 (التوقيع)
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                aria-label="اضغط لتكبير صورة التقرير الطبي الرسمي"
                className="group relative block w-full overflow-hidden rounded-2xl border border-border-hairline bg-white shadow-sm text-start cursor-pointer"
              >
                <img
                  src={PAGE_IMAGES[activePage].src}
                  alt={PAGE_IMAGES[activePage].alt}
                  className="w-full h-auto max-h-[470px] object-contain mx-auto bg-white transition-transform duration-300 group-hover:scale-[1.01]"
                />
                <span className="absolute bottom-3 start-3 inline-flex items-center gap-1.5 rounded-full bg-bg-surface/95 backdrop-blur-sm border border-border-hairline px-3 py-1.5 text-[11px] font-medium text-ink-primary shadow-sm">
                  <Expand className="h-3 w-3 text-apex-bronze" />
                  {PAGE_IMAGES[activePage].label}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen Lightbox Modal for Crisp High-Resolution Reading */}
      <AnimatePresence>
        {isModalOpen ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-apex-obsidian/70 backdrop-blur-sm p-4 sm:p-6"
            onClick={() => setIsModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-4xl max-h-[92vh] flex flex-col rounded-[26px] border border-border-hairline bg-bg-surface overflow-hidden shadow-2xl"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-hairline bg-creatine-tint/50 px-6 py-4">
                <div>
                  <h3 className="text-sm sm:text-base font-semibold text-ink-primary">
                    التقرير الطبي المعتمد — عينة #87260211890 (منتج كرياتين - مونوهيدريت)
                  </h3>
                  <p className="text-[11px] text-ink-secondary">
                    Alfa Food &amp; Water Labs (AMG) · 18.02.2026
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="inline-flex rounded-full bg-white p-0.5 border border-border-hairline">
                    <button
                      type="button"
                      onClick={() => setActivePage(0)}
                      className={cn(
                        'rounded-full px-3 py-1 text-[11px] font-medium cursor-pointer',
                        activePage === 0 ? 'bg-apex-obsidian text-white' : 'text-ink-secondary',
                      )}
                    >
                      صفحة 1
                    </button>
                    <button
                      type="button"
                      onClick={() => setActivePage(1)}
                      className={cn(
                        'rounded-full px-3 py-1 text-[11px] font-medium cursor-pointer',
                        activePage === 1 ? 'bg-apex-obsidian text-white' : 'text-ink-secondary',
                      )}
                    >
                      صفحة 2
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    aria-label="إغلاق نافذة التقرير"
                    className="rounded-full bg-white p-2 text-ink-primary hover:bg-bg-card cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div className="p-4 bg-bg-card overflow-y-auto flex-1">
                <img
                  src={PAGE_IMAGES[activePage].src}
                  alt={PAGE_IMAGES[activePage].alt}
                  className="mx-auto w-full max-w-2xl rounded-xl bg-white shadow-sm"
                />
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}
