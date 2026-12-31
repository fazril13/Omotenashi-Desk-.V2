import test from 'node:test';
import assert from 'node:assert/strict';
import { PMS_SCENARIOS, getPMSScenarioForDay } from '../data/pmsScenarios';
import {
  calculateShiftSummary,
  canFinishShift,
  evaluateCheckInTask,
  evaluateCheckOutTask,
  evaluateComplaintTask,
  scoreToShiftRating,
} from './pmsEngine';
import {
  advanceToNextPhase,
  createInitialGameState,
  evaluateEnding,
  selectDayFromSnapshot,
  serializeGameState,
  startNewGameState,
} from '../store/gameLogic';

test('PMS_SCENARIOS covers all 12 days with 3–4 guests and consistent Room Racks', () => {
  for (let day = 1; day <= 12; day += 1) {
    const scenario = PMS_SCENARIOS[day];
    assert.ok(scenario, `Missing PMS scenario for Day ${day}`);
    assert.ok(
      scenario.guests.length >= 3 && scenario.guests.length <= 4,
      `Day ${day} must have 3–4 guests, got ${scenario.guests.length}`
    );

    const availableCounts = new Map<string, number>();
    for (const room of scenario.rooms) {
      if (room.status === 'available') {
        availableCounts.set(room.type, (availableCounts.get(room.type) ?? 0) + 1);
      }
    }

    for (const guest of scenario.guests) {
      if (guest.taskType === 'checkin') {
        assert.ok(guest.idDoc, `Check-in guest ${guest.id} missing idDoc`);
        assert.ok(guest.folio, `Check-in guest ${guest.id} missing folio`);
        const count = availableCounts.get(guest.requestedRoomType) ?? 0;
        assert.ok(
          count >= 1,
          `Day ${day}: no available room of type ${guest.requestedRoomType} for ${guest.guestName}`
        );
        availableCounts.set(guest.requestedRoomType, count - 1);
      } else if (guest.taskType === 'checkout') {
        assert.ok(guest.folio, `Check-out guest ${guest.id} missing folio`);
        const assigned = scenario.rooms.find((r) => r.number === guest.assignedRoomNumber);
        assert.equal(
          assigned?.status,
          'occupied',
          `Day ${day}: checkout room ${guest.assignedRoomNumber} must be occupied`
        );
      } else {
        assert.ok(guest.complaint, `Complaint guest ${guest.id} missing complaint`);
        assert.ok(
          guest.complaint.options.length >= 2 && guest.complaint.options.length <= 3,
          `Complaint ${guest.id} must have 2–3 choices`
        );
        const assigned = scenario.rooms.find((r) => r.number === guest.assignedRoomNumber);
        assert.equal(
          assigned?.status,
          'occupied',
          `Day ${day}: complaint room ${guest.assignedRoomNumber} must be occupied`
        );
      }
    }
  }
});

test('Day 4 VIP incomplete ID enforces SOP hold decision', () => {
  const day4 = getPMSScenarioForDay(4);
  const vip = day4.guests[0];
  assert.equal(vip.idDoc?.hasIssue, true);

  const correct = evaluateCheckInTask(vip, day4.rooms, {
    idDecision: 'hold_sop',
    selectedRoomNumber: '301',
    confirmedPaymentMethod: vip.folio!.paymentMethod,
    depositCollected: vip.folio!.depositHeld,
  });
  assert.equal(correct.isOptimal, true);
  assert.equal(correct.sopScore, correct.sopMax);
  assert.equal(correct.idFolioScore, correct.idFolioMax);

  const wrong = evaluateCheckInTask(vip, day4.rooms, {
    idDecision: 'approve',
    selectedRoomNumber: '301',
    confirmedPaymentMethod: vip.folio!.paymentMethod,
    depositCollected: vip.folio!.depositHeld,
  });
  assert.equal(wrong.isOptimal, false);
  assert.ok(wrong.idFolioScore < wrong.idFolioMax);
});

