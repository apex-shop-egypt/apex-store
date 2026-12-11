import { isFirebaseConfigured } from '@/services/firebase/config';
import type { Category, Offer, Order, Product, StorePublicSettings } from '@/types/domain';

/**
 * PHASE 2 DEVELOPMENT FIXTURES FLAG
 * Automatically disabled once Firebase web config is provided in Phase 3.
 * Clearly labeled in the UI so fixture data is never presented as live production data.
 */
export const IS_DEV_FIXTURE_MODE = !isFirebaseConfigured();

export const EGYPT_GOVERNORATES: readonly string[] = [
  'القاهرة',
  'الجيزة',
  'الإسكندرية',
  'الدقهلية',
  'الشرقية',
  'المنوفية',
  'القليوبية',
  'البحيرة',
  'الغربية',
  'بورسعيد',
  'السويس',
  'الإسماعيلية',
  'دمياط',
  'كفر الشيخ',
  'الفيوم',
  'بني سويف',
  'المنيا',
  'أسيوط',
  'سوهاج',
  'قنا',
  'الأقصر',
  'أسوان',
  'البحر الأحمر',
  'الوادي الجديد',
  'مطروح',
  'شمال سيناء',
  'جنوب سيناء',
];

export const DEV_STORE_SETTINGS: StorePublicSettings = {
  storeName: 'APEX',
  taglineAr: 'أداء أقوى ونمط حياة صحي بدون تنازلات.',
  aboutShortAr:
    'في APEX، بنقدملك منتجات ذكية وعملية مصممة خصيصاً للرياضيين وأصحاب اللايف ستايل الصحي — جرعتك الدقيقة من الطاقة والتحلية بدون سعرات إضافية.',
  aboutFullAr:
    'بدأت APEX من فكرة بسيطة: ليه المكملات الغذائية والبدائل الصحية تكون معقدة أو غير عملية في يومك؟ هدفنا في APEX إننا نوفر للرياضيين وكل شخص مهتم بصحته حلول ذكية، نقية، وسهلة الاستخدام في أي وقت وأي مكان. سواء كنت محتاج جرعة كرياتين دقيقة وسريعة الامتصاص قبل أو بعد تمرينك من خلال Creatine One Shot، أو عايز تستمتع بمشروباتك المفضلة بدون سعرات السكر الزيادة مع Nadure Drops — إحنا هنا علشان نساعدك توصل لأعلى مستوى من الأداء وتلتزم بنمط حياتك الصحي بأبسط طريقة ممكنة.',
  contactEmail: 'apex.shop.egypt@gmail.com',
  contactPhone: null,
  whatsappNumber: null,
  shippingFeeEgp: 80,
  shippingZones: {
    beniSuefWestEgp: 30,
    beniSuefEastEgp: 55,
    otherGovernoratesEgp: 80,
  },
  codEnabled: true,
  estimatedDeliveryAr: '2 إلى 3 أيام عمل لجميع محافظات مصر (بني سويف خلال 24-48 ساعة)',
  returnPolicySummaryAr:
    'استرجاع أو استبدال خلال 14 يوماً بشرط أن يكون المنتج في حالته الأصلية غير مفتوح وبختم المصنع (Sealed).',
  currency: 'EGP',
  paymentAccounts: [
    {
      id: 'primary-wallet-instapay',
      number: '01023008628',
      recipientName: 'APEX Store (رقم الهاتف)',
      supportsWallet: true,
      supportsInstaPay: true,
      instructionsAr:
        'قم بالتحويل إلى الرقم عبر تطبيق إنستا باي (برقم الهاتف فقط) أو أي محفظة إلكترونية، ثم ارفع صورة إيصال التحويل.',
      isActive: true,
    },
    {
      id: 'secondary-wallet-only',
      number: '01094833047',
      recipientName: 'APEX Store (محفظة فقط)',
      supportsWallet: true,
      supportsInstaPay: false,
      instructionsAr:
        'هذا الرقم مخصص للتحويل عبر المحفظة الإلكترونية فقط (فودافون كاش / أورنج / اتصالات / وي).',
      isActive: true,
    },
  ],
  socialLinks: {},
};

