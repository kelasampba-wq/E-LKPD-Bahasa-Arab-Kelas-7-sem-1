import React, { useEffect, useState } from 'react';
import {
  Volume2,
  RotateCcw,
  Eye,
  EyeOff,
  BookMarked,
  ArrowRight,
  FileBarChart2,
  Sparkles,
  Loader2,
  Pause,
  Play,
  Square,
  AlertCircle,
} from 'lucide-react';
import { MahfudzatContent } from '../../types/elkpd';
import {
  pauseArabicAudio,
  playArabicFusha,
  resumeArabicAudio,
  stopArabicAudio,
} from '../../utils/arabicSpeech';
import { AudioPaceToggle } from '../AudioPaceToggle';

interface MahfudzatSectionProps {
  darsTitleId: string;
  content: MahfudzatContent;
  hasNextDars?: boolean;
  onGoToNextDars?: () => void;
  onGoToRapor?: () => void;
}

export const MahfudzatSection: React.FC<MahfudzatSectionProps> = ({
  darsTitleId,
  content,
  hasNextDars,
  onGoToNextDars,
  onGoToRapor,
}) => {
  const [hideTranslation, setHideTranslation] = useState(false);
  const [hasListened, setHasListened] = useState(false);
  const [audioState, setAudioState] = useState<'idle' | 'loading' | 'playing'>('idle');
  const [audioPaused, setAudioPaused] = useState(false);
  const [audioError, setAudioError] = useState('');

  useEffect(() => {
    setHasListened(false);
    setAudioState('idle');
    setAudioPaused(false);
    setAudioError('');
    return () => stopArabicAudio();
  }, [content]);

  const handleListen = () => {
    setHasListened(true);
    setAudioPaused(false);
    setAudioError('');
    void playArabicFusha(content.ar, {
      tier: 'LOW',
      callbacks: {
        onLoading: () => setAudioState('loading'),
        onStart: () => setAudioState('playing'),
        onEnd: () => {
          setAudioState('idle');
          setAudioPaused(false);
        },
        onError: (msg) => {
          setAudioState('idle');
          setAudioPaused(false);
          setAudioError(msg);
        },
      },
    });
  };

  const handleTogglePause = () => {
    if (audioState !== 'playing') return;
    if (audioPaused) {
      resumeArabicAudio();
      setAudioPaused(false);
    } else {
      pauseArabicAudio();
      setAudioPaused(true);
    }
  };

  const handleStop = () => {
    stopArabicAudio();
    setAudioState('idle');
    setAudioPaused(false);
  };

  return (
    <div className="space-y-5">
      <div className="bg-amber-50/85 border border-amber-200 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-600" />
            <span>
              Mahfudzat (<span className="font-arabic">الْمَحْفُوظَاتُ</span>) — {darsTitleId}
            </span>
          </h3>
          <p className="text-sm text-slate-700 mt-0.5">
            Kata mutiara hikmah berbahasa Arab sebagai motivasi penutup setelah menyelesaikan evaluasi.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 bg-white border border-amber-200 px-3 py-1.5 rounded-xl">
          <BookMarked className="w-4 h-4" />
          <span>Hikmah &amp; Motivasi Belajar</span>
        </span>
      </div>

      {/* Motivational Mahfudzat Card (Quiz-Free) */}
      <div className="bg-white border border-amber-200 rounded-3xl overflow-hidden shadow-2xs grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-5 bg-amber-50 min-h-[220px]">
          <img
            src="/src/assets/images/mahfudzat_scroll_1795087183288.jpg"
            alt="Ilustrasi buku terbuka dan lentera untuk Mahfudzat"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-5">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <span className="text-xs font-bold text-amber-700 uppercase tracking-wider">
                Mutiara Hikmah
              </span>
              <button
                type="button"
                onClick={() => setHideTranslation((v) => !v)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:text-sky-900 cursor-pointer"
              >
                {hideTranslation ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                <span>{hideTranslation ? 'Tampilkan Terjemahan' : 'Sembunyikan Terjemahan'}</span>
              </button>
            </div>

            <div className="bg-sky-50/70 border border-sky-100 rounded-2xl p-5 text-center">
              <p
                className="font-arabic text-3xl sm:text-4xl font-bold text-sky-950 leading-loose"
                dir="rtl"
                lang="ar"
              >
                {content.ar}
              </p>
              {!hideTranslation && (
                <p className="text-base font-semibold text-slate-700 mt-3">&ldquo;{content.id}&rdquo;</p>
              )}
            </div>

            <div className="mt-4 bg-amber-50/50 border border-amber-100 rounded-xl p-4">
              <p className="text-xs font-bold text-amber-800 mb-1">Makna &amp; Pesan Moral</p>
              <p className="text-sm text-slate-700 leading-relaxed">{content.moral}</p>
            </div>
          </div>

          {audioError && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex flex-wrap items-center justify-between gap-2 text-xs text-rose-800">
              <span className="flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{audioError}</span>
              </span>
              <button
                type="button"
                onClick={handleListen}
                className="px-3 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-bold cursor-pointer"
              >
                Coba Lagi
              </button>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
            <div className="flex flex-wrap items-center gap-2.5">
              <AudioPaceToggle compact />
              <button
                type="button"
                onClick={handleListen}
                className={`inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 text-white text-sm font-semibold rounded-xl cursor-pointer ${
                  audioState !== 'idle'
                    ? 'bg-amber-500 hover:bg-amber-600'
                    : 'bg-sky-600 hover:bg-sky-700'
                }`}
              >
                {audioState === 'loading' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
                <span>
                  {audioState === 'loading'
                    ? 'Menyiapkan Audio...'
                    : audioState === 'playing'
                      ? 'Putar Ulang'
                      : 'Dengarkan Pelafalan Fusha'}
                </span>
              </button>
              {audioState === 'playing' ? (
                <>
                  <button
                    type="button"
                    onClick={handleTogglePause}
                    className="inline-flex items-center gap-1.5 min-h-[44px] min-w-[44px] px-3.5 py-2.5 bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 text-sm font-semibold rounded-xl cursor-pointer"
                  >
                    {audioPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                    <span>{audioPaused ? 'Lanjut' : 'Jeda'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleStop}
                    className="inline-flex items-center gap-1.5 min-h-[44px] min-w-[44px] px-3.5 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 text-sm font-semibold rounded-xl cursor-pointer"
                  >
                    <Square className="w-4 h-4" />
                    <span>Stop</span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={handleListen}
                  className="inline-flex items-center gap-2 min-h-[44px] min-w-[44px] px-4 py-2.5 bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 text-sm font-semibold rounded-xl cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Ulangi</span>
                </button>
              )}
              {hasListened && audioState === 'idle' && (
                <span className="text-xs font-semibold text-emerald-700">Sudah disimak</span>
              )}
            </div>

            {(onGoToRapor || (hasNextDars && onGoToNextDars)) && (
              <div className="flex flex-wrap items-center gap-2.5">
                {onGoToRapor && (
                  <button
                    type="button"
                    onClick={onGoToRapor}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-white hover:bg-sky-50 text-sky-800 border border-sky-200 rounded-xl text-xs font-bold cursor-pointer"
                  >
                    <FileBarChart2 className="w-4 h-4" />
                    <span>Lihat Rapor Dars</span>
                  </button>
                )}
                {hasNextDars && onGoToNextDars && (
                  <button
                    type="button"
                    onClick={onGoToNextDars}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold cursor-pointer"
                  >
                    <span>Lanjut ke Dars Berikutnya</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
