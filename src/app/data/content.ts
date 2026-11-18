import type { MaterialCard, Question } from "../types";

// ISI SEMENTARA: materi dan soal contoh untuk demo. Ganti dengan isi dari tim.
// `misconception` hanya dipakai server tiruan untuk meniru jawaban X-Ray dari LLM.

export type ContentQuestion = Question & { misconception: string };

export type ChapterContent = {
  id: string;
  subtestId: string;
  title: string;
  submateri: string[];
  materials: MaterialCard[];
  warmup: ContentQuestion[];
  latsol: ContentQuestion[];
  similar: ContentQuestion[];
};

export type SubtestContent = { id: string; name: string; short: string };

export const SUBTESTS: SubtestContent[] = [
  { id: "pu", name: "Penalaran Umum", short: "PU" },
  { id: "pbm", name: "Pemahaman Bacaan dan Menulis", short: "PBM" },
];

/** Subtes lain tampil sebagai pulau "segera hadir" di peta. */
export const COMING_SOON = [
  "Pengetahuan dan Pemahaman Umum",
  "Pengetahuan Kuantitatif",
  "Literasi Bahasa Indonesia",
  "Literasi Bahasa Inggris",
  "Penalaran Matematika",
];

function q(
  id: string,
  submateri: string,
  prompt: string,
  options: string[],
  answer: number,
  explanation: string,
  misconception = "",
): ContentQuestion {
  return { id, submateri, prompt, options, answer, explanation, misconception };
}

