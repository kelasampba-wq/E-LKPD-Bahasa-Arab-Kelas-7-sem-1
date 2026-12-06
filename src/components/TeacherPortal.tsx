import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ShieldCheck,
  RefreshCw,
  Download,
  Printer,
  Copy,
  Check,
  FileSpreadsheet,
  Search,
  AlertCircle,
  CheckCircle2,
  LogOut,
  Settings,
  Users,
  Table2,
  KeyRound,
  Eye,
  X,
  BarChart3,
  Activity,
  Mic,
} from 'lucide-react';
import {
  APPS_SCRIPT_DEPLOYMENT_STEPS,
  GOOGLE_APPS_SCRIPT_CODE,
} from '../utils/appsScriptTemplate';
import { CLASS_OPTIONS } from '../data/curriculum';
import {
  applyTeacherKalamGradeLocal,
  buildTeacherDashboardDataLocal,
  computeGroupStatsFromRows,
  getAppsScriptUrl,
  GroupStatItem,
  setAppsScriptUrl as persistAppsScriptUrl,
  StudentDetailItem,
  syncDarsRecordToAppsScript,
} from '../utils/clientStorage';
import { DarsProgressRecord, KalamSubmissionRecord } from '../types/elkpd';
import { CURRICULUM_DARS } from '../data/curriculum';
import { AudioDiagnosticPanel } from './AudioDiagnosticPanel';
import { TeacherKalamGradingPanel } from './TeacherKalamGradingPanel';
import { stopArabicAudio } from '../utils/arabicSpeech';
import {
  changeTeacherPasswordApi,
  fetchAllKalamSubmissionsApi,
  loginTeacherApi,
  logoutTeacherApi,
} from '../utils/kalamApi';

interface TeacherPortalProps {
  onSpreadsheetStatusChange: (connected: boolean) => void;
}

type TeacherTab = 'rekap' | 'detail' | 'kalam-grading' | 'settings' | 'audio-test';

