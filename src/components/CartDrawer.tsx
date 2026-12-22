import React, { useEffect, useState } from 'react';
import { X, Plus, Minus, Trash2, ShoppingBag, CheckCircle2, ArrowRight } from 'lucide-react';
import { Product, formatPrice } from '../data/products';
import { ProductVisual } from './ProductVisual';

export interface CartItem {
  product: Product;
  variant: string;
  quantity: number;
}

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (productId: string, variant: string, delta: number) => void;
  onRemoveItem: (productId: string, variant: string) => void;
  onClearCart: () => void;
}

const FREE_SHIPPING_THRESHOLD = 350;

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}) => {
  const [step, setStep] = useState<'cart' | 'checkout' | 'success'>('cart');
  const [promo, setPromo] = useState('');
  const [discountApplied, setDiscountApplied] = useState(false);
  const [promoError, setPromoError] = useState('');
  const [orderNumber, setOrderNumber] = useState('');

  // Checkout form state
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('الرياض');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'card'>('cod');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (!open) {
      window.setTimeout(() => {
        if (step === 'success') setStep('cart');
      }, 300);
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose, step]);

  if (!open) return null;

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const discount = discountApplied ? Math.round(subtotal * 0.15) : 0;
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 28;
  const total = Math.max(0, subtotal - discount + shipping);
  const shippingRemaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const shippingPct = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  const handleApplyPromo = () => {
    const code = promo.trim().toUpperCase();
    if (code === 'ONDEL15' || code === 'أونديل') {
      setDiscountApplied(true);
      setPromoError('');
    } else {
      setPromoError('الرمز غير صحيح. جرّب ONDEL15 لخصم ١٥٪');
    }
  };

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 3 || phone.trim().length < 8 || address.trim().length < 5) {
      setFormError('يرجى استكمال الاسم الكامل ورقم الجوال وعنوان التوصيل.');
      return;
    }
    setFormError('');
    const num = `OND-${Math.floor(1000 + Math.random() * 9000)}`;
    setOrderNumber(num);
    onClearCart();
    setDiscountApplied(false);
    setPromo('');
    setStep('success');
  };

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex justify-end bg-[#1C2438]/40 backdrop-blur-[3px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="سلة التسوق"
    >
      <aside
        className="animate-drawer-rtl relative flex h-full w-full max-w-[460px] flex-col bg-white shadow-[0_0_60px_rgba(28,36,56,0.2)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#EAEEF5] px-6 py-5">
          <div className="flex items-center gap-3">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('cart')}
                aria-label="العودة للسلة"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#F2F4F8] text-[#1C2438]"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
            <h2 className="font-ruqaa text-[28px] font-bold text-[#1C2438]">
              {step === 'cart'
                ? 'سلة التسوق'
                : step === 'checkout'
                  ? 'إتمام الطلب'
                  : 'تم تأكيد طلبك'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق السلة"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-[#F2F4F8] text-[#1C2438] transition-colors hover:bg-[#1C2438] hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Cart View */}
        {step === 'cart' && (
          <>
            {/* Free Shipping Progress */}
            {items.length > 0 && (
              <div className="border-b border-[#EAEEF5] bg-[#F7F9FC] px-6 py-3.5">
                <p className="text-[13px] text-[#3E4A62]">
                  {shippingRemaining === 0 ? (
                    <span className="font-medium text-[#1C2438]">
                      تهانينا، طلبك مؤهّل للشحن المجاني.
                    </span>
                  ) : (
                    <>
                      أضف{' '}
                      <span className="tabular-nums font-semibold text-[#1C2438]">
                        {formatPrice(shippingRemaining)}
                      </span>{' '}
                      للحصول على شحن مجاني
                    </>
                  )}
                </p>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#DFE5F0]">
                  <div
                    className="h-full rounded-full bg-[#345986] transition-all duration-500"
                    style={{ width: `${shippingPct}%` }}
                  />
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-6 py-5">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#F2F5FA] text-[#5F6D88]">
                    <ShoppingBag className="h-7 w-7" strokeWidth={1.6} />
                  </div>
                  <h3 className="font-ruqaa mt-4 text-[26px] font-bold text-[#1C2438]">
                    سلتك فارغة حالياً
                  </h3>
                  <p className="mt-2 max-w-[260px] text-[14px] text-[#5F6D88]">
                    اختر ما يناسب طقوسك اليومية من الفواحات والأصوات وأدوات التنفس الهادئة.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-6 cursor-pointer rounded-full bg-[#1C2438] px-7 py-3 text-[14px] font-medium text-white transition-colors hover:bg-[#345986]"
                  >
                    استكشف المنتجات
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-[#EEF1F6]">
                  {items.map((item) => (
                    <li
                      key={`${item.product.id}-${item.variant}`}
                      className="flex items-center gap-4 py-4 first:pt-0"
                    >
                      <div className="h-[80px] w-[96px] shrink-0 overflow-hidden rounded-2xl bg-[#EEF1F6]">
                        <ProductVisual
                          artType={item.product.artType}
                          image={item.product.image}
                          alt={item.product.name}
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate font-ruqaa text-[20px] font-bold leading-snug text-[#1C2438]">
                          {item.product.name}
                        </h3>
                        <p className="text-[12px] text-[#5F6D88]">{item.variant}</p>
                        <div className="mt-2 flex items-center justify-between gap-2">
                          <div className="flex items-center rounded-full border border-[#DCE3EF]">
                            <button
                              type="button"
                              aria-label="إنقاص الكمية"
                              onClick={() => onUpdateQty(item.product.id, item.variant, -1)}
                              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#1C2438] hover:bg-[#F2F4F8]"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="tabular-nums w-6 text-center text-[13px] font-semibold">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label="زيادة الكمية"
                              onClick={() => onUpdateQty(item.product.id, item.variant, 1)}
                              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#1C2438] hover:bg-[#F2F4F8]"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <span className="tabular-nums text-[15px] font-semibold text-[#1C2438]">
                            {formatPrice(item.product.price * item.quantity)}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.product.id, item.variant)}
                        aria-label={`حذف ${item.product.name}`}
                        className="cursor-pointer self-start p-1.5 text-[#8A97AF] transition-colors hover:text-[#B53D3D]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-[#EAEEF5] bg-[#FAFBFE] px-6 py-5">
                {/* Promo Code */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promo}
                    onChange={(e) => setPromo(e.target.value)}
                    placeholder="رمز الخصم (ONDEL15)"
                    className="h-10 flex-1 rounded-full border border-[#DCE3EF] bg-white px-4 text-[13px] text-[#1C2438] placeholder:text-[#8A97AF]"
                  />
                  <button
                    type="button"
                    onClick={handleApplyPromo}
                    className="h-10 cursor-pointer rounded-full border border-[#1C2438] px-4 text-[13px] font-medium text-[#1C2438] transition-colors hover:bg-[#1C2438] hover:text-white"
                  >
                    تطبيق
                  </button>
                </div>
                {promoError && <p className="mt-1.5 text-[12px] text-[#A94242]">{promoError}</p>}
                {discountApplied && (
                  <p className="mt-1.5 text-[12px] font-medium text-[#2C6E58]">
                    تم تفعيل خصم ١٥٪ بنجاح.
                  </p>
                )}

                <div className="mt-4 space-y-1.5 text-[14px]">
                  <div className="flex justify-between text-[#5F6D88]">
                    <span>المجموع الفرعي</span>
                    <span className="tabular-nums text-[#1C2438]">{formatPrice(subtotal)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-[#2C6E58]">
                      <span>الخصم</span>
                      <span className="tabular-nums">- {formatPrice(discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#5F6D88]">
                    <span>الشحن</span>
                    <span className="tabular-nums text-[#1C2438]">
                      {shipping === 0 ? 'مجاني' : formatPrice(shipping)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-[#E4E9F2] pt-2.5 text-[16px] font-semibold text-[#1C2438]">
                    <span>الإجمالي</span>
                    <span className="tabular-nums">{formatPrice(total)}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setStep('checkout')}
                  className="mt-4 h-12 w-full cursor-pointer rounded-full bg-[#345986] text-[15px] font-medium text-white transition-colors hover:bg-[#1C2438]"
                >
                  متابعة إلى إتمام الطلب
                </button>
              </div>
            )}
          </>
        )}

        {/* Checkout View */}
        {step === 'checkout' && (
          <form onSubmit={handleCheckoutSubmit} className="flex flex-1 flex-col overflow-hidden">
            <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-[#1C2438]">
                  الاسم الكامل
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="مثال: عبدالله السديري"
                  className="h-11 w-full rounded-xl border border-[#DCE3EF] bg-white px-4 text-[14px] text-[#1C2438]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-[#1C2438]">
                  رقم الجوال
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="05XXXXXXXX"
                  dir="ltr"
                  className="h-11 w-full rounded-xl border border-[#DCE3EF] bg-white px-4 text-right text-[14px] text-[#1C2438]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-[#1C2438]">
                  المدينة
                </label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[#DCE3EF] bg-white px-4 text-[14px] text-[#1C2438]"
                >
                  <option>الرياض</option>
                  <option>جدة</option>
                  <option>الدمام</option>
                  <option>مكة المكرمة</option>
                  <option>المدينة المنورة</option>
                  <option>دبي</option>
                  <option>أبوظبي</option>
                  <option>الدوحة</option>
                  <option>الكويت</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-[#1C2438]">
                  عنوان التوصيل
                </label>
                <textarea
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="الحي، اسم الشارع، رقم المبنى أو الشقة"
                  className="w-full rounded-xl border border-[#DCE3EF] bg-white px-4 py-2.5 text-[14px] text-[#1C2438]"
                />
              </div>

              <div>
                <span className="mb-2 block text-[13px] font-medium text-[#1C2438]">
                  طريقة الدفع
                </span>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cod')}
                    className={`cursor-pointer rounded-xl border py-3 text-[13px] font-medium transition-colors ${
                      paymentMethod === 'cod'
                        ? 'border-[#1C2438] bg-[#EEF2F8] text-[#1C2438]'
                        : 'border-[#DCE3EF] text-[#5F6D88]'
                    }`}
                  >
                    الدفع عند الاستلام
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('card')}
                    className={`cursor-pointer rounded-xl border py-3 text-[13px] font-medium transition-colors ${
                      paymentMethod === 'card'
                        ? 'border-[#1C2438] bg-[#EEF2F8] text-[#1C2438]'
                        : 'border-[#DCE3EF] text-[#5F6D88]'
                    }`}
                  >
                    بطاقة مدى / ائتمان
                  </button>
                </div>
              </div>

              {formError && (
                <p className="rounded-xl bg-[#FCEEEE] px-4 py-2.5 text-[13px] text-[#9A3A3A]">
                  {formError}
                </p>
              )}
            </div>

            <div className="border-t border-[#EAEEF5] bg-[#FAFBFE] px-6 py-5">
              <div className="mb-3 flex justify-between text-[15px] font-semibold text-[#1C2438]">
                <span>المبلغ المطلوب</span>
                <span className="tabular-nums">{formatPrice(total)}</span>
              </div>
              <button
                type="submit"
                className="h-12 w-full cursor-pointer rounded-full bg-[#345986] text-[15px] font-medium text-white transition-colors hover:bg-[#1C2438]"
              >
                تأكيد الطلب الآن
              </button>
            </div>
          </form>
        )}

        {/* Success View */}
        {step === 'success' && (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#E8F4EE] text-[#2C6E58]">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <h3 className="font-ruqaa mt-5 text-[32px] font-bold text-[#1C2438]">
              شكراً لطلبك من أونديل
            </h3>
            <p className="mt-2 text-[14px] text-[#5F6D88]">
              رقم الطلب:{' '}
              <span className="tabular-nums font-semibold text-[#1C2438]" dir="ltr">
                #{orderNumber}
              </span>
            </p>
            <p className="mt-3 max-w-[300px] text-[14px] leading-relaxed text-[#3E4A62]">
              تم استلام طلبك بنجاح وتجهيزه للشحن إلى {city}. سنرسل تفاصيل التتبع على الرقم المسجّل.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-7 cursor-pointer rounded-full bg-[#1C2438] px-8 py-3 text-[14px] font-medium text-white transition-colors hover:bg-[#345986]"
            >
              العودة إلى المتجر
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
