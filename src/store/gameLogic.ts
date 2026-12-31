import type {
  DailyFlowType,
  DaySnapshot,
  EndingId,
  GamePhase,
  GameState,
  PersistedGameData,
  PlayablePhase,
  RouteVariables,
  ShiftRating,
} from '../types/game';
import type { ShiftScoreBreakdown } from '../types/pms';

export const MIN_DAY = 1;
export const MAX_DAY = 12;
export const STORAGE_KEY = 'omotenashi_desk_story_save_v1';
export const SAVE_VERSION = 1;

export function createInitialRouteVariables(): RouteVariables {
  return {
    BOND_Rui: 0,
    BOND_Hana: 0,
    RED_FLAG: 0,
    COMMIT_Rui: false,
    COMMIT_Hana: false,
    doublePromise: false,
  };
}

export function extractRouteVariables(source: RouteVariables): RouteVariables {
  return {
    BOND_Rui: source.BOND_Rui,
    BOND_Hana: source.BOND_Hana,
    RED_FLAG: source.RED_FLAG,
    COMMIT_Rui: source.COMMIT_Rui,
    COMMIT_Hana: source.COMMIT_Hana,
    doublePromise: source.doublePromise,
  };
}

export function applyRouteDeltaToVariables(
  source: RouteVariables,
  delta: {
    BOND_Rui?: number;
    BOND_Hana?: number;
    RED_FLAG?: number;
    COMMIT_Rui?: boolean;
    COMMIT_Hana?: boolean;
    doublePromise?: boolean;
  }
): RouteVariables {
  return {
    BOND_Rui: Math.max(0, source.BOND_Rui + (delta.BOND_Rui ?? 0)),
    BOND_Hana: Math.max(0, source.BOND_Hana + (delta.BOND_Hana ?? 0)),
    RED_FLAG: Math.max(0, source.RED_FLAG + (delta.RED_FLAG ?? 0)),
    COMMIT_Rui:
      delta.COMMIT_Rui !== undefined ? delta.COMMIT_Rui : source.COMMIT_Rui,
    COMMIT_Hana:
      delta.COMMIT_Hana !== undefined ? delta.COMMIT_Hana : source.COMMIT_Hana,
    doublePromise:
      delta.doublePromise !== undefined
        ? delta.doublePromise
        : source.doublePromise,
  };
}

export function createDaySnapshot(
  day: number,
  variables: RouteVariables,
  timestamp = new Date().toISOString()
): DaySnapshot {
  return {
    day,
    ...extractRouteVariables(variables),
    savedAt: timestamp,
  };
}

/**
 * Daily flow rules:
 * - Days 1–4, 6, 8–9, 11: Story -> PMS Gameplay -> Rekap Shift (S/A/B/C)
 * - Days 5, 7, 10: PMS Gameplay -> Rekap Shift -> Story
 * - Day 12: PMS Gameplay -> Evaluasi Rute Ending (Beat 12A) -> Scene Ending
 */
export function getDailyFlow(day: number): DailyFlowType {
  if (day === 12) return 'pms_ending';
  if (day === 5 || day === 7 || day === 10) return 'pms_summary_story';
  return 'story_pms_summary';
}

export function getFirstPhaseOfDay(day: number): PlayablePhase {
  const flow = getDailyFlow(day);
  return flow === 'story_pms_summary' ? 'story' : 'pms';
}

export function getNextPhaseInDay(
  day: number,
  currentPhase: PlayablePhase
): PlayablePhase | 'next_day' {
  const flow = getDailyFlow(day);

  if (flow === 'story_pms_summary') {
    if (currentPhase === 'story') return 'pms';
    if (currentPhase === 'pms') return 'summary';
    return 'next_day';
  }

  if (flow === 'pms_summary_story') {
    if (currentPhase === 'pms') return 'summary';
    if (currentPhase === 'summary') return 'story';
    return 'next_day';
  }

  // Day 12: PMS -> Ending
  if (currentPhase === 'pms') return 'ending';
  return 'ending';
}

/**
 * Official route evaluator for Beat 12A (strict priority order).
 * Shift ratings (S/A/B/C) are intentionally excluded so hotel score never alters romance endings.
 */
