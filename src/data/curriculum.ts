import { DARS_1 } from './dars1';
import { DARS_2 } from './dars2';
import { DARS_3 } from './dars3';
import { AbilityTier, DarsDefinition } from '../types/elkpd';

export const CURRICULUM_DARS: DarsDefinition[] = [DARS_1, DARS_2, DARS_3];

export const TIER_META: Record<
  AbilityTier,
  {
    code: AbilityTier;
    groupLabel: string;
    titleAr: string;
    titleId: string;
    tagline: string;
    description: string;
    highlights: string[];
    accentClass: string;
    softBgClass: string;
    borderClass: string;
    textClass: string;
  }
> = {
  LOW: {
    code: 'LOW',
    groupLabel: 'Kelompok 1 (LOW)',
    titleAr: 'المُسْتَوَى الْمُنْخَفِضُ',
    titleId: 'Kelompok 1 · Tingkat Dasar (LOW)',
    tagline: 'Fondasi Kosakata & Kalimat Sederhana',
    description:
      'Dirancang bertahap dengan audio menyimak murni tanpa teks (أ، ب، ج), percakapan lisan terstruktur 4 pertanyaan dengan contoh & rekaman suara, 1 teks bacaan satu paragraf tanpa audio (5 pilihan ganda & 3 cocokkan gambar), serta menulis kata/kalimat terbimbing.',
    highlights: [
      "Istima': 5 soal audio murni tanpa teks + 3 pilihan jawaban Arab (أ، ب، ج)",
      'Kalam: Percakapan lisan 4 pertanyaan terstruktur + contoh & kosakata bantu',
      "Qira'ah & Kitabah: 1 paragraf bacaan (5 PG + 3 gambar) + menulis sederhana",
    ],
    accentClass: 'bg-sky-600 text-white',
    softBgClass: 'bg-sky-50',
    borderClass: 'border-sky-200',
    textClass: 'text-sky-700',
  },
  MIDDLE: {
    code: 'MIDDLE',
    groupLabel: 'Kelompok 2 (MIDDLE)',
    titleAr: 'المُسْتَوَى الْمُتَوَسِّطُ',
    titleId: 'Kelompok 2 · Tingkat Menengah (MIDDLE)',
    tagline: 'Variasi Kalimat & Struktur Dialog',
    description:
      'Menghadirkan menyimak audio murni tanpa teks, percakapan lisan terstruktur 4 pertanyaan (1–2 kalimat) dengan rekaman suara, 1 teks bacaan satu paragraf tanpa audio (5 pilihan ganda & 3 cocokkan gambar), serta menulis 2–3 kalimat kontekstual.',
    highlights: [
      "Istima': 5 soal audio murni tanpa teks dengan 3 pilihan Arab (أ، ب، ج)",
      'Kalam: Percakapan lisan 4 pertanyaan terstruktur (1–2 kalimat) & rekaman suara',
      "Qira'ah & Kitabah: 1 paragraf bacaan (5 PG + 3 gambar) + menulis 2–3 kalimat",
    ],
    accentClass: 'bg-emerald-600 text-white',
    softBgClass: 'bg-emerald-50',
    borderClass: 'border-emerald-200',
    textClass: 'text-emerald-700',
  },
  HIGH: {
    code: 'HIGH',
    groupLabel: 'Kelompok 3 (HIGH)',
    titleAr: 'المُسْتَوَى الْمُرْتَفِعُ',
    titleId: 'Kelompok 3 · Tingkat Lanjut (HIGH)',
    tagline: 'Hiwar Mendalam & Produksi Bahasa Mandiri',
    description:
      'Melatih menyimak hiwar & soal audio murni tanpa teks, percakapan lisan mandiri 4 pertanyaan (2–3 kalimat) dengan rekaman suara, 1 teks analisis satu paragraf tanpa audio (5 pilihan ganda & 3 cocokkan gambar), serta menulis 3–5 kalimat mandiri.',
    highlights: [
      "Istima': Hiwar & 5 soal audio murni tanpa teks (أ، ب، ج)",
      'Kalam: Percakapan lisan mandiri 4 pertanyaan (2–3 kalimat) & rekaman suara',
      "Qira'ah & Kitabah: 1 paragraf analisis (5 PG + 3 gambar) + menulis 3–5 kalimat",
    ],
    accentClass: 'bg-indigo-600 text-white',
    softBgClass: 'bg-indigo-50',
    borderClass: 'border-indigo-200',
    textClass: 'text-indigo-700',
  },
};

export const CLASS_OPTIONS = [
  'VII A',
  'VII B',
  'VII C',
  'VII D',
  'VII E',
  'VII F',
  'VII G',
  'VII H',
  'VII I',
];
