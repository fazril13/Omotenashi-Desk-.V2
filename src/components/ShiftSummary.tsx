import { ArrowLeft, ArrowRight, Award } from 'lucide-react';
import type { GameState } from '../types/game';
import { getDailyFlow } from '../store/gameLogic';
import { getHotelBadgeForRating } from '../utils/pmsEngine';
import { ID_TEXT } from '../i18n/id';

interface ShiftSummaryProps {
  state: GameState;
  onContinue: () => void;
  onBackToTitle: () => void;
}

export function ShiftSummary({
  state,
  onContinue,
  onBackToTitle,
}: ShiftSummaryProps) {
  const breakdown = state.shiftBreakdowns[state.currentDay];
  const rating = breakdown?.rating ?? state.shiftRatings[state.currentDay] ?? 'A';
  const fallbackBadge = getHotelBadgeForRating(rating);
  const badgeTitle = breakdown?.badgeTitle ?? fallbackBadge.title;
  const badgeNote = breakdown?.badgeNote ?? fallbackBadge.note;

  const flow = getDailyFlow(state.currentDay);
  const goesToStoryNext = flow === 'pms_summary_story';

  const pillars = breakdown
    ? [breakdown.sopRoom, breakdown.idFolio, breakdown.complaint]
    : [];

  return (
    <main className="flex min-h-screen w-full flex-col bg-[#161210] text-[#F3ECE1]">
      <header className="flex items-center justify-between gap-4 border-b border-[#342A23] px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-3 text-xs sm:text-sm">
          <span className="font-mono font-medium tabular-nums text-[#C89E5C] whitespace-nowrap">
            {ID_TEXT.modals.dayLabel(state.currentDay)}
          </span>
          <span aria-hidden="true" className="text-[#5C4E42]">
            ·
          </span>
          <span className="truncate font-medium text-[#F3ECE1]">
            {ID_TEXT.summary.sectionTitle}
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

      <div className="mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center px-4 py-8 sm:px-6">
        <section className="flex w-full flex-col items-center gap-5 rounded-lg border border-[#3C3128] bg-[#211B17] p-6 text-center sm:p-8">
          <p className="text-xs font-medium text-[#B8AB9B]">
            {ID_TEXT.summary.ratingLabel} · {ID_TEXT.modals.dayLabel(state.currentDay)}
          </p>

          <div
            aria-label={`${ID_TEXT.summary.ratingLabel} ${rating}`}
            className="flex h-24 w-24 items-center justify-center rounded-full border border-[#C89E5C]/70 bg-[#1B1512]"
          >
            <span className="font-display text-6xl font-semibold leading-none tabular-nums text-[#C89E5C]">
              {rating}
            </span>
          </div>

          <div className="flex flex-col items-center gap-1">
            <div className="flex items-center gap-1.5 text-sm font-semibold text-[#FAF4EB]">
              <Award aria-hidden="true" className="h-4 w-4 text-[#C89E5C]" />
              <span>{badgeTitle}</span>
            </div>
            <p className="max-w-[38ch] text-xs leading-relaxed text-[#C9BCAC]">
              {badgeNote}
            </p>
            {breakdown && (
              <p className="mt-1 font-mono text-xs tabular-nums text-[#D8B982]">
                {ID_TEXT.summary.scoreLabel}: {breakdown.totalScore}/100 ·{' '}
                {ID_TEXT.summary.guestsServed(
                  breakdown.optimalCount,
                  breakdown.guestsServed
                )}
              </p>
            )}
          </div>

          {pillars.length > 0 && (
            <div className="flex w-full flex-col gap-3 border-t border-[#342A23] pt-4 text-left">
              {pillars.map((pillar) => (
                <div key={pillar.label} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#E4D9CB]">{pillar.label}</span>
                    <span className="font-mono tabular-nums text-[#C89E5C]">
                      {pillar.max > 0 ? `${pillar.percent}%` : '—'}
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#161210]">
                    <div
                      className={`h-full transition-all duration-300 ${
                        pillar.max > 0 ? 'bg-[#C89E5C]' : 'bg-transparent'
                      }`}
                      style={{
                        width: `${pillar.max > 0 ? pillar.percent : 0}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          <p className="max-w-[40ch] border-t border-[#342A23] pt-4 text-xs leading-relaxed text-[#A89B8B]">
            {ID_TEXT.summary.ratingNote}
          </p>

          <button
            type="button"
            onClick={onContinue}
            className="mt-1 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md bg-[#C89E5C] px-6 py-2.5 text-sm font-semibold text-[#17120E] transition-colors hover:bg-[#D8B070] whitespace-nowrap cursor-pointer"
          >
            {goesToStoryNext
              ? ID_TEXT.summary.nextStory
              : ID_TEXT.summary.nextDay}
            <ArrowRight className="h-4 w-4" />
          </button>
        </section>
      </div>
    </main>
  );
}
