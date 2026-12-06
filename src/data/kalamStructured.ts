import {
  AbilityTier,
  KalamFiveAspectScores,
  RubricCriterionScore,
  StructuredKalamDarsSet,
  StudentGender,
} from '../types/elkpd';

export const KALAM_RUBRIC_ASPECTS: Array<{
  key: keyof KalamFiveAspectScores;
  ar: string;
  id: string;
  description: string;
  maxScore: number;
}> = [
  {
    key: 'talaqah',
    ar: 'الطَّلَاقَةُ',
    id: 'Kelancaran Berbicara',
    description: 'Kelancaran pengucapan jawaban tanpa jeda panjang yang menghambat makna.',
    maxScore: 20,
  },
  {
    key: 'nutq',
    ar: 'النُّطْقُ',
    id: 'Ketepatan Pengucapan',
    description: 'Kejelasan makharijul huruf, panjang-pendek (mad), dan harakat bacaan.',
    maxScore: 20,
  },
  {
    key: 'mufradat',
    ar: 'الْمُفْرَدَاتُ',
    id: 'Penggunaan Kosakata',
    description: 'Ketepatan pemilihan dan variasi mufradat Arab sesuai tema Dars.',
    maxScore: 20,
  },
  {
    key: 'tarkib',
    ar: 'التَّرْكِيبُ',
    id: 'Susunan Kalimat',
    description: 'Ketepatan struktur kalimat bahasa Arab serta kesesuaian dhamir/kata kerja.',
    maxScore: 20,
  },
  {
    key: 'fahm',
    ar: 'فَهْمُ الْمَعْنَى',
    id: 'Kesesuaian Jawaban dengan Pertanyaan',
    description: 'Relevansi dan kelengkapan isi jawaban terhadap pertanyaan yang diajukan.',
    maxScore: 20,
  },
];

export function kalamGradeToRubricArray(
  aspects: KalamFiveAspectScores
): RubricCriterionScore[] {
  return KALAM_RUBRIC_ASPECTS.map((asp) => ({
    name: `${asp.ar} (${asp.id})`,
    score: aspects[asp.key],
    maxScore: asp.maxScore,
    feedback: asp.description,
  }));
}

export const TIER_KALAM_GUIDE: Record<
  AbilityTier,
  {
    badgeAr: string;
    badgeId: string;
    expectationId: string;
    cardTone: {
      bg: string;
      border: string;
      headerBg: string;
      accentText: string;
      buttonBg: string;
      buttonHover: string;
      softBg: string;
      progressBar: string;
    };
  }
> = {
  LOW: {
    badgeAr: 'مُسْتَوًى مُنْخَفِضٌ',
    badgeId: 'Kelompok 1 · LOW',
    expectationId:
      'Dengarkan pertanyaan, lihat kosakata bantu dan contoh jawaban, lalu jawab dengan 1 kalimat pendek berbahasa Arab.',
    cardTone: {
      bg: 'bg-sky-50/60',
      border: 'border-sky-200',
      headerBg: 'bg-sky-50',
      accentText: 'text-sky-900',
      buttonBg: 'bg-sky-600',
      buttonHover: 'hover:bg-sky-700',
      softBg: 'bg-sky-100/70',
      progressBar: 'bg-sky-600',
    },
  },
  MIDDLE: {
    badgeAr: 'مُسْتَوًى مُتَوَسِّطٌ',
    badgeId: 'Kelompok 2 · MIDDLE',
    expectationId:
      'Dengarkan pertanyaan, manfaatkan kosakata bantu secukupnya, lalu jawab secara mandiri dalam 1–2 kalimat bahasa Arab.',
    cardTone: {
      bg: 'bg-emerald-50/60',
      border: 'border-emerald-200',
      headerBg: 'bg-emerald-50',
      accentText: 'text-emerald-900',
      buttonBg: 'bg-emerald-600',
      buttonHover: 'hover:bg-emerald-700',
      softBg: 'bg-emerald-100/70',
      progressBar: 'bg-emerald-600',
    },
  },
  HIGH: {
    badgeAr: 'مُسْتَوًى مُرْتَفِعٌ',
    badgeId: 'Kelompok 3 · HIGH',
    expectationId:
      'Jawablah secara mandiri dalam 2–3 kalimat bahasa Arab yang runtut dan tambahkan keterangan pendukung yang relevan.',
    cardTone: {
      bg: 'bg-indigo-50/60',
      border: 'border-indigo-200',
      headerBg: 'bg-indigo-50',
      accentText: 'text-indigo-900',
      buttonBg: 'bg-indigo-600',
      buttonHover: 'hover:bg-indigo-700',
      softBg: 'bg-indigo-100/70',
      progressBar: 'bg-indigo-600',
    },
  },
};

