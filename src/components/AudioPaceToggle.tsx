import React, { useEffect, useState } from 'react';
import { Gauge } from 'lucide-react';
import {
  AudioPaceMode,
  getPreferredAudioPace,
  setPreferredAudioPace,
  stopArabicAudio,
  subscribeAudioPace,
} from '../utils/arabicSpeech';

interface AudioPaceToggleProps {
  compact?: boolean;
}

export const AudioPaceToggle: React.FC<AudioPaceToggleProps> = ({ compact = false }) => {
  const [pace, setPace] = useState<AudioPaceMode>(() => getPreferredAudioPace());

  useEffect(() => {
    return subscribeAudioPace(setPace);
  }, []);

  const handleSelect = (next: AudioPaceMode) => {
    if (next === pace) return;
    stopArabicAudio();
    setPreferredAudioPace(next);
  };

  return (
    <div
      className="inline-flex flex-wrap items-center gap-1.5 bg-white border border-sky-200 rounded-2xl p-1 shadow-2xs"
      role="group"
      aria-label="Pilihan kecepatan audio bahasa Arab"
    >
      {!compact && (
        <span className="inline-flex items-center gap-1 pl-2.5 pr-1 text-xs font-semibold text-slate-600">
          <Gauge className="w-3.5 h-3.5 text-sky-600" />
          <span>Kecepatan:</span>
        </span>
      )}
      <button
        type="button"
        onClick={() => handleSelect('normal')}
        className={`min-h-[44px] sm:min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
          pace === 'normal'
            ? 'bg-sky-600 text-white shadow-2xs'
            : 'text-slate-600 hover:bg-sky-50 hover:text-sky-900'
        }`}
      >
        Normal (0,85×)
      </button>
      <button
        type="button"
        onClick={() => handleSelect('slow')}
        className={`min-h-[44px] sm:min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
          pace === 'slow'
            ? 'bg-emerald-600 text-white shadow-2xs'
            : 'text-slate-600 hover:bg-emerald-50 hover:text-emerald-900'
        }`}
      >
        Lambat (0,75×)
      </button>
    </div>
  );
};
