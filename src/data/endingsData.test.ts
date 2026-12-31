import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ENDINGS_DATA,
  STORY_DATA,
  buildFullEndingScene,
  evaluateEndingRoute,
  getDayStoryScene,
  getEndingScene,
} from './storyData';
import {
  advanceToNextPhase,
  createInitialGameState,
  selectDayFromSnapshot,
  serializeGameState,
  startNewGameState,
  unlockEndingInState,
} from '../store/gameLogic';
import type { EndingId } from '../types/game';

const EXPECTED_RUI_CGS = [
  'RUI_END_01_PANTRY_POUR.png',
  'RUI_END_02_OFFER_MUG.png',
  'RUI_END_03_PANTRY_STAY.png',
  'RUI_END_04_BALCONY_ASK.png',
  'RUI_END_05_VENDING_HAND.png',
  'RUI_END_06_VENDING_BLUSH.png',
  'RUI_END_07_DECK_VULNERABLE.png',
  'RUI_END_08_CONFESS_BUILD.png',
  'RUI_END_09_CONFESS_SHOCK.png',
  'RUI_END_10_HOLD_HANDS.png',
  'RUI_END_11_EPILOG_COFFEE.png',
  'RUI_END_12_EPILOG_HAND.png',
  'RUI_END_13_POST_ENDING.png',
];

const EXPECTED_HANA_CGS = [
  'HANA_END_01_LINEN_BREW.png',
  'HANA_END_02_OFFER_WARMTH.png',
  'HANA_END_03_LINEN_LINGER.png',
  'HANA_END_04_WINDOW_VIEW.png',
  'HANA_END_05_SNACK_PICK.png',
  'HANA_END_06_NOTE_BLUSH.png',
  'HANA_END_07_LANTERN_HONEST.png',
  'HANA_END_08_LANTERN_BUILD.png',
  'HANA_END_09_LANTERN_HEART.png',
  'HANA_END_10_LANTERN_HANDS.png',
  'HANA_END_11_EPILOG_BREAKFAST.png',
  'HANA_END_12_EPILOG_INVITE.png',
  'HANA_END_13_POST_ENDING.png',
];

function uniqueInOrder(items: Array<string | undefined>): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of items) {
    if (item && !seen.has(item)) {
      seen.add(item);
      result.push(item);
    }
  }
  return result;
}

test('ENDINGS_DATA covers all 4 endings with exact ordered CG filenames', () => {
  const endingIds: EndingId[] = [
    'ending_1_rui',
    'ending_2_hana',
    'ending_3_neutral',
    'ending_4_bad',
  ];

  for (const id of endingIds) {
    assert.ok(ENDINGS_DATA[id], `Missing ending ${id}`);
    const lastLine = ENDINGS_DATA[id].lines[ENDINGS_DATA[id].lines.length - 1];
    assert.equal(lastLine.endScene, true, `Ending ${id} final line must set endScene`);
  }

  assert.deepEqual(
    uniqueInOrder(ENDINGS_DATA.ending_1_rui.lines.map((l) => l.cg)),
    EXPECTED_RUI_CGS
  );
  assert.deepEqual(
    uniqueInOrder(ENDINGS_DATA.ending_2_hana.lines.map((l) => l.cg)),
    EXPECTED_HANA_CGS
  );
  assert.deepEqual(
    uniqueInOrder(ENDINGS_DATA.ending_3_neutral.lines.map((l) => l.cg)),
    ['NETRAL_END_01.png']
  );
  assert.deepEqual(
    uniqueInOrder(ENDINGS_DATA.ending_4_bad.lines.map((l) => l.cg)),
    ['BAD_END_01.png', 'BAD_END_02.png']
  );
});

test('VO audio strictly belongs to RUI/HANA only and all file extensions match spec', () => {
  const endingIds = Object.keys(ENDINGS_DATA) as EndingId[];
  for (const id of endingIds) {
    for (const line of ENDINGS_DATA[id].lines) {
      assert.ok(line.cg?.endsWith('.png'), `Invalid CG on ${line.id}: ${line.cg}`);

      if (line.speaker === 'KAMU' || line.speaker === 'SUARA_HATI' || line.speaker === 'NARATOR') {
        assert.equal(line.vo, undefined, `Non-VO speaker ${line.speaker} has mp3 on ${line.id}`);
      } else {
        assert.ok(line.vo?.endsWith('.mp3'), `Expected .mp3 VO for ${line.speaker} on ${line.id}`);
      }
    }
  }

  const ruiVos = ENDINGS_DATA.ending_1_rui.lines.map((l) => l.vo).filter(Boolean);
  const hanaVos = ENDINGS_DATA.ending_2_hana.lines.map((l) => l.vo).filter(Boolean);
  const netralVos = ENDINGS_DATA.ending_3_neutral.lines.map((l) => l.vo).filter(Boolean);
  const badVos = ENDINGS_DATA.ending_4_bad.lines.map((l) => l.vo).filter(Boolean);

  assert.equal(ruiVos.length, 34);
  assert.equal(hanaVos.length, 34);
  assert.deepEqual(netralVos, ['NETRAL_01.mp3', 'NETRAL_02.mp3']);
  assert.deepEqual(badVos, ['BAD_01.mp3', 'BAD_02.mp3']);
});

