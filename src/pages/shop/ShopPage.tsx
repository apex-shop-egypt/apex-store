import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { OfferBundleCard, ProductCard } from '@/components/product/ProductCard';
import { useStoreCatalog } from '@/contexts/StoreCatalogContext';
import { cn } from '@/utils/cn';

type SortOption = 'featured' | 'price-asc' | 'price-desc';

export function ShopPage() {
  const { categories, products, offers, isLoading } = useStoreCatalog();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') ?? 'all';
  const showBundlesOnly = searchParams.get('filter') === 'bundles';

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(
    showBundlesOnly ? 'bundles' : initialCategory,
  );
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      if (!p.isActive) return false;
      if (selectedCategory === 'bundles') return false;
      if (selectedCategory !== 'all') {
        const cat = categories.find((c) => c.slug === selectedCategory);
        if (cat && p.categoryId !== cat.categoryId) return false;
      }
      if (!q) return true;
      return (
        p.nameAr.toLowerCase().includes(q) ||
        p.nameEn.toLowerCase().includes(q) ||
        p.shortDescriptionAr.toLowerCase().includes(q)
      );
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.priceEgp - b.priceEgp);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.priceEgp - a.priceEgp);
    return [...list].sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
  }, [categories, products, query, selectedCategory, sortBy]);

  const handleSelectCategory = (slug: string) => {
    setSelectedCategory(slug);
    if (slug === 'all') {
      setSearchParams({});
    } else if (slug === 'bundles') {
      setSearchParams({ filter: 'bundles' });
    } else {
      setSearchParams({ category: slug });
    }
  };

  return (
    <div className="mx-auto max-w-[1080px] px-5 sm:px-8 pt-28 pb-20 space-y-10">
      <div className="space-y-2">
        <p className="eyebrow-rule text-[11px] font-medium text-ink-muted uppercase">SHOP</p>
        <h1 className="text-3xl sm:text-4xl text-ink-primary">
          <span className="font-semibold">متجر</span>{' '}
          <span className="font-light text-ink-secondary">المنتجات والباقات.</span>
        </h1>
        <p className="max-w-xl text-sm text-ink-secondary">
          جميع المنتجات النشطة مع الأسعار بالجنيه المصري، توافر المخزون، وعروض التوفير الشهرية.
        </p>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between rounded-[20px] border border-border-hairline bg-white p-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث عن منتج (مثال: Creatine أو Nadure)..."
            className="w-full rounded-full border border-border-hairline bg-bg-commerce py-2 ps-10 pe-4 text-xs sm:text-sm text-ink-primary placeholder:text-ink-muted focus:border-apex-gold-deep focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleSelectCategory('all')}
            className={cn(
              'rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer',
              selectedCategory === 'all'
                ? 'bg-apex-obsidian text-bg-commerce'
                : 'bg-bg-commerce text-ink-secondary hover:text-ink-primary',
            )}
          >
            الكل
          </button>
          {categories.map((cat) => (
            <button
              key={cat.categoryId}
              type="button"
              onClick={() => handleSelectCategory(cat.slug)}
              className={cn(
                'rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                selectedCategory === cat.slug
                  ? 'bg-apex-obsidian text-bg-commerce'
                  : 'bg-bg-commerce text-ink-secondary hover:text-ink-primary',
              )}
            >
              {cat.nameAr}
            </button>
          ))}

          <select
            aria-label="ترتيب المنتجات"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="rounded-full border border-border-hairline bg-white px-3 py-1.5 text-xs text-ink-primary"
          >
            <option value="featured">الأكثر تميزاً</option>
            <option value="price-asc">السعر: من الأقل للأعلى</option>
            <option value="price-desc">السعر: من الأعلى للأقل</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="rounded-2xl border border-border-hairline bg-white p-10 text-center text-sm text-ink-muted">
          جاري تحميل كتالوج APEX...
        </div>
      ) : null}

      {/* Special Bundles Section */}
      {(selectedCategory === 'all' || selectedCategory === 'bundles') && offers.length > 0 ? (
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-ink-primary">باقات وعروض التوفير</h2>
          <div className="space-y-4">
            {offers.map((offer) => (
              <OfferBundleCard key={offer.offerId} offer={offer} />
            ))}
          </div>
        </section>
      ) : null}

      {/* Products Grid */}
      {selectedCategory !== 'bundles' && !isLoading ? (
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-ink-primary">المنتجات الفردية</h2>
          {filteredProducts.length === 0 ? (
            <div className="rounded-2xl border border-border-hairline bg-white p-10 text-center text-sm text-ink-muted">
              لا توجد منتجات مطابقة لبحثك حالياً.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard key={product.productId} product={product} />
              ))}
            </div>
          )}
        </section>
      ) : null}
    </div>
  );
}
