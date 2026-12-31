import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BedDouble,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  IdCard,
  KeyRound,
  LogOut,
  MessageSquareWarning,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import type { GameState } from '../types/game';
import type {
  ComplaintOption,
  GuestPaymentMethod,
  GuestTaskResult,
  HotelRoom,
  PMSGuestTask,
  RoomStatus,
  ShiftScoreBreakdown,
} from '../types/pms';
import { getPMSScenarioForDay } from '../data/pmsScenarios';
import {
  calculateShiftSummary,
  canFinishShift,
  evaluateCheckInTask,
  evaluateCheckOutTask,
  evaluateComplaintTask,
  formatYen,
  isRoomSelectableForCheckIn,
} from '../utils/pmsEngine';
import { ID_TEXT } from '../i18n/id';

interface PMSGameplayProps {
  state: GameState;
  onFinishShift: (breakdown: ShiftScoreBreakdown) => void;
  onBackToTitle: () => void;
}

type MobileTab = 'queue' | 'workspace' | 'rooms';

const PAYMENT_METHODS: GuestPaymentMethod[] = [
  'Prabayar OTA',
  'Bayar Langsung',
  'Corporate Invoice',
];

const ROOM_STATUS_STYLE: Record<
  RoomStatus,
  { card: string; dot: string; label: string }
> = {
  available: {
    card: 'border-[#49635D] bg-[#1E2523] text-[#F3ECE1] hover:border-[#89BEB9]',
    dot: 'bg-[#7BB3AA]',
    label: 'text-[#89BEB9]',
  },
  occupied: {
    card: 'border-[#3A312B] bg-[#1A1614] text-[#9E9182]',
    dot: 'bg-[#8F8070]',
    label: 'text-[#9E9182]',
  },
  dirty: {
    card: 'border-[#634E2E] bg-[#221B13] text-[#D8C29D]',
    dot: 'bg-[#C89E5C]',
    label: 'text-[#D8B070]',
  },
  out_of_order: {
    card: 'border-[#5C3632] bg-[#211615] text-[#C99A95]',
    dot: 'bg-[#B9625B]',
    label: 'text-[#D48A84]',
  },
};

function getTaskIcon(taskType: PMSGuestTask['taskType']) {
  if (taskType === 'checkin') return KeyRound;
  if (taskType === 'checkout') return LogOut;
  return MessageSquareWarning;
}

function getDepositOptions(expected: number): number[] {
  const candidates = new Set<number>([0, 3000, 5000, 10000, expected]);
  return Array.from(candidates)
    .filter((v) => v <= Math.max(10000, expected))
    .sort((a, b) => a - b)
    .slice(0, 4);
}