export const STRUCTURED_KALAM_SETS: Record<1 | 2 | 3, StructuredKalamDarsSet> = {
  1: {
    darsNumber: 1,
    themeAr: 'التَّعَارُفُ',
    themeId: 'Perkenalan (At-Ta‘aruf)',
    questions: [
      {
        number: 1,
        numberLabelAr: 'السُّؤَالُ الْأَوَّلُ',
        questionFemaleAr: 'مَا اسْمُكِ؟',
        questionMaleAr: 'مَا اسْمُكَ؟',
        translationId: 'Siapa namamu?',
        guidanceByTier: {
          LOW: {
            instructionId: 'Sebutkan namamu dengan satu kalimat pendek.',
            sentenceTargetId: 'Target: 1 kalimat pendek',
            helperVocab: [
              { ar: 'اِسْمِي', id: 'namaku' },
              { ar: 'أَنَا', id: 'saya' },
              { ar: 'طَالِبَةٌ / طَالِبٌ', id: 'siswi / siswa' },
            ],
            sampleAnswerFemaleAr: 'اِسْمِي فَاطِمَةُ.',
            sampleAnswerMaleAr: 'اِسْمِي أَحْمَدُ.',
            sampleAnswerId: 'Namaku Fatimah / Namaku Ahmad.',
          },
          MIDDLE: {
            instructionId: 'Sebutkan namamu dan tambahkan sapaan atau peranmu sebagai siswa.',
            sentenceTargetId: 'Target: 1–2 kalimat',
            helperVocab: [
              { ar: 'اِسْمِي', id: 'namaku' },
              { ar: 'طَالِبَةٌ / طَالِبٌ', id: 'siswi / siswa' },
              { ar: 'سَعِيدَةٌ / سَعِيدٌ بِلِقَائِكَ', id: 'senang bertemu' },
            ],
          },
          HIGH: {
            instructionId:
              'Perkenalkan nama lengkapmu, nama panggilan, dan tambahkan ungkapan sapaan atau statusmu sebagai pelajar MTs.',
            sentenceTargetId: 'Target: 2–3 kalimat + informasi tambahan',
          },
        },
      },
      {
        number: 2,
        numberLabelAr: 'السُّؤَالُ الثَّانِي',
        questionFemaleAr: 'فِي أَيِّ صَفٍّ أَنْتِ؟',
        questionMaleAr: 'فِي أَيِّ صَفٍّ أَنْتَ؟',
        translationId: 'Di kelas berapa kamu?',
        guidanceByTier: {
          LOW: {
            instructionId: 'Sebutkan kelasmu dengan satu kalimat sederhana.',
            sentenceTargetId: 'Target: 1 kalimat pendek',
            helperVocab: [
              { ar: 'أَنَا فِي الصَّفِّ السَّابِعِ', id: 'saya di kelas tujuh' },
              { ar: 'صَفٌّ', id: 'kelas' },
              { ar: 'الْمَدْرَسَةُ الْمُتَوَسِّطَةُ', id: 'MTs / SMP' },
            ],
            sampleAnswerFemaleAr: 'أَنَا فِي الصَّفِّ السَّابِعِ.',
            sampleAnswerMaleAr: 'أَنَا فِي الصَّفِّ السَّابِعِ.',
            sampleAnswerId: 'Saya di kelas tujuh.',
          },
          MIDDLE: {
            instructionId: 'Sebutkan kelasmu beserta keterangan madrasah atau teman sekelasmu.',
            sentenceTargetId: 'Target: 1–2 kalimat',
            helperVocab: [
              { ar: 'الصَّفُّ السَّابِعُ', id: 'kelas tujuh' },
              { ar: 'فِي الْمَدْرَسَةِ الْمُتَوَسِّطَةِ', id: 'di MTs' },
              { ar: 'أَدْرُسُ اللُّغَةَ الْعَرَبِيَّةَ', id: 'saya belajar bahasa Arab' },
            ],
          },
          HIGH: {
            instructionId:
              'Jelaskan kelasmu, nama madrasahmu, dan ceritakan singkat suasana belajarmu atau pelajaran yang kamu sukai.',
            sentenceTargetId: 'Target: 2–3 kalimat + informasi tambahan',
          },
        },
      },
      {
        number: 3,
        numberLabelAr: 'السُّؤَالُ الثَّالِثُ',
        questionFemaleAr: 'أَيْنَ تَسْكُنِينَ؟',
        questionMaleAr: 'أَيْنَ تَسْكُنُ؟',
        translationId: 'Di mana kamu tinggal?',
        guidanceByTier: {
          LOW: {
            instructionId: 'Sebutkan nama kota atau tempat tinggalmu dalam satu kalimat pendek.',
            sentenceTargetId: 'Target: 1 kalimat pendek',
            helperVocab: [
              { ar: 'أَسْكُنُ فِي', id: 'saya tinggal di' },
              { ar: 'مَدِينَةُ', id: 'kota' },
              { ar: 'بَيْتِي', id: 'rumahku' },
            ],
            sampleAnswerFemaleAr: 'أَسْكُنُ فِي سِيدُوَارْجُو.',
            sampleAnswerMaleAr: 'أَسْكُنُ فِي سِيدُوَارْجُو.',
            sampleAnswerId: 'Saya tinggal di Sidoarjo.',
          },
          MIDDLE: {
            instructionId: 'Sebutkan tempat tinggalmu dan tambahkan keterangan dengan siapa kamu tinggal.',
            sentenceTargetId: 'Target: 1–2 kalimat',
            helperVocab: [
              { ar: 'أَسْكُنُ فِي', id: 'saya tinggal di' },
              { ar: 'مَعَ أُسْرَتِي', id: 'bersama keluargaku' },
              { ar: 'قَرِيبٌ مِنَ الْمَدْرَسَةِ', id: 'dekat dari sekolah' },
            ],
          },
          HIGH: {
            instructionId:
              'Jelaskan alamat/kota tempat tinggalmu, jaraknya dari madrasah, dan bersama siapa kamu tinggal di rumah.',
            sentenceTargetId: 'Target: 2–3 kalimat + informasi tambahan',
          },
        },
      },
      {
        number: 4,
        numberLabelAr: 'السُّؤَالُ الرَّابِعُ',
        questionFemaleAr: 'مَا هِوَايَتُكِ؟',
        questionMaleAr: 'مَا هِوَايَتُكَ؟',
        translationId: 'Apa hobimu?',
        guidanceByTier: {
          LOW: {
            instructionId: 'Sebutkan satu hobimu dalam satu kalimat pendek.',
            sentenceTargetId: 'Target: 1 kalimat pendek',
            helperVocab: [
              { ar: 'هِوَايَتِي', id: 'hobiku' },
              { ar: 'الْقِرَاءَةُ', id: 'membaca' },
              { ar: 'الرَّسْمُ', id: 'menggambar' },
              { ar: 'الرِّيَاضَةُ', id: 'olahraga' },
            ],
            sampleAnswerFemaleAr: 'هِوَايَتِي الْقِرَاءَةُ.',
            sampleAnswerMaleAr: 'هِوَايَتِي الرِّيَاضَةُ.',
            sampleAnswerId: 'Hobiku membaca / Hobiku olahraga.',
          },
          MIDDLE: {
            instructionId: 'Sebutkan hobimu dan tambahkan kapan kamu biasa melakukannya.',
            sentenceTargetId: 'Target: 1–2 kalimat',
            helperVocab: [
              { ar: 'هِوَايَتِي', id: 'hobiku' },
              { ar: 'أُحِبُّ', id: 'saya menyukai' },
              { ar: 'فِي وَقْتِ الْفَرَاغِ', id: 'di waktu luang' },
            ],
          },
          HIGH: {
            instructionId:
              'Ceritakan hobimu, kapan dan di mana kamu melakukannya, serta alasan mengapa kamu menyukai hobi tersebut.',
            sentenceTargetId: 'Target: 2–3 kalimat + informasi tambahan',
          },
        },
      },
    ],
  },
  2: {
    darsNumber: 2,
    themeAr: 'مَرَافِقُ الْمَدْرَسَةِ وَأَدَوَاتُهَا',
    themeId: 'Fasilitas Sekolah & Perlengkapannya',
    questions: [
      {
        number: 1,
        numberLabelAr: 'السُّؤَالُ الْأَوَّلُ',
        questionFemaleAr: 'مَا اسْمُ مَدْرَسَتِكِ؟',
        questionMaleAr: 'مَا اسْمُ مَدْرَسَتِكَ؟',
        translationId: 'Apa nama sekolahmu?',
        guidanceByTier: {
          LOW: {
            instructionId: 'Sebutkan nama sekolahmu dengan satu kalimat pendek.',
            sentenceTargetId: 'Target: 1 kalimat pendek',
            helperVocab: [
              { ar: 'اِسْمُ مَدْرَسَتِي', id: 'nama sekolahku' },
              { ar: 'الْمَدْرَسَةُ الْمُتَوَسِّطَةُ الْحُكُومِيَّةُ', id: 'MTs Negeri' },
              { ar: 'جَمِيلَةٌ', id: 'indah' },
            ],
            sampleAnswerFemaleAr: 'اِسْمُ مَدْرَسَتِي الْمَدْرَسَةُ الْمُتَوَسِّطَةُ الْحُكُومِيَّةُ الرَّابِعَةُ سِيدُوَارْجُو.',
            sampleAnswerMaleAr: 'اِسْمُ مَدْرَسَتِي الْمَدْرَسَةُ الْمُتَوَسِّطَةُ الْحُكُومِيَّةُ الرَّابِعَةُ سِيدُوَارْجُو.',
            sampleAnswerId: 'Nama sekolahku MTsN 4 Sidoarjo.',
          },
          MIDDLE: {
            instructionId: 'Sebutkan nama sekolahmu dan satu sifat atau keadaan sekolahmu.',
            sentenceTargetId: 'Target: 1–2 kalimat',
            helperVocab: [
              { ar: 'اِسْمُ مَدْرَسَتِي', id: 'nama sekolahku' },
              { ar: 'كَبِيرَةٌ وَنَظِيفَةٌ', id: 'besar dan bersih' },
              { ar: 'مَرَافِقُ كَثِيرَةٌ', id: 'banyak fasilitas' },
            ],
          },
          HIGH: {
            instructionId:
              'Sebutkan nama sekolahmu, lokasinya, dan gambarkan suasana serta fasilitas unggulan yang ada di sekolahmu.',
            sentenceTargetId: 'Target: 2–3 kalimat + informasi tambahan',
          },
        },
      },
      {
        number: 2,
        numberLabelAr: 'السُّؤَالُ الثَّانِي',
        questionFemaleAr: 'أَيْنَ تَقَعُ الْمَكْتَبَةُ؟',
        questionMaleAr: 'أَيْنَ تَقَعُ الْمَكْتَبَةُ؟',
        translationId: 'Di mana letak perpustakaan?',
        guidanceByTier: {
          LOW: {
            instructionId: 'Sebutkan letak perpustakaan memakai kata arah (di samping, di depan, atau di belakang).',
            sentenceTargetId: 'Target: 1 kalimat pendek',
            helperVocab: [
              { ar: 'تَقَعُ الْمَكْتَبَةُ', id: 'perpustakaan terletak' },
              { ar: 'بِجَانِبِ', id: 'di samping' },
              { ar: 'أَمَامَ', id: 'di depan' },
              { ar: 'الْفَصْلُ / الْمَسْجِدُ', id: 'kelas / masjid' },
            ],
            sampleAnswerFemaleAr: 'تَقَعُ الْمَكْتَبَةُ بِجَانِبِ الْفَصْلِ.',
            sampleAnswerMaleAr: 'تَقَعُ الْمَكْتَبَةُ بِجَانِبِ الْفَصْلِ.',
            sampleAnswerId: 'Perpustakaan terletak di samping kelas.',
          },
          MIDDLE: {
            instructionId: 'Jelaskan letak perpustakaan dan apa yang biasa kamu lakukan di sana.',
            sentenceTargetId: 'Target: 1–2 kalimat',
            helperVocab: [
              { ar: 'تَقَعُ الْمَكْتَبَةُ', id: 'perpustakaan terletak' },
              { ar: 'بِجَانِبِ / أَمَامَ', id: 'di samping / di depan' },
              { ar: 'أَقْرَأُ الْكُتُبَ', id: 'saya membaca buku-buku' },
            ],
          },
          HIGH: {
            instructionId:
              'Jelaskan letak perpustakaan di sekolahmu, suasananya, serta kegiatan yang sering kamu lakukan saat berkunjung ke sana.',
            sentenceTargetId: 'Target: 2–3 kalimat + informasi tambahan',
          },
        },
      },
      {
        number: 3,
        numberLabelAr: 'السُّؤَالُ الثَّالِثُ',
        questionFemaleAr: 'مَاذَا تُوجَدُ فِي فَصْلِكِ؟',
        questionMaleAr: 'مَاذَا يُوجَدُ فِي فَصْلِكَ؟',
        translationId: 'Apa saja yang ada di dalam kelasmu?',
        guidanceByTier: {
          LOW: {
            instructionId: 'Sebutkan dua atau tiga benda yang ada di kelasmu.',
            sentenceTargetId: 'Target: 1 kalimat pendek',
            helperVocab: [
              { ar: 'فِي فَصْلِي', id: 'di kelasku' },
              { ar: 'سَبُّورَةٌ', id: 'papan tulis' },
              { ar: 'مَكْتَبٌ', id: 'meja' },
              { ar: 'كُرْسِيٌّ', id: 'kursi' },
            ],
            sampleAnswerFemaleAr: 'فِي فَصْلِي سَبُّورَةٌ وَمَكْتَبٌ وَكُرْسِيٌّ.',
            sampleAnswerMaleAr: 'فِي فَصْلِي سَبُّورَةٌ وَمَكْتَبٌ وَكُرْسِيٌّ.',
            sampleAnswerId: 'Di kelasku ada papan tulis, meja, dan kursi.',
          },
          MIDDLE: {
            instructionId: 'Sebutkan benda-benda di dalam kelasmu dan tambahkan keterangan kondisi kelasmu.',
            sentenceTargetId: 'Target: 1–2 kalimat',
            helperVocab: [
              { ar: 'فِي فَصْلِي', id: 'di kelasku' },
              { ar: 'سَبُّورَةٌ وَمَكَاتِبُ وَكَرَاسِيُّ', id: 'papan tulis, meja-meja, dan kursi-kursi' },
              { ar: 'فَصْلِي نَظِيفٌ وَمُرَتَّبٌ', id: 'kelasku bersih dan rapi' },
            ],
          },
          HIGH: {
            instructionId:
              'Sebutkan berbagai fasilitas dan perlengkapan di kelasmu, letaknya, serta bagaimana kamu menjaga kebersihan kelas.',
            sentenceTargetId: 'Target: 2–3 kalimat + informasi tambahan',
          },
        },
      },
      {
        number: 4,
        numberLabelAr: 'السُّؤَالُ الرَّابِعُ',
        questionFemaleAr: 'مَا الْأَدَوَاتُ الْمَدْرَسِيَّةُ الَّتِي تَسْتَخْدِمِينَ فِي الدِّرَاسَةِ؟',
        questionMaleAr: 'مَا الْأَدَوَاتُ الْمَدْرَسِيَّةُ الَّتِي تَسْتَخْدِمُ فِي الدِّرَاسَةِ؟',
        translationId: 'Apa saja perlengkapan sekolah yang kamu gunakan untuk belajar?',
        guidanceByTier: {
          LOW: {
            instructionId: 'Sebutkan dua atau tiga alat tulis yang kamu gunakan saat belajar.',
            sentenceTargetId: 'Target: 1 kalimat pendek',
            helperVocab: [
              { ar: 'أَسْتَخْدِمُ', id: 'saya menggunakan' },
              { ar: 'قَلَمٌ', id: 'pulpen' },
              { ar: 'كِتَابٌ', id: 'buku' },
              { ar: 'دَفْتَرٌ', id: 'buku tulis' },
              { ar: 'مِسْطَرَةٌ', id: 'penggaris' },
            ],
            sampleAnswerFemaleAr: 'أَسْتَخْدِمُ الْقَلَمَ وَالْكِتَابَ وَالدَّفْتَرَ.',
            sampleAnswerMaleAr: 'أَسْتَخْدِمُ الْقَلَمَ وَالْكِتَابَ وَالدَّفْتَرَ.',
            sampleAnswerId: 'Saya menggunakan pulpen, buku, dan buku tulis.',
          },
          MIDDLE: {
            instructionId: 'Sebutkan alat-alat sekolah yang kamu bawa dan di mana kamu menyimpannya.',
            sentenceTargetId: 'Target: 1–2 kalimat',
            helperVocab: [
              { ar: 'أَسْتَخْدِمُ', id: 'saya menggunakan' },
              { ar: 'حَقِيبَةٌ / مِقْلَمَةٌ', id: 'tas / kotak pensil' },
              { ar: 'لِلْكِتَابَةِ وَالْقِرَاءَةِ', id: 'untuk menulis dan membaca' },
            ],
          },
          HIGH: {
            instructionId:
              'Sebutkan perlengkapan sekolah yang kamu gunakan setiap hari, fungsi masing-masing alat, serta cara kamu menyimpannya dengan rapi.',
            sentenceTargetId: 'Target: 2–3 kalimat + informasi tambahan',
          },
        },
      },
    ],
  },
  3: {
    darsNumber: 3,
    themeAr: 'يَوْمِيَّاتُنَا',
    themeId: 'Aktivitas Sehari-hari (Yaumiyyatuna)',
    questions: [
      {
        number: 1,
        numberLabelAr: 'السُّؤَالُ الْأَوَّلُ',
        questionFemaleAr: 'مَتَى تَسْتَيْقِظِينَ مِنَ النَّوْمِ؟',
        questionMaleAr: 'مَتَى تَسْتَيْقِظُ مِنَ النَّوْمِ؟',
        translationId: 'Kapan kamu bangun tidur?',
        guidanceByTier: {
          LOW: {
            instructionId: 'Sebutkan jam bangun tidurmu dengan satu kalimat pendek.',
            sentenceTargetId: 'Target: 1 kalimat pendek',
            helperVocab: [
              { ar: 'أَسْتَيْقِظُ مِنَ النَّوْمِ', id: 'saya bangun tidur' },
              { ar: 'فِي السَّاعَةِ الرَّابِعَةِ', id: 'pada pukul empat' },
              { ar: 'فِي السَّاعَةِ الْخَامِسَةِ', id: 'pada pukul lima' },
              { ar: 'صَبَاحًا', id: 'pagi' },
            ],
            sampleAnswerFemaleAr: 'أَسْتَيْقِظُ مِنَ النَّوْمِ فِي السَّاعَةِ الرَّابِعَةِ وَالنِّصْفِ صَبَاحًا.',
            sampleAnswerMaleAr: 'أَسْتَيْقِظُ مِنَ النَّوْمِ فِي السَّاعَةِ الرَّابِعَةِ وَالنِّصْفِ صَبَاحًا.',
            sampleAnswerId: 'Saya bangun tidur pada pukul setengah lima pagi.',
          },
          MIDDLE: {
            instructionId: 'Sebutkan jam bangun tidurmu dan aktivitas pertama yang kamu lakukan setelah bangun.',
            sentenceTargetId: 'Target: 1–2 kalimat',
            helperVocab: [
              { ar: 'أَسْتَيْقِظُ فِي السَّاعَةِ', id: 'saya bangun pada pukul' },
              { ar: 'أَتَوَضَّأُ', id: 'saya berwudu' },
              { ar: 'أُصَلِّي الصُّبْحَ', id: 'saya salat Subuh' },
            ],
          },
          HIGH: {
            instructionId:
              'Ceritakan jam bangun tidurmu setiap hari, kebiasaan ibadah pagi yang kamu lakukan, dan persiapanmu sebelum berangkat sekolah.',
            sentenceTargetId: 'Target: 2–3 kalimat + informasi tambahan',
          },
        },
      },
      {
        number: 2,
        numberLabelAr: 'السُّؤَالُ الثَّانِي',
        questionFemaleAr: 'مَاذَا تَفْعَلِينَ فِي الصَّبَاحِ؟',
        questionMaleAr: 'مَاذَا تَفْعَلُ فِي الصَّبَاحِ؟',
        translationId: 'Apa yang kamu lakukan di pagi hari?',
        guidanceByTier: {
          LOW: {
            instructionId: 'Sebutkan satu atau dua kegiatanmu di pagi hari.',
            sentenceTargetId: 'Target: 1 kalimat pendek',
            helperVocab: [
              { ar: 'أُصَلِّي الصُّبْحَ', id: 'saya salat Subuh' },
              { ar: 'أَسْتَحِمُّ', id: 'saya mandi' },
              { ar: 'أَتَنَاوَلُ الْفَطُورَ', id: 'saya sarapan' },
            ],
            sampleAnswerFemaleAr: 'فِي الصَّبَاحِ أُصَلِّي الصُّبْحَ وَأَتَنَاوَلُ الْفَطُورَ.',
            sampleAnswerMaleAr: 'فِي الصَّبَاحِ أُصَلِّي الصُّبْحَ وَأَتَنَاوَلُ الْفَطُورَ.',
            sampleAnswerId: 'Di pagi hari saya salat Subuh dan sarapan.',
          },
          MIDDLE: {
            instructionId: 'Ceritakan urutan kegiatan pagimu dalam 1–2 kalimat bahasa Arab.',
            sentenceTargetId: 'Target: 1–2 kalimat',
            helperVocab: [
              { ar: 'أَسْتَحِمُّ وَأَلْبَسُ الزِّيَّ الْمَدْرَسِيَّ', id: 'mandi dan memakai seragam' },
              { ar: 'أَتَنَاوَلُ الْفَطُورَ مَعَ أُسْرَتِي', id: 'sarapan bersama keluarga' },
              { ar: 'ثُمَّ', id: 'kemudian' },
            ],
          },
          HIGH: {
            instructionId:
              'Ceritakan rutinitas pagimu secara runtut dari bangun tidur, salat, sarapan, hingga mempersiapkan buku sekolah.',
            sentenceTargetId: 'Target: 2–3 kalimat + informasi tambahan',
          },
        },
      },
      {
        number: 3,
        numberLabelAr: 'السُّؤَالُ الثَّالِثُ',
        questionFemaleAr: 'مَتَى تَذْهَبِينَ إِلَى الْمَدْرَسَةِ؟',
        questionMaleAr: 'مَتَى تَذْهَبُ إِلَى الْمَدْرَسَةِ؟',
        translationId: 'Kapan kamu pergi ke sekolah?',
        guidanceByTier: {
          LOW: {
            instructionId: 'Sebutkan jam berangkat sekolahmu dengan satu kalimat pendek.',
            sentenceTargetId: 'Target: 1 kalimat pendek',
            helperVocab: [
              { ar: 'أَذْهَبُ إِلَى الْمَدْرَسَةِ', id: 'saya pergi ke sekolah' },
              { ar: 'فِي السَّاعَةِ السَّادِسَةِ', id: 'pada pukul enam' },
              { ar: 'وَالنِّصْفِ', id: 'lebih tiga puluh menit' },
            ],
            sampleAnswerFemaleAr: 'أَذْهَبُ إِلَى الْمَدْرَسَةِ فِي السَّاعَةِ السَّادِسَةِ وَالنِّصْفِ.',
            sampleAnswerMaleAr: 'أَذْهَبُ إِلَى الْمَدْرَسَةِ فِي السَّاعَةِ السَّادِسَةِ وَالنِّصْفِ.',
            sampleAnswerId: 'Saya pergi ke sekolah pada pukul setengah tujuh.',
          },
          MIDDLE: {
            instructionId: 'Sebutkan jam berangkat sekolahmu dan cara atau dengan siapa kamu pergi.',
            sentenceTargetId: 'Target: 1–2 kalimat',
            helperVocab: [
              { ar: 'أَذْهَبُ إِلَى الْمَدْرَسَةِ', id: 'saya pergi ke sekolah' },
              { ar: 'بِالدَّرَّاجَةِ / مَشْيًا عَلَى الْأَقْدَامِ', id: 'naik sepeda / berjalan kaki' },
              { ar: 'مَعَ أَبِي / مَعَ صَدِيقِي', id: 'bersama ayah / bersama teman' },
            ],
          },
          HIGH: {
            instructionId:
              'Jelaskan pukul berapa kamu berangkat, naik kendaraan apa atau bersama siapa, dan pukul berapa pelajaran pertama dimulai.',
            sentenceTargetId: 'Target: 2–3 kalimat + informasi tambahan',
          },
        },
      },
      {
        number: 4,
        numberLabelAr: 'السُّؤَالُ الرَّابِعُ',
        questionFemaleAr: 'مَاذَا تَفْعَلِينَ بَعْدَ الْعَوْدَةِ مِنَ الْمَدْرَسَةِ؟',
        questionMaleAr: 'مَاذَا تَفْعَلُ بَعْدَ الْعَوْدَةِ مِنَ الْمَدْرَسَةِ؟',
        translationId: 'Apa yang kamu lakukan setelah pulang dari sekolah?',
        guidanceByTier: {
          LOW: {
            instructionId: 'Sebutkan satu atau dua kegiatanmu setelah pulang sekolah.',
            sentenceTargetId: 'Target: 1 kalimat pendek',
            helperVocab: [
              { ar: 'أَسْتَرِيحُ', id: 'saya beristirahat' },
              { ar: 'أَتَنَاوَلُ الْغَدَاءَ', id: 'saya makan siang' },
              { ar: 'أُذَاكِرُ الدُّرُوسَ', id: 'saya mengulang pelajaran' },
            ],
            sampleAnswerFemaleAr: 'بَعْدَ الْعَوْدَةِ مِنَ الْمَدْرَسَةِ أَسْتَرِيحُ وَأُذَاكِرُ الدُّرُوسَ.',
            sampleAnswerMaleAr: 'بَعْدَ الْعَوْدَةِ مِنَ الْمَدْرَسَةِ أَسْتَرِيحُ وَأُذَاكِرُ الدُّرُوسَ.',
            sampleAnswerId: 'Setelah pulang dari sekolah saya beristirahat dan mengulang pelajaran.',
          },
          MIDDLE: {
            instructionId: 'Sebutkan kegiatanmu sepulang sekolah serta waktu istirahat atau belajarmu.',
            sentenceTargetId: 'Target: 1–2 kalimat',
            helperVocab: [
              { ar: 'بَعْدَ الْعَوْدَةِ', id: 'setelah pulang' },
              { ar: 'أُصَلِّي الظُّهْرَ', id: 'saya salat Zuhur' },
              { ar: 'أَعْمَلُ الْوَاجِبَ الْمَنْزِلِيَّ', id: 'saya mengerjakan PR' },
            ],
          },
          HIGH: {
            instructionId:
              'Ceritakan kegiatanmu mulai dari tiba di rumah, makan siang/salat, membantu orang tua, hingga mengulang pelajaran di sore atau malam hari.',
            sentenceTargetId: 'Target: 2–3 kalimat + informasi tambahan',
          },
        },
      },
    ],
  },
};

export function getStructuredKalamSet(darsNumber: number): StructuredKalamDarsSet {
  if (darsNumber === 2) return STRUCTURED_KALAM_SETS[2];
  if (darsNumber === 3) return STRUCTURED_KALAM_SETS[3];
  return STRUCTURED_KALAM_SETS[1];
}

export function getGenderedQuestionText(
  question: StructuredKalamDarsSet['questions'][number],
  gender: StudentGender
): string {
  return gender === 'male' ? question.questionMaleAr : question.questionFemaleAr;
}

export function getGenderedSampleAnswer(
  guidance: StructuredKalamDarsSet['questions'][number]['guidanceByTier'][AbilityTier],
  gender: StudentGender
): string | undefined {
  return gender === 'male' ? guidance.sampleAnswerMaleAr : guidance.sampleAnswerFemaleAr;
}
