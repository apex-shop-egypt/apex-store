import { Link } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import type { Offer, Product } from '@/types/domain';
import { formatEgp } from '@/utils/currency';

export function ProductCard({ product }: { product: Product }) {
  const { addProduct } = useCart();
  const primaryImg = product.images.find((i) => i.isPrimary) ?? product.images[0];
  const hoverImg = product.images[1] ?? null;
  const isOutOfStock = product.stockQuantity <= 0;
  const isLowStock = !isOutOfStock && product.stockQuantity <= product.lowStockThreshold;
  const isNadure = product.productId === 'prod-nadure-drops';

  return (
    <article className="group flex flex-col rounded-[24px] border border-border-hairline bg-bg-surface p-4 sm:p-5 transition-all duration-300 hover:shadow-[0_20px_50px_rgba(22,20,18,0.06)]">
      <Link
        to={`/products/${product.slug}`}
        className="relative block aspect-[4/4.1] overflow-hidden rounded-[18px] bg-bg-card"
      >
        <img
          src={primaryImg?.url}
          alt={primaryImg?.altAr ?? product.nameAr}
          loading="lazy"
          className="h-full w-full object-cover transition-all duration-700 ease-out group-hover:scale-[1.03]"
        />
        {hoverImg ? (
          <img
            src={hoverImg.url}
            alt=""
            aria-hidden="true"
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 ease-out group-hover:opacity-100"
          />
        ) : null}

        {product.discountPercentage > 0 ? (
          <span className="absolute top-3 start-3 rounded-full bg-apex-obsidian px-3 py-1 text-[11px] font-semibold text-bg-commerce">
            خصم {product.discountPercentage}%
          </span>
        ) : (
          <span
            className={
              isNadure
                ? 'absolute top-3 start-3 rounded-full bg-nadure-tint/95 px-3 py-1 text-[10px] font-medium text-nadure-plum backdrop-blur-xs'
                : 'absolute top-3 start-3 rounded-full bg-creatine-tint/95 px-3 py-1 text-[10px] font-medium text-apex-gold-deep backdrop-blur-xs'
            }
          >
            {isNadure ? '300 قطرة · بدون مرارة' : '5 جم نقي · 15 شوت'}
          </span>
        )}

        {isOutOfStock ? (
          <span className="absolute bottom-3 end-3 rounded-full bg-red-700 px-3 py-1 text-[11px] font-medium text-white">
            نفذت الكمية
          </span>
        ) : isLowStock ? (
          <span className="absolute bottom-3 end-3 rounded-full bg-amber-100 px-3 py-1 text-[11px] font-medium text-amber-950">
            متبقي {product.stockQuantity} فقط
          </span>
        ) : (
          <span className="absolute bottom-3 end-3 rounded-full bg-white/90 px-3 py-1 text-[11px] font-medium text-ink-primary backdrop-blur-xs">
            متوفر ({product.stockQuantity})
          </span>
        )}
      </Link>

      <div className="mt-4 flex flex-1 flex-col justify-between gap-4">
        <div>
          <p className="text-[11px] font-medium tracking-[0.06em] text-ink-muted">
            {product.unitLabelAr}
          </p>
          <Link to={`/products/${product.slug}`} className="mt-1 block">
            <h3 className="text-lg sm:text-xl text-ink-primary">
              <span className="font-semibold">{product.titleBoldPart}</span>{' '}
              <span className="font-light text-ink-secondary">{product.titleLightPart}</span>
            </h3>
          </Link>
          <p className="mt-2 line-clamp-2 text-xs sm:text-[13px] leading-relaxed text-ink-secondary">
            {product.shortDescriptionAr}
          </p>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-border-hairline pt-3.5">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-semibold text-ink-primary">
              {formatEgp(product.priceEgp)}
            </span>
            {product.discountPriceEgp !== null && product.originalPriceEgp > product.priceEgp ? (
              <span className="text-xs text-ink-muted line-through">
                {formatEgp(product.originalPriceEgp)}
              </span>
            ) : null}
          </div>

          <button
            type="button"
            disabled={isOutOfStock}
            onClick={() => addProduct(product.productId, 1)}
            className="inline-flex items-center gap-1.5 rounded-full bg-apex-obsidian px-4.5 py-2 text-xs font-medium text-bg-commerce transition-all duration-150 hover:bg-apex-charcoal active:scale-[0.98] disabled:opacity-45 cursor-pointer"
          >
            <ShoppingBag className="h-3.5 w-3.5 text-apex-gold" />
            <span>أضف للسلة</span>
          </button>
        </div>
      </div>
    </article>
  );
}

export function OfferBundleCard({ offer }: { offer: Offer }) {
  const { addOfferBundle } = useCart();

  return (
    <article className="grid grid-cols-1 md:grid-cols-[0.95fr_1.05fr] gap-6 lg:gap-10 items-center rounded-[26px] border border-apex-bronze/30 bg-gradient-to-br from-bg-surface to-bg-card p-5 sm:p-8 text-ink-primary shadow-[0_20px_54px_rgba(22,20,18,0.06)]">
      <div className="relative aspect-[4/3] overflow-hidden rounded-[20px] bg-bg-card">
        <img
          src={offer.imageUrl}
          alt={offer.titleAr}
          loading="lazy"
          className="h-full w-full object-cover"
        />
        <span className="absolute top-3 start-3 rounded-full bg-creatine-tint/95 border border-apex-bronze/35 px-3.5 py-1 text-[11px] font-semibold text-apex-gold-deep backdrop-blur-xs">
          وفّر {formatEgp(offer.savingsEgp)} · خصم {offer.discountPercentage}%
        </span>
      </div>

      <div className="space-y-4">
        <p className="eyebrow-rule text-[11px] font-medium text-apex-gold-deep uppercase">
          VIP MONTHLY BUNDLE
        </p>
        <h3 className="text-2xl sm:text-3xl leading-tight text-ink-primary">
          <span className="font-semibold">{offer.titleBoldPart}</span>{' '}
          <span className="font-light text-ink-secondary">{offer.titleLightPart}</span>
        </h3>
        <p className="text-xs sm:text-sm leading-relaxed text-ink-secondary">
          {offer.descriptionAr}
        </p>
        <p className="text-xs font-medium text-apex-gold-deep">{offer.unitLabelAr}</p>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border-hairline pt-5">
          <div className="flex items-baseline gap-3">
            <span className="text-2xl sm:text-3xl font-semibold text-ink-primary">
              {formatEgp(offer.discountedPriceEgp)}
            </span>
            <span className="text-sm text-ink-muted line-through">
              {formatEgp(offer.originalPriceEgp)}
            </span>
          </div>

          <button
            type="button"
            onClick={() => addOfferBundle(offer.offerId, 1)}
            className="inline-flex items-center gap-2 rounded-full bg-apex-obsidian px-6 py-3 text-xs sm:text-sm font-semibold text-bg-commerce transition-all duration-150 hover:bg-apex-charcoal active:scale-[0.98] cursor-pointer"
          >
            <ShoppingBag className="h-4 w-4 text-apex-gold" />
            <span>أضف باكدج الشهر للسلة</span>
          </button>
        </div>
      </div>
    </article>
  );
}
