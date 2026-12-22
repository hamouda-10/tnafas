import React, { useMemo, useState } from 'react';
import { Search, Heart, Plus, Star, Check, SlidersHorizontal } from 'lucide-react';
import {
  CATEGORIES,
  PRODUCTS,
  Product,
  ProductCategory,
  formatPrice,
} from '../data/products';
import { ProductVisual } from './ProductVisual';

interface StoreSectionProps {
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

type SortMode = 'featured' | 'price-asc' | 'price-desc' | 'rating';

export const StoreSection: React.FC<StoreSectionProps> = ({
  favorites,
  onToggleFavorite,
  onSelectProduct,
  onQuickAdd,
}) => {
  const [activeCategory, setActiveCategory] = useState<ProductCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortMode>('featured');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = PRODUCTS.filter((p) => {
      if (onlyFavorites && !favorites.includes(p.id)) return false;
      if (activeCategory !== 'all' && p.category !== activeCategory) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') sorted.sort((a, b) => a.price - b.price);
    else if (sortBy === 'price-desc') sorted.sort((a, b) => b.price - a.price);
    else if (sortBy === 'rating') sorted.sort((a, b) => b.rating - a.rating);
    else sorted.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));

    return sorted;
  }, [activeCategory, searchQuery, sortBy, onlyFavorites, favorites]);

  const handleQuickAddClick = (e: React.MouseEvent, product: Product) => {
    e.stopPropagation();
    onQuickAdd(product);
    setRecentlyAddedId(product.id);
    window.setTimeout(() => setRecentlyAddedId((cur) => (cur === product.id ? null : cur)), 950);
  };

  return (
    <section
      id="store-section"
      className="relative mx-auto max-w-[1320px] px-5 py-20 sm:px-8 lg:py-28"
    >
      {/* Editorial Section Header */}
      <div className="reveal-item flex flex-col justify-between gap-6 border-b border-[#E5EAF2] pb-8 md:flex-row md:items-end">
        <div>
          <p className="text-[14px] text-[#5F6D88]">متجر أونديل · ١٦ منتجاً مختاراً</p>
          <h2 className="font-ruqaa mt-2 text-[clamp(2.4rem,4.5vw,3.8rem)] font-bold leading-[1.15] text-[#1C2438]">
            مقتنيات السكون اليومي
          </h2>
        </div>
        <p className="max-w-[440px] text-[15.5px] leading-relaxed text-[#3E4A62]">
          قطع صُمّمت بهدوء لتعيش معك في غرفة النوم ومكتب العمل: فواحات خزفية، أصوات بحر مسجّلة، عطور
          ليلية نقية وأدوات تنفس طبيعية.
        </p>
      </div>

      {/* Controls Bar: Categories, Search, Sort, Wishlist */}
      <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Category Segmented Tabs */}
        <div
          className="flex flex-wrap items-center gap-1.5 rounded-2xl bg-[#F2F4F8] p-1.5"
          role="tablist"
          aria-label="تصنيفات المنتجات"
        >
          {CATEGORIES.map((cat) => {
            const active = activeCategory === cat.id && !onlyFavorites;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setOnlyFavorites(false);
                  setActiveCategory(cat.id);
                }}
                className={`cursor-pointer whitespace-nowrap rounded-xl px-4 py-2 text-[13.5px] font-medium transition-all ${
                  active
                    ? 'bg-white text-[#1C2438] shadow-[0_2px_8px_rgba(28,36,56,0.06)]'
                    : 'text-[#5F6D88] hover:text-[#1C2438]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Search + Sort + Wishlist */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[210px] flex-1 sm:flex-none">
            <Search className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7A879F]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث عن منتج…"
              aria-label="ابحث في منتجات أونديل"
              className="h-10 w-full rounded-full border border-[#DCE3EF] bg-white pl-4 pr-10 text-[13.5px] text-[#1C2438] placeholder:text-[#8A97AF] transition-colors focus:border-[#345986]"
            />
          </div>

          <div className="relative flex items-center">
            <SlidersHorizontal className="pointer-events-none absolute right-3.5 h-3.5 w-3.5 text-[#5F6D88]" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortMode)}
              aria-label="ترتيب المنتجات"
              className="h-10 cursor-pointer appearance-none rounded-full border border-[#DCE3EF] bg-white pl-6 pr-9 text-[13px] font-medium text-[#1C2438]"
            >
              <option value="featured">الأبرز أولاً</option>
              <option value="price-asc">السعر: الأقل أولاً</option>
              <option value="price-desc">السعر: الأعلى أولاً</option>
              <option value="rating">الأعلى تقييماً</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => setOnlyFavorites((v) => !v)}
            aria-pressed={onlyFavorites}
            className={`flex h-10 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border px-4 text-[13px] font-medium transition-colors ${
              onlyFavorites
                ? 'border-[#345986] bg-[#345986] text-white'
                : 'border-[#DCE3EF] bg-white text-[#3E4A62] hover:border-[#1C2438] hover:text-[#1C2438]'
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${onlyFavorites ? 'fill-white' : ''}`} />
            <span>المفضلة</span>
            {favorites.length > 0 && (
              <span className="tabular-nums opacity-85">({favorites.length})</span>
            )}
          </button>
        </div>
      </div>

      {/* Results Count */}
      <div className="mt-5 text-[13px] text-[#5F6D88]">
        عرض{' '}
        <span className="tabular-nums font-semibold text-[#1C2438]">
          {filteredProducts.length}
        </span>{' '}
        من أصل {PRODUCTS.length} منتجاً
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="mt-10 rounded-[24px] border border-[#E5EAF2] bg-[#FAFBFD] py-20 text-center">
          <h3 className="font-ruqaa text-[28px] font-bold text-[#1C2438]">
            لم نعثر على نتائج مطابقة
          </h3>
          <p className="mt-2 text-[14px] text-[#5F6D88]">
            جرّب كلمة بحث مختلفة أو استعرض جميع التصنيفات.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setActiveCategory('all');
              setOnlyFavorites(false);
            }}
            className="mt-5 cursor-pointer rounded-full bg-[#1C2438] px-6 py-2.5 text-[13.5px] font-medium text-white"
          >
            عرض جميع المنتجات
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-x-7 gap-y-11 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product) => {
            const isFav = favorites.includes(product.id);
            const isAdded = recentlyAddedId === product.id;

            return (
              <article
                key={product.id}
                onClick={() => onSelectProduct(product)}
                className="group flex cursor-pointer flex-col transition-transform duration-300 hover:-translate-y-1"
              >
                {/* Uniform 4:3 Image Frame */}
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[22px] bg-[#EEF1F6]">
                  <ProductVisual
                    artType={product.artType}
                    image={product.image}
                    alt={product.name}
                  />

                  {/* Favorite Toggle */}
                  <button
                    type="button"
                    aria-label={isFav ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFavorite(product.id);
                    }}
                    className={`absolute left-3.5 top-3.5 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/90 shadow-sm transition-colors ${
                      isFav ? 'text-[#345986]' : 'text-[#5F6D88] hover:text-[#1C2438]'
                    }`}
                  >
                    <Heart className={`h-4 w-4 ${isFav ? 'fill-[#345986]' : ''}`} />
                  </button>

                  {/* Quick Add Button */}
                  <button
                    type="button"
                    onClick={(e) => handleQuickAddClick(e, product)}
                    aria-label={`أضف ${product.name} إلى السلة`}
                    className={`absolute bottom-3.5 right-3.5 flex h-10 cursor-pointer items-center gap-1.5 rounded-full px-4 text-[13px] font-medium text-white shadow-[0_6px_18px_rgba(28,36,56,0.18)] transition-all duration-200 ${
                      isAdded
                        ? 'bg-[#2C6E58]'
                        : 'bg-[#1C2438] opacity-95 hover:bg-[#345986] sm:translate-y-2 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100'
                    }`}
                  >
                    {isAdded ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                    <span>{isAdded ? 'أُضيف' : 'أضف للسلة'}</span>
                  </button>
                </div>

                {/* Clean Unboxed Card Metadata */}
                <div className="mt-4 flex flex-1 flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-[12.5px] text-[#5F6D88]">
                      <span>{product.categoryLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{product.availability}</span>
                    </div>
                    <div className="mt-1 flex items-start justify-between gap-3">
                      <h3 className="font-ruqaa text-[25px] font-bold leading-snug text-[#1C2438] transition-colors group-hover:text-[#345986]">
                        {product.name}
                      </h3>
                      <div className="shrink-0 text-left">
                        <div className="tabular-nums text-[16px] font-semibold text-[#1C2438]">
                          {formatPrice(product.price)}
                        </div>
                        {product.oldPrice && (
                          <div className="tabular-nums text-[12.5px] text-[#8A97AF] line-through">
                            {formatPrice(product.oldPrice)}
                          </div>
                        )}
                      </div>
                    </div>
                    <p className="mt-1.5 text-[14px] leading-relaxed text-[#4C5970]">
                      {product.tagline}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-[#EDF1F7] pt-3 text-[12.5px] text-[#5F6D88]">
                    <span className="inline-flex items-center gap-1">
                      <Star className="h-3.5 w-3.5 fill-[#345986] text-[#345986]" />
                      <span className="tabular-nums font-medium text-[#1C2438]">
                        {product.rating}
                      </span>
                      <span>({product.reviewsCount} تقييم)</span>
                    </span>
                    <span className="font-medium text-[#345986]">التفاصيل ←</span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
