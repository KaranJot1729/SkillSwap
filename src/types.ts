export type SkillCategory =
  | 'Programming'
  | 'Design'
  | 'Music'
  | 'Languages'
  | 'Academics';

export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type SessionDuration = 30 | 60;

export type BookingStatus = 'Booked' | 'Completed' | 'Cancelled';

export type LedgerEntryType = 'booking' | 'refund' | 'earning';

export interface Member {
  id: string;
  name: string;
  major: string;
  avatarColor: string;
  initials: string;
}

export interface TimeSlot {
  id: string;
  startTime: string; // ISO string
  bookedByBookingId: string | null;
}

export interface OfferRating {
  bookingId: string;
  learnerId: string;
  score: number; // 1..5
  createdAt: string;
}

export interface SkillOffer {
  id: string;
  title: string;
  description: string;
  mentorId: string;
  category: SkillCategory;
  level: SkillLevel;
  duration: SessionDuration;
  creditCost: number; // 1..5
  slots: TimeSlot[];
  ratings: OfferRating[];
  createdAt: string;
}

export interface Booking {
  id: string; // e.g., BK-1001
  offerId: string;
  slotId: string;
  learnerId: string;
  mentorId: string;
  skillTitle: string;
  startTime: string;
  duration: SessionDuration;
  creditCost: number;
  status: BookingStatus;
  createdAt: string;
  cancelledAt?: string;
  completedAt?: string;
  refundAmount?: number;
  rating: number | null;
}

export interface LedgerEntry {
  id: string;
  memberId: string;
  type: LedgerEntryType;
  amount: number; // negative for booking, non-negative for refund/earning
  createdAt: string;
  bookingId: string;
  offerId: string;
  offerTitle: string;
  note: string;
}

export interface SkillSwapState {
  version: number;
  activeMemberId: string;
  nextBookingSeq: number;
  nextOfferSeq: number;
  nextSlotSeq: number;
  nextLedgerSeq: number;
  members: Member[];
  offers: SkillOffer[];
  bookings: Booking[];
  ledger: LedgerEntry[];
}

export interface ActionResult<T = void> {
  ok: boolean;
  message: string;
  data?: T;
  state: SkillSwapState;
}

export interface CreateOfferInput {
  title: string;
  description: string;
  category: SkillCategory;
  level: SkillLevel;
  duration: SessionDuration;
  creditCost: number;
  slotStartTimes: string[];
}
