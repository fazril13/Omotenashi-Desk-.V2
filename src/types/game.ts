import type { ShiftScoreBreakdown } from './pms';

export type GamePhase = 'title' | 'story' | 'pms' | 'summary' | 'ending';

export type PlayablePhase = Exclude<GamePhase, 'title'>;

export type ShiftRating = 'S' | 'A' | 'B' | 'C';

export type EndingId =
  | 'ending_1_rui'
  | 'ending_2_hana'
  | 'ending_3_neutral'
  | 'ending_4_bad';

export type DailyFlowType =
  | 'story_pms_summary'
  | 'pms_summary_story'
  | 'pms_ending';

export interface RouteVariables {
  BOND_Rui: number;
  BOND_Hana: number;
  RED_FLAG: number;
  COMMIT_Rui: boolean;
  COMMIT_Hana: boolean;
  doublePromise: boolean;
}

export interface DaySnapshot extends RouteVariables {
  day: number;
  savedAt: string;
}

export interface PermanentProgress {
  unlockedCGs: string[];
  unlockedEndings: EndingId[];
}

export interface GameState extends RouteVariables {
  currentDay: number;
  phase: GamePhase;
  hasActiveSave: boolean;
  highestDayReached: number;
  daySnapshots: Record<number, DaySnapshot>;
  shiftRatings: Record<number, ShiftRating>;
  shiftBreakdowns: Record<number, ShiftScoreBreakdown>;
  activeEnding: EndingId | null;
  unlockedCGs: string[];
  unlockedEndings: EndingId[];
  lastSavedAt: string | null;
}

export interface PersistedGameData {
  version: number;
  active: {
    currentDay: number;
    lastPlayablePhase: PlayablePhase;
    highestDayReached: number;
    variables: RouteVariables;
    daySnapshots: Record<number, DaySnapshot>;
    shiftRatings: Record<number, ShiftRating>;
    shiftBreakdowns?: Record<number, ShiftScoreBreakdown>;
    activeEnding: EndingId | null;
    lastSavedAt: string;
  } | null;
  permanent: PermanentProgress;
}

export interface CGAssetItem {
  id: string;
  filename: string;
  day: number;
  labelKey: string;
  character: 'Rui' | 'Hana' | 'Hotel' | 'Ending';
  aspectRatio: '16:9';
  resolution: string;
}
