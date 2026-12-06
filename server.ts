import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import {
  AbilityTier,
  HiwarTurnInput,
  generateArabicHiwarTtsBase64,
  generateArabicTtsBase64,
} from './server/kalamService';
import {
  KalamStorageError,
  gradeKalamSubmission,
  listAllKalamSubmissions,
  listStudentKalamSubmissions,
  resolveSafeAudioFile,
  saveKalamSubmission,
} from './server/kalamStorageService';
import {
  changeTeacherPasswordServer,
  loginTeacherServer,
  logoutTeacherServer,
  verifyTeacherBearerToken,
} from './server/teacherAuthService';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function requireTeacherAuth(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
): void {
  const verified = verifyTeacherBearerToken(req.headers.authorization);
  if (!verified.valid || !verified.username) {
    res.status(401).json({ error: 'Sesi guru tidak valid atau telah berakhir. Silakan login ulang.' });
    return;
  }
  res.locals.teacherUsername = verified.username;
  res.locals.teacherToken = verified.token;
  next();
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '35mb' }));

  // CORS: restrict authenticated teacher routes to same-origin / configured APP_URL; allow public audio & student submission routes
  app.use('/api', (req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');

    const isTeacherRoute = req.path.startsWith('/teacher');
    if (isTeacherRoute) {
      const origin = req.headers.origin;
      const configuredOrigin = process.env.APP_URL ? process.env.APP_URL.replace(/\/$/, '') : '';
      const hostOrigin = req.headers.host ? `${req.protocol}://${req.headers.host}` : '';
      if (origin && (origin === configuredOrigin || origin === hostOrigin)) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Vary', 'Origin');
      }
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    } else {
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Range');
    }

    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  const publicAudioDir = path.resolve(__dirname, 'public', 'audio');
  if (fs.existsSync(publicAudioDir)) {
    app.use(
      '/audio',
      express.static(publicAudioDir, {
        acceptRanges: true,
        setHeaders: (res, filePath) => {
          const ext = path.extname(filePath).toLowerCase();
          if (ext === '.mp3') res.setHeader('Content-Type', 'audio/mpeg');
          else if (ext === '.m4a') res.setHeader('Content-Type', 'audio/mp4');
          else if (ext === '.wav') res.setHeader('Content-Type', 'audio/wav');
          else if (ext === '.ogg') res.setHeader('Content-Type', 'audio/ogg');
          res.setHeader('Access-Control-Allow-Origin', '*');
          res.setHeader('Cache-Control', 'public, max-age=86400');
        },
      })
    );
  }

  // 1. Unified Arabic Fusha TTS endpoint (for Mufradat, Istima', and Kalam question audio)
  const handleSingleTts = async (req: express.Request, res: express.Response) => {
    try {
      const { textAr, tier = 'LOW', rate, pace } = req.body as {
        textAr?: string;
        tier?: AbilityTier;
        rate?: number;
        pace?: 'slow' | 'normal';
      };
      if (!textAr || !textAr.trim()) {
        res.status(400).json({ error: 'Teks bahasa Arab tidak boleh kosong.' });
        return;
      }
      const cleanPace = pace === 'slow' || pace === 'normal' ? pace : undefined;
      const tts = await generateArabicTtsBase64(textAr, tier, rate, cleanPace);
      if (!tts) {
        res.status(502).json({ error: 'Gagal menghasilkan audio Bahasa Arab Fusha dari server.' });
        return;
      }
      res.json(tts);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Kesalahan server TTS.';
      res.status(500).json({ error: message });
    }
  };

  app.post('/api/tts', handleSingleTts);
  app.post('/api/kalam/tts', handleSingleTts);

  // 2. Dual-speaker Arabic Fusha Hiwar TTS endpoint (for Istima' HIGH 6-turn dialogue)
  app.post('/api/tts/hiwar', async (req, res) => {
    try {
      const { turns, tier = 'HIGH', rate, pace } = req.body as {
        turns?: HiwarTurnInput[];
        tier?: AbilityTier;
        rate?: number;
        pace?: 'slow' | 'normal';
      };
      if (!Array.isArray(turns) || turns.length === 0) {
        res.status(400).json({ error: 'Daftar giliran percakapan (hiwar) tidak boleh kosong.' });
        return;
      }
      const cleanPace = pace === 'slow' || pace === 'normal' ? pace : undefined;
      const tts = await generateArabicHiwarTtsBase64(turns, tier, rate, cleanPace);
      if (!tts) {
        res.status(502).json({ error: 'Gagal menghasilkan audio percakapan dua penutur dari server.' });
        return;
      }
      res.json(tts);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Kesalahan server TTS hiwar.';
      res.status(500).json({ error: message });
    }
  });

  // 3. Structured Maharah Kalam Voice Submissions (No AI — saves 4 real voice recordings + preserves attempt history)
  app.post('/api/kalam/submissions', (req, res) => {
    try {
      const saved = saveKalamSubmission((req.body || {}) as Record<string, unknown>);
      res.status(201).json({
        ok: true,
        message: `4 rekaman Maharah Kalam (Percobaan ke-${saved.attemptNumber}) berhasil disimpan ke server.`,
        submission: saved,
      });
    } catch (err) {
      const status = err instanceof KalamStorageError ? err.statusCode : 500;
      const message = err instanceof Error ? err.message : 'Gagal menyimpan rekaman Maharah Kalam.';
      res.status(status).json({ ok: false, error: message });
    }
  });

  // 4. Fetch a student's own Kalam submission history & official teacher grades
  app.get('/api/kalam/submissions/student/:studentId', (req, res) => {
    try {
      const submissions = listStudentKalamSubmissions(req.params.studentId);
      res.json({ ok: true, submissions });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal memuat riwayat rekaman siswa.';
      res.status(500).json({ ok: false, error: message });
    }
  });

  // 5. Stream stored Kalam audio file with HTTP Range support (critical for iOS Safari & Chrome)
  app.get('/api/kalam/audio/:fileName', (req, res) => {
    const fileInfo = resolveSafeAudioFile(req.params.fileName);
    if (!fileInfo) {
      res.status(404).json({ error: 'File rekaman audio tidak ditemukan.' });
      return;
    }

    const { filePath, mimeType, sizeBytes } = fileInfo;
    const rangeHeader = req.headers.range;

    res.setHeader('Content-Type', mimeType);
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('Cache-Control', 'private, max-age=3600');

    if (rangeHeader) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader);
      if (!match) {
        res.status(416).setHeader('Content-Range', `bytes */${sizeBytes}`).end();
        return;
      }
      const start = match[1] ? Number(match[1]) : 0;
      const end = match[2] ? Math.min(Number(match[2]), sizeBytes - 1) : sizeBytes - 1;
      if (!Number.isFinite(start) || !Number.isFinite(end) || start > end || start >= sizeBytes) {
        res.status(416).setHeader('Content-Range', `bytes */${sizeBytes}`).end();
        return;
      }

      res.status(206);
      res.setHeader('Content-Range', `bytes ${start}-${end}/${sizeBytes}`);
      res.setHeader('Content-Length', String(end - start + 1));
      fs.createReadStream(filePath, { start, end }).pipe(res);
      return;
    }

    res.status(200);
    res.setHeader('Content-Length', String(sizeBytes));
    fs.createReadStream(filePath).pipe(res);
  });

  // 6. Server-side Teacher Authentication
  app.post('/api/teacher/login', (req, res) => {
    const { username, password } = (req.body || {}) as { username?: string; password?: string };
    const result = loginTeacherServer(username || '', password || '');
    if (!result.ok || !result.token) {
      res.status(401).json({ ok: false, error: result.message || 'Autentikasi gagal.' });
      return;
    }
    res.json({ ok: true, token: result.token, username: result.username });
  });

  app.post('/api/teacher/logout', (req, res) => {
    const verified = verifyTeacherBearerToken(req.headers.authorization);
    logoutTeacherServer(verified.token);
    res.json({ ok: true });
  });

  app.post('/api/teacher/change-password', requireTeacherAuth, (req, res) => {
    const { currentPassword, newPassword } = (req.body || {}) as {
      currentPassword?: string;
      newPassword?: string;
    };
    const result = changeTeacherPasswordServer(currentPassword || '', newPassword || '');
    if (!result.ok) {
      res.status(400).json({ ok: false, error: result.message });
      return;
    }
    res.json({ ok: true, message: result.message });
  });

  // 7. Teacher Protected Routes: List all student Kalam submissions & save 5-aspect grade (1-100)
  app.get('/api/teacher/kalam/submissions', requireTeacherAuth, (_req, res) => {
    try {
      const submissions = listAllKalamSubmissions();
      res.json({ ok: true, submissions });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal memuat daftar rekaman Kalam.';
      res.status(500).json({ ok: false, error: message });
    }
  });

  app.post('/api/teacher/kalam/submissions/:id/grade', requireTeacherAuth, (req, res) => {
    try {
      const gradedBy = String(res.locals.teacherUsername || 'guru');
      const updated = gradeKalamSubmission(
        req.params.id,
        (req.body || {}) as Record<string, unknown>,
        gradedBy
      );
      res.json({
        ok: true,
        message: `Penilaian Maharah Kalam (${updated.teacherGrade?.totalScore}/100) berhasil disimpan.`,
        submission: updated,
      });
    } catch (err) {
      const status = err instanceof KalamStorageError ? err.statusCode : 500;
      const message = err instanceof Error ? err.message : 'Gagal menyimpan penilaian Kalam.';
      res.status(status).json({ ok: false, error: message });
    }
  });

  // Vite dev middleware or static dist serving
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`E-LKPD Hayya Nata'allam server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
