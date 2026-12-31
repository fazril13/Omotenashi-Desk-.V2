import { useMemo, useState } from 'react';
import { ArrowLeft, Award } from 'lucide-react';
import type { EndingId, GameState } from '../types/game';
import type { AudioSettings, RouteEffectDelta } from '../types/vn';
import { buildFullEndingScene, evaluateEndingRoute } from '../data/storyData';
import { ID_TEXT } from '../i18n/id';
import { AssetLoader } from './AssetLoader';
import { VisualNovelScene } from './VisualNovelScene';

interface EndingSceneProps {
  state: GameState;
  audioSettings: AudioSettings;
  onUpdateAudioSettings: (partial: Partial<AudioSettings>) => void;
  onApplyRouteDelta: (delta: RouteEffectDelta) => void;
  onUnlockCG: (filename: string) => void;
  onUnlockEnding: (endingId: EndingId) => void;
  onBackToTitle: () => void;
}

export function EndingScene({
  state,
  audioSettings,
  onUpdateAudioSettings,
  onApplyRouteDelta,
  onUnlockCG,
  onUnlockEnding,
  onBackToTitle,
}: EndingSceneProps) {
  const endingId: EndingId =
    state.activeEnding ?? evaluateEndingRoute(state);
  const endingScene = useMemo(
    () => buildFullEndingScene(endingId),
    [endingId]
  );
  const [completed, setCompleted] = useState(false);

  const endingLabel = ID_TEXT.endings.labels[endingId];
  const endingDesc = ID_TEXT.endings.descriptions[endingId];
  const finalCg =
    endingScene.lines[endingScene.lines.length - 1]?.cg ?? `${endingId}.png`;

  if (!completed) {
    return (
      <VisualNovelScene
        state={state}
        audioSettings={audioSettings}
        onUpdateAudioSettings={onUpdateAudioSettings}
        onApplyRouteDelta={onApplyRouteDelta}
        onUnlockCG={onUnlockCG}
        onAdvance={() => {
          onUnlockEnding(endingId);
          setCompleted(true);
        }}
        onBackToTitle={onBackToTitle}
        sceneOverride={endingScene}
        metaLabel={endingScene.endingSubtitle}
        finishButtonLabel={ID_TEXT.ending.finishEnding}
        hideStatsRow
      />
    );
  }

  return (
    <main className="flex min-h-screen w-full flex-col bg-[#161210] text-[#F3ECE1]">
      <header className="flex items-center justify-between gap-4 border-b border-[#342A23] px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-3 text-xs sm:text-sm">
          <span className="font-mono font-medium tabular-nums text-[#C89E5C] whitespace-nowrap">
            {ID_TEXT.modals.dayLabel(12)}
          </span>
          <span aria-hidden="true" className="text-[#5C4E42]">
            ·
          </span>
          <span className="truncate font-medium text-[#F3ECE1]">
            {endingScene.title}
          </span>
        </div>

        <button
          type="button"
          onClick={onBackToTitle}
          className="flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-md border border-[#3C3128] px-3 py-1.5 text-xs font-medium text-[#D7CBB9] transition-colors hover:border-[#C89E5C] hover:text-[#F3ECE1] whitespace-nowrap cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {ID_TEXT.app.backToTitle}
        </button>
      </header>

      <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center gap-5 px-4 py-6 sm:px-6">
        <AssetLoader
          filename={finalCg}
          alt={endingLabel}
          aspectRatio="16:9"
          resolutionLabel="1920×1080"
          className="rounded-lg shadow-xl"
        />

        <section className="flex flex-col gap-3 rounded-lg border border-[#3C3128] bg-[#211B17] p-5 sm:p-6">
          <div className="flex items-center gap-2 text-xs font-medium text-[#C89E5C]">
            <Award aria-hidden="true" className="h-4 w-4" />
            <span>{ID_TEXT.ending.badgeUnlocked}</span>
          </div>

          <h1 className="font-display text-3xl font-semibold tracking-tight text-[#FAF4EB]">
            {endingLabel}
          </h1>

          <p className="font-mono text-xs tracking-wide text-[#B8AB9B]">
            {endingScene.endingSubtitle}
          </p>

          <p className="max-w-[60ch] text-sm leading-relaxed text-[#D7CBB9]">
            {endingDesc}
          </p>

          <div className="flex flex-col gap-3 border-t border-[#342A23] pt-4 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-xs text-[#A89B8B]">
              {ID_TEXT.ending.subtitle}
            </span>
            <button
              type="button"
              onClick={onBackToTitle}
              className="flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-[#C89E5C] px-5 py-2.5 text-sm font-semibold text-[#17120E] transition-colors hover:bg-[#D8B070] whitespace-nowrap cursor-pointer"
            >
              {ID_TEXT.ending.returnTitle}
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
