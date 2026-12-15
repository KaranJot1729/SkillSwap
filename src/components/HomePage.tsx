import React, { useState } from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  Building2,
  Check,
  Coins,
  GraduationCap,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import { MAX_ACTIVE_BOOKINGS, ROLL_NUMBER } from '../data/seed';
import { Booking, Member, SkillCategory, SkillOffer } from '../types';
import { ActiveTab } from './Navbar';

interface HomePageProps {
  activeMember: Member;
  balance: number;
  activeBookingsCount: number;
  completedCount: number;
  offers: SkillOffer[];
  bookings: Booking[];
  onNavigate: (page: ActiveTab, categoryFilter?: 'All' | SkillCategory) => void;
}

const HERO_TILES: Array<{
  mode: 'LEARN' | 'TEACH';
  title: string;
  category: SkillCategory;
  bgClass: string;
  rotateClass: string;
  floatClass: string;
}> = [
  {
    mode: 'LEARN',
    title: 'TypeScript & React',
    category: 'Programming',
    bgClass: 'bg-[#6dcaee] text-[#212121]',
    rotateClass: 'sm:-rotate-2',
    floatClass: 'animate-float-slow',
  },
  {
    mode: 'LEARN',
    title: 'Figma Auto-Layout',
    category: 'Design',
    bgClass: 'bg-[#f5c738] text-[#212121]',
    rotateClass: 'sm:rotate-2',
    floatClass: 'animate-float-slow-delay',
  },
  {
    mode: 'TEACH',
    title: 'Linear Algebra',
    category: 'Academics',
    bgClass: 'bg-[#5cbf7a] text-[#212121]',
    rotateClass: 'sm:-rotate-1',
    floatClass: 'animate-float-slow-delay',
  },
  {
    mode: 'LEARN',
    title: 'Conversational Spanish',
    category: 'Languages',
    bgClass: 'bg-[#eda1cf] text-[#212121]',
    rotateClass: 'sm:rotate-2',
    floatClass: 'animate-float-slow',
  },
  {
    mode: 'TEACH',
    title: 'Acoustic Guitar',
    category: 'Music',
    bgClass: 'bg-[#3478bb] text-white',
    rotateClass: 'sm:-rotate-2',
    floatClass: 'animate-float-slow',
  },
  {
    mode: 'TEACH',
    title: 'Motion Prototyping',
    category: 'Design',
    bgClass: 'bg-[#ef8f45] text-[#212121]',
    rotateClass: 'sm:rotate-1',
    floatClass: 'animate-float-slow-delay',
  },
];