export function evaluateEnding(variables: RouteVariables): EndingId {
  if (variables.RED_FLAG >= 2 || variables.doublePromise === true) {
    return 'ending_4_bad';
  }
  if (variables.BOND_Rui > variables.BOND_Hana && variables.COMMIT_Rui === true) {
    return 'ending_1_rui';
  }
  if (variables.BOND_Hana > variables.BOND_Rui && variables.COMMIT_Hana === true) {
    return 'ending_2_hana';
  }
  return 'ending_3_neutral';
}

export function getDefaultCgForDay(day: number): string {
  switch (day) {
    case 1:
      return 'day01_b1a.png';
    case 2:
      return 'day02_b2a.png';
    case 3:
      return 'day03_b3a.png';
    case 4:
      return 'day04_b4a.png';
    case 5:
      return 'day05_b5a.png';
    case 6:
      return 'day06_b6a.png';
    case 7:
      return 'day07_b7a.png';
    case 8:
      return 'day08_b8a.png';
    case 9:
      return 'day09_b9a.png';
    case 10:
      return 'day10_b10a.png';
    case 11:
      return 'day11_b11a.png';
    case 12:
      return 'day12_b12a.png';
    default:
      return 'day01_b1a.png';
  }
}

export function createInitialGameState(): GameState {
  const vars = createInitialRouteVariables();
  return {
    currentDay: MIN_DAY,
    phase: 'title',
    ...vars,
    hasActiveSave: false,
    highestDayReached: 0,
    daySnapshots: {},
    shiftRatings: {},
    shiftBreakdowns: {},
    activeEnding: null,
    unlockedCGs: [],
    unlockedEndings: [],
    lastSavedAt: null,
  };
}

function addUnique<T>(list: T[], item: T): T[] {
  return list.includes(item) ? list : [...list, item];
}

export function startNewGameState(
  prevState: GameState,
  timestamp = new Date().toISOString()
): GameState {
  const vars = createInitialRouteVariables();
  const initialSnapshot = createDaySnapshot(MIN_DAY, vars, timestamp);
  const firstPhase = getFirstPhaseOfDay(MIN_DAY);
  const unlockedCGs =
    firstPhase === 'story'
      ? addUnique(prevState.unlockedCGs, getDefaultCgForDay(MIN_DAY))
      : prevState.unlockedCGs;

  return {
    currentDay: MIN_DAY,
    phase: firstPhase,
    ...vars,
    hasActiveSave: true,
    highestDayReached: MIN_DAY,
    daySnapshots: { [MIN_DAY]: initialSnapshot },
    shiftRatings: {},
    shiftBreakdowns: {},
    activeEnding: null,
    // Permanent progress preserved across New Game
    unlockedCGs,
    unlockedEndings: [...prevState.unlockedEndings],
    lastSavedAt: timestamp,
  };
}

export function continueSavedGameState(
  prevState: GameState,
  persisted: PersistedGameData | null
): GameState {
  if (!persisted?.active) return prevState;
  const active = persisted.active;
  return {
    ...prevState,
    currentDay: active.currentDay,
    phase: active.lastPlayablePhase,
    ...extractRouteVariables(active.variables),
    hasActiveSave: true,
    highestDayReached: active.highestDayReached,
    daySnapshots: { ...active.daySnapshots },
    shiftRatings: { ...active.shiftRatings },
    shiftBreakdowns: { ...(active.shiftBreakdowns ?? {}) },
    activeEnding: active.activeEnding,
    unlockedCGs: [...persisted.permanent.unlockedCGs],
    unlockedEndings: [...persisted.permanent.unlockedEndings],
    lastSavedAt: active.lastSavedAt,
  };
}

/**
 * Restores state to the beginning snapshot of `targetDay` and clears
 * any snapshots/ratings from after that point so progress from that day onward is overwritten.
 * Permanent unlocks (`unlockedCGs`, `unlockedEndings`) are preserved.
 */
