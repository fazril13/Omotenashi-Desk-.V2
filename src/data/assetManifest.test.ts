import test from 'node:test';
import assert from 'node:assert/strict';
import { FULL_GALLERY_CATALOG, FULL_VO_LIST } from './assetManifest';
import { isRealAssetResponse } from './assets';
import {
  advanceToNextPhase,
  createInitialGameState,
  getDailyFlow,
  returnToTitleState,
  selectDayFromSnapshot,
  startNewGameState,
  unlockEndingInState,
} from '../store/gameLogic';
import type { PlayablePhase } from '../types/game';

test('FULL_GALLERY_CATALOG contains exactly 95 unique .png CGs covering Days 1–12 and Endings', () => {
  assert.equal(FULL_GALLERY_CATALOG.length, 95);
  const seen = new Set<string>();
  for (const item of FULL_GALLERY_CATALOG) {
    assert.ok(item.filename.endsWith('.png'), `Invalid PNG: ${item.filename}`);
    assert.equal(seen.has(item.filename), false, `Duplicate CG: ${item.filename}`);
    seen.add(item.filename);
    assert.ok(item.day >= 1 && item.day <= 12);
  }
  assert.ok(FULL_GALLERY_CATALOG.some((i) => i.filename === 'day01_b1a.png'));
  assert.ok(FULL_GALLERY_CATALOG.some((i) => i.filename === 'RUI_END_13_POST_ENDING.png'));
  assert.ok(FULL_GALLERY_CATALOG.some((i) => i.filename === 'HANA_END_13_POST_ENDING.png'));
  assert.ok(FULL_GALLERY_CATALOG.some((i) => i.filename === 'NETRAL_END_01.png'));
  assert.ok(FULL_GALLERY_CATALOG.some((i) => i.filename === 'BAD_END_02.png'));
});

test('FULL_VO_LIST contains exactly 112 unique .mp3 files strictly for RUI and HANA', () => {
  assert.equal(FULL_VO_LIST.length, 112);
  const seen = new Set<string>();
  for (const vo of FULL_VO_LIST) {
    assert.ok(vo.filename.endsWith('.mp3'), `Invalid MP3: ${vo.filename}`);
    assert.ok(
      vo.speaker === 'RUI' || vo.speaker === 'HANA',
      `Unexpected VO speaker: ${vo.speaker}`
    );
    assert.equal(seen.has(vo.filename), false, `Duplicate VO: ${vo.filename}`);
    seen.add(vo.filename);
  }
});

test('isRealAssetResponse rejects HTTP 200 text/html SPA fallback responses', () => {
  const htmlFallback = {
    ok: true,
    headers: { get: (name: string) => (name === 'content-type' ? 'text/html; charset=utf-8' : null) },
  };
  assert.equal(isRealAssetResponse(htmlFallback, 'image'), false);
  assert.equal(isRealAssetResponse(htmlFallback, 'audio'), false);

  const realPng = {
    ok: true,
    headers: { get: (name: string) => (name === 'content-type' ? 'image/png' : null) },
  };
  assert.equal(isRealAssetResponse(realPng, 'image'), true);

  const realMp3 = {
    ok: true,
    headers: { get: (name: string) => (name === 'content-type' ? 'audio/mpeg' : null) },
  };
  assert.equal(isRealAssetResponse(realMp3, 'audio'), true);

  const missing = {
    ok: false,
    headers: { get: () => 'image/png' },
  };
  assert.equal(isRealAssetResponse(missing, 'image'), false);
});

test('full 12-day daily flow traverses smoothly with zero dead-ends into Ending', () => {
  let state = startNewGameState(createInitialGameState());
  const visited: Array<{ day: number; phase: PlayablePhase }> = [];

  for (let step = 0; step < 50; step += 1) {
    if (state.phase === 'title') {
      assert.fail('Unexpected return to title during 12-day flow');
    }
    visited.push({ day: state.currentDay, phase: state.phase });

    if (state.phase === 'ending') {
      break;
    }

    // Simulate returning to title mid-day never wipes progress
    const atTitle = returnToTitleState(state);
    assert.equal(atTitle.hasActiveSave, true);
    assert.equal(atTitle.currentDay, state.currentDay);

    state = advanceToNextPhase(state, { shiftRating: 'A' });
  }

  for (let day = 1; day <= 12; day += 1) {
    const phases = visited.filter((v) => v.day === day).map((v) => v.phase);
    const flow = getDailyFlow(day);
    if (flow === 'story_pms_summary') {
      assert.deepEqual(phases, ['story', 'pms', 'summary'], `Day ${day} mismatch`);
    } else if (flow === 'pms_summary_story') {
      assert.deepEqual(phases, ['pms', 'summary', 'story'], `Day ${day} mismatch`);
    } else {
      assert.deepEqual(phases, ['pms', 'ending'], `Day ${day} mismatch`);
    }
  }

  assert.equal(state.phase, 'ending');
  assert.equal(state.activeEnding, 'ending_3_neutral');

  // Day Select rollback to Day 5 restores exact snapshot vars, forces PMS replay, keeps permanent unlocks
  const withUnlocks = unlockEndingInState(
    { ...state, BOND_Rui: 6, COMMIT_Rui: true, RED_FLAG: 2, doublePromise: true },
    'ending_3_neutral'
  );
  const rolledBack = selectDayFromSnapshot(withUnlocks, 5);
  assert.equal(rolledBack.currentDay, 5);
  assert.equal(rolledBack.phase, 'pms'); // Day 5 must replay PMS gameplay
  assert.equal(rolledBack.BOND_Rui, 0);
  assert.equal(rolledBack.COMMIT_Rui, false);
  assert.equal(rolledBack.RED_FLAG, 0);
  assert.equal(rolledBack.doublePromise, false);
  assert.equal(rolledBack.daySnapshots[6], undefined);
  assert.equal(rolledBack.shiftRatings[5], undefined);
  assert.ok(rolledBack.unlockedEndings.includes('ending_3_neutral'));
  assert.ok(rolledBack.unlockedCGs.includes('day01_b1a.png'));
});