export const CHAPTERS: ChapterContent[] = [
  {
    id: "pu-1",
    subtestId: "pu",
    title: "Penalaran Deduktif",
    submateri: ["Silogisme", "Implikasi"],
    materials: [
      {
        submateri: "Silogisme",
        rule: "Jika semua A adalah B dan semua B adalah C, maka semua A adalah C. Kesimpulan hanya boleh memakai informasi dari premis.",
        example: "Semua siswa kelas 12 ikut UTBK. Rani siswa kelas 12. Jadi, Rani ikut UTBK.",
        trap: 'Membalik premis. Dari "semua A adalah B" tidak bisa disimpulkan "semua B adalah A".',
      },
      {
        submateri: "Implikasi",
        rule: "Jika p maka q. Pernyataan yang setara adalah kontraposisinya: jika tidak q maka tidak p.",
        example: "Jika hujan, jalan basah. Jalan tidak basah, jadi tidak hujan.",
        trap: 'Dari "jalan basah" tidak bisa disimpulkan "hujan". Jalan bisa basah karena hal lain.',
      },
    ],
    warmup: [
      q(
        "pu1-w1",
        "Silogisme",
        "Semua kucing adalah mamalia. Milo adalah kucing. Kesimpulan yang tepat adalah...",
        [
          "Milo adalah mamalia",
          "Semua mamalia adalah kucing",
          "Milo bukan mamalia",
          "Tidak dapat disimpulkan",
        ],
        0,
        "Milo termasuk kucing, dan semua kucing adalah mamalia, jadi Milo mamalia.",
      ),
    ],
    latsol: [
      q(
        "pu1-l1",
        "Silogisme",
        "Semua peserta lomba membawa kartu. Sebagian peserta lomba adalah siswa SMA. Kesimpulan yang pasti benar adalah...",
        [
          "Semua siswa SMA membawa kartu",
          "Sebagian siswa SMA membawa kartu",
          "Semua yang membawa kartu adalah peserta",
          "Tidak ada siswa SMA yang membawa kartu",
        ],
        1,
        "Siswa SMA yang menjadi peserta pasti membawa kartu, tetapi itu hanya sebagian siswa SMA.",
        'Menganggap "sebagian" sama dengan "semua".',
      ),
      q(
        "pu1-l2",
        "Implikasi",
        "Jika Dina belajar, ia lulus. Dina tidak lulus. Maka...",
        ["Dina belajar", "Dina tidak belajar", "Dina mungkin belajar", "Tidak dapat disimpulkan"],
        1,
        'Kontraposisi dari "jika belajar maka lulus" adalah "jika tidak lulus maka tidak belajar".',
        'Belum memakai kontraposisi: dari "tidak q" bisa disimpulkan "tidak p".',
      ),
      q(
        "pu1-l3",
        "Implikasi",
        "Jika lampu menyala, listrik tersedia. Listrik tersedia. Maka...",
        ["Lampu menyala", "Lampu mati", "Lampu pasti rusak", "Belum tentu lampu menyala"],
        3,
        "Listrik tersedia tidak menjamin lampu menyala. Lampu bisa saja dimatikan.",
        "Menegaskan konsekuen: q benar tidak membuat p pasti benar.",
      ),
      q(
        "pu1-l4",
        "Silogisme",
        "Semua buku di rak A bersampul biru. Buku X bersampul merah. Kesimpulan yang tepat adalah...",
        [
          "Buku X ada di rak A",
          "Buku X bukan dari rak A",
          "Sebagian buku rak A merah",
          "Buku X mungkin dari rak A",
        ],
        1,
        "Semua buku rak A biru, jadi buku bersampul merah tidak mungkin berasal dari rak A.",
        'Lupa bahwa "semua" menutup kemungkinan adanya pengecualian.',
      ),
      q(
        "pu1-l5",
        "Implikasi",
        'Negasi dari "Semua siswa hadir" adalah...',
        [
          "Semua siswa tidak hadir",
          "Ada siswa yang tidak hadir",
          "Tidak ada siswa yang hadir",
          "Sebagian siswa hadir",
        ],
        1,
        'Cukup satu siswa yang tidak hadir untuk membuat "semua siswa hadir" salah.',
        'Negasi "semua" adalah "ada yang tidak", bukan "semua tidak".',
      ),
    ],
    similar: [
      q(
        "pu1-s1",
        "Implikasi",
        "Jika jalan licin, Budi naik bus. Budi tidak naik bus. Maka...",
        ["Jalan licin", "Jalan tidak licin", "Budi naik motor", "Tidak dapat disimpulkan"],
        1,
        "Kontraposisi: tidak naik bus berarti jalan tidak licin.",
        "Belum memakai kontraposisi.",
      ),
      q(
        "pu1-s2",
        "Silogisme",
        "Semua atlet rajin berlatih. Sebagian pelajar adalah atlet. Maka...",
        [
          "Semua pelajar rajin berlatih",
          "Sebagian pelajar rajin berlatih",
          "Semua yang rajin berlatih adalah atlet",
          "Tidak ada pelajar yang rajin berlatih",
        ],
        1,
        "Pelajar yang menjadi atlet pasti rajin berlatih, dan itu hanya sebagian pelajar.",
        'Menganggap "sebagian" sama dengan "semua".',
      ),
    ],
  },
  {
    id: "pu-2",
    subtestId: "pu",
    title: "Penalaran Induktif",
    submateri: ["Pola bilangan", "Generalisasi"],
    materials: [
      {
        submateri: "Pola bilangan",
        rule: "Cari selisih atau rasio antarsuku. Jika selisih tidak tetap, periksa selisih tingkat dua atau pola selang-seling.",
        example: "2, 5, 10, 17, ... Selisihnya 3, 5, 7 (naik 2), jadi suku berikutnya 17 + 9 = 26.",
        trap: "Berhenti di selisih pertama tanpa memeriksa pola dari selisih itu sendiri.",
      },
      {
        submateri: "Generalisasi",
        rule: "Kesimpulan umum dari beberapa pengamatan bersifat kemungkinan. Pilih kesimpulan yang paling didukung data, bukan yang paling luas.",
        example:
          "Lima kelas dengan jadwal belajar rutin mengalami kenaikan nilai. Kesimpulan wajar: jadwal rutin kemungkinan membantu.",
        trap: 'Memilih kesimpulan yang terlalu mutlak, misalnya memakai kata "pasti" atau "semua".',
      },
    ],
    warmup: [
      q(
        "pu2-w1",
        "Pola bilangan",
        "3, 6, 12, 24, ...",
        ["30", "36", "48", "42"],
        2,
        "Setiap suku dikali 2, jadi 24 × 2 = 48.",
      ),
    ],
    latsol: [
      q(
        "pu2-l1",
        "Pola bilangan",
        "1, 4, 9, 16, ...",
        ["20", "25", "24", "32"],
        1,
        "Ini bilangan kuadrat: 1², 2², 3², 4², jadi berikutnya 5² = 25.",
        "Mengira selisihnya tetap, padahal selisih naik 2 setiap langkah (3, 5, 7, 9).",
      ),
      q(
        "pu2-l2",
        "Pola bilangan",
        "2, 3, 5, 8, 12, ...",
        ["15", "16", "17", "18"],
        2,
        "Selisihnya 1, 2, 3, 4, jadi berikutnya ditambah 5: 12 + 5 = 17.",
        "Selisih bertambah 1 setiap langkah, bukan tetap.",
      ),
      q(
        "pu2-l3",
        "Pola bilangan",
        "5, 10, 8, 16, 14, ...",
        ["28", "12", "20", "18"],
        0,
        "Polanya selang-seling: dikali 2 lalu dikurangi 2. Berikutnya 14 × 2 = 28.",
        "Tidak melihat pola selang-seling: kali 2, lalu kurang 2.",
      ),
      q(
        "pu2-l4",
        "Generalisasi",
        "Di enam kota, warga yang rutin bersepeda memiliki tekanan darah lebih stabil. Kesimpulan paling tepat adalah...",
        [
          "Bersepeda pasti menyembuhkan darah tinggi",
          "Bersepeda rutin kemungkinan membantu menjaga tekanan darah",
          "Semua warga kota itu sehat",
          "Warga yang tidak bersepeda pasti sakit",
        ],
        1,
        'Data hanya menunjukkan hubungan, jadi kesimpulan yang aman memakai kata "kemungkinan".',
        "Memilih kesimpulan mutlak, padahal data hanya mendukung kemungkinan.",
      ),
      q(
        "pu2-l5",
        "Pola bilangan",
        "1, 2, 6, 24, ...",
        ["48", "96", "120", "72"],
        2,
        "Pengalinya naik: ×2, ×3, ×4, lalu ×5. Jadi 24 × 5 = 120.",
        "Pengalinya tidak tetap; naik satu setiap langkah.",
      ),
    ],
    similar: [
      q(
        "pu2-s1",
        "Pola bilangan",
        "4, 7, 12, 19, ...",
        ["26", "28", "27", "30"],
        1,
        "Selisih 3, 5, 7, jadi berikutnya +9 = 28.",
        "Selisih naik 2 setiap langkah.",
      ),
      q(
        "pu2-s2",
        "Generalisasi",
        "Sepuluh siswa yang tidur cukup menjelang ujian merasa lebih fokus. Kesimpulan paling tepat adalah...",
        [
          "Tidur cukup kemungkinan membantu fokus",
          "Semua siswa yang fokus tidur delapan jam",
          "Tidur cukup menjamin lulus",
          "Siswa yang kurang tidur pasti gagal",
        ],
        0,
        "Pengamatan terbatas hanya mendukung kesimpulan kemungkinan.",
        "Memilih kesimpulan mutlak.",
      ),
    ],
  },
  {
    id: "pu-3",
    subtestId: "pu",
    title: "Penalaran Kuantitatif",
    submateri: ["Perbandingan", "Persentase"],
    materials: [
      {
        submateri: "Perbandingan",
        rule: "Untuk perbandingan a : b dengan total T, bagian a = a ÷ (a + b) × T.",
        example: "Kelereng merah : biru = 2 : 3, total 40. Merah = 2/5 × 40 = 16.",
        trap: "Membagi total dengan salah satu angka perbandingan, bukan dengan jumlah keduanya.",
      },
      {
        submateri: "Persentase",
        rule: "Naik p% berarti dikali (1 + p/100); turun p% berarti dikali (1 − p/100). Dua perubahan berturut-turut dikalikan, bukan dijumlahkan.",
        example: "Rp100.000 naik 10% lalu turun 10%: 100.000 × 1,1 × 0,9 = Rp99.000.",
        trap: "Mengira naik 10% lalu turun 10% kembali ke harga awal.",
      },
    ],
    warmup: [
      q(
        "pu3-w1",
        "Perbandingan",
        "Uang Ani : Budi = 3 : 1, totalnya Rp80.000. Uang Ani adalah...",
        ["Rp20.000", "Rp60.000", "Rp40.000", "Rp26.000"],
        1,
        "Bagian Ani 3 dari 4 bagian: 3/4 × 80.000 = Rp60.000.",
      ),
    ],
    latsol: [
      q(
        "pu3-l1",
        "Perbandingan",
        "Perbandingan siswa putra : putri = 4 : 5. Jika ada 36 siswa, banyak siswa putri adalah...",
        ["16", "20", "25", "18"],
        1,
        "Jumlah bagian 4 + 5 = 9. Putri = 5/9 × 36 = 20.",
        "Membagi total dengan 5 saja; seharusnya dengan jumlah bagian, 4 + 5 = 9.",
      ),
      q(
        "pu3-l2",
        "Persentase",
        "Harga Rp200.000 didiskon 25%. Harga setelah diskon adalah...",
        ["Rp150.000", "Rp175.000", "Rp50.000", "Rp125.000"],
        0,
        "Diskon 25% = Rp50.000, jadi harga akhir Rp150.000.",
        "Tertukar antara besar diskon (Rp50.000) dan harga akhir.",
      ),
      q(
        "pu3-l3",
        "Persentase",
        "Harga naik 20% lalu turun 20%. Dibanding harga awal, harga akhir...",
        ["Sama", "Naik 4%", "Turun 4%", "Turun 20%"],
        2,
        "1,2 × 0,8 = 0,96, jadi harga akhir 4% lebih rendah.",
        "Menjumlahkan persentase; perubahan berturut-turut harus dikalikan.",
      ),
      q(
        "pu3-l4",
        "Perbandingan",
        "Peta berskala 1 : 200.000. Jarak 3 cm di peta sama dengan...",
        ["6 km", "60 km", "600 m", "0,6 km"],
        0,
        "3 × 200.000 = 600.000 cm = 6 km.",
        "Salah mengubah satuan: 600.000 cm adalah 6 km.",
      ),
      q(
        "pu3-l5",
        "Persentase",
        "Nilai naik dari 60 menjadi 75. Persentase kenaikannya adalah...",
        ["15%", "20%", "25%", "75%"],
        2,
        "Kenaikan 15 dibagi nilai awal 60 = 25%.",
        "Membagi selisih dengan nilai akhir; seharusnya dengan nilai awal.",
      ),
    ],
    similar: [
      q(
        "pu3-s1",
        "Perbandingan",
        "Perbandingan kopi : gula = 2 : 3, totalnya 250 gram. Berat gula adalah...",
        ["100 gram", "150 gram", "125 gram", "83 gram"],
        1,
        "Gula 3/5 × 250 = 150 gram.",
        "Belum membagi dengan jumlah bagian.",
      ),
      q(
        "pu3-s2",
        "Persentase",
        "Harga Rp50.000 naik 10%, lalu naik 10% lagi. Harga akhirnya adalah...",
        ["Rp60.000", "Rp60.500", "Rp55.000", "Rp61.000"],
        1,
        "50.000 × 1,1 × 1,1 = Rp60.500.",
        "Menjumlahkan persentase menjadi 20%.",
      ),
    ],
  },
  {
    id: "pbm-1",
    subtestId: "pbm",
    title: "Ejaan dan Tanda Baca",
    submateri: ["Huruf kapital", "Tanda baca"],
    materials: [
      {
        submateri: "Huruf kapital",
        rule: "Huruf kapital dipakai di awal kalimat, nama orang, nama geografi, nama lembaga, dan judul. Kata umum dan arah mata angin tanpa nama diri ditulis kecil.",
        example: 'Kami berlibur ke Danau Toba. Kata "Danau" kapital karena bagian dari nama diri.',
        trap: 'Memberi kapital pada kata umum, misalnya "pergi ke Pasar" atau "arah Selatan".',
      },
      {
        submateri: "Tanda baca",
        rule: "Koma dipakai sebelum kata penghubung tetapi, melainkan, dan sedangkan, serta setelah anak kalimat yang mendahului induk kalimat.",
        example: "Karena hujan deras, pertandingan ditunda.",
        trap: 'Memberi koma sebelum "karena" jika anak kalimat ada di belakang: "Pertandingan ditunda karena hujan."',
      },
    ],
    warmup: [
      q(
        "pbm1-w1",
        "Huruf kapital",
        "Penulisan yang tepat adalah...",
        [
          "Kami pergi ke pulau Bali.",
          "Kami pergi ke Pulau Bali.",
          "kami pergi ke pulau bali.",
          "Kami Pergi ke Pulau Bali.",
        ],
        1,
        '"Pulau Bali" adalah nama geografi, jadi kedua kata ditulis kapital.',
      ),
    ],
    latsol: [
      q(
        "pbm1-l1",
        "Huruf kapital",
        "Kalimat dengan huruf kapital yang tepat adalah...",
        [
          "Ayah bekerja di kantor Gubernur.",
          "Ayah bekerja di Kantor Gubernur Jawa Barat.",
          "ayah bekerja di Kantor gubernur.",
          "Ayah Bekerja di Kantor Gubernur.",
        ],
        1,
        '"Kantor Gubernur Jawa Barat" adalah nama lembaga, jadi setiap kata ditulis kapital.',
        'Kata "gubernur" baru kapital jika menjadi bagian nama lembaga atau diikuti nama diri.',
      ),
      q(
        "pbm1-l2",
        "Huruf kapital",
        "Penulisan arah yang tepat adalah...",
        [
          "Rumahnya di sebelah Utara sekolah.",
          "Mereka tinggal di Jawa Timur.",
          "Kami menuju arah Barat.",
          "Angin bertiup dari Selatan.",
        ],
        1,
        '"Jawa Timur" adalah nama provinsi. Arah mata angin biasa ditulis kecil.',
        "Arah mata angin ditulis kecil, kecuali bagian dari nama geografi.",
      ),
      q(
        "pbm1-l3",
        "Tanda baca",
        "Kalimat dengan tanda koma yang tepat adalah...",
        [
          "Saya ingin ikut, tetapi sedang sakit.",
          "Saya ingin ikut tetapi, sedang sakit.",
          "Saya, ingin ikut tetapi sedang sakit.",
          "Saya ingin ikut tetapi sedang sakit,",
        ],
        0,
        'Koma ditaruh sebelum kata penghubung "tetapi".',
        'Koma ditaruh sebelum "tetapi", bukan sesudahnya.',
      ),
      q(
        "pbm1-l4",
        "Tanda baca",
        "Kalimat dengan tanda koma yang tepat adalah...",
        [
          "Kami pulang, karena hujan.",
          "Karena hujan kami pulang.",
          "Karena hujan, kami pulang.",
          "Karena, hujan kami pulang.",
        ],
        2,
        'Anak kalimat "karena hujan" ada di depan, jadi diikuti koma.',
        "Koma dipakai setelah anak kalimat yang berada di depan induk kalimat.",
      ),
      q(
        "pbm1-l5",
        "Huruf kapital",
        "Penulisan judul yang tepat adalah...",
        [
          "Belajar Dari Kesalahan",
          "Belajar dari Kesalahan",
          "belajar dari kesalahan",
          "Belajar dari kesalahan",
        ],
        1,
        'Dalam judul, kata tugas seperti "dari" ditulis kecil, kata lain kapital.',
        "Kata tugas seperti dari, di, dan ke dalam judul ditulis kecil.",
      ),
    ],
    similar: [
      q(
        "pbm1-s1",
        "Huruf kapital",
        "Penulisan yang tepat adalah...",
        [
          "Ia kuliah di universitas Indonesia.",
          "Ia kuliah di Universitas Indonesia.",
          "Ia Kuliah di Universitas Indonesia.",
          "ia kuliah di universitas indonesia.",
        ],
        1,
        '"Universitas Indonesia" adalah nama lembaga.',
        "Bagian nama lembaga ditulis kapital.",
      ),
      q(
        "pbm1-s2",
        "Tanda baca",
        "Kalimat dengan tanda koma yang tepat adalah...",
        [
          "Jika sempat, aku akan datang.",
          "Jika sempat aku, akan datang.",
          "Aku akan datang, jika sempat.",
          "Jika, sempat aku akan datang.",
        ],
        0,
        "Anak kalimat di depan diikuti koma.",
        "Koma setelah anak kalimat yang berada di depan.",
      ),
    ],
  },
  {
    id: "pbm-2",
    subtestId: "pbm",
    title: "Kalimat Efektif",
    submateri: ["Kehematan", "Kelogisan"],
    materials: [
      {
        submateri: "Kehematan",
        rule: 'Hindari kata yang maknanya berulang, misalnya "naik ke atas", "para siswa-siswa", atau "sangat ... sekali".',
        example: 'Para siswa berkumpul di aula, bukan "para siswa-siswa".',
        trap: 'Memakai dua penanda jamak sekaligus, seperti "banyak" dan bentuk ulang.',
      },
      {
        submateri: "Kelogisan",
        rule: "Kalimat efektif harus masuk akal dan subjeknya jelas. Kata depan di awal kalimat bisa menghilangkan subjek.",
        example: 'Rapat itu membahas jadwal ujian, bukan "Dalam rapat itu membahas jadwal ujian".',
        trap: '"Waktu dan tempat kami persilakan" tidak logis karena waktu dan tempat tidak bisa dipersilakan.',
      },
    ],
    warmup: [
      q(
        "pbm2-w1",
        "Kehematan",
        "Kalimat yang efektif adalah...",
        [
          "Mereka naik ke atas panggung.",
          "Mereka naik ke panggung.",
          "Mereka naik ke atas ke panggung.",
          "Mereka pada naik ke atas panggung.",
        ],
        1,
        '"Naik" sudah bermakna ke atas, jadi "ke atas" tidak perlu.',
      ),
    ],
    latsol: [
      q(
        "pbm2-l1",
        "Kehematan",
        "Kalimat yang hemat adalah...",
        [
          "Para hadirin-hadirin dimohon berdiri.",
          "Para hadirin dimohon berdiri.",
          "Hadirin-hadirin para dimohon berdiri.",
          "Para hadirin semua dimohon berdiri.",
        ],
        1,
        '"Para" sudah menyatakan jamak.',
        '"Para" sudah jamak, jadi tidak perlu bentuk ulang.',
      ),
      q(
        "pbm2-l2",
        "Kehematan",
        "Kalimat yang efektif adalah...",
        [
          "Banyak buku-buku di perpustakaan.",
          "Banyak buku di perpustakaan.",
          "Banyak sekali buku-buku di perpustakaan.",
          "Buku-buku banyak sekali di perpustakaan semua.",
        ],
        1,
        '"Banyak" sudah menyatakan jamak.',
        '"Banyak" sudah jamak; bentuk ulang "buku-buku" berlebihan.',
      ),
      q(
        "pbm2-l3",
        "Kelogisan",
        "Kalimat yang subjeknya jelas adalah...",
        [
          "Dalam penelitian ini membahas pola tidur.",
          "Penelitian ini membahas pola tidur.",
          "Di penelitian ini membahas pola tidur.",
          "Penelitian ini dalam membahas pola tidur.",
        ],
        1,
        '"Penelitian ini" menjadi subjek yang jelas.',
        'Kata depan "dalam" di awal membuat kalimat kehilangan subjek.',
      ),
      q(
        "pbm2-l4",
        "Kelogisan",
        "Kalimat yang logis adalah...",
        [
          "Waktu dan tempat kami persilakan.",
          "Kepada Bapak Kepala Sekolah, waktu kami persilakan.",
          "Bapak Kepala Sekolah kami persilakan memberi sambutan.",
          "Waktu kami persilakan kepada sambutan.",
        ],
        2,
        "Yang dipersilakan adalah orang.",
        "Yang dipersilakan adalah orang, bukan waktu atau tempat.",
      ),
      q(
        "pbm2-l5",
        "Kehematan",
        "Kalimat yang efektif adalah...",
        [
          "Ia sangat senang sekali menerima hadiah.",
          "Ia sangat senang menerima hadiah.",
          "Ia senang sekali sangat menerima hadiah.",
          "Ia amat sangat senang menerima hadiah.",
        ],
        1,
        "Cukup satu penguat makna.",
        '"Sangat" dan "sekali" bermakna sama; cukup pakai salah satu.',
      ),
    ],
    similar: [
      q(
        "pbm2-s1",
        "Kehematan",
        "Kalimat yang hemat adalah...",
        [
          "Kami mundur ke belakang.",
          "Kami mundur.",
          "Kami mundur ke belakang lagi.",
          "Kami pada mundur ke belakang.",
        ],
        1,
        '"Mundur" sudah bermakna ke belakang.',
        "Kata dengan makna berulang.",
      ),
      q(
        "pbm2-s2",
        "Kelogisan",
        "Kalimat yang subjeknya jelas adalah...",
        [
          "Bagi siswa yang terlambat harus melapor.",
          "Siswa yang terlambat harus melapor.",
          "Untuk siswa yang terlambat harus melapor.",
          "Kepada siswa terlambat harus melapor.",
        ],
        1,
        'Tanpa kata depan, "siswa yang terlambat" menjadi subjek.',
        "Kata depan di awal menghilangkan subjek.",
      ),
    ],
  },
];

