import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  FastForward,
  History,
  Play,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { GameState } from '../types/game';
import type {
  AudioSettings,
  DayStoryScene,
  RouteEffectDelta,
  SpeakerId,
  ToastMessage,
  VNChoiceOption,
  VNLogEntry,
} from '../types/vn';
import { getDailyFlow } from '../store/gameLogic';
import { getDayStoryScene } from '../data/storyData';
import { getAudioAssetPath } from '../data/assets';
import {
  AUTO_ADVANCE_DELAY_MS,
  TOAST_DURATION_MS,
  TYPEWRITER_INTERVAL_MS,
  buildToastsFromEffect,
  canAutoAdvance,
  findSkipTargetIndex,
  getLineIndexById,
  isVoAllowedForSpeaker,
  parseDialogueSegments,
} from '../utils/vnEngine';
import { ID_TEXT } from '../i18n/id';
import { AssetLoader } from './AssetLoader';
import { HotelModal } from './HotelModal';
import { ToastNotification } from './ToastNotification';

interface VisualNovelSceneProps {
  state: GameState;
  audioSettings: AudioSettings;
  onUpdateAudioSettings: (partial: Partial<AudioSettings>) => void;
  onApplyRouteDelta: (delta: RouteEffectDelta) => void;
  onUnlockCG: (filename: string) => void;
  onAdvance: () => void;
  onBackToTitle: () => void;
  /** Optional custom scene (used to play Ending 1–4 routes cleanly inside VN engine) */
  sceneOverride?: DayStoryScene;
  /** Optional custom header label replacing the daily flow summary */
  metaLabel?: string;
  /** Optional label for the button displayed on the final line */
  finishButtonLabel?: string;
  /** Hide bond/red-flag footer counters (e.g. during cinematic ending playback) */
  hideStatsRow?: boolean;
}

const SPEAKER_COLOR_MAP: Record<SpeakerId, string> = {
  RUI: 'text-[#89BEB9]',
  HANA: 'text-[#D8B070]',
  KAMU: 'text-[#F3ECE1]',
  SUARA_HATI: 'text-[#B8AB9B]',
  NARATOR: 'text-[#B8AB9B]',
};

