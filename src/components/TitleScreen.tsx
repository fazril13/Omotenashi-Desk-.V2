import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Info,
  Lock,
  Play,
  RotateCcw,
  CalendarDays,
  Images,
  Trash2,
} from 'lucide-react';
import type { CGAssetItem, GameState } from '../types/game';
import { ENDING_ORDER } from '../data/assets';
import { FULL_GALLERY_CATALOG } from '../data/assetManifest';
import { MAX_DAY, getDailyFlow } from '../store/gameLogic';
import { ID_TEXT } from '../i18n/id';
import { AssetLoader } from './AssetLoader';
import { AssetAuditModal } from './AssetAuditModal';
import { HotelModal } from './HotelModal';

interface TitleScreenProps {
  state: GameState;
  onContinue: () => void;
  onNewGame: () => void;
  onSelectDay: (day: number) => void;
  onResetAll: () => void;
}

const TITLE_BACKDROP_SRC = '/src/assets/images/title_bg_1798708292159.jpg';

export function TitleScreen({
  state,
  onContinue,
  onNewGame,
  onSelectDay,
  onResetAll,
}: TitleScreenProps) {
  const [newGameModalOpen, setNewGameModalOpen] = useState(false);
  const [hardResetModalOpen, setHardResetModalOpen] = useState(false);
  const [daySelectOpen, setDaySelectOpen] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [auditOpen, setAuditOpen] = useState(false);
  const [galleryFilter, setGalleryFilter] = useState<'all' | 'story' | 'ending'>('all');
  const [previewCG, setPreviewCG] = useState<CGAssetItem | null>(null);
  const [bgFailed, setBgFailed] = useState(false);

  const anyModalOpen =
    newGameModalOpen ||
    hardResetModalOpen ||
    daySelectOpen ||
    galleryOpen ||
    auditOpen;

  // Title-to-Start keyboard handshake (Enter / Space) when no modal is open
  useEffect(() => {
    if (anyModalOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'BUTTON', 'A'].includes(target.tagName)) {
        return;
      }
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        if (state.hasActiveSave) {
          onContinue();
        } else {
          onNewGame();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [anyModalOpen, onContinue, onNewGame, state.hasActiveSave]);

  const unlockedCatalogItems = FULL_GALLERY_CATALOG.filter((item) =>
    state.unlockedCGs.includes(item.filename)
  );
  const unlockedCatalogCount = unlockedCatalogItems.length;

  const filteredGalleryItems = FULL_GALLERY_CATALOG.filter((item) => {
    if (galleryFilter === 'story') return item.character !== 'Ending';
    if (galleryFilter === 'ending') return item.character === 'Ending';
    return true;
  });

  const activePreviewIndex = previewCG
    ? unlockedCatalogItems.findIndex((item) => item.filename === previewCG.filename)
    : -1;

  const days = Array.from({ length: MAX_DAY }, (_, index) => index + 1);

  const handleConfirmNewGame = () => {
    setNewGameModalOpen(false);
    onNewGame();
  };

  const handleConfirmHardReset = () => {
    setHardResetModalOpen(false);
    setGalleryOpen(false);
    onResetAll();
  };

  const handlePickDay = (day: number) => {
    setDaySelectOpen(false);
    onSelectDay(day);
  };

  return (
    <main className="relative min-h-screen w-full overflow-x-hidden bg-[#161210] text-[#F3ECE1]">
      {/* Key-art backdrop */}
      {!bgFailed ? (
        <img
          src={TITLE_BACKDROP_SRC}
          alt={ID_TEXT.app.hotel}
          referrerPolicy="no-referrer"
          onError={() => setBgFailed(true)}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right md:object-center"
        />
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#231B16] via-[#181412] to-[#12161B]"
        />
      )}

      {/* Calm measured scrim for left-third negative-space typography */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#120E0C]/92 via-[#120E0C]/72 to-[#120E0C]/20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#120E0C]/85 via-transparent to-[#120E0C]/35"
      />

      {/* Main Title Stage Layout */}
      <div className="relative z-10 flex min-h-screen flex-col justify-between px-6 py-8 sm:px-10 sm:py-10 lg:px-14 lg:py-12">
        {/* Top quiet hotel line */}
        <div className="flex items-center justify-between gap-4 text-xs tracking-wide text-[#C9BCAC]">
          <span>{ID_TEXT.app.hotel}</span>
          <div className="flex items-center gap-3">
            {state.hasActiveSave && (
              <span className="font-mono tabular-nums text-[#D8B982]">
                {ID_TEXT.title.savedIndicator(state.currentDay)}
              </span>
            )}
            <button
              type="button"
              onClick={() => setAuditOpen(true)}
              aria-label={ID_TEXT.modals.assetAuditButton}
              className="flex min-h-[30px] items-center gap-1 rounded px-2 py-1 text-[11px] text-[#9E8F7F] transition-colors hover:bg-[#211B17]/80 hover:text-[#E8DDD0] cursor-pointer"
            >
              <Info aria-hidden="true" className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">
                {ID_TEXT.modals.assetAuditButton}
              </span>
            </button>
          </div>
        </div>

        {/* Focal Lockup + Compact Menu Controls */}
        <div className="my-auto flex w-full max-w-md flex-col gap-7 py-8">
          <div className="flex flex-col gap-3">
            {/* Custom Inline SVG Emblem — Hakuba Alpine Crest */}
            <svg
              aria-hidden="true"
              viewBox="0 0 120 34"
              className="h-8 w-28 text-[#C89E5C]"
              fill="none"
            >
              <line
                x1="0"
                y1="26"
                x2="42"
                y2="26"
                stroke="currentColor"
                strokeWidth="1"
                strokeOpacity="0.65"
              />
              <path
                d="M46 26 L56 10 L62 18 L68 7 L78 26"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="62" cy="3" r="1.5" fill="currentColor" />
              <line
                x1="82"
                y1="26"
                x2="120"
                y2="26"
                stroke="currentColor"
                strokeWidth="1"
                strokeOpacity="0.65"
              />
            </svg>

            <div>
              <h1
                className="font-display text-4xl font-semibold leading-[1.06] tracking-tight text-[#FAF4EB] sm:text-5xl lg:text-[3.5rem]"
                style={{ textWrap: 'balance' }}
              >
                {ID_TEXT.app.title}
              </h1>
              <p className="mt-1.5 text-sm font-medium tracking-wide text-[#C89E5C] sm:text-base">
                {ID_TEXT.app.subtitle}
              </p>
            </div>
          </div>

          {/* Primary Menu Stack */}
          <nav
            aria-label="Menu utama"
            className="flex flex-col gap-2.5 sm:max-w-[280px]"
          >
            {state.hasActiveSave && (
              <button
                type="button"
                data-start="true"
                onClick={onContinue}
                className="flex min-h-[46px] w-full items-center justify-between rounded-md bg-[#C89E5C] px-5 py-2.5 text-sm font-semibold text-[#17120E] transition-colors hover:bg-[#D8B070] whitespace-nowrap cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <Play className="h-4 w-4 fill-current" />
                  {ID_TEXT.title.continue}
                </span>
                <span className="font-mono text-xs tabular-nums opacity-80">
                  {ID_TEXT.modals.dayLabel(state.currentDay)}
                </span>
              </button>
            )}

            <button
              type="button"
              data-start={!state.hasActiveSave ? 'true' : undefined}
              onClick={() => {
                if (state.hasActiveSave) {
                  setNewGameModalOpen(true);
                } else {
                  onNewGame();
                }
              }}
              className={`flex min-h-[44px] w-full items-center justify-start gap-2.5 rounded-md px-5 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                state.hasActiveSave
                  ? 'border border-[#4B3D31] bg-[#211B17]/90 text-[#F3ECE1] hover:border-[#C89E5C] hover:bg-[#2B231D]'
                  : 'bg-[#C89E5C] text-[#17120E] hover:bg-[#D8B070]'
              }`}
            >
              <RotateCcw className="h-4 w-4" />
              {ID_TEXT.title.newGame}
            </button>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setDaySelectOpen(true)}
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-[#4B3D31] bg-[#211B17]/88 px-3 py-2 text-sm font-medium text-[#EFE6D8] transition-colors hover:border-[#C89E5C] hover:bg-[#2B231D] whitespace-nowrap cursor-pointer"
              >
                <CalendarDays className="h-4 w-4 text-[#C89E5C]" />
                {ID_TEXT.title.daySelect}
              </button>

              <button
                type="button"
                onClick={() => setGalleryOpen(true)}
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-[#4B3D31] bg-[#211B17]/88 px-3 py-2 text-sm font-medium text-[#EFE6D8] transition-colors hover:border-[#C89E5C] hover:bg-[#2B231D] whitespace-nowrap cursor-pointer"
              >
                <Images className="h-4 w-4 text-[#C89E5C]" />
                {ID_TEXT.title.gallery}
              </button>
            </div>
          </nav>
        </div>

        {/* Bottom Ending Badges Row & Quiet Control Hint */}
        <div className="flex flex-col gap-4 border-t border-[#3C3128]/80 pt-5 lg:flex-row lg:items-end lg:justify-between">
          <section aria-label={ID_TEXT.title.endingsHeading} className="w-full lg:w-auto">
            <h2 className="mb-2 text-xs font-medium text-[#B8AB9B]">
              {ID_TEXT.title.endingsHeading}
            </h2>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-3 sm:flex sm:flex-wrap sm:items-center sm:gap-x-6 sm:gap-y-2">
              {ENDING_ORDER.map((endingId) => {
                const isUnlocked = state.unlockedEndings.includes(endingId);
                return (
                  <li
                    key={endingId}
                    data-ending-id={endingId}
                    data-unlocked={isUnlocked ? 'true' : 'false'}
                    className="flex flex-col gap-0.5 text-xs sm:flex-row sm:items-center sm:gap-2 sm:text-[13px]"
                  >
                    <span
                      className={`whitespace-nowrap ${
                        isUnlocked ? 'font-medium text-[#F5EFE6]' : 'text-[#A69889]'
                      }`}
                    >
                      {ID_TEXT.endings.labels[endingId]}
                    </span>
                    <span aria-hidden="true" className="hidden text-[#5C4E42] sm:inline">
                      ·
                    </span>
                    <span
                      className={`flex items-center gap-1 whitespace-nowrap ${
                        isUnlocked ? 'text-[#C89E5C]' : 'text-[#84776A]'
                      }`}
                    >
                      {isUnlocked ? (
                        <CheckCircle2
                          aria-hidden="true"
                          className="h-3.5 w-3.5 shrink-0 text-[#C89E5C]"
                        />
                      ) : (
                        <Lock
                          aria-hidden="true"
                          className="h-3 w-3 shrink-0 text-[#7F7265]"
                        />
                      )}
                      {isUnlocked ? ID_TEXT.endings.unlocked : ID_TEXT.endings.locked}
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>

          <p className="shrink-0 text-xs text-[#A89B8B] whitespace-nowrap">
            <span className="hidden sm:inline">Enter Mulai · </span>12 Hari Operasional
          </p>
        </div>
      </div>

      {/* Modal: New Game Confirmation */}
      <HotelModal
        open={newGameModalOpen}
        title={ID_TEXT.modals.newGameTitle}
        onClose={() => setNewGameModalOpen(false)}
        maxWidthClass="max-w-md"
      >
        <div className="flex flex-col gap-4">
          <p className="text-sm leading-relaxed text-[#E4D9CB]">
            {ID_TEXT.modals.newGameBody}
          </p>
          <p className="border-t border-[#3C3128] pt-3 text-xs leading-relaxed text-[#B8AB9B]">
            {ID_TEXT.modals.newGamePermanentNote}
          </p>
          <div className="mt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setNewGameModalOpen(false)}
              className="min-h-[40px] rounded-md border border-[#3C3128] px-4 py-2 text-sm font-medium text-[#D7CBB9] transition-colors hover:border-[#6A5748] hover:text-[#F3ECE1] cursor-pointer"
            >
              {ID_TEXT.app.cancel}
            </button>
            <button
              type="button"
              onClick={handleConfirmNewGame}
              className="min-h-[40px] rounded-md bg-[#C89E5C] px-4 py-2 text-sm font-semibold text-[#17120E] transition-colors hover:bg-[#D8B070] cursor-pointer"
            >
              {ID_TEXT.modals.newGameConfirm}
            </button>
          </div>
        </div>
      </HotelModal>

      {/* Modal: Hard Reset All Permanent Data */}
      <HotelModal
        open={hardResetModalOpen}
        title={ID_TEXT.modals.hardResetTitle}
        onClose={() => setHardResetModalOpen(false)}
        maxWidthClass="max-w-md"
      >
        <div className="flex flex-col gap-4">
          <p className="text-sm leading-relaxed text-[#E4D9CB]">
            {ID_TEXT.modals.hardResetBody}
          </p>
          <div className="mt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setHardResetModalOpen(false)}
              className="min-h-[40px] rounded-md border border-[#3C3128] px-4 py-2 text-sm font-medium text-[#D7CBB9] transition-colors hover:border-[#6A5748] hover:text-[#F3ECE1] cursor-pointer"
            >
              {ID_TEXT.app.cancel}
            </button>
            <button
              type="button"
              onClick={handleConfirmHardReset}
              className="min-h-[40px] rounded-md bg-[#9F3A35] px-4 py-2 text-sm font-semibold text-[#FAF4EB] transition-colors hover:bg-[#B44640] cursor-pointer"
            >
              {ID_TEXT.modals.hardResetConfirm}
            </button>
          </div>
        </div>
      </HotelModal>

      {/* Modal: Day Select (Grid Days 1–12) */}
      <HotelModal
        open={daySelectOpen}
        title={ID_TEXT.modals.daySelectTitle}
        subtitle={ID_TEXT.modals.daySelectSubtitle}
        onClose={() => setDaySelectOpen(false)}
        maxWidthClass="max-w-3xl"
      >
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {days.map((day) => {
            const hasSnapshot = Boolean(state.daySnapshots[day]);
            const unlocked = hasSnapshot && day <= state.highestDayReached;
            const isCurrent = state.hasActiveSave && state.currentDay === day;
            const flow = getDailyFlow(day);
            const rating = state.shiftRatings[day];

            return (
              <button
                key={day}
                type="button"
                disabled={!unlocked}
                onClick={() => handlePickDay(day)}
                className={`flex min-h-[104px] flex-col justify-between rounded-md border p-3.5 text-left transition-colors ${
                  unlocked
                    ? isCurrent
                      ? 'border-[#C89E5C] bg-[#2D241C] text-[#FAF4EB] hover:bg-[#352A21] cursor-pointer'
                      : 'border-[#45382E] bg-[#1B1512] text-[#F3ECE1] hover:border-[#C89E5C] hover:bg-[#271F1A] cursor-pointer'
                    : 'border-[#2E251F] bg-[#171310] text-[#6E6256] cursor-not-allowed opacity-70'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-sm font-medium tabular-nums">
                    {ID_TEXT.modals.dayLabel(day)}
                  </span>
                  {unlocked ? (
                    <span className="flex items-center gap-1.5">
                      {rating && (
                        <span
                          aria-label={`Rating ${rating}`}
                          className="rounded border border-[#C89E5C]/50 bg-[#C89E5C]/12 px-1.5 py-0.5 font-mono text-[11px] font-semibold leading-none tabular-nums text-[#E6BF7E]"
                        >
                          {rating}
                        </span>
                      )}
                      {isCurrent && (
                        <span className="text-[11px] font-medium text-[#C89E5C]">
                          {ID_TEXT.modals.dayCurrent}
                        </span>
                      )}
                    </span>
                  ) : (
                    <Lock aria-hidden="true" className="h-3.5 w-3.5 text-[#5D5146]" />
                  )}
                </div>

                <div className="mt-3 flex flex-col gap-0.5">
                  <span className="text-[11px] leading-snug text-[#B8AB9B]">
                    {ID_TEXT.modals.dayFlowShort[flow]}
                  </span>
                  <span className="text-[11px] text-[#8E8071]">
                    {unlocked ? ID_TEXT.modals.dayReplayHint : ID_TEXT.modals.dayLocked}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </HotelModal>

      {/* Modal: Gallery CG (Full 95 CGs synced with storyData.ts) */}
      <HotelModal
        open={galleryOpen}
        title={ID_TEXT.modals.galleryTitle}
        subtitle={ID_TEXT.modals.gallerySubtitle(
          unlockedCatalogCount,
          FULL_GALLERY_CATALOG.length
        )}
        onClose={() => {
          setPreviewCG(null);
          setGalleryOpen(false);
        }}
        maxWidthClass="max-w-5xl"
      >
        {previewCG ? (
          <div className="flex flex-col gap-4">
            <AssetLoader
              filename={previewCG.filename}
              alt={previewCG.labelKey}
              aspectRatio={previewCG.aspectRatio}
              resolutionLabel={previewCG.resolution}
              className="rounded-md shadow-2xl"
            />
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <h3 className="truncate text-base font-semibold text-[#F6F0E6]">
                  {previewCG.labelKey}
                </h3>
                <p className="text-xs text-[#B8AB9B]">
                  {ID_TEXT.modals.galleryDayMeta(previewCG.day, previewCG.character)} ·{' '}
                  <span className="font-mono">{previewCG.filename}</span>
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {unlockedCatalogItems.length > 1 && activePreviewIndex >= 0 && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        const prevIdx =
                          (activePreviewIndex - 1 + unlockedCatalogItems.length) %
                          unlockedCatalogItems.length;
                        setPreviewCG(unlockedCatalogItems[prevIdx]);
                      }}
                      className="flex min-h-[40px] items-center gap-1 rounded-md border border-[#45382E] px-3 py-2 text-xs font-medium text-[#E8DDD0] transition-colors hover:border-[#C89E5C] cursor-pointer"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                      {ID_TEXT.modals.galleryPrev}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const nextIdx =
                          (activePreviewIndex + 1) % unlockedCatalogItems.length;
                        setPreviewCG(unlockedCatalogItems[nextIdx]);
                      }}
                      className="flex min-h-[40px] items-center gap-1 rounded-md border border-[#45382E] px-3 py-2 text-xs font-medium text-[#E8DDD0] transition-colors hover:border-[#C89E5C] cursor-pointer"
                    >
                      {ID_TEXT.modals.galleryNext}
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setPreviewCG(null)}
                  className="min-h-[40px] rounded-md bg-[#C89E5C] px-4 py-2 text-xs font-semibold text-[#17120E] transition-colors hover:bg-[#D8B070] cursor-pointer"
                >
                  {ID_TEXT.modals.galleryCloseViewer}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {/* Compact Filter Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#342A23] pb-3">
              <div className="flex items-center gap-1.5">
                {(
                  [
                    {
                      id: 'all',
                      label: `${ID_TEXT.modals.galleryFilters.all} (${FULL_GALLERY_CATALOG.length})`,
                    },
                    {
                      id: 'story',
                      label: `${ID_TEXT.modals.galleryFilters.story} (${
                        FULL_GALLERY_CATALOG.filter((i) => i.character !== 'Ending').length
                      })`,
                    },
                    {
                      id: 'ending',
                      label: `${ID_TEXT.modals.galleryFilters.ending} (${
                        FULL_GALLERY_CATALOG.filter((i) => i.character === 'Ending').length
                      })`,
                    },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={galleryFilter === tab.id}
                    onClick={() => setGalleryFilter(tab.id)}
                    className={`min-h-[34px] rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      galleryFilter === tab.id
                        ? 'border-[#C89E5C] bg-[#302619] text-[#F5D69E]'
                        : 'border-[#3C3128] bg-[#1B1512] text-[#C9BCAC] hover:border-[#6A5748]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <span className="font-mono text-[11px] tabular-nums text-[#A89B8B]">
                {unlockedCatalogCount}/{FULL_GALLERY_CATALOG.length}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {filteredGalleryItems.map((item) => {
                const unlocked = state.unlockedCGs.includes(item.filename);

                if (!unlocked) {
                  return (
                    <div
                      key={item.id}
                      className="flex flex-col overflow-hidden rounded-md border border-[#2F261F] bg-[#181310]"
                    >
                      <div className="flex aspect-video w-full shrink-0 flex-col items-center justify-center gap-1.5 text-[#6F6357]">
                        <Lock className="h-4 w-4" />
                        <span className="text-xs">
                          {ID_TEXT.modals.galleryLockedLabel}
                        </span>
                      </div>
                      <div className="flex min-h-[56px] flex-col justify-center gap-0.5 border-t border-[#2A221C] px-3 py-2.5 text-[#85786B]">
                        <span className="truncate text-xs font-medium">
                          {ID_TEXT.modals.galleryLockedLabel}
                        </span>
                        <span className="text-[11px]">
                          {ID_TEXT.modals.galleryDayMeta(item.day, item.character)}
                        </span>
                      </div>
                    </div>
                  );
                }

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setPreviewCG(item)}
                    className="group flex flex-col overflow-hidden rounded-md border border-[#45382E] bg-[#1B1512] text-left transition-colors hover:border-[#C89E5C] cursor-pointer"
                  >
                    <AssetLoader
                      filename={item.filename}
                      alt={item.labelKey}
                      aspectRatio={item.aspectRatio}
                      resolutionLabel={item.resolution}
                      compact
                      className="shrink-0"
                    />
                    <div className="flex min-h-[56px] w-full flex-col justify-center gap-0.5 border-t border-[#342A23] px-3 py-2.5">
                      <span className="truncate text-xs font-medium text-[#F3ECE1] group-hover:text-[#D8B070]">
                        {item.labelKey}
                      </span>
                      <span className="text-[11px] text-[#B8AB9B]">
                        {ID_TEXT.modals.galleryDayMeta(item.day, item.character)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-end border-t border-[#3C3128] pt-4">
              <button
                type="button"
                onClick={() => setHardResetModalOpen(true)}
                className="flex min-h-[36px] items-center gap-1.5 text-xs text-[#A99B8C] underline-offset-4 transition-colors hover:text-[#E59E99] hover:underline cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {ID_TEXT.modals.hardResetLink}
              </button>
            </div>
          </div>
        )}
      </HotelModal>

      {/* Modal: Physical Asset Audit (95 CGs + 112 VOs) */}
      <AssetAuditModal open={auditOpen} onClose={() => setAuditOpen(false)} />
    </main>
  );
}