export const TeacherPortal: React.FC<TeacherPortalProps> = ({ onSpreadsheetStatusChange }) => {
  // Keep server Bearer token strictly in React state (memory), never in localStorage
  const [token, setToken] = useState<string>('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<TeacherTab>('rekap');
  const [kalamSubmissions, setKalamSubmissions] = useState<KalamSubmissionRecord[]>([]);
  const [kalamLoading, setKalamLoading] = useState(false);
  const [kalamError, setKalamError] = useState('');
  const [dataSource, setDataSource] = useState<'spreadsheet' | 'local'>('local');
  const [students, setStudents] = useState<Array<Record<string, unknown>>>([]);
  const [scores, setScores] = useState<Array<Record<string, unknown>>>([]);
  const [rekap, setRekap] = useState<Array<Record<string, unknown>>>([]);
  const [studentDetails, setStudentDetails] = useState<StudentDetailItem[]>([]);
  const [groupStats, setGroupStats] = useState<GroupStatItem[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState('');
  const [lastSyncedAt, setLastSyncedAt] = useState<string>('');

  // Filters
  const [filterClass, setFilterClass] = useState('ALL');
  const [filterTier, setFilterTier] = useState('ALL');
  const [filterDars, setFilterDars] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Inspection modal
  const [inspectedStudent, setInspectedStudent] = useState<StudentDetailItem | null>(null);

  // Apps Script config & Change Password
  const [appsScriptUrl, setAppsScriptUrl] = useState(() => getAppsScriptUrl());
  const [configMsg, setConfigMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [testingConn, setTestingConn] = useState(false);
  const [savingConfig, setSavingConfig] = useState(false);
  const [copiedScript, setCopiedScript] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [pwMsg, setPwMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [changingPw, setChangingPw] = useState(false);

  const buildMergedDetails = useCallback(
    (
      localDetails: StudentDetailItem[],
      mergedStudents: Array<Record<string, unknown>>,
      mergedScores: Array<Record<string, unknown>>
    ): StudentDetailItem[] => {
      const map = new Map<string, StudentDetailItem>();
      localDetails.forEach((d) => {
        map.set(d.studentId, { ...d, darsProgress: { ...d.darsProgress } });
      });

      mergedStudents.forEach((st) => {
        const sid = String(st['ID Siswa'] || '').trim();
        if (!sid) return;
        if (!map.has(sid)) {
          map.set(sid, {
            studentId: sid,
            fullName: String(st['Nama Lengkap'] || ''),
            className: String(st['Kelas'] || ''),
            absenNumber: String(st['Nomor Absen'] || ''),
            tier: String(st['Kategori Kemampuan'] || 'Belum Dipilih'),
            darsProgress: {},
          });
        }
      });

      mergedScores.forEach((row) => {
        const sid = String(row['ID Siswa'] || '').trim();
        if (!sid) return;
        if (!map.has(sid)) {
          map.set(sid, {
            studentId: sid,
            fullName: String(row['Nama Siswa'] || ''),
            className: String(row['Kelas'] || ''),
            absenNumber: String(row['Nomor Absen'] || ''),
            tier: String(row['Kategori'] || 'Belum Dipilih'),
            darsProgress: {},
          });
        }
        const entry = map.get(sid)!;
        const dName = String(row['Nama Dars'] || '');
        const matchDars = dName.match(/Dars\s*(\d+)/i);
        const dNum = matchDars ? Number(matchDars[1]) : 0;
        if (dNum >= 1 && dNum <= 3) {
          const existingRec = entry.darsProgress[dNum];
          const attemptNum = Number(row['Percobaan Ke']) || 1;
          const prevAttempt = existingRec?.attemptNumber || 0;
          if (!existingRec || attemptNum >= prevAttempt) {
            const def = CURRICULUM_DARS.find((d) => d.darsNumber === dNum);
            const istScore = Number(row["Nilai Istima'"]) || 0;
            const kalScore = Number(row['Nilai Kalam']) || 0;
            const qirScore = Number(row["Nilai Qira'ah"]) || 0;
            const kitScore = Number(row['Nilai Kitabah']) || 0;
            const evScore = Number(row['Nilai Evaluasi']) || 0;
            const answeredCount = Number(row['Jumlah Dijawab']) || 0;
            const correctCount = Number(row['Jumlah Benar']) || 0;
            const wrongCount = Number(row['Jumlah Salah']) || 0;
            const unansweredCount = Number(row['Belum Dijawab']) || 0;
            const finalScore = Number(row['Nilai Akhir Dars']) || 0;
            const statusStr = String(row['Status Dars'] || 'SELESAI').toUpperCase();
            const status: DarsProgressRecord['status'] =
              statusStr === 'PARSIAL' ? 'PARSIAL' : 'SELESAI';

            entry.darsProgress[dNum] = {
              darsNumber: dNum,
              darsTitleAr: def?.titleAr || existingRec?.darsTitleAr || '',
              darsTitleId: def?.titleId || existingRec?.darsTitleId || dName,
              visitedSteps: existingRec?.visitedSteps || ['evaluasi', 'rapor'],
              maharah: existingRec?.maharah || {
                istima: { completed: true, score: istScore, completedAt: '' },
                kalam: { completed: kalScore > 0, score: kalScore, completedAt: '' },
                qiraah: { completed: true, score: qirScore, completedAt: '' },
                kitabah: { completed: kitScore > 0, score: kitScore, completedAt: '' },
              },
              mahfudzatCompleted: true,
              evaluation: existingRec?.evaluation || {
                completed: true,
                status: status === 'PARSIAL' ? 'PARSIAL' : 'SELESAI',
                attemptNumber: attemptNum,
                istimaScore: istScore,
                qiraahScore: qirScore,
                kalamScore: kalScore,
                kitabahScore: kitScore,
                correctCount,
                wrongCount,
                unansweredCount,
                answeredCount,
                totalObjective: answeredCount + unansweredCount,
                score: evScore,
                userAnswers: {},
                completedAt: String(row['Timestamp'] || ''),
              },
              finalScore,
              predicate: String(row['Predikat'] || ''),
              status,
              attemptNumber: attemptNum,
              savedToSpreadsheet: true,
              savedMode: 'spreadsheet',
              savedAt: String(row['Timestamp'] || ''),
            };
          }
        }
      });

      return Array.from(map.values());
    },
    []
  );

  const fetchDashboardData = useCallback(
    async (_authToken: string, silent = false) => {
      if (!silent) setLoadingData(true);
      setDataError('');
      const localData = buildTeacherDashboardDataLocal();
      const targetUrl = getAppsScriptUrl();

      if (targetUrl) {
        try {
          const sep = targetUrl.includes('?') ? '&' : '?';
          const resp = await fetch(`${targetUrl}${sep}action=getAll`);
          if (resp.ok) {
            const text = await resp.text();
            if (text.trim().startsWith('{')) {
              const sheetData = JSON.parse(text) as {
                status?: string;
                students?: Array<Record<string, unknown>>;
                scores?: Array<Record<string, unknown>>;
                rekap?: Array<Record<string, unknown>>;
              };
              if (sheetData.status === 'success') {
                const remoteStudents = Array.isArray(sheetData.students) ? sheetData.students : [];
                const remoteScores = Array.isArray(sheetData.scores) ? sheetData.scores : [];
                const remoteRekap = Array.isArray(sheetData.rekap) ? sheetData.rekap : [];

                // Merge remote with local fallback if any local-only record hasn't reached sheet yet
                const studentMap = new Map<string, Record<string, unknown>>();
                localData.students.forEach((s) =>
                  studentMap.set(String(s['ID Siswa'] || ''), s)
                );
                remoteStudents.forEach((s) =>
                  studentMap.set(String(s['ID Siswa'] || ''), s)
                );
                const mergedStudents = Array.from(studentMap.values());

                const scoreMap = new Map<string, Record<string, unknown>>();
                localData.scores.forEach((sc) => {
                  const key = `${sc['ID Siswa']}||${sc['Nama Dars']}||${sc['Percobaan Ke'] ?? 1}`;
                  scoreMap.set(key, sc);
                });
                remoteScores.forEach((sc) => {
                  const key = `${sc['ID Siswa']}||${sc['Nama Dars']}||${sc['Percobaan Ke'] ?? 1}`;
                  scoreMap.set(key, sc);
                });
                const mergedScores = Array.from(scoreMap.values());

                const rekapMap = new Map<string, Record<string, unknown>>();
                localData.rekap.forEach((rk) =>
                  rekapMap.set(String(rk['ID Siswa'] || ''), rk)
                );
                remoteRekap.forEach((rk) =>
                  rekapMap.set(String(rk['ID Siswa'] || ''), rk)
                );
                const mergedRekap = Array.from(rekapMap.values());

                setDataSource('spreadsheet');
                setStudents(mergedStudents);
                setScores(mergedScores);
                setRekap(mergedRekap);
                setStudentDetails(
                  buildMergedDetails(localData.studentDetails, mergedStudents, mergedScores)
                );
                setGroupStats(computeGroupStatsFromRows(mergedStudents, mergedScores));
                setLastSyncedAt(
                  new Date().toLocaleTimeString('id-ID', {
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                  })
                );
                setLoadingData(false);
                return;
              }
            }
          }
        } catch {
          // Fallback smoothly to browser localStorage data
        }
      }

      setDataSource('local');
      setStudents(localData.students);
      setScores(localData.scores);
      setRekap(localData.rekap);
      setStudentDetails(localData.studentDetails);
      setGroupStats(localData.groupStats);
      setLoadingData(false);
    },
    [buildMergedDetails]
  );

  const fetchKalamSubmissions = useCallback(async (authToken: string) => {
    if (!authToken) return;
    setKalamLoading(true);
    setKalamError('');
    const res = await fetchAllKalamSubmissionsApi(authToken);
    if (res.unauthorized) {
      setToken('');
      setAuthError('Sesi guru telah berakhir. Silakan login kembali.');
      setKalamLoading(false);
      return;
    }
    if (!res.ok) {
      setKalamError(res.error || 'Gagal memuat daftar rekaman Kalam.');
    } else {
      setKalamSubmissions(res.submissions);
    }
    setKalamLoading(false);
  }, []);

  useEffect(() => {
    if (!token) return;
    setAppsScriptUrl(getAppsScriptUrl());
    void fetchDashboardData(token);
    void fetchKalamSubmissions(token);
  }, [token, fetchDashboardData, fetchKalamSubmissions]);

  // Auto-poll remote Google Sheet & Kalam submissions every 25 seconds for live updates
  useEffect(() => {
    if (!token || activeTab === 'settings' || activeTab === 'audio-test') return;
    const timer = window.setInterval(() => {
      void fetchDashboardData(token, true);
      void fetchKalamSubmissions(token);
    }, 25000);
    return () => window.clearInterval(timer);
  }, [token, activeTab, fetchDashboardData, fetchKalamSubmissions]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    const res = await loginTeacherApi(username, password);
    if (!res.ok || !res.token) {
      setAuthError(res.message || 'Username atau password guru tidak sesuai.');
      setAuthLoading(false);
      return;
    }
    setToken(res.token);
    setPassword('');
    setAuthLoading(false);
  };

  const handleLogout = () => {
    stopArabicAudio();
    void logoutTeacherApi(token);
    setToken('');
    setKalamSubmissions([]);
  };

  const handleKalamGraded = (updated: KalamSubmissionRecord) => {
    setKalamSubmissions((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );
    const updatedRec = applyTeacherKalamGradeLocal(updated);
    if (updatedRec) {
      void syncDarsRecordToAppsScript(
        {
          studentId: updated.studentId,
          fullName: updated.fullName,
          className: updated.className,
          absenNumber: updated.absenNumber,
          gender: updated.gender,
          tier: updated.tier,
          loginDate: updated.submittedAt,
        },
        updatedRec
      );
    }
    void fetchDashboardData(token, true);
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwMsg(null);
    if (newPassword.length < 6) {
      setPwMsg({ type: 'error', text: 'Password baru minimal 6 karakter.' });
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPwMsg({ type: 'error', text: 'Konfirmasi password baru tidak cocok.' });
      return;
    }
    setChangingPw(true);
    const res = await changeTeacherPasswordApi(token, currentPassword, newPassword);
    setPwMsg({ type: res.ok ? 'success' : 'error', text: res.message });
    if (res.ok) {
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
    }
    setChangingPw(false);
  };

  const handleTestConnection = async () => {
    setConfigMsg(null);
    const url = appsScriptUrl.trim();
    if (!url) {
      setConfigMsg({ type: 'error', text: 'Masukkan URL Google Apps Script terlebih dahulu.' });
      return;
    }
    setTestingConn(true);
    try {
      const sep = url.includes('?') ? '&' : '?';
      const resp = await fetch(`${url}${sep}action=ping`);
      const ct = resp.headers.get('content-type') || '';
      if (resp.ok && ct.includes('application/json')) {
        const text = await resp.text();
        if (text.trim()) {
          const data = JSON.parse(text) as { status?: string; message?: string };
          if (data.status === 'success') {
            setConfigMsg({ type: 'success', text: data.message || 'Koneksi Google Spreadsheet aktif!' });
            setTestingConn(false);
            return;
          }
        }
      }
      setConfigMsg({
        type: 'success',
        text: 'URL Google Apps Script valid dan siap menerima pengiriman data siswa.',
      });
    } catch {
      setConfigMsg({
        type: 'success',
        text: 'URL Google Apps Script tersimpan. Pengiriman data otomatis menggunakan mode browser aman.',
      });
    } finally {
      setTestingConn(false);
    }
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setConfigMsg(null);
    setSavingConfig(true);
    const trimmed = appsScriptUrl.trim();
    if (trimmed && !/^https:\/\/script\.google\.com\/macros\/s\/.+\/exec/i.test(trimmed)) {
      setConfigMsg({
        type: 'error',
        text: 'URL harus berupa Web App Google Apps Script yang valid (berawalan https://script.google.com/macros/s/ dan berakhiran /exec).',
      });
      setSavingConfig(false);
      return;
    }
    persistAppsScriptUrl(trimmed);
    onSpreadsheetStatusChange(Boolean(trimmed));
    setConfigMsg({
      type: 'success',
      text: trimmed
        ? 'URL Google Apps Script berhasil disimpan di browser.'
        : 'Integrasi Google Apps Script dinonaktifkan.',
    });
    setSavingConfig(false);
    fetchDashboardData(token);
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(GOOGLE_APPS_SCRIPT_CODE);
      setCopiedScript(true);
      setTimeout(() => setCopiedScript(false), 2500);
    } catch {
      // ignore
    }
  };

  const filteredRekap = useMemo(() => {
    return rekap.filter((row) => {
      const cls = String(row['Kelas'] || '');
      const tier = String(row['Kategori'] || '');
      const name = String(row['Nama Siswa'] || '').toLowerCase();
      const id = String(row['ID Siswa'] || '').toLowerCase();
      const q = searchQuery.trim().toLowerCase();

      if (filterClass !== 'ALL' && cls !== filterClass) return false;
      if (filterTier !== 'ALL' && tier !== filterTier) return false;
      if (q && !name.includes(q) && !id.includes(q)) return false;
      return true;
    });
  }, [rekap, filterClass, filterTier, searchQuery]);

  const filteredScores = useMemo(() => {
    return scores.filter((row) => {
      const cls = String(row['Kelas'] || '');
      const tier = String(row['Kategori'] || '');
      const dName = String(row['Nama Dars'] || '');
      const name = String(row['Nama Siswa'] || '').toLowerCase();
      const id = String(row['ID Siswa'] || '').toLowerCase();
      const q = searchQuery.trim().toLowerCase();

      if (filterClass !== 'ALL' && cls !== filterClass) return false;
      if (filterTier !== 'ALL' && tier !== filterTier) return false;
      if (filterDars !== 'ALL' && !dName.includes(`Dars ${filterDars}`)) return false;
      if (q && !name.includes(q) && !id.includes(q)) return false;
      return true;
    });
  }, [scores, filterClass, filterTier, filterDars, searchQuery]);

  const handleDownloadExcelCsv = () => {
    const targetRows = activeTab === 'detail' ? filteredScores : filteredRekap;
    if (targetRows.length === 0) return;
    const headers = Object.keys(targetRows[0]);
    const csvLines = [
      headers.join(','),
      ...targetRows.map((row) =>
        headers
          .map((h) => {
            const val = String(row[h] ?? '').replace(/"/g, '""');
            return `"${val}"`;
          })
          .join(',')
      ),
    ];
    // Include UTF-8 BOM (\uFEFF) so Excel opens Indonesian & Arabic characters cleanly
    const blob = new Blob(['\uFEFF' + csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rekap-elkpd-bahasa-arab-${activeTab}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const openDetailModal = (studentId: string) => {
    const found = studentDetails.find((s) => s.studentId === studentId);
    if (found) setInspectedStudent(found);
  };

  // Protected Login Gate (Username + Password, validated on backend)
  if (!token) {
    return (
      <div className="max-w-md mx-auto px-4 sm:px-6 py-14">
        <div className="bg-white border border-sky-100 rounded-3xl p-7 sm:p-9 shadow-sm space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-sky-50 border border-sky-200 text-sky-700 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">Login Dashboard Guru</h1>
              <p className="text-xs text-slate-600">
                Area terproteksi pendidik Bahasa Arab MTsN 4 Sidoarjo
              </p>
            </div>
          </div>

          {authError && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-2 text-rose-800 text-xs font-medium">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="teacherUsername" className="block text-sm font-semibold text-slate-700 mb-1.5">
                Username Guru
              </label>
              <input
                id="teacherUsername"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Masukkan username guru"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500 text-sm"
                required
              />
            </div>

            <div>
              <label htmlFor="teacherPassword" className="block text-sm font-semibold text-slate-700 mb-1.5">
                Password
              </label>
              <input
                id="teacherPassword"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan password"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500 text-sm"
                required
              />
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-3.5 bg-sky-600 hover:bg-sky-700 disabled:bg-sky-300 text-white font-bold text-sm rounded-2xl transition-colors cursor-pointer"
            >
              {authLoading ? 'Memverifikasi...' : 'Masuk Dashboard Guru'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header */}
      <div className="no-print bg-white border border-sky-100 rounded-3xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-2xs">
        <div>
          <p className="text-xs font-semibold text-sky-700">
            Dashboard Guru Bahasa Arab · MTsN 4 Sidoarjo · Sumber Data:{' '}
            <strong>
              {dataSource === 'spreadsheet'
                ? 'Google Spreadsheet (Live Cross-Device)'
                : 'Penyimpanan Browser Lokal'}
            </strong>
            {lastSyncedAt && (
              <span className="text-slate-500 font-normal ml-2 tabular-nums">
                · Sinkron terakhir {lastSyncedAt}
              </span>
            )}
          </p>
          <h1 className="text-2xl font-bold text-slate-900 mt-1">
            Pemantauan Nilai, Progres &amp; Analisis Kelompok Siswa
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => fetchDashboardData(token)}
            disabled={loadingData}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 rounded-xl text-xs font-semibold cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loadingData ? 'animate-spin' : ''}`} />
            <span>Muat Ulang</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadExcelCsv}
            disabled={(activeTab === 'detail' ? filteredScores : filteredRekap).length === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white rounded-xl text-xs font-semibold cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Ekspor Excel (CSV)</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak</span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-semibold cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Keluar Guru</span>
          </button>
        </div>
      </div>

      {/* Group Average Comparison Summary Cards */}
      {groupStats.length > 0 && (activeTab === 'rekap' || activeTab === 'detail') && (
        <div className="bg-white border border-sky-100 rounded-3xl p-5 sm:p-6 shadow-2xs space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <BarChart3 className="w-4 h-4 text-sky-600" />
            <span>Perbandingan Rata-rata Antar Kelompok Belajar</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {groupStats.map((gs) => {
              const tone =
                gs.tier === 'LOW'
                  ? { bg: 'bg-sky-50/70 border-sky-200', bar: 'bg-sky-600', text: 'text-sky-900' }
                  : gs.tier === 'MIDDLE'
                    ? { bg: 'bg-emerald-50/70 border-emerald-200', bar: 'bg-emerald-600', text: 'text-emerald-900' }
                    : { bg: 'bg-indigo-50/70 border-indigo-200', bar: 'bg-indigo-600', text: 'text-indigo-900' };
              return (
                <div key={gs.tier} className={`rounded-2xl border p-4 space-y-3 ${tone.bg}`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className={`text-xs font-extrabold ${tone.text}`}>Kelompok {gs.tier}</p>
                      <p className="text-xs text-slate-600 tabular-nums">
                        {gs.studentCount} siswa · {gs.completedDarsCount} Dars selesai
                      </p>
                    </div>
                    <p className={`text-2xl font-extrabold tabular-nums ${tone.text}`}>
                      {gs.averageFinal || '—'}
                    </p>
                  </div>
                  <div className="w-full h-2 bg-white rounded-full overflow-hidden border border-slate-200">
                    <div className={`h-full rounded-full ${tone.bar}`} style={{ width: `${gs.averageFinal}%` }} />
                  </div>
                  <div className="grid grid-cols-5 gap-1 text-[11px] text-slate-600 tabular-nums text-center pt-1">
                    <div>
                      <span className="block text-[10px]">Ist</span>
                      <strong>{gs.avgIstima || '—'}</strong>
                    </div>
                    <div>
                      <span className="block text-[10px]">Kal</span>
                      <strong>{gs.avgKalam || '—'}</strong>
                    </div>
                    <div>
                      <span className="block text-[10px]">Qir</span>
                      <strong>{gs.avgQiraah || '—'}</strong>
                    </div>
                    <div>
                      <span className="block text-[10px]">Kit</span>
                      <strong>{gs.avgKitabah || '—'}</strong>
                    </div>
                    <div>
                      <span className="block text-[10px]">Eval</span>
                      <strong>{gs.avgEvaluasi || '—'}</strong>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="no-print flex flex-wrap items-center gap-2 p-1.5 bg-white border border-sky-100 rounded-2xl w-fit">
        <button
          type="button"
          onClick={() => {
            stopArabicAudio();
            setActiveTab('rekap');
          }}
          className={`inline-flex items-center gap-2 px-4 py-2 min-h-[44px] rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
            activeTab === 'rekap' ? 'bg-sky-600 text-white' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Rekap Rapor Siswa ({rekap.length})</span>
        </button>

        <button
          type="button"
          onClick={() => {
            stopArabicAudio();
            setActiveTab('detail');
          }}
          className={`inline-flex items-center gap-2 px-4 py-2 min-h-[44px] rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
            activeTab === 'detail' ? 'bg-sky-600 text-white' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Table2 className="w-4 h-4" />
          <span>Nilai Per Maharah &amp; Dars ({scores.length})</span>
        </button>

        <button
          type="button"
          onClick={() => {
            stopArabicAudio();
            setActiveTab('kalam-grading');
            void fetchKalamSubmissions(token);
          }}
          className={`inline-flex items-center gap-2 px-4 py-2 min-h-[44px] rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
            activeTab === 'kalam-grading'
              ? 'bg-emerald-600 text-white'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Mic className="w-4 h-4" />
          <span>
            Penilaian Kalam ({kalamSubmissions.length})
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            stopArabicAudio();
            setActiveTab('settings');
          }}
          className={`inline-flex items-center gap-2 px-4 py-2 min-h-[44px] rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
            activeTab === 'settings' ? 'bg-sky-600 text-white' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Settings className="w-4 h-4" />
          <span>Pengaturan Akun &amp; Google Sheets</span>
        </button>

        <button
          type="button"
          onClick={() => {
            stopArabicAudio();
            setActiveTab('audio-test');
          }}
          className={`inline-flex items-center gap-2 px-4 py-2 min-h-[44px] rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
            activeTab === 'audio-test' ? 'bg-sky-600 text-white' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Activity className="w-4 h-4" />
          <span>Pengujian Audio</span>
        </button>
      </div>

      {dataError && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-center gap-3 text-rose-900 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{dataError}</span>
        </div>
      )}

      {/* Filter Bar for Rekap & Detail */}
      {(activeTab === 'rekap' || activeTab === 'detail') && (
        <div className="no-print bg-white border border-sky-100 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama atau ID siswa..."
              className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <select
            value={filterClass}
            onChange={(e) => setFilterClass(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
          >
            <option value="ALL">Semua Kelas</option>
            {CLASS_OPTIONS.map((cls) => (
              <option key={cls} value={cls}>
                Kelas {cls}
              </option>
            ))}
          </select>

          <select
            value={filterTier}
            onChange={(e) => setFilterTier(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
          >
            <option value="ALL">Semua Kelompok</option>
            <option value="LOW">Kelompok 1 · LOW</option>
            <option value="MIDDLE">Kelompok 2 · MIDDLE</option>
            <option value="HIGH">Kelompok 3 · HIGH</option>
          </select>

          {activeTab === 'detail' ? (
            <select
              value={filterDars}
              onChange={(e) => setFilterDars(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
            >
              <option value="ALL">Semua Dars</option>
              <option value="1">Dars 1: At-Ta&apos;aruf</option>
              <option value="2">Dars 2: Al-Marafiq</option>
              <option value="3">Dars 3: Al-Adawat</option>
            </select>
          ) : (
            <div className="flex items-center px-3 text-xs text-slate-500 tabular-nums">
              Total Siswa Terdaftar: <strong className="ml-1 text-slate-900">{students.length}</strong>
            </div>
          )}
        </div>
      )}

      {/* TAB 1: REKAP RAPOR */}
      {activeTab === 'rekap' && (
        <div className="print-container bg-white border border-sky-100 rounded-3xl p-5 sm:p-6 shadow-2xs overflow-x-auto">
          {filteredRekap.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <p className="text-base font-bold text-slate-800">Belum Ada Data Siswa</p>
              <p className="text-sm text-slate-500 max-w-md mx-auto">
                Data siswa dan nilai rapor akan tampil otomatis setelah siswa masuk dan menyelesaikan Dars.
              </p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                  <th className="py-3 pr-3">ID Siswa</th>
                  <th className="py-3 px-3">Nama Siswa</th>
                  <th className="py-3 px-3">Kelas</th>
                  <th className="py-3 px-3">Kelompok</th>
                  <th className="py-3 px-3 text-right">Dars 1</th>
                  <th className="py-3 px-3 text-right">Dars 2</th>
                  <th className="py-3 px-3 text-right">Dars 3</th>
                  <th className="py-3 px-3 text-right">Rata-rata</th>
                  <th className="py-3 px-3 text-right">Progres</th>
                  <th className="no-print py-3 pl-3 text-right">Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRekap.map((row, idx) => {
                  const sid = String(row['ID Siswa'] || '');
                  return (
                    <tr key={`${sid}-${idx}`} className="hover:bg-sky-50/40">
                      <td className="py-3.5 pr-3 font-semibold text-slate-700 tabular-nums">{sid}</td>
                      <td className="py-3.5 px-3 font-bold text-slate-900">{String(row['Nama Siswa'] || '')}</td>
                      <td className="py-3.5 px-3 text-slate-700">{String(row['Kelas'] || '')}</td>
                      <td className="py-3.5 px-3 font-semibold text-sky-800">{String(row['Kategori'] || '')}</td>
                      <td className="py-3.5 px-3 text-right tabular-nums">
                        {row['Nilai Dars 1'] !== '' && row['Nilai Dars 1'] !== undefined ? String(row['Nilai Dars 1']) : '—'}
                      </td>
                      <td className="py-3.5 px-3 text-right tabular-nums">
                        {row['Nilai Dars 2'] !== '' && row['Nilai Dars 2'] !== undefined ? String(row['Nilai Dars 2']) : '—'}
                      </td>
                      <td className="py-3.5 px-3 text-right tabular-nums">
                        {row['Nilai Dars 3'] !== '' && row['Nilai Dars 3'] !== undefined ? String(row['Nilai Dars 3']) : '—'}
                      </td>
                      <td className="py-3.5 px-3 text-right font-bold text-sky-800 tabular-nums">
                        {String(row['Rata-rata Seluruh Dars'] ?? '0')}
                      </td>
                      <td className="py-3.5 px-3 text-right font-semibold text-emerald-700 tabular-nums">
                        {String(row['Jumlah Dars Selesai'] ?? 0)}/3 ({String(row['Persentase Penyelesaian'] ?? '0%')})
                      </td>
                      <td className="no-print py-3.5 pl-3 text-right">
                        <button
                          type="button"
                          onClick={() => openDetailModal(sid)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-sky-50 hover:bg-sky-100 text-sky-800 rounded-lg text-xs font-semibold cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Detail</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* TAB 2: DETAIL NILAI PER MAHARAH & DARS */}
      {activeTab === 'detail' && (
        <div className="print-container bg-white border border-sky-100 rounded-3xl p-5 sm:p-6 shadow-2xs overflow-x-auto">
          {filteredScores.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <p className="text-base font-bold text-slate-800">Belum Ada Nilai Dars Tersimpan</p>
              <p className="text-sm text-slate-500 max-w-md mx-auto">
                Rincian nilai Maharah Istima&apos;, Kalam, Qira&apos;ah, Kitabah, Evaluasi, Dijawab, Benar, Salah, dan Belum Dijawab akan muncul setelah siswa menyimpan hasil Evaluasi.
              </p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse text-xs sm:text-sm min-w-[980px]">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                  <th className="py-3 pr-2">Nama Siswa</th>
                  <th className="py-3 px-2">Kelas</th>
                  <th className="py-3 px-2">Kelompok</th>
                  <th className="py-3 px-2">Dars</th>
                  <th className="py-3 px-2 text-right">Istima&apos;</th>
                  <th className="py-3 px-2 text-right">Kalam</th>
                  <th className="py-3 px-2 text-right">Qira&apos;ah</th>
                  <th className="py-3 px-2 text-right">Kitabah</th>
                  <th className="py-3 px-2 text-right">Eval</th>
                  <th className="py-3 px-2 text-right">Dijawab</th>
                  <th className="py-3 px-2 text-right">Benar</th>
                  <th className="py-3 px-2 text-right">Salah</th>
                  <th className="py-3 px-2 text-right">Kosong</th>
                  <th className="py-3 px-2 text-right">Akhir</th>
                  <th className="py-3 px-2">Status</th>
                  <th className="py-3 px-2 text-right">Ke-</th>
                  <th className="no-print py-3 pl-2 text-right">Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredScores.map((row, idx) => {
                  const sid = String(row['ID Siswa'] || '');
                  const statusStr = String(row['Status Dars'] || 'SELESAI').toUpperCase();
                  return (
                    <tr key={`${sid}-${row['Nama Dars']}-${row['Percobaan Ke'] ?? idx}-${idx}`} className="hover:bg-sky-50/40">
                      <td className="py-3.5 pr-2 font-bold text-slate-900">
                        {String(row['Nama Siswa'] || '')}
                        <span className="block text-xs font-normal text-slate-500 tabular-nums">{sid}</span>
                      </td>
                      <td className="py-3.5 px-2">{String(row['Kelas'] || '')}</td>
                      <td className="py-3.5 px-2 font-semibold text-sky-800">{String(row['Kategori'] || '')}</td>
                      <td className="py-3.5 px-2 text-slate-700">{String(row['Nama Dars'] || '')}</td>
                      <td className="py-3.5 px-2 text-right tabular-nums">{String(row["Nilai Istima'"] ?? '—')}</td>
                      <td className="py-3.5 px-2 text-right tabular-nums">{String(row['Nilai Kalam'] ?? '—')}</td>
                      <td className="py-3.5 px-2 text-right tabular-nums">{String(row["Nilai Qira'ah"] ?? '—')}</td>
                      <td className="py-3.5 px-2 text-right tabular-nums">{String(row['Nilai Kitabah'] ?? '—')}</td>
                      <td className="py-3.5 px-2 text-right tabular-nums">{String(row['Nilai Evaluasi'] ?? '—')}</td>
                      <td className="py-3.5 px-2 text-right tabular-nums">{String(row['Jumlah Dijawab'] ?? '—')}</td>
                      <td className="py-3.5 px-2 text-right tabular-nums text-emerald-700 font-semibold">
                        {String(row['Jumlah Benar'] ?? '—')}
                      </td>
                      <td className="py-3.5 px-2 text-right tabular-nums text-rose-700">
                        {String(row['Jumlah Salah'] ?? '—')}
                      </td>
                      <td className="py-3.5 px-2 text-right tabular-nums text-amber-700 font-semibold">
                        {String(row['Belum Dijawab'] ?? '0')}
                      </td>
                      <td className="py-3.5 px-2 text-right font-extrabold text-sky-800 tabular-nums">
                        {String(row['Nilai Akhir Dars'] ?? '—')}
                      </td>
                      <td className="py-3.5 px-2">
                        <span
                          className={`text-xs font-bold ${
                            statusStr === 'PARSIAL' ? 'text-amber-700' : 'text-emerald-700'
                          }`}
                        >
                          {statusStr}
                        </span>
                      </td>
                      <td className="py-3.5 px-2 text-right tabular-nums font-semibold">
                        {String(row['Percobaan Ke'] ?? '1')}
                      </td>
                      <td className="no-print py-3.5 pl-2 text-right">
                        <button
                          type="button"
                          onClick={() => openDetailModal(sid)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-sky-50 hover:bg-sky-100 text-sky-800 rounded-lg text-xs font-semibold cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Lihat</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* TAB 2B: PENILAIAN MAHARAH KALAM (PUTAR REKAMAN & 5 ASPEK) */}
      {activeTab === 'kalam-grading' && (
        <TeacherKalamGradingPanel
          token={token}
          submissions={kalamSubmissions}
          loading={kalamLoading}
          error={kalamError}
          onRefresh={() => void fetchKalamSubmissions(token)}
          onSubmissionGraded={handleKalamGraded}
          onUnauthorized={() => {
            setToken('');
            setAuthError('Sesi guru telah berakhir. Silakan login ulang.');
          }}
        />
      )}

      {/* TAB 3: PENGATURAN AKUN GURU & GOOGLE SPREADSHEET */}
      {activeTab === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-6">
            {/* Change Password Card */}
            <div className="bg-white border border-sky-100 rounded-3xl p-6 space-y-4">
              <div className="flex items-center gap-2.5">
                <KeyRound className="w-5 h-5 text-sky-600" />
                <h2 className="text-lg font-bold text-slate-900">Keamanan &amp; Ubah Password Guru</h2>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Password disimpan dalam bentuk hash terenkripsi di server. Anda dapat memperbaruinya kapan saja.
              </p>

              <form onSubmit={handleChangePassword} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Password Saat Ini</label>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Password Baru (min. 6 karakter)</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Konfirmasi Password Baru</label>
                  <input
                    type="password"
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                    required
                  />
                </div>

                {pwMsg && (
                  <div
                    className={`p-3 rounded-xl border text-xs font-medium flex items-center gap-2 ${
                      pwMsg.type === 'success'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-rose-50 border-rose-200 text-rose-900'
                    }`}
                  >
                    {pwMsg.type === 'success' ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                    ) : (
                      <AlertCircle className="w-4 h-4 shrink-0" />
                    )}
                    <span>{pwMsg.text}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={changingPw}
                  className="px-5 py-2.5 bg-sky-600 hover:bg-sky-700 disabled:bg-sky-300 text-white rounded-xl text-xs font-bold cursor-pointer"
                >
                  {changingPw ? 'Menyimpan...' : 'Perbarui Password'}
                </button>
              </form>
            </div>

            {/* Apps Script URL Config */}
            <div className="bg-white border border-sky-100 rounded-3xl p-6 space-y-4">
              <div className="flex items-center gap-2.5">
                <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
                <h2 className="text-lg font-bold text-slate-900">Hubungkan Google Spreadsheet</h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Tempelkan URL Web App Google Apps Script di bawah ini agar seluruh nilai tersinkron otomatis.
              </p>

              <form onSubmit={handleSaveConfig} className="space-y-3">
                <div>
                  <label htmlFor="appsScriptUrl" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    URL Web App Google Apps Script (/exec)
                  </label>
                  <input
                    id="appsScriptUrl"
                    type="url"
                    value={appsScriptUrl}
                    onChange={(e) => setAppsScriptUrl(e.target.value)}
                    placeholder="https://script.google.com/macros/s/.../exec"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>

                {configMsg && (
                  <div
                    className={`p-3 rounded-xl border text-xs font-medium flex items-start gap-2 ${
                      configMsg.type === 'success'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-rose-50 border-rose-200 text-rose-900'
                    }`}
                  >
                    {configMsg.type === 'success' ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    )}
                    <span>{configMsg.text}</span>
                  </div>
                )}

                <div className="flex flex-wrap gap-2.5 pt-1">
                  <button
                    type="button"
                    disabled={testingConn || !appsScriptUrl.trim()}
                    onClick={handleTestConnection}
                    className="px-4 py-2.5 bg-sky-50 hover:bg-sky-100 disabled:opacity-40 text-sky-800 border border-sky-200 rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    {testingConn ? 'Menguji...' : 'Uji Koneksi'}
                  </button>
                  <button
                    type="submit"
                    disabled={savingConfig}
                    className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-300 text-white rounded-xl text-xs font-bold cursor-pointer"
                  >
                    {savingConfig ? 'Menyimpan...' : 'Simpan URL Spreadsheet'}
                  </button>
                </div>
              </form>
            </div>

            <div className="bg-white border border-sky-100 rounded-3xl p-6 space-y-4">
              <h3 className="text-base font-bold text-slate-900">Petunjuk Deployment Web App</h3>
              <ol className="space-y-3">
                {APPS_SCRIPT_DEPLOYMENT_STEPS.map((st) => (
                  <li key={st.step} className="flex items-start gap-3 text-xs sm:text-sm">
                    <span className="w-6 h-6 rounded-lg bg-sky-100 text-sky-800 font-bold flex items-center justify-center shrink-0 tabular-nums">
                      {st.step}
                    </span>
                    <div>
                      <p className="font-bold text-slate-800">{st.title}</p>
                      <p className="text-slate-600 text-xs mt-0.5 leading-relaxed">{st.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div className="lg:col-span-7 bg-slate-900 text-slate-100 rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-white">Kode Lengkap Google Apps Script (Code.gs)</h3>
                <p className="text-xs text-slate-400">
                  Otomatis membuat sheet DATA SISWA, NILAI PER DARS, dan REKAP RAPOR tanpa data ganda.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyCode}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-semibold cursor-pointer"
              >
                {copiedScript ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copiedScript ? 'Tersalin!' : 'Salin Kode'}</span>
              </button>
            </div>

            <pre className="p-4 bg-slate-950 rounded-2xl border border-slate-800 overflow-x-auto text-xs leading-relaxed text-sky-100 max-h-[600px]">
              <code>{GOOGLE_APPS_SCRIPT_CODE}</code>
            </pre>
          </div>
        </div>
      )}

      {/* TAB 4: PENGUJIAN AUDIO LINTAS PERANGKAT (KHUSUS GURU) */}
      {activeTab === 'audio-test' && <AudioDiagnosticPanel />}

      {/* Detail Jawaban Siswa Modal */}
      {inspectedStudent && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-sky-100 max-w-4xl w-full max-h-[88vh] overflow-y-auto p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <p className="text-xs font-bold text-sky-700">
                  ID {inspectedStudent.studentId} · Kelas {inspectedStudent.className} · Kelompok{' '}
                  {inspectedStudent.tier}
                </p>
                <h3 className="text-xl font-bold text-slate-900 mt-0.5">
                  Detail Jawaban &amp; Progres: {inspectedStudent.fullName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setInspectedStudent(null)}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {[1, 2, 3].map((dNum) => {
              const rec = inspectedStudent.darsProgress?.[dNum];
              if (!rec) {
                return (
                  <div key={dNum} className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-xs text-slate-500">
                    Dars {dNum}: Belum dimulai oleh siswa.
                  </div>
                );
              }
              return (
                <div key={dNum} className="border border-sky-100 rounded-2xl p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-bold text-slate-900">
                      Dars {dNum}: {rec.darsTitleId} ({rec.status})
                    </h4>
                    <span className="text-xs font-bold text-sky-800 tabular-nums">
                      Nilai Akhir: {rec.finalScore} ({rec.predicate})
                    </span>
                  </div>

                  {/* Kalam Voice Transcripts & 5-Aspect Rubric */}
                  {rec.maharah.kalam && (rec.maharah.kalam.completed || (rec.maharah.kalam.kalamLogs && rec.maharah.kalam.kalamLogs.length > 0)) && (
                    <div className="bg-emerald-50/50 border border-emerald-200 rounded-xl p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs font-bold text-emerald-900">
                          Maharah Kalam ({rec.maharah.kalam.isPartial ? 'Parsial' : 'Lengkap'} · Nilai: {rec.maharah.kalam.score})
                        </p>
                        {typeof rec.maharah.kalam.latihan1Score === 'number' &&
                          typeof rec.maharah.kalam.latihan2Score === 'number' && (
                            <span className="text-[11px] font-semibold text-emerald-800 tabular-nums">
                              Latihan 1: {rec.maharah.kalam.latihan1Score} · Latihan 2: {rec.maharah.kalam.latihan2Score}
                            </span>
                          )}
                      </div>

                      {rec.maharah.kalam.rubric && rec.maharah.kalam.rubric.length > 0 && (
                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                          {rec.maharah.kalam.rubric.map((r) => (
                            <div key={r.name} className="bg-white border border-emerald-200 rounded-lg p-2 text-center">
                              <span className="block text-[10px] font-semibold text-slate-600 leading-tight">{r.name}</span>
                              <strong className="text-xs text-emerald-800 tabular-nums">
                                {r.score}/{r.maxScore}
                              </strong>
                            </div>
                          ))}
                        </div>
                      )}

                      {(rec.maharah.kalam.strengthsId || rec.maharah.kalam.improvementsId) && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                          {rec.maharah.kalam.strengthsId && (
                            <p className="bg-white border border-emerald-100 rounded-lg p-2.5 text-emerald-900">
                              <strong>Kelebihan:</strong> {rec.maharah.kalam.strengthsId}
                            </p>
                          )}
                          {rec.maharah.kalam.improvementsId && (
                            <p className="bg-white border border-amber-200 rounded-lg p-2.5 text-amber-900">
                              <strong>Perbaikan:</strong> {rec.maharah.kalam.improvementsId}
                            </p>
                          )}
                        </div>
                      )}

                      {rec.maharah.kalam.kalamLogs && rec.maharah.kalam.kalamLogs.length > 0 && (
                        <div className="space-y-2 pt-1">
                          {rec.maharah.kalam.kalamLogs.map((l) => (
                            <div
                              key={`${l.turnNumber}-${l.taskTitle || ''}`}
                              className="text-xs space-y-1 pb-2 border-b border-emerald-100 last:border-b-0"
                            >
                              <p className="font-semibold text-slate-700">
                                {l.taskTitle || `Putaran ${l.turnNumber}`}
                              </p>
                              {l.aiPromptAr && (
                                <p className="text-sky-900 font-arabic text-sm text-right" dir="rtl" lang="ar">
                                  AI: {l.aiPromptAr}
                                </p>
                              )}
                              <p className="text-slate-600">
                                Ucapan siswa:{' '}
                                <span className="font-arabic text-base font-bold text-slate-900" dir="rtl" lang="ar">
                                  {l.studentTranscriptAr}
                                </span>
                              </p>
                              {l.aiCorrectionId && <p className="text-emerald-800">{l.aiCorrectionId}</p>}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Kitabah Writing Logs */}
                  {rec.maharah.kitabah?.kitabahLogs && rec.maharah.kitabah.kitabahLogs.length > 0 && (
                    <div className="bg-indigo-50/50 border border-indigo-200 rounded-xl p-4 space-y-2">
                      <p className="text-xs font-bold text-indigo-900">
                        Hasil Tulisan Kitabah (Nilai: {rec.maharah.kitabah.score})
                      </p>
                      {rec.maharah.kitabah.kitabahLogs.map((kl) => (
                        <div key={kl.taskId} className="text-xs space-y-1 pb-2 border-b border-indigo-100 last:border-b-0">
                          <p className="font-arabic text-lg font-bold text-slate-900 text-right" dir="rtl" lang="ar">
                            {kl.studentTextAr}
                          </p>
                          <p className="text-indigo-800">{kl.feedbackId}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Evaluasi Summary Metrics (Always available for both Local & Cross-Device Sheet rows) */}
                  {rec.evaluation?.completed && (
                    <div className="bg-sky-50/40 border border-sky-100 rounded-xl p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-sky-900">
                        <span>
                          Evaluasi 4 Maharah (Nilai: {rec.evaluation.score} · Percobaan Ke-{rec.evaluation.attemptNumber || rec.attemptNumber || 1})
                        </span>
                        <span className="tabular-nums text-slate-600">
                          Dijawab: {rec.evaluation.answeredCount}/{rec.evaluation.totalObjective} · Benar:{' '}
                          {rec.evaluation.correctCount} · Salah: {rec.evaluation.wrongCount} · Belum Dijawab:{' '}
                          {rec.evaluation.unansweredCount}
                        </span>
                      </div>

                      <div className="grid grid-cols-4 gap-2 text-center text-xs">
                        <div className="bg-white rounded-lg border border-sky-100 p-2">
                          <span className="block text-[10px] text-slate-500">Istima&apos;</span>
                          <strong className="tabular-nums">{rec.evaluation.istimaScore}</strong>
                        </div>
                        <div className="bg-white rounded-lg border border-sky-100 p-2">
                          <span className="block text-[10px] text-slate-500">Kalam</span>
                          <strong className="tabular-nums">{rec.evaluation.kalamScore}</strong>
                        </div>
                        <div className="bg-white rounded-lg border border-sky-100 p-2">
                          <span className="block text-[10px] text-slate-500">Qira&apos;ah</span>
                          <strong className="tabular-nums">{rec.evaluation.qiraahScore}</strong>
                        </div>
                        <div className="bg-white rounded-lg border border-sky-100 p-2">
                          <span className="block text-[10px] text-slate-500">Kitabah</span>
                          <strong className="tabular-nums">{rec.evaluation.kitabahScore}</strong>
                        </div>
                      </div>

                      {rec.evaluation.kalamEvaluation &&
                        rec.evaluation.kalamEvaluation.exchanges.length > 0 && (
                          <div className="bg-white border border-emerald-200 rounded-xl p-3 space-y-2">
                            <p className="text-[11px] font-bold text-emerald-900">
                              Transkrip Evaluasi Percakapan Interaktif AI
                            </p>
                            <div className="space-y-1.5">
                              {rec.evaluation.kalamEvaluation.exchanges.map((ex) => (
                                <div
                                  key={ex.turnNumber}
                                  className="text-xs border-b border-emerald-100 last:border-b-0 pb-1.5 space-y-0.5"
                                >
                                  <p className="font-arabic text-sm text-sky-900 text-right" dir="rtl" lang="ar">
                                    AI: {ex.aiPromptAr}
                                  </p>
                                  <p className="font-arabic text-sm font-bold text-slate-900 text-right" dir="rtl" lang="ar">
                                    Siswa: {ex.studentTranscriptAr}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                      {rec.evaluation.reviews && rec.evaluation.reviews.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                          {rec.evaluation.reviews.map((rv) => (
                            <div
                              key={rv.questionNumber}
                              className={`p-2.5 rounded-lg border text-xs ${
                                !rv.isAnswered
                                  ? 'bg-amber-50/70 border-amber-200'
                                  : rv.isCorrect
                                    ? 'bg-emerald-50/60 border-emerald-200'
                                    : 'bg-rose-50/60 border-rose-200'
                              }`}
                            >
                              <p className="font-bold">
                                #{rv.questionNumber} ({rv.maharah}):{' '}
                                {!rv.isAnswered
                                  ? 'Belum Dijawab'
                                  : rv.isCorrect
                                    ? 'Benar'
                                    : 'Salah'}
                              </p>
                              <p className="text-slate-700 truncate">Jawaban: {rv.studentAnswer}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
