import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  ClipboardCheck,
  Loader2,
  Mic,
  Play,
  RefreshCw,
  RotateCcw,
  Square,
  Volume2,
} from 'lucide-react';
import {
  AudioEnvironmentReport,
  getAudioEnvironmentReport,
  playArabicFusha,
  playAudioUrl,
  stopArabicAudio,
  unlockAudioPlayback,
} from '../utils/arabicSpeech';
import { AbilityTier } from '../types/elkpd';
import { AudioPaceToggle } from './AudioPaceToggle';

type DiagnosticStatus =
  | 'Belum Diuji'
  | 'Memuat...'
  | 'Berhasil'
  | 'Tidak didukung'
  | 'Izin belum diberikan'
  | 'Gagal dimuat'
  | 'Perlu pemeriksaan';

function StatusBadge({ status }: { status: DiagnosticStatus }) {
  const tone =
    status === 'Berhasil'
      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
      : status === 'Memuat...'
        ? 'bg-amber-50 text-amber-800 border-amber-200'
        : status === 'Belum Diuji'
          ? 'bg-slate-100 text-slate-700 border-slate-200'
          : status === 'Perlu pemeriksaan' || status === 'Izin belum diberikan'
            ? 'bg-amber-50 text-amber-900 border-amber-300'
            : 'bg-rose-50 text-rose-800 border-rose-200';

  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-bold ${tone}`}>
      {status === 'Berhasil' && <CheckCircle2 className="w-3.5 h-3.5" />}
      {status === 'Memuat...' && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
      {status !== 'Berhasil' && status !== 'Memuat...' && status !== 'Belum Diuji' && (
        <AlertCircle className="w-3.5 h-3.5" />
      )}
      <span>{status}</span>
    </span>
  );
}

export const AudioDiagnosticPanel: React.FC = () => {
  const [envReport, setEnvReport] = useState<AudioEnvironmentReport | null>(null);
  const [mp3Status, setMp3Status] = useState<DiagnosticStatus>('Belum Diuji');
  const [mp3SourceInfo, setMp3SourceInfo] = useState<string>('');
  const [replayCount, setReplayCount] = useState<number>(0);

  const [ttsStatus, setTtsStatus] = useState<DiagnosticStatus>('Belum Diuji');
  const [ttsInfo, setTtsInfo] = useState<string>('');

  const [micStatus, setMicStatus] = useState<DiagnosticStatus>('Belum Diuji');
  const [micPlaybackStatus, setMicPlaybackStatus] = useState<DiagnosticStatus>('Belum Diuji');
  const [recordingActive, setRecordingActive] = useState<boolean>(false);
  const [recordedUrl, setRecordedUrl] = useState<string>('');
  const [recordedMime, setRecordedMime] = useState<string>('');
  const [recordedSize, setRecordedSize] = useState<number>(0);

  const [techLogs, setTechLogs] = useState<string[]>([]);
  const [sampleStatuses, setSampleStatuses] = useState<Record<string, DiagnosticStatus>>({});
  const [activeSampleId, setActiveSampleId] = useState<string | null>(null);
  const [auditChecks, setAuditChecks] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem('elkpd_audio_quality_audit_v1');
      return saved ? (JSON.parse(saved) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const pushLog = (line: string) => {
    const time = new Date().toLocaleTimeString('id-ID', { hour12: false });
    setTechLogs((prev) => [`[${time}] ${line}`, ...prev].slice(0, 25));
  };

  const refreshEnvironment = async () => {
    const report = await getAudioEnvironmentReport();
    setEnvReport(report);
    if (report.micPermissionState === 'denied') {
      setMicStatus('Izin belum diberikan');
    } else if (!report.mediaRecorderSupported) {
      setMicStatus('Tidak didukung');
    }
  };

  useEffect(() => {
    void refreshEnvironment();
    return () => {
      stopArabicAudio();
      if (recordedUrl) URL.revokeObjectURL(recordedUrl);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try {
          mediaRecorderRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleTestMp3 = async (isRepeat = false) => {
    unlockAudioPlayback();
    setMp3Status('Memuat...');
    const mp3Url = '/audio/salam-test.mp3';

    try {
      const headResp = await fetch(mp3Url, { method: 'GET', cache: 'no-store' });
      const contentType = headResp.headers.get('content-type') || 'tidak diketahui';
      if (!headResp.ok) {
        setMp3Status('Gagal dimuat');
        const errText = `HTTP ${headResp.status} saat mengakses ${mp3Url}`;
        setMp3SourceInfo(errText);
        pushLog(`ERROR MP3: ${errText}`);
        return;
      }
      setMp3SourceInfo(`HTTP ${headResp.status} · Content-Type: ${contentType}`);
      pushLog(`Sumber MP3 dapat diakses (${mp3Url}) — Content-Type: ${contentType}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal mengakses URL audio statis.';
      setMp3Status('Gagal dimuat');
      setMp3SourceInfo(msg);
      pushLog(`ERROR MP3 fetch: ${msg}`);
      return;
    }

    await playAudioUrl(mp3Url, {
      onStart: () => {
        setMp3Status('Berhasil');
        if (isRepeat) {
          setReplayCount((c) => c + 1);
          pushLog('Uji putar ulang MP3 berhasil dimulai.');
        } else {
          setReplayCount((c) => (c === 0 ? 1 : c + 1));
          pushLog('Pemutaran audio MP3 HTML5 berhasil.');
        }
        void refreshEnvironment();
      },
      onError: (msg) => {
        setMp3Status('Gagal dimuat');
        pushLog(`ERROR playback MP3: ${msg}`);
      },
    });
  };

  const handleTestArabicTts = async () => {
    unlockAudioPlayback();
    setTtsStatus('Memuat...');
    setTtsInfo('Menghubungi layanan TTS Bahasa Arab Fusha (/api/tts) sesuai mode kecepatan aktif...');
    pushLog('Menguji TTS Arab Fusha: السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ');

    await playArabicFusha('السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ', {
      tier: 'LOW',
      callbacks: {
        onStart: () => {
          setTtsStatus('Berhasil');
          setTtsInfo('Audio Bahasa Arab Fusha berhasil diputar.');
          pushLog('Pemutaran TTS Bahasa Arab Fusha berhasil.');
          void refreshEnvironment();
        },
        onError: (msg) => {
          setTtsStatus(msg.includes('server') || msg.includes('GEMINI') ? 'Perlu pemeriksaan' : 'Gagal dimuat');
          setTtsInfo(msg);
          pushLog(`ERROR TTS Arab: ${msg}`);
          void refreshEnvironment();
        },
      },
    });
  };

  const audioAuditSamples: Array<{
    id: string;
    dars: string;
    tier: AbilityTier;
    focus: string;
    textAr: string;
  }> = [
    {
      id: 'dars1-low',
      dars: 'Dars 1 (At-Ta‘aruf)',
      tier: 'LOW',
      focus: 'Makhraj ع/أ, ح/ه & sapaan dasar',
      textAr: 'السَّلَامُ عَلَيْكُمْ، أَنَا طَالِبٌ جَدِيدٌ، اِسْمِي أَحْمَدُ، وَأَنْتَ مَا اسْمُكَ؟',
    },
    {
      id: 'dars1-high',
      dars: 'Dars 1 (At-Ta‘aruf)',
      tier: 'HIGH',
      focus: 'Jeda antarkalimat, mad & tanwin',
      textAr: 'أَهْلًا وَسَهْلًا يَا صَدِيقِي، هَلْ أَنْتَ تِلْمِيذٌ فِي الصَّفِّ السَّابِعِ؟ نَعَمْ، أَتَعَلَّمُ اللُّغَةَ الْعَرَبِيَّةَ.',
    },
    {
      id: 'dars2-middle',
      dars: 'Dars 2 (Al-Marafiq)',
      tier: 'MIDDLE',
      focus: 'Jeda tanda (/) pada kosakata & ظ/ز, ص/س',
      textAr: 'نَظِيفٌ / نَظِيفَةٌ. هٰذَا فَصْلٌ نَظِيفٌ وَمُرَتَّبٌ، وَتِلْكَ مَكْتَبَةٌ وَاسِعَةٌ.',
    },
    {
      id: 'dars3-low',
      dars: 'Dars 3 (Al-Adawat)',
      tier: 'LOW',
      focus: 'Makhraj ق/ك, ض/د, ط/ت & tasydid',
      textAr: 'هٰذَا قَلَمٌ أَزْرَقُ، وَتِلْكَ مِسْطَرَةٌ طَوِيلَةٌ، أَيْنَ الْكِتَابُ وَالْمِقْلَمَةُ؟',
    },
    {
      id: 'dars3-high',
      dars: 'Dars 3 (Al-Adawat)',
      tier: 'HIGH',
      focus: 'Makhraj خ/غ, ث/س & kalimat majemuk',
      textAr: 'يَضَعُ الطَّالِبُ الدَّفْتَرَ الْأَخْضَرَ وَثَلَاثَةَ أَقْلَامٍ فِي الْحَقِيبَةِ قَبْلَ الدَّرْسِ.',
    },
  ];

  const audioQualityChecklist: Array<{ id: string; label: string }> = [
    { id: 'c1', label: '1. Seluruh kata yang diucapkan sesuai teks Arab dan harakatnya (tidak mengubah/menambah kata).' },
    { id: 'c2', label: '2. Makhraj huruf hijaiyah jelas & tepat (ع/أ، ح/ه، خ/غ، ث/س، ذ/ز، ص/س، ض/د، ط/ت، ظ/ز، ق/ك).' },
    { id: 'c3', label: '3. Harakat fathah, kasrah, dammah, sukun, tasydid, dan tanwin terbaca akurat.' },
    { id: 'c4', label: '4. Panjang-pendek bacaan (mad asli/thabi‘i 2 harakat) terdengar seimbang.' },
    { id: 'c5', label: '5. Kecepatan suara (Normal 0,85× & Lambat 0,75×) nyaman dan tidak tergesa-gesa bagi pemula.' },
    { id: 'c6', label: '6. Jeda antarkata, jeda antarkalimat, jeda kosakata (/), dan jeda kalimat tanya (؟) cukup.' },
    { id: 'c7', label: '7. Audio jelas terdengar melalui speaker HP Android & iPhone serta earphone.' },
    { id: 'c8', label: '8. Seluruh tombol speaker dan putar ulang paragraf/soal merespons konsisten lintas browser.' },
  ];

  const handlePlayAuditSample = async (sample: (typeof audioAuditSamples)[number]) => {
    unlockAudioPlayback();
    setActiveSampleId(sample.id);
    setSampleStatuses((prev) => ({ ...prev, [sample.id]: 'Memuat...' }));
    pushLog(`Audit sampel ${sample.dars} [${sample.tier}]: ${sample.focus}`);

    await playArabicFusha(sample.textAr, {
      tier: sample.tier,
      callbacks: {
        onStart: () => {
          setSampleStatuses((prev) => ({ ...prev, [sample.id]: 'Berhasil' }));
          pushLog(`Sampel ${sample.dars} [${sample.tier}] mulai diputar.`);
        },
        onEnd: () => {
          setActiveSampleId((curr) => (curr === sample.id ? null : curr));
        },
        onError: (msg) => {
          setActiveSampleId((curr) => (curr === sample.id ? null : curr));
          setSampleStatuses((prev) => ({
            ...prev,
            [sample.id]: msg.includes('server') || msg.includes('GEMINI') ? 'Perlu pemeriksaan' : 'Gagal dimuat',
          }));
          pushLog(`ERROR sampel ${sample.dars} [${sample.tier}]: ${msg}`);
        },
      },
    });
  };

  const toggleAuditCheck = (id: string) => {
    setAuditChecks((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        localStorage.setItem('elkpd_audio_quality_audit_v1', JSON.stringify(next));
      } catch {
        // ignore storage quota
      }
      return next;
    });
  };

  const completedAuditCount = audioQualityChecklist.filter((c) => auditChecks[c.id]).length;

  const handleStartMicTest = async () => {
    unlockAudioPlayback();
    stopArabicAudio();

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMicStatus('Tidak didukung');
      pushLog('ERROR Mic: navigator.mediaDevices.getUserMedia tidak tersedia di browser ini.');
      return;
    }
    if (typeof MediaRecorder === 'undefined') {
      setMicStatus('Tidak didukung');
      pushLog('ERROR Mic: MediaRecorder API tidak didukung browser ini.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const candidates = [
        'audio/webm;codecs=opus',
        'audio/webm',
        'audio/mp4;codecs=mp4a.40.2',
        'audio/mp4',
        'audio/ogg;codecs=opus',
      ];
      const chosenMime =
        typeof MediaRecorder.isTypeSupported === 'function'
          ? candidates.find((m) => MediaRecorder.isTypeSupported(m)) || ''
          : '';

      const recorder = chosenMime
        ? new MediaRecorder(stream, { mimeType: chosenMime })
        : new MediaRecorder(stream);

      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        const actualMime = recorder.mimeType || chosenMime || 'audio/mp4';
        if (chunksRef.current.length === 0) {
          setMicStatus('Perlu pemeriksaan');
          pushLog('PERINGATAN Mic: Tidak ada data audio terekam (rekaman terlalu singkat).');
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        const blob = new Blob(chunksRef.current, { type: actualMime });
        if (recordedUrl) URL.revokeObjectURL(recordedUrl);
        const url = URL.createObjectURL(blob);
        setRecordedUrl(url);
        setRecordedMime(actualMime);
        setRecordedSize(blob.size);
        setMicStatus(blob.size > 128 ? 'Berhasil' : 'Perlu pemeriksaan');
        pushLog(`Rekaman selesai (${blob.size} byte, MIME: ${actualMime}).`);
        stream.getTracks().forEach((t) => t.stop());
        void refreshEnvironment();
      };

      mediaRecorderRef.current = recorder;
      recorder.start(250);
      setRecordingActive(true);
      setMicStatus('Memuat...');
      pushLog(`Rekaman mikrofon dimulai (MIME: ${chosenMime || 'default browser'}).`);
    } catch (err) {
      const errName = err instanceof Error ? err.name : 'UnknownError';
      const errMsg = err instanceof Error ? err.message : String(err);
      if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
        setMicStatus('Izin belum diberikan');
      } else if (errName === 'NotFoundError') {
        setMicStatus('Tidak didukung');
      } else {
        setMicStatus('Perlu pemeriksaan');
      }
      pushLog(`ERROR Mic (${errName}): ${errMsg}`);
      void refreshEnvironment();
    }
  };

  const handleStopMicTest = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setRecordingActive(false);
  };

  const handlePlayRecordedTest = async () => {
    if (!recordedUrl) return;
    setMicPlaybackStatus('Memuat...');
    await playAudioUrl(recordedUrl, {
      onStart: () => {
        setMicPlaybackStatus('Berhasil');
        pushLog(`Putar ulang hasil rekaman berhasil (${recordedMime}).`);
      },
      onError: (msg) => {
        setMicPlaybackStatus('Gagal dimuat');
        pushLog(`ERROR putar rekaman: ${msg}`);
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="bg-sky-50 border border-sky-200 rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Activity className="w-5 h-5 text-sky-600" />
            <span>Halaman Pengujian &amp; Diagnostik Audio (Khusus Guru / Pengembang)</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Gunakan panel ini di HP Android, iPhone Safari, tablet, atau laptop untuk memverifikasi MP3 statis,
            TTS Bahasa Arab Fusha, izin mikrofon, dan pemutaran ulang rekaman siswa.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <AudioPaceToggle />
          <button
            type="button"
            onClick={() => {
              unlockAudioPlayback();
              void refreshEnvironment();
              pushLog('Status perangkat dan AudioContext diperbarui.');
            }}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 bg-white hover:bg-sky-100 text-sky-800 border border-sky-200 rounded-xl text-xs font-bold cursor-pointer shrink-0"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Muat Ulang Info Perangkat</span>
          </button>
        </div>
      </div>

      {/* Environment & Codec Matrix */}
      {envReport && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-sky-100 rounded-3xl p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900">Informasi Perangkat &amp; Browser</h3>
            <dl className="grid grid-cols-2 gap-3 text-xs sm:text-sm">
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                <dt className="text-slate-500 text-xs">Browser</dt>
                <dd className="font-bold text-slate-900 mt-0.5">{envReport.browserName}</dd>
              </div>
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                <dt className="text-slate-500 text-xs">Sistem Operasi</dt>
                <dd className="font-bold text-slate-900 mt-0.5">
                  {envReport.osName} ({envReport.isMobile ? 'Mobile/Tablet' : 'Desktop'})
                </dd>
              </div>
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                <dt className="text-slate-500 text-xs">Status AudioContext</dt>
                <dd className="font-bold text-slate-900 mt-0.5">
                  {envReport.audioContextState} · {envReport.audioUnlocked ? 'Terbuka' : 'Menunggu Tap'}
                </dd>
              </div>
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                <dt className="text-slate-500 text-xs">Voice Arab Bawaan OS</dt>
                <dd className="font-bold text-slate-900 mt-0.5">
                  {envReport.arabicVoicesCount > 0
                    ? `${envReport.arabicVoicesCount} voice (${envReport.arabicVoiceLabels[0]})`
                    : 'Tidak ada (andalkan TTS server)'}
                </dd>
              </div>
            </dl>
            <p className="text-[11px] text-slate-500 break-all bg-slate-50 p-2.5 rounded-xl border border-slate-100">
              User-Agent: {envReport.userAgent}
            </p>
          </div>

          <div className="bg-white border border-sky-100 rounded-3xl p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900">Dukungan Format Audio &amp; Rekaman</h3>
            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-500 uppercase">Pemutaran Audio (HTML5)</p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {envReport.supportedPlayFormats.map((f) => (
                  <div
                    key={f.label}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100"
                  >
                    <span className="font-semibold text-slate-800">{f.label}</span>
                    <span
                      className={`font-bold ${
                        f.support === 'probably' || f.support === 'maybe'
                          ? 'text-emerald-700'
                          : 'text-rose-700'
                      }`}
                    >
                      {f.support === 'probably'
                        ? 'Didukung Penuh'
                        : f.support === 'maybe'
                          ? 'Didukung'
                          : 'Tidak Didukung'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-500 uppercase">Perekaman (MediaRecorder)</p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {envReport.supportedRecordFormats.map((r) => (
                  <div
                    key={r.mime}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100"
                  >
                    <span className="font-mono text-[11px] text-slate-700 truncate">{r.mime}</span>
                    <span className={`font-bold shrink-0 ${r.supported ? 'text-emerald-700' : 'text-slate-400'}`}>
                      {r.supported ? 'Ya' : 'Tidak'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Diagnostic Tests */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Test 1: Static MP3 & Repeat */}
        <div className="bg-white border border-sky-100 rounded-3xl p-6 space-y-4 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900">1. Uji Audio MP3 &amp; Pengulangan</h3>
              <StatusBadge status={mp3Status} />
            </div>
            <p className="text-xs text-slate-600">
              Menguji aksesibilitas file <code>/audio/salam-test.mp3</code>, header MIME <code>audio/mpeg</code>,
              pemutaran HTML5 Audio, dan putar ulang.
            </p>
            {mp3SourceInfo && (
              <p className="text-[11px] font-mono bg-slate-50 border border-slate-200 rounded-xl p-2 text-slate-700 break-all">
                {mp3SourceInfo}
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            <button
              type="button"
              onClick={() => void handleTestMp3(false)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs font-bold cursor-pointer"
            >
              <Volume2 className="w-4 h-4" />
              <span>Putar MP3</span>
            </button>
            <button
              type="button"
              onClick={() => void handleTestMp3(true)}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2.5 bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 rounded-xl text-xs font-bold cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Ulang ({replayCount}x)</span>
            </button>
          </div>
        </div>

        {/* Test 2: Arabic Fusha TTS */}
        <div className="bg-white border border-sky-100 rounded-3xl p-6 space-y-4 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900">2. Uji TTS Bahasa Arab Fusha</h3>
              <StatusBadge status={ttsStatus} />
            </div>
            <p className="font-arabic text-xl font-bold text-sky-950 text-right" dir="rtl" lang="ar">
              السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ
            </p>
            <p className="text-xs text-slate-600">
              Menguji sintesis audio server <code>/api/tts</code> (Gemini Fusha) dan fallback suara Arab OS.
            </p>
            {ttsInfo && (
              <p className="text-[11px] bg-slate-50 border border-slate-200 rounded-xl p-2 text-slate-700">
                {ttsInfo}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => void handleTestArabicTts()}
            className="w-full inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold cursor-pointer"
          >
            <Volume2 className="w-4 h-4" />
            <span>Putar Audio TTS Arab</span>
          </button>
        </div>

        {/* Test 3: Mic Permission, Recording & Playback */}
        <div className="bg-white border border-sky-100 rounded-3xl p-6 space-y-4 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900">3. Uji Mikrofon &amp; Rekaman</h3>
              <StatusBadge status={micStatus} />
            </div>
            <p className="text-xs text-slate-600">
              Status Izin Awal:{' '}
              <strong>
                {envReport?.micPermissionState === 'granted'
                  ? 'Diizinkan'
                  : envReport?.micPermissionState === 'denied'
                    ? 'Izin belum diberikan'
                    : envReport?.micPermissionState === 'prompt'
                      ? 'Menunggu konfirmasi siswa'
                      : 'Tidak tersedia via Permissions API'}
              </strong>
            </p>
            {recordedUrl && (
              <div className="text-[11px] bg-emerald-50 border border-emerald-200 rounded-xl p-2.5 text-emerald-900 space-y-1">
                <p>
                  Rekaman siap: {recordedSize} byte ({recordedMime})
                </p>
                <div className="flex items-center justify-between gap-2">
                  <span>Putar Ulang Rekaman:</span>
                  <StatusBadge status={micPlaybackStatus} />
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            {!recordingActive ? (
              <button
                type="button"
                onClick={() => void handleStartMicTest()}
                className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold cursor-pointer"
              >
                <Mic className="w-4 h-4" />
                <span>Uji Rekam</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleStopMicTest}
                className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold cursor-pointer animate-pulse"
              >
                <Square className="w-4 h-4 fill-white" />
                <span>Stop Rekam</span>
              </button>
            )}

            {recordedUrl && !recordingActive && (
              <button
                type="button"
                onClick={() => void handlePlayRecordedTest()}
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold cursor-pointer"
              >
                <Play className="w-4 h-4" />
                <span>Putar Rekaman</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Section 8: Dars 1-3 Sample Audio & Quality Audit */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 bg-white border border-sky-100 rounded-3xl p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Audit Sampel Audio Dars 1–3 (LOW, MIDDLE, HIGH)
              </h3>
              <p className="text-xs text-slate-600">
                Uji pelafalan makhraj, harakat, tanda pemisah (/), dan jeda kalimat tanya (؟) pada kecepatan{' '}
                <strong>Normal (0,85×)</strong> atau <strong>Lambat (0,75×)</strong>.
              </p>
            </div>
            {activeSampleId && (
              <button
                type="button"
                onClick={() => {
                  stopArabicAudio();
                  setActiveSampleId(null);
                }}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold cursor-pointer shrink-0"
              >
                <Square className="w-3.5 h-3.5 fill-rose-700" />
                <span>Hentikan Audio</span>
              </button>
            )}
          </div>

          <div className="space-y-3">
            {audioAuditSamples.map((sample) => {
              const status = sampleStatuses[sample.id] ?? 'Belum Diuji';
              const isPlayingThis = activeSampleId === sample.id;
              return (
                <div
                  key={sample.id}
                  className="bg-slate-50/80 border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-slate-900">{sample.dars}</span>
                      <span className="px-2 py-0.5 rounded-md bg-sky-100 text-sky-900 text-[11px] font-bold">
                        {sample.tier}
                      </span>
                      <StatusBadge status={status} />
                    </div>
                    <p className="text-[11px] text-slate-600">{sample.focus}</p>
                    <p className="font-arabic text-lg font-bold text-slate-900 text-right leading-loose" dir="rtl" lang="ar">
                      {sample.textAr}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handlePlayAuditSample(sample)}
                    className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-xl text-xs font-bold cursor-pointer shrink-0 ${
                      isPlayingThis
                        ? 'bg-emerald-600 text-white'
                        : 'bg-sky-600 hover:bg-sky-700 text-white'
                    }`}
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>{status === 'Berhasil' ? 'Putar Ulang' : 'Putar Sampel'}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="xl:col-span-5 bg-white border border-sky-100 rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <ClipboardCheck className="w-5 h-5 text-emerald-600" />
              <span>Daftar Verifikasi Mutu Audio (8 Poin)</span>
            </h3>
            <span className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
              {completedAuditCount}/{audioQualityChecklist.length}
            </span>
          </div>
          <p className="text-xs text-slate-600">
            Centang setiap poin setelah mendengarkan langsung melalui HP dan laptop pada versi produksi yang terhubung
            dengan <code>GEMINI_API_KEY</code>.
          </p>
          <div className="space-y-2">
            {audioQualityChecklist.map((item) => {
              const checked = Boolean(auditChecks[item.id]);
              return (
                <label
                  key={item.id}
                  className={`flex items-start gap-3 p-3 rounded-xl border text-xs cursor-pointer transition-colors ${
                    checked
                      ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-sky-50/50'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleAuditCheck(item.id)}
                    className="mt-0.5 w-4 h-4 accent-emerald-600 shrink-0 cursor-pointer"
                  />
                  <span className="leading-relaxed">{item.label}</span>
                </label>
              );
            })}
          </div>
        </div>
      </div>

      {/* Technical Diagnostic Log */}
      <div className="bg-slate-900 text-slate-100 rounded-3xl p-5 sm:p-6 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-sm font-bold text-white">Log Teknis Pengujian Audio</h3>
          {techLogs.length > 0 && (
            <button
              type="button"
              onClick={() => setTechLogs([])}
              className="text-xs text-slate-400 hover:text-white cursor-pointer"
            >
              Bersihkan Log
            </button>
          )}
        </div>
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-3.5 font-mono text-xs text-sky-100 space-y-1 max-h-56 overflow-y-auto">
          {techLogs.length === 0 ? (
            <p className="text-slate-400">
              Belum ada aktivitas pengujian. Tekan tombol uji MP3, TTS Arab, atau Mikrofon di atas.
            </p>
          ) : (
            techLogs.map((l, idx) => <p key={idx}>{l}</p>)
          )}
        </div>
      </div>
    </div>
  );
};
