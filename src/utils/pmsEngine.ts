import type { ShiftRating } from '../types/game';
import type {
  CheckInSubmission,
  CheckOutSubmission,
  ComplaintOption,
  GuestTaskResult,
  HotelRoom,
  PMSGuestTask,
  ShiftScoreBreakdown,
  ShiftScorePillar,
} from '../types/pms';

export function formatYen(amount: number): string {
  const safe = Math.round(amount);
  return `¥${safe.toLocaleString('id-ID')}`;
}

export function isRoomSelectableForCheckIn(room: HotelRoom): boolean {
  return room.status === 'available';
}

export function canFinishShift(
  totalGuests: number,
  completedGuests: number
): boolean {
  return totalGuests > 0 && completedGuests >= totalGuests;
}

export function getHotelBadgeForRating(rating: ShiftRating): {
  title: string;
  note: string;
} {
  switch (rating) {
    case 'S':
      return {
        title: 'Hospitality Ace',
        note: 'Eksekusi meja depan sangat rapi, akurat, dan ramah.',
      };
    case 'A':
      return {
        title: 'SOP Solid',
        note: 'Prosedur check-in, folio, dan layanan tamu berjalan mulus.',
      };
    case 'B':
      return {
        title: 'Cukup Stabil',
        note: 'Mayoritas tamu tertangani baik, masih ada beberapa detail perlu dicek ulang.',
      };
    case 'C':
    default:
      return {
        title: 'Perlu Double-Check',
        note: 'Tingkatkan ketelitian verifikasi ID, audit folio, dan pilihan kamar.',
      };
  }
}

export function scoreToShiftRating(totalScore: number): ShiftRating {
  if (totalScore >= 90) return 'S';
  if (totalScore >= 75) return 'A';
  if (totalScore >= 58) return 'B';
  return 'C';
}

export function evaluateCheckInTask(
  guest: PMSGuestTask,
  rooms: HotelRoom[],
  submission: CheckInSubmission
): GuestTaskResult {
  const hasIdIssue = Boolean(guest.idDoc?.hasIssue);
  const expectedIdDecision = hasIdIssue ? 'hold_sop' : 'approve';
  const idDecisionCorrect = submission.idDecision === expectedIdDecision;

  let sopScore = 0;
  const sopMax = 30;
  let idFolioScore = 0;
  const idFolioMax = 30;
  const feedbackParts: string[] = [];

  if (idDecisionCorrect) {
    idFolioScore += 18;
    feedbackParts.push(
      hasIdIssue
        ? 'ID bermasalah berhasil ditahan sesuai SOP.'
        : 'Dokumen ID terverifikasi cocok.'
    );
  } else {
    feedbackParts.push(
      hasIdIssue
        ? 'SOP terlewat: dokumen ID tidak lengkap seharusnya ditahan dulu.'
        : 'Dokumen sebenarnya sudah lengkap dan valid.'
    );
  }

  // Room assignment check: if key is held per SOP, holding room or matching type both pass cleanly
  const pickedRoom = rooms.find((r) => r.number === submission.selectedRoomNumber);
  if (hasIdIssue && submission.idDecision === 'hold_sop') {
    sopScore += 30;
    if (pickedRoom) {
      feedbackParts.push(`Kamar ${pickedRoom.number} dicatat sebagai pre-assign.`);
    }
  } else if (pickedRoom && pickedRoom.status === 'available') {
    if (pickedRoom.type === guest.requestedRoomType) {
      sopScore += 30;
      feedbackParts.push(
        `Kamar ${pickedRoom.number} (${pickedRoom.type}) tepat & siap huni.`
      );
    } else {
      sopScore += 15;
      feedbackParts.push(
        `Tipe kamar kurang sesuai: diminta ${guest.requestedRoomType}, diberi ${pickedRoom.type}.`
      );
    }
  } else {
    feedbackParts.push('Kamar belum dipilih atau tidak berstatus Available.');
  }

  // Payment / deposit confirmation
  const expectedMethod = guest.folio?.paymentMethod ?? 'Bayar Langsung';
  const expectedDeposit = guest.folio?.depositHeld ?? 0;
  if (submission.confirmedPaymentMethod === expectedMethod) {
    idFolioScore += 7;
  } else {
    feedbackParts.push(`Metode pembayaran seharusnya ${expectedMethod}.`);
  }

  if (submission.depositCollected === expectedDeposit) {
    idFolioScore += 5;
  } else {
    feedbackParts.push(`Deposit seharusnya ${formatYen(expectedDeposit)}.`);
  }

  const isOptimal = sopScore === sopMax && idFolioScore === idFolioMax;

  return {
    guestId: guest.id,
    taskType: 'checkin',
    sopScore,
    sopMax,
    idFolioScore,
    idFolioMax,
    complaintScore: 0,
    complaintMax: 0,
    feedback: feedbackParts.join(' '),
    isOptimal,
    assignedRoomNumber: pickedRoom?.number,
  };
}

