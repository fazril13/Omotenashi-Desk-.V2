import type { EndingId, RouteVariables } from '../types/game';
import type { DayStoryScene, VNDialogueLine } from '../types/vn';

/**
 * Evaluasi rute ending pada Beat 12A sesuai urutan prioritas ketat:
 * 1. `'ending_4_bad'` jika `RED_FLAG >= 2` atau `doublePromise === true`
 * 2. `'ending_1_rui'` jika `BOND_Rui > BOND_Hana && COMMIT_Rui === true`
 * 3. `'ending_2_hana'` jika `BOND_Hana > BOND_Rui && COMMIT_Hana === true`
 * 4. `'ending_3_neutral'` untuk kondisi lainnya.
 */
export function evaluateEndingRoute(state: RouteVariables): EndingId {
  if (state.RED_FLAG >= 2 || state.doublePromise === true) {
    return 'ending_4_bad';
  }
  if (state.BOND_Rui > state.BOND_Hana && state.COMMIT_Rui === true) {
    return 'ending_1_rui';
  }
  if (state.BOND_Hana > state.BOND_Rui && state.COMMIT_Hana === true) {
    return 'ending_2_hana';
  }
  return 'ending_3_neutral';
}

export type Day9Variant = 'high_rui' | 'high_hana' | 'low_mid';
export type Day11Variant = 'leading_rui' | 'leading_hana' | 'tied_close';

export function getDay9Variant(
  vars: Pick<RouteVariables, 'BOND_Rui' | 'BOND_Hana'>
): Day9Variant {
  if (vars.BOND_Rui >= 4) return 'high_rui';
  if (vars.BOND_Hana >= 4) return 'high_hana';
  return 'low_mid';
}

export function getDay11Variant(
  vars: Pick<RouteVariables, 'BOND_Rui' | 'BOND_Hana'>
): Day11Variant {
  if (vars.BOND_Rui - vars.BOND_Hana >= 2) return 'leading_rui';
  if (vars.BOND_Hana - vars.BOND_Rui >= 2) return 'leading_hana';
  return 'tied_close';
}

export const DAY_9_BEAT_9A: VNDialogueLine = {
  id: 'day09_b9a',
  beatId: 'Beat 9A',
  speaker: 'SUARA_HATI',
  cg: 'day09_b9a.png',
  text: '"Katanya bulan depan ada yang dipindah. Lobi mendadak terasa lebih sunyi."',
};

export const DAY_9_BEAT_9B: VNDialogueLine = {
  id: 'day09_b9b_high',
  beatId: 'Beat 9B',
  speaker: 'RUI',
  cg: 'day09_b9b.png',
  vo: 'day09_b9b_high.mp3',
  text: '"Kalau rotasi itu beneran terjadi... aku harap kamu gak gampang digantiin."',
};

export const DAY_9_BEAT_9C: VNDialogueLine = {
  id: 'day09_b9c_high',
  beatId: 'Beat 9C',
  speaker: 'HANA',
  cg: 'day09_b9c.png',
  vo: 'day09_b9c_high.mp3',
  text: '"Kalau aku pindah, kamu bakal kangen gak sama aku? Jangan jawab \'enggak\', ya..."',
};

export const DAY_9_BEAT_9D: VNDialogueLine[] = [
  {
    id: 'day09_b9d_low_rui',
    beatId: 'Beat 9D',
    speaker: 'RUI',
    cg: 'day09_b9d.png',
    vo: 'day09_b9d_low_rui.mp3',
    text: '"Jangan lengah, masih ada sisa shift."',
  },
  {
    id: 'day09_b9d_low_hana',
    beatId: 'Beat 9D',
    speaker: 'HANA',
    cg: 'day09_b9d.png',
    vo: 'day09_b9d_low_hana.mp3',
    text: '"Seru ya 9 hari ini."',
  },
];

export const DAY_9_BEAT_9E: VNDialogueLine = {
  id: 'day09_b9e',
  beatId: 'Beat 9E',
  speaker: 'SUARA_HATI',
  cg: 'day09_b9e.png',
  text: '"Satu kalimat dari balik meja ini bikin keputusan besok gak lagi terasa sekadar formalitas."',
  endScene: true,
};

