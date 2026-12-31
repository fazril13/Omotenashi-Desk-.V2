import test from 'node:test';
import assert from 'node:assert/strict';
import {
  STORY_DATA_PART_2,
  buildDay9Scene,
  buildDay11Scene,
  evaluateEndingRoute,
} from './storyDataPart2';

test('STORY_DATA_PART_2 includes exactly Days 7 through 12', () => {
  assert.deepEqual(
    Object.keys(STORY_DATA_PART_2)
      .map(Number)
      .sort((a, b) => a - b),
    [7, 8, 9, 10, 11, 12]
  );
});

test('KAMU, SUARA_HATI, and NARATOR lines never contain .mp3 VO files in Days 7–12', () => {
  for (const scene of Object.values(STORY_DATA_PART_2)) {
    for (const line of scene.lines) {
      if (
        line.speaker === 'KAMU' ||
        line.speaker === 'SUARA_HATI' ||
        line.speaker === 'NARATOR'
      ) {
        assert.equal(
          line.vo,
          undefined,
          `Line ${line.id} (${line.speaker}) must not have a VO mp3`
        );
      }
      if (line.cg) {
        assert.ok(line.cg.endsWith('.png'), `Line ${line.id} CG must be .png`);
      }
      if (line.vo) {
        assert.ok(line.vo.endsWith('.mp3'), `Line ${line.id} VO must be .mp3`);
        assert.ok(
          line.speaker === 'RUI' || line.speaker === 'HANA',
          `Line ${line.id} VO only allowed for RUI/HANA`
        );
      }
    }
  }
});

test('all nextLineId targets resolve cleanly inside Days 7–12 scenes', () => {
  for (const scene of Object.values(STORY_DATA_PART_2)) {
    const ids = new Set(scene.lines.map((l) => l.id));
    for (const line of scene.lines) {
      if (line.nextLineId) {
        assert.ok(
          ids.has(line.nextLineId),
          `Day ${scene.day} line ${line.id} missing nextLineId ${line.nextLineId}`
        );
      }
      if (line.choices) {
        for (const choice of line.choices) {
          if (choice.nextLineId) {
            assert.ok(
              ids.has(choice.nextLineId),
              `Day ${scene.day} choice ${choice.key} missing nextLineId ${choice.nextLineId}`
            );
          }
        }
      }
    }
  }
});

test('Day 8 option [C] applies RED_FLAG +2 and doublePromise = true', () => {
  const d8Choice = STORY_DATA_PART_2[8].lines.find((l) => l.id === 'day08_b8d');
  assert.ok(d8Choice?.choices);
  assert.equal(d8Choice.choices[0].effect.BOND_Rui, 1);
  assert.equal(d8Choice.choices[1].effect.BOND_Hana, 1);
  assert.deepEqual(d8Choice.choices[2].effect, {
    RED_FLAG: 2,
    doublePromise: true,
  });
});

test('Day 9 resolves HIGH Rui, HIGH Hana, and LOW/MID variants accurately', () => {
  const highRui = buildDay9Scene({ BOND_Rui: 4, BOND_Hana: 1 });
  assert.deepEqual(
    highRui.lines.map((l) => l.id),
    ['day09_b9a', 'day09_b9b_high', 'day09_b9e']
  );
  assert.equal(highRui.lines[1].vo, 'day09_b9b_high.mp3');

  const highHana = buildDay9Scene({ BOND_Rui: 2, BOND_Hana: 4 });
  assert.deepEqual(
    highHana.lines.map((l) => l.id),
    ['day09_b9a', 'day09_b9c_high', 'day09_b9e']
  );
  assert.equal(highHana.lines[1].vo, 'day09_b9c_high.mp3');

  const lowMid = buildDay9Scene({ BOND_Rui: 3, BOND_Hana: 2 });
  assert.deepEqual(
    lowMid.lines.map((l) => l.id),
    ['day09_b9a', 'day09_b9d_low_rui', 'day09_b9d_low_hana', 'day09_b9e']
  );
  assert.equal(lowMid.lines[1].vo, 'day09_b9d_low_rui.mp3');
  assert.equal(lowMid.lines[2].vo, 'day09_b9d_low_hana.mp3');
});