export function evaluateCheckOutTask(
  guest: PMSGuestTask,
  submission: CheckOutSubmission
): GuestTaskResult {
  const folio = guest.folio;
  const sopMax = 15;
  const idFolioMax = 45;
  let sopScore = 15;
  let idFolioScore = 0;
  const feedbackParts: string[] = [];

  if (!folio) {
    return {
      guestId: guest.id,
      taskType: 'checkout',
      sopScore: sopMax,
      sopMax,
      idFolioScore: idFolioMax,
      idFolioMax,
      complaintScore: 0,
      complaintMax: 0,
      feedback: 'Check-out selesai.',
      isOptimal: true,
    };
  }

  // Payment method check
  if (submission.confirmedPaymentMethod === folio.paymentMethod) {
    idFolioScore += 10;
  } else {
    sopScore = 8;
    feedbackParts.push(`Metode bayar asli adalah ${folio.paymentMethod}.`);
  }

  // Audit discrepancy check
  if (folio.discrepancy) {
    if (submission.appliedAuditFix) {
      idFolioScore += 20;
      feedbackParts.push('Selisih tarif audit berhasil dikoreksi sebelum cetak tagihan.');
    } else {
      feedbackParts.push(
        `Selisih audit (${formatYen(folio.discrepancy.billedAmount)} → ${formatYen(
          folio.discrepancy.correctAmount
        )}) belum dikoreksi.`
      );
    }
  } else {
    if (!submission.appliedAuditFix) {
      idFolioScore += 20;
      feedbackParts.push('Folio sudah akurat tanpa koreksi tambahan.');
    } else {
      idFolioScore += 8;
      feedbackParts.push('Tidak ada selisih audit pada folio ini.');
    }
  }

  // Deposit refund check
  if (submission.selectedRefund === folio.expectedRefund) {
    idFolioScore += 15;
    feedbackParts.push(
      `Pengembalian deposit ${formatYen(folio.expectedRefund)} sesuai hitungan.`
    );
  } else {
    feedbackParts.push(
      `Sisa deposit seharusnya ${formatYen(folio.expectedRefund)}.`
    );
  }

  const isOptimal = sopScore === sopMax && idFolioScore === idFolioMax;

  return {
    guestId: guest.id,
    taskType: 'checkout',
    sopScore,
    sopMax,
    idFolioScore,
    idFolioMax,
    complaintScore: 0,
    complaintMax: 0,
    feedback: feedbackParts.join(' '),
    isOptimal,
  };
}

export function evaluateComplaintTask(
  guest: PMSGuestTask,
  option: ComplaintOption
): GuestTaskResult {
  const complaintMax = 40;
  const complaintScore =
    option.quality === 'optimal' ? 40 : option.quality === 'acceptable' ? 26 : 10;

  return {
    guestId: guest.id,
    taskType: 'complaint',
    sopScore: 0,
    sopMax: 0,
    idFolioScore: 0,
    idFolioMax: 0,
    complaintScore,
    complaintMax,
    feedback: option.feedback,
    isOptimal: option.quality === 'optimal',
  };
}

function buildPillar(label: string, score: number, max: number): ShiftScorePillar {
  const percent = max > 0 ? Math.round((score / max) * 100) : 100;
  return { label, score, max, percent };
}

/**
 * Calculates shift score purely for hotel reputation & daily summary badge.
 * Intentionally isolated from BOND_Rui, BOND_Hana, RED_FLAG, and ending route logic.
 */
export function calculateShiftSummary(
  day: number,
  results: GuestTaskResult[]
): ShiftScoreBreakdown {
  let sopScore = 0;
  let sopMax = 0;
  let idFolioScore = 0;
  let idFolioMax = 0;
  let complaintScore = 0;
  let complaintMax = 0;
  let optimalCount = 0;

  for (const r of results) {
    sopScore += r.sopScore;
    sopMax += r.sopMax;
    idFolioScore += r.idFolioScore;
    idFolioMax += r.idFolioMax;
    complaintScore += r.complaintScore;
    complaintMax += r.complaintMax;
    if (r.isOptimal) optimalCount += 1;
  }

  const totalEarned = sopScore + idFolioScore + complaintScore;
  const totalPossible = sopMax + idFolioMax + complaintMax;
  const totalScore =
    totalPossible > 0 ? Math.round((totalEarned / totalPossible) * 100) : 100;
  const rating = scoreToShiftRating(totalScore);
  const badge = getHotelBadgeForRating(rating);

  return {
    day,
    rating,
    totalScore,
    badgeTitle: badge.title,
    badgeNote: badge.note,
    guestsServed: results.length,
    optimalCount,
    sopRoom: buildPillar('Akurasi SOP & Kamar', sopScore, sopMax),
    idFolio: buildPillar('Verifikasi ID & Folio', idFolioScore, idFolioMax),
    complaint: buildPillar('Kepuasan Komplain', complaintScore, complaintMax),
  };
}
