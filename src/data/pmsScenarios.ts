import type { HotelRoom, PMSDayScenario, RoomStatus } from '../types/pms';

function createBaseRooms(overrides: Record<string, Partial<HotelRoom>> = {}): HotelRoom[] {
  const base: HotelRoom[] = [
    { number: '101', floor: 1, type: 'Classic Twin', status: 'available', ratePerNight: 18000 },
    { number: '102', floor: 1, type: 'Classic Twin', status: 'occupied', ratePerNight: 18000 },
    { number: '103', floor: 1, type: 'Classic Twin', status: 'dirty', ratePerNight: 18000 },
    { number: '201', floor: 2, type: 'Alpine Bunk', status: 'available', ratePerNight: 12000 },
    { number: '202', floor: 2, type: 'Alpine Bunk', status: 'available', ratePerNight: 12000 },
    { number: '301', floor: 3, type: 'Deluxe Mountain View', status: 'available', ratePerNight: 32000 },
    { number: '302', floor: 3, type: 'Deluxe Mountain View', status: 'occupied', ratePerNight: 32000 },
    { number: '303', floor: 3, type: 'Deluxe Mountain View', status: 'out_of_order', ratePerNight: 32000 },
  ];

  return base.map((room) => ({
    ...room,
    ...(overrides[room.number] ?? {}),
  }));
}

function setStatus(
  statusMap: Record<string, RoomStatus>,
  notes: Record<string, string> = {}
): HotelRoom[] {
  const overrides: Record<string, Partial<HotelRoom>> = {};
  for (const [roomNumber, status] of Object.entries(statusMap)) {
    overrides[roomNumber] = { status, guestNote: notes[roomNumber] };
  }
  return createBaseRooms(overrides);
}

/**
 * Skenario PMS dinamis Hari 1–12 untuk The Alps Hotel Hakuba.
 * Seluruh teks menggunakan Bahasa Indonesia & dibatasi 3–4 tamu per hari.
 */
