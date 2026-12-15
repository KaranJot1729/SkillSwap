import {
  MAX_ACTIVE_BOOKINGS,
  STARTING_CREDITS,
  TWO_HOURS_MS,
} from '../data/seed';
import {
  ActionResult,
  Booking,
  CreateOfferInput,
  LedgerEntry,
  SkillOffer,
  SkillSwapState,
} from '../types';

const MIN_MS = 60 * 1000;

export function getMemberBalance(state: SkillSwapState, memberId: string): number {
  const delta = state.ledger
    .filter((entry) => entry.memberId === memberId)
    .reduce((sum, entry) => sum + entry.amount, 0);
  return STARTING_CREDITS + delta;
}

export function getMemberLedger(state: SkillSwapState, memberId: string): LedgerEntry[] {
  return state.ledger
    .filter((entry) => entry.memberId === memberId)
    .slice()
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function getActiveLearnerBookings(state: SkillSwapState, memberId: string): Booking[] {
  return state.bookings.filter(
    (b) => b.learnerId === memberId && b.status === 'Booked',
  );
}

export function getOfferAverageRating(offer: SkillOffer): number {
  if (offer.ratings.length === 0) return 0;
  const total = offer.ratings.reduce((sum, r) => sum + r.score, 0);
  return Number((total / offer.ratings.length).toFixed(1));
}

export function getOpenSlots(offer: SkillOffer, now = Date.now()) {
  return offer.slots
    .filter(
      (slot) =>
        slot.bookedByBookingId === null &&
        new Date(slot.startTime).getTime() > now,
    )
    .slice()
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
}

export function isOfferFullyBooked(offer: SkillOffer, now = Date.now()): boolean {
  return getOpenSlots(offer, now).length === 0;
}

export function computeCancellationRefund(
  creditCost: number,
  startTimeIso: string,
  now = Date.now(),
): { refundAmount: number; isFullRefund: boolean; hoursUntilStart: number } {
  const startMs = new Date(startTimeIso).getTime();
  const diffMs = startMs - now;
  const isFullRefund = diffMs >= TWO_HOURS_MS;
  const refundAmount = isFullRefund ? creditCost : Math.floor(creditCost * 0.5);
  return {
    refundAmount,
    isFullRefund,
    hoursUntilStart: diffMs / (60 * 60 * 1000),
  };
}

export function validateBooking(
  state: SkillSwapState,
  learnerId: string,
  offerId: string,
  slotId: string,
  now = Date.now(),
): { valid: boolean; reason?: string } {
  const offer = state.offers.find((o) => o.id === offerId);
  if (!offer) {
    return { valid: false, reason: 'Skill offer not found.' };
  }

  // 1. Self-booking check
  if (offer.mentorId === learnerId) {
    return { valid: false, reason: 'You cannot book your own skill offer.' };
  }

  // 2. Slot existence, availability, and past check
  const slot = offer.slots.find((s) => s.id === slotId);
  if (!slot) {
    return { valid: false, reason: 'Selected time slot does not exist.' };
  }
  if (slot.bookedByBookingId !== null) {
    return { valid: false, reason: 'Slot unavailable: this time slot is already booked by another member.' };
  }
  const slotStartMs = new Date(slot.startTime).getTime();
  if (Number.isNaN(slotStartMs) || slotStartMs <= now) {
    return { valid: false, reason: 'Slot unavailable: cannot book a time slot in the past.' };
  }

  // 3. Active booking limit (max 3)
  const activeBookings = getActiveLearnerBookings(state, learnerId);
  if (activeBookings.length >= MAX_ACTIVE_BOOKINGS) {
    return {
      valid: false,
      reason: `Booking limit reached: you already have ${MAX_ACTIVE_BOOKINGS} active bookings.`,
    };
  }

  // 4. Overlap check against learner's active bookings
  const slotEndMs = slotStartMs + offer.duration * MIN_MS;
  const overlapping = activeBookings.find((b) => {
    const bStart = new Date(b.startTime).getTime();
    const bEnd = bStart + b.duration * MIN_MS;
    return slotStartMs < bEnd && bStart < slotEndMs;
  });
  if (overlapping) {
    return {
      valid: false,
      reason: `Time conflict: overlaps with your booked session "${overlapping.skillTitle}" (${overlapping.id}).`,
    };
  }

  // 5. Credit balance check
  const balance = getMemberBalance(state, learnerId);
  if (balance < offer.creditCost) {
    return {
      valid: false,
      reason: `Not enough credits: this session costs ${offer.creditCost} credits, but your balance is ${balance}.`,
    };
  }

  return { valid: true };
}

export function bookSlot(
  state: SkillSwapState,
  learnerId: string,
  offerId: string,
  slotId: string,
  now = Date.now(),
): ActionResult<Booking> {
  const check = validateBooking(state, learnerId, offerId, slotId, now);
  if (!check.valid) {
    return {
      ok: false,
      message: check.reason ?? 'Booking blocked.',
      state,
    };
  }

  const offer = state.offers.find((o) => o.id === offerId)!;
  const slot = offer.slots.find((s) => s.id === slotId)!;
  const mentor = state.members.find((m) => m.id === offer.mentorId);

  const bookingId = `BK-${state.nextBookingSeq}`;
  const txId = `TX-${state.nextLedgerSeq}`;
  const nowIso = new Date(now).toISOString();

  const newBooking: Booking = {
    id: bookingId,
    offerId: offer.id,
    slotId: slot.id,
    learnerId,
    mentorId: offer.mentorId,
    skillTitle: offer.title,
    startTime: slot.startTime,
    duration: offer.duration,
    creditCost: offer.creditCost,
    status: 'Booked',
    createdAt: nowIso,
    rating: null,
  };

  const newLedgerEntry: LedgerEntry = {
    id: txId,
    memberId: learnerId,
    type: 'booking',
    amount: -offer.creditCost,
    createdAt: nowIso,
    bookingId,
    offerId: offer.id,
    offerTitle: offer.title,
    note: `Booked session with ${mentor?.name ?? 'Mentor'}`,
  };

  const nextOffers = state.offers.map((o) =>
    o.id !== offerId
      ? o
      : {
          ...o,
          slots: o.slots.map((s) =>
            s.id !== slotId ? s : { ...s, bookedByBookingId: bookingId },
          ),
        },
  );

  const nextState: SkillSwapState = {
    ...state,
    nextBookingSeq: state.nextBookingSeq + 1,
    nextLedgerSeq: state.nextLedgerSeq + 1,
    offers: nextOffers,
    bookings: [newBooking, ...state.bookings],
    ledger: [newLedgerEntry, ...state.ledger],
  };

  return {
    ok: true,
    message: `Booking confirmed! ID: ${bookingId} (${offer.creditCost} credits deducted).`,
    data: newBooking,
    state: nextState,
  };
}

export function cancelBooking(
  state: SkillSwapState,
  bookingId: string,
  actorMemberId: string,
  now = Date.now(),
): ActionResult<{ refundAmount: number; isFullRefund: boolean }> {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, message: 'Booking not found.', state };
  }
  if (booking.learnerId !== actorMemberId) {
    return { ok: false, message: 'You can only cancel your own bookings.', state };
  }
  if (booking.status !== 'Booked') {
    return {
      ok: false,
      message: `Cannot cancel: this session is already ${booking.status}.`,
      state,
    };
  }

  const { refundAmount, isFullRefund } = computeCancellationRefund(
    booking.creditCost,
    booking.startTime,
    now,
  );
  const nowIso = new Date(now).toISOString();
  const txId = `TX-${state.nextLedgerSeq}`;

  const refundEntry: LedgerEntry = {
    id: txId,
    memberId: booking.learnerId,
    type: 'refund',
    amount: refundAmount,
    createdAt: nowIso,
    bookingId: booking.id,
    offerId: booking.offerId,
    offerTitle: booking.skillTitle,
    note: isFullRefund
      ? 'Cancelled ≥ 2 hours before start (100% refund)'
      : 'Cancelled < 2 hours before start (50% refund, rounded down)',
  };

  const nextState: SkillSwapState = {
    ...state,
    nextLedgerSeq: state.nextLedgerSeq + 1,
    bookings: state.bookings.map((b) =>
      b.id !== bookingId
        ? b
        : {
            ...b,
            status: 'Cancelled',
            cancelledAt: nowIso,
            refundAmount,
          },
    ),
    offers: state.offers.map((o) =>
      o.id !== booking.offerId
        ? o
        : {
            ...o,
            slots: o.slots.map((s) =>
              s.id !== booking.slotId ? s : { ...s, bookedByBookingId: null },
            ),
          },
    ),
    ledger: [refundEntry, ...state.ledger],
  };

  return {
    ok: true,
    message: isFullRefund
      ? `Session ${booking.id} cancelled. Full refund of ${refundAmount} credit(s) issued and slot reopened.`
      : `Session ${booking.id} cancelled (< 2h rule). Refunded ${refundAmount} credit(s) (50% rounded down) and slot reopened.`,
    data: { refundAmount, isFullRefund },
    state: nextState,
  };
}

