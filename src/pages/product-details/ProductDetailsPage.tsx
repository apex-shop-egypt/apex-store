import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, Minus, Plus, ShoppingBag } from 'lucide-react';
import { LabReportShowcase } from '@/components/product/LabReportShowcase';
import { ProductCard } from '@/components/product/ProductCard';
import { useCart } from '@/contexts/CartContext';
import { useStoreCatalog } from '@/contexts/StoreCatalogContext';
import { formatEgp } from '@/utils/currency';
import { cn } from '@/utils/cn';

export function ProductDetailsPage() {
  const { slug } = useParams<{ slug: string }>();
  const { products } = useStoreCatalog();
  const { addProduct } = useCart();

  const product = products.find((p) => p.slug === slug) ?? products[0];
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setActiveImageIdx(0);
    setQuantity(1);
  }, [slug]);

  if (!product) {
    return (
      <div className="mx-auto max-w-4xl px-5 pt-32 pb-20 text-center">
        <h1 className="text-2xl font-semibold">المنتج غير موجود</h1>
        <Link to="/shop" className="mt-4 inline-block text-sm underline">
          العودة للمتجر
        </Link>
      </div>
    );
  }

  const activeImg = product.images[activeImageIdx] ?? product.images[0];
  const relatedProducts = products.filter((p) => p.productId !== product.productId);
  const isOutOfStock = product.stockQuantity <= 0;

  return (
    <div className="mx-auto max-w-[1080px] px-5 sm:px-8 pt-28 pb-20 space-y-16">
      <nav aria-label="مسار التنقل" className="text-xs text-ink-muted flex items-center gap-2">
        <Link to="/" className="hover:text-ink-primary">
          الرئيسية
        </Link>
        <span>/</span>
        <Link to="/shop" className="hover:text-ink-primary">
          المتجر
        </Link>
        <span>/</span>
        <span className="text-ink-primary font-medium">{product.nameAr}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-[0.95fr_1.05fr] gap-10 items-start">
        {/* 4-Angle Visual Campaign Gallery */}
        <div className="space-y-3">
          <div className="aspect-[4/4.2] overflow-hidden rounded-[22px] bg-bg-card shadow-[0_18px_48px_rgba(22,20,18,0.06)]">
            <img
              src={activeImg?.url}
              alt={activeImg?.altAr ?? product.nameAr}
              className="h-full w-full object-cover"
            />
          </div>

          {product.images.length > 1 ? (
            <div className="grid grid-cols-4 gap-2.5">
              {product.images.map((img, idx) => (
                <button
                  key={img.fileId}
                  type="button"
                  aria-label={`عرض صورة ${idx + 1}: ${img.altAr}`}
                  onClick={() => setActiveImageIdx(idx)}
                  className={cn(
                    'aspect-square overflow-hidden rounded-xl border-2 transition-all cursor-pointer bg-bg-card',
                    idx === activeImageIdx
                      ? 'border-apex-obsidian opacity-100'
                      : 'border-transparent opacity-60 hover:opacity-100',
                  )}
                >
                  <img src={img.url} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {/* Product Info */}
        <div className="space-y-6">
          <div>
            <p className="eyebrow-rule text-[11px] font-medium text-ink-muted uppercase">
              {product.sku} · {product.unitLabelAr}
            </p>
            <h1 className="mt-2 text-3xl sm:text-4xl text-ink-primary">
              <span className="font-semibold">{product.titleBoldPart}</span>{' '}
              <span className="font-light text-ink-secondary">{product.titleLightPart}</span>
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
              {product.descriptionAr}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="text-3xl font-semibold text-ink-primary">
              {formatEgp(product.priceEgp)}
            </span>
            {product.discountPriceEgp !== null && product.originalPriceEgp > product.priceEgp ? (
              <>
                <span className="text-base text-ink-muted line-through">
                  {formatEgp(product.originalPriceEgp)}
                </span>
                <span className="rounded-full bg-apex-obsidian px-3 py-1 text-xs font-semibold text-bg-commerce">
                  خصم {product.discountPercentage}%
                </span>
              </>
            ) : null}
            <span className="ms-auto rounded-full border border-border-hairline bg-bg-surface px-3 py-1 text-xs text-ink-secondary">
              {isOutOfStock ? 'غير متوفر حالياً' : `الكمية المتاحة: ${product.stockQuantity}`}
            </span>
          </div>

          {/* 4-Row Specification List */}
          <dl className="space-y-3 border-y border-border-hairline py-4 text-xs sm:text-[13px]">
            {product.specs.map((row) => (
              <div key={row.keyLabel} className="grid grid-cols-[125px_1fr] gap-4">
                <dt className="font-medium text-ink-muted">{row.keyLabel}</dt>
                <dd className="text-ink-primary">{row.valueText}</dd>
              </div>
            ))}
          </dl>

          {/* Quantity & Add to Cart */}
          <div className="flex flex-wrap items-center gap-4">
            <div className="inline-flex items-center rounded-full border border-border-hairline bg-bg-surface px-2 py-1">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="تقليل الكمية"
                className="p-2 text-ink-secondary hover:text-ink-primary cursor-pointer"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="min-w-8 text-center text-sm font-semibold">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(product.stockQuantity, q + 1))}
                aria-label="زيادة الكمية"
                className="p-2 text-ink-secondary hover:text-ink-primary cursor-pointer"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={isOutOfStock}
              onClick={() => addProduct(product.productId, quantity)}
              className="flex-1 min-w-[200px] inline-flex items-center justify-center gap-2 rounded-full bg-apex-obsidian px-7 py-3.5 text-sm font-semibold text-bg-commerce transition-all duration-150 hover:bg-apex-charcoal active:scale-[0.99] disabled:opacity-45 cursor-pointer"
            >
              <ShoppingBag className="h-4 w-4 text-apex-gold" />
              <span>أضف للسلة · {formatEgp(product.priceEgp * quantity)}</span>
            </button>
          </div>

          {/* Benefits & Usage Instructions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
            <div className="rounded-2xl border border-border-hairline bg-bg-surface p-5 space-y-3">
              <h2 className="text-sm font-semibold text-ink-primary">أبرز الفوائد</h2>
              <ul className="space-y-2 text-xs leading-relaxed text-ink-secondary">
                {product.benefitsAr.map((b) => (
                  <li key={b} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-apex-gold-deep" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-border-hairline bg-bg-surface p-5 space-y-3">
              <h2 className="text-sm font-semibold text-ink-primary">طريقة الاستخدام</h2>
              <ol className="space-y-2 text-xs leading-relaxed text-ink-secondary">
                {product.instructionsAr.map((step, i) => (
                  <li key={step} className="flex items-start gap-2">
                    <span className="font-semibold text-ink-muted">0{i + 1}</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>

      {/* Expanded Studio & Lifestyle Campaign Gallery */}
      {product.images.length >= 2 ? (
        <section className="space-y-4 border-t border-border-hairline pt-12">
          <p className="eyebrow-rule text-[11px] font-medium text-ink-muted uppercase">
            CAMPAIGN GALLERY
          </p>
          <h2 className="text-2xl font-semibold text-ink-primary">معرض الحملة والتفاصيل عن قرب</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {product.images.slice(1).map((img, i) => (
              <figure
                key={`${img.fileId}-${i}`}
                className="overflow-hidden rounded-[22px] border border-border-hairline bg-bg-surface"
              >
                <div className="aspect-[4/3] overflow-hidden bg-bg-card">
                  <img
                    src={img.url}
                    alt={img.altAr}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                  />
                </div>
                <figcaption className="px-4 py-3 text-xs font-medium text-ink-secondary">
                  {img.altAr}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      ) : null}

      {/* Clinical Lab Report Open Showcase on Creatine Monohydrate Product */}
      {product.slug.includes('creatine') || product.productId.includes('creatine') ? (
        <div className="border-t border-border-hairline pt-12">
          <LabReportShowcase compact />
        </div>
      ) : null}

      {/* Related Products */}
      {relatedProducts.length > 0 ? (
        <section className="space-y-6 border-t border-border-hairline pt-12">
          <h2 className="text-2xl font-semibold text-ink-primary">منتجات مكملة لروتينك</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel.productId} product={rel} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
