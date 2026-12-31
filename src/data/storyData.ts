import type { EndingId, RouteVariables } from '../types/game';
import type { DayStoryScene, VNDialogueLine } from '../types/vn';
import { getDefaultCgForDay } from '../store/gameLogic';
import { STORY_DATA_PART_1 } from './storyDataPart1';
import {
  STORY_DATA_PART_2,
  evaluateEndingRoute,
  getStoryDataPart2Scene,
} from './storyDataPart2';
import {
  ENDINGS_DATA,
  buildFullEndingScene,
  getEndingScene,
  type EndingStoryScene,
} from './endingsData';

/**
 * Indeks terpadu seluruh data cerita Omotenashi Desk — Story Mode:
 * - Hari 1–6  (`storyDataPart1.ts`)
 * - Hari 7–12 (`storyDataPart2.ts`)
 * - Ending 1–4 (`endingsData.ts`)
 */
export const STORY_DATA: Record<number, DayStoryScene> = {
  ...STORY_DATA_PART_1,
  ...STORY_DATA_PART_2,
};

export {
  STORY_DATA_PART_1,
  STORY_DATA_PART_2,
  ENDINGS_DATA,
  evaluateEndingRoute,
  getEndingScene,
  buildFullEndingScene,
};
export type { EndingStoryScene };

export function getDayStoryScene(
  day: number,
  vars?: Pick<RouteVariables, 'BOND_Rui' | 'BOND_Hana'>
): DayStoryScene {
  const part1 = STORY_DATA_PART_1[day];
  if (part1) {
    return part1;
  }

  const part2 = getStoryDataPart2Scene(day, vars);
  if (part2) {
    return part2;
  }

  const cg = getDefaultCgForDay(day);
  return {
    day,
    title: `Adegan Hari ${day}`,
    lines: [
      {
        id: `d${day}_l1`,
        speaker: 'NARATOR',
        cg,
        text: `Adegan untuk Hari ${day} di The Alps Hotel Hakuba.`,
        endScene: true,
      },
    ],
  };
}

export function getSceneScriptForDay(
  day: number,
  vars?: Pick<RouteVariables, 'BOND_Rui' | 'BOND_Hana'>
): VNDialogueLine[] {
  return getDayStoryScene(day, vars).lines;
}

export function getEndingScriptLines(endingId: EndingId): VNDialogueLine[] {
  return getEndingScene(endingId).lines;
}
