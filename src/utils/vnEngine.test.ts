import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildToastsFromEffect,
  canAutoAdvance,
  clampVolume,
  findSkipTargetIndex,
  isVoAllowedForSpeaker,
  parseDialogueSegments,
} from './vnEngine';
import { STORY_DATA_PART_1 } from '../data/storyDataPart1';
import { applyRouteDeltaToVariables, createInitialRouteVariables } from '../store/gameLogic';

test('buildToastsFromEffect creates expected Indonesian/indicator toast messages', () => {
  const toasts = buildToastsFromEffect(
    {
      BOND_Rui: 1,
      BOND_Hana: 1,
      RED_FLAG: 2,
      COMMIT_Rui: true,
    },
    't1'
  );
  assert.deepEqual(
    toasts.map((t) => t.text),
    ['+1 Bond Rui', '+1 Bond Hana', 'RED FLAG +2', 'COMMIT: RUI']
  );

  const commitHana = buildToastsFromEffect({ COMMIT_Hana: true }, 't2');
  assert.equal(commitHana[0].text, 'COMMIT: HANA');
  assert.equal(commitHana[0].tone, 'commit');
});

test('isVoAllowedForSpeaker only enables VO for RUI and HANA', () => {
  assert.equal(isVoAllowedForSpeaker('RUI'), true);
  assert.equal(isVoAllowedForSpeaker('HANA'), true);
  assert.equal(isVoAllowedForSpeaker('KAMU'), false);
  assert.equal(isVoAllowedForSpeaker('SUARA_HATI'), false);
  assert.equal(isVoAllowedForSpeaker('NARATOR'), false);
});

test('findSkipTargetIndex jumps to choice beat before end of scene', () => {
  const day2Lines = STORY_DATA_PART_1[2].lines;
  const targetFromStart = findSkipTargetIndex(day2Lines, 0);
  assert.equal(day2Lines[targetFromStart].id, 'day02_b2d');

  const day3Lines = STORY_DATA_PART_1[3].lines;
  const afterChoiceIndex = day3Lines.findIndex((l) => l.id === 'day03_b3ea_1');
  const endOfBranch = day3Lines.findIndex((l) => l.id === 'day03_b3ea_3');
  assert.equal(findSkipTargetIndex(day3Lines, afterChoiceIndex), endOfBranch);
});

test('parseDialogueSegments splits inline italic stage directions verbatim', () => {
  const segments = parseDialogueSegments('*(nongol sambil bawa puding)* "Eh, anak baru!"');
  assert.deepEqual(segments, [
    { text: '(nongol sambil bawa puding)', italic: true },
    { text: ' "Eh, anak baru!"', italic: false },
  ]);
});

test('canAutoAdvance waits for both typewriter and VO playback to finish', () => {
  assert.equal(
    canAutoAdvance({
      autoEnabled: true,
      isTyping: true,
      isVoPlaying: false,
      hasChoices: false,
      modalOpen: false,
    }),
    false
  );
  assert.equal(
    canAutoAdvance({
      autoEnabled: true,
      isTyping: false,
      isVoPlaying: true,
      hasChoices: false,
      modalOpen: false,
    }),
    false
  );
  assert.equal(
    canAutoAdvance({
      autoEnabled: true,
      isTyping: false,
      isVoPlaying: false,
      hasChoices: true,
      modalOpen: false,
    }),
    false
  );
  assert.equal(
    canAutoAdvance({
      autoEnabled: true,
      isTyping: false,
      isVoPlaying: false,
      hasChoices: false,
      modalOpen: true,
    }),
    false
  );
  assert.equal(
    canAutoAdvance({
      autoEnabled: true,
      isTyping: false,
      isVoPlaying: false,
      hasChoices: false,
      modalOpen: false,
    }),
    true
  );
});

test('applyRouteDeltaToVariables updates bonds, red flags, and commit flags safely', () => {
  const base = createInitialRouteVariables();
  const updated = applyRouteDeltaToVariables(base, {
    BOND_Rui: 1,
    RED_FLAG: 2,
    COMMIT_Rui: true,
  });
  assert.equal(updated.BOND_Rui, 1);
  assert.equal(updated.RED_FLAG, 2);
  assert.equal(updated.COMMIT_Rui, true);
  assert.equal(updated.BOND_Hana, 0);
});

test('clampVolume keeps values within 0..1 range', () => {
  assert.equal(clampVolume(-0.2), 0);
  assert.equal(clampVolume(1.5), 1);
  assert.equal(clampVolume(0.754), 0.75);
});