export const DEV_CATEGORIES: Category[] = [
  {
    categoryId: 'cat-performance',
    nameAr: 'مكملات الأداء والطاقة',
    nameEn: 'Performance Supplements',
    slug: 'performance',
    descriptionAr: 'جرعات دقيقة وسريعة الامتصاص لدعم القوة والاستشفاء في التمرين.',
    accentHex: '#B8862D',
    sortOrder: 1,
    isActive: true,
  },
  {
    categoryId: 'cat-sweeteners',
    nameAr: 'بدائل السكر والدايت',
    nameEn: 'Diet & Sugar Alternatives',
    slug: 'sweeteners',
    descriptionAr: 'تحلية ذكية منخفضة السعرات الحرارية بدون مرارة لمشروباتك اليومية.',
    accentHex: '#6D2882',
    sortOrder: 2,
    isActive: true,
  },
  {
    categoryId: 'cat-bundles',
    nameAr: 'باقات التوفير',
    nameEn: 'Value Bundles',
    slug: 'bundles',
    descriptionAr: 'عروض مجمعة بأفضل قيمة شهرية للاستمرارية بدون انقطاع.',
    accentHex: '#141210',
    sortOrder: 3,
    isActive: true,
  },
];

export const DEV_PRODUCTS: Product[] = [
  {
    productId: 'prod-creatine-oneshot',
    nameAr: 'APEX Creatine One Shot',
    nameEn: 'APEX Creatine One Shot',
    titleBoldPart: 'APEX Creatine',
    titleLightPart: 'One Shot.',
    slug: 'apex-creatine-one-shot',
    shortDescriptionAr:
      'كرياتين مونوهيدرات نقي (Micronized) في 15 كيس فردي — 5 جرام صافي في جيبك بدون سكوب أو فوضى.',
    descriptionAr:
      'كرياتين مونوهيدرات نقي (Micronized) سريع الامتصاص. العبوة تحتوي على 15 كيس فردي (One Shot)، كل كيس بتركيز 5 جرام كرياتين صافي — جرعتك اليومية جاهزة في جيبك في أي مكان بدون سكوب، بدون كلكعة، وبدون أي فوضى.',
    benefitsAr: [
      '100% كرياتين مونوهيدرات نقي ميكرونايزد لسرعة الذوبان والامتصاص.',
      'جرعة يومية مضبوطة تماماً (5 جم صافي في كل كيس فردي).',
      'عملي في الجيم أو السفر أو الشغل — لا يحتاج سكوب أو برطمان ضخم.',
      'يمكن تناوله مباشرة (Dry Scoop آمن) مع الماء أو إذابته في ثوانٍ.',
    ],
    instructionsAr: [
      'افتح كيساً واحداً (5 جرام) يومياً في أي وقت قبل أو بعد التمرين.',
      'أفرغ المحتوى مباشرة في الفم واشرب كوب ماء، أو أذبه في كوب ماء أو عصير.',
      'حافظ على شرب كمية كافية من الماء يومياً لتحقيق أقصى استفادة عضلية.',
    ],
    specs: [
      { keyLabel: 'المكوّن الأساسي', valueText: 'كرياتين مونوهيدرات نقي (Micronized 100%)' },
      { keyLabel: 'تركيز الجرعة', valueText: '5 جرام كرياتين صافي في كل شوت' },
      { keyLabel: 'العبوة', valueText: '15 كيس فردي جاهز (One Shot Sachets)' },
      { keyLabel: 'الاستخدام', valueText: 'كيس واحد يومياً في أي وقت مع الماء' },
    ],
    images: [
      {
        fileId: 'camp-creatine-podium',
        url: '/campaign/prod-creatine-podium.png',
        altAr: 'عبوة وأكياس APEX Creatine One Shot على منصة الحجر الطبيعي',
        isPrimary: true,
        sortOrder: 1,
      },
      {
        fileId: 'camp-creatine-clean-luxury',
        url: '/campaign/hero-creatine-clean-luxury.jpg',
        altAr: 'عرض تحريري لعبوة وأكياس APEX Creatine One Shot مع كوب الماء',
        isPrimary: false,
        sortOrder: 2,
      },
      {
        fileId: 'camp-creatine-pocket-edc',
        url: '/campaign/camp-creatine-pocket-edc.jpg',
        altAr: 'أكياس APEX One Shot بحجم الجيب مع مستلزمات يومك العملية',
        isPrimary: false,
        sortOrder: 3,
      },
      {
        fileId: 'camp-creatine-gym-bottle',
        url: '/campaign/camp-creatine-gym-bottle.jpg',
        altAr: 'ذوبان فوري لكيس 5 جم كرياتين ميكرونايزد داخل زجاجة التمرين',
        isPrimary: false,
        sortOrder: 4,
      },
      {
        fileId: 'camp-creatine-macro-sachets',
        url: '/campaign/camp-creatine-macro-sachets.jpg',
        altAr: 'تكوين قريب لأكياس الجرعة الفردية ومسحوق الكرياتين الميكرونايزد النقي',
        isPrimary: false,
        sortOrder: 5,
      },
      {
        fileId: 'camp-creatine-micronized',
        url: '/campaign/story-creatine-micronized.png',
        altAr: 'مسحوق الكرياتين الميكرونايزد فائق النقاء أثناء الذوبان',
        isPrimary: false,
        sortOrder: 6,
      },
      {
        fileId: 'camp-creatine-lifestyle',
        url: '/campaign/prod-creatine-lifestyle.png',
        altAr: 'أكياس APEX One Shot العملية أثناء التمرين',
        isPrimary: false,
        sortOrder: 7,
      },
      {
        fileId: 'camp-creatine-hero',
        url: '/campaign/hero-creatine-studio.png',
        altAr: 'عرض استوديو بيج فاتح دافئ لعبوة APEX Creatine One Shot',
        isPrimary: false,
        sortOrder: 8,
      },
    ],
    originalPriceEgp: 400,
    discountPriceEgp: null,
    priceEgp: 400,
    discountPercentage: 0,
    activeOfferId: 'offer-creatine-bundle',
    sku: 'APX-CR-15',
    unitLabelAr: 'علبة 15 شوت · 5 جم/شوت',
    stockQuantity: 25,
    lowStockThreshold: 5,
    categoryId: 'cat-performance',
    themeAccent: {
      primaryHex: '#B8862D',
      secondaryHex: '#EFEAE2',
      surfaceMode: 'light',
    },
    isActive: true,
    isFeatured: true,
  },
  {
    productId: 'prod-nadure-drops',
    nameAr: 'Nadure Drops (ناديور دروبس)',
    nameEn: 'Nadure Liquid Sucralose Drops',
    titleBoldPart: 'Nadure Drops',
    titleLightPart: 'تحلية بدون تنازل.',
    slug: 'nadure-liquid-drops',
    shortDescriptionAr:
      'بديل السكر السائل (Liquid Sucralose) للرياضيين والدايت والكيتو — 300 نقطة بدون مرارة.',
    descriptionAr:
      'بديل السكر السائل (Liquid Sucralose) المصمم خصيصاً للرياضيين وأنظمة الدايت (Gym Friendly). عبوة 15 مل اقتصادية تكفي حتى 300 نقطة، تمنحك طعم التحلية المثالي لمشروباتك الساخنة والباردة بأقل سعرات حرارية وبدون مرارة أو طعم غير مرغوب.',
    benefitsAr: [
      'عبوة 15 مل اقتصادية مركّزة تكفي حتى 300 نقطة.',
      'نقطة واحدة أو نقطتان تكفيان لتحلية الكوب بالكامل بطعم قريب للسكر الطبيعي.',
      'خالي من المرارة والطعم المعدني اللاحق (Zero Bitter Aftertaste).',
      'مثالي لأنظمة الدايت، التنشيف، والكيتو في القهوة والشاي والسموذي.',
    ],
    instructionsAr: [
      'أضف نقطة واحدة إلى نقطتين فقط على مشروبك الساخن أو البارد أو الشوفان.',
      'قلّب بخفة — يذوب فوراً بدون ترسيب أو انتظار.',
      'احفظ العبوة في درجة حرارة الغرفة مع إغلاق الغطاء بإحكام.',
    ],
    specs: [
      { keyLabel: 'المكوّن الأساسي', valueText: 'سكرالوز سائل نقي (Liquid Sucralose)' },
      { keyLabel: 'السعة وعدد الجرعات', valueText: 'عبوة 15 مل · تكفي حتى 300 نقطة' },
      { keyLabel: 'الأنظمة المناسبة', valueText: 'Gym Friendly · الدايت · التنشيف · الكيتو' },
      { keyLabel: 'المذاق', valueText: 'حلاوة نقية بدون مرارة أو Aftertaste' },
    ],
    images: [
      {
        fileId: 'camp-nadure-podium',
        url: '/campaign/prod-nadure-podium.png',
        altAr: 'عبوة Nadure Drops على منصة الحجر الطبيعي',
        isPrimary: true,
        sortOrder: 1,
      },
      {
        fileId: 'camp-nadure-iced-coffee',
        url: '/campaign/camp-nadure-iced-coffee.jpg',
        altAr: 'تحلية القهوة المثلجة بقطرات Nadure بدون سعرات حرارية',
        isPrimary: false,
        sortOrder: 2,
      },
      {
        fileId: 'camp-nadure-macro-dropper',
        url: '/campaign/camp-nadure-macro-dropper.jpg',
        altAr: 'نقطة تحلية نقية من عبوة Nadure في فنجان الإسبريسو الصباحي',
        isPrimary: false,
        sortOrder: 3,
      },
      {
        fileId: 'camp-nadure-keto-breakfast',
        url: '/campaign/camp-nadure-keto-breakfast.jpg',
        altAr: 'روتين الفطار الصحي والدايت والكيتو مع Nadure Drops',
        isPrimary: false,
        sortOrder: 4,
      },
      {
        fileId: 'camp-nadure-splash',
        url: '/campaign/story-nadure-splash.png',
        altAr: 'قطرة Nadure النقية أثناء السقوط في الماء',
        isPrimary: false,
        sortOrder: 5,
      },
      {
        fileId: 'camp-nadure-ritual',
        url: '/campaign/story-lifestyle-ritual.png',
        altAr: 'روتين الصباح مع القهوة المثلجة وقطرات Nadure',
        isPrimary: false,
        sortOrder: 6,
      },
      {
        fileId: 'dev-nadure-sport',
        url: '/dev-media/nadure-drops.jpeg',
        altAr: 'Nadure Drops في الجيم مع مستلزمات التمرين',
        isPrimary: false,
        sortOrder: 7,
      },
    ],
    originalPriceEgp: 250,
    discountPriceEgp: null,
    priceEgp: 250,
    discountPercentage: 0,
    activeOfferId: null,
    sku: 'NDR-DRP-15',
    unitLabelAr: 'عبوة 15 مل · 300 نقطة',
    stockQuantity: 40,
    lowStockThreshold: 8,
    categoryId: 'cat-sweeteners',
    themeAccent: {
      primaryHex: '#6D2882',
      secondaryHex: '#EFEAE2',
      surfaceMode: 'light',
    },
    isActive: true,
    isFeatured: true,
  },
];