export function completeBooking(
  state: SkillSwapState,
  bookingId: string,
  actorMentorId: string,
  now = Date.now(),
): ActionResult<Booking> {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, message: 'Booking not found.', state };
  }
  if (booking.mentorId !== actorMentorId) {
    return { ok: false, message: 'Only the mentor of this offer can mark it completed.', state };
  }
  if (booking.status === 'Cancelled') {
    return {
      ok: false,
      message: 'Not allowed: a Cancelled session cannot be marked as Completed.',
      state,
    };
  }
  if (booking.status === 'Completed') {
    return {
      ok: false,
      message: 'This session has already been marked as Completed.',
      state,
    };
  }

  const startMs = new Date(booking.startTime).getTime();
  if (now < startMs) {
    return {
      ok: false,
      message: 'Not allowed: a session can only be marked Completed after its start time.',
      state,
    };
  }

  const nowIso = new Date(now).toISOString();
  const txId = `TX-${state.nextLedgerSeq}`;
  const learner = state.members.find((m) => m.id === booking.learnerId);

  const earningEntry: LedgerEntry = {
    id: txId,
    memberId: booking.mentorId,
    type: 'earning',
    amount: booking.creditCost,
    createdAt: nowIso,
    bookingId: booking.id,
    offerId: booking.offerId,
    offerTitle: booking.skillTitle,
    note: `Completed mentoring session with ${learner?.name ?? 'Learner'}`,
  };

  const updatedBooking: Booking = {
    ...booking,
    status: 'Completed',
    completedAt: nowIso,
  };

  const nextState: SkillSwapState = {
    ...state,
    nextLedgerSeq: state.nextLedgerSeq + 1,
    bookings: state.bookings.map((b) => (b.id === bookingId ? updatedBooking : b)),
    ledger: [earningEntry, ...state.ledger],
  };

  return {
    ok: true,
    message: `Session ${booking.id} marked Completed! +${booking.creditCost} credits added to your wallet.`,
    data: updatedBooking,
    state: nextState,
  };
}

