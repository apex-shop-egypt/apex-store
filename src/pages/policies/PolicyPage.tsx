import { useStoreCatalog } from '@/contexts/StoreCatalogContext';
import { DEV_FAQS } from '@/data/devFixtures';

export type PolicySlug = 'about' | 'faq' | 'shipping' | 'returns' | 'privacy' | 'terms';

export function PolicyPage({ slug }: { slug: PolicySlug }) {
  const { settings } = useStoreCatalog();

  const policyBody: Record<PolicySlug, { title: string; eyebrow: string; paragraphs: string[] }> = {
    about: {
      eyebrow: 'OUR STORY',
      title: 'قصتنا — عن APEX',
      paragraphs: [settings.aboutFullAr],
    },
    faq: {
      eyebrow: 'FAQ',
      title: 'الأسئلة الشائعة',
      paragraphs: DEV_FAQS.map((f) => `${f.question}\n${f.answer}`),
    },
    shipping: {
      eyebrow: 'SHIPPING POLICY',
      title: 'سياسة الشحن والتوصيل',
      paragraphs: [
        'نطاق التوصيل: نوفر خدمة الشحن والتوصيل إلى جميع محافظات جمهورية مصر العربية.',
        `مدة التوصيل: ${settings.estimatedDeliveryAr}.`,
        `تكلفة الشحن: بني سويف غرب (${settings.shippingZones?.beniSuefWestEgp ?? 30} ج.م)، بني سويف شرق (${settings.shippingZones?.beniSuefEastEgp ?? 55} ج.م)، وباقي المحافظات شحن ثابت (${settings.shippingZones?.otherGovernoratesEgp ?? settings.shippingFeeEgp} ج.م).`,
        'الدفع متاح إلكترونياً (إنستا باي / المحافظ الإلكترونية) أو الدفع عند الاستلام بعد تأكيد الطلب عبر واتساب.',
      ],
    },
    returns: {
      eyebrow: 'RETURNS & EXCHANGES',
      title: 'سياسة الاسترجاع والاستبدال',
      paragraphs: [
        settings.returnPolicySummaryAr,
        'في حالة وصول منتج تالف أو غير مطابق للطلب، يتحمل متجر Apex كافة مصاريف الشحن والاستبدال بالكامل.',
        'في حالة رغبة العميل في الاسترجاع أو الاستبدال لأسباب شخصية (مع سلامة الغلاف الأصلي)، يتحمل العميل مصاريف الشحن.',
      ],
    },
    privacy: {
      eyebrow: 'PRIVACY POLICY',
      title: 'سياسة الخصوصية',
      paragraphs: [
        'يحترم متجر Apex خصوصية بياناتك بالكامل. المعلومات التي تقدمها عند إتمام الطلب (مثل الاسم، رقم الهاتف، العنوان، والبريد الإلكتروني) تُستخدم حصرياً لتجهيز وشحن طلباتك والتواصل معك بخصوصها أو لإرسال العروض في حال اشتراكك في القائمة البريدية.',
        'نحن نلتزم بعدم بيع أو مشاركة بياناتك الشخصية مع أي طرف ثالث إلا في حدود شركات الشحن لإتمام عملية التوصيل.',
      ],
    },
    terms: {
      eyebrow: 'TERMS & CONDITIONS',
      title: 'الشروط والأحكام',
      paragraphs: [
        'باستخدامك لموقع Apex وإتمام أي طلب، فإنك توافق على الشروط والأحكام الموضحة.',
        'جميع الأسعار المعلنة بالجنيه المصري وشاملة قيمة المنتج (تُضاف إليها مصاريف الشحن الموضحة عند إتمام الطلب).',
        'يحتفظ المتجر بالحق في تعديل الأسعار أو العروض الترويجية في أي وقت دون المساس بالطلبات التي تم تأكيدها بالفعل.',
        'منتجاتنا مخصصة للبالغين الأصحاء؛ يُنصح باستشارة الطبيب قبل استخدام أي مكمل غذائي في حالات الحمل، الرضاعة، أو وجود حالة طبية خاصة.',
      ],
    },
  };

  const doc = policyBody[slug];
  return (
    <article className="mx-auto max-w-3xl px-5 sm:px-8 pt-28 pb-20">
      <div className="rounded-[24px] border border-border-hairline bg-white p-7 sm:p-10 space-y-5">
        <p className="eyebrow-rule text-[11px] font-medium text-ink-muted uppercase">
          {doc.eyebrow}
        </p>
        <h1 className="text-3xl font-semibold text-ink-primary">{doc.title}</h1>
        <div className="space-y-4 text-sm leading-loose text-ink-secondary whitespace-pre-line">
          {doc.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </div>
    </article>
  );
}