export const DEV_OFFERS: Offer[] = [
  {
    offerId: 'offer-creatine-bundle',
    titleAr: 'عرض التوفير: باكدج APEX Creatine',
    titleBoldPart: 'باكدج الشهر الكامل.',
    titleLightPart: 'وفّر 200 ج.م.',
    slug: 'apex-creatine-bundle',
    descriptionAr:
      'وفر 200 جنيه واحصل على عبوتين من APEX Creatine One Shot (إجمالي 30 شوت تكفيك شهر كامل من التمرين المتواصل بأعلى أداء وبأفضل قيمة).',
    offerType: 'BUNDLE',
    bundleItems: [{ productId: 'prod-creatine-oneshot', quantity: 2 }],
    originalPriceEgp: 800,
    discountedPriceEgp: 600,
    discountPercentage: 25,
    savingsEgp: 200,
    imageUrl: '/campaign/bundle-two-boxes-vip.png',
    unitLabelAr: 'علبتان (30 شوت — 20 ج.م للشوت)',
    isActive: true,
  },
];

export const DEV_FAQS: Array<{ id: string; question: string; answer: string }> = [
  {
    id: 'faq-1',
    question: 'إزاي أستخدم كيس Creatine One Shot؟',
    answer:
      'كل كيس فيه 5 جرام كرياتين مونوهيدرات ميكرونايزد (الجرعة اليومية الكاملة). تقدر تفضيه مباشرة في بقك وتاخد وراه مية (Dry Scoop آمن وسريع)، أو تدوبه في كوباية مية أو عصير في ثواني.',
  },
  {
    id: 'faq-2',
    question: 'هل كرياتين Apex محتاج فترة تحميل (Loading Phase)؟',
    answer:
      'تقدر تاخد كيس واحد (5 جرام) يومياً بانتظام وهتلاحظ النتيجة خلال أسبوعين لـ 3 أسابيع، أو تاخد 4 أكياس متفرقين على مدار اليوم لمدة 5 أيام كفترة تحميل وبعدها تكمل بكيس واحد يومياً.',
  },
  {
    id: 'faq-3',
    question: 'قطرات Nadure Drops تكفي كام مرة وهل طعمها فيه مرارة؟',
    answer:
      'العبوة 15 مل فيها حوالي 300 نقطة. النقطة الواحدة أو النقطتين كافيين لتحلية الكوباية بالكامل بطعم قريب جداً للسكر الطبيعي وبدون أي مرارة أو Aftertaste.',
  },
  {
    id: 'faq-4',
    question: 'هل Nadure مناسب للدايت والكيتو؟',
    answer:
      'أيوة، مناسب تماماً لأنظمة الدايت، التنشيف، والكيتو لأنه منخفض السعرات الحرارية ومصمم خصيصاً للرياضيين.',
  },
];

