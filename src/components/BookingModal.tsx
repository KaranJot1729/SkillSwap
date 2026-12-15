import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Coins,
  X,
} from 'lucide-react';
import { MAX_ACTIVE_BOOKINGS } from '../data/seed';
import { validateBooking } from '../engine/skillSwapEngine';
import { Booking, Member, SkillOffer, SkillSwapState } from '../types';
import { formatRelativeTimeHint, formatSlotDateTime } from '../utils/format';

interface BookingModalProps {
  offer: SkillOffer;
  mentor: Member | undefined;
  state: SkillSwapState;
  activeMember: Member;
  balance: number;
  activeBookingsCount: number;
  onClose: () => void;
  onConfirmBooking: (offerId: string, slotId: string) => {
    ok: boolean;
    message: string;
    data?: Booking;
  };
  onGoToSessions: () => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  offer,
  mentor,
  state,
  activeMember,
  balance,
  activeBookingsCount,
  onClose,
  onConfirmBooking,
  onGoToSessions,
}) => {
  const now = Date.now();

  const sortedSlots = useMemo(() => {
    return offer.slots
      .slice()
      .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
  }, [offer.slots]);

  const firstOpenSlot = sortedSlots.find(
    (s) => s.bookedByBookingId === null && new Date(s.startTime).getTime() > now,
  );

  const [selectedSlotId, setSelectedSlotId] = useState<string>(
    firstOpenSlot?.id ?? sortedSlots[0]?.id ?? '',
  );
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  const liveValidation = useMemo(() => {
    if (!selectedSlotId) return { valid: false, reason: 'Please select a time slot.' };
    return validateBooking(state, activeMember.id, offer.id, selectedSlotId, Date.now());
  }, [state, activeMember.id, offer.id, selectedSlotId]);

  const handleConfirm = () => {
    setSubmitError(null);
    const res = onConfirmBooking(offer.id, selectedSlotId);
    if (!res.ok) {
      setSubmitError(res.message);
      return;
    }
    if (res.data) {
      setConfirmedBooking(res.data);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#212121]/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div className="animate-modal-pop w-full max-w-lg overflow-hidden rounded-3xl border border-[#e7e4db] bg-[#fafaf7] shadow-2xl dark:border-stone-800 dark:bg-stone-900">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-[#e7e4db] bg-white p-6 dark:border-stone-800 dark:bg-stone-950">
          <div>
            <p className="text-[11px] font-bold tracking-widest text-[#3478bb] uppercase dark:text-[#6dcaee]">
              SESSION BOOKING · {offer.category} · {offer.level}
            </p>
            <h2
              id="booking-modal-title"
              className="font-display mt-1 text-xl font-semibold text-[#212121] dark:text-white"
            >
              {offer.title}
            </h2>
            <p className="mt-1 text-xs text-[#595959] dark:text-stone-400">
              Mentor: <strong className="text-[#212121] dark:text-stone-200">{mentor?.name}</strong> ·{' '}
              {offer.duration} min · {offer.creditCost} credit{offer.creditCost === 1 ? '' : 's'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking dialog"
            className="rounded-full border border-[#e7e4db] p-1.5 text-[#595959] transition hover:bg-[#f2f0e9] hover:text-[#212121] dark:border-stone-700 dark:text-stone-400 dark:hover:bg-stone-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {confirmedBooking ? (
          <div className="space-y-4 p-6 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#f0f1e1] text-[#3d8053] dark:bg-emerald-950 dark:text-emerald-400">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <div>
              <h3 className="font-display text-xl font-semibold text-[#212121] dark:text-white">
                Session Confirmed!
              </h3>
              <p className="mt-1 text-sm text-[#595959] dark:text-stone-300">
                Your time credits were deducted and recorded in your ledger.
              </p>
            </div>
            <div className="rounded-2xl border border-[#dcdcbc] bg-[#f0f1e1] p-4 text-left text-xs dark:border-emerald-900 dark:bg-emerald-950/30">
              <div className="flex justify-between py-1">
                <span className="text-[#595959] dark:text-stone-400">Booking ID</span>
                <span className="font-mono-num font-bold text-[#3d8053] dark:text-emerald-300">
                  {confirmedBooking.id}
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-[#595959] dark:text-stone-400">When</span>
                <span className="font-semibold text-[#212121] dark:text-stone-200">
                  {formatSlotDateTime(confirmedBooking.startTime)}
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-[#595959] dark:text-stone-400">Credits Deducted</span>
                <span className="font-mono-num font-bold text-[#212121] dark:text-white">
                  -{confirmedBooking.creditCost} cr
                </span>
              </div>
            </div>
            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 rounded-full border border-[#e7e4db] bg-white py-2.5 text-sm font-bold text-[#212121] hover:bg-[#f2f0e9] dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200"
              >
                Back to Marketplace
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onGoToSessions();
                }}
                className="flex-1 rounded-full bg-[#f5c738] py-2.5 text-sm font-bold text-[#212121] hover:brightness-95"
              >
                View My Sessions
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4 p-6">
            {/* Learner Summary */}
            <div className="grid grid-cols-2 gap-3 rounded-2xl border border-[#e7e4db] bg-white p-3.5 text-xs dark:border-stone-800 dark:bg-stone-950">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f0f1e1] text-[#3d8053]">
                  <Coins className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-[#595959] dark:text-stone-400">Your Balance</p>
                  <p className="font-mono-num font-bold text-[#212121] dark:text-white">
                    {balance} credits
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#e4f1fb] text-[#3478bb]">
                  <Clock className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-[#595959] dark:text-stone-400">Active Bookings</p>
                  <p className="font-mono-num font-bold text-[#212121] dark:text-white">
                    {activeBookingsCount} / {MAX_ACTIVE_BOOKINGS}
                  </p>
                </div>
              </div>
            </div>

            {/* Slot Picker */}
            <div>
              <p className="mb-2 flex items-center gap-1.5 text-xs font-bold text-[#212121] dark:text-stone-200">
                <Calendar className="h-3.5 w-3.5 text-[#3478bb]" />
                Choose an available time slot
              </p>
              <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
                {sortedSlots.map((slot) => {
                  const isTaken = slot.bookedByBookingId !== null;
                  const isPast = new Date(slot.startTime).getTime() <= now;
                  const isSelected = slot.id === selectedSlotId;

                  return (
                    <button
                      key={slot.id}
                      type="button"
                      onClick={() => {
                        setSelectedSlotId(slot.id);
                        setSubmitError(null);
                      }}
                      className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left text-xs transition ${
                        isSelected
                          ? 'border-[#3478bb] bg-[#e4f1fb] ring-1 ring-[#3478bb] dark:border-[#6dcaee] dark:bg-sky-950/40'
                          : isTaken || isPast
                            ? 'border-[#e7e4db] bg-[#f2f0e9] text-[#595959] dark:border-stone-800 dark:bg-stone-950 dark:text-stone-500'
                            : 'border-[#e7e4db] bg-white hover:border-[#3478bb] dark:border-stone-700 dark:bg-stone-950'
                      }`}
                    >
                      <div>
                        <p
                          className={`font-bold ${
                            isTaken || isPast
                              ? 'line-through'
                              : 'text-[#212121] dark:text-white'
                          }`}
                        >
                          {formatSlotDateTime(slot.startTime)}
                        </p>
                        <p className="text-[11px] text-[#595959] dark:text-stone-400">
                          {formatRelativeTimeHint(slot.startTime, now)} · {offer.duration} min
                        </p>
                      </div>
                      {isTaken ? (
                        <span className="rounded-full bg-[#fdebdc] px-2.5 py-0.5 text-[10px] font-bold text-[#b03a24]">
                          Taken
                        </span>
                      ) : isPast ? (
                        <span className="rounded-full bg-[#e7e4db] px-2.5 py-0.5 text-[10px] font-bold text-[#595959]">
                          Past
                        </span>
                      ) : (
                        <span className="rounded-full bg-[#f0f1e1] px-2.5 py-0.5 text-[10px] font-bold text-[#3d8053]">
                          Available
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {(!liveValidation.valid || submitError) && (
              <div className="flex items-start gap-2.5 rounded-2xl border border-[#f8d5b6] bg-[#fdebdc] p-3.5 text-xs text-[#b03a24] dark:border-rose-900/70 dark:bg-rose-950/40 dark:text-rose-200">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <p className="font-bold">Booking Blocked</p>
                  <p className="mt-0.5">{submitError ?? liveValidation.reason}</p>
                </div>
              </div>
            )}

            <div className="flex gap-2.5 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 rounded-full border border-[#e7e4db] bg-white py-2.5 text-sm font-bold text-[#212121] hover:bg-[#f2f0e9] dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                className={`flex-1 rounded-full py-2.5 text-sm font-bold transition ${
                  liveValidation.valid
                    ? 'bg-[#f5c738] text-[#212121] hover:brightness-95'
                    : 'bg-[#e7e4db] text-[#595959] dark:bg-stone-700 dark:text-stone-300'
                }`}
              >
                Confirm Booking ({offer.creditCost} cr)
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
