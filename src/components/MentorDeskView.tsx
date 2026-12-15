import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Award,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Plus,
  Trash2,
} from 'lucide-react';
import { getOpenSlots } from '../engine/skillSwapEngine';
import {
  Booking,
  CreateOfferInput,
  Member,
  SessionDuration,
  SkillCategory,
  SkillLevel,
  SkillOffer,
} from '../types';
import { formatRelativeTimeHint, formatSlotDateTime } from '../utils/format';

interface MentorDeskViewProps {
  activeMember: Member;
  offers: SkillOffer[];
  bookings: Booking[];
  members: Member[];
  onCreateOffer: (input: CreateOfferInput) => { ok: boolean; message: string };
  onCompleteBooking: (bookingId: string) => { ok: boolean; message: string };
}

function toLocalDateTimeInput(ms: number): string {
  const d = new Date(ms);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours(),
  )}:${pad(d.getMinutes())}`;
}

export const MentorDeskView: React.FC<MentorDeskViewProps> = ({
  activeMember,
  offers,
  bookings,
  members,
  onCreateOffer,
  onCompleteBooking,
}) => {
  const now = Date.now();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<SkillCategory>('Programming');
  const [level, setLevel] = useState<SkillLevel>('Beginner');
  const [duration, setDuration] = useState<SessionDuration>(60);
  const [creditCost, setCreditCost] = useState<number>(3);
  const [slotInput, setSlotInput] = useState<string>(() =>
    toLocalDateTimeInput(Date.now() + 24 * 60 * 60 * 1000),
  );
  const [slotTimes, setSlotTimes] = useState<string[]>([]);
  const [formError, setFormError] = useState<string | null>(null);

  const memberMap = useMemo(() => {
    const map = new Map<string, Member>();
    members.forEach((m) => map.set(m.id, m));
    return map;
  }, [members]);

  const myOffers = useMemo(
    () => offers.filter((o) => o.mentorId === activeMember.id),
    [offers, activeMember.id],
  );

  const mentorBookings = useMemo(() => {
    return bookings
      .filter((b) => b.mentorId === activeMember.id)
      .slice()
      .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
  }, [bookings, activeMember.id]);

  const leaderboard = useMemo(() => {
    return members
      .map((m) => {
        const completedCount = bookings.filter(
          (b) => b.mentorId === m.id && b.status === 'Completed',
        ).length;
        const offerCount = offers.filter((o) => o.mentorId === m.id).length;
        return { member: m, completedCount, offerCount };
      })
      .sort((a, b) => b.completedCount - a.completedCount || b.offerCount - a.offerCount);
  }, [members, bookings, offers]);

  const addSlot = (rawValue?: string) => {
    const val = rawValue ?? slotInput;
    if (!val) {
      setFormError('Please select a valid date and time before adding a slot.');
      return;
    }
    const ms = new Date(val).getTime();
    if (Number.isNaN(ms) || ms <= Date.now()) {
      setFormError('Time slot must be strictly in the future.');
      return;
    }
    const iso = new Date(ms).toISOString();
    if (slotTimes.includes(iso)) {
      setFormError('This time slot is already added.');
      return;
    }
    setFormError(null);
    setSlotTimes((prev) =>
      [...prev, iso].sort((a, b) => new Date(a).getTime() - new Date(b).getTime()),
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const res = onCreateOffer({
      title,
      description,
      category,
      level,
      duration,
      creditCost,
      slotStartTimes: slotTimes,
    });
    if (!res.ok) {
      setFormError(res.message);
      return;
    }
    setTitle('');
    setDescription('');
    setSlotTimes([]);
  };

  return (
    <div className="animate-fade-up space-y-6">
      <div>
        <p className="text-[11px] font-bold tracking-widest text-[#3478bb] uppercase dark:text-[#6dcaee]">
          TEACH & EARN TIME CREDITS
        </p>
        <h1 className="font-display mt-1 text-3xl font-semibold text-[#212121] dark:text-white">
          Mentor Desk
        </h1>
        <p className="mt-1 text-sm text-[#595959] dark:text-stone-400">
          Publish skill offers for <strong className="text-[#212121] dark:text-white">{activeMember.name}</strong> and mark started sessions Completed to earn credits.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Create Offer Form */}
        <section className="rounded-3xl border border-[#e7e4db] bg-white p-6 card-shadow lg:col-span-5 dark:border-stone-800 dark:bg-stone-900">
          <h2 className="font-display flex items-center gap-2 text-lg font-semibold text-[#212121] dark:text-white">
            <CalendarPlus className="h-4 w-4 text-[#3478bb]" />
            Create Skill Offer
          </h2>

          <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
            <div>
              <label
                htmlFor="offer-title"
                className="mb-1 block text-xs font-bold text-[#212121] dark:text-stone-200"
              >
                Skill Title *
              </label>
              <input
                id="offer-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Git Branching & Rebasing Mastery"
                className="w-full rounded-2xl border border-[#e7e4db] bg-[#fafaf7] px-3.5 py-2.5 text-sm text-[#212121] focus:border-[#3478bb] focus:bg-white focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-white"
              />
            </div>

            <div>
              <label
                htmlFor="offer-desc"
                className="mb-1 block text-xs font-bold text-[#212121] dark:text-stone-200"
              >
                Short Description
              </label>
              <textarea
                id="offer-desc"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What will the learner walk away knowing?"
                className="w-full rounded-2xl border border-[#e7e4db] bg-[#fafaf7] px-3.5 py-2.5 text-sm text-[#212121] focus:border-[#3478bb] focus:bg-white focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="offer-category"
                  className="mb-1 block text-xs font-bold text-[#212121] dark:text-stone-200"
                >
                  Category
                </label>
                <select
                  id="offer-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as SkillCategory)}
                  className="w-full rounded-2xl border border-[#e7e4db] bg-[#fafaf7] px-3 py-2.5 text-sm text-[#212121] focus:border-[#3478bb] focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-white"
                >
                  <option value="Programming">Programming</option>
                  <option value="Design">Design</option>
                  <option value="Music">Music</option>
                  <option value="Languages">Languages</option>
                  <option value="Academics">Academics</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="offer-level"
                  className="mb-1 block text-xs font-bold text-[#212121] dark:text-stone-200"
                >
                  Level
                </label>
                <select
                  id="offer-level"
                  value={level}
                  onChange={(e) => setLevel(e.target.value as SkillLevel)}
                  className="w-full rounded-2xl border border-[#e7e4db] bg-[#fafaf7] px-3 py-2.5 text-sm text-[#212121] focus:border-[#3478bb] focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-white"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="offer-duration"
                  className="mb-1 block text-xs font-bold text-[#212121] dark:text-stone-200"
                >
                  Duration
                </label>
                <select
                  id="offer-duration"
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value) as SessionDuration)}
                  className="w-full rounded-2xl border border-[#e7e4db] bg-[#fafaf7] px-3 py-2.5 text-sm text-[#212121] focus:border-[#3478bb] focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-white"
                >
                  <option value={30}>30 minutes</option>
                  <option value={60}>60 minutes</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="offer-cost"
                  className="mb-1 block text-xs font-bold text-[#212121] dark:text-stone-200"
                >
                  Credit Cost (1–5)
                </label>
                <select
                  id="offer-cost"
                  value={creditCost}
                  onChange={(e) => setCreditCost(Number(e.target.value))}
                  className="w-full rounded-2xl border border-[#e7e4db] bg-[#fafaf7] px-3 py-2.5 font-mono-num text-sm text-[#212121] focus:border-[#3478bb] focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-white"
                >
                  {[1, 2, 3, 4, 5].map((c) => (
                    <option key={c} value={c}>
                      {c} credit{c > 1 ? 's' : ''}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Time Slots Builder */}
            <div className="rounded-2xl border border-[#e7e4db] bg-[#f2f0e9] p-3.5 dark:border-stone-800 dark:bg-stone-950">
              <label
                htmlFor="slot-datetime"
                className="mb-1.5 block text-xs font-bold text-[#212121] dark:text-stone-200"
              >
                Available Time Slots * (at least 1 future slot)
              </label>
              <div className="flex gap-2">
                <input
                  id="slot-datetime"
                  type="datetime-local"
                  value={slotInput}
                  onChange={(e) => setSlotInput(e.target.value)}
                  className="min-w-0 flex-1 rounded-full border border-[#e7e4db] bg-white px-3 py-1.5 text-xs text-[#212121] focus:border-[#3478bb] focus:outline-none dark:border-stone-700 dark:bg-stone-900 dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => addSlot()}
                  className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#212121] px-3.5 py-1.5 text-xs font-bold text-[#fafaf7] hover:opacity-90 dark:bg-[#f5c738] dark:text-[#212121]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add
                </button>
              </div>

              <div className="mt-2 flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => addSlot(toLocalDateTimeInput(Date.now() + 3 * 60 * 60 * 1000))}
                  className="rounded-full border border-[#e7e4db] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#595959] hover:border-[#3478bb] hover:text-[#212121] dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300"
                >
                  + 3 hrs from now
                </button>
                <button
                  type="button"
                  onClick={() => addSlot(toLocalDateTimeInput(Date.now() + 26 * 60 * 60 * 1000))}
                  className="rounded-full border border-[#e7e4db] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#595959] hover:border-[#3478bb] hover:text-[#212121] dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300"
                >
                  + Tomorrow
                </button>
              </div>

              {slotTimes.length > 0 && (
                <ul className="mt-3 space-y-1.5">
                  {slotTimes.map((iso) => (
                    <li
                      key={iso}
                      className="flex items-center justify-between rounded-full border border-[#e7e4db] bg-white px-3.5 py-1.5 text-xs dark:border-stone-800 dark:bg-stone-900"
                    >
                      <span className="font-semibold text-[#212121] dark:text-stone-200">
                        {formatSlotDateTime(iso)}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setSlotTimes((prev) => prev.filter((item) => item !== iso))
                        }
                        aria-label="Remove slot"
                        className="text-[#d2442b] hover:opacity-80"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {formError && (
              <div className="flex items-start gap-2 rounded-2xl border border-[#f8d5b6] bg-[#fdebdc] p-3 text-xs text-[#b03a24] dark:border-rose-900/70 dark:bg-rose-950/40 dark:text-rose-200">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full rounded-full bg-[#f5c738] py-3 text-sm font-bold text-[#212121] card-shadow transition hover:brightness-95"
            >
              Publish Skill Offer →
            </button>
          </form>
        </section>

        {/* Right: Incoming Bookings + Offers & Leaderboard */}
        <section className="space-y-6 lg:col-span-7">
          <div className="rounded-3xl border border-[#e7e4db] bg-white p-6 card-shadow dark:border-stone-800 dark:bg-stone-900">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-[#212121] dark:text-white">
                Bookings on Your Offers ({mentorBookings.length})
              </h2>
              <span className="text-xs text-[#595959] dark:text-stone-400">
                Sorted by start time
              </span>
            </div>

            {mentorBookings.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#e7e4db] p-8 text-center dark:border-stone-800">
                <p className="font-display text-sm font-semibold text-[#212121] dark:text-stone-200">
                  No bookings on your offers yet
                </p>
                <p className="mt-1 text-xs text-[#595959] dark:text-stone-400">
                  Switch to another demo member in the top bar to book one of {activeMember.name}&apos;s offers.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {mentorBookings.map((booking) => {
                  const learner = memberMap.get(booking.learnerId);
                  const hasStarted = now >= new Date(booking.startTime).getTime();

                  return (
                    <div
                      key={booking.id}
                      className="flex flex-col justify-between gap-3 rounded-2xl border border-[#e7e4db] bg-[#fafaf7] p-4 sm:flex-row sm:items-center dark:border-stone-800 dark:bg-stone-950/60"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-white px-2.5 py-0.5 font-mono-num text-xs font-bold text-[#212121] ring-1 ring-[#e7e4db] dark:bg-stone-800 dark:text-stone-200 dark:ring-stone-700">
                            {booking.id}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                              booking.status === 'Booked'
                                ? 'bg-[#e4f1fb] text-[#1f4e79] dark:bg-sky-950 dark:text-sky-300'
                                : booking.status === 'Completed'
                                  ? 'bg-[#f0f1e1] text-[#3d8053] dark:bg-emerald-950 dark:text-emerald-300'
                                  : 'bg-[#f2f0e9] text-[#595959] dark:bg-stone-800 dark:text-stone-400'
                            }`}
                          >
                            {booking.status}
                          </span>
                          <span className="font-mono-num text-xs font-bold text-[#3d8053] dark:text-emerald-400">
                            +{booking.creditCost} cr
                          </span>
                        </div>
                        <p className="font-display text-base font-semibold text-[#212121] dark:text-white">
                          {booking.skillTitle}
                        </p>
                        <p className="flex flex-wrap items-center gap-x-3 text-xs text-[#595959] dark:text-stone-400">
                          <span>
                            Learner: <strong className="text-[#212121] dark:text-stone-200">{learner?.name}</strong>
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" />
                            {formatSlotDateTime(booking.startTime)} ({formatRelativeTimeHint(booking.startTime, now)})
                          </span>
                        </p>
                      </div>

                      <div className="shrink-0">
                        {booking.status === 'Booked' && (
                          <button
                            type="button"
                            onClick={() => onCompleteBooking(booking.id)}
                            className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                              hasStarted
                                ? 'bg-[#5cbf7a] text-[#212121] hover:brightness-95'
                                : 'border border-[#e7e4db] bg-white text-[#595959] hover:bg-[#f2f0e9] dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300'
                            }`}
                          >
                            {hasStarted ? 'Mark Completed (+Credits)' : 'Mark Completed (Not Started)'}
                          </button>
                        )}
                        {booking.status === 'Completed' && (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#3d8053] dark:text-emerald-400">
                            <CheckCircle2 className="h-4 w-4" />
                            Credited +{booking.creditCost} cr
                          </span>
                        )}
                        {booking.status === 'Cancelled' && (
                          <span className="text-xs font-semibold text-[#595959]">
                            Cancelled (Cannot Complete)
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl border border-[#e7e4db] bg-white p-5 card-shadow dark:border-stone-800 dark:bg-stone-900">
              <h3 className="font-display text-base font-semibold text-[#212121] dark:text-white">
                Your Published Offers ({myOffers.length})
              </h3>
              <ul className="mt-3 space-y-2 text-xs">
                {myOffers.map((o) => {
                  const open = getOpenSlots(o, now).length;
                  return (
                    <li
                      key={o.id}
                      className="flex items-center justify-between rounded-2xl border border-[#e7e4db] bg-[#fafaf7] px-3.5 py-2.5 dark:border-stone-800 dark:bg-stone-950"
                    >
                      <span className="truncate pr-2 font-semibold text-[#212121] dark:text-stone-200">
                        {o.title}
                      </span>
                      <span className="shrink-0 font-mono-num text-[11px] font-bold text-[#3478bb] dark:text-[#6dcaee]">
                        {open} open · {o.creditCost} cr
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="rounded-3xl border border-[#e7e4db] bg-[#212121] p-5 text-[#fafaf7] card-shadow dark:border-stone-800">
              <h3 className="font-display flex items-center gap-1.5 text-base font-semibold">
                <Award className="h-4 w-4 text-[#f5c738]" />
                Top Mentors Leaderboard
              </h3>
              <ul className="mt-3 space-y-2 text-xs">
                {leaderboard.map((row, idx) => (
                  <li
                    key={row.member.id}
                    className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-3.5 py-2.5"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-mono-num font-bold text-[#f5c738]">
                        #{idx + 1}
                      </span>
                      <span className="font-semibold text-white">
                        {row.member.name}
                      </span>
                    </div>
                    <span className="font-mono-num text-[11px] font-bold text-[#5cbf7a]">
                      {row.completedCount} done · {row.offerCount} offers
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