export const DEV_TESTIMONIALS: Array<{
  id: string;
  name: string;
  role: string;
  quote: string;
}> = [
  {
    id: 't-1',
    name: 'كريم ع. — القاهرة',
    role: 'عينة عرض تطويرية (تُحدّث من الإدارة)',
    quote:
      'أكياس One Shot ريّحتني من شيل برطمان الكرياتين في شنطة الجيم — الكيس جاهز وبيدوب فوراً بدون أي تكتل.',
  },
  {
    id: 't-2',
    name: 'سارة م. — الإسكندرية',
    role: 'عينة عرض تطويرية (تُحدّث من الإدارة)',
    quote:
      'قطرتين بس من Nadure على قهوة الصبح بيدوا نفس طعم السكر بدون المرارة اللي في المحليّات التانية.',
  },
  {
    id: 't-3',
    name: 'أحمد ف. — الجيزة',
    role: 'عينة عرض تطويرية (تُحدّث من الإدارة)',
    quote: 'باكدج العلبتين بـ 600 جنيه اقتصادي جداً وكفّى معايا الشهر كله بالظبط 30 كيس.',
  },
];

export const DEV_SAMPLE_COUPONS: Record<
  string,
  { type: 'PERCENTAGE' | 'FIXED_EGP'; value: number; minOrderEgp: number }
