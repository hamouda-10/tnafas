import React, { useEffect, useState } from 'react';
import { X, Heart, Plus, Minus, ShoppingBag, Star, Check } from 'lucide-react';
import { Product, formatPrice } from '../data/products';
import { ProductVisual } from './ProductVisual';

interface ProductQuickViewProps {
  product: Product | null;
  isFavorite: boolean;
  onClose: () => void;
  onToggleFavorite: (id: string) => void;
  onAddToCart: (product: Product, variant: string, qty: number) => void;
}

export const ProductQuickView: React.FC<ProductQuickViewProps> = ({
  product,
  isFavorite,
  onClose,
  onToggleFavorite,
  onAddToCart,
}) => {
  const [selectedVariant, setSelectedVariant] = useState('');
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedVariant(product.variants[0] || '');
      setQty(1);
      setAdded(false);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, onClose]);

  if (!product) return null;

  const handleAdd = () => {
    onAddToCart(product, selectedVariant, qty);
    setAdded(true);
    window.setTimeout(() => {
      setAdded(false);
      onClose();
    }, 650);
  };

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-[#1C2438]/45 p-4 backdrop-blur-[4px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
    >
      <div
        className="animate-modal-in relative grid w-full max-w-[920px] grid-cols-1 overflow-hidden rounded-[28px] bg-white shadow-[0_28px_72px_rgba(28,36,56,0.26)] md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق النافذة"
          className="absolute left-4 top-4 z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/90 text-[#1C2438] shadow-sm transition-colors hover:bg-[#1C2438] hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Visual */}
        <div className="aspect-[4/3] w-full bg-[#EEF1F6] md:aspect-auto md:min-h-[460px]">
          <ProductVisual
            artType={product.artType}
            image={product.image}
            alt={product.name}
          />
        </div>

        {/* Details & Contiguous Purchase Module */}
        <div className="flex flex-col justify-between p-6 sm:p-8">
          <div>
            <div className="flex items-center gap-2 text-[13px] text-[#5F6D88]">
              <span>{product.categoryLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{product.availability}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-[#1C2438]">
                <Star className="h-3.5 w-3.5 fill-[#345986] text-[#345986]" />
                <span className="tabular-nums font-medium">{product.rating}</span>
                <span className="text-[#5F6D88]">({product.reviewsCount})</span>
              </span>
            </div>

            <h2 className="font-ruqaa mt-2 text-[34px] font-bold leading-snug text-[#1C2438]">
              {product.name}
            </h2>

            <div className="mt-2 flex items-baseline gap-3">
              <span className="tabular-nums text-[24px] font-semibold text-[#1C2438]">
                {formatPrice(product.price)}
              </span>
              {product.oldPrice && (
                <span className="tabular-nums text-[15px] text-[#8491AA] line-through">
                  {formatPrice(product.oldPrice)}
                </span>
              )}
            </div>

            <p className="mt-4 text-[15px] leading-relaxed text-[#3E4A62]">
              {product.description}
            </p>

            {/* Variants */}
            <div className="mt-5">
              <span className="block text-[13px] font-medium text-[#1C2438]">
                الخيار المتاح: <span className="text-[#5F6D88]">{selectedVariant}</span>
              </span>
              <div className="mt-2 flex flex-wrap gap-2">
                {product.variants.map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setSelectedVariant(v)}
                    className={`cursor-pointer rounded-full border px-4 py-1.5 text-[13px] transition-colors ${
                      selectedVariant === v
                        ? 'border-[#1C2438] bg-[#1C2438] text-white'
                        : 'border-[#DCE3EF] bg-white text-[#3E4A62] hover:border-[#345986]'
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>

            {/* Specs */}
            <dl className="mt-5 divide-y divide-[#EEF1F6] border-t border-b border-[#EEF1F6]">
              {product.specs.map((spec) => (
                <div key={spec.label} className="flex items-center justify-between py-2.5 text-[13px]">
                  <dt className="text-[#5F6D88]">{spec.label}</dt>
                  <dd className="font-medium text-[#1C2438]">{spec.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Purchase Actions */}
          <div className="mt-6 flex items-center gap-3">
            <div className="flex h-12 items-center rounded-full border border-[#DCE3EF] bg-[#F8F9FC] px-1">
              <button
                type="button"
                aria-label="تقليل الكمية"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-[#1C2438] hover:bg-white"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="tabular-nums w-8 text-center text-[15px] font-semibold text-[#1C2438]">
                {qty}
              </span>
              <button
                type="button"
                aria-label="زيادة الكمية"
                onClick={() => setQty((q) => Math.min(20, q + 1))}
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-[#1C2438] hover:bg-white"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              className={`flex h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full text-[15px] font-medium text-white transition-all ${
                added ? 'bg-[#2C6E58]' : 'bg-[#345986] hover:bg-[#1C2438]'
              }`}
            >
              {added ? <Check className="h-4 w-4" /> : <ShoppingBag className="h-4 w-4" />}
              <span>{added ? 'أُضيف إلى السلة' : 'أضف إلى السلة'}</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleFavorite(product.id)}
              aria-label={isFavorite ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
              className={`flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-colors ${
                isFavorite
                  ? 'border-[#345986] bg-[#EEF3FA] text-[#345986]'
                  : 'border-[#DCE3EF] text-[#5F6D88] hover:border-[#1C2438] hover:text-[#1C2438]'
              }`}
            >
              <Heart className={`h-5 w-5 ${isFavorite ? 'fill-[#345986]' : ''}`} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