export function selectDayFromSnapshot(
  prevState: GameState,
  targetDay: number,
  timestamp = new Date().toISOString()
): GameState {
  if (targetDay < MIN_DAY || targetDay > MAX_DAY) {
    return prevState;
  }

  const snapshot = prevState.daySnapshots[targetDay];
  if (!snapshot || targetDay > prevState.highestDayReached) {
    return prevState;
  }

  const restoredVars = extractRouteVariables(snapshot);
  const nextSnapshots: Record<number, DaySnapshot> = {};
  for (let d = MIN_DAY; d < targetDay; d += 1) {
    if (prevState.daySnapshots[d]) {
      nextSnapshots[d] = prevState.daySnapshots[d];
    }
  }
  nextSnapshots[targetDay] = createDaySnapshot(targetDay, restoredVars, timestamp);

  const nextRatings: Record<number, ShiftRating> = {};
  for (const [dayKey, rating] of Object.entries(prevState.shiftRatings)) {
    const dayNum = Number(dayKey);
    if (dayNum < targetDay) {
      nextRatings[dayNum] = rating;
    }
  }

  const nextBreakdowns: Record<number, ShiftScoreBreakdown> = {};
  for (const [dayKey, breakdown] of Object.entries(prevState.shiftBreakdowns)) {
    const dayNum = Number(dayKey);
    if (dayNum < targetDay) {
      nextBreakdowns[dayNum] = breakdown;
    }
  }

  const firstPhase = getFirstPhaseOfDay(targetDay);
  const unlockedCGs =
    firstPhase === 'story'
      ? addUnique(prevState.unlockedCGs, getDefaultCgForDay(targetDay))
      : prevState.unlockedCGs;

  return {
    ...prevState,
    currentDay: targetDay,
    phase: firstPhase,
    ...restoredVars,
    hasActiveSave: true,
    highestDayReached: targetDay,
    daySnapshots: nextSnapshots,
    shiftRatings: nextRatings,
    shiftBreakdowns: nextBreakdowns,
    activeEnding: null,
    // Permanent progress preserved across Day Select
    unlockedCGs,
    unlockedEndings: [...prevState.unlockedEndings],
    lastSavedAt: timestamp,
  };
}

export function advanceToNextPhase(
  prevState: GameState,
  options?: {
    shiftRating?: ShiftRating;
    shiftBreakdown?: ShiftScoreBreakdown;
    timestamp?: string;
  }
): GameState {
  const timestamp = options?.timestamp ?? new Date().toISOString();
  if (prevState.phase === 'title') {
    return prevState;
  }

  const nextRatings =
    prevState.phase === 'pms'
      ? {
          ...prevState.shiftRatings,
          [prevState.currentDay]:
            options?.shiftBreakdown?.rating ?? options?.shiftRating ?? 'A',
        }
      : prevState.shiftRatings;

  const nextBreakdowns =
    prevState.phase === 'pms' && options?.shiftBreakdown
      ? {
          ...prevState.shiftBreakdowns,
          [prevState.currentDay]: options.shiftBreakdown,
        }
      : prevState.shiftBreakdowns;

  const nextStep = getNextPhaseInDay(prevState.currentDay, prevState.phase);

  if (nextStep === 'next_day') {
    const nextDay = Math.min(MAX_DAY, prevState.currentDay + 1);
    const currentVars = extractRouteVariables(prevState);
    const firstPhase = getFirstPhaseOfDay(nextDay);
    const unlockedCGs =
      firstPhase === 'story'
        ? addUnique(prevState.unlockedCGs, getDefaultCgForDay(nextDay))
        : prevState.unlockedCGs;

    return {
      ...prevState,
      currentDay: nextDay,
      phase: firstPhase,
      hasActiveSave: true,
      highestDayReached: Math.max(prevState.highestDayReached, nextDay),
      daySnapshots: {
        ...prevState.daySnapshots,
        [nextDay]: createDaySnapshot(nextDay, currentVars, timestamp),
      },
      shiftRatings: nextRatings,
      shiftBreakdowns: nextBreakdowns,
      unlockedCGs,
      lastSavedAt: timestamp,
    };
  }

  if (nextStep === 'ending') {
    const endingId = evaluateEnding(prevState);
    return {
      ...prevState,
      phase: 'ending',
      hasActiveSave: true,
      shiftRatings: nextRatings,
      shiftBreakdowns: nextBreakdowns,
      activeEnding: endingId,
      lastSavedAt: timestamp,
    };
  }

  const unlockedCGs =
    nextStep === 'story'
      ? addUnique(prevState.unlockedCGs, getDefaultCgForDay(prevState.currentDay))
      : prevState.unlockedCGs;

  return {
    ...prevState,
    phase: nextStep,
    hasActiveSave: true,
    shiftRatings: nextRatings,
    shiftBreakdowns: nextBreakdowns,
    unlockedCGs,
    lastSavedAt: timestamp,
  };
}