> = {
  APEX10: { type: 'PERCENTAGE', value: 10, minOrderEgp: 250 },
  SAVE50: { type: 'FIXED_EGP', value: 50, minOrderEgp: 500 },
};

export const DEV_SAMPLE_ORDERS: Order[] = [
  {
    orderId: 'dev-ord-10001',
    orderNumber: 'APX-2026-10001',
    customerId: 'dev-user-1',
    items: [
      {
        kind: 'BUNDLE',
        refId: 'offer-creatine-bundle',
        titleAr: 'عرض التوفير: باكدج APEX Creatine (30 شوت)',
        unitOriginalPriceEgp: 800,
        unitFinalPriceEgp: 600,
        quantity: 1,
        lineTotalEgp: 600,
      },
    ],
    pricing: {
      subtotalEgp: 600,
      offerSavingsEgp: 200,
      couponCode: null,
      couponDiscountEgp: 0,
      shippingFeeEgp: 80,
      totalEgp: 680,
    },
    paymentType: 'ELECTRONIC',
    paymentMethod: 'INSTAPAY',
    paymentStatus: 'VERIFIED',
    orderStatus: 'SHIPPED',
    senderPhone: '01012345678',
    targetAccountNumber: '01023008628',
    shippingAddress: {
      recipientName: 'محمد طارق',
      phone: '01012345678',
      governorate: 'القاهرة',
      city: 'مدينة نصر',
      streetAddress: '14 شارع عباس العقاد',
      landmark: 'بجوار مكتبة سمير وعلي',
    },
    trackingInfo: {
      carrier: 'Bosta Express',
      trackingNumber: 'BST-8824109',
      estimatedDeliveryDays: '2 إلى 3 أيام عمل',
    },
    statusTimeline: [
      {
        fromStatus: null,
        toStatus: 'PENDING',
        note: 'تم استلام الطلب وإثبات الدفع للمراجعة.',
        timestamp: '2026-12-08T14:20:00Z',
      },
      {
        fromStatus: 'PENDING',
        toStatus: 'CONFIRMED',
        note: 'تمت مراجعة وتأكيد التحويل عبر إنستا باي.',
        timestamp: '2026-12-08T16:05:00Z',
      },
      {
        fromStatus: 'CONFIRMED',
        toStatus: 'PROCESSING',
        note: 'جاري تجهيز وتغليف الشحنة.',
        timestamp: '2026-12-09T09:30:00Z',
      },
      {
        fromStatus: 'PROCESSING',
        toStatus: 'SHIPPED',
        note: 'تم تسليم الشحنة لشركة الشحن.',
        timestamp: '2026-12-09T15:10:00Z',
      },
    ],
    rejectionReason: null,
    createdAt: '2026-12-08T14:20:00Z',
    confirmedAt: '2026-12-08T16:05:00Z',
  },
];

export const DEV_SAMPLE_NOTIFICATIONS: import('@/types/domain').CustomerNotification[] = [
  {
    notificationId: 'dev-notif-2',
    customerId: 'dev-user-1',
    orderId: 'dev-ord-10001',
    orderNumber: 'APX-2026-10001',
    type: 'ORDER_STATUS_UPDATED',
    titleAr: 'تحديث حالة الطلب APX-2026-10001',
    bodyAr: 'أصبحت حالة طلبك الآن: تم شحن الطلب مع شركة الشحن — رقم التتبع: BST-8824109',
    isRead: false,
    createdAt: '2026-12-09T15:10:00Z',
  },
  {
    notificationId: 'dev-notif-1',
    customerId: 'dev-user-1',
    orderId: 'dev-ord-10001',
    orderNumber: 'APX-2026-10001',
    type: 'PAYMENT_CONFIRMED',
    titleAr: 'تم تأكيد الدفع للطلب APX-2026-10001',
    bodyAr: 'شكراً لتسوقك معنا! تمت مراجعة إيصال الدفع وتأكيد طلبك بنجاح وجارٍ التجهيز.',
    isRead: true,
    createdAt: '2026-12-08T16:05:00Z',
  },
];