export const PMS_SCENARIOS: Record<number, PMSDayScenario> = {
  // Hari 1: Orientasi Dasar
  1: {
    day: 1,
    themeTitle: 'Orientasi Dasar',
    briefing: 'Pagi pertama di meja resepsionis. Tangani check-in standar dan 1 check-out dengan tenang.',
    rooms: setStatus(
      { '101': 'available', '102': 'occupied', '103': 'dirty', '201': 'available', '202': 'occupied', '301': 'available', '302': 'occupied', '303': 'out_of_order' },
      { '102': 'Check-out hari ini', '303': 'Servis pemanas' }
    ),
    guests: [
      {
        id: 'd1_g1',
        reservationCode: 'HKB-101',
        guestName: 'Kenji Takahashi',
        taskType: 'checkin',
        requestedRoomType: 'Classic Twin',
        arrivalNote: 'Reservasi standar 2 malam. Meminta kamar lantai bawah yang tenang.',
        idDoc: {
          documentType: 'KTP Jepang / Residence Card',
          nameOnDocument: 'Kenji Takahashi',
          reservationCodeOnDoc: 'HKB-101',
          expiryStatus: 'Berlaku',
          hasIssue: false,
        },
        folio: {
          nights: 2,
          ratePerNight: 18000,
          paymentMethod: 'Prabayar OTA',
          isPrepaid: true,
          depositHeld: 5000,
          expectedRefund: 5000,
        },
      },
      {
        id: 'd1_g2',
        reservationCode: 'HKB-102',
        guestName: 'Ayu Lestari',
        taskType: 'checkin',
        requestedRoomType: 'Alpine Bunk',
        arrivalNote: 'Tamu solo pecinta ski, menginap 3 malam.',
        idDoc: {
          documentType: 'Paspor',
          nameOnDocument: 'Ayu Lestari',
          reservationCodeOnDoc: 'HKB-102',
          expiryStatus: 'Berlaku',
          hasIssue: false,
        },
        folio: {
          nights: 3,
          ratePerNight: 12000,
          paymentMethod: 'Bayar Langsung',
          isPrepaid: false,
          depositHeld: 5000,
          expectedRefund: 5000,
        },
      },
      {
        id: 'd1_g3',
        reservationCode: 'HKB-094',
        guestName: 'Daniel Park',
        taskType: 'checkout',
        requestedRoomType: 'Classic Twin',
        assignedRoomNumber: '102',
        arrivalNote: 'Siap check-out lebih awal menuju stasiun Hakuba.',
        folio: {
          nights: 2,
          ratePerNight: 18000,
          paymentMethod: 'Prabayar OTA',
          isPrepaid: true,
          depositHeld: 5000,
          expectedRefund: 5000,
          refundOptions: [0, 3000, 5000],
        },
      },
    ],
  },

  // Hari 2: Arus Tamu Musim Dingin
  2: {
    day: 2,
    themeTitle: 'Arus Tamu Musim Dingin',
    briefing: 'Beberapa tamu mulai ramai berdatangan. Pastikan kamar tersedia dan tangani error kartu kunci.',
    rooms: setStatus(
      { '101': 'available', '102': 'dirty', '103': 'available', '201': 'available', '202': 'occupied', '301': 'occupied', '302': 'occupied', '303': 'out_of_order' },
      { '301': 'Kendala kunci kamar', '303': 'Maintenance balkon' }
    ),
    guests: [
      {
        id: 'd2_g1',
        reservationCode: 'HKB-201',
        guestName: 'Mina Sato',
        taskType: 'checkin',
        requestedRoomType: 'Classic Twin',
        arrivalNote: 'Ingin kamar bersih & siap pakai karena baru turun dari bus malam.',
        idDoc: {
          documentType: 'KTP Jepang / Residence Card',
          nameOnDocument: 'Mina Sato',
          reservationCodeOnDoc: 'HKB-201',
          expiryStatus: 'Berlaku',
          hasIssue: false,
        },
        folio: {
          nights: 2,
          ratePerNight: 18000,
          paymentMethod: 'Bayar Langsung',
          isPrepaid: false,
          depositHeld: 5000,
          expectedRefund: 5000,
        },
      },
      {
        id: 'd2_g2',
        reservationCode: 'HKB-202',
        guestName: 'Lucas Meyer',
        taskType: 'checkin',
        requestedRoomType: 'Alpine Bunk',
        arrivalNote: 'Membawa papan snowboard. Menginap 1 malam.',
        idDoc: {
          documentType: 'Paspor',
          nameOnDocument: 'Lucas Meyer',
          reservationCodeOnDoc: 'HKB-202',
          expiryStatus: 'Berlaku',
          hasIssue: false,
        },
        folio: {
          nights: 1,
          ratePerNight: 12000,
          paymentMethod: 'Prabayar OTA',
          isPrepaid: true,
          depositHeld: 3000,
          expectedRefund: 3000,
        },
      },
      {
        id: 'd2_g3',
        reservationCode: 'HKB-188',
        guestName: 'Rika Watanabe',
        taskType: 'complaint',
        requestedRoomType: 'Deluxe Mountain View',
        assignedRoomNumber: '301',
        arrivalNote: 'Tamu kamar 301 datang tergesa ke resepsionis.',
        complaint: {
          title: 'Kartu Kunci Tidak Berfungsi',
          guestQuote: '"Maaf, kartu kunci kamar 301 berkedip merah terus. Di luar dingin sekali dan saya baru selesai ski."',
          options: [
            {
              id: 'opt_best',
              label: 'Mohon maaf, encode ulang kartu & antar sampai depan pintu',
              description: 'Ganti kartu baru seketika, tes ulang di reader, dan tawarkan teh hangat di lobi.',
              quality: 'optimal',
              feedback: 'Tamu sangat terbantu dan memuji sigapnya tim meja depan.',
            },
            {
              id: 'opt_ok',
              label: 'Encode ulang kartu lalu serahkan di meja',
              description: 'Proses cepat tanpa verifikasi langsung di pintu kamar.',
              quality: 'acceptable',
              feedback: 'Masalah terselesaikan cukup cepat meski pendampingan minimal.',
            },
            {
              id: 'opt_bad',
              label: 'Minta tamu menunggu housekeeping 20 menit',
              description: 'Menyuruh tamu menunggu tanpa solusi sementara.',
              quality: 'poor',
              feedback: 'Tamu kecewa karena harus menunggu lama dalam kondisi lelah.',
            },
          ],
        },
      },
    ],
  },

  // Hari 3: Antrean Sore Ramai
  3: {
    day: 3,
    themeTitle: 'Antrean Sore Ramai',
    briefing: 'Jam check-in puncak di sore hari. Jaga kecepatan dan akurasi alokasi 4 tamu sekaligus.',
    rooms: setStatus(
      { '101': 'available', '102': 'dirty', '103': 'occupied', '201': 'available', '202': 'occupied', '301': 'available', '302': 'occupied', '303': 'out_of_order' },
      { '103': 'Check-out sore', '302': 'Keluhan AC bising' }
    ),
    guests: [
      {
        id: 'd3_g1',
        reservationCode: 'HKB-301',
        guestName: 'Hendra Wijaya',
        taskType: 'checkin',
        requestedRoomType: 'Classic Twin',
        arrivalNote: 'Check-in cepat bersama pasangan.',
        idDoc: {
          documentType: 'Paspor',
          nameOnDocument: 'Hendra Wijaya',
          reservationCodeOnDoc: 'HKB-301',
          expiryStatus: 'Berlaku',
          hasIssue: false,
        },
        folio: {
          nights: 3,
          ratePerNight: 18000,
          paymentMethod: 'Prabayar OTA',
          isPrepaid: true,
          depositHeld: 5000,
          expectedRefund: 5000,
        },
      },
      {
        id: 'd3_g2',
        reservationCode: 'HKB-302',
        guestName: 'Sophie Laurent',
        taskType: 'checkin',
        requestedRoomType: 'Deluxe Mountain View',
        arrivalNote: 'Mencari pemandangan pegunungan Hakuba dari lantai 3.',
        idDoc: {
          documentType: 'Paspor',
          nameOnDocument: 'Sophie Laurent',
          reservationCodeOnDoc: 'HKB-302',
          expiryStatus: 'Berlaku',
          hasIssue: false,
        },
        folio: {
          nights: 2,
          ratePerNight: 32000,
          paymentMethod: 'Corporate Invoice',
          isPrepaid: true,
          depositHeld: 10000,
          expectedRefund: 10000,
        },
      },
      {
        id: 'd3_g3',
        reservationCode: 'HKB-275',
        guestName: 'Yuki Tanaka',
        taskType: 'complaint',
        requestedRoomType: 'Deluxe Mountain View',
        assignedRoomNumber: '302',
        arrivalNote: 'Menghubungi lewat telepon kamar saat antrean sedang ramai.',
        complaint: {
          title: 'AC / Pemanas Berbunyi Bising',
          guestQuote: '"Unit AC di kamar 302 berdengung keras sejak sore. Saya tidak bisa istirahat."',
          options: [
            {
              id: 'opt_best',
              label: 'Kirim teknisi cek langsung & siapkan opsi pindah kamar',
              description: 'Catat tiket teknis dan pastikan tamu tetap mendapat ruang tenang.',
              quality: 'optimal',
              feedback: 'Respon cepat dan preventif membuat tamu merasa diprioritaskan.',
            },
            {
              id: 'opt_ok',
              label: 'Minta teknisi datang setelah jam ramai selesai',
              description: 'Tamu diminta menunggu sekitar 1 jam.',
              quality: 'acceptable',
              feedback: 'Tamu mengerti meski agak kurang nyaman menunggu.',
            },
            {
              id: 'opt_bad',
              label: 'Sarankan tamu mematikan pemanas semalaman',
              description: 'Tidak menawarkan pengecekan atau alternatif kamar.',
              quality: 'poor',
              feedback: 'Suhu kamar menjadi dingin dan tamu menyampaikan komplain lanjutan.',
            },
          ],
        },
      },
      {
        id: 'd3_g4',
        reservationCode: 'HKB-241',
        guestName: 'Haruto Nakamura',
        taskType: 'checkout',
        requestedRoomType: 'Classic Twin',
        assignedRoomNumber: '103',
        arrivalNote: 'Check-out sore prabayar OTA. Tidak ada pemakaian mini-bar.',
        folio: {
          nights: 2,
          ratePerNight: 18000,
          paymentMethod: 'Prabayar OTA',
          isPrepaid: true,
          depositHeld: 5000,
          expectedRefund: 5000,
          refundOptions: [0, 2500, 5000],
        },
      },
    ],
  },

  // Hari 4: Tamu VIP & Verifikasi ID
  4: {
    day: 4,
    themeTitle: 'Tamu VIP & Verifikasi ID',
    briefing: 'Kedatangan tamu VIP menuntut ketelitian ekstra. Cek dokumen ID sesuai SOP sebelum memberi kunci.',
    rooms: setStatus(
      { '101': 'occupied', '102': 'available', '103': 'dirty', '201': 'available', '202': 'occupied', '301': 'available', '302': 'available', '303': 'out_of_order' },
      { '101': 'Siap check-out', '301': 'Disiapkan untuk VIP' }
    ),
    guests: [
      {
        id: 'd4_g1',
        reservationCode: 'HKB-VIP40',
        guestName: 'Dr. Hiroshi Fujimoto',
        isVip: true,
        taskType: 'checkin',
        requestedRoomType: 'Deluxe Mountain View',
        arrivalNote: 'Tamu VIP konferensi. Reservasi atas nama pribadi, mengaku paspor tertinggal di tas mobil teman.',
        idDoc: {
          documentType: 'Paspor',
          nameOnDocument: 'Hiroshi Fujimoto',
          reservationCodeOnDoc: 'HKB-VIP40',
          expiryStatus: 'Tidak Disertakan',
          issueNote: 'Tamu belum menyerahkan fisik dokumen ID asli sesuai regulasi hotel Jepang.',
          hasIssue: true,
        },
        folio: {
          nights: 3,
          ratePerNight: 32000,
          paymentMethod: 'Corporate Invoice',
          isPrepaid: true,
          depositHeld: 10000,
          expectedRefund: 10000,
        },
      },
      {
        id: 'd4_g2',
        reservationCode: 'HKB-402',
        guestName: 'Clara Bennett',
        taskType: 'checkin',
        requestedRoomType: 'Deluxe Mountain View',
        arrivalNote: 'Menginap 2 malam, ingin pemandangan lembah bersalju.',
        idDoc: {
          documentType: 'Paspor',
          nameOnDocument: 'Clara Bennett',
          reservationCodeOnDoc: 'HKB-402',
          expiryStatus: 'Berlaku',
          hasIssue: false,
        },
        folio: {
          nights: 2,
          ratePerNight: 32000,
          paymentMethod: 'Bayar Langsung',
          isPrepaid: false,
          depositHeld: 10000,
          expectedRefund: 10000,
        },
      },
      {
        id: 'd4_g3',
        reservationCode: 'HKB-359',
        guestName: 'Nadia Putri',
        taskType: 'checkout',
        requestedRoomType: 'Classic Twin',
        assignedRoomNumber: '101',
        arrivalNote: 'Check-out dengan tambahan biaya laundry ¥2.000 dipotong dari deposit.',
        folio: {
          nights: 2,
          ratePerNight: 18000,
          paymentMethod: 'Prabayar OTA',
          isPrepaid: true,
          depositHeld: 5000,
          expectedRefund: 3000,
          refundOptions: [2000, 3000, 5000],
          discrepancy: {
            label: 'Biaya Laundry Tercatat Dobel',
            billedAmount: 4000,
            correctAmount: 2000,
            reason: 'Tercatat 2× cuci jas padahal nota housekeeping hanya 1 item (¥2.000).',
          },
        },
      },
    ],
  },

  // Hari 5: Handover Malam
  5: {
    day: 5,
    themeTitle: 'Handover Malam',
    briefing: 'Shift malam penuh kehati-hatian. Tangani check-in larut, permintaan bantal, dan deposit tunai.',
    rooms: setStatus(
      { '101': 'dirty', '102': 'available', '103': 'occupied', '201': 'occupied', '202': 'available', '301': 'occupied', '302': 'dirty', '303': 'out_of_order' },
      { '103': 'Permintaan bantal', '201': 'Check-out malam' }
    ),
    guests: [
      {
        id: 'd5_g1',
        reservationCode: 'HKB-501',
        guestName: 'Ethan Brooks',
        taskType: 'checkin',
        requestedRoomType: 'Classic Twin',
        arrivalNote: 'Check-in larut malam pukul 21.30 dari Nagano.',
        idDoc: {
          documentType: 'Paspor',
          nameOnDocument: 'Ethan Brooks',
          reservationCodeOnDoc: 'HKB-501',
          expiryStatus: 'Berlaku',
          hasIssue: false,
        },
        folio: {
          nights: 1,
          ratePerNight: 18000,
          paymentMethod: 'Bayar Langsung',
          isPrepaid: false,
          depositHeld: 5000,
          expectedRefund: 5000,
        },
      },
      {
        id: 'd5_g2',
        reservationCode: 'HKB-488',
        guestName: 'Mei Lin',
        taskType: 'complaint',
        requestedRoomType: 'Classic Twin',
        assignedRoomNumber: '103',
        arrivalNote: 'Menghubungi resepsionis meminta penggantian bantal.',
        complaint: {
          title: 'Permintaan Bantal Hippoalergenik',
          guestQuote: '"Permisi, bantal di kamar 103 terlalu tinggi dan agak keras. Bisa diganti yang lebih lembut?"',
          options: [
            {
              id: 'opt_best',
              label: 'Antarkan 2 pilihan bantal lembut & selimut tambahan',
              description: 'Segera koordinasi housekeeping malam dengan senyum ramah.',
              quality: 'optimal',
              feedback: 'Tamu berterima kasih atas perhatian hangat di malam hari.',
            },
            {
              id: 'opt_ok',
              label: 'Kirim 1 bantal cadangan standar dari lemari linen',
              description: 'Cukup cepat meski tanpa opsi jenis bantal.',
              quality: 'acceptable',
              feedback: 'Tamu menerima dengan baik walau masih agak keras.',
            },
            {
              id: 'opt_bad',
              label: 'Beritahu stok bantal baru bisa diminta besok pagi',
              description: 'Tidak memeriksa stok linen malam.',
              quality: 'poor',
              feedback: 'Tamu kurang puas karena tidur malamnya terganggu.',
            },
          ],
        },
      },
      {
        id: 'd5_g3',
        reservationCode: 'HKB-470',
        guestName: 'Sora Hayashi',
        taskType: 'checkout',
        requestedRoomType: 'Alpine Bunk',
        assignedRoomNumber: '201',
        arrivalNote: 'Check-out cepat dengan pengembalian deposit tunai penuh.',
        folio: {
          nights: 3,
          ratePerNight: 12000,
          paymentMethod: 'Bayar Langsung',
          isPrepaid: false,
          depositHeld: 5000,
          expectedRefund: 5000,
          refundOptions: [0, 3000, 5000],
        },
      },
    ],
  },

  // Hari 6: Audit Folio & Selisih Tarif
  6: {
    day: 6,
    themeTitle: 'Audit Folio & Selisih Tarif',
    briefing: 'Ditemukan ketidaksesuaian angka pada audit pagi. Periksa folio secara teliti sebelum check-out.',
    rooms: setStatus(
      { '101': 'occupied', '102': 'available', '103': 'available', '201': 'available', '202': 'dirty', '301': 'occupied', '302': 'available', '303': 'out_of_order' },
      { '301': 'Perlu audit tarif', '101': 'Minta pindah kamar' }
    ),
    guests: [
      {
        id: 'd6_g1',
        reservationCode: 'HKB-590',
        guestName: 'Oliver Grant',
        taskType: 'checkout',
        requestedRoomType: 'Deluxe Mountain View',
        assignedRoomNumber: '301',
        arrivalNote: 'Tamu mempertanyakan tagihan kamar yang lebih tinggi dari konfirmasi email.',
        folio: {
          nights: 2,
          ratePerNight: 32000,
          paymentMethod: 'Bayar Langsung',
          isPrepaid: false,
          depositHeld: 10000,
          expectedRefund: 10000,
          refundOptions: [2000, 5000, 10000],
          discrepancy: {
            label: 'Selisih Tarif Weekend Surcharge',
            billedAmount: 72000,
            correctAmount: 64000,
            reason: 'Sistem menambahkan biaya weekend ganda sebesar ¥8.000 pada malam kedua.',
          },
        },
      },
      {
        id: 'd6_g2',
        reservationCode: 'HKB-602',
        guestName: 'Takumi Ito',
        taskType: 'checkin',
        requestedRoomType: 'Classic Twin',
        arrivalNote: 'Check-in reguler untuk 2 malam.',
        idDoc: {
          documentType: 'KTP Jepang / Residence Card',
          nameOnDocument: 'Takumi Ito',
          reservationCodeOnDoc: 'HKB-602',
          expiryStatus: 'Berlaku',
          hasIssue: false,
        },
        folio: {
          nights: 2,
          ratePerNight: 18000,
          paymentMethod: 'Prabayar OTA',
          isPrepaid: true,
          depositHeld: 5000,
          expectedRefund: 5000,
        },
      },
      {
        id: 'd6_g3',
        reservationCode: 'HKB-583',
        guestName: 'Fajar Ramadhan',
        taskType: 'complaint',
        requestedRoomType: 'Classic Twin',
        assignedRoomNumber: '101',
        arrivalNote: 'Ingin pindah ke kamar yang lebih tinggi karena dekat pintu masuk.',
        complaint: {
          title: 'Permintaan Pindah Kamar Lebih Tenang',
          guestQuote: '"Lantai 1 agak ramai oleh lalu lalang tamu ski. Apakah saya bisa pindah ke kamar lain?"',
          options: [
            {
              id: 'opt_best',
              label: 'Cek ketersediaan Room Rack & bantu pindahkan barang',
              description: 'Tawarkan kamar 103/302 jika tersedia dan perbarui status di sistem.',
              quality: 'optimal',
              feedback: 'Tamu senang karena langsung diberi pilihan yang jelas dan dibantu pindah.',
            },
            {
              id: 'opt_ok',
              label: 'Catat permintaan untuk pindah besok siang',
              description: 'Berikan penutup telinga sebagai solusi sementara malam ini.',
              quality: 'acceptable',
              feedback: 'Tamu menghargai solusi sementara meski berharap pindah segera.',
            },
            {
              id: 'opt_bad',
              label: 'Tolak tanpa mengecek ketersediaan kamar',
              description: 'Menyampaikan hotel penuh padahal ada kamar kosong.',
              quality: 'poor',
              feedback: 'Tamu merasa tidak didengarkan oleh staf resepsionis.',
            },
          ],
        },
      },
    ],
  },

  // Hari 7: Hujan Deras di Teras
  7: {
    day: 7,
    themeTitle: 'Hujan Deras di Teras',
    briefing: 'Cuaca buruk di Hakuba meningkatkan permintaan transportasi dan payung. Tetap sigap dan hangat.',
    rooms: setStatus(
      { '101': 'occupied', '102': 'dirty', '103': 'available', '201': 'available', '202': 'occupied', '301': 'available', '302': 'occupied', '303': 'out_of_order' },
      { '101': 'Minta taksi ke stasiun', '302': 'Check-out siang' }
    ),
    guests: [
      {
        id: 'd7_g1',
        reservationCode: 'HKB-695',
        guestName: 'Elena Novak',
        taskType: 'complaint',
        requestedRoomType: 'Classic Twin',
        assignedRoomNumber: '101',
        arrivalNote: 'Hujan deras mengguyur teras luar menjelang jadwal kereta tamu.',
        complaint: {
          title: 'Permintaan Taksi Saat Hujan Deras',
          guestQuote: '"Aplikasi taksi saya tidak merespons sama sekali. Padahal kereta saya berangkat 45 menit lagi!"',
          options: [
            {
              id: 'opt_best',
              label: 'Hubungi armada mitra lokal & siapkan payung besar',
              description: 'Pastikan ETA taksi, bantu bawakan koper ke teras kering.',
              quality: 'optimal',
              feedback: 'Tamu tepat waktu ke stasiun dan mengucapkan terima kasih berulang kali.',
            },
            {
              id: 'opt_ok',
              label: 'Berikan nomor telepon taksi lokal agar tamu menelepon sendiri',
              description: 'Membantu informasi tanpa memesan langsung.',
              quality: 'acceptable',
              feedback: 'Tamu agak kerepotan karena kendala bahasa Jepang.',
            },
            {
              id: 'opt_bad',
              label: 'Sarankan tamu berjalan kaki ke halte bus utama',
              description: 'Tidak mempertimbangkan hujan deras dan koper berat.',
              quality: 'poor',
              feedback: 'Tamu sangat kecewa atas kurangnya empati saat cuaca darurat.',
            },
          ],
        },
      },
      {
        id: 'd7_g2',
        reservationCode: 'HKB-701',
        guestName: 'Kaito Mori',
        taskType: 'checkin',
        requestedRoomType: 'Alpine Bunk',
        arrivalNote: 'Tiba dalam keadaan basah kuyup dari lereng. Perlu handuk kecil tambahan.',
        idDoc: {
          documentType: 'KTP Jepang / Residence Card',
          nameOnDocument: 'Kaito Mori',
          reservationCodeOnDoc: 'HKB-701',
          expiryStatus: 'Berlaku',
          hasIssue: false,
        },
        folio: {
          nights: 2,
          ratePerNight: 12000,
          paymentMethod: 'Prabayar OTA',
          isPrepaid: true,
          depositHeld: 3000,
          expectedRefund: 3000,
        },
      },
      {
        id: 'd7_g3',
        reservationCode: 'HKB-672',
        guestName: 'David Kim',
        taskType: 'checkout',
        requestedRoomType: 'Deluxe Mountain View',
        assignedRoomNumber: '302',
        arrivalNote: 'Check-out tanpa kendala dengan deposit ¥10.000.',
        folio: {
          nights: 2,
          ratePerNight: 32000,
          paymentMethod: 'Corporate Invoice',
          isPrepaid: true,
          depositHeld: 10000,
          expectedRefund: 10000,
          refundOptions: [5000, 8000, 10000],
        },
      },
    ],
  },

  // Hari 8: Beban Puncak Akhir Pekan
  8: {
    day: 8,
    themeTitle: 'Beban Puncak Akhir Pekan',
    briefing: 'Okupansi hampir penuh. Perhatikan nama pada dokumen grup dan audit sebelum cetak struk.',
    rooms: setStatus(
      { '101': 'available', '102': 'dirty', '103': 'occupied', '201': 'occupied', '202': 'available', '301': 'available', '302': 'occupied', '303': 'out_of_order' },
      { '103': 'Keluhan pemanas kamar', '302': 'Check-out audit' }
    ),
    guests: [
      {
        id: 'd8_g1',
        reservationCode: 'HKB-801',
        guestName: 'Rendra Kusuma',
        taskType: 'checkin',
        requestedRoomType: 'Classic Twin',
        arrivalNote: 'Datang mewakili teman. Nama di reservasi belum sesuai dengan paspor yang ditunjukkan.',
        idDoc: {
          documentType: 'Paspor',
          nameOnDocument: 'Bima Saputra',
          reservationCodeOnDoc: 'HKB-801',
          expiryStatus: 'Berlaku',
          issueNote: 'Nama pemegang paspor berbeda dari nama utama pemesan di sistem.',
          hasIssue: true,
        },
        folio: {
          nights: 2,
          ratePerNight: 18000,
          paymentMethod: 'Prabayar OTA',
          isPrepaid: true,
          depositHeld: 5000,
          expectedRefund: 5000,
        },
      },
      {
        id: 'd8_g2',
        reservationCode: 'HKB-802',
        guestName: 'Hannah Weber',
        taskType: 'checkin',
        requestedRoomType: 'Deluxe Mountain View',
        arrivalNote: 'Tamu akhir pekan, minta rekomendasi kafe hangat sekitar hotel.',
        idDoc: {
          documentType: 'Paspor',
          nameOnDocument: 'Hannah Weber',
          reservationCodeOnDoc: 'HKB-802',
          expiryStatus: 'Berlaku',
          hasIssue: false,
        },
        folio: {
          nights: 2,
          ratePerNight: 32000,
          paymentMethod: 'Bayar Langsung',
          isPrepaid: false,
          depositHeld: 10000,
          expectedRefund: 10000,
        },
      },
      {
        id: 'd8_g3',
        reservationCode: 'HKB-780',
        guestName: 'Aoi Shimizu',
        taskType: 'complaint',
        requestedRoomType: 'Classic Twin',
        assignedRoomNumber: '103',
        arrivalNote: 'Pemanas lantai tidak terasa hangat.',
        complaint: {
          title: 'Pemanas Lantai Kurang Hangat',
          guestQuote: '"Di kamar 103 suhunya masih dingin meski sudah saya setel ke 25 derajat."',
          options: [
            {
              id: 'opt_best',
              label: 'Kirim portable heater & periksa termostat langsung',
              description: 'Sediakan selimut ekstra sambil teknisi mengecek pengaturan katup.',
              quality: 'optimal',
              feedback: 'Kamar segera nyaman dan tamu mengapresiasi kecepatan tindakan.',
            },
            {
              id: 'opt_ok',
              label: 'Jelaskan sistem butuh waktu 30 menit untuk naik suhu',
              description: 'Tamu diminta memantau kembali setengah jam lagi.',
              quality: 'acceptable',
              feedback: 'Cukup informatif namun kurang memberi solusi langsung.',
            },
            {
              id: 'opt_bad',
              label: 'Bilang itu hal normal saat akhir pekan',
              description: 'Mengabaikan potensi gangguan teknis pemanas.',
              quality: 'poor',
              feedback: 'Tamu kedinginan sepanjang malam dan memberi ulasan buruk.',
            },
          ],
        },
      },
      {
        id: 'd8_g4',
        reservationCode: 'HKB-755',
        guestName: 'Marcus Chen',
        taskType: 'checkout',
        requestedRoomType: 'Deluxe Mountain View',
        assignedRoomNumber: '302',
        arrivalNote: 'Terdapat catatan kelebihan tagihan sarapan di folio.',
        folio: {
          nights: 3,
          ratePerNight: 32000,
          paymentMethod: 'Prabayar OTA',
          isPrepaid: true,
          depositHeld: 10000,
          expectedRefund: 10000,
          refundOptions: [6000, 8000, 10000],
          discrepancy: {
            label: 'Biaya Sarapan Tercatat Padahal Sudah Termasuk Paket',
            billedAmount: 4000,
            correctAmount: 0,
            reason: 'Paket OTA tamu sudah mencakup sarapan harian untuk 2 orang.',
          },
        },
      },
    ],
  },

  // Hari 9: Isu Rotasi & Tamu Berulang
  9: {
    day: 9,
    themeTitle: 'Isu Rotasi & Tamu Berulang',
    briefing: 'Meski gosip rotasi staf beredar, tetap berikan pelayanan konsisten seperti biasa.',
    rooms: setStatus(
      { '101': 'occupied', '102': 'available', '103': 'dirty', '201': 'available', '202': 'occupied', '301': 'available', '302': 'occupied', '303': 'out_of_order' },
      { '101': 'Keluhan bising koridor', '202': 'Check-out reguler' }
    ),
    guests: [
      {
        id: 'd9_g1',
        reservationCode: 'HKB-901',
        guestName: 'Taro Kobayashi',
        isVip: true,
        taskType: 'checkin',
        requestedRoomType: 'Deluxe Mountain View',
        arrivalNote: 'Tamu berulang musim dingin ke-4. Selalu menghargai check-in rapi.',
        idDoc: {
          documentType: 'KTP Jepang / Residence Card',
          nameOnDocument: 'Taro Kobayashi',
          reservationCodeOnDoc: 'HKB-901',
          expiryStatus: 'Berlaku',
          hasIssue: false,
        },
        folio: {
          nights: 3,
          ratePerNight: 32000,
          paymentMethod: 'Bayar Langsung',
          isPrepaid: false,
          depositHeld: 10000,
          expectedRefund: 10000,
        },
      },
      {
        id: 'd9_g2',
        reservationCode: 'HKB-881',
        guestName: 'Kevin Tan',
        taskType: 'checkout',
        requestedRoomType: 'Alpine Bunk',
        assignedRoomNumber: '202',
        arrivalNote: 'Tamu membeli sewa sepatu ski ¥2.000 melalui tagihan kamar.',
        folio: {
          nights: 2,
          ratePerNight: 12000,
          paymentMethod: 'Prabayar OTA',
          isPrepaid: true,
          depositHeld: 5000,
          expectedRefund: 3000,
          refundOptions: [2000, 3000, 5000],
        },
      },
      {
        id: 'd9_g3',
        reservationCode: 'HKB-879',
        guestName: 'Siti Rahma',
        taskType: 'complaint',
        requestedRoomType: 'Classic Twin',
        assignedRoomNumber: '101',
        arrivalNote: 'Melaporkan suara langkah dan percakapan keras di koridor lantai 1.',
        complaint: {
          title: 'Kebisingan Koridor Malam',
          guestQuote: '"Ada rombongan bicara cukup keras di depan kamar 101 hampir setengah jam."',
          options: [
            {
              id: 'opt_best',
              label: 'Tegur sopan rombongan & tawarkan teh tenang di kamar',
              description: 'Ingatkan jam tenang hotel secara profesional tanpa memicu konflik.',
              quality: 'optimal',
              feedback: 'Koridor kembali hening dan tamu merasa aman beristirahat.',
            },
            {
              id: 'opt_ok',
              label: 'Kirim staf jaga melihat situasi dari kejauhan',
              description: 'Memantau tanpa menegur langsung kecuali memburuk.',
              quality: 'acceptable',
              feedback: 'Suara perlahan mereda setelah beberapa saat.',
            },
            {
              id: 'opt_bad',
              label: 'Minta tamu menegur sendiri tetangga kamarnya',
              description: 'Melepas tanggung jawab ketertiban hotel kepada tamu.',
              quality: 'poor',
              feedback: 'Situasi berisiko canggung dan tamu kecewa dengan respons staf.',
            },
          ],
        },
      },
    ],
  },

  // Hari 10: Malam Tenang Sebelum Puncak
  10: {
    day: 10,
    themeTitle: 'Malam Tenang Sebelum Puncak',
    briefing: 'Satu hari menjelang gladi bersih closing. Periksa satu tagihan mini-bar dengan saksama.',
    rooms: setStatus(
      { '101': 'available', '102': 'occupied', '103': 'available', '201': 'dirty', '202': 'available', '301': 'available', '302': 'occupied', '303': 'out_of_order' },
      { '102': 'Lampu baca mati', '302': 'Audit mini-bar' }
    ),
    guests: [
      {
        id: 'd10_g1',
        reservationCode: 'HKB-1001',
        guestName: 'Isabella Rossi',
        isVip: true,
        taskType: 'checkin',
        requestedRoomType: 'Deluxe Mountain View',
        arrivalNote: 'Penulis majalah travel. Reservasi 2 malam dengan paket welcome tea.',
        idDoc: {
          documentType: 'Paspor',
          nameOnDocument: 'Isabella Rossi',
          reservationCodeOnDoc: 'HKB-1001',
          expiryStatus: 'Berlaku',
          hasIssue: false,
        },
        folio: {
          nights: 2,
          ratePerNight: 32000,
          paymentMethod: 'Corporate Invoice',
          isPrepaid: true,
          depositHeld: 10000,
          expectedRefund: 10000,
        },
      },
      {
        id: 'd10_g2',
        reservationCode: 'HKB-980',
        guestName: 'Julian Hart',
        taskType: 'checkout',
        requestedRoomType: 'Deluxe Mountain View',
        assignedRoomNumber: '302',
        arrivalNote: 'Terdapat salah input item mini-bar pada folio kamar 302.',
        folio: {
          nights: 2,
          ratePerNight: 32000,
          paymentMethod: 'Bayar Langsung',
          isPrepaid: false,
          depositHeld: 10000,
          expectedRefund: 10000,
          refundOptions: [7000, 8500, 10000],
          discrepancy: {
            label: 'Salah Input Mini-bar Kamar Sebelah',
            billedAmount: 3000,
            correctAmount: 0,
            reason: 'Nota botol sake sebenarnya milik kamar 301 namun masuk ke folio 302.',
          },
        },
      },
      {
        id: 'd10_g3',
        reservationCode: 'HKB-989',
        guestName: 'Lina Marlina',
        taskType: 'complaint',
        requestedRoomType: 'Classic Twin',
        assignedRoomNumber: '102',
        arrivalNote: 'Lampu baca di sebelah tempat tidur tidak menyala.',
        complaint: {
          title: 'Lampu Baca Samping Tempat Tidur Mati',
          guestQuote: '"Lampu baca sisi kiri tidak bisa menyala, padahal saya perlu membaca catatan kerja malam ini."',
          options: [
            {
              id: 'opt_best',
              label: 'Ganti bohlam segera & bawakan lampu meja portabel cadangan',
              description: 'Koordinasi cepat sehingga tamu tak kehilangan waktu membaca.',
              quality: 'optimal',
              feedback: 'Tamu sangat menghargai ketelitian dan kesiapan tim hotel.',
            },
            {
              id: 'opt_ok',
              label: 'Arahkan tamu menyalakan lampu utama kamar saja',
              description: 'Solusi seadanya sembari menjadwalkan perbaikan besok.',
              quality: 'acceptable',
              feedback: 'Tamu tetap bisa membaca meski kurang nyaman.',
            },
            {
              id: 'opt_bad',
              label: 'Biarkan saja karena hanya satu lampu yang mati',
              description: 'Mengabaikan keluhan fasilitas dasar kamar.',
              quality: 'poor',
              feedback: 'Kesan kualitas hotel menurun di mata tamu.',
            },
          ],
        },
      },
    ],
  },

  // Hari 11: Gladi Bersih Closing
  11: {
    day: 11,
    themeTitle: 'Gladi Bersih Closing',
    briefing: 'Persiapan akhir musim. Cek masa berlaku dokumen ID, permintaan pindah kamar, dan audit folio.',
    rooms: setStatus(
      { '101': 'available', '102': 'dirty', '103': 'occupied', '201': 'available', '202': 'available', '301': 'occupied', '302': 'available', '303': 'out_of_order' },
      { '103': 'Check-out audit', '301': 'Permintaan pindah' }
    ),
    guests: [
      {
        id: 'd11_g1',
        reservationCode: 'HKB-1101',
        guestName: 'Arif Rahman',
        taskType: 'checkin',
        requestedRoomType: 'Classic Twin',
        arrivalNote: 'Check-in 1 malam terakhir sebelum penutupan musim.',
        idDoc: {
          documentType: 'Paspor',
          nameOnDocument: 'Arif Rahman',
          reservationCodeOnDoc: 'HKB-1101',
          expiryStatus: 'Berlaku',
          hasIssue: false,
        },
        folio: {
          nights: 1,
          ratePerNight: 18000,
          paymentMethod: 'Prabayar OTA',
          isPrepaid: true,
          depositHeld: 5000,
          expectedRefund: 5000,
        },
      },
      {
        id: 'd11_g2',
        reservationCode: 'HKB-1102',
        guestName: 'Tomoya Endo',
        taskType: 'checkin',
        requestedRoomType: 'Alpine Bunk',
        arrivalNote: 'Menunjukkan kartu identitas yang ternyata sudah lewat masa berlaku.',
        idDoc: {
          documentType: 'SIM Internasional',
          nameOnDocument: 'Tomoya Endo',
          reservationCodeOnDoc: 'HKB-1102',
          expiryStatus: 'Kedaluwarsa',
          issueNote: 'Masa berlaku SIM Internasional berakhir bulan lalu. Perlu ID pengganti valid.',
          hasIssue: true,
        },
        folio: {
          nights: 1,
          ratePerNight: 12000,
          paymentMethod: 'Bayar Langsung',
          isPrepaid: false,
          depositHeld: 3000,
          expectedRefund: 3000,
        },
      },
      {
        id: 'd11_g3',
        reservationCode: 'HKB-1072',
        guestName: 'Maya Kartika',
        taskType: 'complaint',
        requestedRoomType: 'Deluxe Mountain View',
        assignedRoomNumber: '301',
        arrivalNote: 'Ingin pindah ke sisi kanan karena bau cat tipis dari perbaikan balkon 303.',
        complaint: {
          title: 'Permintaan Pindah Kamar Karena Bau Cat',
          guestQuote: '"Aroma cat dari balkon kamar sebelah agak masuk ke 301. Bisa dipindahkan?"',
          options: [
            {
              id: 'opt_best',
              label: 'Pindahkan segera ke kamar 302 yang siap huni & minta maaf',
              description: 'Pastikan tipe setara (Deluxe Mountain View) tanpa biaya tambahan.',
              quality: 'optimal',
              feedback: 'Tamu sangat puas dengan solusi cepat dan kamar pengganti yang nyaman.',
            },
            {
              id: 'opt_ok',
              label: 'Tawarkan kamar Classic Twin di lantai 1 sebagai pengganti',
              description: 'Solusi cepat meski menurunkan kelas kamar tanpa penjelasan kompensasi.',
              quality: 'acceptable',
              feedback: 'Tamu menerima namun agak menyayangkan perbedaan pemandangan.',
            },
            {
              id: 'opt_bad',
              label: 'Minta tamu membuka jendela kamar saja semalaman',
              description: 'Tidak mempertimbangkan udara beku pegunungan.',
              quality: 'poor',
              feedback: 'Tamu kecewa atas penanganan yang kurang memperhatikan kenyamanan.',
            },
          ],
        },
      },
      {
        id: 'd11_g4',
        reservationCode: 'HKB-1055',
        guestName: 'Ren Takahashi',
        taskType: 'checkout',
        requestedRoomType: 'Classic Twin',
        assignedRoomNumber: '103',
        arrivalNote: 'Audit akhir shift menemukan selisih biaya late check-out.',
        folio: {
          nights: 2,
          ratePerNight: 18000,
          paymentMethod: 'Bayar Langsung',
          isPrepaid: false,
          depositHeld: 5000,
          expectedRefund: 5000,
          refundOptions: [2000, 3500, 5000],
          discrepancy: {
            label: 'Biaya Late Check-out Otomatis Tercatat',
            billedAmount: 5000,
            correctAmount: 0,
            reason: 'Tamu check-out tepat pukul 10.45 sebelum batas 11.00.',
          },
        },
      },
    ],
  },

  // Hari 12: Closing Shift Akhir
  12: {
    day: 12,
    themeTitle: 'Closing Shift Akhir',
    briefing: 'Shift penutup musim di The Alps Hotel Hakuba. Selesaikan seluruh check-out, audit, dan layanan tamu terakhir.',
    rooms: setStatus(
      { '101': 'occupied', '102': 'occupied', '103': 'dirty', '201': 'occupied', '202': 'dirty', '301': 'occupied', '302': 'available', '303': 'out_of_order' },
      {
        '101': 'Check-out deposit',
        '102': 'Audit akhir musim',
        '201': 'Check-out OTA',
        '301': 'Taksi bandara',
      }
    ),
    guests: [
      {
        id: 'd12_g1',
        reservationCode: 'HKB-1201',
        guestName: 'Akira Yamada',
        taskType: 'checkout',
        requestedRoomType: 'Classic Twin',
        assignedRoomNumber: '101',
        arrivalNote: 'Check-out terakhir lantai 1 dengan potongan sewa loker ¥1.000 dari deposit.',
        folio: {
          nights: 3,
          ratePerNight: 18000,
          paymentMethod: 'Bayar Langsung',
          isPrepaid: false,
          depositHeld: 5000,
          expectedRefund: 4000,
          refundOptions: [3000, 4000, 5000],
        },
      },
      {
        id: 'd12_g2',
        reservationCode: 'HKB-1202',
        guestName: 'Grace Collins',
        taskType: 'checkout',
        requestedRoomType: 'Classic Twin',
        assignedRoomNumber: '102',
        arrivalNote: 'Audit akhir musim menemukan duplikasi pajak resort lokal.',
        folio: {
          nights: 2,
          ratePerNight: 18000,
          paymentMethod: 'Corporate Invoice',
          isPrepaid: true,
          depositHeld: 5000,
          expectedRefund: 5000,
          refundOptions: [3000, 4500, 5000],
          discrepancy: {
            label: 'Pajak Resort Lokal Tercatat Dua Kali',
            billedAmount: 2000,
            correctAmount: 1000,
            reason: 'Sistem menggandakan input pajak untuk 1 tamu menjadi 2 entri.',
          },
        },
      },
      {
        id: 'd12_g3',
        reservationCode: 'HKB-1203',
        guestName: 'Dimas Pratama',
        taskType: 'checkout',
        requestedRoomType: 'Alpine Bunk',
        assignedRoomNumber: '201',
        arrivalNote: 'Check-out cepat prabayar OTA. Semua kunci telah dikembalikan.',
        folio: {
          nights: 4,
          ratePerNight: 12000,
          paymentMethod: 'Prabayar OTA',
          isPrepaid: true,
          depositHeld: 3000,
          expectedRefund: 3000,
          refundOptions: [0, 1500, 3000],
        },
      },
      {
        id: 'd12_g4',
        reservationCode: 'HKB-1204',
        guestName: 'Yuna Matsumoto',
        isVip: true,
        taskType: 'complaint',
        requestedRoomType: 'Deluxe Mountain View',
        assignedRoomNumber: '301',
        arrivalNote: 'Membutuhkan konfirmasi transfer shuttle bandara terakhir sebelum lobi ditutup.',
        complaint: {
          title: 'Konfirmasi Shuttle Bandara Akhir Musim',
          guestQuote: '"Saya baru sadar belum dapat konfirmasi jam jemput shuttle ke Bandara Haneda besok pagi."',
          options: [
            {
              id: 'opt_best',
              label: 'Verifikasi jadwal ke operator & cetak bukti konfirmasi tertulis',
              description: 'Sertakan nomor sopir dan tawarkan layanan wake-up call pagi.',
              quality: 'optimal',
              feedback: 'Tamu merasa tenang menutup perjalanan di The Alps Hotel Hakuba.',
            },
            {
              id: 'opt_ok',
              label: 'Minta tamu mengecek ulang email dari operator shuttle',
              description: 'Tidak melakukan konfirmasi aktif via telepon.',
              quality: 'acceptable',
              feedback: 'Tamu sedikit ragu namun tetap menerima saran.',
            },
            {
              id: 'opt_bad',
              label: 'Sampaikan layanan sudah tutup dan tidak bisa dibantu',
              description: 'Tidak ada upaya membantu tamu VIP terakhir.',
              quality: 'poor',
              feedback: 'Pengalaman penutup musim tamu menjadi sangat mengecewakan.',
            },
          ],
        },
      },
    ],
  },
};

export function getPMSScenarioForDay(day: number): PMSDayScenario {
  return PMS_SCENARIOS[day] ?? PMS_SCENARIOS[1];
}
