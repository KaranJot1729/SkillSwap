import { describe, expect, it } from 'vitest';
import { createSeedState } from '../data/seed';
import {
  bookSlot,
  cancelBooking,
  completeBooking,
  createOffer,
  getMemberBalance,
  getMemberLedger,
  getOfferAverageRating,
  isOfferFullyBooked,
  rateBooking,
} from './skillSwapEngine';

describe('SkillSwap Domain Engine — All Evaluation & Self-Test Scenarios', () => {
  const fixedNow = new Date('2026-12-15T10:00:00.000Z').getTime();

  it('Scenario 1: Book a 3-credit session with 10 credits -> balance becomes 7, ledger records booking', () => {
    const state = createSeedState(fixedNow);
    expect(getMemberBalance(state, 'm-aarav')).toBe(10);

    const res = bookSlot(state, 'm-aarav', 'off-2', 'slot-104', fixedNow);
    expect(res.ok).toBe(true);
    expect(res.data?.id).toBe('BK-1004');
    expect(getMemberBalance(res.state, 'm-aarav')).toBe(7);

    const ledger = getMemberLedger(res.state, 'm-aarav');
    expect(ledger).toHaveLength(1);
    expect(ledger[0].type).toBe('booking');
    expect(ledger[0].amount).toBe(-3);
    expect(ledger[0].bookingId).toBe('BK-1004');
    // Credits do not reach mentor on booking
    expect(getMemberBalance(res.state, 'm-maya')).toBe(4);
  });

  it('Scenario 2: Book a 5-credit session with 4 credits -> blocked (not enough credits)', () => {
    const state = createSeedState(fixedNow);
    // Maya starts seed with 4 credits (10 - 3 - 3)
    expect(getMemberBalance(state, 'm-maya')).toBe(4);

    const res = bookSlot(state, 'm-maya', 'off-6', 'slot-114', fixedNow);
    expect(res.ok).toBe(false);
    expect(res.message.toLowerCase()).toContain('not enough credits');
    expect(getMemberBalance(res.state, 'm-maya')).toBe(4);
  });

  it('Scenario 3: Book your own offer -> blocked with clear message', () => {
    const state = createSeedState(fixedNow);
    const res = bookSlot(state, 'm-aarav', 'off-1', 'slot-101', fixedNow);
    expect(res.ok).toBe(false);
    expect(res.message.toLowerCase()).toContain('own skill offer');
  });

  it('Scenario 4: Book a slot already taken by someone else or past -> blocked', () => {
    const state = createSeedState(fixedNow);
    expect(isOfferFullyBooked(state.offers.find((o) => o.id === 'off-4')!, fixedNow)).toBe(true);

    // slot-110 is booked by Sneha (BK-1003)
    const takenRes = bookSlot(state, 'm-aarav', 'off-4', 'slot-110', fixedNow);
    expect(takenRes.ok).toBe(false);
    expect(takenRes.message.toLowerCase()).toContain('already booked');

    // slot-107 is in the past AND booked; let's also test an unbooked past slot
    const stateWithPast = {
      ...state,
      offers: state.offers.map((o) =>
        o.id === 'off-2'
          ? {
              ...o,
              slots: [
                ...o.slots,
                {
                  id: 'slot-past',
                  startTime: new Date(fixedNow - 60_000).toISOString(),
                  bookedByBookingId: null,
                },
              ],
            }
          : o,
      ),
    };
    const pastRes = bookSlot(stateWithPast, 'm-aarav', 'off-2', 'slot-past', fixedNow);
    expect(pastRes.ok).toBe(false);
    expect(pastRes.message.toLowerCase()).toContain('past');
  });

  it('Scenario 5: Hold 3 active bookings and try a fourth -> blocked (booking limit reached)', () => {
    let state = createSeedState(fixedNow);
    // Aarav books 3 inexpensive non-overlapping sessions (cost 1 + 3 + 3 = 7 <= 10)
    const r1 = bookSlot(state, 'm-aarav', 'off-12', 'slot-127', fixedNow);
    expect(r1.ok).toBe(true);
    state = r1.state;

    const r2 = bookSlot(state, 'm-aarav', 'off-2', 'slot-105', fixedNow);
    expect(r2.ok).toBe(true);
    state = r2.state;

    const r3 = bookSlot(state, 'm-aarav', 'off-3', 'slot-108', fixedNow);
    expect(r3.ok).toBe(true);
    state = r3.state;

    // 4th booking attempt should be blocked
    const r4 = bookSlot(state, 'm-aarav', 'off-5', 'slot-112', fixedNow);
    expect(r4.ok).toBe(false);
    expect(r4.message.toLowerCase()).toContain('3 active bookings');
  });

  it('Scenario 6: Book two sessions at overlapping times -> second booking blocked', () => {
    const state = createSeedState(fixedNow);
    // off-2 slot-105 and off-10 slot-123 are both on day 1 at 11:00
    const r1 = bookSlot(state, 'm-aarav', 'off-2', 'slot-105', fixedNow);
    expect(r1.ok).toBe(true);

    const r2 = bookSlot(r1.state, 'm-aarav', 'off-10', 'slot-123', fixedNow);
    expect(r2.ok).toBe(false);
    expect(r2.message.toLowerCase()).toContain('conflict');
  });

  it('Scenario 7: Cancel >= 2 hours before start (cost 3) -> full refund of 3 credits; slot reopens', () => {
    const state = createSeedState(fixedNow);
    // Book off-2 slot-104 (4 hours in future, cost 3)
    const booked = bookSlot(state, 'm-aarav', 'off-2', 'slot-104', fixedNow);
    expect(booked.ok).toBe(true);
    expect(getMemberBalance(booked.state, 'm-aarav')).toBe(7);

    const cancelled = cancelBooking(booked.state, booked.data!.id, 'm-aarav', fixedNow);
    expect(cancelled.ok).toBe(true);
    expect(cancelled.data?.isFullRefund).toBe(true);
    expect(cancelled.data?.refundAmount).toBe(3);
    expect(getMemberBalance(cancelled.state, 'm-aarav')).toBe(10);

    // Slot reopened and bookable again
    const offer2 = cancelled.state.offers.find((o) => o.id === 'off-2')!;
    const reopenedSlot = offer2.slots.find((s) => s.id === 'slot-104')!;
    expect(reopenedSlot.bookedByBookingId).toBeNull();
  });

  it('Scenario 8: Cancel < 2 hours before start (cost 3) -> refund of 1 credit (50% rounded down)', () => {
    const state = createSeedState(fixedNow);
    // BK-1001 is Maya's booking starting in ~65 mins (< 2h), cost 3
    expect(getMemberBalance(state, 'm-maya')).toBe(4);

    const cancelled = cancelBooking(state, 'BK-1001', 'm-maya', fixedNow);
    expect(cancelled.ok).toBe(true);
    expect(cancelled.data?.isFullRefund).toBe(false);
    expect(cancelled.data?.refundAmount).toBe(1);
    expect(getMemberBalance(cancelled.state, 'm-maya')).toBe(5);
  });

  it('Scenario 9 & 10 & 11: Mentor completion rules + cannot cancel Completed session', () => {
    const state = createSeedState(fixedNow);

    // Scenario 10: Mentor tries to mark BK-1003 Completed BEFORE start time -> blocked
    const earlyComplete = completeBooking(state, 'BK-1003', 'm-rohan', fixedNow);
    expect(earlyComplete.ok).toBe(false);
    expect(earlyComplete.message.toLowerCase()).toContain('after its start time');

    // Scenario 11: Mentor marks BK-1002 Completed AFTER start time -> mentor wallet increases + ledger entry
    expect(getMemberBalance(state, 'm-rohan')).toBe(10);
    const doneRes = completeBooking(state, 'BK-1002', 'm-rohan', fixedNow);
    expect(doneRes.ok).toBe(true);
    expect(getMemberBalance(doneRes.state, 'm-rohan')).toBe(13);
    expect(getMemberLedger(doneRes.state, 'm-rohan')[0].type).toBe('earning');

    // Scenario 9: Learner tries to cancel Completed session -> not allowed
    const cancelDone = cancelBooking(doneRes.state, 'BK-1002', 'm-maya', fixedNow);
    expect(cancelDone.ok).toBe(false);
    expect(cancelDone.message.toLowerCase()).toContain('completed');

    // Mentor cannot mark a Cancelled session Completed
    const cancelMaya = cancelBooking(doneRes.state, 'BK-1001', 'm-maya', fixedNow);
    expect(cancelMaya.ok).toBe(true);
    const completeCancelled = completeBooking(
      cancelMaya.state,
      'BK-1001',
      'm-sneha',
      fixedNow + 3 * 60 * 60 * 1000,
    );
    expect(completeCancelled.ok).toBe(false);
    expect(completeCancelled.message.toLowerCase()).toContain('cancelled');
  });

  it('Scenario 12: Rate a completed session once; second rating blocked; offer average updates', () => {
    const state = createSeedState(fixedNow);
    const completed = completeBooking(state, 'BK-1002', 'm-rohan', fixedNow);
    expect(completed.ok).toBe(true);

    // off-3 starts with two 5-star ratings -> avg 5.0. Adding a 2-star -> (5+5+2)/3 = 4.0
    const rated = rateBooking(completed.state, 'BK-1002', 'm-maya', 2, fixedNow);
    expect(rated.ok).toBe(true);
    const offer3 = rated.state.offers.find((o) => o.id === 'off-3')!;
    expect(getOfferAverageRating(offer3)).toBe(4);

    // Second rating blocked
    const ratedTwice = rateBooking(rated.state, 'BK-1002', 'm-maya', 5, fixedNow);
    expect(ratedTwice.ok).toBe(false);
    expect(ratedTwice.message.toLowerCase()).toContain('already rated');
  });

  it('Scenario 13: Create an offer with no time slot -> rejected with error; valid offer succeeds', () => {
    const state = createSeedState(fixedNow);

    const invalid = createOffer(
      state,
      'm-aarav',
      {
        title: 'Docker Compose Deep Dive',
        description: 'Containers and networking',
        category: 'Programming',
        level: 'Intermediate',
        duration: 60,
        creditCost: 3,
        slotStartTimes: [],
      },
      fixedNow,
    );
    expect(invalid.ok).toBe(false);
    expect(invalid.message.toLowerCase()).toContain('at least one');

    const valid = createOffer(
      state,
      'm-aarav',
      {
        title: 'Docker Compose Deep Dive',
        description: 'Containers and networking',
        category: 'Programming',
        level: 'Intermediate',
        duration: 60,
        creditCost: 3,
        slotStartTimes: [new Date(fixedNow + 86_400_000).toISOString()],
      },
      fixedNow,
    );
    expect(valid.ok).toBe(true);
    expect(valid.data?.slots).toHaveLength(1);
  });
});