export const HomePage: React.FC<HomePageProps> = ({
  activeMember,
  balance,
  activeBookingsCount,
  completedCount,
  offers,
  bookings,
  onNavigate,
}) => {
  const [swapSpin, setSwapSpin] = useState(false);

  const firstName = activeMember.name.split(' ')[0];
  const needsActionBooking = bookings.find(
    (b) => b.learnerId === activeMember.id && b.status === 'Booked',
  );

  return (
    <div className="space-y-0">
      {/* 1. HERO SECTION */}
      <section className="animate-fade-up grid items-center gap-10 pt-4 pb-16 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#e7e4db] bg-white px-3.5 py-1 text-xs font-semibold text-[#595959] shadow-2xs dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300">
            <span className="h-2 w-2 rounded-full bg-[#5cbf7a]" />
            <span>Peer Skill Exchange · Roll Number</span>
            <span className="font-mono-num font-bold text-[#212121] dark:text-[#f5c738]">
              {ROLL_NUMBER}
            </span>
          </div>

          <h1 className="font-display text-5xl font-semibold leading-[1.04] tracking-tight text-[#212121] sm:text-6xl dark:text-[#fafaf7]">
            What would you{' '}
            <em className="font-medium italic text-[#3478bb] dark:text-[#6dcaee]">
              love
            </em>{' '}
            to learn?
          </h1>

          <p className="max-w-lg text-base leading-relaxed text-[#595959] dark:text-stone-300">
            Code for an hour. Design systems. Acoustic guitar or exam prep. SkillSwap is a student peer-to-peer time-credit platform. Every new member starts with 10 credits — teach an hour to earn credits back.
          </p>

          <p className="text-sm font-bold text-[#212121] dark:text-[#fafaf7]">
            What would you teach?
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('marketplace')}
              className="inline-flex items-center gap-2 rounded-full bg-[#f5c738] px-8 py-3.5 text-sm font-bold text-[#212121] card-shadow transition duration-200 hover:-translate-y-0.5 hover:brightness-95 active:scale-95"
            >
              <span>Skill Marketplace</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('how-it-works')}
              className="inline-flex items-center gap-2 rounded-full border border-[#e7e4db] bg-white px-8 py-3.5 text-sm font-bold text-[#212121] transition duration-200 hover:bg-[#e4eef9] dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:hover:bg-stone-800"
            >
              <span>How it works</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs font-medium text-[#212121] dark:text-stone-300">
            <span className="inline-flex items-center gap-1.5">
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#5cbf7a] text-white">
                <Check className="h-2.5 w-2.5 stroke-[3]" />
              </span>
              10 credits to start
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#5cbf7a] text-white">
                <Check className="h-2.5 w-2.5 stroke-[3]" />
              </span>
              2-hour fair refund rule
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#5cbf7a] text-white">
                <Check className="h-2.5 w-2.5 stroke-[3]" />
              </span>
              {offers.length} peer skill offers ready
            </span>
          </div>

          <p className="text-xs text-[#595959] dark:text-stone-400">
            No sign-in required: switch between demo members in the header to test both learner and mentor flows.
          </p>
        </div>

        {/* Right: 6 Playful Tilted Tiles */}
        <div className="grid grid-cols-2 gap-3.5 sm:gap-4 lg:col-span-6">
          {HERO_TILES.map((tile) => (
            <button
              key={tile.title}
              type="button"
              onClick={() => onNavigate('marketplace', tile.category)}
              className={`rounded-2xl p-4 text-left card-shadow transition-all duration-300 hover:rotate-0 hover:-translate-y-1.5 hover:scale-[1.03] sm:p-5 ${tile.bgClass} ${tile.rotateClass} ${tile.floatClass}`}
            >
              <span className="block text-[10px] font-bold tracking-widest uppercase opacity-75">
                {tile.mode}
              </span>
              <span className="font-display mt-1.5 block text-lg font-semibold leading-snug sm:text-xl">
                {tile.title}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* 2. AN EXCHANGE, IN ACTION */}
      <section className="border-t border-[#e7e4db] py-16 dark:border-stone-800">
        <div className="mx-auto max-w-4xl">
          <p className="text-[11px] font-bold tracking-widest text-[#595959] uppercase dark:text-stone-400">
            AN EXCHANGE, IN ACTION
          </p>
          <h2 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#212121] sm:text-4xl dark:text-white">
            One skill for another. That&apos;s the whole idea.
          </h2>

          <div
            onMouseEnter={() => setSwapSpin(true)}
            onMouseLeave={() => setSwapSpin(false)}
            className="mt-8 flex flex-col items-center gap-4 sm:flex-row"
          >
            <div className="w-full flex-1 rounded-2xl border border-[#e7e4db] bg-white p-6 card-shadow transition duration-300 hover:-translate-y-0.5 dark:border-stone-800 dark:bg-stone-900">
              <p className="font-display text-lg font-semibold text-[#212121] dark:text-white">
                Aarav Mehta
              </p>
              <p className="mt-2 text-xs">
                <span className="font-bold text-[#3d8053] dark:text-[#5cbf7a]">Teaches</span>{' '}
                <span className="font-semibold text-[#212121] dark:text-stone-200">
                  TypeScript & React
                </span>
              </p>
              <p className="mt-1 text-xs">
                <span className="font-bold text-[#3478bb] dark:text-[#6dcaee]">Learns</span>{' '}
                <span className="font-semibold text-[#212121] dark:text-stone-200">
                  Acoustic Guitar
                </span>
              </p>
            </div>

            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#f5c738] text-[#212121] shadow-sm transition-transform duration-500 ${
                swapSpin ? 'rotate-180 scale-110' : ''
              }`}
            >
              <ArrowLeftRight className="h-4 w-4" />
            </div>

            <div className="w-full flex-1 rounded-2xl border border-[#e7e4db] bg-white p-6 card-shadow transition duration-300 hover:-translate-y-0.5 dark:border-stone-800 dark:bg-stone-900">
              <p className="font-display text-lg font-semibold text-[#212121] dark:text-white">
                Rohan Kulkarni
              </p>
              <p className="mt-2 text-xs">
                <span className="font-bold text-[#3d8053] dark:text-[#5cbf7a]">Teaches</span>{' '}
                <span className="font-semibold text-[#212121] dark:text-stone-200">
                  Acoustic Guitar
                </span>
              </p>
              <p className="mt-1 text-xs">
                <span className="font-bold text-[#3478bb] dark:text-[#6dcaee]">Learns</span>{' '}
                <span className="font-semibold text-[#212121] dark:text-stone-200">
                  TypeScript & React
                </span>
              </p>
            </div>
          </div>

          <p className="mt-5 text-xs leading-relaxed text-[#595959] dark:text-stone-400">
            An illustrative exchange: Aarav teaches Rohan clean React state patterns; Rohan teaches Aarav fingerstyle guitar. Every booking deducts time credits upfront and releases them to the mentor once the session completes.
          </p>

          <div className="mt-5 flex items-start gap-3 rounded-2xl bg-[#f5c738]/25 p-4 text-xs text-[#212121] dark:bg-amber-950/30 dark:text-amber-100">
            <Coins className="mt-0.5 h-4 w-4 shrink-0 text-[#212121] dark:text-[#f5c738]" />
            <p className="leading-relaxed">
              <strong>Every credit accounted for:</strong> Spend 1 to 5 credits per session from your 10-credit starting balance — and earn credits back whenever a learner completes a session you mentor.
            </p>
          </div>
        </div>
      </section>

      {/* 3. A LOOK INSIDE SKILLSWAP (Live Interactive Preview Cards) */}
      <section className="border-t border-[#e7e4db] py-16 dark:border-stone-800">
        <p className="text-[11px] font-bold tracking-widest text-[#3478bb] uppercase dark:text-[#6dcaee]">
          INSIDE THE PLATFORM
        </p>
        <h2 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#212121] sm:text-4xl dark:text-white">
          A look inside SkillSwap
        </h2>
        <p className="mt-2 text-sm text-[#595959] dark:text-stone-400">
          Sessions, credit ledger, and your Mentor Desk — live for <strong className="text-[#212121] dark:text-white">{activeMember.name}</strong>. Click any screen to open it.
        </p>

        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          {/* Card 1: Home Screen Mockup */}
          <div className="flex flex-col">
            <button
              type="button"
              onClick={() => onNavigate('sessions')}
              className="group flex-1 rounded-2xl border border-[#e7e4db] bg-white p-5 text-left card-shadow-lg transition duration-300 hover:-translate-y-1.5 dark:border-stone-800 dark:bg-stone-900"
            >
              <div className="flex items-center justify-between text-xs font-bold text-[#212121] dark:text-white">
                <span>SkillSwap</span>
                <span className="text-[10px] text-[#3478bb] group-hover:underline">Open →</span>
              </div>
              <p className="font-display mt-3 text-xl font-semibold text-[#212121] dark:text-white">
                Hello, {firstName} 👋
              </p>
              <p className="text-[11px] text-[#595959] dark:text-stone-400">
                Here&apos;s what&apos;s happening on SkillSwap.
              </p>

              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <div className="rounded-xl bg-[#f0f1e1] p-3 dark:bg-emerald-950/30">
                  <p className="text-[10px] font-semibold text-[#595959] dark:text-stone-300">Credit balance</p>
                  <p className="font-mono-num mt-1 text-xl font-extrabold text-[#212121] dark:text-white">
                    {balance}
                  </p>
                  <p className="mt-1 text-[10px] font-bold text-[#3478bb]">Credit Wallet →</p>
                </div>
                <div className="rounded-xl bg-[#fdebdc] p-3 dark:bg-amber-950/30">
                  <p className="text-[10px] font-semibold text-[#595959] dark:text-stone-300">Active bookings</p>
                  <p className="font-mono-num mt-1 text-xl font-extrabold text-[#212121] dark:text-white">
                    {activeBookingsCount} / {MAX_ACTIVE_BOOKINGS}
                  </p>
                  <p className="mt-1 text-[10px] font-bold text-[#b03a24]">My sessions →</p>
                </div>
                <div className="rounded-xl bg-[#f4e9fb] p-3 dark:bg-purple-950/30">
                  <p className="text-[10px] font-semibold text-[#595959] dark:text-stone-300">Completed</p>
                  <p className="font-mono-num mt-1 text-xl font-extrabold text-[#212121] dark:text-white">
                    {completedCount}
                  </p>
                  <p className="mt-1 text-[10px] font-bold text-[#6c2f96]">Rate & review →</p>
                </div>
                <div className="rounded-xl bg-[#e4f1fb] p-3 dark:bg-sky-950/30">
                  <p className="text-[10px] font-semibold text-[#595959] dark:text-stone-300">Skill offers</p>
                  <p className="font-mono-num mt-1 text-xl font-extrabold text-[#212121] dark:text-white">
                    {offers.length}
                  </p>
                  <p className="mt-1 text-[10px] font-bold text-[#1f4e79]">Marketplace →</p>
                </div>
              </div>

              {needsActionBooking && (
                <div className="mt-4 rounded-xl border border-[#e7e4db] bg-[#fafaf7] p-3 dark:border-stone-800 dark:bg-stone-950">
                  <p className="text-[10px] font-bold text-[#595959] uppercase">Upcoming session</p>
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-bold text-[#212121] dark:text-white">
                      {needsActionBooking.skillTitle}
                    </span>
                    <span className="shrink-0 rounded-full bg-[#f0f1e1] px-2 py-0.5 font-mono-num text-[10px] font-bold text-[#3d8053]">
                      {needsActionBooking.id}
                    </span>
                  </div>
                </div>
              )}
            </button>
            <h3 className="font-display mt-4 text-base font-semibold text-[#212121] dark:text-white">
              Your home screen
            </h3>
            <p className="mt-1 text-xs text-[#595959] dark:text-stone-400">
              Track active bookings, credit balance, and upcoming sessions at a glance.
            </p>
          </div>

          {/* Card 2: Wallet Mockup */}
          <div className="flex flex-col">
            <button
              type="button"
              onClick={() => onNavigate('wallet')}
              className="group flex-1 rounded-2xl border border-[#e7e4db] bg-white p-5 text-left card-shadow-lg transition duration-300 hover:-translate-y-1.5 dark:border-stone-800 dark:bg-stone-900"
            >
              <div className="flex items-center justify-between text-xs font-bold text-[#212121] dark:text-white">
                <span>SkillSwap</span>
                <span className="text-[10px] text-[#3478bb] group-hover:underline">Open →</span>
              </div>
              <p className="font-display mt-3 text-xl font-semibold text-[#212121] dark:text-white">
                Credit Wallet
              </p>
              <p className="text-[11px] text-[#595959] dark:text-stone-400">
                Teach to earn, learn to spend.
              </p>

              <div className="mt-4 rounded-2xl bg-[#f5c738] p-4 text-[#212121]">
                <p className="text-[10px] font-bold tracking-wider uppercase opacity-80">
                  AVAILABLE BALANCE
                </p>
                <p className="font-display mt-1 text-2xl font-bold">
                  {balance} credits
                </p>
                <p className="mt-1 text-[11px] opacity-85">
                  Reconciled: 10 starting credits + ledger entries
                </p>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-xl border border-[#e7e4db] bg-[#fafaf7] p-3 dark:border-stone-800 dark:bg-stone-950">
                  <p className="text-[10px] font-bold text-[#3d8053]">≥ 2h cancel</p>
                  <p className="mt-0.5 font-bold text-[#212121] dark:text-white">100% refund</p>
                </div>
                <div className="rounded-xl border border-[#e7e4db] bg-[#fafaf7] p-3 dark:border-stone-800 dark:bg-stone-950">
                  <p className="text-[10px] font-bold text-[#b03a24]">&lt; 2h cancel</p>
                  <p className="mt-0.5 font-bold text-[#212121] dark:text-white">50% floor</p>
                </div>
              </div>
            </button>
            <h3 className="font-display mt-4 text-base font-semibold text-[#212121] dark:text-white">
              Your credits at a glance
            </h3>
            <p className="mt-1 text-xs text-[#595959] dark:text-stone-400">
              Every booking, refund, and mentor earning appears in a balanced ledger.
            </p>
          </div>

          {/* Card 3: Mentor Desk & Passport Mockup */}
          <div className="flex flex-col">
            <button
              type="button"
              onClick={() => onNavigate('mentor')}
              className="group flex-1 rounded-2xl border border-[#e7e4db] bg-white p-5 text-left card-shadow-lg transition duration-300 hover:-translate-y-1.5 dark:border-stone-800 dark:bg-stone-900"
            >
              <div className="flex items-center justify-between text-xs font-bold text-[#212121] dark:text-white">
                <span>SkillSwap</span>
                <span className="text-[10px] text-[#3478bb] group-hover:underline">Open →</span>
              </div>
              <p className="font-display mt-3 text-xl font-semibold text-[#212121] dark:text-white">
                Mentor Desk
              </p>
              <p className="text-[11px] text-[#595959] dark:text-stone-400">
                Publish offers and complete sessions.
              </p>

              <div className="mt-4 grid grid-cols-2 gap-2.5 text-center">
                <div className="rounded-xl border border-[#e7e4db] bg-[#fafaf7] p-3 dark:border-stone-800 dark:bg-stone-950">
                  <p className="font-mono-num text-xl font-extrabold text-[#212121] dark:text-white">
                    {offers.filter((o) => o.mentorId === activeMember.id).length}
                  </p>
                  <p className="text-[10px] text-[#595959] dark:text-stone-400">Offers listed</p>
                </div>
                <div className="rounded-xl border border-[#e7e4db] bg-[#fafaf7] p-3 dark:border-stone-800 dark:bg-stone-950">
                  <p className="font-mono-num text-xl font-extrabold text-[#3478bb]">
                    {bookings.filter((b) => b.mentorId === activeMember.id).length}
                  </p>
                  <p className="text-[10px] text-[#595959] dark:text-stone-400">Incoming bookings</p>
                </div>
              </div>

              <div className="mt-4 rounded-xl border border-[#e7e4db] bg-[#fafaf7] p-3 text-xs dark:border-stone-800 dark:bg-stone-950">
                <p className="font-bold text-[#212121] dark:text-white">
                  Instant Payout on Completion
                </p>
                <p className="mt-0.5 text-[11px] text-[#595959] dark:text-stone-400">
                  Mark Booked sessions Completed after their start time to credit your wallet.
                </p>
              </div>
            </button>
            <h3 className="font-display mt-4 text-base font-semibold text-[#212121] dark:text-white">
              Your Mentor Desk
            </h3>
            <p className="mt-1 text-xs text-[#595959] dark:text-stone-400">
              Create new offers with future slots and track bookings sorted by start time.
            </p>
          </div>
        </div>
      </section>

      {/* 4. SKILL MARKETPLACE (Asymmetric Bento Grid) */}
      <section className="border-t border-[#e7e4db] py-16 dark:border-stone-800">
        <p className="text-[11px] font-bold tracking-widest text-[#595959] uppercase dark:text-stone-400">
          SKILL MARKETPLACE
        </p>
        <h2 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#212121] sm:text-4xl dark:text-white">
          {offers.length} skill offers across five categories
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-[#595959] dark:text-stone-400">
          Click any area below to jump directly into the filtered Marketplace — or add your own offer in the Mentor Desk.
        </p>

        <div className="mt-8 grid gap-4 lg:grid-cols-6">
          <button
            type="button"
            onClick={() => onNavigate('marketplace', 'Languages')}
            className="rounded-3xl bg-[#3478bb] p-6 text-left text-white card-shadow transition duration-300 hover:-translate-y-1 lg:col-span-3"
          >
            <h3 className="font-display text-2xl font-semibold">Languages</h3>
            <p className="mt-2 text-xs text-blue-100">
              Conversational Spanish · Japanese Hiragana · French Pronunciation
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('marketplace', 'Music')}
            className="rounded-3xl bg-[#a354d1] p-6 text-left text-white card-shadow transition duration-300 hover:-translate-y-1 lg:col-span-3"
          >
            <h3 className="font-display text-2xl font-semibold">Music</h3>
            <p className="mt-2 text-xs text-purple-100">
              Fingerstyle Acoustic Guitar · Music Theory · Ableton Live Production
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('marketplace', 'Design')}
            className="rounded-3xl bg-[#f5c738] p-6 text-left text-[#212121] card-shadow transition duration-300 hover:-translate-y-1 lg:col-span-2"
          >
            <h3 className="font-display text-xl font-semibold">Design</h3>
            <p className="mt-2 text-xs opacity-85">
              Figma Auto-Layout · Motion Prototyping · Portfolio Storytelling
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('marketplace', 'Programming')}
            className="rounded-3xl bg-[#6dcaee] p-6 text-left text-[#212121] card-shadow transition duration-300 hover:-translate-y-1 lg:col-span-2"
          >
            <h3 className="font-display text-xl font-semibold">Programming</h3>
            <p className="mt-2 text-xs opacity-85">
              TypeScript & React · Graph Algorithms · SQL Database Modeling
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('marketplace', 'Academics')}
            className="rounded-3xl bg-[#5cbf7a] p-6 text-left text-[#212121] card-shadow transition duration-300 hover:-translate-y-1 lg:col-span-2"
          >
            <h3 className="font-display text-xl font-semibold">Academics</h3>
            <p className="mt-2 text-xs opacity-85">
              Linear Algebra Sprint · Microeconomics & Game Theory
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('mentor')}
            className="rounded-3xl border border-dashed border-[#e7e4db] bg-white p-5 text-center transition hover:border-[#3478bb] hover:bg-[#fafaf7] lg:col-span-2 dark:border-stone-700 dark:bg-stone-900"
          >
            <span className="font-display text-sm font-semibold italic text-[#595959] dark:text-stone-300">
              … and whatever you want to teach next →
            </span>
          </button>
        </div>
      </section>

      {/* 5. WHO'S ALREADY HERE & RECENT SWAPS */}
      <section className="border-t border-[#e7e4db] py-16 dark:border-stone-800">
        <p className="text-[11px] font-bold tracking-widest text-[#595959] uppercase dark:text-stone-400">
          WHO&apos;S ALREADY HERE
        </p>
        <h2 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#212121] sm:text-4xl dark:text-white">
          Peers you could learn from.
        </h2>

        <div className="mt-6 flex flex-wrap gap-2.5">
          {[
            'Language speakers ready to practise with you',
            'CS & Design seniors sharing portfolio & code tips',
            'Musicians teaching guitar and beat production',
            'Exam-prep mentors for Maths & Economics',
          ].map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-[#e7e4db] bg-white px-4 py-2 text-xs font-medium text-[#212121] dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200"
            >
              {tag}
            </span>
          ))}
        </div>

        <h3 className="font-display mt-8 text-base font-semibold text-[#212121] dark:text-white">
          Recent campus activity
        </h3>
        <div className="mt-3 grid gap-4 md:grid-cols-3">
          {[
            { pair: 'Conversational Spanish', sub: 'Maya Lin · 30 min · 3 cr', badge: 'BK-1001' },
            { pair: 'Linear Algebra Sprint', sub: 'Maya Lin ↔ Rohan K. · 60 min', badge: 'BK-1002' },
            { pair: 'Fingerstyle Guitar', sub: 'Sneha K. ↔ Rohan K. · 30 min', badge: 'BK-1003' },
          ].map((item) => (
            <div
              key={item.badge}
              className="rounded-2xl border border-[#e7e4db] bg-white p-5 card-shadow dark:border-stone-800 dark:bg-stone-900"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#212121] dark:text-white text-sm">{item.pair}</span>
                <span className="font-mono-num text-[11px] font-bold text-[#3478bb]">{item.badge}</span>
              </div>
              <p className="mt-1 text-xs text-[#595959] dark:text-stone-400">{item.sub}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 6. WHAT EXCHANGES LOOK LIKE (3-Column Color-Blocked Story Cards) */}
      <section className="border-t border-[#e7e4db] py-16 dark:border-stone-800">
        <p className="text-[11px] font-bold tracking-widest text-[#595959] uppercase dark:text-stone-400">
          WHAT EXCHANGES LOOK LIKE
        </p>
        <h2 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#212121] sm:text-4xl dark:text-white">
          Small exchanges, properly life-sized
        </h2>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          <div className="rounded-3xl bg-[#6dcaee] p-7 text-[#212121] card-shadow transition duration-300 hover:-translate-y-1">
            <p className="text-[10px] font-bold tracking-widest uppercase opacity-75">EXCHANGE 1</p>
            <h3 className="font-display mt-2 text-xl font-semibold">A little Spanish before the trip</h3>
            <p className="mt-3 text-xs leading-relaxed opacity-90">
              Maya books a 30-minute Conversational Spanish session for 3 credits. Her balance drops from 10 to 7 immediately, and the ledger logs the booking ID.
            </p>
          </div>

          <div className="rounded-3xl bg-[#f5c738] p-7 text-[#212121] card-shadow transition duration-300 hover:-translate-y-1">
            <p className="text-[10px] font-bold tracking-widest uppercase opacity-75">EXCHANGE 2</p>
            <h3 className="font-display mt-2 text-xl font-semibold">Cancelled plans, fair refund</h3>
            <p className="mt-3 text-xs leading-relaxed opacity-90">
              Plans changed? Cancel 2+ hours early for a 100% credit refund, or under 2 hours for a 50% rounded-down refund — and the slot opens immediately for others.
            </p>
          </div>

          <div className="rounded-3xl bg-[#5cbf7a] p-7 text-[#212121] card-shadow transition duration-300 hover:-translate-y-1">
            <p className="text-[10px] font-bold tracking-widest uppercase opacity-75">EXCHANGE 3</p>
            <h3 className="font-display mt-2 text-xl font-semibold">Teach one hour, earn it back</h3>
            <p className="mt-3 text-xs leading-relaxed opacity-90">
              Rohan teaches Linear Algebra, marks the session Completed in his Mentor Desk after start time, and earns +3 credits into his wallet.
            </p>
          </div>
        </div>
      </section>

      {/* 7. HOW IT WORKS (4 Steps + Summary Bar) */}
      <section className="border-t border-[#e7e4db] py-16 dark:border-stone-800">
        <p className="text-[11px] font-bold tracking-widest text-[#595959] uppercase dark:text-stone-400">
          HOW IT WORKS
        </p>
        <h2 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#212121] sm:text-4xl dark:text-white">
          Four steps between you and your next skill
        </h2>

        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              num: '1',
              title: 'Pick a member',
              body: 'Switch between demo members in the top bar. Everyone begins with 10 time credits.',
            },
            {
              num: '2',
              title: 'Browse & filter',
              body: 'Search by skill or mentor, filter by category and level, and sort by rating or credit cost.',
            },
            {
              num: '3',
              title: 'Book with guardrails',
              body: 'Pick an open slot. Double-bookings, overlaps, self-bookings, and low balances are blocked.',
            },
            {
              num: '4',
              title: 'Complete & review',
              body: 'Mentors mark started sessions Completed to earn credits; learners rate the session once.',
            },
          ].map((step) => (
            <div key={step.num}>
              <span className="font-display text-4xl font-semibold text-[#3478bb]/25 dark:text-[#6dcaee]/30">
                {step.num}
              </span>
              <h3 className="font-display mt-2 text-lg font-semibold text-[#212121] dark:text-white">
                {step.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#595959] dark:text-stone-400">
                {step.body}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#e7e4db] bg-white px-6 py-4 text-xs font-semibold text-[#212121] card-shadow dark:border-stone-800 dark:bg-stone-900 dark:text-stone-200">
          <span className="inline-flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#f5c738] text-[#212121]">
              <Check className="h-3.5 w-3.5" />
            </span>
            10 starting credits for every member
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#f5c738] text-[#212121]">
              <ShieldCheck className="h-3.5 w-3.5" />
            </span>
            Max 3 active bookings · zero time clashes
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#f5c738] text-[#212121]">
              <MapPin className="h-3.5 w-3.5" />
            </span>
            All state persists cleanly after refresh
          </span>
        </div>
      </section>

      {/* 8. HIGH-CONTRAST DARK BLOCK (Matching For Organisations) */}
      <section className="py-6">
        <div className="rounded-[2rem] bg-[#212121] px-6 py-12 text-[#fafaf7] sm:px-12 sm:py-16 dark:border dark:border-stone-800">
          <p className="text-[11px] font-bold tracking-widest text-stone-400 uppercase">
            SKILLSWAP FOR STUDENTS & MENTORS
          </p>
          <h2 className="font-display mt-2 max-w-2xl text-3xl font-semibold leading-tight sm:text-4xl">
            Your campus knows more than its course titles suggest
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-stone-300">
            Behind every student is a mix of practical skills: coding tools, design systems, languages, music, and tricky coursework. SkillSwap gives that knowledge a fair credit economy.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <Building2 className="h-6 w-6 text-[#6dcaee]" />
              <h3 className="font-display mt-3 text-xl font-semibold">Skill Marketplace</h3>
              <p className="mt-2 text-xs leading-relaxed text-stone-300">
                Search 14+ student offers, filter by category and level, compare ratings, and book an open 30 or 60 minute slot in seconds.
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <GraduationCap className="h-6 w-6 text-[#f5c738]" />
              <h3 className="font-display mt-3 text-xl font-semibold">Mentor Desk</h3>
              <p className="mt-2 text-xs leading-relaxed text-stone-300">
                Publish your own skill offer with future time slots, view incoming learner bookings sorted by start time, and earn credits on completion.
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('mentor')}
              className="inline-flex items-center gap-2 rounded-full bg-[#f5c738] px-7 py-3 text-sm font-bold text-[#212121] transition hover:brightness-95"
            >
              <span>Open Mentor Desk</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('about')}
              className="text-xs font-semibold text-stone-300 underline underline-offset-4 hover:text-white"
            >
              Read credit integrity rules & evaluation checklist
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