export function returnToTitleState(prevState: GameState): GameState {
  return {
    ...prevState,
    phase: 'title',
  };
}

export function unlockCGInState(prevState: GameState, filename: string): GameState {
  const clean = filename.trim();
  if (!clean || prevState.unlockedCGs.includes(clean)) return prevState;
  return {
    ...prevState,
    unlockedCGs: [...prevState.unlockedCGs, clean],
  };
}

/**
 * Unlocks an ending badge permanently (preserved across New Game / Day Select
 * and persisted in localStorage via gameStore auto-save).
 */
export function unlockEndingInState(
  prevState: GameState,
  endingId: EndingId
): GameState {
  const nextEndings = addUnique(prevState.unlockedEndings, endingId);
  const nextCGs = addUnique(prevState.unlockedCGs, `${endingId}.png`);
  if (
    nextEndings === prevState.unlockedEndings &&
    nextCGs === prevState.unlockedCGs
  ) {
    return prevState;
  }
  return {
    ...prevState,
    unlockedEndings: nextEndings,
    unlockedCGs: nextCGs,
  };
}

export function serializeGameState(
  state: GameState,
  existingPersisted: PersistedGameData | null
): PersistedGameData {
  const lastPlayablePhase: PlayablePhase =
    state.phase === 'title'
      ? existingPersisted?.active?.lastPlayablePhase ?? getFirstPhaseOfDay(state.currentDay)
      : state.phase;

  return {
    version: SAVE_VERSION,
    active: state.hasActiveSave
      ? {
          currentDay: state.currentDay,
          lastPlayablePhase,
          highestDayReached: state.highestDayReached,
          variables: extractRouteVariables(state),
          daySnapshots: state.daySnapshots,
          shiftRatings: state.shiftRatings,
          shiftBreakdowns: state.shiftBreakdowns,
          activeEnding: state.activeEnding,
          lastSavedAt: state.lastSavedAt ?? new Date().toISOString(),
        }
      : null,
    permanent: {
      unlockedCGs: [...state.unlockedCGs],
      unlockedEndings: [...state.unlockedEndings],
    },
  };
}

export function hydrateFromPersisted(
  persisted: PersistedGameData | null
): GameState {
  const base = createInitialGameState();
  if (!persisted) return base;

  const permanent = persisted.permanent ?? {
    unlockedCGs: [],
    unlockedEndings: [],
  };

  if (!persisted.active) {
    return {
      ...base,
      unlockedCGs: Array.isArray(permanent.unlockedCGs) ? permanent.unlockedCGs : [],
      unlockedEndings: Array.isArray(permanent.unlockedEndings)
        ? permanent.unlockedEndings
        : [],
    };
  }

  return {
    ...base,
    currentDay: Math.min(MAX_DAY, Math.max(MIN_DAY, persisted.active.currentDay)),
    phase: 'title',
    ...extractRouteVariables(persisted.active.variables),
    hasActiveSave: true,
    highestDayReached: Math.min(
      MAX_DAY,
      Math.max(MIN_DAY, persisted.active.highestDayReached)
    ),
    daySnapshots: persisted.active.daySnapshots ?? {},
    shiftRatings: persisted.active.shiftRatings ?? {},
    shiftBreakdowns: persisted.active.shiftBreakdowns ?? {},
    activeEnding: persisted.active.activeEnding ?? null,
    unlockedCGs: Array.isArray(permanent.unlockedCGs) ? permanent.unlockedCGs : [],
    unlockedEndings: Array.isArray(permanent.unlockedEndings)
      ? permanent.unlockedEndings
      : [],
    lastSavedAt: persisted.active.lastSavedAt ?? null,
  };
}

export function getResumePhase(
  persisted: PersistedGameData | null,
  currentDay: number
): GamePhase {
  return persisted?.active?.lastPlayablePhase ?? getFirstPhaseOfDay(currentDay);
}
