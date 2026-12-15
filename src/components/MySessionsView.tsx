import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  Star,
  XCircle,
} from 'lucide-react';
import { computeCancellationRefund } from '../engine/skillSwapEngine';
import { Booking, BookingStatus, Member } from '../types';
import { formatRelativeTimeHint, formatSlotDateTime } from '../utils/format';

interface MySessionsViewProps {
  activeMember: Member;
  bookings: Booking[];
  members: Member[];
  onCancelBooking: (bookingId: string) => void;
  onRateBooking: (bookingId: string, score: number) => void;
  onGoToMarketplace: () => void;
}

const STATUS_BADGES: Record<BookingStatus, string> = {
  Booked:
    'bg-[#e4f1fb] text-[#1f4e79] border-[#c9e2f5] dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800/60',
  Completed:
    'bg-[#f0f1e1] text-[#3d8053] border-[#dcdcbc] dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60',
  Cancelled:
    'bg-[#f2f0e9] text-[#595959] border-[#e7e4db] dark:bg-stone-800 dark:text-stone-400 dark:border-stone-700',
};

export const MySessionsView: React.FC<MySessionsViewProps> = ({
  activeMember,
  bookings,
  members,
  onCancelBooking,
  onRateBooking,
  onGoToMarketplace,
}) => {
  const [statusFilter, setStatusFilter] = useState<'All' | BookingStatus>('All');
  const [draftRatings, setDraftRatings] = useState<Record<string, number>>({});
  const now = Date.now();

  const memberMap = useMemo(() => {
    const map = new Map<string, Member>();
    members.forEach((m) => map.set(m.id, m));
    return map;
  }, [members]);

  const myBookings = useMemo(() => {
    return bookings
      .filter((b) => b.learnerId === activeMember.id)
      .slice()
      .sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime());
  }, [bookings, activeMember.id]);

  const filteredBookings = useMemo(() => {
    if (statusFilter === 'All') return myBookings;
    return myBookings.filter((b) => b.status === statusFilter);
  }, [myBookings, statusFilter]);

  const upcomingBooked = useMemo(() => {
    return myBookings
      .filter((b) => b.status === 'Booked')
      .slice()
      .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
  }, [myBookings]);

  return (
    <div className="animate-fade-up space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold tracking-widest text-[#3478bb] uppercase dark:text-[#6dcaee]">
            YOUR LEARNING SCHEDULE
          </p>
          <h1 className="font-display mt-1 text-3xl font-semibold text-[#212121] dark:text-white">
            My Sessions
          </h1>
          <p className="mt-1 text-sm text-[#595959] dark:text-stone-400">
            Track bookings for <strong className="text-[#212121] dark:text-white">{activeMember.name}</strong>, manage cancellations, and rate completed lessons.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5 rounded-full border border-[#e7e4db] bg-[#f2f0e9] p-1 dark:border-stone-800 dark:bg-stone-900">
          {(['All', 'Booked', 'Completed', 'Cancelled'] as const).map((tab) => {
            const count =
              tab === 'All'
                ? myBookings.length
                : myBookings.filter((b) => b.status === tab).length;
            const active = statusFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  active
                    ? 'bg-[#212121] text-[#fafaf7] dark:bg-[#f5c738] dark:text-[#212121]'
                    : 'text-[#595959] hover:text-[#212121] dark:text-stone-300'
                }`}
              >
                {tab} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Upcoming Calendar Strip */}
      {upcomingBooked.length > 0 && (
        <section className="rounded-3xl border border-[#c9e2f5] bg-[#e4f1fb] p-5 dark:border-sky-900/60 dark:bg-sky-950/20">
          <p className="mb-3 flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#1f4e79] uppercase dark:text-sky-300">
            <Calendar className="h-3.5 w-3.5" />
            Upcoming Active Bookings ({upcomingBooked.length}/3)
          </p>
          <div className="grid gap-3 sm:grid-cols-3">
            {upcomingBooked.map((b) => (
              <div
                key={b.id}
                className="rounded-2xl border border-[#e7e4db] bg-white p-3.5 text-xs card-shadow dark:border-stone-800 dark:bg-stone-900"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono-num font-bold text-[#3478bb] dark:text-[#6dcaee]">
                    {b.id}
                  </span>
                  <span className="text-[11px] font-semibold text-[#595959] dark:text-stone-400">
                    {formatRelativeTimeHint(b.startTime, now)}
                  </span>
                </div>
                <p className="font-display mt-1 truncate text-sm font-semibold text-[#212121] dark:text-white">
                  {b.skillTitle}
                </p>
                <p className="mt-0.5 text-[11px] text-[#595959] dark:text-stone-400">
                  {formatSlotDateTime(b.startTime)}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Sessions List */}
      {filteredBookings.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#e7e4db] bg-white p-12 text-center dark:border-stone-700 dark:bg-stone-900">
          <p className="font-display text-lg font-semibold text-[#212121] dark:text-white">
            No {statusFilter === 'All' ? '' : `${statusFilter.toLowerCase()} `}sessions yet
          </p>
          <p className="mt-1 text-sm text-[#595959] dark:text-stone-400">
            Browse the skills catalogue to book your next peer learning session.
          </p>
          <button
            type="button"
            onClick={onGoToMarketplace}
            className="mt-4 rounded-full bg-[#f5c738] px-6 py-2.5 text-xs font-bold text-[#212121] hover:brightness-95"
          >
            Open Marketplace →
          </button>
        </div>
      ) : (
        <div className="space-y-3.5">
          {filteredBookings.map((booking, idx) => {
            const mentor = memberMap.get(booking.mentorId);
            const refundInfo = computeCancellationRefund(
              booking.creditCost,
              booking.startTime,
              now,
            );
            const selectedScore = draftRatings[booking.id] ?? 5;

            return (
              <article
                key={booking.id}
                style={{ animationDelay: `${idx * 45}ms` }}
                className="animate-fade-up flex flex-col justify-between gap-4 rounded-3xl border border-[#e7e4db] bg-white p-5 card-shadow sm:flex-row sm:items-center dark:border-stone-800 dark:bg-stone-900"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#f2f0e9] px-2.5 py-0.5 font-mono-num text-xs font-bold text-[#212121] dark:bg-stone-800 dark:text-stone-200">
                      {booking.id}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${STATUS_BADGES[booking.status]}`}
                    >
                      {booking.status}
                    </span>
                    <span className="font-mono-num text-xs font-bold text-[#3478bb] dark:text-[#6dcaee]">
                      {booking.creditCost} cr
                    </span>
                  </div>

                  <h3 className="font-display text-lg font-semibold text-[#212121] dark:text-white">
                    {booking.skillTitle}
                  </h3>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#595959] dark:text-stone-400">
                    <span>
                      Mentor: <strong className="text-[#212121] dark:text-stone-200">{mentor?.name}</strong>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {formatSlotDateTime(booking.startTime)} ({booking.duration}m ·{' '}
                      {formatRelativeTimeHint(booking.startTime, now)})
                    </span>
                  </div>

                  {booking.status === 'Booked' && (
                    <div
                      className={`mt-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold ${
                        refundInfo.isFullRefund
                          ? 'bg-[#f0f1e1] text-[#3d8053] dark:bg-emerald-950/40 dark:text-emerald-300'
                          : 'bg-[#fdebdc] text-[#b03a24] dark:bg-amber-950/40 dark:text-amber-300'
                      }`}
                    >
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                      {refundInfo.isFullRefund
                        ? `≥ 2h left: cancelling returns full ${refundInfo.refundAmount} cr`
                        : `< 2h left: cancelling returns 50% rounded down (${refundInfo.refundAmount} cr)`}
                    </div>
                  )}

                  {booking.status === 'Cancelled' && (
                    <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-[#595959] dark:text-stone-400">
                      <XCircle className="h-3.5 w-3.5" />
                      Refunded {booking.refundAmount ?? 0} credit(s) to ledger; slot reopened.
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
                  {booking.status === 'Booked' && (
                    <button
                      type="button"
                      onClick={() => onCancelBooking(booking.id)}
                      className="rounded-full border border-[#f8d5b6] bg-[#fdebdc] px-4 py-2 text-xs font-bold text-[#b03a24] transition hover:brightness-95 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300"
                    >
                      Cancel Session ({refundInfo.refundAmount} cr refund)
                    </button>
                  )}

                  {booking.status === 'Completed' && booking.rating === null && (
                    <div className="flex flex-wrap items-center gap-2 rounded-full border border-[#f5c738] bg-[#f5c738]/20 px-3 py-1.5 dark:border-amber-900/60 dark:bg-amber-950/30">
                      <div className="flex items-center gap-0.5" role="group" aria-label="Select star rating">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() =>
                              setDraftRatings((prev) => ({ ...prev, [booking.id]: star }))
                            }
                            aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
                            className="p-0.5 transition hover:scale-110"
                          >
                            <Star
                              className={`h-4 w-4 ${
                                star <= selectedScore
                                  ? 'fill-[#f5c738] text-[#ef8f45]'
                                  : 'text-[#e7e4db] dark:text-stone-600'
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => onRateBooking(booking.id, selectedScore)}
                        className="rounded-full bg-[#212121] px-3 py-1 text-xs font-bold text-[#fafaf7] hover:opacity-90 dark:bg-[#f5c738] dark:text-[#212121]"
                      >
                        Submit {selectedScore}★
                      </button>
                    </div>
                  )}

                  {booking.status === 'Completed' && booking.rating !== null && (
                    <div className="inline-flex items-center gap-1.5 rounded-full border border-[#dcdcbc] bg-[#f0f1e1] px-3.5 py-1.5 text-xs font-bold text-[#3d8053] dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Rated {booking.rating}/5 ★</span>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
