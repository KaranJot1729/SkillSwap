import React from 'react';
import { ArrowRight, CheckCircle2, Database, Layers } from 'lucide-react';
import { ROLL_NUMBER } from '../data/seed';
import { ActiveTab } from './Navbar';

interface AboutPageProps {
  onNavigate: (page: ActiveTab) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  return (
    <div className="animate-fade-up space-y-8">
      <section className="max-w-3xl space-y-3">
        <p className="text-[11px] font-bold tracking-widest text-[#3478bb] uppercase dark:text-[#6dcaee]">
          ABOUT SKILLSWAP
        </p>
        <h1 className="font-display text-4xl font-semibold tracking-tight text-[#212121] sm:text-5xl dark:text-white">
          Peer tutoring powered by{' '}
          <em className="italic text-[#3478bb] dark:text-[#6dcaee]">time credits</em>
        </h1>
        <p className="text-base leading-relaxed text-[#595959] dark:text-stone-300">
          Built for the SkillSwap Peer Skill Exchange &amp; Time-Credit Platform challenge (Roll Number{' '}
          <strong className="font-mono-num text-[#212121] dark:text-[#f5c738]">{ROLL_NUMBER}</strong>).
        </p>
      </section>

      <div className="grid gap-5 md:grid-cols-2">
        <div className="rounded-3xl border border-[#e7e4db] bg-white p-6 card-shadow dark:border-stone-800 dark:bg-stone-900">
          <Database className="h-5 w-5 text-[#3478bb]" />
          <h2 className="font-display mt-3 text-xl font-semibold text-[#212121] dark:text-white">
            Credit &amp; Persistence Architecture
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-[#595959] dark:text-stone-300">
            All booking, cancellation, completion, rating, and offer creation rules live inside a single pure domain engine. Every member&apos;s balance is calculated directly from their 10 starting credits plus the sum of their ledger transactions, and all state persists in browser <code className="font-mono-num">localStorage</code> across page refreshes.
          </p>
        </div>

        <div className="rounded-3xl border border-[#e7e4db] bg-white p-6 card-shadow dark:border-stone-800 dark:bg-stone-900">
          <Layers className="h-5 w-5 text-[#5cbf7a]" />
          <h2 className="font-display mt-3 text-xl font-semibold text-[#212121] dark:text-white">
            Quick Demo Walkthrough
          </h2>
          <ul className="mt-3 space-y-2 text-xs text-[#595959] dark:text-stone-300">
            {[
              'Use Aarav (10 cr) in Explore Skills to book a 3-credit session → balance updates to 7.',
              'Switch to Maya (4 cr) and try booking a 5-credit session → blocked clearly.',
              'Cancel Maya’s BK-1001 (< 2h away) → refunds 1 credit (50% of 3 rounded down) & reopens slot.',
              'Switch to Rohan in Mentor Desk → mark BK-1002 Completed (+3 cr earned).',
              'Switch back to Maya in My Sessions → submit a 1–5 star rating once.',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#5cbf7a]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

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
          onClick={() => onNavigate('wallet')}
          className="rounded-full border border-[#e7e4db] bg-white px-7 py-3 text-sm font-bold text-[#212121] hover:bg-[#f2f0e9] dark:border-stone-700 dark:bg-stone-900 dark:text-white"
        >
          Inspect Credit Wallet
        </button>
      </div>
    </div>
  );
};
