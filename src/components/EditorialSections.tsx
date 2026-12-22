import React, { useState } from 'react';
import {
  ChevronDown,
  Wind,
  Volume2,
  Check,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import {
  BUNDLES,
  BundleOffer,
  FAQS,
  TESTIMONIALS,
  formatPrice,
} from '../data/products';

interface EditorialSectionsProps {
  onAddBundle: (bundle: BundleOffer) => void;
  onOpenBreathModal: () => void;
  onToggleSound: () => void;
  onScrollToSection: (id: string) => void;
}

export const EditorialSections: React.FC<EditorialSectionsProps> = ({
  onAddBundle,
  onOpenBreathModal,
  onToggleSound,
  onScrollToSection,
}) => {
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [emailErr, setEmailErr] = useState('');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setEmailErr('يرجى إدخال بريد إلكتروني صحيح.');
      return;
    }
    setEmailErr('');
    setSubscribed(true);
    setEmail('');
  };

  return (
    <>
      {/* Curated Ritual Bundles */}
      <section
        id="bundles-section"
        className="w-full py-20 lg:py-24"
        style={{
          background:
            'linear-gradient(180deg, #F5F6FA 0%, #EEF1F7 55%, #FFFFFF 100%)',
        }}
      >
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="reveal-item flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-[14px] text-[#5F6D88]">باقات الهدايا والطقوس</p>
              <h2 className="font-ruqaa mt-2 text-[clamp(2.2rem,4vw,3.4rem)] font-bold leading-tight text-[#1C2438]">
                مجموعات متناغمة لبداية أهدأ
              </h2>
            </div>
            <p className="max-w-[400px] text-[15px] leading-relaxed text-[#3E4A62]">
              جمعنا لك أكثر القطع انسجاماً في صناديق كتان فاخرة بخصم مباشر يصل إلى ١٢٠ ر.س.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-2">
            {BUNDLES.map((bundle) => (
              <article
                key={bundle.id}
                className="reveal-item grid grid-cols-1 overflow-hidden rounded-[26px] border border-[#E2E8F2] bg-white sm:grid-cols-5"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#EEF1F6] sm:col-span-2 sm:aspect-auto">
                  <img
                    src={bundle.image}
                    alt={bundle.title}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                  />
                </div>
                <div className="flex flex-col justify-between p-6 sm:col-span-3 sm:p-7">
                  <div>
                    <p className="text-[12.5px] font-medium text-[#345986]">
                      {bundle.savingsLabel} · تغليف كتان مجاني
                    </p>
                    <h3 className="font-ruqaa mt-1.5 text-[28px] font-bold leading-snug text-[#1C2438]">
                      {bundle.title}
                    </h3>
                    <p className="mt-2 text-[14px] leading-relaxed text-[#4C5970]">
                      {bundle.subtitle}
                    </p>
                    <ul className="mt-4 space-y-1.5 text-[13.5px] text-[#3E4A62]">
                      {bundle.items.map((item) => (
                        <li key={item} className="flex items-center gap-2">
                          <Check className="h-3.5 w-3.5 shrink-0 text-[#345986]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 flex items-center justify-between gap-4 border-t border-[#EDF1F7] pt-4">
                    <div>
                      <div className="tabular-nums text-[22px] font-semibold text-[#1C2438]">
                        {formatPrice(bundle.price)}
                      </div>
                      <div className="tabular-nums text-[12.5px] text-[#8A97AF] line-through">
                        {formatPrice(bundle.originalPrice)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onAddBundle(bundle)}
                      className="flex h-11 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full bg-[#345986] px-5 text-[14px] font-medium text-white transition-colors hover:bg-[#1C2438]"
                    >
                      <ShoppingBag className="h-4 w-4" />
                      <span>أضف الباقة</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Craftsmanship & Interactive Experience Band */}
      <section className="mx-auto max-w-[1320px] px-5 py-20 sm:px-8">
        <div
          className="reveal-item relative overflow-hidden rounded-[32px] p-8 sm:p-12 lg:p-16"
          style={{
            background:
              'linear-gradient(122deg, #D6CDDC 0%, #C4C5D8 36%, #A4B0C7 74%, #8E9EB6 100%)',
          }}
        >
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-[13.5px] font-medium text-[#1C2438]/75">
                فلسفة أونديل · بين الصوت والملمس
              </p>
              <h2 className="font-ruqaa mt-2 text-[clamp(2.2rem,4vw,3.6rem)] font-bold leading-[1.18] text-[#1C2438]">
                مساحةٌ تتنفّس معك، لا تطلب منك إلا التمهّل
              </h2>
              <p className="mt-4 max-w-[540px] text-[15.5px] leading-relaxed text-[#222D44]">
                صمّمنا أونديل لتجمع بين تجربة رقمية حيّة تتحرك فيها الجسيمات بإيقاع أنفاسك، وأدوات
                ملموسة من الخزف والكتان والحرير والزيوت البحرية تبقى في غرفتك كل مساء.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={onOpenBreathModal}
                  className="flex h-12 cursor-pointer items-center gap-2 rounded-full bg-[#1C2438] px-6 text-[14.5px] font-medium text-white transition-colors hover:bg-[#345986]"
                >
                  <Wind className="h-4 w-4" />
                  <span>ابدأ جلسة تنفس الآن</span>
                </button>
                <button
                  type="button"
                  onClick={onToggleSound}
                  className="flex h-12 cursor-pointer items-center gap-2 rounded-full bg-white/85 px-6 text-[14.5px] font-medium text-[#1C2438] transition-colors hover:bg-white"
                >
                  <Volume2 className="h-4 w-4" />
                  <span>استمع لأمواج البحر الحية</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 lg:col-span-5">
              {[
                { num: '١٠٠٪', label: 'زيوت وخامات طبيعية نقية' },
                { num: '٢٤', label: 'مشهد صوتي بحري عالي الدقة' },
                { num: '١٤ يوماً', label: 'ضمان استبدال واسترجاع مجاني' },
                { num: '٢–٤ أيام', label: 'توصيل سريع داخل الخليج' },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="ondel-glass-strong rounded-[22px] p-5 text-right"
                >
                  <div className="tabular-nums font-ruqaa text-[30px] font-bold text-[#1C2438]">
                    {stat.num}
                  </div>
                  <p className="mt-1 text-[13px] leading-snug text-[#2E3A52]">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8">
        <div className="reveal-item text-center">
          <p className="text-[13.5px] text-[#5F6D88]">آراء مجتمع أونديل</p>
          <h2 className="font-ruqaa mt-2 text-[clamp(2rem,3.6vw,3.1rem)] font-bold text-[#1C2438]">
            تجارب حقيقية لليالٍ أكثر هدوءاً
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <blockquote
              key={t.name}
              className="reveal-item flex flex-col justify-between rounded-[24px] border border-[#E5EAF2] bg-[#FAFBFD] p-7"
            >
              <p className="text-[15px] leading-[1.8] text-[#2C374F]">«{t.quote}»</p>
              <footer className="mt-6 border-t border-[#E8EDF5] pt-4">
                <div className="font-ruqaa text-[21px] font-bold text-[#1C2438]">{t.name}</div>
                <div className="text-[12.5px] text-[#5F6D88]">{t.role}</div>
              </footer>
            </blockquote>
          ))}
        </div>
      </section>

      {/* FAQ Accordion */}
      <section id="faq-section" className="mx-auto max-w-[860px] px-5 py-16 sm:px-8">
        <div className="reveal-item text-center">
          <p className="text-[13.5px] text-[#5F6D88]">إجابات واضحة</p>
          <h2 className="font-ruqaa mt-2 text-[clamp(2rem,3.4vw,3rem)] font-bold text-[#1C2438]">
            الأسئلة الشائعة
          </h2>
        </div>

        <div className="mt-9 divide-y divide-[#E4E9F2] rounded-[24px] border border-[#E4E9F2] bg-white px-6 sm:px-8">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div key={faq.q} className="py-5">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 text-right"
                >
                  <span className="text-[16px] font-semibold text-[#1C2438]">{faq.q}</span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-[#5F6D88] transition-transform duration-300 ${
                      isOpen ? 'rotate-180 text-[#345986]' : ''
                    }`}
                  />
                </button>
                <div
                  className={`grid transition-all duration-300 ${
                    isOpen ? 'grid-rows-[1fr] pt-3 opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="text-[14.5px] leading-relaxed text-[#4C5970]">{faq.a}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Newsletter */}
      <section className="mx-auto max-w-[1320px] px-5 py-12 sm:px-8">
        <div className="reveal-item flex flex-col items-center justify-between gap-6 rounded-[28px] bg-[#1C2438] px-7 py-12 text-white md:flex-row md:px-14">
          <div>
            <div className="flex items-center gap-2 text-[13px] text-[#9FB2D3]">
              <Sparkles className="h-4 w-4" />
              <span>رسالة أونديل الأسبوعية</span>
            </div>
            <h2 className="font-ruqaa mt-1.5 text-[30px] font-bold leading-snug">
              قصة نوم جديدة وخصم ١٥٪ على طلبك الأول
            </h2>
          </div>

          <form onSubmit={handleSubscribe} className="w-full max-w-[420px]">
            {subscribed ? (
              <div className="flex items-center gap-2 rounded-full bg-white/12 px-5 py-3 text-[14px] text-white">
                <Check className="h-4 w-4 text-[#A9C7F5]" />
                <span>تم اشتراكك بنجاح. استخدم الرمز ONDEL15 في السلة.</span>
              </div>
            ) : (
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="بريدك الإلكتروني"
                  className="h-12 flex-1 rounded-full bg-white/12 px-5 text-[14px] text-white placeholder:text-white/60 focus:bg-white/18 focus:outline-none"
                />
                <button
                  type="submit"
                  className="h-12 shrink-0 cursor-pointer rounded-full bg-white px-6 text-[14px] font-semibold text-[#1C2438] transition-colors hover:bg-[#D6CDDC]"
                >
                  اشترك الآن
                </button>
              </div>
            )}
            {emailErr && <p className="mt-2 text-[12.5px] text-[#F2B8B5]">{emailErr}</p>}
          </form>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="mt-8 border-t border-[#E8EDF5] bg-[#FAFBFD]">
        <div className="mx-auto flex max-w-[1320px] flex-col items-center justify-between gap-6 px-5 py-12 sm:px-8 md:flex-row">
          <div className="text-center md:text-right">
            <div className="font-ruqaa text-[34px] font-bold leading-none text-[#1C2438]">
              أونديل
            </div>
            <p className="mt-2 text-[13.5px] text-[#5F6D88]">
              مساحة عربية للتنفس العميق، أصوات البحر، ومقتنيات السكون اليومي.
            </p>
          </div>

          <nav className="flex flex-wrap items-center justify-center gap-6 text-[14px] text-[#3E4A62]">
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="cursor-pointer transition-colors hover:text-[#1C2438]"
            >
              التجربة التفاعلية
            </button>
            <button
              type="button"
              onClick={() => onScrollToSection('store-section')}
              className="cursor-pointer transition-colors hover:text-[#1C2438]"
            >
              المتجر
            </button>
            <button
              type="button"
              onClick={() => onScrollToSection('bundles-section')}
              className="cursor-pointer transition-colors hover:text-[#1C2438]"
            >
              الباقات
            </button>
            <button
              type="button"
              onClick={() => onScrollToSection('faq-section')}
              className="cursor-pointer transition-colors hover:text-[#1C2438]"
            >
              الأسئلة الشائعة
            </button>
          </nav>

          <p className="text-[13px] text-[#6D7A94]">© ٢٠٢٦ أونديل. جميع الحقوق محفوظة.</p>
        </div>
      </footer>
    </>
  );
};
