import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const AUTH_FILE = path.resolve(DATA_DIR, 'teacher_auth.json');
const SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

interface StoredTeacherAuth {
  username: string;
  salt: string;
  hash: string;
  updatedAt: string;
}

interface TeacherSession {
  username: string;
  expiresAt: number;
}

const activeSessions = new Map<string, TeacherSession>();

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function hashPasswordScrypt(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function safeCompareHex(aHex: string, bHex: string): boolean {
  const aBuf = Buffer.from(aHex, 'hex');
  const bBuf = Buffer.from(bHex, 'hex');
  if (aBuf.length !== bBuf.length) return false;
  return crypto.timingSafeEqual(aBuf, bBuf);
}

function writeAuthRecord(record: StoredTeacherAuth): void {
  ensureDataDir();
  const tmpFile = `${AUTH_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(record, null, 2), 'utf-8');
  fs.renameSync(tmpFile, AUTH_FILE);
}

function loadOrInitTeacherAuth(): StoredTeacherAuth {
  ensureDataDir();
  if (fs.existsSync(AUTH_FILE)) {
    try {
      const raw = fs.readFileSync(AUTH_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<StoredTeacherAuth>;
      if (parsed.username && parsed.salt && parsed.hash) {
        return {
          username: parsed.username,
          salt: parsed.salt,
          hash: parsed.hash,
          updatedAt: parsed.updatedAt || new Date().toISOString(),
        };
      }
    } catch {
      // Fall through to re-initialize from env defaults
    }
  }

  const initialUser = (process.env.TEACHER_USERNAME || 'guru').trim() || 'guru';
  const initialPassword = (process.env.TEACHER_INITIAL_PASSWORD || '123456').trim() || '123456';
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = hashPasswordScrypt(initialPassword, salt);
  const record: StoredTeacherAuth = {
    username: initialUser,
    salt,
    hash,
    updatedAt: new Date().toISOString(),
  };
  writeAuthRecord(record);
  return record;
}

function pruneExpiredSessions(): void {
  const now = Date.now();
  for (const [token, sess] of activeSessions.entries()) {
    if (sess.expiresAt <= now) {
      activeSessions.delete(token);
    }
  }
}

export function loginTeacherServer(
  username: string,
  password: string
): { ok: boolean; token?: string; username?: string; message?: string } {
  const cleanUser = typeof username === 'string' ? username.trim() : '';
  const cleanPass = typeof password === 'string' ? password : '';
  if (!cleanUser || !cleanPass) {
    return { ok: false, message: 'Username dan password guru wajib diisi.' };
  }

  const record = loadOrInitTeacherAuth();
  const candidateHash = hashPasswordScrypt(cleanPass, record.salt);
  const userMatches = cleanUser.toLowerCase() === record.username.toLowerCase();
  const passMatches = safeCompareHex(candidateHash, record.hash);

  if (!userMatches || !passMatches) {
    return { ok: false, message: 'Username atau password guru tidak sesuai.' };
  }

  pruneExpiredSessions();
  const token = crypto.randomBytes(32).toString('hex');
  activeSessions.set(token, {
    username: record.username,
    expiresAt: Date.now() + SESSION_TTL_MS,
  });

  return { ok: true, token, username: record.username };
}

export function verifyTeacherBearerToken(
  authHeader: string | undefined
): { valid: boolean; username?: string; token?: string } {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { valid: false };
  }
  const token = authHeader.slice(7).trim();
  if (!token || token.length < 32) {
    return { valid: false };
  }

  pruneExpiredSessions();
  const sess = activeSessions.get(token);
  if (!sess || sess.expiresAt <= Date.now()) {
    activeSessions.delete(token);
    return { valid: false };
  }

  return { valid: true, username: sess.username, token };
}

export function logoutTeacherServer(token: string | undefined): void {
  if (token) {
    activeSessions.delete(token);
  }
}

export function changeTeacherPasswordServer(
  currentPassword: string,
  newPassword: string
): { ok: boolean; message: string } {
  if (typeof currentPassword !== 'string' || typeof newPassword !== 'string') {
    return { ok: false, message: 'Input password tidak valid.' };
  }
  if (newPassword.length < 6 || newPassword.length > 128) {
    return { ok: false, message: 'Password baru harus terdiri dari 6–128 karakter.' };
  }

  const record = loadOrInitTeacherAuth();
  const candidateHash = hashPasswordScrypt(currentPassword, record.salt);
  if (!safeCompareHex(candidateHash, record.hash)) {
    return { ok: false, message: 'Password saat ini tidak sesuai.' };
  }

  const newSalt = crypto.randomBytes(16).toString('hex');
  const newHash = hashPasswordScrypt(newPassword, newSalt);
  writeAuthRecord({
    username: record.username,
    salt: newSalt,
    hash: newHash,
    updatedAt: new Date().toISOString(),
  });

  return { ok: true, message: 'Password Dashboard Guru berhasil diperbarui di server.' };
}
