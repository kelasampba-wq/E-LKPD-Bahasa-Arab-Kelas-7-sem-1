import {
  AbilityTier,
  HiwarTurnInput,
  KalamServiceError,
  generateArabicHiwarTtsBase64,
  generateArabicTtsBase64,
} from '../../server/kalamService';

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...CORS_HEADERS,
    },
  });
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }
  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Metode harus POST.' }, 405);
  }

  const pathname = new URL(req.url).pathname
    .replace(/^\/\.netlify\/functions\/api/, '')
    .replace(/^\/api/, '');

  let body: Record<string, unknown> = {};
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return jsonResponse({ error: 'Body permintaan JSON tidak valid.' }, 400);
  }

  try {
    if (pathname === '/tts' || pathname === '/kalam/tts') {
      const textAr = typeof body.textAr === 'string' ? body.textAr : '';
      const tier = (body.tier as AbilityTier) || 'LOW';
      const rate = typeof body.rate === 'number' ? body.rate : undefined;
      const pace = body.pace === 'slow' || body.pace === 'normal' ? body.pace : undefined;
      if (!textAr.trim()) {
        return jsonResponse({ error: 'Teks bahasa Arab tidak boleh kosong.' }, 400);
      }
      const tts = await generateArabicTtsBase64(textAr, tier, rate, pace);
      if (!tts) {
        return jsonResponse(
          { error: 'Gagal menghasilkan audio Bahasa Arab Fusha dari server.' },
          502
        );
      }
      return jsonResponse(tts, 200);
    }

    if (pathname === '/tts/hiwar') {
      const turns = Array.isArray(body.turns) ? (body.turns as HiwarTurnInput[]) : [];
      const tier = (body.tier as AbilityTier) || 'HIGH';
      const rate = typeof body.rate === 'number' ? body.rate : undefined;
      const pace = body.pace === 'slow' || body.pace === 'normal' ? body.pace : undefined;
      if (turns.length === 0) {
        return jsonResponse(
          { error: 'Daftar giliran percakapan (hiwar) tidak boleh kosong.' },
          400
        );
      }
      const tts = await generateArabicHiwarTtsBase64(turns, tier, rate, pace);
      if (!tts) {
        return jsonResponse(
          { error: 'Gagal menghasilkan audio percakapan dua penutur dari server.' },
          502
        );
      }
      return jsonResponse(tts, 200);
    }

    return jsonResponse({ error: `Endpoint tidak ditemukan: ${pathname}` }, 404);
  } catch (err) {
    const status = err instanceof KalamServiceError && err.statusCode ? err.statusCode : 500;
    const message = err instanceof Error ? err.message : 'Kesalahan server audio.';
    return jsonResponse({ error: message }, status);
  }
}