export function rateBooking(
  state: SkillSwapState,
  bookingId: string,
  actorLearnerId: string,
  score: number,
  now = Date.now(),
): ActionResult {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, message: 'Booking not found.', state };
  }
  if (booking.learnerId !== actorLearnerId) {
    return { ok: false, message: 'Only the learner who attended can rate this session.', state };
  }
  if (booking.status !== 'Completed') {
    return { ok: false, message: 'You can only rate a session after it is Completed.', state };
  }
  if (booking.rating !== null) {
    return { ok: false, message: 'Rating blocked: you have already rated this session.', state };
  }
  if (!Number.isInteger(score) || score < 1 || score > 5) {
    return { ok: false, message: 'Please select a valid rating from 1 to 5.', state };
  }

  const nowIso = new Date(now).toISOString();
  const nextState: SkillSwapState = {
    ...state,
    bookings: state.bookings.map((b) =>
      b.id !== bookingId ? b : { ...b, rating: score },
    ),
    offers: state.offers.map((o) =>
      o.id !== booking.offerId
        ? o
        : {
            ...o,
            ratings: [
              ...o.ratings,
              {
                bookingId: booking.id,
                learnerId: actorLearnerId,
                score,
                createdAt: nowIso,
              },
            ],
          },
    ),
  };

  return {
    ok: true,
    message: `Thank you! Rated ${score}/5 stars and updated the offer rating.`,
    state: nextState,
  };
}

export function createOffer(
  state: SkillSwapState,
  mentorId: string,
  input: CreateOfferInput,
  now = Date.now(),
): ActionResult<SkillOffer> {
  const title = input.title.trim();
  const description = input.description.trim();

  if (title.length < 3) {
    return { ok: false, message: 'Please enter a skill title (at least 3 characters).', state };
  }
  if (!input.category) {
    return { ok: false, message: 'Please choose a category.', state };
  }
  if (!['Beginner', 'Intermediate', 'Advanced'].includes(input.level)) {
    return { ok: false, message: 'Please choose a valid level.', state };
  }
  if (input.duration !== 30 && input.duration !== 60) {
    return { ok: false, message: 'Duration must be 30 or 60 minutes.', state };
  }
  if (!Number.isInteger(input.creditCost) || input.creditCost < 1 || input.creditCost > 5) {
    return { ok: false, message: 'Credit cost must be a whole number between 1 and 5.', state };
  }
  if (!input.slotStartTimes || input.slotStartTimes.length === 0) {
    return {
      ok: false,
      message: 'Please add at least one valid future time slot.',
      state,
    };
  }

  const seenTimes = new Set<number>();
  const validSlots = [];
  let slotSeq = state.nextSlotSeq;

  for (const rawTime of input.slotStartTimes) {
    const ms = new Date(rawTime).getTime();
    if (Number.isNaN(ms)) {
      return { ok: false, message: 'One or more time slots have an invalid date/time.', state };
    }
    if (ms <= now) {
      return { ok: false, message: 'All time slots must be in the future.', state };
    }
    if (seenTimes.has(ms)) {
      return { ok: false, message: 'Duplicate time slots are not allowed on the same offer.', state };
    }
    seenTimes.add(ms);
    validSlots.push({
      id: `slot-${slotSeq}`,
      startTime: new Date(ms).toISOString(),
      bookedByBookingId: null,
    });
    slotSeq += 1;
  }

  validSlots.sort(
    (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime(),
  );

  const offerId = `off-${state.nextOfferSeq}`;
  const newOffer: SkillOffer = {
    id: offerId,
    title,
    description: description || `Peer mentoring session on ${title}.`,
    mentorId,
    category: input.category,
    level: input.level,
    duration: input.duration,
    creditCost: input.creditCost,
    slots: validSlots,
    ratings: [],
    createdAt: new Date(now).toISOString(),
  };

  const nextState: SkillSwapState = {
    ...state,
    nextOfferSeq: state.nextOfferSeq + 1,
    nextSlotSeq: slotSeq,
    offers: [newOffer, ...state.offers],
  };

  return {
    ok: true,
    message: `Offer "${title}" published with ${validSlots.length} open slot(s).`,
    data: newOffer,
    state: nextState,
  };
}