export function VisualNovelScene({
  state,
  audioSettings,
  onUpdateAudioSettings,
  onApplyRouteDelta,
  onUnlockCG,
  onAdvance,
  onBackToTitle,
  sceneOverride,
  metaLabel,
  finishButtonLabel,
  hideStatsRow = false,
}: VisualNovelSceneProps) {
  const flow = getDailyFlow(state.currentDay);
  const isStoryAfterSummary = !sceneOverride && flow === 'pms_summary_story';
  const sceneBondVars = state.daySnapshots[state.currentDay] ?? state;
  const computedScene = useMemo(
    () =>
      getDayStoryScene(state.currentDay, {
        BOND_Rui: sceneBondVars.BOND_Rui,
        BOND_Hana: sceneBondVars.BOND_Hana,
      }),
    [state.currentDay, sceneBondVars.BOND_Rui, sceneBondVars.BOND_Hana]
  );
  const scene = sceneOverride ?? computedScene;
  const script = scene.lines;

  const [lineIndex, setLineIndex] = useState(0);
  const [visibleChars, setVisibleChars] = useState(0);
  const [isVoPlaying, setIsVoPlaying] = useState(false);
  const [autoEnabled, setAutoEnabled] = useState(false);
  const [logOpen, setLogOpen] = useState(false);
  const [audioOpen, setAudioOpen] = useState(false);
  const [logEntries, setLogEntries] = useState<VNLogEntry[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const voAudioRef = useRef<HTMLAudioElement | null>(null);
  const audioPopoverRef = useRef<HTMLDivElement | null>(null);
  const toastCounterRef = useRef(0);
  const toastTimersRef = useRef<number[]>([]);
  const skipRevealFullRef = useRef(false);
  const autoTimerRef = useRef<number | null>(null);

  const currentLine = script[lineIndex] ?? script[0];
  const currentCg = currentLine?.cg ?? 'day01_b1a.png';
  const hasChoices = Boolean(currentLine?.choices && currentLine.choices.length > 0);
  const isFinalLine = Boolean(currentLine?.endScene || lineIndex >= script.length - 1);
  const fullText = currentLine?.text ?? '';
  const isTyping = visibleChars < fullText.length;
  const displayedText = fullText.slice(0, visibleChars);
  const isNarrationStyle =
    currentLine?.speaker === 'NARATOR' || currentLine?.speaker === 'SUARA_HATI';
  const isInnerThought = currentLine?.speaker === 'SUARA_HATI';
  const anyModalOpen = logOpen || audioOpen;

  const stopVo = useCallback(() => {
    if (voAudioRef.current) {
      voAudioRef.current.onended = null;
      voAudioRef.current.onerror = null;
      voAudioRef.current.onabort = null;
      try {
        voAudioRef.current.pause();
        voAudioRef.current.currentTime = 0;
        voAudioRef.current.removeAttribute('src');
        voAudioRef.current.load();
      } catch {
        // Ignore media teardown errors silently
      }
      voAudioRef.current = null;
    }
    setIsVoPlaying(false);
  }, []);

  const clearAutoTimer = useCallback(() => {
    if (autoTimerRef.current !== null) {
      window.clearTimeout(autoTimerRef.current);
      autoTimerRef.current = null;
    }
  }, []);

  const pushToasts = useCallback((effect: RouteEffectDelta | undefined) => {
    if (!effect) return;
    toastCounterRef.current += 1;
    const nextToasts = buildToastsFromEffect(
      effect,
      `vn_${toastCounterRef.current}`
    );
    if (nextToasts.length === 0) return;

    setToasts((prev) => [...prev, ...nextToasts]);
    const ids = new Set(nextToasts.map((t) => t.id));
    const timerId = window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => !ids.has(item.id)));
      toastTimersRef.current = toastTimersRef.current.filter((id) => id !== timerId);
    }, TOAST_DURATION_MS);
    toastTimersRef.current.push(timerId);
  }, []);

  const appendLogEntry = useCallback(
    (entry: VNLogEntry) => {
      setLogEntries((prev) => {
        if (prev.some((existing) => existing.id === entry.id)) return prev;
        return [...prev, entry];
      });
    },
    []
  );

  // Reset scene cleanly when day or scene changes
  useEffect(() => {
    stopVo();
    clearAutoTimer();
    setLineIndex(0);
    setVisibleChars(0);
    setAutoEnabled(false);
    setLogOpen(false);
    setAudioOpen(false);
    setLogEntries([]);
    skipRevealFullRef.current = false;
  }, [state.currentDay, scene.title, stopVo, clearAutoTimer]);

  // Cleanup timers and audio on unmount
  useEffect(() => {
    return () => {
      stopVo();
      clearAutoTimer();
      toastTimersRef.current.forEach((id) => window.clearTimeout(id));
      toastTimersRef.current = [];
    };
  }, [stopVo, clearAutoTimer]);

  // Close audio popover on outside click or Escape
  useEffect(() => {
    if (!audioOpen) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (
        audioPopoverRef.current &&
        !audioPopoverRef.current.contains(event.target as Node)
      ) {
        setAudioOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setAudioOpen(false);
      }
    };
    window.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [audioOpen]);

  // Auto-unlock every CG shown in the scene into permanent Gallery
  useEffect(() => {
    if (currentCg) {
      onUnlockCG(currentCg);
    }
  }, [currentCg, onUnlockCG]);

  // Record each reached line into Log
  useEffect(() => {
    if (!currentLine) return;
    appendLogEntry({
      id: currentLine.id,
      speaker: currentLine.speaker,
      text: currentLine.text,
    });
  }, [currentLine, appendLogEntry]);

  // Typewriter reveal for active line
  useEffect(() => {
    if (!currentLine) return;
    if (skipRevealFullRef.current) {
      skipRevealFullRef.current = false;
      setVisibleChars(currentLine.text.length);
      return;
    }

    setVisibleChars(0);
    let count = 0;
    const timer = window.setInterval(() => {
      count += 1;
      setVisibleChars(count);
      if (count >= currentLine.text.length) {
        window.clearInterval(timer);
      }
    }, TYPEWRITER_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [currentLine]);

  // Synchronize VO playback (.mp3) for RUI and HANA only; fail silently if file is missing
  useEffect(() => {
    stopVo();
    if (!currentLine?.vo || !isVoAllowedForSpeaker(currentLine.speaker)) {
      return;
    }

    let cancelled = false;
    const audio = new Audio();
    audio.preload = 'auto';
    audio.volume = audioSettings.voVolume;
    audio.src = getAudioAssetPath(currentLine.vo);
    voAudioRef.current = audio;

    const finishVo = () => {
      if (!cancelled) {
        setIsVoPlaying(false);
      }
    };

    audio.onended = finishVo;
    audio.onerror = finishVo;
    audio.onabort = finishVo;

    setIsVoPlaying(true);
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        finishVo();
      });
    }

    return () => {
      cancelled = true;
      audio.onended = null;
      audio.onerror = null;
      audio.onabort = null;
      try {
        audio.pause();
        audio.removeAttribute('src');
        audio.load();
      } catch {
        // Ignore teardown failures silently
      }
      if (voAudioRef.current === audio) {
        voAudioRef.current = null;
      }
    };
    // Intentionally exclude voVolume so adjusting slider updates volume in-place without restarting VO
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentLine?.id, currentLine?.vo, currentLine?.speaker, stopVo]);

  // Live volume adjustment without restarting active VO
  useEffect(() => {
    if (voAudioRef.current) {
      voAudioRef.current.volume = audioSettings.voVolume;
    }
  }, [audioSettings.voVolume]);

  const advanceDialogue = useCallback(() => {
    clearAutoTimer();
    stopVo();

    if (!currentLine || hasChoices) {
      return;
    }

    if (isFinalLine) {
      setAutoEnabled(false);
      onAdvance();
      return;
    }

    if (currentLine.nextLineId) {
      const nextIdx = getLineIndexById(script, currentLine.nextLineId);
      if (nextIdx >= 0) {
        setLineIndex(nextIdx);
        return;
      }
    }

    setLineIndex((prev) => Math.min(script.length - 1, prev + 1));
  }, [clearAutoTimer, currentLine, hasChoices, isFinalLine, onAdvance, script, stopVo]);

  const handleSelectChoice = useCallback(
    (choice: VNChoiceOption) => {
      clearAutoTimer();
      stopVo();

      setLogEntries((prev) =>
        prev.map((entry) =>
          entry.id === currentLine.id
            ? {
                ...entry,
                choiceTaken: {
                  key: choice.key,
                  text: choice.text,
                },
              }
            : entry
        )
      );

      onApplyRouteDelta(choice.effect);
      pushToasts(choice.effect);

      if (choice.nextLineId) {
        const nextIdx = getLineIndexById(script, choice.nextLineId);
        if (nextIdx >= 0) {
          setLineIndex(nextIdx);
          return;
        }
      }

      if (isFinalLine) {
        onAdvance();
      } else {
        setLineIndex((prev) => Math.min(script.length - 1, prev + 1));
      }
    },
    [
      clearAutoTimer,
      currentLine.id,
      isFinalLine,
      onAdvance,
      onApplyRouteDelta,
      pushToasts,
      script,
      stopVo,
    ]
  );

  const handleSkip = useCallback(() => {
    clearAutoTimer();
    stopVo();
    setAutoEnabled(false);

    const targetIndex = findSkipTargetIndex(script, lineIndex);
    if (targetIndex <= lineIndex) {
      setVisibleChars(fullText.length);
      return;
    }

    // Record skipped lines into Log and unlock any CGs encountered along the path
    let cursor = lineIndex;
    const visited = new Set<number>();
    while (cursor !== targetIndex && !visited.has(cursor) && cursor < script.length) {
      visited.add(cursor);
      const line = script[cursor];
      if (line.cg) onUnlockCG(line.cg);
      appendLogEntry({
        id: line.id,
        speaker: line.speaker,
        text: line.text,
      });

      if (line.nextLineId) {
        const nextIdx = getLineIndexById(script, line.nextLineId);
        if (nextIdx >= 0) {
          cursor = nextIdx;
          continue;
        }
      }
      cursor += 1;
    }

    const targetLine = script[targetIndex];
    if (targetLine?.cg) {
      onUnlockCG(targetLine.cg);
    }

    skipRevealFullRef.current = true;
    setLineIndex(targetIndex);
  }, [appendLogEntry, clearAutoTimer, fullText.length, lineIndex, onUnlockCG, script, stopVo]);

  // Auto-play waits strictly until BOTH typewriter AND VO finish
  useEffect(() => {
    clearAutoTimer();
    const ready = canAutoAdvance({
      autoEnabled,
      isTyping,
      isVoPlaying,
      hasChoices,
      modalOpen: anyModalOpen,
    });
    if (!ready || isFinalLine) {
      return;
    }

    autoTimerRef.current = window.setTimeout(() => {
      advanceDialogue();
    }, AUTO_ADVANCE_DELAY_MS);

    return clearAutoTimer;
  }, [
    autoEnabled,
    isTyping,
    isVoPlaying,
    hasChoices,
    anyModalOpen,
    isFinalLine,
    clearAutoTimer,
    advanceDialogue,
  ]);

  // Keyboard advance (Space / Enter) matching first-click behavior
  useEffect(() => {
    if (anyModalOpen || hasChoices) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && ['BUTTON', 'INPUT', 'TEXTAREA', 'A'].includes(target.tagName)) {
        return;
      }
      if (event.key === ' ' || event.key === 'Enter') {
        event.preventDefault();
        advanceDialogue();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [advanceDialogue, anyModalOpen, hasChoices]);

  const renderFormattedText = (raw: string) =>
    parseDialogueSegments(raw).map((segment, idx) =>
      segment.italic ? (
        <em key={idx} className="italic text-[#C8B9A6]">
          {segment.text}
        </em>
      ) : (
        <span key={idx}>{segment.text}</span>
      )
    );

  const speakerLabel = ID_TEXT.story.speakers[currentLine.speaker];
  const canSkip = !hasChoices && !isFinalLine;

  return (
    <main className="relative flex min-h-screen w-full flex-col bg-[#161210] text-[#F3ECE1]">
      {/* Compact top navigation + VN utility controls */}
      <header className="relative z-30 flex flex-wrap items-center justify-between gap-2 border-b border-[#342A23] px-4 py-2.5 sm:flex-nowrap sm:gap-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5 text-xs sm:text-sm">
          <span className="font-mono font-medium tabular-nums text-[#C89E5C] whitespace-nowrap">
            {ID_TEXT.modals.dayLabel(state.currentDay)}
          </span>
          <span aria-hidden="true" className="text-[#5C4E42]">
            ·
          </span>
          <span className="truncate font-medium text-[#F3ECE1]">
            {scene.title}
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            aria-pressed={autoEnabled}
            onClick={() => setAutoEnabled((prev) => !prev)}
            className={`flex min-h-[36px] items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              autoEnabled
                ? 'border-[#C89E5C] bg-[#C89E5C]/18 text-[#F5D69E]'
                : 'border-[#3C3128] text-[#D7CBB9] hover:border-[#C89E5C]/70 hover:text-[#F3ECE1]'
            }`}
          >
            {autoEnabled ? (
              <Square className="h-3 w-3 fill-current" />
            ) : (
              <Play className="h-3 w-3" />
            )}
            <span>{ID_TEXT.story.controls.auto}</span>
          </button>

          <button
            type="button"
            disabled={!canSkip}
            onClick={handleSkip}
            className={`flex min-h-[36px] items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              canSkip
                ? 'border-[#3C3128] text-[#D7CBB9] hover:border-[#C89E5C]/70 hover:text-[#F3ECE1] cursor-pointer'
                : 'border-[#2D251F] text-[#6F6357] cursor-not-allowed'
            }`}
          >
            <FastForward className="h-3.5 w-3.5" />
            <span>{ID_TEXT.story.controls.skip}</span>
          </button>

          <button
            type="button"
            onClick={() => setLogOpen(true)}
            className="flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#3C3128] px-2.5 py-1.5 text-xs font-medium text-[#D7CBB9] transition-colors hover:border-[#C89E5C]/70 hover:text-[#F3ECE1] whitespace-nowrap cursor-pointer"
          >
            <History className="h-3.5 w-3.5" />
            <span>{ID_TEXT.story.controls.log}</span>
          </button>

          <div ref={audioPopoverRef} className="relative">
            <button
              type="button"
              aria-expanded={audioOpen}
              onClick={() => setAudioOpen((prev) => !prev)}
              className={`flex min-h-[36px] items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                audioOpen
                  ? 'border-[#C89E5C] bg-[#2B231D] text-[#F3ECE1]'
                  : 'border-[#3C3128] text-[#D7CBB9] hover:border-[#C89E5C]/70 hover:text-[#F3ECE1]'
              }`}
            >
              {audioSettings.voVolume === 0 && audioSettings.bgmVolume === 0 ? (
                <VolumeX className="h-3.5 w-3.5 text-[#A89B8B]" />
              ) : (
                <Volume2 className="h-3.5 w-3.5" />
              )}
              <span>{ID_TEXT.story.controls.audio}</span>
            </button>

            {audioOpen && (
              <div
                role="dialog"
                aria-label={ID_TEXT.story.controls.audio}
                className="absolute right-0 top-[calc(100%+8px)] z-40 flex w-60 flex-col gap-4 rounded-lg border border-[#45382E] bg-[#211B17] p-4 shadow-2xl"
              >
                <label className="flex flex-col gap-1.5 text-xs">
                  <span className="flex items-center justify-between text-[#E6DBCC]">
                    <span>{ID_TEXT.story.controls.bgmVolume}</span>
                    <span className="font-mono tabular-nums text-[#C89E5C]">
                      {Math.round(audioSettings.bgmVolume * 100)}%
                    </span>
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={Math.round(audioSettings.bgmVolume * 100)}
                    onChange={(event) =>
                      onUpdateAudioSettings({
                        bgmVolume: Number(event.target.value) / 100,
                      })
                    }
                    className="h-1.5 w-full cursor-pointer accent-[#C89E5C]"
                  />
                </label>

                <label className="flex flex-col gap-1.5 text-xs">
                  <span className="flex items-center justify-between text-[#E6DBCC]">
                    <span>{ID_TEXT.story.controls.voVolume}</span>
                    <span className="font-mono tabular-nums text-[#C89E5C]">
                      {Math.round(audioSettings.voVolume * 100)}%
                    </span>
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={Math.round(audioSettings.voVolume * 100)}
                    onChange={(event) =>
                      onUpdateAudioSettings({
                        voVolume: Number(event.target.value) / 100,
                      })
                    }
                    className="h-1.5 w-full cursor-pointer accent-[#C89E5C]"
                  />
                </label>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              stopVo();
              onBackToTitle();
            }}
            aria-label={ID_TEXT.app.backToTitle}
            className="flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-md border border-[#3C3128] px-2.5 py-1.5 text-xs font-medium text-[#D7CBB9] transition-colors hover:border-[#C89E5C] hover:text-[#F3ECE1] whitespace-nowrap cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden md:inline">{ID_TEXT.app.backToTitle}</span>
          </button>
        </div>
      </header>

      {/* Toast Notifications for bond / red flag / commit changes */}
      <ToastNotification toasts={toasts} />

      {/* Main CG Stage + Bottom Dialogue Box */}
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center gap-4 px-4 py-4 sm:px-6 sm:py-5">
        <div className="relative w-full">
          <AssetLoader
            filename={currentCg}
            alt={`${ID_TEXT.modals.dayLabel(state.currentDay)} — ${currentCg}`}
            aspectRatio="16:9"
            resolutionLabel="1920×1080"
            className="rounded-lg shadow-xl"
          />

          {/* Branching Choice Overlay [A], [B], [C] */}
          {hasChoices && currentLine.choices && (
            <div
              role="group"
              aria-label={ID_TEXT.story.controls.choicePrompt}
              className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#120E0C]/68 px-4 py-4 backdrop-blur-[1px] sm:px-8"
            >
              <div className="flex w-full max-w-xl flex-col gap-2.5">
                <p className="mb-1 text-center text-xs font-medium text-[#D8B982]">
                  {ID_TEXT.story.controls.choicePrompt}
                </p>
                {currentLine.choices.map((choice) => (
                  <button
                    key={choice.key}
                    type="button"
                    onClick={() => handleSelectChoice(choice)}
                    className="flex min-h-[46px] w-full items-center gap-3 rounded-md border border-[#5A493B] bg-[#211B17]/95 px-4 py-2.5 text-left text-sm font-medium text-[#F5EFE6] transition-colors hover:border-[#C89E5C] hover:bg-[#2C241D] cursor-pointer"
                  >
                    <span className="font-mono text-xs font-semibold text-[#C89E5C] shrink-0">
                      [{choice.key}]
                    </span>
                    <span className="leading-snug">{choice.text}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Dialogue Box — Click anywhere inside to stop VO & advance */}
        <section
          aria-label={speakerLabel}
          className="relative flex flex-col gap-3 rounded-lg border border-[#3C3128] bg-[#211B17] p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2.5">
              <span
                className={`font-semibold tracking-wide ${SPEAKER_COLOR_MAP[currentLine.speaker]}`}
              >
                {speakerLabel}
              </span>
              {currentLine.vo && isVoAllowedForSpeaker(currentLine.speaker) && (
                <span className="font-mono text-[11px] text-[#9E8F7F]">
                  {currentLine.vo}
                </span>
              )}
            </div>

            <span className="font-mono tabular-nums text-[#A89B8B]">
              {metaLabel
                ? currentLine.beatId
                  ? currentLine.beatId
                  : metaLabel
                : currentLine.beatId
                ? `${currentLine.beatId} · ${ID_TEXT.modals.dayFlowShort[flow]}`
                : ID_TEXT.modals.dayFlowShort[flow]}
            </span>
          </div>

          {hasChoices ? (
            <div className="min-h-[60px] text-sm leading-relaxed text-[#F3ECE1] sm:min-h-[68px] sm:text-base">
              <p>{renderFormattedText(displayedText)}</p>
            </div>
          ) : (
            <button
              type="button"
              onClick={advanceDialogue}
              data-testid="dialogue-advance"
              className="group flex min-h-[68px] w-full flex-col justify-between gap-2 text-left cursor-pointer focus-visible:outline-offset-4"
            >
              <p
                className={`max-w-[70ch] text-sm leading-relaxed sm:text-base ${
                  isInnerThought
                    ? 'italic text-[#DDD1C1]'
                    : isNarrationStyle
                    ? 'text-[#E3D8C8]'
                    : 'text-[#FAF4EB]'
                }`}
              >
                {renderFormattedText(displayedText)}
              </p>

              <span className="self-end text-[11px] text-[#A89B8B] transition-colors group-hover:text-[#D8B070]">
                {isFinalLine ? null : (
                  <span className="inline-flex items-center gap-1">
                    {ID_TEXT.story.controls.nextHint}
                    <ChevronRight className="h-3.5 w-3.5" />
                  </span>
                )}
              </span>
            </button>
          )}

          {isStoryAfterSummary && (
            <p className="text-xs text-[#B8AB9B]">
              {ID_TEXT.story.afterSummaryNote}
            </p>
          )}

          <div
            className={`flex flex-col gap-3 border-t border-[#342A23] pt-3 sm:flex-row sm:items-center ${
              hideStatsRow ? 'sm:justify-end' : 'sm:justify-between'
            }`}
          >
            {!hideStatsRow && (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] tabular-nums text-[#A89B8B]">
                <span>
                  {ID_TEXT.stats.bondRui}: {state.BOND_Rui}
                </span>
                <span>
                  {ID_TEXT.stats.bondHana}: {state.BOND_Hana}
                </span>
                <span>
                  {ID_TEXT.stats.redFlag}: {state.RED_FLAG}
                </span>
              </div>
            )}

            {isFinalLine ? (
              <button
                type="button"
                onClick={() => {
                  stopVo();
                  onAdvance();
                }}
                className="flex min-h-[42px] items-center justify-center gap-2 rounded-md bg-[#C89E5C] px-5 py-2 text-sm font-semibold text-[#17120E] transition-colors hover:bg-[#D8B070] whitespace-nowrap cursor-pointer"
              >
                {finishButtonLabel
                  ? finishButtonLabel
                  : isStoryAfterSummary
                  ? ID_TEXT.story.proceedToNextDay
                  : ID_TEXT.story.proceedToPms}
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <span className="font-mono text-[11px] tabular-nums text-[#8C7E70]">
                {autoEnabled
                  ? isVoPlaying
                    ? 'Auto · Menunggu VO'
                    : isTyping
                    ? 'Auto · Mengetik'
                    : 'Auto · Aktif'
                  : isVoPlaying
                  ? 'VO Diputar'
                  : null}
              </span>
            )}
          </div>
        </section>
      </div>

      {/* Modal: Dialogue History Log */}
      <HotelModal
        open={logOpen}
        title={ID_TEXT.story.log.title}
        subtitle={ID_TEXT.story.log.subtitle}
        onClose={() => setLogOpen(false)}
        maxWidthClass="max-w-2xl"
      >
        {logEntries.length === 0 ? (
          <p className="py-6 text-center text-sm text-[#A89B8B]">
            {ID_TEXT.story.log.empty}
          </p>
        ) : (
          <ol className="flex flex-col divide-y divide-[#342A23]">
            {logEntries.map((entry) => {
              const entryInner = entry.speaker === 'SUARA_HATI';
              const entryNarration =
                entry.speaker === 'NARATOR' || entry.speaker === 'SUARA_HATI';
              return (
                <li key={entry.id} className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0">
                  <span
                    className={`text-xs font-semibold tracking-wide ${SPEAKER_COLOR_MAP[entry.speaker]}`}
                  >
                    {ID_TEXT.story.speakers[entry.speaker]}
                  </span>
                  <p
                    className={`text-sm leading-relaxed ${
                      entryInner
                        ? 'italic text-[#DDD1C1]'
                        : entryNarration
                        ? 'text-[#D6C9B8]'
                        : 'text-[#FAF4EB]'
                    }`}
                  >
                    {renderFormattedText(entry.text)}
                  </p>
                  {entry.choiceTaken && (
                    <p className="mt-1 text-xs font-medium text-[#C89E5C]">
                      {ID_TEXT.story.log.choicePrefix} [{entry.choiceTaken.key}]:{' '}
                      {entry.choiceTaken.text}
                    </p>
                  )}
                </li>
              );
            })}
          </ol>
        )}
      </HotelModal>
    </main>
  );
}