export function buildDay9Scene(
  vars: Pick<RouteVariables, 'BOND_Rui' | 'BOND_Hana'>
): DayStoryScene {
  const variant = getDay9Variant(vars);
  const middleLines: VNDialogueLine[] =
    variant === 'high_rui'
      ? [DAY_9_BEAT_9B]
      : variant === 'high_hana'
      ? [DAY_9_BEAT_9C]
      : DAY_9_BEAT_9D;

  return {
    day: 9,
    title: 'Kabar Rotasi Cabang',
    branchLabel: 'Varian Reaksi Meter',
    lines: [DAY_9_BEAT_9A, ...middleLines, DAY_9_BEAT_9E],
  };
}

export const DAY_11_BEAT_11A: VNDialogueLine = {
  id: 'day11_b11a',
  beatId: 'Beat 11A',
  speaker: 'SUARA_HATI',
  cg: 'day11_b11a.png',
  text: '"Malam gladi bersih closing. Berkas di meja sudah hampir beres, tapi tatapan di sisi kiri dan kanan terasa jauh lebih berat dari biasanya."',
};

export const DAY_11_BEAT_11B: VNDialogueLine = {
  id: 'day11_b11b_lead',
  beatId: 'Beat 11B',
  speaker: 'RUI',
  cg: 'day11_b11b.png',
  vo: 'day11_b11b_lead.mp3',
  text: '"Besok closing lebih awal, jadi… tetap di sini sampai aku selesai. Hmph, anggap saja ini instruksi kerja!"',
};

export const DAY_11_BEAT_11C: VNDialogueLine = {
  id: 'day11_b11c_lead',
  beatId: 'Beat 11C',
  speaker: 'HANA',
  cg: 'day11_b11c.png',
  vo: 'day11_b11c_lead.mp3',
  text: '"Besok kita bicara serius, oke? Jangan gugup dulu. Aku janji nggak akan gigit… kecuali kamu memang minta. Hehe!"',
};

export const DAY_11_BEAT_11D: VNDialogueLine[] = [
  {
    id: 'day11_b11d_rui',
    beatId: 'Beat 11D',
    speaker: 'RUI',
    cg: 'day11_b11d.png',
    vo: 'day11_b11d_rui.mp3',
    text: '"Kamu masih belum mutusin?"',
  },
  {
    id: 'day11_b11d_hana',
    beatId: 'Beat 11D',
    speaker: 'HANA',
    cg: 'day11_b11d.png',
    vo: 'day11_b11d_hana.mp3',
    text: '"Heh, plot twist banget ya ending kita."',
  },
];

export const DAY_11_BEAT_11E: VNDialogueLine = {
  id: 'day11_b11e',
  beatId: 'Beat 11E',
  speaker: 'SUARA_HATI',
  cg: 'day11_b11e.png',
  text: '"Satu demi satu persiapan telah usai. Babak terakhir tinggal menunggu giliran."',
  endScene: true,
};

export function buildDay11Scene(
  vars: Pick<RouteVariables, 'BOND_Rui' | 'BOND_Hana'>
): DayStoryScene {
  const variant = getDay11Variant(vars);
  const middleLines: VNDialogueLine[] =
    variant === 'leading_rui'
      ? [DAY_11_BEAT_11B]
      : variant === 'leading_hana'
      ? [DAY_11_BEAT_11C]
      : DAY_11_BEAT_11D;

  return {
    day: 11,
    title: 'Gladi Bersih Closing',
    branchLabel: 'Varian Reaksi Meter',
    lines: [DAY_11_BEAT_11A, ...middleLines, DAY_11_BEAT_11E],
  };
}

/**
 * Naskah penuh Hari 7 sampai Hari 12 (Opsi 2).
 * Sumber: `full_script_flowchart_visual_novel_hari_1_12_all_endings_b8a0dad8.md`.
 *
 * Catatan: Hari 9 dan Hari 11 memiliki varian reaksi dinamis berdasarkan meter bond.
 * Gunakan `getStoryDataPart2Scene(day, vars)` untuk resolusi otomatis di runtime.
 */
