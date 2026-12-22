import React from 'react';
import { Volume2, X, Pause, Play } from 'lucide-react';
import { SoundscapeId } from '../engine/audioEngine';

interface SoundPlayerBarProps {
  visible: boolean;
  playing: boolean;
  preset: SoundscapeId;
  volume: number;
  onTogglePlay: () => void;
  onChangePreset: (p: SoundscapeId) => void;
  onChangeVolume: (v: number) => void;
  onClose: () => void;
}

const PRESETS: Array<{ id: SoundscapeId; label: string }> = [
  { id: 'night-tide', label: 'مد الليل' },
  { id: 'coral-depths', label: 'أعماق المرجان' },
  { id: 'dawn-whisper', label: 'همس الفجر' },
];

export const SoundPlayerBar: React.FC<SoundPlayerBarProps> = ({
  visible,
  playing,
  preset,
  volume,
  onTogglePlay,
  onChangePreset,
  onChangeVolume,
  onClose,
}) => {
  if (!visible) return null;

  return (
    <div className="animate-modal-in fixed bottom-5 left-1/2 z-40 flex w-[min(94vw,660px)] -translate-x-1/2 flex-wrap items-center justify-between gap-3 rounded-full border border-[#DCE3EF] bg-white/95 px-4 py-2.5 shadow-[0_14px_38px_rgba(28,36,56,0.16)]">
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={playing ? 'إيقاف الصوت' : 'تشغيل الصوت'}
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#1C2438] text-white transition-colors hover:bg-[#345986]"
        >
          {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        </button>
        <div className="flex items-center gap-1 rounded-full bg-[#F2F4F8] p-1">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => onChangePreset(p.id)}
              className={`cursor-pointer whitespace-nowrap rounded-full px-3 py-1 text-[12px] font-medium transition-colors ${
                preset === p.id
                  ? 'bg-white text-[#1C2438] shadow-sm'
                  : 'text-[#5F6D88] hover:text-[#1C2438]'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        <Volume2 className="h-4 w-4 text-[#5F6D88]" />
        <input
          type="range"
          min="0"
          max="1"
          step="0.02"
          value={volume}
          aria-label="مستوى الصوت"
          onChange={(e) => onChangeVolume(parseFloat(e.target.value))}
          className="h-1.5 w-20 cursor-pointer accent-[#345986]"
        />
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق مشغل الصوت"
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#5F6D88] transition-colors hover:bg-[#F2F4F8] hover:text-[#1C2438]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