// ISI SEMENTARA: 12 soal diagnostik, dua soal untuk setiap submateri.
export const DIAGNOSTIC: ContentQuestion[] = [
  q(
    "d1",
    "Silogisme",
    "Semua dokter memakai jas putih. Rudi memakai jas putih. Kesimpulan yang tepat adalah...",
    [
      "Rudi dokter",
      "Rudi bukan dokter",
      "Belum tentu Rudi dokter",
      "Semua yang berjas putih dokter",
    ],
    2,
    "Premis tidak menyatakan bahwa semua yang berjas putih adalah dokter.",
  ),
  q(
    "d2",
    "Silogisme",
    "Semua anggota klub sains suka membaca. Sebagian anggota klub sains ikut olimpiade. Maka...",
    [
      "Sebagian peserta olimpiade suka membaca",
      "Semua peserta olimpiade anggota klub",
      "Semua yang suka membaca ikut olimpiade",
      "Tidak ada yang ikut olimpiade",
    ],
    0,
    "Anggota klub yang ikut olimpiade pasti suka membaca.",
  ),
  q(
    "d3",
    "Implikasi",
    "Jika toko buka, Sari berbelanja. Sari tidak berbelanja. Maka...",
    ["Toko buka", "Toko tutup", "Sari di rumah", "Tidak dapat disimpulkan"],
    1,
    "Kontraposisi: tidak berbelanja berarti toko tidak buka.",
  ),
  q(
    "d4",
    "Implikasi",
    'Pernyataan yang setara dengan "Jika rajin, maka pintar" adalah...',
    [
      "Jika pintar, maka rajin",
      "Jika tidak rajin, maka tidak pintar",
      "Jika tidak pintar, maka tidak rajin",
      "Rajin dan pintar",
    ],
    2,
    "Kontraposisi setara dengan pernyataan awal.",
  ),
  q(
    "d5",
    "Pola bilangan",
    "3, 5, 9, 15, 23, ...",
    ["31", "33", "35", "29"],
    1,
    "Selisih 2, 4, 6, 8, jadi berikutnya +10 = 33.",
  ),
  q(
    "d6",
    "Pola bilangan",
    "2, 6, 18, 54, ...",
    ["162", "108", "72", "216"],
    0,
    "Setiap suku dikali 3.",
  ),
  q(
    "d7",
    "Persentase",
    "Diskon 30% dari Rp150.000 adalah...",
    ["Rp45.000", "Rp105.000", "Rp50.000", "Rp30.000"],
    0,
    "30% × 150.000 = 45.000.",
  ),
  q(
    "d8",
    "Persentase",
    "Harga naik 50% lalu turun 50%. Dibanding harga awal, harga akhir...",
    ["Sama", "Turun 25%", "Naik 25%", "Turun 50%"],
    1,
    "1,5 × 0,5 = 0,75.",
  ),
  q(
    "d9",
    "Tanda baca",
    "Kalimat dengan tanda koma yang tepat adalah...",
    [
      "Meskipun lelah, ia tetap belajar.",
      "Meskipun, lelah ia tetap belajar.",
      "Ia tetap belajar, meskipun lelah,",
      "Meskipun lelah ia, tetap belajar.",
    ],
    0,
    "Anak kalimat di depan diikuti koma.",
  ),
  q(
    "d10",
    "Tanda baca",
    "Kalimat dengan tanda koma yang tepat adalah...",
    [
      "Rani pandai tetapi, malas.",
      "Rani pandai, tetapi malas.",
      "Rani, pandai tetapi malas.",
      "Rani pandai tetapi malas,",
    ],
    1,
    'Koma sebelum "tetapi".',
  ),
  q(
    "d11",
    "Kehematan",
    "Kalimat yang hemat adalah...",
    [
      "Mereka saling tolong-menolong.",
      "Mereka tolong-menolong.",
      "Mereka saling bertolong-tolongan.",
      "Mereka saling tolong-menolong satu sama lain.",
    ],
    1,
    '"Tolong-menolong" sudah bermakna saling.',
  ),
  q(
    "d12",
    "Kehematan",
    "Kalimat yang hemat adalah...",
    [
      "Agar supaya lulus, ia belajar.",
      "Agar lulus, ia belajar.",
      "Supaya agar lulus, ia belajar.",
      "Agar supaya bisa lulus, ia belajar.",
    ],
    1,
    '"Agar" dan "supaya" bermakna sama.',
  ),
];

export function findChapter(id: string) {
  return CHAPTERS.find((c) => c.id === id);
}

export function subtestOf(chapter: ChapterContent) {
  return SUBTESTS.find((s) => s.id === chapter.subtestId)!;
}