export const STORY_DATA_PART_2: Record<number, DayStoryScene> = {
  7: {
    day: 7,
    title: 'Hujan Deras di Teras',
    lines: [
      {
        id: 'day07_b7a',
        beatId: 'Beat 7A',
        speaker: 'NARATOR',
        cg: 'day07_b7a.png',
        text: '"Hujan deras tiba-tiba turun saat aku dan Hana keluar mencari camilan sore. Akhirnya, kami terpaksa berteduh di bawah kanopi hotel."',
      },
      {
        id: 'day07_b7b',
        beatId: 'Beat 7B',
        speaker: 'HANA',
        cg: 'day07_b7b.png',
        vo: 'day07_b7b.mp3',
        text: '"Aaaah! Anginnya kencang banget! Payungku hampir kabur! Hehe~ Ngomong-ngomong, kamu pulang naik apa? Jangan bilang mau ninggalin aku sendirian di sini, ya?"',
      },
      {
        id: 'day07_b7c',
        beatId: 'Beat 7C',
        speaker: 'HANA',
        cg: 'day07_b7c.png',
        vo: 'day07_b7c.mp3',
        text: '"Kalau begitu, temani aku di pantry dulu, yuk~ Masih ada teh hangat, lho. Lagipula, kapan lagi kita punya alasan buat berduaan selama hujan begini? Hehe~"',
      },
      {
        id: 'day07_b7d',
        beatId: 'Beat 7D',
        speaker: 'SUARA_HATI',
        cg: 'day07_b7d.png',
        text: '"Hana tampaknya sama sekali tak keberatan menunggu hujan reda. Malah, dari senyum jahilnya, sepertinya dia sengaja berharap hujan ini berlangsung sedikit lebih lama."',
        endScene: true,
      },
    ],
  },

  8: {
    day: 8,
    title: 'Janji Usai Shift',
    branchLabel: 'Cabang 4',
    lines: [
      {
        id: 'day08_b8a',
        beatId: 'Beat 8A',
        speaker: 'NARATOR',
        cg: 'day08_b8a.png',
        text: '"Hujan sudah reda, tapi jadwal libur besok mendadak bikin meja resepsionis terasa seperti medan ranjau."',
      },
      {
        id: 'day08_b8b',
        beatId: 'Beat 8B',
        speaker: 'RUI',
        cg: 'day08_b8b.png',
        vo: 'day08_b8b.mp3',
        text: '"B-besok kita sama-sama libur, kan? mampir ke convenience store bentar, mau ga? Jangan salah paham! Aku cuma mau beli sesuatu, kok."',
      },
      {
        id: 'day08_b8c',
        beatId: 'Beat 8C',
        speaker: 'HANA',
        cg: 'day08_b8c.png',
        vo: 'day08_b8c.mp3',
        text: '"Eh, aku juga mau ngajak kamu makan ramen! Jangan nolak, ya? Aku udah nge-booking meja pojok."',
      },
      {
        id: 'day08_b8d',
        beatId: 'Beat 8D',
        speaker: 'KAMU',
        cg: 'day08_b8d.png',
        text: 'Pilih respons — Cabang 4',
        choices: [
          {
            key: 'A',
            text: 'Terima ajakan Rui saja',
            effect: { BOND_Rui: 1 },
            nextLineId: 'day08_b8ea',
          },
          {
            key: 'B',
            text: 'Terima ajakan Hana saja',
            effect: { BOND_Hana: 1 },
            nextLineId: 'day08_b8eb',
          },
          {
            key: 'C',
            text: 'Bilang "iya" ke keduanya biar gak enak',
            effect: { RED_FLAG: 2, doublePromise: true },
            nextLineId: 'day08_b8ec',
          },
        ],
      },
      {
        id: 'day08_b8ea',
        beatId: 'Beat 8E-A',
        speaker: 'HANA',
        cg: 'day08_b8ea.png',
        vo: 'day08_b8ea.mp3',
        text: '"Yah... ya udah, besok giliranku ya. Awas lupa!"',
        endScene: true,
      },
      {
        id: 'day08_b8eb',
        beatId: 'Beat 8E-B',
        speaker: 'RUI',
        cg: 'day08_b8eb.png',
        vo: 'day08_b8eb.mp3',
        text: '"Oke. Urusan handover aku catat sendiri."',
        endScene: true,
      },
      {
        id: 'day08_b8ec',
        beatId: 'Beat 8E-C',
        speaker: 'SUARA_HATI',
        cg: 'day08_b8ec.png',
        text: '"Danger zone. Ini resep bad ending."',
        endScene: true,
      },
    ],
  },

  // Default static representation (LOW/MID); runtime uses buildDay9Scene(vars)
  9: {
    day: 9,
    title: 'Kabar Rotasi Cabang',
    branchLabel: 'Varian Reaksi Meter',
    lines: [
      DAY_9_BEAT_9A,
      DAY_9_BEAT_9B,
      DAY_9_BEAT_9C,
      ...DAY_9_BEAT_9D,
      DAY_9_BEAT_9E,
    ],
  },

  10: {
    day: 10,
    title: 'Momen Penentu',
    branchLabel: 'Cabang 5 / Commit',
    lines: [
      {
        id: 'day10_b10a',
        beatId: 'Beat 10A',
        speaker: 'NARATOR',
        cg: 'day10_b10a.png',
        text: '"Sepuluh hari berjalan di balik meja ini. Malam ini, percakapan tidak lagi berhenti di SOP atau jadwal."',
      },
      {
        id: 'day10_b10b',
        beatId: 'Beat 10B',
        speaker: 'RUI',
        cg: 'day10_b10b.png',
        vo: 'day10_b10b.mp3',
        text: '"Jangan salah paham, ya... Tapi selama sepuluh hari ini, shift jadi terasa lebih ringan sejak ada kamu."',
      },
      {
        id: 'day10_b10c',
        beatId: 'Beat 10C',
        speaker: 'HANA',
        cg: 'day10_b10c.png',
        vo: 'day10_b10c.mp3',
        text: '"Tau nggak? Kayaknya aku mulai ketagihan ngandelin kamu. Bukan cuma pas kerja, tapi… mungkin di luar jam kantor juga. Hihi~"',
      },
      {
        id: 'day10_b10d',
        beatId: 'Beat 10D',
        speaker: 'KAMU',
        cg: 'day10_b10d.png',
        text: 'Pilih respons — Cabang 5 / Commit',
        choices: [
          {
            key: 'A',
            text: 'Pilih Rui',
            effect: { COMMIT_Rui: true, BOND_Rui: 1 },
            nextLineId: 'day10_b10da',
          },
          {
            key: 'B',
            text: 'Pilih Hana',
            effect: { COMMIT_Hana: true, BOND_Hana: 1 },
            nextLineId: 'day10_b10db',
          },
          {
            key: 'C',
            text: 'Tahan diri / kasih sinyal ambigu',
            effect: {},
            nextLineId: 'day10_b10dc',
          },
        ],
      },
      {
        id: 'day10_b10da',
        beatId: 'Beat 10D-A',
        speaker: 'SUARA_HATI',
        cg: 'day10_b10da.png',
        text: '"Aku tidak tahu kapan perasaan ini dimulai. Yang kutahu, sekarang aku selalu ingin bertemu dengannya."',
        nextLineId: 'day10_b10e',
      },
      {
        id: 'day10_b10db',
        beatId: 'Beat 10D-B',
        speaker: 'SUARA_HATI',
        cg: 'day10_b10db.png',
        text: '"Ah… ternyata melihatnya tersenyum saja sudah cukup membuat hariku menyenangkan."',
        nextLineId: 'day10_b10e',
      },
      {
        id: 'day10_b10dc',
        beatId: 'Beat 10D-C',
        speaker: 'SUARA_HATI',
        cg: 'day10_b10dc.png',
        text: '"Lebih baik begini saja… sebelum semuanya menjadi terlalu rumit."',
        nextLineId: 'day10_b10e',
      },
      {
        id: 'day10_b10e',
        beatId: 'Beat 10E',
        speaker: 'SUARA_HATI',
        cg: 'day10_b10e.png',
        text: '"Aku tidak tahu apa yang akan terjadi setelah malam ini. Namun, setiap kata yang terucap mungkin sudah menentukan akhirnya."',
        endScene: true,
      },
    ],
  },

  // Default static representation containing all variants; runtime uses buildDay11Scene(vars)
  11: {
    day: 11,
    title: 'Gladi Bersih Closing',
    branchLabel: 'Varian Reaksi Meter',
    lines: [
      DAY_11_BEAT_11A,
      DAY_11_BEAT_11B,
      DAY_11_BEAT_11C,
      ...DAY_11_BEAT_11D,
      DAY_11_BEAT_11E,
    ],
  },

  12: {
    day: 12,
    title: 'Closing Shift & Ending',
    branchLabel: 'Cabang 6 — Edisi Spesial',
    lines: [
      {
        id: 'day12_b12a',
        beatId: 'Beat 12A',
        speaker: 'NARATOR',
        cg: 'day12_b12a.png',
        text: '*(Transisi jam closing menuju evaluasi rute ending: Ending 1 / Ending 2 / Ending 3 / Ending 4)*',
        endScene: true,
      },
    ],
  },
};

export function getStoryDataPart2Scene(
  day: number,
  vars?: Pick<RouteVariables, 'BOND_Rui' | 'BOND_Hana'>
): DayStoryScene | null {
  if (day === 9) {
    return buildDay9Scene(vars ?? { BOND_Rui: 0, BOND_Hana: 0 });
  }
  if (day === 11) {
    return buildDay11Scene(vars ?? { BOND_Rui: 0, BOND_Hana: 0 });
  }
  return STORY_DATA_PART_2[day] ?? null;
}
