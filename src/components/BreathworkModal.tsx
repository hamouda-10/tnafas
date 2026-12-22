import React, { useEffect, useState } from 'react';
import { X, Play, Pause, Volume2, VolumeX, RotateCcw } from 'lucide-react';
import { oceanAudio } from '../engine/audioEngine';

interface BreathworkModalProps {
  open: boolean;
  onClose: () => void;
}

type PatternId = 'balance' | 'sleep' | 'focus';

const PATTERNS: Record<
  PatternId,
  {
    name: string;
    subtitle: string;
    inhale: number;
    hold: number;
    exhale: number;
    holdAfter: number;
  }
> = {
  balance: {
    name: 'إيقاع التوازن',
    subtitle: '٥.٥ نَفَساً في الدقيقة · مثالي لتهدئة القلق',
    inhale: 5,
    hold: 0,
    exhale: 6,
    holdAfter: 0,
  },
  sleep: {
    name: 'نوم عميق 4-7-8',
    subtitle: 'زفير طويل يهيئ الجسم للدخول في النوم',
    inhale: 4,
    hold: 7,
    exhale: 8,
    holdAfter: 0,
  },
  focus: {
    name: 'تنفس الصندوق',
    subtitle: '٤ ثوانٍ متساوية لصفاء الذهن والتركيز',
    inhale: 4,
    hold: 4,
    exhale: 4,
    holdAfter: 4,
  },
};

type Phase = 'inhale' | 'hold' | 'exhale' | 'holdAfter';

const PHASE_LABEL: Record<Phase, string> = {
  inhale: 'شهيق عميق',
  hold: 'احبس نَفَسك بهدوء',
  exhale: 'زفير بطيء وناعم',
  holdAfter: 'سكون قصير',
};

export const BreathworkModal: React.FC<BreathworkModalProps> = ({ open, onClose }) => {
  const [patternId, setPatternId] = useState<PatternId>('balance');
  const [running, setRunning] = useState(false);
  const [cueSound, setCueSound] = useState(true);
  const [phase, setPhase] = useState<Phase>('inhale');
  const [secondsLeft, setSecondsLeft] = useState(5);
  const [cycles, setCycles] = useState(0);

  const pattern = PATTERNS[patternId];

  useEffect(() => {
    if (!open) {
      setRunning(false);
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    setPhase('inhale');
    setSecondsLeft(pattern.inhale);
    setCycles(0);
    setRunning(false);
  }, [patternId, pattern.inhale]);

  useEffect(() => {
    if (!running || !open) return;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;

        // Advance phase
        const sequence: Phase[] = (['inhale', 'hold', 'exhale', 'holdAfter'] as Phase[]).filter(
          (p) => pattern[p] > 0
        );
        const curIdx = sequence.indexOf(phase);
        const nextIdx = (curIdx + 1) % sequence.length;
        const nextPhase = sequence[nextIdx];
        setPhase(nextPhase);
        if (nextPhase === 'inhale') setCycles((c) => c + 1);
        if (cueSound && (nextPhase === 'inhale' || nextPhase === 'exhale')) {
          oceanAudio.playBreathCue(nextPhase);
        }
        return pattern[nextPhase];
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [running, open, phase, pattern, cueSound]);

  if (!open) return null;

  const scale =
    !running
      ? 0.78
      : phase === 'inhale'
        ? 1.18
        : phase === 'hold'
          ? 1.18
          : phase === 'exhale'
            ? 0.72
            : 0.72;

  const durationSec = Math.max(0.8, pattern[phase] || 1);

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-[#1C2438]/45 p-4 backdrop-blur-[4px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="جلسة تنفس موجهة"
    >
      <div
        className="animate-modal-in relative w-full max-w-[540px] overflow-hidden rounded-[28px] bg-white p-6 shadow-[0_28px_70px_rgba(28,36,56,0.24)] sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[13px] text-[#5F6D88]">جلسة أونديل الحية</p>
            <h2 className="font-ruqaa mt-0.5 text-[34px] font-bold leading-tight text-[#1C2438]">
              مرشد التنفس العميق
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-[#F2F4F8] text-[#1C2438] transition-colors hover:bg-[#1C2438] hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Pattern selector tabs */}
        <div className="mt-5 flex items-center gap-1 rounded-xl bg-[#F2F4F8] p-1">
          {(Object.keys(PATTERNS) as PatternId[]).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setPatternId(id)}
              className={`flex-1 cursor-pointer rounded-lg px-2 py-2 text-[13px] font-medium transition-all ${
                patternId === id
                  ? 'bg-white text-[#1C2438] shadow-sm'
                  : 'text-[#5F6D88] hover:text-[#1C2438]'
              }`}
            >
              {PATTERNS[id].name}
            </button>
          ))}
        </div>
        <p className="mt-2.5 text-center text-[13px] text-[#5F6D88]">{pattern.subtitle}</p>

        {/* Animated breathing sphere */}
        <div className="relative my-8 flex h-[230px] items-center justify-center">
          <div
            className="absolute h-[180px] w-[180px] rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(139,167,213,0.38) 0%, rgba(214,205,220,0.22) 60%, rgba(255,255,255,0) 100%)',
              transform: `scale(${scale * 1.15})`,
              transition: `transform ${durationSec}s cubic-bezier(0.42, 0, 0.58, 1)`,
            }}
          />
          <div
            className="relative flex h-[156px] w-[156px] flex-col items-center justify-center rounded-full border border-white/70 shadow-[0_14px_38px_rgba(52,89,134,0.2)]"
            style={{
              background: 'linear-gradient(145deg, #D6CDDC 0%, #A9B2C8 55%, #345986 100%)',
              transform: `scale(${scale})`,
              transition: `transform ${durationSec}s cubic-bezier(0.42, 0, 0.58, 1)`,
            }}
          >
            <span className="tabular-nums text-[44px] font-semibold leading-none text-white">
              {secondsLeft}
            </span>
            <span className="mt-1.5 text-[13px] font-medium text-white/95">
              {running ? PHASE_LABEL[phase] : 'جاهز للبدء'}
            </span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setCueSound((v) => !v)}
            className="flex h-11 cursor-pointer items-center gap-2 rounded-full border border-[#DDE3EE] px-4 text-[13px] text-[#3E4A62] transition-colors hover:border-[#1C2438] hover:text-[#1C2438]"
          >
            {cueSound ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            <span>{cueSound ? 'نغمة الإرشاد' : 'صامت'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (!running && cueSound) oceanAudio.playBreathCue('inhale');
              setRunning((v) => !v);
            }}
            className="flex h-12 min-w-[160px] cursor-pointer items-center justify-center gap-2 rounded-full bg-[#345986] px-6 text-[15px] font-medium text-white transition-colors hover:bg-[#1C2438]"
          >
            {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            <span>{running ? 'إيقاف مؤقت' : 'ابدأ الجلسة'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setPhase('inhale');
              setSecondsLeft(pattern.inhale);
              setCycles(0);
            }}
            aria-label="إعادة الضبط"
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#DDE3EE] text-[#3E4A62] transition-colors hover:border-[#1C2438] hover:text-[#1C2438]"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-4 text-center text-[13px] text-[#5F6D88]">
          الدورات المكتملة:{' '}
          <span className="tabular-nums font-semibold text-[#1C2438]">{cycles}</span>
        </p>
      </div>
    </div>
  );
};