test('Day 10 Commit choices apply COMMIT flags and bond increments and converge to Beat 10E', () => {
  const d10Choice = STORY_DATA_PART_2[10].lines.find((l) => l.id === 'day10_b10d');
  assert.ok(d10Choice?.choices);
  assert.deepEqual(d10Choice.choices[0].effect, { COMMIT_Rui: true, BOND_Rui: 1 });
  assert.deepEqual(d10Choice.choices[1].effect, { COMMIT_Hana: true, BOND_Hana: 1 });
  assert.deepEqual(d10Choice.choices[2].effect, {});

  for (const id of ['day10_b10da', 'day10_b10db', 'day10_b10dc']) {
    const line = STORY_DATA_PART_2[10].lines.find((l) => l.id === id);
    assert.equal(line?.nextLineId, 'day10_b10e');
  }
});

test('Day 11 resolves LEADING_Rui, LEADING_Hana, and TIED/CLOSE accurately', () => {
  const leadRui = buildDay11Scene({ BOND_Rui: 4, BOND_Hana: 2 });
  assert.deepEqual(
    leadRui.lines.map((l) => l.id),
    ['day11_b11a', 'day11_b11b_lead', 'day11_b11e']
  );
  assert.equal(leadRui.lines[1].vo, 'day11_b11b_lead.mp3');

  const leadHana = buildDay11Scene({ BOND_Rui: 1, BOND_Hana: 3 });
  assert.deepEqual(
    leadHana.lines.map((l) => l.id),
    ['day11_b11a', 'day11_b11c_lead', 'day11_b11e']
  );
  assert.equal(leadHana.lines[1].vo, 'day11_b11c_lead.mp3');

  const tied = buildDay11Scene({ BOND_Rui: 3, BOND_Hana: 2 });
  assert.deepEqual(
    tied.lines.map((l) => l.id),
    ['day11_b11a', 'day11_b11d_rui', 'day11_b11d_hana', 'day11_b11e']
  );
  assert.equal(tied.lines[1].vo, 'day11_b11d_rui.mp3');
  assert.equal(tied.lines[2].vo, 'day11_b11d_hana.mp3');
});

test('evaluateEndingRoute enforces strict priority order', () => {
  // 1. Bad ending on RED_FLAG >= 2 or doublePromise === true
  assert.equal(
    evaluateEndingRoute({
      BOND_Rui: 5,
      BOND_Hana: 0,
      RED_FLAG: 2,
      COMMIT_Rui: true,
      COMMIT_Hana: false,
      doublePromise: false,
    }),
    'ending_4_bad'
  );
  assert.equal(
    evaluateEndingRoute({
      BOND_Rui: 0,
      BOND_Hana: 5,
      RED_FLAG: 0,
      COMMIT_Rui: false,
      COMMIT_Hana: true,
      doublePromise: true,
    }),
    'ending_4_bad'
  );

  // 2. Rui ending strictly requires BOND_Rui > BOND_Hana && COMMIT_Rui === true
  assert.equal(
    evaluateEndingRoute({
      BOND_Rui: 4,
      BOND_Hana: 3,
      RED_FLAG: 1,
      COMMIT_Rui: true,
      COMMIT_Hana: false,
      doublePromise: false,
    }),
    'ending_1_rui'
  );
  // Tie goes to neutral even with COMMIT_Rui === true
  assert.equal(
    evaluateEndingRoute({
      BOND_Rui: 3,
      BOND_Hana: 3,
      RED_FLAG: 0,
      COMMIT_Rui: true,
      COMMIT_Hana: false,
      doublePromise: false,
    }),
    'ending_3_neutral'
  );

  // 3. Hana ending strictly requires BOND_Hana > BOND_Rui && COMMIT_Hana === true
  assert.equal(
    evaluateEndingRoute({
      BOND_Rui: 2,
      BOND_Hana: 5,
      RED_FLAG: 1,
      COMMIT_Rui: false,
      COMMIT_Hana: true,
      doublePromise: false,
    }),
    'ending_2_hana'
  );

  // 4. Neutral fallback when no commit flag or tied
  assert.equal(
    evaluateEndingRoute({
      BOND_Rui: 5,
      BOND_Hana: 1,
      RED_FLAG: 0,
      COMMIT_Rui: false,
      COMMIT_Hana: false,
      doublePromise: false,
    }),
    'ending_3_neutral'
  );
});
