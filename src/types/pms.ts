import type { ShiftRating } from './game';

export type RoomStatus = 'available' | 'occupied' | 'dirty' | 'out_of_order';

export type RoomType =
  | 'Classic Twin'
  | 'Alpine Bunk'
  | 'Deluxe Mountain View';

export interface HotelRoom {
  number: string;
  floor: number;
  type: RoomType;
  status: RoomStatus;
  ratePerNight: number; // JPY
  guestNote?: string;
}

export type GuestTaskType = 'checkin' | 'checkout' | 'complaint';

export type GuestPaymentMethod =
  | 'Prabayar OTA'
  | 'Bayar Langsung'
  | 'Corporate Invoice';

export interface GuestIdDocument {
  documentType: 'Paspor' | 'KTP Jepang / Residence Card' | 'SIM Internasional';
  nameOnDocument: string;
  reservationCodeOnDoc: string;
  expiryStatus: 'Berlaku' | 'Kedaluwarsa' | 'Tidak Disertakan';
  issueNote?: string;
  /** True when SOP requires holding the key and escalating / asking valid replacement ID */
  hasIssue: boolean;
}

export interface FolioDiscrepancy {
  label: string;
  billedAmount: number;
  correctAmount: number;
  reason: string;
}

export interface GuestFolio {
  nights: number;
  ratePerNight: number;
  paymentMethod: GuestPaymentMethod;
  /** True when room charge is already settled before arrival/checkout (e.g. Prepaid OTA) */
  isPrepaid: boolean;
  depositHeld: number;
  /** Correct refund owed to guest at checkout (or deposit collected at checkin) */
  expectedRefund: number;
  /** Wrong distractor options displayed beside the expected refund selector */
  refundOptions?: number[];
  discrepancy?: FolioDiscrepancy;
}

export interface ComplaintOption {
  id: string;
  label: string;
  description: string;
  quality: 'optimal' | 'acceptable' | 'poor';
  feedback: string;
}

export interface PMSGuestTask {
  id: string;
  reservationCode: string;
  guestName: string;
  isVip?: boolean;
  taskType: GuestTaskType;
  requestedRoomType: RoomType;
  assignedRoomNumber?: string;
  arrivalNote: string;
  idDoc?: GuestIdDocument;
  folio?: GuestFolio;
  complaint?: {
    title: string;
    guestQuote: string;
    options: ComplaintOption[];
  };
}

export interface PMSDayScenario {
  day: number;
  themeTitle: string;
  briefing: string;
  rooms: HotelRoom[];
  guests: PMSGuestTask[];
}

export interface CheckInSubmission {
  idDecision: 'approve' | 'hold_sop';
  selectedRoomNumber: string | null;
  confirmedPaymentMethod: GuestPaymentMethod;
  depositCollected: number;
}

export interface CheckOutSubmission {
  confirmedPaymentMethod: GuestPaymentMethod;
  appliedAuditFix: boolean;
  selectedRefund: number;
}

export interface GuestTaskResult {
  guestId: string;
  taskType: GuestTaskType;
  sopScore: number;
  sopMax: number;
  idFolioScore: number;
  idFolioMax: number;
  complaintScore: number;
  complaintMax: number;
  feedback: string;
  isOptimal: boolean;
  assignedRoomNumber?: string;
}

export interface ShiftScorePillar {
  label: string;
  score: number;
  max: number;
  percent: number;
}

export interface ShiftScoreBreakdown {
  day: number;
  rating: ShiftRating;
  totalScore: number; // 0..100
  badgeTitle: string;
  badgeNote: string;
  guestsServed: number;
  optimalCount: number;
  sopRoom: ShiftScorePillar;
  idFolio: ShiftScorePillar;
  complaint: ShiftScorePillar;
}
