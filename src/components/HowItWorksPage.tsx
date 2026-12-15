import React from 'react';
import {
  ArrowRight,
  Clock,
  Coins,
  ShieldAlert,
  Star,
} from 'lucide-react';
import { ActiveTab } from './Navbar';

interface HowItWorksPageProps {
  onNavigate: (page: ActiveTab) => void;
}

export const HowItWorksPage: React.FC<HowItWorksPageProps> = ({ onNavigate }) => {
  return (
    <div className="animate-fade-up space-y-10">
      <section className="max-w-3xl space-y-3">
        <p className="text-[11px] font-bold tracking-widest text-[#3478bb] uppercase dark:text-[#6dcaee]">
          HOW IT WORKS
        </p>
        <h1 className="font-display text-4xl font-semibold tracking-tight text-[#212121] sm:text-5xl dark:text-white">
          Fair rules for every{' '}
          <em className="italic text-[#3478bb] dark:text-[#6dcaee]">time credit</em>
        </h1>
        <p className="text-base leading-relaxed text-[#595959] dark:text-stone-300">
          SkillSwap runs on one simple principle: credits are never created out of thin air or lost. Every movement is verified and recorded in the wallet ledger.
        </p>
      </section>

      {/* 5 Booking Validation Guardrails */}
      <section className="rounded-3xl border border-[#e7e4db] bg-white p-6 card-shadow sm:p-8 dark:border-stone-800 dark:bg-stone-900">
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-5 w-5 text-[#3478bb]" />
          <h2 className="font-display text-2xl font-semibold text-[#212121] dark:text-white">
            5 Booking Guardrails Enforced Automatically
          </h2>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              title: '1. Enough Credits',
              desc: 'Your wallet must cover the offer cost (1–5 credits). Credits deduct immediately upon booking.',
              tint: 'bg-[#e4f1fb] border-[#c9e2f5] dark:bg-sky-950/30 dark:border-sky-900/50',
            },
            {
              title: '2. Open & Future Slots Only',
              desc: 'Each slot takes 1 learner only. Already-taken slots, Fully Booked offers, and past times are blocked.',
              tint: 'bg-[#f0f1e1] border-[#dcdcbc] dark:bg-emerald-950/30 dark:border-emerald-900/50',
            },
            {
              title: '3. Max 3 Active Bookings',
              desc: 'A learner can hold at most 3 Booked sessions at any time until one completes or is cancelled.',
              tint: 'bg-[#fdebdc] border-[#f8d5b6] dark:bg-amber-950/30 dark:border-amber-900/50',
            },
            {
              title: '4. No Time Overlaps',
              desc: 'Booking two sessions whose durations overlap in real time is automatically blocked.',
              tint: 'bg-[#f4e9fb] border-[#e5d0f2] dark:bg-purple-950/30 dark:border-purple-900/50',
            },
            {
              title: '5. No Self-Booking',
              desc: 'Mentors cannot book their own skill offers to inflate ratings or move credits.',
              tint: 'bg-[#f2f0e9] border-[#e7e4db] dark:bg-stone-800 dark:border-stone-700',
            },
          ].map((rule) => (
            <div key={rule.title} className={`rounded-2xl border p-5 ${rule.tint}`}>
              <h3 className="font-display text-base font-semibold text-[#212121] dark:text-white">
                {rule.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#595959] dark:text-stone-300">
                {rule.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 2-Hour Rule & Completion Lifecycle */}
      <section className="grid gap-6 md:grid-cols-3">
        <div className="rounded-3xl bg-[#f5c738] p-6 text-[#212121] card-shadow">
          <Clock className="h-6 w-6" />
          <h3 className="font-display mt-3 text-xl font-semibold">The 2-Hour Refund Rule</h3>
          <p className="mt-2 text-xs leading-relaxed opacity-90">
            Cancel <strong>2+ hours before start</strong> for a 100% credit refund. Cancel <strong>less than 2 hours before start</strong> for a 50% refund rounded down (e.g., 3 credits → 1 credit). The slot opens back up right away.
          </p>
        </div>

        <div className="rounded-3xl bg-[#6dcaee] p-6 text-[#212121] card-shadow">
          <Coins className="h-6 w-6" />
          <h3 className="font-display mt-3 text-xl font-semibold">Mentor Payouts</h3>
          <p className="mt-2 text-xs leading-relaxed opacity-90">
            Credits never go to the mentor on booking. Only after the real start time passes can the mentor mark a Booked session <strong>Completed</strong> in the Mentor Desk to receive the credits.
          </p>
        </div>

        <div className="rounded-3xl bg-[#5cbf7a] p-6 text-[#212121] card-shadow">
          <Star className="h-6 w-6" />
          <h3 className="font-display mt-3 text-xl font-semibold">Verified Single Rating</h3>
          <p className="mt-2 text-xs leading-relaxed opacity-90">
            Once a session moves to Completed, the learner can submit <strong>one rating (1–5 stars)</strong> in My Sessions, updating the offer&apos;s live average rating.
          </p>
        </div>
      </section>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => onNavigate('marketplace')}
          className="inline-flex items-center gap-2 rounded-full bg-[#f5c738] px-7 py-3 text-sm font-bold text-[#212121] card-shadow hover:brightness-95"
        >
          <span>Open Skill Marketplace</span>
          <ArrowRight className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => onNavigate('sessions')}
          className="rounded-full border border-[#e7e4db] bg-white px-7 py-3 text-sm font-bold text-[#212121] hover:bg-[#f2f0e9] dark:border-stone-700 dark:bg-stone-900 dark:text-white"
        >
          Go to My Sessions
        </button>
      </div>
    </div>
  );
};
