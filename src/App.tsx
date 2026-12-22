import { useEffect, useState, useCallback } from 'react';
import { ShoppingBag, Wind, Volume2 } from 'lucide-react';
import { HeroParticleStage } from './components/HeroParticleStage';
import { StoreSection } from './components/StoreSection';
import { EditorialSections } from './components/EditorialSections';
import { ProductQuickView } from './components/ProductQuickView';
import { CartDrawer, CartItem } from './components/CartDrawer';
import { BreathworkModal } from './components/BreathworkModal';
import { SoundPlayerBar } from './components/SoundPlayerBar';
import { ChapterIndex } from './engine/ParticleEngine';
import { SoundscapeId, oceanAudio } from './engine/audioEngine';
import { BundleOffer, PRODUCTS, Product } from './data/products';

const CART_STORAGE_KEY = 'ondel_cart_v1';
const FAV_STORAGE_KEY = 'ondel_favs_v1';

function loadStoredCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Array<{ id: string; variant: string; qty: number }>;
    return parsed
      .map((entry) => {
        const product = PRODUCTS.find((p) => p.id === entry.id);
        if (!product) return null;
        return { product, variant: entry.variant, quantity: Math.max(1, entry.qty) };
      })
      .filter((x): x is CartItem => x !== null);
  } catch {
    return [];
  }
}

