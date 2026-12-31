import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceToNextPhase,
  createInitialGameState,
  evaluateEnding,
  getDailyFlow,
  getFirstPhaseOfDay,
  selectDayFromSnapshot,
  serializeGameState,
  startNewGameState,
} from './gameLogic';
import { getAudioAssetPath, getImageAssetPath } from '../data/assets';

test('daily flow follows the 12-day specification', () => {
  for (const day of [1, 2, 3, 4, 6, 8, 9, 11]) {
    assert.equal(getDailyFlow(day), 'story_pms_summary');
    assert.equal(getFirstPhaseOfDay(day), 'story');
  }
  for (const day of [5, 7, 10]) {
    assert.equal(getDailyFlow(day), 'pms_summary_story');
    assert.equal(getFirstPhaseOfDay(day), 'pms');
  }
  assert.equal(getDailyFlow(12), 'pms_ending');
  assert.equal(getFirstPhaseOfDay(12), 'pms');
});

test('day progression saves snapshots and unlocks Day 1 CG', () => {
  let state = startNewGameState(createInitialGameState(), '2026-01-01T00:00:00Z');
  assert.equal(state.currentDay, 1);
  assert.equal(state.phase, 'story');
  assert.ok(state.daySnapshots[1]);
  assert.ok(state.unlockedCGs.includes('day01_b1a.png'));

  // Day 1: story -> pms -> summary -> Day 2 story
  state = advanceToNextPhase(state);
  assert.equal(state.phase, 'pms');

  state = advanceToNextPhase(state, { shiftRating: 'A' });
  assert.equal(state.phase, 'summary');
  assert.equal(state.shiftRatings[1], 'A');

  state = { ...state, BOND_Rui: 3 };
  state = advanceToNextPhase(state, { timestamp: '2026-01-02T00:00:00Z' });
  assert.equal(state.currentDay, 2);
  assert.equal(state.phase, 'story');
  assert.equal(state.daySnapshots[2].BOND_Rui, 3);
  assert.equal(state.daySnapshots[1].BOND_Rui, 0);
});

test('day select restores snapshot and overwrites future progress while keeping permanent unlocks', () => {
  let state = startNewGameState(createInitialGameState());
  state = advanceToNextPhase(state); // Day 1 pms
  state = advanceToNextPhase(state, { shiftRating: 'S' }); // Day 1 summary
  state = { ...state, BOND_Hana: 4, COMMIT_Hana: true };
  state = advanceToNextPhase(state); // Day 2 story
  state = advanceToNextPhase(state); // Day 2 pms
  state = advanceToNextPhase(state, { shiftRating: 'B' }); // Day 2 summary
  state = {
    ...state,
    unlockedEndings: ['ending_2_hana'],
    unlockedCGs: [...state.unlockedCGs, 'ending_2_hana.png'],
  };

  // Replay Day 1 from snapshot
  const replayed = selectDayFromSnapshot(state, 1);
  assert.equal(replayed.currentDay, 1);
  assert.equal(replayed.phase, 'story');
  assert.equal(replayed.BOND_Hana, 0);
  assert.equal(replayed.COMMIT_Hana, false);
  assert.equal(replayed.highestDayReached, 1);
  assert.equal(replayed.daySnapshots[2], undefined);
  assert.equal(replayed.shiftRatings[1], undefined);
  assert.equal(replayed.shiftRatings[2], undefined);
  // Permanent unlocks preserved
  assert.ok(replayed.unlockedEndings.includes('ending_2_hana'));
  assert.ok(replayed.unlockedCGs.includes('ending_2_hana.png'));
});

test('New Game resets active progress but keeps Gallery CGs and Ending badges', () => {
  let state = startNewGameState(createInitialGameState());
  state = {
    ...state,
    currentDay: 6,
    highestDayReached: 6,
    BOND_Rui: 5,
    unlockedCGs: ['day01_b1a.png', 'day05_b1a.png'],
    unlockedEndings: ['ending_1_rui'],
  };

  const fresh = startNewGameState(state);
  assert.equal(fresh.currentDay, 1);
  assert.equal(fresh.BOND_Rui, 0);
  assert.equal(fresh.highestDayReached, 1);
  assert.deepEqual(fresh.unlockedEndings, ['ending_1_rui']);
  assert.ok(fresh.unlockedCGs.includes('day05_b1a.png'));

  const persisted = serializeGameState(fresh, null);
  assert.equal(persisted.active?.currentDay, 1);
  assert.deepEqual(persisted.permanent.unlockedEndings, ['ending_1_rui']);
});

test('evaluateEnding prioritizes doublePromise and RED_FLAG before romance routes', () => {
  assert.equal(
    evaluateEnding({
      BOND_Rui: 5,
      BOND_Hana: 5,
      RED_FLAG: 0,
      COMMIT_Rui: true,
      COMMIT_Hana: true,
      doublePromise: true,
    }),
    'ending_4_bad'
  );
  assert.equal(
    evaluateEnding({
      BOND_Rui: 6,
      BOND_Hana: 1,
      RED_FLAG: 3,
      COMMIT_Rui: true,
      COMMIT_Hana: false,
      doublePromise: false,
    }),
    'ending_4_bad'
  );
  assert.equal(
    evaluateEnding({
      BOND_Rui: 6,
      BOND_Hana: 2,
      RED_FLAG: 0,
      COMMIT_Rui: true,
      COMMIT_Hana: false,
      doublePromise: false,
    }),
    'ending_1_rui'
  );
  assert.equal(
    evaluateEnding({
      BOND_Rui: 2,
      BOND_Hana: 6,
      RED_FLAG: 0,
      COMMIT_Rui: false,
      COMMIT_Hana: true,
      doublePromise: false,
    }),
    'ending_2_hana'
  );
  assert.equal(
    evaluateEnding({
      BOND_Rui: 3,
      BOND_Hana: 3,
      RED_FLAG: 0,
      COMMIT_Rui: false,
      COMMIT_Hana: false,
      doublePromise: false,
    }),
    'ending_3_neutral'
  );
});

test('asset path helpers normalize leading slashes', () => {
  assert.equal(getImageAssetPath('day01_b1a.png'), '/assets/images/day01_b1a.png');
  assert.equal(getImageAssetPath('/day01_b1a.png'), '/assets/images/day01_b1a.png');
  assert.equal(getAudioAssetPath('vo_rui_001.mp3'), '/assets/audio/vo_rui_001.mp3');
  assert.equal(getAudioAssetPath('/vo_hana_001.mp3'), '/assets/audio/vo_hana_001.mp3');
});