export function PMSGameplay({
  state,
  onFinishShift,
  onBackToTitle,
}: PMSGameplayProps) {
  const scenario = useMemo(
    () => getPMSScenarioForDay(state.currentDay),
    [state.currentDay]
  );
  const isFinalDay = state.currentDay === 12;

  const [rooms, setRooms] = useState<HotelRoom[]>(() =>
    scenario.rooms.map((r) => ({ ...r }))
  );
  const [results, setResults] = useState<Record<string, GuestTaskResult>>({});
  const [selectedGuestId, setSelectedGuestId] = useState<string>(
    () => scenario.guests[0]?.id ?? ''
  );
  const [mobileTab, setMobileTab] = useState<MobileTab>('workspace');
  const [roomNotice, setRoomNotice] = useState<string | null>(null);

  // Per-guest draft inputs
  const [idDecision, setIdDecision] = useState<'approve' | 'hold_sop'>('approve');
  const [selectedRoomNumber, setSelectedRoomNumber] = useState<string | null>(null);
  const [confirmedPayment, setConfirmedPayment] =
    useState<GuestPaymentMethod>('Prabayar OTA');
  const [depositCollected, setDepositCollected] = useState<number>(5000);
  const [appliedAuditFix, setAppliedAuditFix] = useState<boolean>(false);
  const [selectedRefund, setSelectedRefund] = useState<number>(0);

  // Reset entire desk when day changes
  useEffect(() => {
    setRooms(scenario.rooms.map((r) => ({ ...r })));
    setResults({});
    setSelectedGuestId(scenario.guests[0]?.id ?? '');
    setMobileTab('workspace');
    setRoomNotice(null);
  }, [scenario]);

  const activeGuest =
    scenario.guests.find((g) => g.id === selectedGuestId) ?? scenario.guests[0];
  const activeResult = activeGuest ? results[activeGuest.id] : undefined;

  // Reset form drafts whenever active guest switches
  useEffect(() => {
    if (!activeGuest) return;
    setRoomNotice(null);
    setIdDecision('approve');
    setSelectedRoomNumber(null);
    setConfirmedPayment(activeGuest.folio?.paymentMethod ?? 'Bayar Langsung');
    setDepositCollected(activeGuest.folio?.depositHeld ?? 0);
    setAppliedAuditFix(false);
    setSelectedRefund(
      activeGuest.folio?.refundOptions?.[0] ?? activeGuest.folio?.expectedRefund ?? 0
    );
  }, [activeGuest]);

  const totalGuests = scenario.guests.length;
  const completedResults = Object.values(results);
  const completedCount = completedResults.length;
  const shiftReady = canFinishShift(totalGuests, completedCount);
  const progressPercent =
    totalGuests > 0 ? Math.round((completedCount / totalGuests) * 100) : 0;

  const focusNextPendingGuest = (nextResults: Record<string, GuestTaskResult>) => {
    const nextPending = scenario.guests.find((g) => !nextResults[g.id]);
    if (nextPending) {
      setSelectedGuestId(nextPending.id);
    }
  };

  const handleRoomClick = (room: HotelRoom) => {
    if (!activeGuest || activeResult || activeGuest.taskType !== 'checkin') {
      setRoomNotice(
        `Kamar ${room.number} · ${room.type} (${ID_TEXT.pms.roomStatusLabels[room.status]})`
      );
      return;
    }

    if (!isRoomSelectableForCheckIn(room)) {
      setRoomNotice(
        `Kamar ${room.number} berstatus ${ID_TEXT.pms.roomStatusLabels[room.status]} — tidak dapat dipilih untuk check-in.`
      );
      return;
    }

    setSelectedRoomNumber(room.number);
    setRoomNotice(
      room.type === activeGuest.requestedRoomType
        ? `Kamar ${room.number} (${room.type}) dipilih untuk ${activeGuest.guestName}.`
        : `Perhatian: ${activeGuest.guestName} meminta ${activeGuest.requestedRoomType}, tetapi Anda memilih ${room.type}.`
    );
  };

  const handleSubmitCheckIn = () => {
    if (!activeGuest || activeResult || activeGuest.taskType !== 'checkin') return;
    if (idDecision === 'approve' && !selectedRoomNumber) {
      setRoomNotice(ID_TEXT.pms.actions.selectRoomPrompt);
      setMobileTab('rooms');
      return;
    }

    const result = evaluateCheckInTask(activeGuest, rooms, {
      idDecision,
      selectedRoomNumber,
      confirmedPaymentMethod: confirmedPayment,
      depositCollected,
    });

    // Update Room Rack state when room key is handed out
    if (idDecision === 'approve' && selectedRoomNumber) {
      setRooms((prev) =>
        prev.map((r) =>
          r.number === selectedRoomNumber
            ? { ...r, status: 'occupied', guestNote: activeGuest.guestName }
            : r
        )
      );
    }

    setResults((prev) => ({ ...prev, [activeGuest.id]: result }));
    setRoomNotice(null);
  };

  const handleSubmitCheckOut = () => {
    if (!activeGuest || activeResult || activeGuest.taskType !== 'checkout') return;

    const result = evaluateCheckOutTask(activeGuest, {
      confirmedPaymentMethod: confirmedPayment,
      appliedAuditFix,
      selectedRefund,
    });

    if (activeGuest.assignedRoomNumber) {
      setRooms((prev) =>
        prev.map((r) =>
          r.number === activeGuest.assignedRoomNumber
            ? { ...r, status: 'dirty', guestNote: 'Menunggu housekeeping' }
            : r
        )
      );
    }

    setResults((prev) => ({ ...prev, [activeGuest.id]: result }));
    setRoomNotice(null);
  };

  const handleSelectComplaintOption = (option: ComplaintOption) => {
    if (!activeGuest || activeResult || activeGuest.taskType !== 'complaint') return;
    const result = evaluateComplaintTask(activeGuest, option);
    setResults((prev) => ({ ...prev, [activeGuest.id]: result }));
  };

  const handleFinishShiftClick = () => {
    if (!shiftReady) return;
    const breakdown = calculateShiftSummary(state.currentDay, completedResults);
    onFinishShift(breakdown);
  };

  const nextUnservedExists = scenario.guests.some(
    (g) => g.id !== activeGuest?.id && !results[g.id]
  );

  return (
    <main className="flex min-h-screen w-full flex-col bg-[#161210] text-[#F3ECE1]">
      {/* Compact Sticky Top Header */}
      <header className="sticky top-0 z-30 border-b border-[#342A23] bg-[#161210]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2.5 sm:flex-nowrap sm:gap-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5 text-xs sm:text-sm">
            <span className="font-mono font-medium tabular-nums text-[#C89E5C] whitespace-nowrap">
              {ID_TEXT.modals.dayLabel(state.currentDay)}
            </span>
            <span aria-hidden="true" className="text-[#5C4E42]">
              ·
            </span>
            <span className="truncate font-medium text-[#F3ECE1]">
              {scenario.themeTitle}
            </span>
            <span
              aria-hidden="true"
              className="hidden text-[#5C4E42] md:inline"
            >
              ·
            </span>
            <span className="hidden truncate text-xs text-[#A89B8B] md:inline">
              {ID_TEXT.pms.sectionTitle}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex flex-col items-end gap-1">
              <span
                data-testid="pms-progress"
                className="font-mono text-xs font-medium tabular-nums text-[#D8B982] whitespace-nowrap"
              >
                {ID_TEXT.pms.progressLabel(completedCount, totalGuests)}
              </span>
              <div className="h-1 w-28 overflow-hidden rounded-full bg-[#2C241E]">
                <div
                  className="h-full bg-[#C89E5C] transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            <button
              type="button"
              onClick={onBackToTitle}
              aria-label={ID_TEXT.app.backToTitle}
              className="flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-md border border-[#3C3128] px-2.5 py-1.5 text-xs font-medium text-[#D7CBB9] transition-colors hover:border-[#C89E5C] hover:text-[#F3ECE1] whitespace-nowrap cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{ID_TEXT.app.backToTitle}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Responsive Front Office Workbench */}
      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-4 px-4 py-4 pb-24 sm:px-6 lg:pb-6">
        {/* Quiet Briefing Line */}
        <p className="text-xs leading-relaxed text-[#B8AB9B] sm:text-sm">
          {scenario.briefing}
        </p>

        {/* Mobile Tab Switcher (< lg) */}
        <nav
          aria-label="Navigasi Modul PMS"
          className="grid grid-cols-3 gap-1.5 rounded-lg border border-[#342A23] bg-[#1C1613] p-1 lg:hidden"
        >
          {(
            [
              { id: 'queue', label: ID_TEXT.pms.tabs.queue, icon: Users },
              { id: 'workspace', label: ID_TEXT.pms.tabs.workspace, icon: ClipboardList },
              { id: 'rooms', label: ID_TEXT.pms.tabs.rooms, icon: BedDouble },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = mobileTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={active}
                onClick={() => setMobileTab(tab.id)}
                className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#2C241E] text-[#F5D69E]'
                    : 'text-[#A89B8B] hover:text-[#F3ECE1]'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* 3-Column Desktop Grid / Tabbed Mobile Layout */}
        <div className="grid flex-1 grid-cols-1 gap-4 lg:grid-cols-12">
          {/* LEFT: Guest Queue */}
          <section
            aria-label={ID_TEXT.pms.queueHeading}
            className={`flex flex-col gap-3 rounded-lg border border-[#342A23] bg-[#1C1613] p-4 lg:col-span-3 ${
              mobileTab === 'queue' ? 'flex' : 'hidden lg:flex'
            }`}
          >
            <div className="flex items-center justify-between border-b border-[#342A23] pb-2.5">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#C89E5C]">
                {ID_TEXT.pms.queueHeading}
              </h2>
              <span className="font-mono text-xs tabular-nums text-[#A89B8B]">
                {completedCount}/{totalGuests}
              </span>
            </div>

            <div className="flex flex-col gap-2">
              {scenario.guests.map((guest) => {
                const done = Boolean(results[guest.id]);
                const selected = guest.id === activeGuest?.id;
                const Icon = getTaskIcon(guest.taskType);

                return (
                  <button
                    key={guest.id}
                    type="button"
                    onClick={() => {
                      setSelectedGuestId(guest.id);
                      setMobileTab('workspace');
                    }}
                    className={`flex flex-col gap-1.5 rounded-md border p-3 text-left transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#C89E5C] bg-[#2B221B]'
                        : done
                        ? 'border-[#334440] bg-[#19201E] text-[#C8D4D1] hover:border-[#4F6B64]'
                        : 'border-[#342A23] bg-[#211B17] hover:border-[#5D4C3E]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex min-w-0 items-center gap-1.5 text-sm font-medium text-[#FAF4EB]">
                        <Icon className="h-3.5 w-3.5 shrink-0 text-[#C89E5C]" />
                        <span className="truncate">{guest.guestName}</span>
                      </span>
                      {done && (
                        <CheckCircle2
                          aria-label={ID_TEXT.pms.statusLabels.done}
                          className="h-4 w-4 shrink-0 text-[#89BEB9]"
                        />
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-mono tabular-nums text-[#A89B8B]">
                        {guest.reservationCode}
                        {guest.isVip ? ' · VIP' : ''}
                      </span>
                      <span
                        className={
                          done ? 'text-[#89BEB9]' : 'text-[#D8B982]'
                        }
                      >
                        {done
                          ? ID_TEXT.pms.statusLabels.done
                          : ID_TEXT.pms.statusLabels[guest.taskType]}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* CENTER: Active Workspace */}
          <section
            aria-label={ID_TEXT.pms.workspaceHeading}
            className={`flex flex-col gap-4 rounded-lg border border-[#3C3128] bg-[#211B17] p-4 sm:p-5 lg:col-span-6 ${
              mobileTab === 'workspace' ? 'flex' : 'hidden lg:flex'
            }`}
          >
            {activeGuest && (
              <>
                {/* Active Guest Header */}
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#342A23] pb-3.5">
                  <div className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#C89E5C]">
                      <span className="font-mono tabular-nums">
                        {activeGuest.reservationCode}
                      </span>
                      <span aria-hidden="true" className="text-[#5C4E42]">
                        ·
                      </span>
                      <span>
                        {ID_TEXT.pms.statusLabels[activeGuest.taskType]}
                      </span>
                      {activeGuest.isVip && (
                        <>
                          <span aria-hidden="true" className="text-[#5C4E42]">
                            ·
                          </span>
                          <span className="font-semibold tracking-wide text-[#F5D69E]">
                            VIP
                          </span>
                        </>
                      )}
                    </div>
                    <h1 className="font-display text-2xl font-semibold leading-tight tracking-tight text-[#FAF4EB] sm:text-3xl">
                      {activeGuest.guestName}
                    </h1>
                    <p className="text-xs leading-relaxed text-[#C9BCAC]">
                      {activeGuest.arrivalNote}
                    </p>
                  </div>

                  <span className="font-mono text-xs text-[#B8AB9B] whitespace-nowrap">
                    {activeGuest.assignedRoomNumber
                      ? `Kamar ${activeGuest.assignedRoomNumber}`
                      : activeGuest.requestedRoomType}
                  </span>
                </div>

                {/* COMPLETED GUEST OUTCOME */}
                {activeResult ? (
                  <div className="flex flex-1 flex-col justify-between gap-4 rounded-md border border-[#3D524D] bg-[#1A211F] p-4 sm:p-5">
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center gap-2 text-sm font-semibold text-[#9FD1CA]">
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        <span>{ID_TEXT.pms.actions.guestCompleted}</span>
                      </div>
                      <p className="text-sm leading-relaxed text-[#E3ECEA]">
                        {activeResult.feedback}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#2E3F3B] pt-3">
                      <span className="font-mono text-xs tabular-nums text-[#9FB4B0]">
                        {activeResult.isOptimal ? 'Optimal' : 'Selesai dengan catatan'}
                      </span>

                      {nextUnservedExists ? (
                        <button
                          type="button"
                          onClick={() => focusNextPendingGuest(results)}
                          className="flex min-h-[40px] items-center gap-1.5 rounded-md bg-[#C89E5C] px-4 py-2 text-xs font-semibold text-[#17120E] transition-colors hover:bg-[#D8B070] cursor-pointer"
                        >
                          Tamu Berikutnya
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      ) : (
                        <span className="text-xs font-medium text-[#D8B982]">
                          {ID_TEXT.pms.actions.allDoneHint}
                        </span>
                      )}
                    </div>
                  </div>
                ) : activeGuest.taskType === 'checkin' ? (
                  /* CHECK-IN WORKFLOW: ID CHECK + ROOM ALLOCATION + FOLIO */
                  <div className="flex flex-col gap-4">
                    {/* 1. Verifikasi ID */}
                    {activeGuest.idDoc && (
                      <div className="flex flex-col gap-3 rounded-md border border-[#382E26] bg-[#1B1512] p-3.5">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="flex items-center gap-2 text-xs font-semibold text-[#E8DDD0]">
                            <IdCard className="h-4 w-4 text-[#C89E5C]" />
                            {ID_TEXT.pms.idCheck.title}
                          </h3>
                          <span
                            className={`font-mono text-[11px] ${
                              activeGuest.idDoc.hasIssue
                                ? 'text-[#E3A09A]'
                                : 'text-[#89BEB9]'
                            }`}
                          >
                            {activeGuest.idDoc.expiryStatus}
                          </span>
                        </div>

                        <dl className="grid grid-cols-1 gap-x-4 gap-y-1.5 text-xs sm:grid-cols-2">
                          <div className="flex justify-between gap-2 sm:flex-col sm:gap-0">
                            <dt className="text-[#9E8F7F]">
                              {ID_TEXT.pms.idCheck.docType}
                            </dt>
                            <dd className="font-medium text-[#F3ECE1]">
                              {activeGuest.idDoc.documentType}
                            </dd>
                          </div>
                          <div className="flex justify-between gap-2 sm:flex-col sm:gap-0">
                            <dt className="text-[#9E8F7F]">
                              {ID_TEXT.pms.idCheck.nameOnDoc}
                            </dt>
                            <dd
                              className={`font-medium ${
                                activeGuest.idDoc.nameOnDocument !==
                                activeGuest.guestName
                                  ? 'text-[#E3A09A]'
                                  : 'text-[#F3ECE1]'
                              }`}
                            >
                              {activeGuest.idDoc.nameOnDocument}
                            </dd>
                          </div>
                          <div className="flex justify-between gap-2 sm:flex-col sm:gap-0">
                            <dt className="text-[#9E8F7F]">
                              {ID_TEXT.pms.idCheck.resCode}
                            </dt>
                            <dd className="font-mono tabular-nums text-[#F3ECE1]">
                              {activeGuest.idDoc.reservationCodeOnDoc}
                            </dd>
                          </div>
                          <div className="flex justify-between gap-2 sm:flex-col sm:gap-0">
                            <dt className="text-[#9E8F7F]">
                              {ID_TEXT.pms.idCheck.expiry}
                            </dt>
                            <dd className="font-medium text-[#F3ECE1]">
                              {activeGuest.idDoc.expiryStatus}
                            </dd>
                          </div>
                        </dl>

                        {activeGuest.idDoc.issueNote && (
                          <p className="flex items-start gap-2 rounded border border-[#6E443E] bg-[#281A18] px-3 py-2 text-xs leading-relaxed text-[#EBC4C0]">
                            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D9827B]" />
                            <span>{activeGuest.idDoc.issueNote}</span>
                          </p>
                        )}

                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          <button
                            type="button"
                            aria-pressed={idDecision === 'approve'}
                            onClick={() => setIdDecision('approve')}
                            className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-md border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                              idDecision === 'approve'
                                ? 'border-[#89BEB9] bg-[#24322F] text-[#E6F4F2]'
                                : 'border-[#3C3128] bg-[#211B17] text-[#C9BCAC] hover:border-[#6A5748]'
                            }`}
                          >
                            <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                            <span>{ID_TEXT.pms.idCheck.approve}</span>
                          </button>

                          <button
                            type="button"
                            aria-pressed={idDecision === 'hold_sop'}
                            onClick={() => setIdDecision('hold_sop')}
                            className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-md border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                              idDecision === 'hold_sop'
                                ? 'border-[#C89E5C] bg-[#302619] text-[#F5D69E]'
                                : 'border-[#3C3128] bg-[#211B17] text-[#C9BCAC] hover:border-[#6A5748]'
                            }`}
                          >
                            <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                            <span>{ID_TEXT.pms.idCheck.holdSop}</span>
                          </button>
                        </div>
                      </div>
                    )}

                    {/* 2. Selected Room Row */}
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#382E26] bg-[#1B1512] px-3.5 py-2.5 text-xs">
                      <div className="flex items-center gap-2">
                        <BedDouble className="h-4 w-4 text-[#C89E5C]" />
                        <span className="text-[#B8AB9B]">Alokasi Kamar:</span>
                        <span className="font-mono font-medium text-[#F3ECE1]">
                          {selectedRoomNumber
                            ? `Kamar ${selectedRoomNumber}`
                            : idDecision === 'hold_sop'
                            ? 'Opsional (Ditahan)'
                            : 'Belum dipilih'}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => setMobileTab('rooms')}
                        className="text-xs font-medium text-[#C89E5C] underline-offset-4 hover:underline cursor-pointer lg:hidden"
                      >
                        Buka Room Rack
                      </button>
                      <span className="hidden text-[11px] text-[#9E8F7F] lg:inline">
                        Klik kamar Available di Room Rack →
                      </span>
                    </div>

                    {/* 3. Folio & Deposit Verification */}
                    {activeGuest.folio && (
                      <div className="flex flex-col gap-3 rounded-md border border-[#382E26] bg-[#1B1512] p-3.5">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="flex items-center gap-2 text-xs font-semibold text-[#E8DDD0]">
                            <CreditCard className="h-4 w-4 text-[#C89E5C]" />
                            {ID_TEXT.pms.folio.title}
                          </h3>
                          <span className="font-mono text-xs tabular-nums text-[#D8B982]">
                            {activeGuest.folio.nights} malam ·{' '}
                            {formatYen(
                              activeGuest.folio.nights *
                                activeGuest.folio.ratePerNight
                            )}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <label className="flex flex-col gap-1 text-xs">
                            <span className="text-[#9E8F7F]">
                              {ID_TEXT.pms.folio.paymentMethod}
                            </span>
                            <select
                              value={confirmedPayment}
                              onChange={(e) =>
                                setConfirmedPayment(
                                  e.target.value as GuestPaymentMethod
                                )
                              }
                              className="min-h-[38px] rounded-md border border-[#45382E] bg-[#211B17] px-2.5 py-1.5 text-xs text-[#F3ECE1] focus:border-[#C89E5C] focus:outline-none"
                            >
                              {PAYMENT_METHODS.map((method) => (
                                <option key={method} value={method}>
                                  {method}
                                </option>
                              ))}
                            </select>
                          </label>

                          <label className="flex flex-col gap-1 text-xs">
                            <span className="text-[#9E8F7F]">
                              {ID_TEXT.pms.folio.depositConfirm}
                            </span>
                            <select
                              value={depositCollected}
                              onChange={(e) =>
                                setDepositCollected(Number(e.target.value))
                              }
                              className="min-h-[38px] rounded-md border border-[#45382E] bg-[#211B17] px-2.5 py-1.5 font-mono text-xs tabular-nums text-[#F3ECE1] focus:border-[#C89E5C] focus:outline-none"
                            >
                              {getDepositOptions(
                                activeGuest.folio.depositHeld
                              ).map((amt) => (
                                <option key={amt} value={amt}>
                                  {formatYen(amt)}
                                </option>
                              ))}
                            </select>
                          </label>
                        </div>
                      </div>
                    )}

                    {roomNotice && (
                      <p className="text-xs text-[#D8B982]">{roomNotice}</p>
                    )}

                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={handleSubmitCheckIn}
                        className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-md bg-[#C89E5C] px-5 py-2 text-sm font-semibold text-[#17120E] transition-colors hover:bg-[#D8B070] cursor-pointer sm:w-auto"
                      >
                        <UserCheck className="h-4 w-4" />
                        {ID_TEXT.pms.actions.completeCheckIn}
                      </button>
                    </div>
                  </div>
                ) : activeGuest.taskType === 'checkout' && activeGuest.folio ? (
                  /* CHECK-OUT WORKFLOW: FOLIO AUDIT & DEPOSIT REFUND */
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-col gap-3 rounded-md border border-[#382E26] bg-[#1B1512] p-4">
                      <h3 className="flex items-center gap-2 text-xs font-semibold text-[#E8DDD0]">
                        <CreditCard className="h-4 w-4 text-[#C89E5C]" />
                        {ID_TEXT.pms.folio.title}
                      </h3>

                      <dl className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-3">
                        <div>
                          <dt className="text-[#9E8F7F]">
                            {ID_TEXT.pms.folio.nights}
                          </dt>
                          <dd className="font-mono tabular-nums text-[#F3ECE1]">
                            {activeGuest.folio.nights} malam
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[#9E8F7F]">
                            {ID_TEXT.pms.folio.roomTotal}
                          </dt>
                          <dd className="font-mono tabular-nums text-[#F3ECE1]">
                            {formatYen(
                              activeGuest.folio.nights *
                                activeGuest.folio.ratePerNight
                            )}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[#9E8F7F]">
                            {ID_TEXT.pms.folio.depositHeld}
                          </dt>
                          <dd className="font-mono tabular-nums text-[#D8B982]">
                            {formatYen(activeGuest.folio.depositHeld)}
                          </dd>
                        </div>
                      </dl>

                      {activeGuest.folio.discrepancy && (
                        <div className="flex flex-col gap-2 rounded border border-[#735531] bg-[#261D13] p-3 text-xs">
                          <div className="flex items-center gap-1.5 font-semibold text-[#E6BF7E]">
                            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                            <span>
                              {ID_TEXT.pms.folio.auditAlert}:{' '}
                              {activeGuest.folio.discrepancy.label}
                            </span>
                          </div>
                          <p className="leading-relaxed text-[#E3D3BA]">
                            {activeGuest.folio.discrepancy.reason}
                          </p>
                          <p className="font-mono tabular-nums text-[#F5D69E]">
                            Tercatat{' '}
                            {formatYen(
                              activeGuest.folio.discrepancy.billedAmount
                            )}{' '}
                            → Seharusnya{' '}
                            {formatYen(
                              activeGuest.folio.discrepancy.correctAmount
                            )}
                          </p>
                          <label className="mt-1 flex items-center gap-2 text-xs font-medium text-[#FAF4EB] cursor-pointer">
                            <input
                              type="checkbox"
                              checked={appliedAuditFix}
                              onChange={(e) =>
                                setAppliedAuditFix(e.target.checked)
                              }
                              className="h-4 w-4 rounded accent-[#C89E5C] cursor-pointer"
                            />
                            <span>{ID_TEXT.pms.folio.applyFix}</span>
                          </label>
                        </div>
                      )}

                      <div className="grid grid-cols-1 gap-3 border-t border-[#342A23] pt-3 sm:grid-cols-2">
                        <label className="flex flex-col gap-1 text-xs">
                          <span className="text-[#9E8F7F]">
                            {ID_TEXT.pms.folio.paymentMethod}
                          </span>
                          <select
                            value={confirmedPayment}
                            onChange={(e) =>
                              setConfirmedPayment(
                                e.target.value as GuestPaymentMethod
                              )
                            }
                            className="min-h-[38px] rounded-md border border-[#45382E] bg-[#211B17] px-2.5 py-1.5 text-xs text-[#F3ECE1] focus:border-[#C89E5C] focus:outline-none"
                          >
                            {PAYMENT_METHODS.map((method) => (
                              <option key={method} value={method}>
                                {method}
                              </option>
                            ))}
                          </select>
                        </label>

                        <div className="flex flex-col gap-1 text-xs">
                          <span className="text-[#9E8F7F]">
                            {ID_TEXT.pms.folio.refundSelect}
                          </span>
                          <div className="grid grid-cols-3 gap-1.5">
                            {(
                              activeGuest.folio.refundOptions ?? [
                                0,
                                Math.round(activeGuest.folio.depositHeld / 2),
                                activeGuest.folio.expectedRefund,
                              ]
                            ).map((amount) => (
                              <button
                                key={amount}
                                type="button"
                                aria-pressed={selectedRefund === amount}
                                onClick={() => setSelectedRefund(amount)}
                                className={`min-h-[38px] rounded-md border px-2 py-1.5 font-mono text-xs tabular-nums transition-colors cursor-pointer ${
                                  selectedRefund === amount
                                    ? 'border-[#C89E5C] bg-[#302619] text-[#F5D69E]'
                                    : 'border-[#3C3128] bg-[#211B17] text-[#C9BCAC] hover:border-[#6A5748]'
                                }`}
                              >
                                {formatYen(amount)}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={handleSubmitCheckOut}
                        className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-md bg-[#C89E5C] px-5 py-2 text-sm font-semibold text-[#17120E] transition-colors hover:bg-[#D8B070] cursor-pointer sm:w-auto"
                      >
                        <LogOut className="h-4 w-4" />
                        {ID_TEXT.pms.actions.completeCheckOut}
                      </button>
                    </div>
                  </div>
                ) : activeGuest.taskType === 'complaint' &&
                  activeGuest.complaint ? (
                  /* COMPLAINT HANDLING WORKFLOW */
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-col gap-2 rounded-md border border-[#5B4432] bg-[#1B1512] p-4">
                      <h3 className="flex items-center gap-2 text-xs font-semibold text-[#D8B982]">
                        <MessageSquareWarning className="h-4 w-4 text-[#C89E5C]" />
                        {activeGuest.complaint.title}
                      </h3>
                      <blockquote className="text-sm italic leading-relaxed text-[#F3ECE1]">
                        {activeGuest.complaint.guestQuote}
                      </blockquote>
                    </div>

                    <div className="flex flex-col gap-2">
                      {activeGuest.complaint.options.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleSelectComplaintOption(opt)}
                          className="flex flex-col gap-1 rounded-md border border-[#45382E] bg-[#1B1512] p-3.5 text-left transition-colors hover:border-[#C89E5C] hover:bg-[#292019] cursor-pointer"
                        >
                          <span className="text-sm font-medium text-[#FAF4EB]">
                            {opt.label}
                          </span>
                          <span className="text-xs leading-snug text-[#B8AB9B]">
                            {opt.description}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}
              </>
            )}
          </section>

          {/* RIGHT: Room Rack */}
          <section
            aria-label={ID_TEXT.pms.roomRackHeading}
            className={`flex flex-col gap-3 rounded-lg border border-[#342A23] bg-[#1C1613] p-4 lg:col-span-3 ${
              mobileTab === 'rooms' ? 'flex' : 'hidden lg:flex'
            }`}
          >
            <div className="flex items-center justify-between border-b border-[#342A23] pb-2.5">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#C89E5C]">
                {ID_TEXT.pms.roomRackHeading}
              </h2>
              <span className="font-mono text-[11px] tabular-nums text-[#A89B8B]">
                {rooms.filter((r) => r.status === 'available').length} siap
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {rooms.map((room) => {
                const style = ROOM_STATUS_STYLE[room.status];
                const isSelected = selectedRoomNumber === room.number;
                const isMatch =
                  activeGuest?.taskType === 'checkin' &&
                  !activeResult &&
                  room.status === 'available' &&
                  room.type === activeGuest.requestedRoomType;

                return (
                  <button
                    key={room.number}
                    type="button"
                    data-room-number={room.number}
                    onClick={() => handleRoomClick(room)}
                    className={`flex min-h-[82px] flex-col justify-between rounded-md border p-2.5 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#C89E5C] bg-[#302619] ring-1 ring-[#C89E5C]'
                        : style.card
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-mono text-sm font-semibold tabular-nums text-[#FAF4EB]">
                        {room.number}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`h-2 w-2 rounded-full ${style.dot}`}
                      />
                    </div>

                    <div className="flex flex-col gap-0.5">
                      <span className="truncate text-[10px] font-medium text-[#E4D9CB]">
                        {room.type}
                      </span>
                      <span className={`text-[10px] ${style.label}`}>
                        {isMatch
                          ? 'Cocok · Siap'
                          : ID_TEXT.pms.roomStatusLabels[room.status]}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {roomNotice && (
              <p className="rounded border border-[#3C3128] bg-[#211B17] px-2.5 py-2 text-[11px] leading-snug text-[#D8B982]">
                {roomNotice}
              </p>
            )}

            <ul className="mt-auto grid grid-cols-2 gap-x-2 gap-y-1 border-t border-[#342A23] pt-2.5 text-[10px] text-[#A89B8B]">
              <li className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#7BB3AA]" />
                Available
              </li>
              <li className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#8F8070]" />
                Occupied
              </li>
              <li className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#C89E5C]" />
                Dirty
              </li>
              <li className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#B9625B]" />
                Out of Order
              </li>
            </ul>

            <button
              type="button"
              onClick={() => setMobileTab('workspace')}
              className="mt-1 min-h-[40px] rounded-md border border-[#45382E] bg-[#211B17] text-xs font-medium text-[#F3ECE1] lg:hidden cursor-pointer"
            >
              {ID_TEXT.pms.actions.backToWorkspace}
            </button>
          </section>
        </div>
      </div>

      {/* Bottom Sticky Finish Shift Bar */}
      <footer className="sticky bottom-0 z-30 border-t border-[#342A23] bg-[#161210]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="text-[11px] leading-snug text-[#A89B8B] sm:text-xs">
            {ID_TEXT.pms.shiftNote}
          </p>

          <button
            type="button"
            disabled={!shiftReady}
            onClick={handleFinishShiftClick}
            className={`flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md px-6 py-2 text-sm font-semibold transition-colors whitespace-nowrap sm:w-auto ${
              shiftReady
                ? 'bg-[#C89E5C] text-[#17120E] hover:bg-[#D8B070] cursor-pointer'
                : 'border border-[#342A23] bg-[#211B17] text-[#7D7063] cursor-not-allowed'
            }`}
          >
            {isFinalDay ? ID_TEXT.pms.finishFinalShift : ID_TEXT.pms.finishShift}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </footer>
    </main>
  );
}
