import type {
  RouteEffectDelta,
  ToastMessage,
  VNDialogueLine,
} from '../types/vn';

export const AUTO_ADVANCE_DELAY_MS = 900;
export const TOAST_DURATION_MS = 2800;
export const TYPEWRITER_INTERVAL_MS = 28;
export const DEFAULT_AUDIO_SETTINGS = {
  bgmVolume: 0.6,
  voVolume: 0.85,
} as const;

export function buildToastsFromEffect(
  effect: RouteEffectDelta | undefined,
  idPrefix = 'toast'
): ToastMessage[] {
  if (!effect) return [];
  const toasts: ToastMessage[] = [];
  let idx = 0;

  if (effect.BOND_Rui && effect.BOND_Rui !== 0) {
    const sign = effect.BOND_Rui > 0 ? '+' : '';
    toasts.push({
      id: `${idPrefix}_rui_${idx++}`,
      text: `${sign}${effect.BOND_Rui} Bond Rui`,
      tone: 'rui',
    });
  }

  if (effect.BOND_Hana && effect.BOND_Hana !== 0) {
    const sign = effect.BOND_Hana > 0 ? '+' : '';
    toasts.push({
      id: `${idPrefix}_hana_${idx++}`,
      text: `${sign}${effect.BOND_Hana} Bond Hana`,
      tone: 'hana',
    });
  }

  if (effect.RED_FLAG && effect.RED_FLAG > 0) {
    toasts.push({
      id: `${idPrefix}_rf_${idx++}`,
      text: `RED FLAG +${effect.RED_FLAG}`,
      tone: 'danger',
    });
  }

  if (effect.COMMIT_Rui) {
    toasts.push({
      id: `${idPrefix}_commit_rui_${idx++}`,
      text: 'COMMIT: RUI',
      tone: 'commit',
    });
  }

  if (effect.COMMIT_Hana) {
    toasts.push({
      id: `${idPrefix}_commit_hana_${idx++}`,
      text: 'COMMIT: HANA',
      tone: 'commit',
    });
  }

  if (effect.doublePromise) {
    toasts.push({
      id: `${idPrefix}_dp_${idx++}`,
      text: 'JANJI GANDA AKTIF',
      tone: 'danger',
    });
  }

  return toasts;
}

export function isVoAllowedForSpeaker(speaker: VNDialogueLine['speaker']): boolean {
  return speaker === 'RUI' || speaker === 'HANA';
}

export function getLineIndexById(
  script: VNDialogueLine[],
  lineId: string | undefined
): number {
  if (!lineId) return -1;
  return script.findIndex((line) => line.id === lineId);
}

/**
 * Resolves the index Skip should jump to:
 * stops at the next choice beat if one exists ahead along the current path,
 * or returns the final reachable line index when no choice remains.
 */
export function findSkipTargetIndex(
  script: VNDialogueLine[],
  currentIndex: number
): number {
  if (script.length === 0) return 0;
  let index = Math.max(0, Math.min(currentIndex, script.length - 1));
  const visited = new Set<number>();

  while (index >= 0 && index < script.length && !visited.has(index)) {
    visited.add(index);
    const line = script[index];

    if (line.choices && line.choices.length > 0) {
      return index;
    }

    if (line.endScene) {
      return index;
    }

    if (line.nextLineId) {
      const nextIdx = getLineIndexById(script, line.nextLineId);
      if (nextIdx >= 0) {
        index = nextIdx;
        continue;
      }
      return index;
    }

    if (index + 1 >= script.length) {
      return index;
    }
    index += 1;
  }

  return Math.max(0, Math.min(index, script.length - 1));
}

export function canAutoAdvance(params: {
  autoEnabled: boolean;
  isTyping: boolean;
  isVoPlaying: boolean;
  hasChoices: boolean;
  modalOpen: boolean;
}): boolean {
  return (
    params.autoEnabled &&
    !params.isTyping &&
    !params.isVoPlaying &&
    !params.hasChoices &&
    !params.modalOpen
  );
}

export function clampVolume(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, Math.round(value * 100) / 100));
}

export interface DialogueSegment {
  text: string;
  italic: boolean;
}

/**
 * Splits markdown-style `*italic*` stage directions into typed segments
 * so source dialogue strings remain 100% verbatim in data files.
 */
export function parseDialogueSegments(input: string): DialogueSegment[] {
  const segments: DialogueSegment[] = [];
  const pattern = /\*([^*]+)\*/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null = pattern.exec(input);

  while (match !== null) {
    if (match.index > lastIndex) {
      segments.push({
        text: input.slice(lastIndex, match.index),
        italic: false,
      });
    }
    segments.push({
      text: match[1],
      italic: true,
    });
    lastIndex = match.index + match[0].length;
    match = pattern.exec(input);
  }

  if (lastIndex < input.length) {
    segments.push({
      text: input.slice(lastIndex),
      italic: false,
    });
  }

  return segments.length > 0 ? segments : [{ text: input, italic: false }];
}