test('key verbatim lines and stage directions are preserved', () => {
  const rui1004 = ENDINGS_DATA.ending_1_rui.lines.find((l) => l.vo === 'RUI_10_04.mp3');
  assert.equal(
    rui1004?.text,
    '"Tapi mulai sekarang...Aku bisa menggenggam tanganmu tanpa harus cari alasan."'
  );

  const rui1006 = ENDINGS_DATA.ending_1_rui.lines.find((l) => l.vo === 'RUI_10_06.mp3');
  assert.equal(rui1006?.text, '"Dasar bodoh....Memangnya aku ingin melepaskannya?"');

  const hana0105 = ENDINGS_DATA.ending_2_hana.lines.find((l) => l.vo === 'HANA_01_05.mp3');
  assert.equal(
    hana0105?.text,
    '"Hehe, anggap aja bonus layanan *after-hours*. Jarang-jarang lho aku nyiapin sendiri."'
  );

  const bad02 = ENDINGS_DATA.ending_4_bad.lines.find((l) => l.vo === 'BAD_02.mp3');
  assert.equal(bad02?.text, '*(senyum tipis)* "Ternyata kamu player ya. Bye, ya."');
});

test('storyData.ts merges Days 1-12 and all 4 endings cleanly', () => {
  for (let day = 1; day <= 12; day += 1) {
    assert.ok(STORY_DATA[day], `Missing Day ${day} in STORY_DATA`);
    assert.ok(getDayStoryScene(day).lines.length > 0, `Empty lines for Day ${day}`);
  }

  assert.equal(
    evaluateEndingRoute({
      BOND_Rui: 5,
      BOND_Hana: 2,
      RED_FLAG: 0,
      COMMIT_Rui: true,
      COMMIT_Hana: false,
      doublePromise: false,
    }),
    'ending_1_rui'
  );

  assert.equal(getEndingScene('ending_3_neutral').endingId, 'ending_3_neutral');

  const fullRui = buildFullEndingScene('ending_1_rui');
  assert.equal(fullRui.lines[0].id, 'day12_b12a');
  assert.equal(fullRui.lines[0].endScene, false);
  assert.equal(fullRui.lines[1].cg, 'RUI_END_01_PANTRY_POUR.png');
  assert.equal(fullRui.lines[fullRui.lines.length - 1].cg, 'RUI_END_13_POST_ENDING.png');
  assert.equal(fullRui.lines[fullRui.lines.length - 1].endScene, true);
});

test('unlockEndingInState unlocks ending permanently only on completion and survives New Game & Day Select', () => {
  let state = startNewGameState(createInitialGameState());
  state = {
    ...state,
    currentDay: 12,
    highestDayReached: 12,
    phase: 'pms',
    BOND_Rui: 6,
    BOND_Hana: 1,
    COMMIT_Rui: true,
    RED_FLAG: 0,
  };

  // Entering ending phase evaluates route but does NOT unlock badge before completion
  const enteringEnding = advanceToNextPhase(state, { shiftRating: 'A' });
  assert.equal(enteringEnding.phase, 'ending');
  assert.equal(enteringEnding.activeEnding, 'ending_1_rui');
  assert.deepEqual(enteringEnding.unlockedEndings, []);

  // Completing ending scene unlocks badge & ending CG permanently
  const unlocked = unlockEndingInState(enteringEnding, 'ending_1_rui');
  assert.deepEqual(unlocked.unlockedEndings, ['ending_1_rui']);
  assert.ok(unlocked.unlockedCGs.includes('ending_1_rui.png'));

  // Idempotent on repeat unlock
  assert.equal(unlockEndingInState(unlocked, 'ending_1_rui'), unlocked);

  // Persisted under permanent unlocks and preserved across New Game & Day Select
  const persisted = serializeGameState(unlocked, null);
  assert.deepEqual(persisted.permanent.unlockedEndings, ['ending_1_rui']);

  const afterNewGame = startNewGameState(unlocked);
  assert.deepEqual(afterNewGame.unlockedEndings, ['ending_1_rui']);

  const afterReplay = selectDayFromSnapshot(unlocked, 1);
  assert.deepEqual(afterReplay.unlockedEndings, ['ending_1_rui']);
});