function loadStoredFavs(): string[] {
  try {
    const raw = localStorage.getItem(FAV_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [activeChapter, setActiveChapter] = useState<ChapterIndex>(0);
  const [cartItems, setCartItems] = useState<CartItem[]>(loadStoredCart);
  const [favorites, setFavorites] = useState<string[]>(loadStoredFavs);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [breathModalOpen, setBreathModalOpen] = useState(false);

  // Ambient Ocean Audio state (auto-enabled on load)
  const [soundBarVisible, setSoundBarVisible] = useState(false);
  const [isSoundPlaying, setIsSoundPlaying] = useState(true);
  const [userMutedSound, setUserMutedSound] = useState(false);
  const [soundPreset, setSoundPreset] = useState<SoundscapeId>('night-tide');
  const [soundVolume, setSoundVolume] = useState(0.42);

  // Scrolled sticky header visibility
  const [showStickyNav, setShowStickyNav] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((cur) => (cur === msg ? null : cur));
    }, 2600);
  }, []);

  // Persist cart & favorites
  useEffect(() => {
    try {
      const compact = cartItems.map((item) => ({
        id: item.product.id,
        variant: item.variant,
        qty: item.quantity,
      }));
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(compact));
    } catch {
      // ignore storage quota
    }
  }, [cartItems]);

  useEffect(() => {
    try {
      localStorage.setItem(FAV_STORAGE_KEY, JSON.stringify(favorites));
    } catch {
      // ignore storage quota
    }
  }, [favorites]);

  // Auto-play ocean sound on mount + resume seamlessly on first user gesture if browser suspends autoplay
  useEffect(() => {
    if (userMutedSound) return;
    oceanAudio.setVolume(soundVolume);
    oceanAudio.start(soundPreset);

    const unlock = () => {
      if (userMutedSound) return;
      if (!oceanAudio.isRunning()) {
        oceanAudio.resume();
        setIsSoundPlaying(true);
      }
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
      window.removeEventListener('touchstart', unlock);
      window.removeEventListener('wheel', unlock);
    };

    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
    window.addEventListener('touchstart', unlock, { passive: true });
    window.addEventListener('wheel', unlock, { passive: true });

    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
      window.removeEventListener('touchstart', unlock);
      window.removeEventListener('wheel', unlock);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userMutedSound]);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => oceanAudio.stop();
  }, []);

  // Show sleek sticky bar once scrolled past hero stage
  useEffect(() => {
    const onScroll = () => {
      setShowStickyNav(window.scrollY > window.innerHeight * 0.72);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Scroll-reveal IntersectionObserver
  useEffect(() => {
    const nodes = document.querySelectorAll<HTMLElement>('.reveal-item');
    if (typeof IntersectionObserver === 'undefined') {
      nodes.forEach((n) => n.classList.add('is-visible'));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    nodes.forEach((n) => observer.observe(n));
    return () => observer.disconnect();
  }, []);

  const handleToggleSound = useCallback(() => {
    if (isSoundPlaying) {
      oceanAudio.stop();
      setIsSoundPlaying(false);
      setUserMutedSound(true);
    } else {
      oceanAudio.setVolume(soundVolume);
      oceanAudio.start(soundPreset);
      setIsSoundPlaying(true);
      setUserMutedSound(false);
      setSoundBarVisible(true);
    }
  }, [isSoundPlaying, soundPreset, soundVolume]);

  const handleChangePreset = useCallback(
    (preset: SoundscapeId) => {
      setSoundPreset(preset);
      setUserMutedSound(false);
      if (isSoundPlaying) oceanAudio.setPreset(preset);
      else {
        oceanAudio.start(preset);
        setIsSoundPlaying(true);
      }
    },
    [isSoundPlaying]
  );

  const handleChangeVolume = useCallback((v: number) => {
    setSoundVolume(v);
    oceanAudio.setVolume(v);
  }, []);

  const handleCloseSoundBar = useCallback(() => {
    oceanAudio.stop();
    setIsSoundPlaying(false);
    setUserMutedSound(true);
    setSoundBarVisible(false);
  }, []);

  const handleAddToCart = useCallback(
    (product: Product, variant: string, qty = 1) => {
      setCartItems((prev) => {
        const idx = prev.findIndex((i) => i.product.id === product.id && i.variant === variant);
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = { ...copy[idx], quantity: Math.min(20, copy[idx].quantity + qty) };
          return copy;
        }
        return [...prev, { product, variant, quantity: qty }];
      });
      showToast(`أُضيف «${product.name}» إلى السلة`);
    },
    [showToast]
  );

  const handleQuickAdd = useCallback(
    (product: Product) => {
      handleAddToCart(product, product.variants[0] || '', 1);
    },
    [handleAddToCart]
  );

  const handleAddBundle = useCallback(
    (bundle: BundleOffer) => {
      setCartItems((prev) => {
        const next = [...prev];
        for (const pid of bundle.productIds) {
          const product = PRODUCTS.find((p) => p.id === pid);
          if (!product) continue;
          const variant = product.variants[0] || '';
          const idx = next.findIndex((i) => i.product.id === product.id && i.variant === variant);
          if (idx >= 0) {
            next[idx] = { ...next[idx], quantity: Math.min(20, next[idx].quantity + 1) };
          } else {
            next.push({ product, variant, quantity: 1 });
          }
        }
        return next;
      });
      showToast(`أُضيفت «${bundle.title}» إلى السلة`);
      setCartOpen(true);
    },
    [showToast]
  );

  const handleUpdateQty = useCallback((productId: string, variant: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.product.id === productId && item.variant === variant
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const handleRemoveItem = useCallback((productId: string, variant: string) => {
    setCartItems((prev) =>
      prev.filter((item) => !(item.product.id === productId && item.variant === variant))
    );
  }, []);

  const handleToggleFavorite = useCallback((id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const scrollToSection = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen bg-white text-[#1C2438]" dir="rtl">
      {/* Sticky Scrolled Top Bar (visible past hero stage) */}
      <div
        className={`fixed inset-x-0 top-0 z-40 border-b border-[#E6EAF1]/90 bg-white/95 shadow-[0_6px_24px_rgba(28,36,56,0.06)] transition-transform duration-300 ${
          showStickyNav ? 'translate-y-0' : '-translate-y-full pointer-events-none'
        }`}
      >
        <div className="mx-auto flex h-[64px] max-w-[1320px] items-center justify-between gap-6 px-5 sm:px-8">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="font-ruqaa shrink-0 cursor-pointer whitespace-nowrap text-[30px] font-bold leading-none text-[#1C2438]"
          >
            أونديل
          </button>

          <nav className="hidden items-center gap-7 text-[14.5px] font-medium text-[#3E4A62] md:flex">
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="cursor-pointer whitespace-nowrap hover:text-[#1C2438]"
            >
              التجربة الحية
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('store-section')}
              className="cursor-pointer whitespace-nowrap hover:text-[#1C2438]"
            >
              المتجر
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('bundles-section')}
              className="cursor-pointer whitespace-nowrap hover:text-[#1C2438]"
            >
              الباقات
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('faq-section')}
              className="cursor-pointer whitespace-nowrap hover:text-[#1C2438]"
            >
              الأسئلة الشائعة
            </button>
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={handleToggleSound}
              aria-label="صوت أمواج البحر"
              className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border transition-colors ${
                isSoundPlaying
                  ? 'border-[#345986] bg-[#EEF3FA] text-[#345986]'
                  : 'border-[#DCE3EF] text-[#3E4A62] hover:border-[#1C2438] hover:text-[#1C2438]'
              }`}
            >
              <Volume2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setBreathModalOpen(true)}
              className="hidden h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-[#DCE3EF] px-3.5 text-[13px] font-medium text-[#1C2438] transition-colors hover:border-[#1C2438] sm:flex"
            >
              <Wind className="h-3.5 w-3.5" />
              <span>جلسة تنفس</span>
            </button>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`فتح السلة (${totalCartCount})`}
              className="relative flex h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full bg-[#1C2438] px-4 text-[13px] font-medium text-white transition-colors hover:bg-[#345986]"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>السلة</span>
              <span className="tabular-nums opacity-90">({totalCartCount})</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main>
        {/* 1. Live Three.js Particle Hero Stage */}
        <HeroParticleStage
          activeChapter={activeChapter}
          onChangeChapter={setActiveChapter}
          onOpenBreathModal={() => setBreathModalOpen(true)}
          onToggleSound={handleToggleSound}
          isSoundPlaying={isSoundPlaying}
          onScrollToStore={() => scrollToSection('store-section')}
          onScrollToSection={scrollToSection}
          cartCount={totalCartCount}
          onOpenCart={() => setCartOpen(true)}
        />

        {/* 2. Complete Arabic Wellness Storefront (16 products) */}
        <StoreSection
          favorites={favorites}
          onToggleFavorite={handleToggleFavorite}
          onSelectProduct={setSelectedProduct}
          onQuickAdd={handleQuickAdd}
        />

        {/* 3. Bundles, Philosophy, Testimonials, FAQ, Newsletter & Footer */}
        <EditorialSections
          onAddBundle={handleAddBundle}
          onOpenBreathModal={() => setBreathModalOpen(true)}
          onToggleSound={handleToggleSound}
          onScrollToSection={scrollToSection}
        />
      </main>

      {/* Modals & Drawers */}
      <ProductQuickView
        product={selectedProduct}
        isFavorite={selectedProduct ? favorites.includes(selectedProduct.id) : false}
        onClose={() => setSelectedProduct(null)}
        onToggleFavorite={handleToggleFavorite}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        open={cartOpen}
        items={cartItems}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCartItems([])}
      />

      <BreathworkModal
        open={breathModalOpen}
        onClose={() => setBreathModalOpen(false)}
      />

      <SoundPlayerBar
        visible={soundBarVisible}
        playing={isSoundPlaying}
        preset={soundPreset}
        volume={soundVolume}
        onTogglePlay={handleToggleSound}
        onChangePreset={handleChangePreset}
        onChangeVolume={handleChangeVolume}
        onClose={handleCloseSoundBar}
      />

      {/* Quiet Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="animate-modal-in fixed bottom-6 right-6 z-50 rounded-full bg-[#1C2438] px-5 py-3 text-[13.5px] font-medium text-white shadow-[0_12px_30px_rgba(28,36,56,0.22)]"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
