import { DarsDefinition } from '../types/elkpd';

export const DARS_1: DarsDefinition = {
  darsNumber: 1,
  titleAr: 'التَّعَارُفُ',
  titleId: "At-Ta'aruf (Perkenalan)",
  subtitle: 'Sapaan, perkenalan nama, asal daerah, dan profesi di lingkungan MTs.',
  imageUrl: '/src/assets/images/dars1_taaruf_1795087183586.jpg',
  mahfudzat: {
    ar: 'مَنْ جَدَّ وَجَدَ',
    id: 'Barang siapa bersungguh-sungguh, pasti ia berhasil.',
    moral:
      'Kesungguhan dalam mempelajari bahasa Arab sejak awal perkenalan di kelas VII akan membuka pintu ilmu, persahabatan, dan keberhasilan belajar.',
  },
  tiers: {
    LOW: {
      objectivesPerMaharah: {
        istima:
          'Siswa mampu menyimak 5 audio perkenalan dasar berbahasa Arab murni tanpa teks, lalu memilih jawaban yang tepat (أ، ب، ج).',
        kalam:
          'Siswa mampu melakukan 1 percakapan interaktif sederhana berbahasa Arab Fusha bersama AI dengan bantuan kosakata dasar.',
        qiraah:
          'Siswa mampu membaca 1 teks perkenalan satu paragraf berharakat lengkap tanpa audio, lalu menjawab 5 soal pilihan ganda dan 3 soal mencocokkan gambar dengan mufradat.',
        kitabah:
          'Siswa mampu melengkapi 1 kata rumpang dan menulis 1–2 kalimat perkenalan sangat sederhana dengan bantuan kosakata.',
      },
      materiTitle: "Materi Dasar At-Ta'aruf (الْمُبْتَدَأُ وَالْخَبَرُ السَّهْلُ)",
      materiSummary:
        'Pada tingkat dasar, kita mengenal ungkapan sapaan pagi, menanyakan nama, serta memperkenalkan diri dan teman menggunakan kata tunjuk هَذَا (untuk laki-laki) dan هَذِهِ (untuk perempuan).',
      grammar: {
        title: 'Kaidah Inti: Kata Ganti & Kata Tunjuk Dasar',
        explanation:
          'Gunakan أَنَا (saya) diikuti nama atau status (طَالِبٌ untuk laki-laki / طَالِبَةٌ untuk perempuan). Gunakan هَذَا untuk menunjuk laki-laki dan هَذِهِ untuk perempuan.',
        examples: [
          {
            ar: 'أَنَا أَحْمَدُ، أَنَا طَالِبٌ فِي الصَّفِّ السَّابِعِ.',
            id: 'Saya Ahmad, saya siswa di kelas tujuh.',
          },
          {
            ar: 'هَذِهِ فَاطِمَةُ، هِيَ طَالِبَةٌ نَشِيطَةٌ.',
            id: 'Ini Fatimah, dia siswi yang rajin.',
          },
        ],
      },
      vocab: [
        { ar: 'السَّلَامُ عَلَيْكُمْ', translit: "As-salāmu 'alaikum", id: 'Semoga keselamatan atas kalian', iconKey: 'hand' },
        { ar: 'صَبَاحُ الْخَيْرِ', translit: 'Shabāhul-khair', id: 'Selamat pagi', iconKey: 'sun' },
        { ar: 'مَا اسْمُكَ؟', translit: 'Masmuka?', id: 'Siapa namamu? (lk)', iconKey: 'user' },
        { ar: 'اِسْمِي أَحْمَدُ', translit: 'Ismī Ahmad', id: 'Namaku Ahmad', iconKey: 'idcard' },
        { ar: 'طَالِبٌ', translit: 'Thālibun', id: 'Siswa (laki-laki)', iconKey: 'boy' },
        { ar: 'طَالِبَةٌ', translit: 'Thālibatun', id: 'Siswi (perempuan)', iconKey: 'girl' },
        { ar: 'مِنْ أَيْنَ أَنْتَ؟', translit: 'Min aina anta?', id: 'Dari mana kamu?', iconKey: 'map' },
        { ar: 'شُكْرًا', translit: 'Syukran', id: 'Terima kasih', iconKey: 'smile' },
      ],
      istima: {
        objectiveAr: 'أَنْ يَسْتَمِعَ الطَّالِبُ إِلَى الْجُمَلِ الْقَصِيرَةِ وَيَخْتَارَ الْإِجَابَةَ الْعَرَبِيَّةَ الصَّحِيحَةَ.',
        objectiveId:
          'Siswa mampu menyimak 5 audio perkenalan dasar secara penuh tanpa teks, lalu memilih jawaban berbahasa Arab yang tepat.',
        instruction:
          'Dengarkan audio dengan saksama pada setiap nomor (tanpa teks), lalu pilih jawaban أ، ب، atau ج yang sesuai.',
        questions: [
          {
            id: 'd1_l_i1',
            number: 1,
            audioTextAr: 'صَبَاحُ الْخَيْرِ يَا أَحْمَدُ. مَا التَّحِيَّةُ الَّتِي سَمِعْتَهَا فِي الصَّوْتِ؟',
            optionsAr: [
              { id: 'a', textAr: 'مَسَاءُ الْخَيْرِ', iconKey: 'sunset' },
              { id: 'b', textAr: 'صَبَاحُ الْخَيْرِ', iconKey: 'sun' },
              { id: 'c', textAr: 'إِلَى اللِّقَاءِ', iconKey: 'hand' },
            ],
            correctOptionId: 'b',
            explanationId: 'Audio mengucapkan sapaan pagi: صَبَاحُ الْخَيْرِ يَا أَحْمَدُ.',
          },
          {
            id: 'd1_l_i2',
            number: 2,
            audioTextAr: 'اِسْمِي حَسَنٌ، أَنَا طَالِبٌ فِي الصَّفِّ السَّابِعِ. مَا اسْمُ الطَّالِبِ؟',
            optionsAr: [
              { id: 'a', textAr: 'حَسَنٌ', iconKey: 'idcard' },
              { id: 'b', textAr: 'زَيْدٌ', iconKey: 'boy' },
              { id: 'c', textAr: 'طَارِقٌ', iconKey: 'user' },
            ],
            correctOptionId: 'a',
            explanationId: 'Audio menyebutkan: اِسْمِي حَسَنٌ (Namaku Hasan).',
          },
          {
            id: 'd1_l_i3',
            number: 3,
            audioTextAr: 'هَذِهِ فَاطِمَةُ، هِيَ طَالِبَةٌ نَشِيطَةٌ. مَنْ فَاطِمَةُ؟',
            optionsAr: [
              { id: 'a', textAr: 'مُدَرِّسٌ جَدِيدٌ', iconKey: 'teacher' },
              { id: 'b', textAr: 'حَارِسُ الْمَدْرَسَةِ', iconKey: 'shield' },
              { id: 'c', textAr: 'طَالِبَةٌ نَشِيطَةٌ', iconKey: 'girl' },
            ],
            correctOptionId: 'c',
            explanationId: 'Fatimah adalah siswi yang rajin (طَالِبَةٌ نَشِيطَةٌ).',
          },
          {
            id: 'd1_l_i4',
            number: 4,
            audioTextAr: 'أَنَا مِنْ سُورَابَايَا. مِنْ أَيْنَ الْمُتَكَلِّمُ؟',
            optionsAr: [
              { id: 'a', textAr: 'مِنْ جَاكَرْتَا', iconKey: 'building' },
              { id: 'b', textAr: 'مِنْ سُورَابَايَا', iconKey: 'map' },
              { id: 'c', textAr: 'مِنْ مَالَانْج', iconKey: 'compass' },
            ],
            correctOptionId: 'b',
            explanationId: 'Pembicara berasal dari Surabaya (مِنْ سُورَابَايَا).',
          },
          {
            id: 'd1_l_i5',
            number: 5,
            audioTextAr: 'هَذَا الأُسْتَاذُ تَوْفِيقٌ، هُوَ مُدَرِّسٌ. مَا مِهْنَةُ الأُسْتَاذِ تَوْفِيقٍ؟',
            optionsAr: [
              { id: 'a', textAr: 'مُدَرِّسٌ', iconKey: 'teacher' },
              { id: 'b', textAr: 'طَالِبٌ', iconKey: 'boy' },
              { id: 'c', textAr: 'طَبِيبٌ', iconKey: 'heart' },
            ],
            correctOptionId: 'a',
            explanationId: 'Ustadz Taufiq adalah seorang guru (مُدَرِّسٌ).',
          },
        ],
      },
      kalam: {
        objectiveAr: 'أَنْ يُجْرِيَ الطَّالِبُ مُحَادَثَةً تَفَاعُلِيَّةً بَسِيطَةً عَنِ التَّعَارُفِ مَعَ الْمُسَاعِدِ الذَّكِيِّ.',
        objectiveId:
          'Siswa mampu melakukan 1 percakapan interaktif sederhana (4 giliran) bersama AI mengenai salam, nama, kelas, dan asal daerah.',
        instruction:
          'Dengarkan sapaan pembuka dari AI dengan tombol Putar Audio, lalu balas memakai suara bahasa Arab yang jelas selama 4 giliran.',
        scenarioTitle: "Percakapan Interaktif At-Ta'aruf Dasar",
        themeAr: 'التَّعَارُفُ الْبَسِيطُ',
        themeId: 'Perkenalan Diri Dasar',
        openingAiPromptAr: 'السَّلَامُ عَلَيْكُمْ! مَا اسْمُكَ؟',
        openingAiPromptId: "Assalamu'alaikum! Siapa namamu?",
        topicContextForAi: 'Dars 1 At-Taaruf Dasar (LOW): salam, nama, kelas VII, tempat tinggal.',
        helperVocabAr: ['وَعَلَيْكُمُ السَّلَامُ', 'اِسْمِي', 'أَنَا طَالِبٌ', 'الصَّفُّ السَّابِعُ', 'أَنَا مِنْ'],
        samplePhrasesAr: [
          'وَعَلَيْكُمُ السَّلَامُ، اِسْمِي ...',
          'أَنَا فِي الصَّفِّ السَّابِعِ',
          'أَنَا مِنْ سِيدُوَارْجُو',
        ],
        maxStudentTurns: 4,
      },
      qiraah: {
        objectiveAr: 'أَنْ يَقْرَأَ الطَّالِبُ فِقْرَةً وَاحِدَةً قَصِيرَةً وَيُجِيبَ عَنْ خَمْسَةِ أَسْئِلَةٍ وَيُطَابِقَ ثَلَاثَ صُوَرٍ بِالْمُفْرَدَاتِ.',
        objectiveId:
          'Siswa mampu membaca 1 paragraf teks perkenalan secara mandiri tanpa audio, menjawab 5 soal pilihan ganda, dan mencocokkan 3 gambar dengan kosakata.',
        instruction:
          'Bacalah teks satu paragraf berikut secara mandiri, kemudian selesaikan 5 soal pilihan ganda dan 3 soal mencocokkan gambar.',
        passage: {
          id: 'd1_l_p1',
          titleAr: 'اِسْمِي حَسَنٌ',
          titleId: 'Namaku Hasan',
          paragraphAr:
            'السَّلَامُ عَلَيْكُمْ، اِسْمِي حَسَنٌ وَأَنَا طَالِبٌ فِي الصَّفِّ السَّابِعِ مِنْ مَدِينَةِ سِيدُوَارْجُو. هَذِهِ صَدِيقَتِي زَيْنَبُ، هِيَ طَالِبَةٌ نَشِيطَةٌ تَجْلِسُ مَعِي فِي الْفَصْلِ. وَهَذَا أُسْتَاذِي تَوْفِيقٌ، هُوَ مُدَرِّسُ اللُّغَةِ الْعَرَبِيَّةِ فِي مَدْرَسَتِنَا الْجَمِيلَةِ.',
        },
        mcqQuestions: [
          {
            id: 'd1_l_q1',
            number: 1,
            questionAr: 'مَا اسْمُ الطَّالِبِ فِي النَّصِّ؟',
            optionsAr: [
              { id: 'a', textAr: 'زَيْدٌ' },
              { id: 'b', textAr: 'حَسَنٌ' },
              { id: 'c', textAr: 'عُمَرُ' },
            ],
            correctOptionId: 'b',
            explanationId: 'Teks menyebutkan secara langsung: اِسْمِي حَسَنٌ.',
          },
          {
            id: 'd1_l_q2',
            number: 2,
            questionAr: 'فِي أَيِّ صَفٍّ يَدْرُسُ حَسَنٌ؟',
            optionsAr: [
              { id: 'a', textAr: 'الصَّفِّ السَّابِعِ' },
              { id: 'b', textAr: 'الصَّفِّ الثَّامِنِ' },
              { id: 'c', textAr: 'الصَّفِّ التَّاسِعِ' },
            ],
            correctOptionId: 'a',
            explanationId: 'Hasan belajar di kelas tujuh (فِي الصَّفِّ السَّابِعِ).',
          },
          {
            id: 'd1_l_q3',
            number: 3,
            questionAr: 'مِنْ أَيِّ مَدِينَةٍ حَسَنٌ؟',
            optionsAr: [
              { id: 'a', textAr: 'مِنْ مَالَانْج' },
              { id: 'b', textAr: 'مِنْ جَاكَرْتَا' },
              { id: 'c', textAr: 'مِنْ سِيدُوَارْجُو' },
            ],
            correctOptionId: 'c',
            explanationId: 'Hasan berasal dari kota Sidoarjo (مِنْ مَدِينَةِ سِيدُوَارْجُو).',
          },
          {
            id: 'd1_l_q4',
            number: 4,
            questionAr: 'مَا صِفَةُ زَيْنَبَ فِي النَّصِّ؟',
            optionsAr: [
              { id: 'a', textAr: 'طَالِبَةٌ نَشِيطَةٌ' },
              { id: 'b', textAr: 'مُدَرِّسَةٌ جَدِيدَةٌ' },
              { id: 'c', textAr: 'طَبِيبَةٌ مَاهِرَةٌ' },
            ],
            correctOptionId: 'a',
            explanationId: 'Zainab adalah siswi yang rajin (هِيَ طَالِبَةٌ نَشِيطَةٌ).',
          },
          {
            id: 'd1_l_q5',
            number: 5,
            questionAr: 'مَنْ هُوَ الأُسْتَاذُ تَوْفِيقٌ؟',
            optionsAr: [
              { id: 'a', textAr: 'طَبِيبُ الْمَدْرَسَةِ' },
              { id: 'b', textAr: 'مُدَرِّسُ اللُّغَةِ الْعَرَبِيَّةِ' },
              { id: 'c', textAr: 'حَارِسُ الْمَدْرَسَةِ' },
            ],
            correctOptionId: 'b',
            explanationId: 'Ustadz Taufiq adalah guru Bahasa Arab di madrasah mereka.',
          },
        ],
        imageMatchQuestions: [
          {
            id: 'd1_l_img1',
            number: 1,
            imageKey: 'student_boy',
            optionsAr: [
              { id: 'a', textAr: 'مُدَرِّسٌ' },
              { id: 'b', textAr: 'طَالِبٌ' },
              { id: 'c', textAr: 'طَبِيبٌ' },
            ],
            correctOptionId: 'b',
            explanationId: 'Gambar menunjukkan seorang siswa laki-laki (طَالِبٌ).',
          },
          {
            id: 'd1_l_img2',
            number: 2,
            imageKey: 'student_girl',
            optionsAr: [
              { id: 'a', textAr: 'طَالِبَةٌ' },
              { id: 'b', textAr: 'حَارِسٌ' },
              { id: 'c', textAr: 'بَيْتٌ' },
            ],
            correctOptionId: 'a',
            explanationId: 'Gambar menunjukkan seorang siswi perempuan (طَالِبَةٌ).',
          },
          {
            id: 'd1_l_img3',
            number: 3,
            imageKey: 'teacher',
            optionsAr: [
              { id: 'a', textAr: 'أُسْرَةٌ' },
              { id: 'b', textAr: 'طَالِبٌ' },
              { id: 'c', textAr: 'مُدَرِّسٌ' },
            ],
            correctOptionId: 'c',
            explanationId: 'Gambar menunjukkan seorang guru yang mengajar di papan tulis (مُدَرِّسٌ).',
          },
        ],
      },
      kitabah: {
        objectiveAr: 'أَنْ يَكْمِلَ الطَّالِبُ الْكَلِمَةَ النَّاقِصَةَ وَيَكْتُبَ جُمْلَةً بَسِيطَةً عَنِ التَّعَارُفِ.',
        objectiveId: 'Siswa mampu mengisi 1 kata rumpang dan menulis kalimat perkenalan sederhana dengan kosakata bantu.',
        instruction:
          'Kerjakan latihan menulis ringan di bawah ini menggunakan kosakata bantu dan papan ketik Arab.',
        tasks: [
          {
            id: 'd1_l_k1',
            mode: 'picture-guided',
            instruction: 'Isi 1 kata yang hilang untuk melengkapi kalimat perkenalan siswa kelas VII.',
            imageUrl: '/src/assets/images/dars1_taaruf_1795087183586.jpg',
            imageCaption: 'Siswa MTs saling berkenalan di kelas',
            blankPrompt: {
              beforeAr: 'اِسْمِي أَحْمَدُ، أَنَا',
              afterAr: 'فِي الصَّفِّ السَّابِعِ.',
              blankLabel: 'Ketik: طَالِبٌ',
            },
            helperVocabAr: ['طَالِبٌ', 'طَالِبَةٌ'],
            exampleAr: 'طَالِبٌ',
            expectedAnswersAr: ['طالب', 'طالبة', 'انا طالب', 'اسمي احمد انا طالب في الصف السابع'],
            rubricTopic: 'Mengisi kata rumpang status pelajar',
          },
          {
            id: 'd1_l_k2',
            mode: 'picture-guided',
            instruction: 'Salin atau tulis 1 kalimat perkenalan singkat tentang dirimu dengan bantuan kata berikut.',
            imageUrl: '/src/assets/images/hero_mts_students_1795087183303.jpg',
            imageCaption: 'Siswa MTs berangkat ke sekolah bersama teman',
            helperVocabAr: ['اِسْمِي', 'أَنَا مِنْ', 'سِيدُوَارْجُو', 'طَالِبٌ'],
            exampleAr: 'اِسْمِي حَسَنٌ، أَنَا مِنْ سِيدُوَارْجُو.',
            expectedAnswersAr: ['اسمي', 'انا من', 'انا طالب'],
            minSentencesHint: 'Cukup tulis 1 kalimat perkenalan yang jelas.',
            rubricTopic: 'Menulis 1 kalimat perkenalan sederhana',
          },
        ],
      },
      evaluasi: {
        istimaQuestions: [
          {
            id: 'd1_l_ev_i1',
            number: 1,
            audioPromptAr: 'صَبَاحُ الْخَيْرِ يَا تَلَامِيذُ. مَا الرَّدُّ الْمُنَاسِبُ لِهَذِهِ التَّحِيَّةِ؟',
            options: [
              { id: 'a', textAr: 'مَسَاءُ النُّورِ' },
              { id: 'b', textAr: 'صَبَاحُ النُّورِ' },
              { id: 'c', textAr: 'إِلَى اللِّقَاءِ' },
            ],
            correctAnswer: 'b',
            explanation: 'Sapaan صَبَاحُ الْخَيْرِ dijawab dengan صَبَاحُ النُّورِ.',
          },
          {
            id: 'd1_l_ev_i2',
            number: 2,
            audioPromptAr: 'اِسْمِي سَلْمَى، أَنَا مِنْ مَالَانْج. مِنْ أَيْنَ سَلْمَى؟',
            options: [
              { id: 'a', textAr: 'مِنْ مَالَانْج' },
              { id: 'b', textAr: 'مِنْ جَاكَرْتَا' },
              { id: 'c', textAr: 'مِنْ سُورَابَايَا' },
            ],
            correctAnswer: 'a',
            explanation: 'Salma menyebutkan أَنَا مِنْ مَالَانْج.',
          },
          {
            id: 'd1_l_ev_i3',
            number: 3,
            audioPromptAr: 'كَيْفَ حَالُكَ يَا زَيْدُ؟ بِخَيْرٍ وَالْحَمْدُ لِلَّهِ. كَيْفَ حَالُ زَيْدٍ؟',
            options: [
              { id: 'a', textAr: 'حَزِينٌ جِدًّا' },
              { id: 'b', textAr: 'مَرِيضٌ فِي الْبَيْتِ' },
              { id: 'c', textAr: 'بِخَيْرٍ وَالْحَمْدُ لِلَّهِ' },
            ],
            correctAnswer: 'c',
            explanation: 'Zaid menjawab بِخَيْرٍ وَالْحَمْدُ لِلَّهِ.',
          },
          {
            id: 'd1_l_ev_i4',
            number: 4,
            audioPromptAr: 'هَذَا أَحْمَدُ، هُوَ طَالِبٌ فِي الصَّفِّ السَّابِعِ. مَنْ هُوَ أَحْمَدُ؟',
            options: [
              { id: 'a', textAr: 'مُدَرِّسُ الرِّيَاضِيَّاتِ' },
              { id: 'b', textAr: 'طَالِبٌ فِي الصَّفِّ السَّابِعِ' },
              { id: 'c', textAr: 'حَارِسُ الْمَدْرَسَةِ' },
            ],
            correctAnswer: 'b',
            explanation: 'Ahmad adalah siswa kelas tujuh (طَالِبٌ فِي الصَّفِّ السَّابِعِ).',
          },
          {
            id: 'd1_l_ev_i5',
            number: 5,
            audioPromptAr: 'هَذِهِ عَائِشَةُ، هِيَ طَالِبَةٌ نَشِيطَةٌ. مَا صِفَةُ عَائِشَةَ؟',
            options: [
              { id: 'a', textAr: 'نَشِيطَةٌ' },
              { id: 'b', textAr: 'غَائِبَةٌ' },
              { id: 'c', textAr: 'مُسَافِرَةٌ' },
            ],
            correctAnswer: 'a',
            explanation: 'Audio menyebut هِيَ طَالِبَةٌ نَشِيطَةٌ (rajin).',
          },
          {
            id: 'd1_l_ev_i6',
            number: 6,
            audioPromptAr: 'هَذَا الأُسْتَاذُ مَحْمُودٌ، هُوَ مُدَرِّسُ اللُّغَةِ الْعَرَبِيَّةِ. مَا مِهْنَةُ الأُسْتَاذِ مَحْمُودٍ؟',
            options: [
              { id: 'a', textAr: 'طَالِبٌ جَدِيدٌ' },
              { id: 'b', textAr: 'طَبِيبٌ' },
              { id: 'c', textAr: 'مُدَرِّسُ اللُّغَةِ الْعَرَبِيَّةِ' },
            ],
            correctAnswer: 'c',
            explanation: 'Ustadz Mahmud adalah guru Bahasa Arab.',
          },
          {
            id: 'd1_l_ev_i7',
            number: 7,
            audioPromptAr: 'مَسَاءُ الْخَيْرِ يَا فَاطِمَةُ! مَسَاءُ النُّورِ يَا أُسْتَاذَةُ. مَتَى يَدُورُ هَذَا الْحِوَارُ؟',
            options: [
              { id: 'a', textAr: 'صَبَاحًا' },
              { id: 'b', textAr: 'مَسَاءً' },
              { id: 'c', textAr: 'لَيْلًا' },
            ],
            correctAnswer: 'b',
            explanation: 'Sapaan مَسَاءُ الْخَيْرِ digunakan pada waktu sore (مَسَاءً).',
          },
          {
            id: 'd1_l_ev_i8',
            number: 8,
            audioPromptAr: 'أَسْكُنُ فِي سِيدُوَارْجُو قَرِيبًا مِنَ الْمَدْرَسَةِ. أَيْنَ يَسْكُنُ الْمُتَكَلِّمُ؟',
            options: [
              { id: 'a', textAr: 'فِي سِيدُوَارْجُو' },
              { id: 'b', textAr: 'فِي بَانْدُونْج' },
              { id: 'c', textAr: 'فِي مَكَّةَ' },
            ],
            correctAnswer: 'a',
            explanation: 'Pembicara tinggal di Sidoarjo dekat sekolah.',
          },
          {
            id: 'd1_l_ev_i9',
            number: 9,
            audioPromptAr: 'مَا اسْمُكِ يَا أُخْتِي؟ اِسْمِي خَدِيجَةُ. مَا اسْمُ الْأُخْتِ فِي الصَّوْتِ؟',
            options: [
              { id: 'a', textAr: 'حَلِيمَةُ' },
              { id: 'b', textAr: 'نَادِيَةُ' },
              { id: 'c', textAr: 'خَدِيجَةُ' },
            ],
            correctAnswer: 'c',
            explanation: 'Ia menjawab اِسْمِي خَدِيجَةُ.',
          },
          {
            id: 'd1_l_ev_i10',
            number: 10,
            audioPromptAr: 'السَّلَامُ عَلَيْكُمْ يَا صَدِيقِي. مَا جَوَابُ السَّلَامِ الصَّحِيحُ؟',
            options: [
              { id: 'a', textAr: 'مَا اسْمُكَ؟' },
              { id: 'b', textAr: 'وَعَلَيْكُمُ السَّلَامُ' },
              { id: 'c', textAr: 'شُكْرًا جَزِيلًا' },
            ],
            correctAnswer: 'b',
            explanation: 'Salam السَّلَامُ عَلَيْكُمْ dijawab dengan وَعَلَيْكُمُ السَّلَامُ.',
          },
        ],
        qiraah: {
          objectiveAr: 'أَنْ يَقْرَأَ الطَّالِبُ فِقْرَةً وَاحِدَةً وَيُجِيبَ عَنْ خَمْسَةِ أَسْئِلَةٍ وَيُطَابِقَ ثَلَاثَ صُوَرٍ.',
          objectiveId: 'Bacalah 1 paragraf evaluasi berikut secara mandiri tanpa audio, lalu kerjakan 5 soal pilihan ganda dan 3 soal mencocokkan gambar.',
          instruction: 'Baca teks dengan teliti, kemudian jawab 5 soal pilihan ganda dan 3 soal gambar.',
          passage: {
            id: 'd1_l_ev_p1',
            titleAr: 'إِبْرَاهِيمُ وَأُسْرَتُهُ',
            titleId: 'Ibrahim dan Keluarganya',
            paragraphAr:
              'صَبَاحُ الْخَيْرِ، أَنَا إِبْرَاهِيمُ وَأَنَا طَالِبٌ جَدِيدٌ فِي الصَّفِّ السَّابِعِ. جِئْتُ مِنْ مَدِينَةِ سِيدُوَارْجُو وَأَسْكُنُ فِي بَيْتٍ جَمِيلٍ مَعَ أُسْرَتِي. أَبِي مُدَرِّسٌ وَأُمِّي طَبِيبَةٌ، وَأَنَا سَعِيدٌ جِدًّا فِي هَذِهِ الْمَدْرَسَةِ.',
          },
          mcqQuestions: [
            {
              id: 'd1_l_ev_q1',
              number: 1,
              questionAr: 'مَنْ هُوَ إِبْرَاهِيمُ؟',
              optionsAr: [
                { id: 'a', textAr: 'مُدِيرُ الْمَدْرَسَةِ' },
                { id: 'b', textAr: 'طَالِبٌ جَدِيدٌ فِي الصَّفِّ السَّابِعِ' },
                { id: 'c', textAr: 'حَارِسُ الْمَدْرَسَةِ' },
              ],
              correctOptionId: 'b',
              explanationId: 'Ibrahim adalah siswa baru di kelas tujuh.',
            },
            {
              id: 'd1_l_ev_q2',
              number: 2,
              questionAr: 'مِنْ أَيْنَ جَاءَ إِبْرَاهِيمُ؟',
              optionsAr: [
                { id: 'a', textAr: 'مِنْ سِيدُوَارْجُو' },
                { id: 'b', textAr: 'مِنْ جَاكَرْتَا' },
                { id: 'c', textAr: 'مِنْ مَالَانْج' },
              ],
              correctOptionId: 'a',
              explanationId: 'Teks menyebutkan جِئْتُ مِنْ مَدِينَةِ سِيدُوَارْجُو.',
            },
            {
              id: 'd1_l_ev_q3',
              number: 3,
              questionAr: 'مَا مِهْنَةُ أَبِي إِبْرَاهِيمَ؟',
              optionsAr: [
                { id: 'a', textAr: 'طَبِيبٌ' },
                { id: 'b', textAr: 'حَارِسٌ' },
                { id: 'c', textAr: 'مُدَرِّسٌ' },
              ],
              correctOptionId: 'c',
              explanationId: 'Ayah Ibrahim bekerja sebagai guru (أَبِي مُدَرِّسٌ).',
            },
            {
              id: 'd1_l_ev_q4',
              number: 4,
              questionAr: 'مَا مِهْنَةُ أُمِّ إِبْرَاهِيمَ؟',
              optionsAr: [
                { id: 'a', textAr: 'طَبِيبَةٌ' },
                { id: 'b', textAr: 'أَمِينَةُ الْمَكْتَبَةِ' },
                { id: 'c', textAr: 'طَالِبَةٌ' },
              ],
              correctOptionId: 'a',
              explanationId: 'Ibu Ibrahim seorang dokter (وَأُمِّي طَبِيبَةٌ).',
            },
            {
              id: 'd1_l_ev_q5',
              number: 5,
              questionAr: 'كَيْفَ شُعُورُ إِبْرَاهِيمَ فِي الْمَدْرَسَةِ؟',
              optionsAr: [
                { id: 'a', textAr: 'حَزِينٌ' },
                { id: 'b', textAr: 'سَعِيدٌ جِدًّا' },
                { id: 'c', textAr: 'مَرِيضٌ' },
              ],
              correctOptionId: 'b',
              explanationId: 'Teks menyatakan أَنَا سَعِيدٌ جِدًّا فِي هَذِهِ الْمَدْرَسَةِ.',
            },
          ],
          imageMatchQuestions: [
            {
              id: 'd1_l_ev_img1',
              number: 1,
              imageKey: 'doctor',
              optionsAr: [
                { id: 'a', textAr: 'مُدَرِّسٌ' },
                { id: 'b', textAr: 'حَارِسٌ' },
                { id: 'c', textAr: 'طَبِيبَةٌ' },
              ],
              correctOptionId: 'c',
              explanationId: 'Gambar menunjukkan seorang dokter dengan stetoskop (طَبِيبَةٌ).',
            },
            {
              id: 'd1_l_ev_img2',
              number: 2,
              imageKey: 'family',
              optionsAr: [
                { id: 'a', textAr: 'أُسْرَةٌ' },
                { id: 'b', textAr: 'مَدْرَسَةٌ' },
                { id: 'c', textAr: 'قِصَّةٌ' },
              ],
              correctOptionId: 'a',
              explanationId: 'Gambar menunjukkan keluarga bahagia: ayah, ibu, dan anak (أُسْرَةٌ).',
            },
            {
              id: 'd1_l_ev_img3',
              number: 3,
              imageKey: 'house',
              optionsAr: [
                { id: 'a', textAr: 'مَدْرَسَةٌ' },
                { id: 'b', textAr: 'بَيْتٌ' },
                { id: 'c', textAr: 'صَدِيقٌ' },
              ],
              correctOptionId: 'b',
              explanationId: 'Gambar menunjukkan rumah tempat tinggal (بَيْتٌ).',
            },
          ],
        },
        kalam: {
          titleAr: 'الْمُحَادَثَةُ التَّفَاعُلِيَّةُ (التَّقْيِيمُ)',
          titleId: 'Evaluasi Percakapan Interaktif AI (4 Putaran)',
          themeAr: 'التَّعَارُفُ الْبَسِيطُ',
          themeId: 'Evaluasi Perkenalan Dasar',
          instruction:
            'Jawab 4 pertanyaan AI secara lisan dengan suara bahasa Arab yang jelas dan pelan.',
          openingAiPromptAr: 'السَّلَامُ عَلَيْكُمْ! مَا اسْمُكَ؟',
          openingAiPromptId: "Assalamu'alaikum! Siapa namamu?",
          topicContextForAi: 'Evaluasi Dars 1 At-Taaruf Dasar (LOW).',
          helperVocabAr: ['وَعَلَيْكُمُ السَّلَامُ', 'اِسْمِي', 'أَنَا مِنْ', 'طَالِبٌ'],
          samplePhrasesAr: ['وَعَلَيْكُمُ السَّلَامُ، اِسْمِي ...', 'أَنَا مِنْ سِيدُوَارْجُو'],
          maxTurns: 4,
        },
        kitabahTasks: [
          {
            id: 'd1_l_ev_kit1',
            mode: 'picture-guided',
            instruction: 'Lengkapi 1 kata yang tepat pada kalimat perkenalan diri berikut.',
            blankPrompt: {
              beforeAr: 'السَّلَامُ عَلَيْكُمْ، اِسْمِي',
              afterAr: 'وَأَنَا مِنْ سِيدُوَارْجُو.',
              blankLabel: 'Isi namamu dengan huruf Arab',
            },
            helperVocabAr: ['أَحْمَدُ', 'فَاطِمَةُ'],
            exampleAr: 'أَحْمَدُ',
            expectedAnswersAr: ['احمد', 'فاطمة', 'حسن', 'زينب'],
            rubricTopic: 'Melengkapi nama dalam kalimat perkenalan',
          },
          {
            id: 'd1_l_ev_kit2',
            mode: 'picture-guided',
            instruction: 'Tuliskan 1 kalimat perkenalan sederhana tentang dirimu atau temanmu.',
            helperVocabAr: ['أَنَا طَالِبٌ', 'هَذَا صَدِيقِي', 'نَشِيطٌ'],
            exampleAr: 'أَنَا طَالِبٌ فِي الصَّفِّ السَّابِعِ.',
            minSentencesHint: 'Cukup 1–2 kalimat sederhana.',
            rubricTopic: 'Menulis kalimat perkenalan dasar',
          },
        ],
      },
    },

    MIDDLE: {
      objectivesPerMaharah: {
        istima:
          'Siswa mampu menyimak 5 audio perkenalan, tempat tinggal, dan profesi tanpa teks lalu memilih jawaban berbahasa Arab murni (أ، ب، ج).',
        kalam:
          'Siswa mampu melakukan 1 percakapan interaktif 4 giliran bersama AI dengan jawaban lisan yang runtut.',
        qiraah:
          'Siswa mampu membaca 1 teks menengah satu paragraf tanpa audio, menjawab 5 soal pilihan ganda pemahaman, dan mencocokkan 3 gambar dengan kosakata.',
        kitabah:
          'Siswa mampu menyusun dan menulis 2–3 kalimat kontekstual bertema perkenalan diri dan warga madrasah.',
      },
      materiTitle: "Materi Menengah At-Ta'aruf (الضَّمَائِرُ وَأَسْمَاءُ الإِشَارَةِ)",
      materiSummary:
        'Pada tingkat menengah, kita memperluas dialog perkenalan dengan menanyakan profesi warga madrasah (مُدَرِّسٌ، مُدِيرُ الْمَدْرَسَةِ، مُوَظَّفٌ) serta penggunaan dhamir munfashil (هُوَ، هِيَ، أَنْتَ، أَنْتِ، أَنَا).',
      grammar: {
        title: 'Kaidah Inti: Dhamir Munfashil & Kalimat Tanya هَلْ / مَنْ',
        explanation:
          'Gunakan مَنْ (siapa) untuk menanyakan orang, هَلْ (apakah) yang dijawab نَعَمْ atau لَا, dan sesuaikan jenis kata (mudzakkar/muannats) dengan dhamirnya.',
        examples: [
          {
            ar: 'مَنْ هَذَا؟ هَذَا الأُسْتَاذُ طَارِقٌ، هُوَ مُدِيرُ الْمَدْرَسَةِ.',
            id: 'Siapa ini? Ini Ustadz Thariq, beliau kepala madrasah.',
          },
          {
            ar: 'هَلْ أَنْتِ مِنْ مَدِينَةِ مَالَانْج؟ نَعَمْ، أَنَا مِنْ مَالَانْج.',
            id: 'Apakah kamu (pr) dari kota Malang? Ya, saya dari Malang.',
          },
        ],
      },
      vocab: [
        { ar: 'مُدَرِّسٌ', translit: 'Mudarrisun', id: 'Guru (laki-laki)', iconKey: 'teacher' },
        { ar: 'مُدَرِّسَةٌ', translit: 'Mudarrisatun', id: 'Guru (perempuan)', iconKey: 'teacher' },
        { ar: 'مُدِيرُ الْمَدْرَسَةِ', translit: 'Mudīrul-madrasah', id: 'Kepala Sekolah', iconKey: 'award' },
        { ar: 'صَدِيقِي', translit: 'Shadīqī', id: 'Temanku (laki-laki)', iconKey: 'users' },
        { ar: 'صَدِيقَتِي', translit: 'Shadīqatī', id: 'Temanku (perempuan)', iconKey: 'users' },
        { ar: 'أَسْكُنُ فِي', translit: 'Askunu fī', id: 'Saya tinggal di', iconKey: 'home' },
        { ar: 'الْمَدْرَسَةُ الْمُتَوَسِّطَةُ', translit: 'Al-Madrasah Al-Mutawassithah', id: 'Madrasah Tsanawiyah (MTs)', iconKey: 'school' },
        { ar: 'مَسَاءُ الْخَيْرِ', translit: 'Masāul-khair', id: 'Selamat sore', iconKey: 'sunset' },
      ],
      istima: {
        objectiveAr: 'أَنْ يَسْتَوْعِبَ الطَّالِبُ مَعْلُومَاتِ التَّعَارُفِ وَالْمِهَنِ مِنَ النَّصِّ الْمَسْمُوعِ.',
        objectiveId: 'Siswa mampu menangkap informasi identitas, tempat tinggal, dan profesi dari 5 audio berbahasa Arab murni tanpa teks.',
        instruction:
          'Putar audio pada setiap nomor (tanpa teks), simak pertanyaannya, lalu pilih jawaban أ، ب، atau ج yang tepat.',
        questions: [
          {
            id: 'd1_m_i1',
            number: 1,
            audioTextAr: 'اِسْمِي رَيْحَانُ، أَسْكُنُ فِي شَارِعِ سُودِيرْمَان رَقْمَ خَمْسَةٍ. أَيْنَ يَسْكُنُ رَيْحَانُ؟',
            optionsAr: [
              { id: 'a', textAr: 'فِي قَرْيَةٍ بَعِيدَةٍ عَنِ الْمَدِينَةِ' },
              { id: 'b', textAr: 'أَمَامَ مَحَطَّةِ الْقِطَارِ' },
              { id: 'c', textAr: 'فِي شَارِعِ سُودِيرْمَان رَقْمَ خَمْسَةٍ' },
            ],
            correctOptionId: 'c',
            explanationId: 'Raihan tinggal di Jalan Sudirman nomor 5.',
          },
          {
            id: 'd1_m_i2',
            number: 2,
            audioTextAr: 'تِلْكَ الأُسْتَاذَةُ نَادِيَةُ، هِيَ مُدَرِّسَةُ اللُّغَةِ الْعَرَبِيَّةِ فِي الصَّفِّ السَّابِعِ. مَا مِهْنَةُ الأُسْتَاذَةِ نَادِيَةَ؟',
            optionsAr: [
              { id: 'a', textAr: 'مُدَرِّسَةُ اللُّغَةِ الْعَرَبِيَّةِ' },
              { id: 'b', textAr: 'مُدِيرَةُ الْمَدْرَسَةِ' },
              { id: 'c', textAr: 'طَالِبَةٌ جَدِيدَةٌ' },
            ],
            correctOptionId: 'a',
            explanationId: 'Ustadzah Nadia adalah guru Bahasa Arab kelas VII.',
          },
          {
            id: 'd1_m_i3',
            number: 3,
            audioTextAr: 'هَلْ أَنْتَ مِنْ جَاكَرْتَا يَا عُمَرُ؟ لَا، أَنَا مِنْ سِيدُوَارْجُو. مِنْ أَيْنَ عُمَرُ؟',
            optionsAr: [
              { id: 'a', textAr: 'مِنْ جَاكَرْتَا' },
              { id: 'b', textAr: 'مِنْ سِيدُوَارْجُو' },
              { id: 'c', textAr: 'مِنْ بَانْدُونْج' },
            ],
            correctOptionId: 'b',
            explanationId: 'Umar menjawab tidak dari Jakarta, melainkan dari Sidoarjo.',
          },
          {
            id: 'd1_m_i4',
            number: 4,
            audioTextAr: 'هَذَا الأُسْتَاذُ طَارِقٌ، هُوَ مُدِيرُ الْمَدْرَسَةِ الْمُتَوَسِّطَةِ. مَنْ هُوَ الأُسْتَاذُ طَارِقٌ؟',
            optionsAr: [
              { id: 'a', textAr: 'مُدِيرُ الْمَدْرَسَةِ' },
              { id: 'b', textAr: 'أَمِينُ الْمَكْتَبَةِ' },
              { id: 'c', textAr: 'طَبِيبُ الْمَدْرَسَةِ' },
            ],
            correctOptionId: 'a',
            explanationId: 'Ustadz Thariq adalah kepala madrasah (مُدِيرُ الْمَدْرَسَةِ).',
          },
          {
            id: 'd1_m_i5',
            number: 5,
            audioTextAr: 'صَدِيقِي سَلْمَانُ يُحِبُّ قِرَاءَةَ الْقِصَصِ الْعَرَبِيَّةِ فِي الْمَكْتَبَةِ. مَا هِوَايَةُ سَلْمَانَ؟',
            optionsAr: [
              { id: 'a', textAr: 'لَعِبُ كُرَةِ الْقَدَمِ' },
              { id: 'b', textAr: 'الرَّسْمُ فِي الْفَصْلِ' },
              { id: 'c', textAr: 'قِرَاءَةُ الْقِصَصِ الْعَرَبِيَّةِ' },
            ],
            correctOptionId: 'c',
            explanationId: 'Salman gemar membaca kisah berbahasa Arab.',
          },
        ],
      },
      kalam: {
        objectiveAr: 'أَنْ يَتَحَاوَرَ الطَّالِبُ مَعَ الْمُسَاعِدِ الذَّكِيِّ حَوْلَ التَّعَارُفِ وَالْأُسْرَةِ وَالْمَدْرَسَةِ.',
        objectiveId:
          'Siswa mampu melakukan 1 percakapan interaktif 4 giliran bersama AI tentang identitas, keluarga, dan hobi dengan kalimat yang lebih lengkap.',
        instruction:
          'Putar pertanyaan AI, lalu rekam jawaban berbahasa Arab dengan struktur kalimat yang baik dan jelas selama 4 giliran.',
        scenarioTitle: "Percakapan Interaktif At-Ta'aruf Menengah",
        themeAr: 'التَّعَارُفُ وَالْأُسْرَةُ',
        themeId: 'Perkenalan Diri & Keluarga',
        openingAiPromptAr: 'مَرْحَبًا! مَا اسْمُكَ، وَمِنْ أَيْنَ أَنْتَ؟',
        openingAiPromptId: 'Halo! Siapa namamu, dan dari mana asalmu?',
        topicContextForAi: 'Dars 1 At-Taaruf Menengah (MIDDLE): identitas lengkap, alamat, hobi, anggota keluarga.',
        helperVocabAr: ['أَسْكُنُ فِي', 'هِوَايَتِي', 'أَبِي', 'أُمِّي', 'مُدَرِّسٌ'],
        samplePhrasesAr: [],
        maxStudentTurns: 4,
      },
      qiraah: {
        objectiveAr: 'أَنْ يَقْرَأَ الطَّالِبُ فِقْرَةً مُتَوَسِّطَةً وَيُجِيبَ عَنْ خَمْسَةِ أَسْئِلَةٍ وَيُطَابِقَ ثَلَاثَ صُوَرٍ.',
        objectiveId:
          'Siswa mampu membaca 1 paragraf menengah tanpa audio, menjawab 5 soal pilihan ganda, dan mencocokkan 3 gambar dengan mufradat.',
        instruction: 'Bacalah teks satu paragraf berikut dengan cermat, lalu selesaikan 5 soal pilihan ganda dan 3 soal mencocokkan gambar.',
        passage: {
          id: 'd1_m_p1',
          titleAr: 'صَدِيقَتِي رَحْمَةُ وَمَدْرَسَتُنَا',
          titleId: 'Temanku Rahmah dan Madrasah Kami',
          paragraphAr:
            'اِسْمِي سَلْمَى، أَدْرُسُ فِي الصَّفِّ السَّابِعِ بِالْمَدْرَسَةِ الْمُتَوَسِّطَةِ وَأَسْكُنُ فِي سِيدُوَارْجُو مَعَ أَبِي وَأُمِّي. هَذِهِ صَدِيقَتِي رَحْمَةُ، هِيَ مِنْ مَدِينَةِ مَالَانْج وَلَكِنَّهَا تَسْكُنُ الآنَ قَرِيبًا مِنَ الْمَدْرَسَةِ وَتَمْشِي إِلَيْهَا كُلَّ صَبَاحٍ. وَذَلِكَ الأُسْتَاذُ طَارِقٌ، هُوَ مُدِيرُ الْمَدْرَسَةِ النَّشِيطُ الَّذِي يُحِبُّ النِّظَامَ وَيُشَجِّعُ الطُّلَّابَ عَلَى التَّعَلُّمِ.',
        },
        mcqQuestions: [
          {
            id: 'd1_m_q1',
            number: 1,
            questionAr: 'مِنْ أَيْنَ رَحْمَةُ؟',
            optionsAr: [
              { id: 'a', textAr: 'مِنْ سُورَابَايَا' },
              { id: 'b', textAr: 'مِنْ جَاكَرْتَا' },
              { id: 'c', textAr: 'مِنْ مَالَانْج' },
            ],
            correctOptionId: 'c',
            explanationId: 'Teks menyebutkan هِيَ مِنْ مَدِينَةِ مَالَانْج.',
          },
          {
            id: 'd1_m_q2',
            number: 2,
            questionAr: 'فِي أَيِّ صَفٍّ تَدْرُسُ سَلْمَى؟',
            optionsAr: [
              { id: 'a', textAr: 'الصَّفِّ السَّابِعِ' },
              { id: 'b', textAr: 'الصَّفِّ الثَّامِنِ' },
              { id: 'c', textAr: 'الصَّفِّ التَّاسِعِ' },
            ],
            correctOptionId: 'a',
            explanationId: 'Salma belajar di kelas tujuh (فِي الصَّفِّ السَّابِعِ).',
          },
          {
            id: 'd1_m_q3',
            number: 3,
            questionAr: 'كَيْفَ تَذْهَبُ رَحْمَةُ إِلَى الْمَدْرَسَةِ كُلَّ صَبَاحٍ؟',
            optionsAr: [
              { id: 'a', textAr: 'تَرْكَبُ الْقِطَارَ' },
              { id: 'b', textAr: 'تَمْشِي إِلَيْهَا عَلَى الْأَقْدَامِ' },
              { id: 'c', textAr: 'تَرْكَبُ السَّيَّارَةَ' },
            ],
            correctOptionId: 'b',
            explanationId: 'Rahmah tinggal dekat sekolah dan berjalan kaki setiap pagi (وَتَمْشِي إِلَيْهَا كُلَّ صَبَاحٍ).',
          },
          {
            id: 'd1_m_q4',
            number: 4,
            questionAr: 'أَكْمِلِ الْجُمْلَةَ حَسَبَ النَّصِّ: الأُسْتَاذُ طَارِقٌ هُوَ ....',
            optionsAr: [
              { id: 'a', textAr: 'مُدَرِّسُ الرِّيَاضِيَّاتِ' },
              { id: 'b', textAr: 'طَالِبٌ جَدِيدٌ' },
              { id: 'c', textAr: 'مُدِيرُ الْمَدْرَسَةِ النَّشِيطُ' },
            ],
            correctOptionId: 'c',
            explanationId: 'Teks menyatakan هُوَ مُدِيرُ الْمَدْرَسَةِ النَّشِيطُ.',
          },
          {
            id: 'd1_m_q5',
            number: 5,
            questionAr: 'أَيُّ عِبَارَةٍ صَحِيحَةٌ حَسَبَ النَّصِّ؟',
            optionsAr: [
              { id: 'a', textAr: 'سَلْمَى تَسْكُنُ فِي سِيدُوَارْجُو مَعَ أَبِيهَا وَأُمِّهَا' },
              { id: 'b', textAr: 'رَحْمَةُ تَسْكُنُ بَعِيدًا عَنِ الْمَدْرَسَةِ' },
              { id: 'c', textAr: 'الأُسْتَاذُ طَارِقٌ يَسْكُنُ فِي مَالَانْج' },
            ],
            correctOptionId: 'a',
            explanationId: 'Salma tinggal di Sidoarjo bersama ayah dan ibunya.',
          },
        ],
        imageMatchQuestions: [
          {
            id: 'd1_m_img1',
            number: 1,
            imageKey: 'school_building',
            optionsAr: [
              { id: 'a', textAr: 'الْمَدْرَسَةُ' },
              { id: 'b', textAr: 'الْبَيْتُ' },
              { id: 'c', textAr: 'الْقِصَّةُ' },
            ],
            correctOptionId: 'a',
            explanationId: 'Gambar menunjukkan gedung sekolah/madrasah (الْمَدْرَسَةُ).',
          },
          {
            id: 'd1_m_img2',
            number: 2,
            imageKey: 'principal',
            optionsAr: [
              { id: 'a', textAr: 'طَالِبٌ' },
              { id: 'b', textAr: 'مُدِيرُ الْمَدْرَسَةِ' },
              { id: 'c', textAr: 'حَارِسُ الْمَدْرَسَةِ' },
            ],
            correctOptionId: 'b',
            explanationId: 'Gambar menunjukkan kepala sekolah di ruang kerjanya (مُدِيرُ الْمَدْرَسَةِ).',
          },
          {
            id: 'd1_m_img3',
            number: 3,
            imageKey: 'friends',
            optionsAr: [
              { id: 'a', textAr: 'طَبِيبٌ' },
              { id: 'b', textAr: 'مُدَرِّسٌ' },
              { id: 'c', textAr: 'الأَصْدِقَاءُ' },
            ],
            correctOptionId: 'c',
            explanationId: 'Gambar menunjukkan teman-teman pelajar yang akrab (الأَصْدِقَاءُ).',
          },
        ],
      },
      kitabah: {
        objectiveAr: 'أَنْ يَكْتُبَ الطَّالِبُ جُمْلَتَيْنِ إِلَى ثَلَاثِ جُمَلٍ مُفِيدَةٍ عَنِ التَّعَارُفِ.',
        objectiveId: 'Siswa mampu menyusun 2–3 kalimat kontekstual tentang perkenalan diri dan warga sekolah.',
        instruction: 'Kerjakan tugas menulis ringan berikut menggunakan huruf jar dan dhamir yang sesuai.',
        tasks: [
          {
            id: 'd1_m_k1',
            mode: 'stimulus-compose',
            instruction: 'Susunlah 2 kalimat perkenalan diri (nama, kelas, dan tempat tinggal) dalam bahasa Arab.',
            helperVocabAr: ['اِسْمِي', 'أَدْرُسُ فِي', 'أَسْكُنُ فِي', 'سِيدُوَارْجُو'],
            structureHint: 'Contoh pola: اِسْمِي ... وَأَدْرُسُ فِي الصَّفِّ السَّابِعِ. أَسْكُنُ فِي ...',
            exampleAr: 'اِسْمِي رَيْحَانُ وَأَدْرُسُ فِي الصَّفِّ السَّابِعِ. أَسْكُنُ فِي سِيدُوَارْجُو.',
            rubricTopic: 'Menulis 2 kalimat perkenalan lengkap',
          },
          {
            id: 'd1_m_k2',
            mode: 'stimulus-compose',
            instruction: 'Tuliskan 2–3 kalimat tentang seorang guru atau temanmu di madrasah.',
            helperVocabAr: ['هَذَا الأُسْتَاذُ', 'هَذِهِ صَدِيقَتِي', 'مُدَرِّسٌ', 'نَشِيطَةٌ'],
            structureHint: 'Perhatikan kesesuaian mudzakkar (هُوَ) dan muannats (هِيَ).',
            exampleAr: 'هَذَا الأُسْتَاذُ تَوْفِيقٌ. هُوَ مُدَرِّسُ اللُّغَةِ الْعَرَبِيَّةِ. هُوَ مُدَرِّسٌ نَشِيطٌ.',
            minSentencesHint: 'Tulis 2–3 kalimat sederhana yang jelas.',
            rubricTopic: 'Menulis 2–3 kalimat tentang warga madrasah',
          },
        ],
      },
      evaluasi: {
        istimaQuestions: [
          {
            id: 'd1_m_ev_i1',
            number: 1,
            audioPromptAr: 'أَسْكُنُ فِي سِيدُوَارْجُو مَعَ أَبِي وَأُمِّي. مَعَ مَنْ يَسْكُنُ الْمُتَكَلِّمُ؟',
            options: [
              { id: 'a', textAr: 'مَعَ عَمِّهِ' },
              { id: 'b', textAr: 'مَعَ أَبِيهِ وَأُمِّهِ' },
              { id: 'c', textAr: 'وَحْدَهُ' },
            ],
            correctAnswer: 'b',
            explanation: 'Pembicara tinggal bersama ayah dan ibunya.',
          },
          {
            id: 'd1_m_ev_i2',
            number: 2,
            audioPromptAr: 'هَذَا خَالِي الأُسْتَاذُ حَسَنٌ، يُدَرِّسُ الرِّيَاضِيَّاتِ. مَاذَا يُدَرِّسُ الأُسْتَاذُ حَسَنٌ؟',
            options: [
              { id: 'a', textAr: 'التَّارِيخَ' },
              { id: 'b', textAr: 'اللُّغَةَ الْعَرَبِيَّةَ' },
              { id: 'c', textAr: 'الرِّيَاضِيَّاتِ' },
            ],
            correctAnswer: 'c',
            explanation: 'Ustadz Hasan mengajar Matematika (الرِّيَاضِيَّاتِ).',
          },
          {
            id: 'd1_m_ev_i3',
            number: 3,
            audioPromptAr: 'مَسَاءُ الْخَيْرِ يَا زَمِيلَتِي نَادِيَةُ. مَا الرَّدُّ الصَّحِيحُ لِهَذِهِ التَّحِيَّةِ؟',
            options: [
              { id: 'a', textAr: 'مَسَاءُ النُّورِ' },
              { id: 'b', textAr: 'صَبَاحُ النُّورِ' },
              { id: 'c', textAr: 'أَهْلًا وَسَهْلًا' },
            ],
            correctAnswer: 'a',
            explanation: 'Sapaan مَسَاءُ الْخَيْرِ dijawab dengan مَسَاءُ النُّورِ.',
          },
          {
            id: 'd1_m_ev_i4',
            number: 4,
            audioPromptAr: 'فُرْصَةٌ سَعِيدَةٌ يَا أُخْتِي. مَا الرَّدُّ الْمُنَاسِبُ لِهَذِهِ الْعِبَارَةِ؟',
            options: [
              { id: 'a', textAr: 'مَا اسْمُ مَدِينَتِكِ؟' },
              { id: 'b', textAr: 'وَأَنَا أَسْعَدُ بِمَعْرِفَتِكِ' },
              { id: 'c', textAr: 'صَبَاحُ الْخَيْرِ' },
            ],
            correctAnswer: 'b',
            explanation: 'Ungkapan senang berkenalan dibalas وَأَنَا أَسْعَدُ بِمَعْرِفَتِكِ.',
          },
          {
            id: 'd1_m_ev_i5',
            number: 5,
            audioPromptAr: 'أَبِي مُهَنْدِسٌ وَأُمِّي مُدَرِّسَةٌ فِي الْمَدْرَسَةِ الْمُتَوَسِّطَةِ. مَا مِهْنَةُ الْأَبِ فِي الصَّوْتِ؟',
            options: [
              { id: 'a', textAr: 'طَبِيبٌ' },
              { id: 'b', textAr: 'حَارِسٌ' },
              { id: 'c', textAr: 'مُهَنْدِسٌ' },
            ],
            correctAnswer: 'c',
            explanation: 'Ayahnya adalah seorang insinyur (مُهَنْدِسٌ).',
          },
          {
            id: 'd1_m_ev_i6',
            number: 6,
            audioPromptAr: 'تِلْكَ الأُسْتَاذَةُ حَلِيمَةُ، هِيَ أَمِينَةُ الْمَكْتَبَةِ. مَا وَظِيفَةُ الأُسْتَاذَةِ حَلِيمَةَ؟',
            options: [
              { id: 'a', textAr: 'أَمِينَةُ الْمَكْتَبَةِ' },
              { id: 'b', textAr: 'مُدِيرَةُ الْمَدْرَسَةِ' },
              { id: 'c', textAr: 'طَبِيبَةُ الْمَدْرَسَةِ' },
            ],
            correctAnswer: 'a',
            explanation: 'Ustadzah Halimah adalah pustakawati (أَمِينَةُ الْمَكْتَبَةِ).',
          },
          {
            id: 'd1_m_ev_i7',
            number: 7,
            audioPromptAr: 'طَارِقٌ طَالِبٌ مُؤَدَّبٌ وَمُجْتَهِدٌ، يَتَكَلَّمُ بِالْعَرَبِيَّةِ فِي الْفَصْلِ. بِمَاذَا يَتَّصِفُ طَارِقٌ؟',
            options: [
              { id: 'a', textAr: 'غَائِبٌ وَمَرِيضٌ' },
              { id: 'b', textAr: 'مُؤَدَّبٌ وَمُجْتَهِدٌ' },
              { id: 'c', textAr: 'حَزِينٌ دَائِمًا' },
            ],
            correctAnswer: 'b',
            explanation: 'Thariq bersifat sopan dan rajin (مُؤَدَّبٌ وَمُجْتَهِدٌ).',
          },
          {
            id: 'd1_m_ev_i8',
            number: 8,
            audioPromptAr: 'أَسْكُنُ قَرِيبًا مِنَ الْمَدْرَسَةِ، فَأَمْشِي إِلَيْهَا كُلَّ صَبَاحٍ. كَيْفَ يَذْهَبُ إِلَى الْمَدْرَسَةِ؟',
            options: [
              { id: 'a', textAr: 'يَرْكَبُ السَّيَّارَةَ' },
              { id: 'b', textAr: 'يَرْكَبُ الْقِطَارَ' },
              { id: 'c', textAr: 'يَمْشِي عَلَى الْأَقْدَامِ' },
            ],
            correctAnswer: 'c',
            explanation: 'Karena dekat, ia berjalan kaki ke sekolah setiap pagi.',
          },
          {
            id: 'd1_m_ev_i9',
            number: 9,
            audioPromptAr: 'أَنَا رُقَيَّةُ، أُحِبُّ اللُّغَةَ الْعَرَبِيَّةَ وَالتَّارِيخَ. مَا الدَّرْسُ الَّذِي تُحِبُّهُ رُقَيَّةُ؟',
            options: [
              { id: 'a', textAr: 'اللُّغَةُ الْعَرَبِيَّةُ وَالتَّارِيخُ' },
              { id: 'b', textAr: 'الرَّسْمُ وَالرِّيَاضَةُ' },
              { id: 'c', textAr: 'الْعُلُومُ فَقَطْ' },
            ],
            correctAnswer: 'a',
            explanation: 'Ruqayyah menyukai Bahasa Arab dan Sejarah.',
          },
          {
            id: 'd1_m_ev_i10',
            number: 10,
            audioPromptAr: 'مَنْ ذَلِكَ الشَّابُّ؟ ذَلِكَ صَدِيقِي يُوسُفُ مِنَ الصَّفِّ السَّابِعِ بَاء. فِي أَيِّ صَفٍّ يَدْرُسُ يُوسُفُ؟',
            options: [
              { id: 'a', textAr: 'الصَّفِّ السَّابِعِ جِيم' },
              { id: 'b', textAr: 'الصَّفِّ السَّابِعِ بَاء' },
              { id: 'c', textAr: 'الصَّفِّ الثَّامِنِ أَلِف' },
            ],
            correctAnswer: 'b',
            explanation: 'Yusuf belajar di kelas VII B (الصَّفِّ السَّابِعِ بَاء).',
          },
        ],
        qiraah: {
          objectiveAr: 'أَنْ يَقْرَأَ الطَّالِبُ فِقْرَةً مُتَوَسِّطَةً وَيُجِيبَ عَنْ خَمْسَةِ أَسْئِلَةٍ وَيُطَابِقَ ثَلَاثَ صُوَرٍ.',
          objectiveId: 'Bacalah 1 paragraf evaluasi menengah berikut tanpa audio, lalu jawab 5 soal pilihan ganda dan 3 soal gambar.',
          instruction: 'Kerjakan 5 soal pilihan ganda dan 3 soal mencocokkan gambar dengan cermat.',
          passage: {
            id: 'd1_m_ev_p1',
            titleAr: 'أُسْرَتِي وَمَدْرَسَتِي',
            titleId: 'Keluargaku dan Sekolahku',
            paragraphAr:
              'اِسْمِي سَلْمَانُ، أَدْرُسُ فِي الصَّفِّ السَّابِعِ جِيم بِالْمَدْرَسَةِ الْمُتَوَسِّطَةِ وَأَسْكُنُ فِي مَدِينَةِ سِيدُوَارْجُو مَعَ وَالِدَيَّ وَأُخْتِي الصَّغِيرَةِ. أَبِي مُهَنْدِسٌ نَشِيطٌ وَأُمِّي مُدَرِّسَةُ التَّارِيخِ فِي مَدْرَسَةٍ قَرِيبَةٍ. أَمَّا هِوَايَتِي فَهِيَ قِرَاءَةُ الْقِصَصِ الْعَرَبِيَّةِ فِي الْمَكْتَبَةِ بَعْدَ الدَّرْسِ مَعَ أَمِينَةِ الْمَكْتَبَةِ.',
          },
          mcqQuestions: [
            {
              id: 'd1_m_ev_q1',
              number: 1,
              questionAr: 'فِي أَيِّ صَفٍّ يَدْرُسُ سَلْمَانُ؟',
              optionsAr: [
                { id: 'a', textAr: 'الصَّفِّ السَّابِعِ أَلِف' },
                { id: 'b', textAr: 'الصَّفِّ السَّابِعِ جِيم' },
                { id: 'c', textAr: 'الصَّفِّ الثَّامِنِ جِيم' },
              ],
              correctOptionId: 'b',
              explanationId: 'Salman belajar di kelas VII C (الصَّفِّ السَّابِعِ جِيم).',
            },
            {
              id: 'd1_m_ev_q2',
              number: 2,
              questionAr: 'مَعَ مَنْ يَسْكُنُ سَلْمَانُ فِي سِيدُوَارْجُو؟',
              optionsAr: [
                { id: 'a', textAr: 'مَعَ وَالِدَيْهِ وَأُخْتِهِ الصَّغِيرَةِ' },
                { id: 'b', textAr: 'مَعَ عَمِّهِ وَجَدِّهِ' },
                { id: 'c', textAr: 'مَعَ زُمَلَائِهِ فِي السَّكَنِ' },
              ],
              correctOptionId: 'a',
              explanationId: 'Salman tinggal bersama kedua orang tuanya dan adik perempuannya.',
            },
            {
              id: 'd1_m_ev_q3',
              number: 3,
              questionAr: 'مَا مِهْنَةُ أُمِّ سَلْمَانَ؟',
              optionsAr: [
                { id: 'a', textAr: 'طَبِيبَةٌ' },
                { id: 'b', textAr: 'مُدِيرَةُ الْمَدْرَسَةِ' },
                { id: 'c', textAr: 'مُدَرِّسَةُ التَّارِيخِ' },
              ],
              correctOptionId: 'c',
              explanationId: 'Ibu Salman adalah guru sejarah (وَأُمِّي مُدَرِّسَةُ التَّارِيخِ).',
            },
            {
              id: 'd1_m_ev_q4',
              number: 4,
              questionAr: 'أَكْمِلِ الْجُمْلَةَ حَسَبَ النَّصِّ: هِوَايَةُ سَلْمَانَ هِيَ ....',
              optionsAr: [
                { id: 'a', textAr: 'كُرَةُ الطَّائِرَةِ' },
                { id: 'b', textAr: 'قِرَاءَةُ الْقِصَصِ الْعَرَبِيَّةِ' },
                { id: 'c', textAr: 'السِّبَاحَةُ' },
              ],
              correctOptionId: 'b',
              explanationId: 'Hobi Salman adalah membaca kisah berbahasa Arab.',
            },
            {
              id: 'd1_m_ev_q5',
              number: 5,
              questionAr: 'أَيُّ مَعْلُومَةٍ تُوَافِقُ النَّصَّ؟',
              optionsAr: [
                { id: 'a', textAr: 'أَبُو سَلْمَانَ يَعْمَلُ مُهَنْدِسًا نَشِيطًا' },
                { id: 'b', textAr: 'سَلْمَانُ يَسْكُنُ فِي مَالَانْج' },
                { id: 'c', textAr: 'سَلْمَانُ لَا يُحِبُّ الْمَكْتَبَةَ' },
              ],
              correctOptionId: 'a',
              explanationId: 'Ayah Salman berprofesi sebagai insinyur yang rajin (أَبِي مُهَنْدِسٌ نَشِيطٌ).',
            },
          ],
          imageMatchQuestions: [
            {
              id: 'd1_m_ev_img1',
              number: 1,
              imageKey: 'storybook',
              optionsAr: [
                { id: 'a', textAr: 'بَيْتٌ' },
                { id: 'b', textAr: 'كِتَابُ الْقِصَصِ' },
                { id: 'c', textAr: 'حَارِسٌ' },
              ],
              correctOptionId: 'b',
              explanationId: 'Gambar menunjukkan buku cerita/kisah terbuka (كِتَابُ الْقِصَصِ).',
            },
            {
              id: 'd1_m_ev_img2',
              number: 2,
              imageKey: 'librarian',
              optionsAr: [
                { id: 'a', textAr: 'أَمِينَةُ الْمَكْتَبَةِ' },
                { id: 'b', textAr: 'طَبِيبَةٌ' },
                { id: 'c', textAr: 'طَالِبٌ' },
              ],
              correctOptionId: 'a',
              explanationId: 'Gambar menunjukkan petugas perpustakaan di depan rak buku (أَمِينَةُ الْمَكْتَبَةِ).',
            },
            {
              id: 'd1_m_ev_img3',
              number: 3,
              imageKey: 'house',
              optionsAr: [
                { id: 'a', textAr: 'مُدِيرٌ' },
                { id: 'b', textAr: 'صَدِيقٌ' },
                { id: 'c', textAr: 'بَيْتٌ' },
              ],
              correctOptionId: 'c',
              explanationId: 'Gambar menunjukkan rumah tempat tinggal keluarga (بَيْتٌ).',
            },
          ],
        },
        kalam: {
          titleAr: 'الْمُحَادَثَةُ التَّفَاعُلِيَّةُ (التَّقْيِيمُ)',
          titleId: 'Evaluasi Percakapan Interaktif AI (4 Putaran)',
          themeAr: 'التَّعَارُفُ وَالْأُسْرَةُ',
          themeId: 'Evaluasi Perkenalan & Keluarga',
          instruction: 'Jawab 4 pertanyaan AI secara lisan dengan kalimat berbahasa Arab yang runtut.',
          openingAiPromptAr: 'مَرْحَبًا! عَرِّفْ بِنَفْسِكَ وَأُسْرَتِكَ مِنْ فَضْلِكَ.',
          openingAiPromptId: 'Halo! Tolong perkenalkan dirimu dan keluargamu.',
          topicContextForAi: 'Evaluasi Dars 1 At-Taaruf Menengah (MIDDLE).',
          helperVocabAr: ['اِسْمِي', 'أَسْكُنُ فِي', 'أَبِي', 'أُمِّي'],
          samplePhrasesAr: [],
          maxTurns: 4,
        },
        kitabahTasks: [
          {
            id: 'd1_m_ev_kit1',
            mode: 'stimulus-compose',
            instruction: 'Tuliskan 2 kalimat perkenalan diri (nama, kelas, asal daerah, atau hobi) dalam bahasa Arab.',
            helperVocabAr: ['اِسْمِي', 'أَدْرُسُ فِي', 'أَسْكُنُ فِي', 'هِوَايَتِي'],
            structureHint: 'Gunakan huruf jar فِي / مِنْ dan kata sambung وَ dengan tepat.',
            exampleAr: 'اِسْمِي سَلْمَانُ. أَسْكُنُ فِي سِيدُوَارْجُو وَهِوَايَتِي الْقِرَاءَةُ.',
            rubricTopic: 'Menulis 2 kalimat perkenalan lengkap',
          },
          {
            id: 'd1_m_ev_kit2',
            mode: 'stimulus-compose',
            instruction: 'Tuliskan 2 kalimat tentang salah satu anggota keluargamu atau gurumu.',
            helperVocabAr: ['أَبِي', 'أُمِّي', 'مُدَرِّسٌ', 'مُجْتَهِدٌ'],
            structureHint: 'Sesuaikan mudzakkar atau muannats antara subjek dan kata sifat.',
            exampleAr: 'أُمِّي مُدَرِّسَةٌ نَشِيطَةٌ. هِيَ تُحِبُّ التَّعْلِيمَ.',
            rubricTopic: 'Menulis 2 kalimat tentang keluarga atau guru',
          },
        ],
      },
    },

    HIGH: {
      objectivesPerMaharah: {
        istima:
          'Siswa mampu menyimak hiwar 6 giliran dua penutur serta menganalisis 5 soal audio berbahasa Arab murni tanpa teks (أ، ب، ج).',
        kalam:
          'Siswa mampu melakukan 1 percakapan interaktif mandiri berbahasa Arab Fusha (5 giliran) dengan jawaban runtut dan kaya kosakata.',
        qiraah:
          'Siswa mampu menganalisis 1 wacana At-Taaruf satu paragraf tanpa audio, menjawab 5 soal analisis pilihan ganda, dan mencocokkan 3 gambar dengan mufradat.',
        kitabah:
          'Siswa mampu menulis 3–5 kalimat sederhana yang padu dan benar secara mandiri mengenai jati diri dan lingkungan sekolah.',
      },
      materiTitle: "Materi Lanjut At-Ta'aruf (الْمُبْتَدَأُ وَالْخَبَرُ وَالتَّعْبِيرُ الْحُرُّ)",
      materiSummary:
        'Pada tingkat lanjut, siswa mampu memperkenalkan diri dan orang lain secara lengkap meliputi nama lengkap, asal daerah, alamat rumah, cita-cita, serta peran warga madrasah dengan struktur mubtada-khabar dan jumlah fi’liyyah sederhana.',
      grammar: {
        title: 'Kaidah Lanjut: Kesesuaian Mubtada-Khabar & Harf Jar Lengkap',
        explanation:
          'Mubtada dan khabar harus sesuai dalam jenis (mudzakkar/muannats) dan jumlah. Gunakan huruf jar (مِنْ، فِي، إِلَى، مَعَ) dengan tepat sebelum isim majrur.',
        examples: [
          {
            ar: 'أَنَا سَلْمَانُ، أَدْرُسُ فِي الصَّفِّ السَّابِعِ وَأُحِبُّ اللُّغَةَ الْعَرَبِيَّةَ كَثِيرًا.',
            id: 'Saya Salman, saya belajar di kelas VII dan sangat menyukai bahasa Arab.',
          },
          {
            ar: 'تِلْكَ الأُسْتَاذَةُ حَلِيمَةُ، هِيَ أَمِينَةُ الْمَكْتَبَةِ الْمُتَمَيِّزَةُ.',
            id: 'Itu Ustadzah Halimah, beliau kepala perpustakaan yang unggul.',
          },
        ],
      },
      vocab: [
        { ar: 'أَمِينُ الْمَكْتَبَةِ', translit: 'Amīnul-maktabah', id: 'Pustakawan', iconKey: 'book' },
        { ar: 'حَارِسُ الْمَدْرَسَةِ', translit: 'Hārisul-madrasah', id: 'Satpam sekolah', iconKey: 'shield' },
        { ar: 'طَبِيبَةُ الْمَدْرَسَةِ', translit: 'Thabībatul-madrasah', id: 'Dokter sekolah (UKS)', iconKey: 'heart' },
        { ar: 'مَسْقَطُ رَأْسِي', translit: 'Masqathu ra’sī', id: 'Kota kelahiranku', iconKey: 'map' },
        { ar: 'أَتَعَلَّمُ بِجِدٍّ', translit: 'Ata’allamu bijiddin', id: 'Saya belajar dengan sungguh-sungguh', iconKey: 'sparkles' },
        { ar: 'فُرْصَةٌ سَعِيدَةٌ', translit: 'Furshatun sa’īdah', id: 'Kesempatan yang membahagiakan', iconKey: 'smile' },
        { ar: 'أُمْنِيَتِي', translit: 'Umniyatī', id: 'Cita-citaku', iconKey: 'star' },
        { ar: 'زُمَلَاءُ الْفَصْلِ', translit: 'Zumalā’ul-fashl', id: 'Teman-teman sekelas', iconKey: 'users' },
      ],
      istima: {
        objectiveAr: 'أَنْ يُحَلِّلَ الطَّالِبُ الْحِوَارَ الْمُتَكَوِّنَ مِنْ سِتَّةِ أَدْوَارٍ وَيُجِيبَ عَنِ الأَسْئِلَةِ بِدِقَّةٍ.',
        objectiveId: 'Siswa mampu menyimak hiwar 6 giliran dan menjawab 5 soal audio berbahasa Arab murni tanpa teks.',
        instruction:
          'Putar audio Hiwar 6 giliran terlebih dahulu, lalu dengarkan setiap soal audio (tanpa teks) dan pilih jawaban أ، ب، atau ج yang tepat.',
        hiwar: {
          titleAr: 'حِوَارُ التَّعَارُفِ فِي فِنَاءِ الْمَدْرَسَةِ',
          titleId: 'Percakapan Perkenalan di Halaman Madrasah (6 Giliran)',
          speaker1Name: 'طارق',
          speaker2Name: 'سلمان',
          turns: [
            {
              speaker: 1,
              nameAr: 'طَارِقٌ',
              textAr: 'السَّلَامُ عَلَيْكُمْ يَا أَخِي! أَنَا طَارِقٌ مِنَ الصَّفِّ السَّابِعِ أَلِف، مَا اسْمُكَ؟',
            },
            {
              speaker: 2,
              nameAr: 'سَلْمَانُ',
              textAr: 'وَعَلَيْكُمُ السَّلَامُ يَا طَارِقُ! اِسْمِي سَلْمَانُ، أَنَا طَالِبٌ جَدِيدٌ جِئْتُ مِنْ مَالَانْج.',
            },
            {
              speaker: 1,
              nameAr: 'طَارِقٌ',
              textAr: 'أَهْلًا وَسَهْلًا بِكَ فِي سِيدُوَارْجُو! مَعَ مَنْ تَسْكُنُ هُنَا؟',
            },
            {
              speaker: 2,
              nameAr: 'سَلْمَانُ',
              textAr: 'أَسْكُنُ مَعَ أُسْرَتِي قَرِيبًا مِنَ الْمَدْرَسَةِ، وَهُنَا خَالِي الأُسْتَاذُ حَسَنٌ مُدَرِّسُ الرِّيَاضِيَّاتِ.',
            },
            {
              speaker: 1,
              nameAr: 'طَارِقٌ',
              textAr: 'مَا شَاءَ اللَّهُ! أَنَا سَعِيدٌ بِمَعْرِفَتِكَ، هَلْ نَذْهَبُ مَعًا إِلَى الْمَكْتَبَةِ؟',
            },
            {
              speaker: 2,
              nameAr: 'سَلْمَانُ',
              textAr: 'بِكُلِّ سُرُورٍ يَا طَارِقُ، هَيَّا بِنَا قَبْلَ دُخُولِ الْحِصَّةِ الأُولَى!',
            },
          ],
        },
        questions: [
          {
            id: 'd1_h_i1',
            number: 1,
            audioTextAr: 'فِي الْحِوَارِ السَّابِقِ، أَيْنَ يَتَحَدَّثُ طَارِقٌ وَسَلْمَانُ قَبْلَ الْحِصَّةِ الأُولَى؟',
            optionsAr: [
              { id: 'a', textAr: 'فِي مَطْعَمِ الْمَدِينَةِ بَعْدَ الظُّهْرِ' },
              { id: 'b', textAr: 'فِي فِنَاءِ الْمَدْرَسَةِ قَبْلَ الْحِصَّةِ الأُولَى' },
              { id: 'c', textAr: 'فِي بَيْتِ الأُسْتَاذِ حَسَنٍ' },
            ],
            correctOptionId: 'b',
            explanationId: 'Percakapan terjadi di halaman sekolah sebelum jam pelajaran pertama.',
          },
          {
            id: 'd1_h_i2',
            number: 2,
            audioTextAr: 'فِي الْحِوَارِ، مَا مِهْنَةُ الأُسْتَاذِ حَسَنٍ خَالِ سَلْمَانَ؟',
            optionsAr: [
              { id: 'a', textAr: 'مُدَرِّسُ الرِّيَاضِيَّاتِ' },
              { id: 'b', textAr: 'مُدِيرُ الْمَدْرَسَةِ' },
              { id: 'c', textAr: 'حَارِسُ الْمَدْرَسَةِ' },
            ],
            correctOptionId: 'a',
            explanationId: 'Paman Salman adalah guru Matematika (مُدَرِّسُ الرِّيَاضِيَّاتِ).',
          },
          {
            id: 'd1_h_i3',
            number: 3,
            audioTextAr: 'حَسَبَ الْحِوَارِ، مِنْ أَيْنَ جَاءَ سَلْمَانُ وَفِي أَيِّ صَفٍّ يَدْرُسُ طَارِقٌ؟',
            optionsAr: [
              { id: 'a', textAr: 'سَلْمَانُ مِنْ جَاكَرْتَا وَطَارِقٌ فِي الثَّامِنِ' },
              { id: 'b', textAr: 'كِلَاهُمَا مِنْ مَدِينَةِ بَانْدُونْج' },
              { id: 'c', textAr: 'سَلْمَانُ مِنْ مَالَانْج وَطَارِقٌ فِي السَّابِعِ أَلِف' },
            ],
            correctOptionId: 'c',
            explanationId: 'Salman dari Malang dan Thariq siswa kelas VII-A.',
          },
          {
            id: 'd1_h_i4',
            number: 4,
            audioTextAr: 'إِلَى أَيْنَ سَيَذْهَبُ طَارِقٌ وَسَلْمَانُ فِي نِهَايَةِ الْحِوَارِ؟',
            optionsAr: [
              { id: 'a', textAr: 'إِلَى الْمَقْصَفِ' },
              { id: 'b', textAr: 'إِلَى الْمَكْتَبَةِ' },
              { id: 'c', textAr: 'إِلَى الْمَلْعَبِ' },
            ],
            correctOptionId: 'b',
            explanationId: 'Mereka sepakat pergi ke perpustakaan (إِلَى الْمَكْتَبَةِ).',
          },
          {
            id: 'd1_h_i5',
            number: 5,
            audioTextAr: 'كَيْفَ نَعْرِفُ مِنَ الْحِوَارِ أَنَّ بَيْتَ سَلْمَانَ قَرِيبٌ مِنَ الْمَدْرَسَةِ؟',
            optionsAr: [
              { id: 'a', textAr: 'يَسْكُنُ مَعَ أُسْرَتِهِ قَرِيبًا مِنَ الْمَدْرَسَةِ' },
              { id: 'b', textAr: 'يُسَافِرُ كُلَّ يَوْمٍ بِالْقِطَارِ' },
              { id: 'c', textAr: 'يَسْكُنُ وَحْدَهُ فِي مَالَانْج' },
            ],
            correctOptionId: 'a',
            explanationId: 'Salman tinggal bersama keluarganya dekat dari sekolah.',
          },
        ],
      },
      kalam: {
        objectiveAr: 'أَنْ يُجْرِيَ الطَّالِبُ مُحَادَثَةً تَفَاعُلِيَّةً مُتَقَدِّمَةً بِالْفُصْحَى دُونَ نَمُوذَجٍ جَاهِزٍ.',
        objectiveId:
          'Siswa mampu melakukan 1 percakapan interaktif 5 giliran secara mandiri mengenai jati diri, keluarga, kegiatan belajar, dan cita-cita.',
        instruction:
          'Dengarkan pertanyaan AI dan balas secara spontan dalam bahasa Arab Fusha yang runtut dan sopan tanpa bantuan teks contoh.',
        scenarioTitle: 'Percakapan Interaktif Jati Diri & Cita-cita',
        themeAr: 'التَّعَارُفُ وَالْأُسْرَةُ وَالْأُمْنِيَةُ',
        themeId: 'Perkenalan, Keluarga & Cita-cita',
        openingAiPromptAr: 'أَهْلًا وَسَهْلًا! أُرِيدُ أَنْ أَتَعَرَّفَ إِلَيْكَ، مَنْ أَنْتَ وَمِنْ أَيْنَ جِئْتَ؟',
        openingAiPromptId: 'Selamat datang! Aku ingin mengenalmu, siapa kamu dan dari mana asalmu?',
        topicContextForAi: 'Dars 1 Kehidupan Sekolah, Keluarga, Hobi & Cita-cita (HIGH).',
        helperVocabAr: [],
        samplePhrasesAr: [],
        maxStudentTurns: 5,
      },
      qiraah: {
        objectiveAr: 'أَنْ يَقْرَأَ الطَّالِبُ فِقْرَةً مُتَقَدِّمَةً وَيُجِيبَ عَنْ خَمْسَةِ أَسْئِلَةٍ تَحْلِيلِيَّةٍ وَيُطَابِقَ ثَلَاثَ صُوَرٍ.',
        objectiveId:
          'Siswa mampu menganalisis 1 wacana At-Taaruf satu paragraf tanpa audio, menjawab 5 soal analisis pilihan ganda, dan mencocokkan 3 gambar dengan kosakata.',
        instruction: 'Bacalah wacana satu paragraf berikut dengan cermat, kemudian kerjakan 5 soal pilihan ganda dan 3 soal mencocokkan gambar.',
        passage: {
          id: 'd1_h_p1',
          titleAr: 'يَوْمِي الأَوَّلُ فِي الْمَدْرَسَةِ الْمُتَوَسِّطَةِ',
          titleId: 'Hari Pertamaku di Madrasah Tsanawiyah',
          paragraphAr:
            'أَنَا نَادِيَةُ، طَالِبَةٌ جَدِيدَةٌ فِي الصَّفِّ السَّابِعِ بِالْمَدْرَسَةِ الْمُتَوَسِّطَةِ الإِسْلَامِيَّةِ. مَسْقَطُ رَأْسِي فِي مَدِينَةِ مَالَانْج، وَلَكِنِّي أَسْكُنُ الآنَ مَعَ أُسْرَتِي فِي سِيدُوَارْجُو لِأَنَّ وَالِدِي مُوَظَّفٌ حُكُومِيٌّ فِيهَا. فِي الْيَوْمِ الأَوَّلِ تَعَرَّفْتُ إِلَى زَمِيلَتِي رَحْمَةَ الَّتِي تَهْوَى اللُّغَةَ الْعَرَبِيَّةَ مِثْلِي، وَشَجَّعَنَا الأُسْتَاذُ تَوْفِيقٌ وَحَارِسُ الْمَدْرَسَةِ اللَّطِيفُ عَلَى الِانْضِبَاطِ وَالتَّكَلُّمِ بِالْفُصْحَى كُلَّ صَبَاحٍ كَيْ نَتَعَلَّمَ بِجِدٍّ وَنُحَقِّقَ أُمْنِيَتَنَا.',
        },
        mcqQuestions: [
          {
            id: 'd1_h_q1',
            number: 1,
            questionAr: 'لِمَاذَا انْتَقَلَتْ نَادِيَةُ مَعَ أُسْرَتِهَا إِلَى سِيدُوَارْجُو؟',
            optionsAr: [
              { id: 'a', textAr: 'لِأَنَّهَا وُلِدَتْ فِي سِيدُوَارْجُو' },
              { id: 'b', textAr: 'لِأَنَّ وَالِدَهَا يَعْمَلُ مُوَظَّفًا حُكُومِيًّا فِيهَا' },
              { id: 'c', textAr: 'لِأَنَّ مَالَانْج بَعِيدَةٌ عَنِ الْمَدْرَسَةِ' },
            ],
            correctOptionId: 'b',
            explanationId: 'Ayahnya bekerja sebagai pegawai negeri di Sidoarjo.',
          },
          {
            id: 'd1_h_q2',
            number: 2,
            questionAr: 'مَا الْفِكْرَةُ الرَّئِيسِيَّةُ لِلنَّصِّ السَّابِقِ؟',
            optionsAr: [
              { id: 'a', textAr: 'تَعَارُفُ نَادِيَةَ فِي مَدْرَسَتِهَا الْجَدِيدَةِ وَحُبُّهَا لِلْعَرَبِيَّةِ' },
              { id: 'b', textAr: 'رِحْلَةُ الطُّلَّابِ إِلَى مَدِينَةِ مَالَانْج' },
              { id: 'c', textAr: 'تَنْظِيفُ الْمَكْتَبَةِ فِي نِهَايَةِ الأُسْبُوعِ' },
            ],
            correctOptionId: 'a',
            explanationId: 'Gagasan utama teks adalah perkenalan Nadia di sekolah barunya dan semangat belajar bahasa Arab.',
          },
          {
            id: 'd1_h_q3',
            number: 3,
            questionAr: 'مَا مَعْنَى عِبَارَةِ «مَسْقَطُ رَأْسِي» فِي السِّيَاقِ؟',
            optionsAr: [
              { id: 'a', textAr: 'مَكْتَبَةُ مَدْرَسَتِي' },
              { id: 'b', textAr: 'مَدِينَةُ عَمَلِي' },
              { id: 'c', textAr: 'مَكَانُ وِلَادَتِي' },
            ],
            correctOptionId: 'c',
            explanationId: 'مَسْقَطُ رَأْسِي berarti tempat kelahiran (مَكَانُ وِلَادَتِي).',
          },
          {
            id: 'd1_h_q4',
            number: 4,
            questionAr: 'مَا الْعَامِلُ الْمُشْتَرَكُ بَيْنَ نَادِيَةَ وَزَمِيلَتِهَا رَحْمَةَ؟',
            optionsAr: [
              { id: 'a', textAr: 'كِلْتَاهُمَا تَهْوَيَانِ اللُّغَةَ الْعَرَبِيَّةَ' },
              { id: 'b', textAr: 'كِلْتَاهُمَا تَدْرُسَانِ فِي الصَّفِّ التَّاسِعِ' },
              { id: 'c', textAr: 'كِلْتَاهُمَا تَعْمَلَانِ فِي الْمَكْتَبَةِ' },
            ],
            correctOptionId: 'a',
            explanationId: 'Keduanya sama-sama menggemari bahasa Arab (تَهْوَى اللُّغَةَ الْعَرَبِيَّةَ مِثْلِي).',
          },
          {
            id: 'd1_h_q5',
            number: 5,
            questionAr: 'مَاذَا نَسْتَنْتِجُ مِنْ تَجْرِبَةِ نَادِيَةَ فِي النَّصِّ؟',
            optionsAr: [
              { id: 'a', textAr: 'التَّكَلُّمُ بِالْفُصْحَى صَعْبٌ جِدًّا عَلَى الطُّلَّابِ' },
              { id: 'b', textAr: 'الصَّدَاقَةُ وَالتَّشْجِيعُ يُعِينَانِ عَلَى إِتْقَانِ الْعَرَبِيَّةِ' },
              { id: 'c', textAr: 'رَحْمَةُ لَا تُحِبُّ التَّعَارُفَ مَعَ الطَّالِبَاتِ الْجُدُدِ' },
            ],
            correctOptionId: 'b',
            explanationId: 'Persahabatan dan dorongan warga madrasah membantu penguasaan bahasa Arab Fusha.',
          },
        ],
        imageMatchQuestions: [
          {
            id: 'd1_h_img1',
            number: 1,
            imageKey: 'security_guard',
            optionsAr: [
              { id: 'a', textAr: 'أَمِينُ الْمَكْتَبَةِ' },
              { id: 'b', textAr: 'مُدِيرُ الْمَدْرَسَةِ' },
              { id: 'c', textAr: 'حَارِسُ الْمَدْرَسَةِ' },
            ],
            correctOptionId: 'c',
            explanationId: 'Gambar menunjukkan penjaga/satpam sekolah berseragam (حَارِسُ الْمَدْرَسَةِ).',
          },
          {
            id: 'd1_h_img2',
            number: 2,
            imageKey: 'friends',
            optionsAr: [
              { id: 'a', textAr: 'زُمَلَاءُ الْفَصْلِ' },
              { id: 'b', textAr: 'طَبِيبَةُ الْمَدْرَسَةِ' },
              { id: 'c', textAr: 'مَسْقَطُ الرَّأْسِ' },
            ],
            correctOptionId: 'a',
            explanationId: 'Gambar menunjukkan teman-teman sekelas yang akrab (زُمَلَاءُ الْفَصْلِ).',
          },
          {
            id: 'd1_h_img3',
            number: 3,
            imageKey: 'school_building',
            optionsAr: [
              { id: 'a', textAr: 'الْبَيْتُ' },
              { id: 'b', textAr: 'الْمَدْرَسَةُ الْمُتَوَسِّطَةُ' },
              { id: 'c', textAr: 'الأُسْرَةُ' },
            ],
            correctOptionId: 'b',
            explanationId: 'Gambar menunjukkan bangunan madrasah tempat belajar (الْمَدْرَسَةُ الْمُتَوَسِّطَةُ).',
          },
        ],
      },
      kitabah: {
        objectiveAr: 'أَنْ يَكْتُبَ الطَّالِبُ ثَلَاثَ إِلَى خَمْسِ جُمَلٍ بَسِيطَةٍ مُتَرَابِطَةٍ عَنِ التَّعَارُفِ بِاسْتِقْلَالٍ.',
        objectiveId:
          'Siswa mampu menulis 3–5 kalimat sederhana yang padu secara mandiri tentang perkenalan diri, keluarga, dan cita-cita.',
        instruction:
          'Tuliskan 3–5 kalimat sederhana berbahasa Arab secara mandiri. Perhatikan kesesuaian mubtada-khabar, huruf jar, dan dhamir.',
        tasks: [
          {
            id: 'd1_h_k1',
            mode: 'picture-productive',
            instruction:
              'Tuliskan 3–5 kalimat sederhana berbahasa Arab secara mandiri yang memperkenalkan dirimu, asal daerahmu, teman akrabmu di kelas VII, serta cita-citamu.',
            imageUrl: '/src/assets/images/dars1_taaruf_1795087183586.jpg',
            imageCaption: 'Ilustrasi perkenalan siswa dan guru di halaman MTs',
            minSentencesHint: 'Tulis 3–5 kalimat sederhana dan padu.',
            rubricTopic: 'Menulis 3–5 kalimat mandiri bertema At-Taaruf',
          },
        ],
      },
      evaluasi: {
        istimaQuestions: [
          {
            id: 'd1_h_ev_i1',
            number: 1,
            audioPromptAr: 'أَنَا زَيْدٌ، وُلِدْتُ فِي مَكَاسَار، وَأَنْتَقِلُ الآنَ إِلَى سِيدُوَارْجُو لِلدِّرَاسَةِ فِي الْمَدْرَسَةِ الْمُتَوَسِّطَةِ. لِمَاذَا انْتَقَلَ زَيْدٌ إِلَى سِيدُوَارْجُو؟',
            options: [
              { id: 'a', textAr: 'لِزِيَارَةِ جَدَّتِهِ أُسْبُوعًا وَاحِدًا' },
              { id: 'b', textAr: 'لِلدِّرَاسَةِ فِي الْمَدْرَسَةِ الْمُتَوَسِّطَةِ' },
              { id: 'c', textAr: 'لِلْعَمَلِ فِي الْمَصْنَعِ' },
            ],
            correctAnswer: 'b',
            explanation: 'Zaid pindah untuk belajar di Madrasah Tsanawiyah.',
          },
          {
            id: 'd1_h_ev_i2',
            number: 2,
            audioPromptAr: 'هَذِهِ الأُسْتَاذَةُ خَدِيجَةُ، هِيَ طَبِيبَةُ الْمَدْرَسَةِ، تُعَالِجُ التَّلَامِيذَ عِنْدَ الْمَرَضِ. مَا مَهَمَّةُ الأُسْتَاذَةِ خَدِيجَةَ؟',
            options: [
              { id: 'a', textAr: 'حِرَاسَةُ بَوَّابَةِ الْمَدْرَسَةِ' },
              { id: 'b', textAr: 'تَنْظِيمُ الْكُتُبِ فِي الْمَكْتَبَةِ' },
              { id: 'c', textAr: 'عِلَاجُ التَّلَامِيذِ عِنْدَ الْمَرَضِ' },
            ],
            correctAnswer: 'c',
            explanation: 'Sebagai dokter sekolah, beliau menangani siswa yang sakit.',
          },
          {
            id: 'd1_h_ev_i3',
            number: 3,
            audioPromptAr: 'أُمْنِيَتِي أَنْ أَصِيرَ مُدَرِّسًا لِلُّغَةِ الْعَرَبِيَّةِ فِي الْمُسْتَقْبَلِ، لِذَلِكَ أَتَعَلَّمُ بِجِدٍّ كُلَّ يَوْمٍ. مَا أُمْنِيَةُ الْمُتَكَلِّمِ فِي الْمُسْتَقْبَلِ؟',
            options: [
              { id: 'a', textAr: 'مُدَرِّسُ اللُّغَةِ الْعَرَبِيَّةِ' },
              { id: 'b', textAr: 'مُهَنْدِسُ الطَّائِرَاتِ' },
              { id: 'c', textAr: 'تَاجِرٌ فِي السُّوقِ' },
            ],
            correctAnswer: 'a',
            explanation: 'Cita-citanya menjadi guru Bahasa Arab.',
          },
          {
            id: 'd1_h_ev_i4',
            number: 4,
            audioPromptAr: 'لَيْسَ بَيْتِي بَعِيدًا عَنِ الْمَدْرَسَةِ، لِذَلِكَ أَمْشِي إِلَيْهَا مَعَ زُمَلَائِي كُلَّ صَبَاحٍ. مَا الدَّلِيلُ عَلَى قُرْبِ بَيْتِهِ مِنَ الْمَدْرَسَةِ؟',
            options: [
              { id: 'a', textAr: 'يَسْتَقِلُّ الْقِطَارَ السَّرِيعَ' },
              { id: 'b', textAr: 'يَمْشِي إِلَيْهَا مَعَ زُمَلَائِهِ صَبَاحًا' },
              { id: 'c', textAr: 'يَسْكُنُ فِي مَدِينَةٍ بَعِيدَةٍ' },
            ],
            correctAnswer: 'b',
            explanation: 'Ia berjalan kaki ke sekolah bersama teman-temannya.',
          },
          {
            id: 'd1_h_ev_i5',
            number: 5,
            audioPromptAr: 'اِسْمَحُوا لِي أَنْ أُقَدِّمَ لَكُمْ زَمِيلِي عَبْدَ الرَّحْمَنِ، هُوَ رَئِيسُ الْفَصْلِ السَّابِعِ. مَا دَوْرُ عَبْدِ الرَّحْمَنِ فِي الْفَصْلِ؟',
            options: [
              { id: 'a', textAr: 'حَارِسُ الْمَدْرَسَةِ' },
              { id: 'b', textAr: 'أَمِينُ الْمَكْتَبَةِ' },
              { id: 'c', textAr: 'رَئِيسُ الْفَصْلِ' },
            ],
            correctAnswer: 'c',
            explanation: 'Abdurrahman adalah ketua kelas (رَئِيسُ الْفَصْلِ).',
          },
          {
            id: 'd1_h_ev_i6',
            number: 6,
            audioPromptAr: 'مَسْقَطُ رَأْسِي فِي بَانْدُونْج، لَكِنِّي تَرَبَّيْتُ فِي سُورَابَايَا مُنْذُ الصِّغَرِ. أَيْنَ تَرَبَّى الْمُتَكَلِّمُ مُنْذُ الصِّغَرِ؟',
            options: [
              { id: 'a', textAr: 'فِي سُورَابَايَا' },
              { id: 'b', textAr: 'فِي بَانْدُونْج' },
              { id: 'c', textAr: 'فِي سِيدُوَارْجُو' },
            ],
            correctAnswer: 'a',
            explanation: 'Ia dibesarkan di Surabaya sejak kecil.',
          },
          {
            id: 'd1_h_ev_i7',
            number: 7,
            audioPromptAr: 'يَحْرِصُ حَارِسُ الْمَدْرَسَةِ عَلَى أَمْنِ الطُّلَّابِ عِنْدَ بَوَّابَةِ الْمَدْرَسَةِ كُلَّ صَبَاحٍ. أَيْنَ يَقِفُ حَارِسُ الْمَدْرَسَةِ صَبَاحًا؟',
            options: [
              { id: 'a', textAr: 'دَاخِلَ الْمَكْتَبَةِ' },
              { id: 'b', textAr: 'عِنْدَ بَوَّابَةِ الْمَدْرَسَةِ' },
              { id: 'c', textAr: 'فِي قَاعَةِ الِاجْتِمَاعَاتِ' },
            ],
            correctAnswer: 'b',
            explanation: 'Satpam menjaga keamanan di gerbang madrasah.',
          },
          {
            id: 'd1_h_ev_i8',
            number: 8,
            audioPromptAr: 'تَتَعَاوَنُ حَلِيمَةُ مَعَ زَمِيلَاتِهَا فِي حِفْظِ الْمُفْرَدَاتِ قَبْلَ الدَّرْسِ. مَتَى تَحْفَظُ حَلِيمَةُ الْمُفْرَدَاتِ؟',
            options: [
              { id: 'a', textAr: 'بَعْدَ صَلَاةِ الْعِشَاءِ' },
              { id: 'b', textAr: 'فِي الْعُطْلَةِ' },
              { id: 'c', textAr: 'قَبْلَ بَدْءِ الدَّرْسِ' },
            ],
            correctAnswer: 'c',
            explanation: 'Halimah menghafal kosakata sebelum pelajaran dimulai.',
          },
          {
            id: 'd1_h_ev_i9',
            number: 9,
            audioPromptAr: 'شَكَرَ الأُسْتَاذُ تَوْفِيقٌ الطُّلَّابَ عَلَى تَحَدُّثِهِمْ بِاللُّغَةِ الْفُصْحَى. لِمَاذَا شَكَرَ الأُسْتَاذُ الطُّلَّابَ؟',
            options: [
              { id: 'a', textAr: 'لِتَحَدُّثِهِمْ بِاللُّغَةِ الْفُصْحَى' },
              { id: 'b', textAr: 'لِتَرْتِيبِ الْمَقَاعِدِ فَقَطْ' },
              { id: 'c', textAr: 'لِلْعَبِ فِي السَّاحَةِ' },
            ],
            correctAnswer: 'a',
            explanation: 'Guru berterima kasih karena siswa berbicara dengan bahasa Arab Fusha.',
          },
          {
            id: 'd1_h_ev_i10',
            number: 10,
            audioPromptAr: 'الِاحْتِرَامُ الْمُتَبَادَلُ بَيْنَ زُمَلَاءِ الْفَصْلِ يُقَوِّي رَوَابِطَ الأُخُوَّةِ. مَا فَائِدَةُ الِاحْتِرَامِ الْمُتَبَادَلِ؟',
            options: [
              { id: 'a', textAr: 'يُقَلِّلُ عَدَدَ الطُّلَّابِ' },
              { id: 'b', textAr: 'يُقَوِّي رَوَابِطَ الأُخُوَّةِ' },
              { id: 'c', textAr: 'يُؤَخِّرُ وَقْتَ الدَّرْسِ' },
            ],
            correctAnswer: 'b',
            explanation: 'Saling menghormati memperkuat ikatan persaudaraan.',
          },
        ],
        qiraah: {
          objectiveAr: 'أَنْ يَقْرَأَ الطَّالِبُ فِقْرَةً مُتَقَدِّمَةً وَيُجِيبَ عَنْ خَمْسَةِ أَسْئِلَةٍ تَحْلِيلِيَّةٍ وَيُطَابِقَ ثَلَاثَ صُوَرٍ.',
          objectiveId: 'Bacalah 1 paragraf evaluasi tingkat lanjut berikut tanpa audio, lalu jawab 5 soal analisis pilihan ganda dan 3 soal gambar.',
          instruction: 'Baca teks satu paragraf secara menyeluruh, lalu kerjakan 5 soal pilihan ganda dan 3 soal mencocokkan gambar.',
          passage: {
            id: 'd1_h_ev_p1',
            titleAr: 'فَرِيقُ الصَّدَاقَةِ وَالتَّفَوُّقِ',
            titleId: 'Tim Persahabatan dan Prestasi',
            paragraphAr:
              'يَتَعَاوَنُ سَلْمَانُ وَطَارِقٌ وَفَارِسٌ فِي الصَّفِّ السَّابِعِ عَلَى حِفْظِ عَشْرِ مُفْرَدَاتٍ عَرَبِيَّةٍ كُلَّ صَبَاحٍ قَبْلَ بَدْءِ الدَّرْسِ، وَيَسْأَلُونَ الأُسْتَاذَ حَسَنًا عَنْ أَيِّ كَلِمَةٍ صَعْبَةٍ لِيَفْهَمُوا مَعْنَاهَا بِدِقَّةٍ. وَإِلَى جَانِبِ ذَلِكَ، تَحْرِصُ الأُسْتَاذَةُ خَدِيجَةُ طَبِيبَةُ الْمَدْرَسَةِ وَأَمِينَةُ الْمَكْتَبَةِ عَلَى تَوْعِيَةِ الطُّلَّابِ بِأَهَمِّيَّةِ النَّظَافَةِ وَالْمُطَالَعَةِ وَالِاحْتِرَامِ الْمُتَبَادَلِ بَيْنَ زُمَلَاءِ الْفَصْلِ.',
          },
          mcqQuestions: [
            {
              id: 'd1_h_ev_q1',
              number: 1,
              questionAr: 'كَمْ مُفْرَدَةً يَحْفَظُهَا سَلْمَانُ وَزُمَلَاؤُهُ كُلَّ صَبَاحٍ؟',
              optionsAr: [
                { id: 'a', textAr: 'خَمْسَ مُفْرَدَاتٍ' },
                { id: 'b', textAr: 'عِشْرِينَ مُفْرَدَةً' },
                { id: 'c', textAr: 'عَشْرَ مُفْرَدَاتٍ' },
              ],
              correctOptionId: 'c',
              explanationId: 'Mereka menghafal sepuluh kosakata setiap pagi.',
            },
            {
              id: 'd1_h_ev_q2',
              number: 2,
              questionAr: 'مَاذَا يَفْعَلُ الطُّلَّابُ إِذَا وَجَدُوا كَلِمَةً صَعْبَةً؟',
              optionsAr: [
                { id: 'a', textAr: 'يَسْأَلُونَ الأُسْتَاذَ حَسَنًا عَنْ مَعْنَاهَا' },
                { id: 'b', textAr: 'يَتْرُكُونَ حِفْظَ الْمُفْرَدَاتِ' },
                { id: 'c', textAr: 'يَرْجِعُونَ إِلَى بُيُوتِهِمْ' },
              ],
              correctOptionId: 'a',
              explanationId: 'Mereka bertanya kepada Ustadz Hasan tentang kata yang sulit.',
            },
            {
              id: 'd1_h_ev_q3',
              number: 3,
              questionAr: 'مَا دَوْرُ الأُسْتَاذَةِ خَدِيجَةَ فِي النَّصِّ؟',
              optionsAr: [
                { id: 'a', textAr: 'تَنْظِيمُ مُبَارَيَاتِ كُرَةِ الْقَدَمِ' },
                { id: 'b', textAr: 'تَوْعِيَةُ الطُّلَّابِ بِالنَّظَافَةِ وَالِاحْتِرَامِ الْمُتَبَادَلِ' },
                { id: 'c', textAr: 'حِرَاسَةُ بَوَّابَةِ الْمَدْرَسَةِ' },
              ],
              correctOptionId: 'b',
              explanationId: 'Ustadzah Khadijah sebagai dokter sekolah membina kebersihan dan sikap saling menghormati.',
            },
            {
              id: 'd1_h_ev_q4',
              number: 4,
              questionAr: 'مَا مَعْنَى كَلِمَةِ «تَوْعِيَة» فِي النَّصِّ؟',
              optionsAr: [
                { id: 'a', textAr: 'مَنْعُ الطُّلَّابِ مِنَ الْكَلَامِ' },
                { id: 'b', textAr: 'تَأْخِيرُ الْحِصَّةِ' },
                { id: 'c', textAr: 'إِرْشَادُ الطُّلَّابِ وَتَعْرِيفُهُمْ' },
              ],
              correctOptionId: 'c',
              explanationId: 'تَوْعِيَة berarti memberikan penyuluhan dan bimbingan kepada siswa.',
            },
            {
              id: 'd1_h_ev_q5',
              number: 5,
              questionAr: 'مَا الِاسْتِنْتَاجُ الصَّحِيحُ مِنْ هَذَا النَّصِّ؟',
              optionsAr: [
                { id: 'a', textAr: 'النَّجَاحُ الْمَدْرَسِيُّ يَجْمَعُ بَيْنَ الْعِلْمِ وَالنَّظَافَةِ وَالْأَخْلَاقِ' },
                { id: 'b', textAr: 'حِفْظُ الْمُفْرَدَاتِ يَكْفِي دُونَ السُّؤَالِ' },
                { id: 'c', textAr: 'النَّظَافَةُ لَا تَهُمُّ الطُّلَّابَ' },
              ],
              correctOptionId: 'a',
              explanationId: 'Keberhasilan sekolah memadukan kesungguhan belajar, kebersihan, dan akhlak.',
            },
          ],
          imageMatchQuestions: [
            {
              id: 'd1_h_ev_img1',
              number: 1,
              imageKey: 'teacher',
              optionsAr: [
                { id: 'a', textAr: 'حَارِسُ الْمَدْرَسَةِ' },
                { id: 'b', textAr: 'الأُسْتَاذُ' },
                { id: 'c', textAr: 'الطَّالِبُ' },
              ],
              correctOptionId: 'b',
              explanationId: 'Gambar menunjukkan seorang guru (الأُسْتَاذُ) yang membimbing di kelas.',
            },
            {
              id: 'd1_h_ev_img2',
              number: 2,
              imageKey: 'doctor',
              optionsAr: [
                { id: 'a', textAr: 'طَبِيبَةُ الْمَدْرَسَةِ' },
                { id: 'b', textAr: 'مُدِيرُ الْمَدْرَسَةِ' },
                { id: 'c', textAr: 'صَدِيقَتِي' },
              ],
              correctOptionId: 'a',
              explanationId: 'Gambar menunjukkan dokter sekolah (طَبِيبَةُ الْمَدْرَسَةِ).',
            },
            {
              id: 'd1_h_ev_img3',
              number: 3,
              imageKey: 'librarian',
              optionsAr: [
                { id: 'a', textAr: 'الطَّالِبَةُ' },
                { id: 'b', textAr: 'الْحَارِسُ' },
                { id: 'c', textAr: 'أَمِينَةُ الْمَكْتَبَةِ' },
              ],
              correctOptionId: 'c',
              explanationId: 'Gambar menunjukkan petugas perpustakaan (أَمِينَةُ الْمَكْتَبَةِ).',
            },
          ],
        },
        kalam: {
          titleAr: 'الْمُحَادَثَةُ التَّفَاعُلِيَّةُ (التَّقْيِيمُ)',
          titleId: 'Evaluasi Percakapan Interaktif AI (4 Putaran)',
          themeAr: 'التَّعَارُفُ وَالْحَيَاةُ الْمَدْرَسِيَّةُ',
          themeId: 'Evaluasi Perkenalan & Kehidupan Sekolah',
          instruction: 'Jawab 4 pertanyaan terbuka dari AI secara spontan dan runtut dalam bahasa Arab Fusha.',
          openingAiPromptAr: 'أَهْلًا بِكَ! حَدِّثْنِي عَنْ نَفْسِكَ وَأُسْرَتِكَ وَمَا تُحِبُّهُ فِي الْمَدْرَسَةِ.',
          openingAiPromptId: 'Selamat datang! Ceritakan tentang dirimu, keluargamu, dan hal yang kamu sukai di sekolah.',
          topicContextForAi: 'Evaluasi Dars 1 Kehidupan Sekolah & Cita-cita (HIGH).',
          helperVocabAr: [],
          samplePhrasesAr: [],
          maxTurns: 4,
        },
        kitabahTasks: [
          {
            id: 'd1_h_ev_kit1',
            mode: 'picture-productive',
            instruction:
              'Tuliskan 3–4 kalimat sederhana berbahasa Arab secara mandiri tentang dirimu, keluargamu, dan aktivitasmu di madrasah.',
            minSentencesHint: 'Tulis 3–4 kalimat sederhana dan padu.',
            rubricTopic: 'Menulis 3–4 kalimat mandiri At-Taaruf',
          },
        ],
      },
    },
  },
};
