import { useCallback, useEffect, useState } from 'react';
import type { EndingId, GameState, PersistedGameData, ShiftRating } from '../types/game';
import type { ShiftScoreBreakdown } from '../types/pms';
import type { AudioSettings, RouteEffectDelta } from '../types/vn';
import { DEFAULT_AUDIO_SETTINGS, clampVolume } from '../utils/vnEngine';
import {
  STORAGE_KEY,
  advanceToNextPhase,
  applyRouteDeltaToVariables,
  continueSavedGameState,
  createInitialGameState,
  hydrateFromPersisted,
  returnToTitleState,
  selectDayFromSnapshot,
  serializeGameState,
  startNewGameState,
  unlockCGInState,
  unlockEndingInState,
} from './gameLogic';

const AUDIO_STORAGE_KEY = 'omotenashi_desk_audio_settings_v1';

function readPersistedData(): PersistedGameData | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersistedGameData;
    if (!parsed || typeof parsed !== 'object') return null;
    return parsed;
  } catch {
    return null;
  }
}

function writePersistedData(data: PersistedGameData): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore quota or private mode storage failures safely
  }
}

function readAudioSettings(): AudioSettings {
  if (typeof window === 'undefined') return { ...DEFAULT_AUDIO_SETTINGS };
  try {
    const raw = window.localStorage.getItem(AUDIO_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_AUDIO_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<AudioSettings>;
    return {
      bgmVolume: clampVolume(parsed.bgmVolume ?? DEFAULT_AUDIO_SETTINGS.bgmVolume),
      voVolume: clampVolume(parsed.voVolume ?? DEFAULT_AUDIO_SETTINGS.voVolume),
    };
  } catch {
    return { ...DEFAULT_AUDIO_SETTINGS };
  }
}

function writeAudioSettings(settings: AudioSettings): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(AUDIO_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore quota or private mode storage failures safely
  }
}

export function clearAllPersistedData(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage removal errors safely
  }
}

export function useGameStore() {
  const [state, setState] = useState<GameState>(() =>
    hydrateFromPersisted(readPersistedData())
  );
  const [audioSettings, setAudioSettings] = useState<AudioSettings>(() =>
    readAudioSettings()
  );

  // Auto-save whenever state changes
  useEffect(() => {
    const existing = readPersistedData();
    const serialized = serializeGameState(state, existing);
    writePersistedData(serialized);
  }, [state]);

  // Persist audio settings separately so New Game / Hard Reset doesn't lose user volume preference
  useEffect(() => {
    writeAudioSettings(audioSettings);
  }, [audioSettings]);

  const startNewGame = useCallback(() => {
    setState((prev) => startNewGameState(prev));
  }, []);

  const continueGame = useCallback(() => {
    const persisted = readPersistedData();
    setState((prev) =>
      persisted?.active
        ? continueSavedGameState(prev, persisted)
        : startNewGameState(prev)
    );
  }, []);

  const selectDay = useCallback((day: number) => {
    setState((prev) => selectDayFromSnapshot(prev, day));
  }, []);

  const advancePhase = useCallback(
    (shiftRating?: ShiftRating, shiftBreakdown?: ShiftScoreBreakdown) => {
      setState((prev) =>
        advanceToNextPhase(prev, { shiftRating, shiftBreakdown })
      );
    },
    []
  );

  const applyRouteDelta = useCallback((delta: RouteEffectDelta) => {
    setState((prev) => {
      const updatedVars = applyRouteDeltaToVariables(prev, delta);
      return {
        ...prev,
        ...updatedVars,
        hasActiveSave: true,
        lastSavedAt: new Date().toISOString(),
      };
    });
  }, []);

  const updateAudioSettings = useCallback((partial: Partial<AudioSettings>) => {
    setAudioSettings((prev) => ({
      bgmVolume:
        partial.bgmVolume !== undefined
          ? clampVolume(partial.bgmVolume)
          : prev.bgmVolume,
      voVolume:
        partial.voVolume !== undefined
          ? clampVolume(partial.voVolume)
          : prev.voVolume,
    }));
  }, []);

  const goToTitle = useCallback(() => {
    setState((prev) => returnToTitleState(prev));
  }, []);

  const unlockCG = useCallback((filename: string) => {
    setState((prev) => unlockCGInState(prev, filename));
  }, []);

  const unlockEnding = useCallback((endingId: EndingId) => {
    setState((prev) => unlockEndingInState(prev, endingId));
  }, []);

  const resetAllProgress = useCallback(() => {
    clearAllPersistedData();
    setState(createInitialGameState());
  }, []);

  const autoStartFromQuery = useCallback(() => {
    const persisted = readPersistedData();
    setState((prev) =>
      persisted?.active
        ? continueSavedGameState(prev, persisted)
        : startNewGameState(prev)
    );
  }, []);

  return {
    state,
    audioSettings,
    startNewGame,
    continueGame,
    selectDay,
    advancePhase,
    applyRouteDelta,
    updateAudioSettings,
    goToTitle,
    unlockCG,
    unlockEnding,
    resetAllProgress,
    autoStartFromQuery,
  };
}
