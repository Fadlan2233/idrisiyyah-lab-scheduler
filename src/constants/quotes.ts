/**
 * constants/quotes.ts
 * Kumpulan kutipan hadits dan ayat Al-Quran tentang ilmu dan mengajar.
 * Digunakan untuk menampilkan kutipan acak di HomeScreen dan notifikasi motivasi.
 */

export const quotes: string[] = [
  "مَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا سَهَّلَ اللَّهُ لَهُ طَرِيقًا إِلَى الْجَنَّةِ\n" +
    '"Barangsiapa menempuh jalan untuk mencari ilmu, Allah akan memudahkan baginya jalan menuju surga." (HR. Muslim, no. 2699)',

  "إِنَّ اللَّهَ وَمَلَائِكَتَهُ وَأَهْلَ السَّمَاوَاتِ وَالْأَرْضِ حَتَّى النَّمْلَةَ فِي جُحْرِهَا لَيُصَلُّونَ عَلَى مُعَلِّمِ النَّاسِ الْخَيْرَ\n" +
    '"Sesungguhnya Allah, para malaikat, dan seluruh penghuni langit dan bumi, sampai semut di sarangnya, bershalawat kepada pengajar kebaikan." (HR. Tirmidzi, no. 2685)',

  "خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ\n" +
    '"Sebaik-baik kalian adalah yang mempelajari Al-Quran dan mengajarkannya." (HR. Bukhari, no. 5027)',

  "الْعِلْمُ نُورٌ يَقْذِفُهُ اللَّهُ فِي قَلْبِ مَنْ يَشَاءُ\n" +
    '"Ilmu adalah cahaya yang Allah tanamkan ke dalam hati siapa yang Dia kehendaki." (Atsar Hasan)',

  "يَرْفَعِ اللَّهُ الَّذِينَ آمَنُوا مِنْكُمْ وَالَّذِينَ أُوتُوا الْعِلْمَ دَرَجَاتٍ\n" +
    '"Allah akan meninggikan orang-orang yang beriman di antaramu dan orang-orang yang diberi ilmu beberapa derajat." (QS. Al-Mujadilah: 11)',

  "بَلِّغُوا عَنِّي وَلَوْ آيَةً\n" +
    '"Sampaikan dariku walau hanya satu ayat." (HR. Bukhari, no. 3461)',

  "مَنْ دَعَا إِلَى هُدًى كَانَ لَهُ مِنَ الْأَجْرِ مِثْلُ أُجُورِ مَنْ تَبِعَهُ\n" +
    '"Barangsiapa mengajak kepada petunjuk, ia mendapat pahala seperti pahala orang yang mengikutinya." (HR. Muslim, no. 2674)',

  "الْعَالِمُ فَضْلُهُ عَلَى الْعَابِدِ كَفَضْلِ الْقَمَرِ لَيْلَةَ الْبَدْرِ عَلَى سَائِرِ الْكَوَاكِبِ\n" +
    '"Keutamaan orang berilmu atas ahli ibadah bagaikan keutamaan bulan purnama atas seluruh bintang." (HR. Abu Dawud, no. 3641)',

  "مَنْ يُرِدِ اللَّهُ بِهِ خَيْرًا يُفَقِّهْهُ فِي الدِّينِ\n" +
    '"Barangsiapa yang Allah kehendaki kebaikan, Dia akan memahamkannya dalam agama." (HR. Bukhari, no. 71)',

  "الْحِكْمَةُ ضَالَّةُ الْمُؤْمِنِ فَحَيْثُ وَجَدَهَا فَهُوَ أَحَقُّ بِهَا\n" +
    '"Hikmah adalah barang hilang milik orang beriman. Di mana pun ia menemukannya, ia paling berhak mengambilnya." (HR. Tirmidzi, no. 2687)',

  "تَعَلَّمُوا الْعِلْمَ فَإِنَّ تَعَلُّمَهُ خَشْيَةٌ، وَطَلَبَهُ عِبَادَةٌ، وَمُذَاكَرَتَهُ تَسْبِيحٌ\n" +
    '"Belajarlah ilmu, karena mempelajarinya adalah rasa takut (kepada Allah), mencarinya adalah ibadah, dan mengulang-ulangnya adalah tasbih." (Atsar Mu\'adz bin Jabal)',

  "إِذَا مَاتَ الْإِنْسَانُ انْقَطَعَ عَمَلُهُ إِلَّا مِنْ ثَلَاثٍ: صَدَقَةٍ جَارِيَةٍ، أَوْ عِلْمٍ يُنْتَفَعُ بِهِ، أَوْ وَلَدٍ صَالِحٍ يَدْعُو لَهُ\n" +
    '"Apabila manusia meninggal, terputuslah amalnya kecuali tiga: sedekah jariyah, ilmu yang bermanfaat, atau anak shalih yang mendoakannya." (HR. Muslim, no. 1631)',
];

/** Mengembalikan kutipan acak dari daftar */
export const getRandomQuote = (): string => {
  const index = Math.floor(Math.random() * quotes.length);
  return quotes[index];
};

/** Kutipan motivasi singkat untuk notifikasi harian tanpa jadwal */
export const motivationalQuotes: string[] = [
  "Assalamu'alaikum, Ustadz. Semoga hari ini penuh keberkahan.",
  "Assalamu'alaikum, Ustadz. Ilmu adalah cahaya, sebarkanlah hari ini.",
  "Assalamu'alaikum, Ustadz. Setiap langkah mengajar adalah ibadah.",
  "Assalamu'alaikum, Ustadz. Semoga Allah memudahkan urusan Anda hari ini.",
  "Assalamu'alaikum, Ustadz. Jadilah teladan dalam ilmu dan amal.",
];