test('Day 6 audit discrepancy and checkout refund scoring work accurately', () => {
  const day6 = getPMSScenarioForDay(6);
  const guest = day6.guests[0];
  assert.ok(guest.folio?.discrepancy);

  const optimal = evaluateCheckOutTask(guest, {
    confirmedPaymentMethod: guest.folio!.paymentMethod,
    appliedAuditFix: true,
    selectedRefund: guest.folio!.expectedRefund,
  });
  assert.equal(optimal.isOptimal, true);

  const missedAudit = evaluateCheckOutTask(guest, {
    confirmedPaymentMethod: guest.folio!.paymentMethod,
    appliedAuditFix: false,
    selectedRefund: 2000,
  });
  assert.equal(missedAudit.isOptimal, false);
  assert.ok(missedAudit.idFolioScore < optimal.idFolioScore);
});

test('calculateShiftSummary maps scores to S/A/B/C badges and enforces finish gate', () => {
  assert.equal(canFinishShift(3, 2), false);
  assert.equal(canFinishShift(3, 3), true);

  assert.equal(scoreToShiftRating(95), 'S');
  assert.equal(scoreToShiftRating(80), 'A');
  assert.equal(scoreToShiftRating(65), 'B');
  assert.equal(scoreToShiftRating(40), 'C');

  const day2 = getPMSScenarioForDay(2);
  const r1 = evaluateCheckInTask(day2.guests[0], day2.rooms, {
    idDecision: 'approve',
    selectedRoomNumber: '101',
    confirmedPaymentMethod: 'Bayar Langsung',
    depositCollected: 5000,
  });
  const r2 = evaluateCheckInTask(day2.guests[1], day2.rooms, {
    idDecision: 'approve',
    selectedRoomNumber: '201',
    confirmedPaymentMethod: 'Prabayar OTA',
    depositCollected: 3000,
  });
  const r3 = evaluateComplaintTask(day2.guests[2], day2.guests[2].complaint!.options[0]);
  const summaryS = calculateShiftSummary(2, [r1, r2, r3]);
  assert.equal(summaryS.rating, 'S');
  assert.equal(summaryS.totalScore, 100);
  assert.equal(summaryS.badgeTitle, 'Hospitality Ace');

  const badComplaint = evaluateComplaintTask(
    day2.guests[2],
    day2.guests[2].complaint!.options[2]
  );
  const summaryLower = calculateShiftSummary(2, [r1, r2, badComplaint]);
  assert.equal(summaryLower.rating, 'A');
  assert.equal(summaryLower.badgeTitle, 'SOP Solid');
});

test('shift rating and breakdown persist locally without altering romance variables', () => {
  let state = startNewGameState(createInitialGameState());
  state = {
    ...state,
    phase: 'pms',
    BOND_Rui: 4,
    BOND_Hana: 2,
    RED_FLAG: 0,
    COMMIT_Rui: true,
    COMMIT_Hana: false,
    doublePromise: false,
  };

  const breakdown = calculateShiftSummary(1, [
    {
      guestId: 'g1',
      taskType: 'checkin',
      sopScore: 10,
      sopMax: 30,
      idFolioScore: 10,
      idFolioMax: 30,
      complaintScore: 0,
      complaintMax: 0,
      feedback: 'Perlu double-check.',
      isOptimal: false,
    },
  ]);
  assert.equal(breakdown.rating, 'C');

  const afterShift = advanceToNextPhase(state, {
    shiftRating: breakdown.rating,
    shiftBreakdown: breakdown,
  });
  assert.equal(afterShift.phase, 'summary');
  assert.equal(afterShift.shiftRatings[1], 'C');
  assert.equal(afterShift.shiftBreakdowns[1].badgeTitle, 'Perlu Double-Check');

  // Romance variables & ending evaluation remain untouched by C rating
  assert.equal(afterShift.BOND_Rui, 4);
  assert.equal(afterShift.BOND_Hana, 2);
  assert.equal(afterShift.RED_FLAG, 0);
  assert.equal(afterShift.COMMIT_Rui, true);
  assert.equal(evaluateEnding(afterShift), 'ending_1_rui');

  const persisted = serializeGameState(afterShift, null);
  assert.equal(persisted.active?.shiftRatings[1], 'C');
  assert.equal(persisted.active?.shiftBreakdowns?.[1].rating, 'C');

  const replayed = selectDayFromSnapshot(afterShift, 1);
  assert.equal(replayed.shiftRatings[1], undefined);
  assert.equal(replayed.shiftBreakdowns[1], undefined);
});
