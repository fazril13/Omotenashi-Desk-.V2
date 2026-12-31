import test from 'node:test';
import assert from 'node:assert/strict';
import { STORY_DATA_PART_1 } from './storyDataPart1';

test('STORY_DATA_PART_1 includes exactly Days 1 through 6', () => {
  assert.deepEqual(
    Object.keys(STORY_DATA_PART_1)
      .map(Number)
      .sort((a, b) => a - b),
    [1, 2, 3, 4, 5, 6]
  );
});

test('KAMU, SUARA_HATI, and NARATOR lines never contain .mp3 VO files', () => {
  for (const scene of Object.values(STORY_DATA_PART_1)) {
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
        assert.ok(
          line.cg.endsWith('.png'),
          `Line ${line.id} CG must use .png extension`
        );
      }
      if (line.vo) {
        assert.ok(
          line.vo.endsWith('.mp3'),
          `Line ${line.id} VO must use .mp3 extension`
        );
        assert.ok(
          line.speaker === 'RUI' || line.speaker === 'HANA',
          `Line ${line.id} VO only allowed for RUI/HANA`
        );
      }
    }
  }
});

test('all nextLineId targets resolve cleanly within their day scene', () => {
  for (const scene of Object.values(STORY_DATA_PART_1)) {
    const ids = new Set(scene.lines.map((l) => l.id));
    for (const line of scene.lines) {
      if (line.nextLineId) {
        assert.ok(
          ids.has(line.nextLineId),
          `Day ${scene.day} line ${line.id} references missing nextLineId ${line.nextLineId}`
        );
      }
      if (line.choices) {
        for (const choice of line.choices) {
          if (choice.nextLineId) {
            assert.ok(
              ids.has(choice.nextLineId),
              `Day ${scene.day} choice ${choice.key} references missing nextLineId ${choice.nextLineId}`
            );
          }
        }
      }
    }
  }
});

test('branch assets and route effects match the official script specification', () => {
  // Day 2 (Branch 1)
  const d2Choice = STORY_DATA_PART_1[2].lines.find((l) => l.id === 'day02_b2d');
  assert.ok(d2Choice?.choices);
  assert.equal(d2Choice.choices[0].effect.BOND_Rui, 1);
  assert.equal(d2Choice.choices[1].effect.BOND_Hana, 1);
  assert.deepEqual(d2Choice.choices[2].effect, {});
  assert.equal(
    STORY_DATA_PART_1[2].lines.find((l) => l.id === 'day02_b2da')?.vo,
    'day02_b2da.mp3'
  );
  assert.equal(
    STORY_DATA_PART_1[2].lines.find((l) => l.id === 'day02_b2db')?.vo,
    'day02_b2db.mp3'
  );
  assert.equal(
    STORY_DATA_PART_1[2].lines.find((l) => l.id === 'day02_b2dc')?.cg,
    'day02_b2dc.png'
  );

  // Day 3 (Branch 3E multi-file VO)
  const d3Lines = STORY_DATA_PART_1[3].lines;
  assert.deepEqual(
    d3Lines.filter((l) => l.beatId === 'Beat 3E-A' && l.vo).map((l) => l.vo),
    ['day03_b3ea_rui.mp3', 'day03_b3ea_hana.mp3']
  );
  assert.deepEqual(
    d3Lines.filter((l) => l.beatId === 'Beat 3E-B' && l.vo).map((l) => l.vo),
    ['day03_b3eb_hana.mp3', 'day03_b3eb_rui.mp3']
  );
  assert.deepEqual(
    d3Lines.filter((l) => l.beatId === 'Beat 3E-C' && l.vo).map((l) => l.vo),
    ['day03_b3ec_rui.mp3', 'day03_b3ec_hana.mp3']
  );

  // Day 4 (Branch 2)
  const d4Choice = STORY_DATA_PART_1[4].lines.find((l) => l.id === 'day04_b4d');
  assert.ok(d4Choice?.choices);
  assert.equal(d4Choice.choices[0].effect.BOND_Rui, 1);
  assert.equal(d4Choice.choices[1].effect.BOND_Hana, 1);
  assert.equal(d4Choice.choices[2].effect.RED_FLAG, 1);

  // Day 5 (Handover Malam)
  assert.deepEqual(
    STORY_DATA_PART_1[5].lines.map((l) => l.cg),
    ['day05_b5a.png', 'day05_b5b.png', 'day05_b5c.png', 'day05_b5d.png']
  );

  // Day 6 (Branch 3)
  const d6Choice = STORY_DATA_PART_1[6].lines.find((l) => l.id === 'day06_b6d');
  assert.ok(d6Choice?.choices);
  assert.equal(d6Choice.choices[0].effect.BOND_Rui, 1);
  assert.equal(d6Choice.choices[1].effect.BOND_Hana, 1);
  assert.equal(d6Choice.choices[2].effect.RED_FLAG, 1);
  assert.equal(
    STORY_DATA_PART_1[6].lines.find((l) => l.id === 'day06_b6da')?.vo,
    'day06_b6da.mp3'
  );
  assert.equal(
    STORY_DATA_PART_1[6].lines.find((l) => l.id === 'day06_b6db')?.vo,
    'day06_b6db.mp3'
  );
  assert.equal(
    STORY_DATA_PART_1[6].lines.find((l) => l.id === 'day06_b6dc')?.vo,
    undefined
  );
});
