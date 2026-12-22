import React, { useEffect, useRef, useState } from 'react';
import {
  Play,
  Pause,
  ShoppingBag,
  Menu,
  X,
  ArrowDown,
  Wind,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  ChapterIndex,
  ONDEL_ASSETS,
  OndelParticleEngine,
} from '../engine/ParticleEngine';
import { SteppedBlock } from './SteppedBlock';
import { LiveWaveforms } from './LiveWaveforms';

interface HeroParticleStageProps {
  activeChapter: ChapterIndex;
  onChangeChapter: (next: ChapterIndex) => void;
  onOpenBreathModal: () => void;
  onToggleSound: () => void;
  isSoundPlaying: boolean;
  onScrollToStore: () => void;
  onScrollToSection: (id: string) => void;
  cartCount: number;
  onOpenCart: () => void;
}

function easeOutCubic(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - x, 3);
}

function easeInOutCubic(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function smooth01(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
}

const CHAPTER_DATA: Array<{
  id: ChapterIndex;
  navLabel: string;
  tag: string;
  line1: string;
  line2: string;
  cta: string;
  cardTitle: string;
  cardText1: string;
  cardText2: string;
  photoCaption: string;
  side: 'right' | 'left';
}> = [
  {
    id: 0,
    navLabel: 'الجلسات',
    tag: 'تمارين التنفس',
    line1: 'ازفر ببطء،',
    line2: 'واغص أعمق.',
    cta: 'ابدأ التنفس',
    cardTitle: 'إيقاعٌ أهدأ',
    cardText1: 'تمارين تنفس لطيفة تُسكن ضجيج اليوم.',
    cardText2: 'طريقة بسيطة لتعود إلى توازنك وصفائك.',
    photoCaption: 'أربع دقائق بعينين مغمضتين',
    side: 'right',
  },
  {
    id: 1,
    navLabel: 'الأصوات',
    tag: 'أصوات المحيط',
    line1: 'تمهّل الآن،',
    line2: 'واسكن بهدوء.',
    cta: 'استمع للمد',
    cardTitle: 'غرفةٌ أكثر سكوناً',
    cardText1: 'مدّ خافت وأمواج طويلة متهادية.',
    cardText2: 'مسجّلة عن قرب وممزوجة لتعمل بهمس.',
    photoCaption: 'اقترب وأنصت لصفاء المد',
    side: 'left',
  },
  {
    id: 2,
    navLabel: 'القصص',
    tag: 'قصص النوم',
    line1: 'نم طويلاً،',
    line2: 'وأشرق أخف.',
    cta: 'استكشف المتجر',
    cardTitle: 'ليلةٌ أكثر رقة',
    cardText1: 'دع آخر موجة تحمل ثقل يومك بعيداً.',
    cardText2: 'طقوس وأدوات تتلاشى بلطف مع نومك.',
    photoCaption: 'إيقاع الليلة الهادئ',
    side: 'right',
  },
];

export const HeroParticleStage: React.FC<HeroParticleStageProps> = ({
  activeChapter,
  onChangeChapter,
  onOpenBreathModal,
  onToggleSound,
  isSoundPlaying,
  onScrollToStore,
  onScrollToSection,
  cartCount,
  onOpenCart,
}) => {
  const heroSectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<OndelParticleEngine | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [autoPlay, setAutoPlay] = useState(true);
  const [engineReady, setEngineReady] = useState(false);
  const [photoError, setPhotoError] = useState(false);
  const [dims, setDims] = useState({ w: 1434, h: 894, u: 1, isTall: false, isShort: false });

  // Animated timeline state (driven by engine clock)
  const [blockProgress, setBlockProgress] = useState(0);
  const [textOpacity, setTextOpacity] = useState(0);
  const [headlineRise, setHeadlineRise] = useState(1);
  const [cardOpacity, setCardOpacity] = useState(0);
  const [cardBlur, setCardBlur] = useState(8);
  const [navReady, setNavReady] = useState(false);
  const lastChangeMsRef = useRef(0);
  const lastWheelMsRef = useRef(0);
  const menuRef = useRef<HTMLDivElement | null>(null);

  // Compute responsive design unit --u
  useEffect(() => {
    const updateDims = () => {
      const el = stageRef.current;
      const w = el?.clientWidth || Math.max(320, window.innerWidth - 6);
      const h = el?.clientHeight || Math.max(480, window.innerHeight - 6);
      const isTall = w < 1.05 * h;
      const isShort = !isTall && h < 520;
      const u = isTall
        ? Math.min(w / 384, h / 838, 1.7)
        : isShort
          ? h / 600
          : Math.min(w / 1434, h / 894);
      setDims({ w, h, u, isTall, isShort });
    };
    updateDims();
    window.addEventListener('resize', updateDims);
    return () => window.removeEventListener('resize', updateDims);
  }, []);

  // Close menu on Escape or outside click
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('mousedown', onClick);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('mousedown', onClick);
    };
  }, [menuOpen]);

  // Mount Three.js particle engine once
  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    const engine = new OndelParticleEngine(mount, {
      onReady: () => {
        setEngineReady(true);
        lastChangeMsRef.current = performance.now();
        if (reduced) {
          setNavReady(true);
          setBlockProgress(1);
          setTextOpacity(1);
          setHeadlineRise(0);
          setCardOpacity(1);
          setCardBlur(0);
        }
      },
      onChapterProgress: (_active, t, isFirstLoad) => {
        if (reduced) return;
        if (isFirstLoad) {
          if (t > 0.35) setNavReady(true);
          const bp = easeInOutCubic((t - 0.45) / 0.72);
          setBlockProgress(bp);
          const co = easeOutCubic((t - 0.65) / 0.42);
          setCardOpacity(co);
          setCardBlur((1 - co) * 8);
          const to = smooth01((t - 0.85) / 0.36);
          setTextOpacity(to);
          const hr = 1 - easeOutCubic((t - 0.78) / 0.44);
          setHeadlineRise(hr);
        } else {
          setNavReady(true);
          if (t < 0.28) {
            // Leaving phase
            const outP = 1 - easeInOutCubic(t / 0.24);
            setBlockProgress(outP);
            setTextOpacity(Math.max(0, 1 - t / 0.14));
            setCardOpacity(Math.max(0, 1 - t / 0.14));
            setCardBlur(6);
            setHeadlineRise(0.45);
          } else {
            // Entering phase (settles fast for smooth 3s auto-cycle)
            const bp = easeInOutCubic((t - 0.42) / 0.62);
            setBlockProgress(bp);
            const co = easeOutCubic((t - 0.6) / 0.4);
            setCardOpacity(co);
            setCardBlur((1 - co) * 8);
            const to = smooth01((t - 0.78) / 0.32);
            setTextOpacity(to);
            const hr = 1 - easeOutCubic((t - 0.72) / 0.42);
            setHeadlineRise(hr);
          }
        }
      },
    });
    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  // Sync active chapter to Three.js engine
  useEffect(() => {
    engineRef.current?.setChapter(activeChapter);
    lastChangeMsRef.current = performance.now();
  }, [activeChapter]);

  // Auto-play chapters every 3 seconds automatically
  useEffect(() => {
    if (!autoPlay) return;
    const id = window.setInterval(() => {
      onChangeChapter(((activeChapter + 1) % 3) as ChapterIndex);
    }, 3000);
    return () => window.clearInterval(id);
  }, [autoPlay, activeChapter, onChangeChapter]);

  // Keyboard chapter navigation looping smoothly through all 3 states
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (window.scrollY > window.innerHeight * 0.45) return;
      if (e.repeat) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const now = performance.now();
      if (now - lastChangeMsRef.current < 650) return;

      if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === 'ArrowLeft') {
        e.preventDefault();
        onChangeChapter(((activeChapter + 1) % 3) as ChapterIndex);
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp' || e.key === 'ArrowRight') {
        e.preventDefault();
        onChangeChapter(((activeChapter + 2) % 3) as ChapterIndex);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeChapter, onChangeChapter]);

  // Native non-passive wheel listener: reliably intercepts scroll inside the hero stage
  // so scrolling up/down smoothly loops between all 3 states (0 <-> 1 <-> 2 <-> 0)
  useEffect(() => {
    const el = heroSectionRef.current;
    if (!el) return;

    const onNativeWheel = (e: WheelEvent) => {
      if (window.scrollY > 40) return;
      if (Math.abs(e.deltaY) < 12) return;

      e.preventDefault();
      const now = performance.now();
      if (now - lastWheelMsRef.current < 280 || now - lastChangeMsRef.current < 750) {
        lastWheelMsRef.current = now;
        return;
      }
      lastWheelMsRef.current = now;

      if (e.deltaY > 0) {
        onChangeChapter(((activeChapter + 1) % 3) as ChapterIndex);
      } else {
        onChangeChapter(((activeChapter + 2) % 3) as ChapterIndex);
      }
    };

    el.addEventListener('wheel', onNativeWheel, { passive: false });
    return () => el.removeEventListener('wheel', onNativeWheel);
  }, [activeChapter, onChangeChapter]);

  // Touch swipe inside stage (loops cleanly both ways)
  const touchStartY = useRef<number | null>(null);
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartY.current === null || window.scrollY > 40) return;
    const dy = touchStartY.current - e.changedTouches[0].clientY;
    touchStartY.current = null;
    if (Math.abs(dy) < 36) return;
    if (dy > 0) {
      onChangeChapter(((activeChapter + 1) % 3) as ChapterIndex);
    } else {
      onChangeChapter(((activeChapter + 2) % 3) as ChapterIndex);
    }
  };

  const chapter = CHAPTER_DATA[activeChapter];
  const { w, h, u, isTall, isShort } = dims;
  const stageRadius = isTall ? 28 : Math.max(24, Math.min(44, 44 * u));

  const handlePrimaryCta = () => {
    if (activeChapter === 0) onOpenBreathModal();
    else if (activeChapter === 1) onToggleSound();
    else onScrollToStore();
  };

  // Safe font sizes (never below 11px)
  const fs = (designPx: number, min = 11) => `${Math.max(min, Math.round(designPx * u))}px`;

  // Dynamic positioning helpers for wide layout
  const isRightBlock = chapter.side === 'right';

  return (
    <section
      ref={heroSectionRef}
      id="hero-stage"
      aria-label="تجربة أونديل التفاعلية"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative w-full bg-white p-[3px]"
      style={{ height: '100svh', minHeight: isShort ? '420px' : '640px' }}
    >
      <div
        ref={stageRef}
        className="ondel-stage-bg relative h-full w-full overflow-hidden select-none"
        style={{ borderRadius: `${stageRadius}px` }}
      >
        {/* WebGL Three.js Particle Canvas */}
        <div
          ref={canvasMountRef}
          aria-hidden="true"
          className="absolute inset-0 z-10"
        />

        {/* Subtle Loading Veil while particles initialize */}
        {!engineReady && (
          <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
            <span className="font-ruqaa text-2xl text-[#1C2438]/70">أونديل…</span>
          </div>
        )}

        {/* Animated White Three-Step SVG Block */}
        <div className="pointer-events-none absolute inset-0 z-20" aria-hidden="true">
          <SteppedBlock
            side={chapter.side}
            progress={blockProgress}
            width={w}
            height={h}
            u={u}
            isTall={isTall}
          />
        </div>

        {/* Soft top bar inside the stage — 3 zones per Top Bar Contract */}
        <header
          className="absolute inset-x-0 top-0 z-40 flex items-center justify-between gap-6 transition-opacity duration-500"
          style={{
            paddingInline: isTall ? '20px' : `${Math.max(24, 48 * u)}px`,
            paddingTop: isTall ? '16px' : `${Math.max(18, 28 * u)}px`,
            opacity: navReady ? 1 : 0,
          }}
        >
          {/* Zone 1: Brand Wordmark (Ruq'ah calligraphy) */}
          <a
            href="#hero-stage"
            onClick={(e) => {
              e.preventDefault();
              onChangeChapter(0);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-ruqaa shrink-0 whitespace-nowrap font-bold text-[#1C2438] transition-opacity hover:opacity-75"
            style={{ fontSize: isTall ? '29px' : fs(40, 28), lineHeight: 1 }}
          >
            أونديل
          </a>

          {/* Zone 2: Centered concise nav links */}
          {!isTall && (
            <nav
              aria-label="التنقل الرئيسي"
              className="hidden items-center gap-7 md:flex lg:gap-10"
            >
              {CHAPTER_DATA.map((item) => {
                const isActive = item.id === activeChapter;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onChangeChapter(item.id)}
                    className={`relative shrink-0 cursor-pointer whitespace-nowrap py-1 text-[#1C2438] transition-opacity duration-200 ${
                      isActive ? 'font-semibold opacity-100' : 'font-normal opacity-70 hover:opacity-100'
                    }`}
                    style={{ fontSize: fs(18, 14) }}
                  >
                    {item.navLabel}
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 -bottom-0.5 h-[1.5px] rounded-full bg-[#1C2438]"
                      />
                    )}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={onScrollToStore}
                className="shrink-0 cursor-pointer whitespace-nowrap py-1 font-normal text-[#1C2438] opacity-70 transition-opacity duration-200 hover:opacity-100"
                style={{ fontSize: fs(18, 14) }}
              >
                المتجر
              </button>
              <button
                type="button"
                onClick={() => onScrollToSection('bundles-section')}
                className="shrink-0 cursor-pointer whitespace-nowrap py-1 font-normal text-[#1C2438] opacity-70 transition-opacity duration-200 hover:opacity-100"
                style={{ fontSize: fs(18, 14) }}
              >
                الباقات
              </button>
            </nav>
          )}

          {/* Zone 3: Primary action + Cart + Menu */}
          <div className="relative flex shrink-0 items-center gap-2.5" ref={menuRef}>
            <button
              type="button"
              onClick={onOpenBreathModal}
              className="shrink-0 cursor-pointer whitespace-nowrap rounded-full bg-white font-medium text-[#1C2438] transition-colors duration-250 hover:bg-[#1C2438] hover:text-white"
              style={{
                height: isTall ? '36px' : `${Math.max(38, 44 * u)}px`,
                paddingInline: isTall ? '14px' : `${Math.max(18, 24 * u)}px`,
                fontSize: isTall ? '13px' : fs(16, 13),
              }}
            >
              ابدأ مجاناً
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`سلة التسوق (${cartCount} منتجات)`}
              className="relative flex shrink-0 cursor-pointer items-center justify-center rounded-full bg-white text-[#1C2438] transition-colors duration-250 hover:bg-[#1C2438] hover:text-white"
              style={{
                width: isTall ? '36px' : `${Math.max(38, 44 * u)}px`,
                height: isTall ? '36px' : `${Math.max(38, 44 * u)}px`,
              }}
            >
              <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.9} />
              {cartCount > 0 && (
                <span className="tabular-nums absolute -top-1 -left-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#345986] px-1 text-[10px] font-semibold text-white">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              type="button"
              aria-label={menuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
              className="flex shrink-0 cursor-pointer items-center justify-center rounded-full bg-white text-[#1C2438] transition-colors duration-250 hover:bg-[#1C2438] hover:text-white"
              style={{
                width: isTall ? '36px' : `${Math.max(38, 44 * u)}px`,
                height: isTall ? '36px' : `${Math.max(38, 44 * u)}px`,
              }}
            >
              {menuOpen ? (
                <X className="h-[18px] w-[18px]" strokeWidth={2} />
              ) : (
                <Menu className="h-[18px] w-[18px]" strokeWidth={2} />
              )}
            </button>

            {/* Dropdown Menu Panel */}
            {menuOpen && (
              <div
                role="menu"
                className="animate-menu-drop absolute left-0 top-[calc(100%+10px)] w-[240px] rounded-[20px] bg-white p-2 shadow-[0_18px_42px_rgba(28,36,56,0.16)]"
              >
                {CHAPTER_DATA.map((item) => {
                  const selected = item.id === activeChapter;
                  return (
                    <button
                      key={item.id}
                      role="menuitem"
                      type="button"
                      onClick={() => {
                        onChangeChapter(item.id);
                        setMenuOpen(false);
                      }}
                      className={`flex w-full cursor-pointer items-center justify-between rounded-[14px] px-4 py-2.5 text-right text-[15px] transition-colors ${
                        selected
                          ? 'bg-[#E6EAF1] font-semibold text-[#1C2438]'
                          : 'text-[#3E4A62] hover:bg-[#F3F5F9] hover:text-[#1C2438]'
                      }`}
                    >
                      <span>{item.navLabel}</span>
                      <span className="text-[12px] text-[#5F6D88]">{item.tag}</span>
                    </button>
                  );
                })}
                <div className="my-1.5 h-px bg-[#E6EAF1]" />
                <button
                  role="menuitem"
                  type="button"
                  onClick={() => {
                    onScrollToStore();
                    setMenuOpen(false);
                  }}
                  className="flex w-full cursor-pointer items-center justify-between rounded-[14px] px-4 py-2.5 text-right text-[15px] text-[#3E4A62] transition-colors hover:bg-[#F3F5F9] hover:text-[#1C2438]"
                >
                  <span>متجر أونديل (١٦ منتجاً)</span>
                </button>
                <button
                  role="menuitem"
                  type="button"
                  onClick={() => {
                    onScrollToSection('bundles-section');
                    setMenuOpen(false);
                  }}
                  className="flex w-full cursor-pointer items-center justify-between rounded-[14px] px-4 py-2.5 text-right text-[15px] text-[#3E4A62] transition-colors hover:bg-[#F3F5F9] hover:text-[#1C2438]"
                >
                  <span>باقات الهدايا والطقوس</span>
                </button>
                <button
                  role="menuitem"
                  type="button"
                  onClick={() => {
                    onOpenBreathModal();
                    setMenuOpen(false);
                  }}
                  className="flex w-full cursor-pointer items-center justify-between rounded-[14px] px-4 py-2.5 text-right text-[15px] text-[#345986] font-medium transition-colors hover:bg-[#EEF2F8]"
                >
                  <span>جلسة تنفس موجهة</span>
                  <Wind className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </header>

        {/* ====== WIDE & SHORT LAYOUT FLOATING CARDS ====== */}
        {!isTall && (
          <div
            className="pointer-events-none absolute inset-0 z-30"
            style={{
              opacity: cardOpacity,
              filter: cardBlur > 0.2 ? `blur(${cardBlur.toFixed(1)}px)` : 'none',
              transition: 'opacity 140ms linear',
            }}
          >
            {/* Chapter 1 & 2: Floating Photo Card + Glass Description Card */}
            {activeChapter !== 2 && (
              <>
                {/* Photo card */}
                <div
                  className="pointer-events-auto absolute"
                  style={{
                    top: isShort ? `${86 * u}px` : `${108 * u}px`,
                    [isRightBlock ? 'right' : 'left']: `${38 * u}px`,
                    width: isShort ? `${230 * u}px` : `${338 * u}px`,
                  }}
                >
                  <div
                    className="relative overflow-hidden bg-[#97A7BD] shadow-[0_14px_34px_rgba(28,36,56,0.12)]"
                    style={{
                      height: isShort ? `${108 * u}px` : `${190 * u}px`,
                      borderRadius: `${Math.max(18, 27 * u)}px`,
                    }}
                  >
                    {!photoError ? (
                      <img
                        src={ONDEL_ASSETS.floatingPhoto}
                        alt="رجل يطفو بهدوء على سطح الماء"
                        referrerPolicy="no-referrer"
                        onError={() => setPhotoError(true)}
                        className="h-full w-full object-cover"
                        style={{ objectPosition: '70% 50%' }}
                      />
                    ) : (
                      <div
                        className="h-full w-full"
                        style={{
                          background: 'linear-gradient(135deg, #627CA8 0%, #2C4166 100%)',
                        }}
                      />
                    )}
                    <button
                      type="button"
                      onClick={onToggleSound}
                      aria-label={isSoundPlaying ? 'إيقاف صوت أمواج البحر' : 'تشغيل صوت أمواج البحر'}
                      className="absolute left-[10px] top-[10px] flex cursor-pointer items-center justify-center rounded-full bg-[#1C2438] text-white transition-transform duration-200 hover:scale-105"
                      style={{
                        width: `${Math.max(30, 38 * u)}px`,
                        height: `${Math.max(30, 38 * u)}px`,
                      }}
                    >
                      {isSoundPlaying ? (
                        <VolumeX className="h-4 w-4" />
                      ) : (
                        <Volume2 className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  {!isShort && (
                    <p
                      className={`mt-2.5 text-[#1C2438]/90 ${
                        isRightBlock ? 'text-right' : 'text-left'
                      }`}
                      style={{ fontSize: fs(16, 12) }}
                    >
                      {chapter.photoCaption}
                    </p>
                  )}
                </div>

                {/* Glass Description Card */}
                {!isShort && (
                  <div
                    className="ondel-glass pointer-events-auto absolute"
                    style={{
                      top: `${352 * u}px`,
                      [isRightBlock ? 'right' : 'left']: `${26 * u}px`,
                      width: `${358 * u}px`,
                      borderRadius: `${Math.max(18, 25 * u)}px`,
                      padding: `${20 * u}px ${26 * u}px ${22 * u}px`,
                    }}
                  >
                    <h3
                      className="font-ruqaa font-bold text-[#1C2438]"
                      style={{ fontSize: fs(32, 22), lineHeight: 1.2 }}
                    >
                      {chapter.cardTitle}
                    </h3>
                    <p
                      className="mt-2.5 text-[#2E3A52]"
                      style={{ fontSize: fs(15.5, 12.5), lineHeight: 1.65 }}
                    >
                      {chapter.cardText1}
                      <br />
                      {chapter.cardText2}
                    </p>
                  </div>
                )}
              </>
            )}

            {/* Chapter 3: Signals Waveform Card + Text Card + Stats Card */}
            {activeChapter === 2 && (
              <>
                <div
                  className="ondel-glass pointer-events-auto absolute"
                  style={{
                    top: isShort ? `${80 * u}px` : `${106 * u}px`,
                    right: `${26 * u}px`,
                    width: isShort ? `${330 * u}px` : `${372 * u}px`,
                    borderRadius: `${Math.max(18, 25 * u)}px`,
                    padding: `${18 * u}px ${24 * u}px`,
                  }}
                >
                  {!isShort && (
                    <div
                      className="mb-3 flex items-center gap-2 font-medium text-[#1C2438]"
                      style={{ fontSize: fs(16, 13) }}
                    >
                      <span>إيقاع الليلة</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-3 py-1">
                    <div>
                      <div
                        className="tabular-nums font-semibold text-[#1C2438]"
                        style={{ fontSize: fs(31, 22), lineHeight: 1 }}
                      >
                        5.5
                      </div>
                      <div className="mt-1 text-[#3E4A62]" style={{ fontSize: fs(13.5, 11) }}>
                        نَفَساً في الدقيقة
                      </div>
                    </div>
                    <LiveWaveforms
                      variant="breath"
                      width={Math.round(140 * Math.min(1, u))}
                      height={Math.round(40 * Math.min(1, u))}
                    />
                  </div>
                  <div className="my-2 h-px bg-white/40" />
                  <div className="flex items-center justify-between gap-3 py-1">
                    <div>
                      <div
                        className="tabular-nums font-semibold text-[#1C2438]"
                        style={{ fontSize: fs(31, 22), lineHeight: 1 }}
                      >
                        12
                      </div>
                      <div className="mt-1 text-[#3E4A62]" style={{ fontSize: fs(13.5, 11) }}>
                        موجة في الدقيقة
                      </div>
                    </div>
                    <LiveWaveforms
                      variant="wave"
                      width={Math.round(140 * Math.min(1, u))}
                      height={Math.round(40 * Math.min(1, u))}
                    />
                  </div>
                </div>

                {!isShort && (
                  <>
                    <div
                      className="ondel-glass pointer-events-auto absolute"
                      style={{
                        top: `${328 * u}px`,
                        right: `${26 * u}px`,
                        width: `${372 * u}px`,
                        borderRadius: `${Math.max(18, 25 * u)}px`,
                        padding: `${18 * u}px ${26 * u}px ${20 * u}px`,
                      }}
                    >
                      <h3
                        className="font-ruqaa font-bold text-[#1C2438]"
                        style={{ fontSize: fs(31, 22), lineHeight: 1.2 }}
                      >
                        {chapter.cardTitle}
                      </h3>
                      <p
                        className="mt-2 text-[#2E3A52]"
                        style={{ fontSize: fs(15.5, 12.5), lineHeight: 1.6 }}
                      >
                        {chapter.cardText1}
                        <br />
                        {chapter.cardText2}
                      </p>
                    </div>

                    {/* Stats Card on opposite side */}
                    <div
                      className="ondel-glass pointer-events-auto absolute left-[38px] grid grid-cols-3 gap-4 text-center"
                      style={{
                        bottom: `${44 * u}px`,
                        width: `${370 * u}px`,
                        borderRadius: `${Math.max(18, 25 * u)}px`,
                        padding: `${16 * u}px ${20 * u}px`,
                      }}
                    >
                      <div>
                        <div
                          className="tabular-nums font-semibold text-[#1C2438]"
                          style={{ fontSize: fs(26, 18) }}
                        >
                          4 د
                        </div>
                        <div className="text-[#3E4A62]" style={{ fontSize: fs(13, 11) }}>
                          للجلسة
                        </div>
                      </div>
                      <div>
                        <div
                          className="tabular-nums font-semibold text-[#1C2438]"
                          style={{ fontSize: fs(26, 18) }}
                        >
                          24
                        </div>
                        <div className="text-[#3E4A62]" style={{ fontSize: fs(13, 11) }}>
                          صوت بحر
                        </div>
                      </div>
                      <div>
                        <div
                          className="tabular-nums font-semibold text-[#1C2438]"
                          style={{ fontSize: fs(26, 18) }}
                        >
                          16
                        </div>
                        <div className="text-[#3E4A62]" style={{ fontSize: fs(13, 11) }}>
                          منتجاً فاخراً
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </>
            )}
          </div>
        )}

        {/* ====== TALL (MOBILE / TABLET) COMPACT ROW ====== */}
        {isTall && (
          <div
            className="pointer-events-auto absolute inset-x-4 z-30 flex items-stretch gap-3"
            style={{
              bottom: `${300 * u}px`,
              height: `${88 * u}px`,
              opacity: cardOpacity,
            }}
          >
            {activeChapter !== 2 ? (
              <>
                <div className="relative w-[108px] shrink-0 overflow-hidden rounded-[18px] bg-[#97A7BD]">
                  {!photoError && (
                    <img
                      src={ONDEL_ASSETS.floatingPhoto}
                      alt="الاسترخاء في الماء"
                      referrerPolicy="no-referrer"
                      onError={() => setPhotoError(true)}
                      className="h-full w-full object-cover"
                    />
                  )}
                  <button
                    type="button"
                    onClick={onToggleSound}
                    aria-label="تشغيل صوت البحر"
                    className="absolute left-1.5 top-1.5 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-[#1C2438] text-white"
                  >
                    {isSoundPlaying ? (
                      <VolumeX className="h-3.5 w-3.5" />
                    ) : (
                      <Volume2 className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
                <div className="ondel-glass flex flex-1 flex-col justify-center rounded-[18px] px-4 py-2">
                  <h3 className="font-ruqaa text-[18px] font-bold leading-tight text-[#1C2438]">
                    {chapter.cardTitle}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-[12px] leading-snug text-[#2E3A52]">
                    {chapter.cardText1}
                  </p>
                </div>
              </>
            ) : (
              <div className="ondel-glass flex w-full items-center justify-around rounded-[18px] px-4">
                <div className="text-center">
                  <div className="tabular-nums text-[22px] font-semibold leading-none text-[#1C2438]">
                    5.5
                  </div>
                  <div className="mt-1 text-[11px] text-[#3E4A62]">نَفَساً / د</div>
                </div>
                <div className="h-8 w-px bg-white/45" />
                <div className="text-center">
                  <div className="tabular-nums text-[22px] font-semibold leading-none text-[#1C2438]">
                    12
                  </div>
                  <div className="mt-1 text-[11px] text-[#3E4A62]">موجة / د</div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ====== TEXT INSIDE THE WHITE STEPPED BLOCK ====== */}
        <div
          className="pointer-events-none absolute inset-0 z-30"
          style={{ opacity: textOpacity }}
        >
          {/* Quiet unboxed kicker tag */}
          <div
            className="absolute flex items-center text-[#3E4A62]"
            style={{
              [isRightBlock ? 'right' : 'left']: isTall ? '22px' : `${36 * u}px`,
              bottom: isTall ? `${236 * u}px` : `${292 * u}px`,
              fontSize: isTall ? '13px' : fs(17, 13),
              fontWeight: 500,
              letterSpacing: '-0.01em',
            }}
          >
            <span>{chapter.tag}</span>
            <span className="mx-2 opacity-40" aria-hidden="true">
              ·
            </span>
            <span className="tabular-nums opacity-75">
              0{activeChapter + 1} / 03
            </span>
          </div>

          {/* Monumental Ruq'ah Two-Line Headline */}
          <div
            className={`absolute overflow-hidden ${isRightBlock ? 'text-right' : 'text-left'}`}
            style={{
              [isRightBlock ? 'right' : 'left']: isTall ? '20px' : `${32 * u}px`,
              bottom: isTall ? `${88 * u}px` : `${84 * u}px`,
              maxWidth: isTall ? '90%' : `${540 * u}px`,
            }}
          >
            {activeChapter === 0 ? (
              <h1
                className="font-ruqaa font-bold text-[#1C2438]"
                style={{
                  fontSize: isTall ? `${Math.max(40, 50 * u)}px` : fs(80, 44),
                  lineHeight: 1.18,
                  transform: `translateY(${(headlineRise * 105).toFixed(1)}%)`,
                }}
              >
                <span className="block">{chapter.line1}</span>
                <span className="block text-[#345986]">{chapter.line2}</span>
              </h1>
            ) : (
              <h2
                className="font-ruqaa font-bold text-[#1C2438]"
                style={{
                  fontSize: isTall ? `${Math.max(40, 50 * u)}px` : fs(80, 44),
                  lineHeight: 1.18,
                  transform: `translateY(${(headlineRise * 105).toFixed(1)}%)`,
                }}
              >
                <span className="block">{chapter.line1}</span>
                <span className="block text-[#345986]">{chapter.line2}</span>
              </h2>
            )}
          </div>

          {/* Primary Blue Button inside stepped block */}
          <button
            type="button"
            onClick={handlePrimaryCta}
            className="pointer-events-auto absolute shrink-0 cursor-pointer whitespace-nowrap rounded-full bg-[#345986] font-medium text-white shadow-[0_8px_22px_rgba(52,89,134,0.28)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1C2438]"
            style={{
              [isRightBlock ? 'right' : 'left']: isTall ? '20px' : `${548 * u}px`,
              bottom: isTall ? `${22 * u}px` : `${38 * u}px`,
              height: isTall ? '44px' : `${Math.max(44, 52 * u)}px`,
              paddingInline: isTall ? '24px' : `${Math.max(24, 34 * u)}px`,
              fontSize: isTall ? '15px' : fs(18, 14),
            }}
          >
            {chapter.cta}
          </button>
        </div>

        {/* ====== STAGE CONTROLS (AUTO-PLAY + CHAPTER DOTS + EXPLORE STORE) ====== */}
        {!isTall && (
          <div
            className={`absolute z-40 flex items-center gap-3 ${
              isRightBlock ? 'left-[38px]' : 'right-[38px]'
            }`}
            style={{
              bottom: activeChapter === 2 ? `${126 * u}px` : `${36 * u}px`,
            }}
          >
            {/* Play / Pause chapter reel */}
            <button
              type="button"
              onClick={() => setAutoPlay((p) => !p)}
              aria-label={autoPlay ? 'إيقاف العرض التلقائي' : 'تشغيل العرض التلقائي للفصول'}
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/85 text-[#1C2438] shadow-sm transition-colors hover:bg-[#1C2438] hover:text-white"
            >
              {autoPlay ? (
                <Pause className="h-4 w-4" />
              ) : (
                <Play className="h-4 w-4 translate-x-[-1px]" />
              )}
            </button>

            {/* Chapter pills */}
            <div
              className="flex items-center gap-1.5 rounded-full bg-white/75 px-3 py-2"
              role="tablist"
              aria-label="فصول المشهد"
            >
              {CHAPTER_DATA.map((item) => {
                const active = item.id === activeChapter;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={item.navLabel}
                    onClick={() => onChangeChapter(item.id)}
                    className={`h-2 cursor-pointer rounded-full transition-all duration-300 ${
                      active ? 'w-7 bg-[#1C2438]' : 'w-2 bg-[#1C2438]/30 hover:bg-[#1C2438]/55'
                    }`}
                  />
                );
              })}
            </div>

            {/* Direct button to scroll to full Arabic Store */}
            <button
              type="button"
              onClick={onScrollToStore}
              className="flex h-10 cursor-pointer items-center gap-2 rounded-full bg-[#1C2438] px-4 text-[13px] font-medium text-white transition-all hover:bg-[#345986]"
            >
              <span>تصفح المتجر</span>
              <ArrowDown className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Mobile direct scroll button */}
        {isTall && (
          <button
            type="button"
            onClick={onScrollToStore}
            className="absolute left-5 z-40 flex h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-[#1C2438]/15 bg-[#F4F6FA] px-4 text-[13px] font-medium text-[#1C2438]"
            style={{ bottom: `${22 * u}px` }}
          >
            <span>المتجر</span>
            <ArrowDown className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </section>
  );
};
