import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpDown,
  Clock,
  Coins,
  Search,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { MAX_ACTIVE_BOOKINGS } from '../data/seed';
import {
  getOfferAverageRating,
  getOpenSlots,
  isOfferFullyBooked,
} from '../engine/skillSwapEngine';
import {
  Booking,
  Member,
  SkillCategory,
  SkillLevel,
  SkillOffer,
} from '../types';

type SortOption = 'rating_desc' | 'cost_asc' | 'cost_desc';

interface MarketplaceViewProps {
  offers: SkillOffer[];
  members: Member[];
  bookings: Booking[];
  activeMember: Member;
  balance: number;
  activeBookingsCount: number;
  initialCategory?: 'All' | SkillCategory;
  onSelectOfferForBooking: (offer: SkillOffer) => void;
  onSelfBookAttempt: (offer: SkillOffer) => void;
}

const CATEGORIES: Array<'All' | SkillCategory> = [
  'All',
  'Programming',
  'Design',
  'Music',
  'Languages',
  'Academics',
];

const LEVELS: Array<'All' | SkillLevel> = [
  'All',
  'Beginner',
  'Intermediate',
  'Advanced',
];

const CATEGORY_ACCENT: Record<
  SkillCategory,
  { dot: string; tint: string; border: string; label: string }
> = {
  Programming: {
    dot: 'bg-[#6dcaee]',
    tint: 'bg-[#e4f1fb] dark:bg-sky-950/30',
    border: 'border-[#c9e2f5] dark:border-sky-900/50',
    label: 'text-[#1f4e79] dark:text-sky-300',
  },
  Design: {
    dot: 'bg-[#eda1cf]',
    tint: 'bg-[#f4e9fb] dark:bg-purple-950/30',
    border: 'border-[#e5d0f2] dark:border-purple-900/50',
    label: 'text-[#6c2f96] dark:text-pink-300',
  },
  Music: {
    dot: 'bg-[#a354d1]',
    tint: 'bg-[#f4e9fb] dark:bg-violet-950/30',
    border: 'border-[#e5d0f2] dark:border-violet-900/50',
    label: 'text-[#6c2f96] dark:text-purple-300',
  },
  Languages: {
    dot: 'bg-[#3478bb]',
    tint: 'bg-[#e4eef9] dark:bg-blue-950/30',
    border: 'border-[#c9e2f5] dark:border-blue-900/50',
    label: 'text-[#1f4e79] dark:text-blue-300',
  },
  Academics: {
    dot: 'bg-[#5cbf7a]',
    tint: 'bg-[#f0f1e1] dark:bg-emerald-950/30',
    border: 'border-[#dcdcbc] dark:border-emerald-900/50',
    label: 'text-[#3d8053] dark:text-emerald-300',
  },
};

export const MarketplaceView: React.FC<MarketplaceViewProps> = ({
  offers,
  members,
  bookings,
  activeMember,
  balance,
  activeBookingsCount,
  initialCategory = 'All',
  onSelectOfferForBooking,
  onSelfBookAttempt,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | SkillCategory>(
    initialCategory,
  );
  const [selectedLevel, setSelectedLevel] = useState<'All' | SkillLevel>('All');
  const [sortBy, setSortBy] = useState<SortOption>('rating_desc');

  useEffect(() => {
    setSelectedCategory(initialCategory);
  }, [initialCategory]);

  const now = Date.now();

  const memberMap = useMemo(() => {
    const map = new Map<string, Member>();
    members.forEach((m) => map.set(m.id, m));
    return map;
  }, [members]);

  const recommendedOffers = useMemo(() => {
    const memberBookings = bookings.filter((b) => b.learnerId === activeMember.id);
    const bookedCategories = new Set(
      memberBookings
        .map((b) => offers.find((o) => o.id === b.offerId)?.category)
        .filter((c): c is SkillCategory => Boolean(c)),
    );

    const eligible = offers.filter(
      (o) => o.mentorId !== activeMember.id && !isOfferFullyBooked(o, now),
    );
    const preferred =
      bookedCategories.size > 0
        ? eligible.filter((o) => bookedCategories.has(o.category))
        : eligible;
    const pool = preferred.length > 0 ? preferred : eligible;
    return pool
      .slice()
      .sort((a, b) => getOfferAverageRating(b) - getOfferAverageRating(a))
      .slice(0, 3);
  }, [offers, bookings, activeMember.id, now]);

  const filteredOffers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return offers
      .filter((offer) => {
        if (selectedCategory !== 'All' && offer.category !== selectedCategory) return false;
        if (selectedLevel !== 'All' && offer.level !== selectedLevel) return false;
        if (q) {
          const mentor = memberMap.get(offer.mentorId);
          const titleMatch = offer.title.toLowerCase().includes(q);
          const mentorMatch = mentor?.name.toLowerCase().includes(q) ?? false;
          if (!titleMatch && !mentorMatch) return false;
        }
        return true;
      })
      .slice()
      .sort((a, b) => {
        if (sortBy === 'cost_asc') return a.creditCost - b.creditCost;
        if (sortBy === 'cost_desc') return b.creditCost - a.creditCost;
        const diff = getOfferAverageRating(b) - getOfferAverageRating(a);
        return diff !== 0 ? diff : a.creditCost - b.creditCost;
      });
  }, [offers, selectedCategory, selectedLevel, searchQuery, sortBy, memberMap]);

  const hasActiveFilters =
    searchQuery.trim() !== '' || selectedCategory !== 'All' || selectedLevel !== 'All';

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedLevel('All');
  };

  return (
    <div className="animate-fade-up space-y-8">
      {/* Page Title & Active Member Pill */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-bold tracking-widest text-[#3478bb] uppercase dark:text-[#6dcaee]">
            THE SKILLS CATALOGUE
          </p>
          <h1 className="font-display mt-1 text-3xl font-semibold tracking-tight text-[#212121] sm:text-4xl dark:text-white">
            Explore Skills
          </h1>
          <p className="mt-1 text-sm text-[#595959] dark:text-stone-400">
            Browse {offers.length} peer-led offers, filter by category and level, and book open slots.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-full border border-[#e7e4db] bg-white px-4 py-2 text-xs card-shadow dark:border-stone-800 dark:bg-stone-900">
          <span>
            <strong className="text-[#212121] dark:text-white">{activeMember.name}</strong>
          </span>
          <span className="text-[#e7e4db]">|</span>
          <span className="font-mono-num font-bold text-[#3d8053] dark:text-[#5cbf7a]">
            {balance} cr
          </span>
          <span className="text-[#e7e4db]">|</span>
          <span className="font-mono-num font-semibold text-[#595959] dark:text-stone-300">
            {activeBookingsCount}/{MAX_ACTIVE_BOOKINGS} active
          </span>
        </div>
      </div>

      {/* Recommended Strip */}
      {recommendedOffers.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#3478bb]" />
              <h2 className="font-display text-lg font-semibold text-[#212121] dark:text-white">
                Picked for {activeMember.name.split(' ')[0]}
              </h2>
            </div>
            <span className="text-xs text-[#595959] dark:text-stone-400">
              Based on past bookings &amp; ratings
            </span>
          </div>

          <div className="grid gap-3.5 md:grid-cols-3">
            {recommendedOffers.map((offer, i) => {
              const mentor = memberMap.get(offer.mentorId);
              const avg = getOfferAverageRating(offer);
              const openCount = getOpenSlots(offer, now).length;
              const tints = [
                'bg-[#e4f1fb] border-[#c9e2f5] dark:bg-sky-950/30 dark:border-sky-900/50',
                'bg-[#f0f1e1] border-[#dcdcbc] dark:bg-emerald-950/30 dark:border-emerald-900/50',
                'bg-[#fdebdc] border-[#f8d5b6] dark:bg-amber-950/30 dark:border-amber-900/50',
              ];
              return (
                <button
                  key={offer.id}
                  type="button"
                  onClick={() => onSelectOfferForBooking(offer)}
                  className={`flex items-center justify-between gap-3 rounded-2xl border p-4 text-left transition duration-300 hover:-translate-y-1 hover:shadow-md ${tints[i % tints.length]}`}
                >
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold tracking-wider text-[#595959] uppercase dark:text-stone-300">
                      {offer.category} · {offer.level}
                    </span>
                    <p className="font-display mt-0.5 truncate text-base font-semibold text-[#212121] dark:text-white">
                      {offer.title}
                    </p>
                    <p className="mt-0.5 text-xs text-[#595959] dark:text-stone-400">
                      {mentor?.name} · {openCount} open slot{openCount === 1 ? '' : 's'}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <span className="inline-block rounded-full bg-[#212121] px-2.5 py-1 font-mono-num text-xs font-bold text-[#fafaf7] dark:bg-[#f5c738] dark:text-[#212121]">
                      {offer.creditCost} cr
                    </span>
                    <div className="mt-1 flex items-center justify-end gap-0.5 text-xs font-bold text-[#212121] dark:text-amber-300">
                      <Star className="h-3 w-3 fill-[#f5c738] text-[#f5c738]" />
                      <span>{avg > 0 ? avg.toFixed(1) : 'New'}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Search & Filter Toolbar */}
      <section className="rounded-3xl border border-[#e7e4db] bg-[#f2f0e9] p-4 dark:border-stone-800 dark:bg-stone-900">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#595959]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by skill title or mentor..."
              aria-label="Search skill offers"
              className="w-full rounded-full border border-[#e7e4db] bg-white py-2.5 pr-9 pl-10 text-sm text-[#212121] placeholder:text-[#595959]/70 focus:border-[#3478bb] focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-white"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-0.5 text-[#595959] hover:text-[#212121]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="md:col-span-2">
            <select
              aria-label="Filter by category"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value as 'All' | SkillCategory)}
              className="w-full rounded-full border border-[#e7e4db] bg-white px-4 py-2.5 text-sm font-medium text-[#212121] focus:border-[#3478bb] focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'All Categories' : cat}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              aria-label="Filter by level"
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value as 'All' | SkillLevel)}
              className="w-full rounded-full border border-[#e7e4db] bg-white px-4 py-2.5 text-sm font-medium text-[#212121] focus:border-[#3478bb] focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
            >
              {LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl === 'All' ? 'All Levels' : lvl}
                </option>
              ))}
            </select>
          </div>

          <div className="relative md:col-span-3">
            <ArrowUpDown className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-[#595959]" />
            <select
              aria-label="Sort offers"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="w-full rounded-full border border-[#e7e4db] bg-white py-2.5 pr-4 pl-9 text-sm font-medium text-[#212121] focus:border-[#3478bb] focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
            >
              <option value="rating_desc">Sort: Highest Rated</option>
              <option value="cost_asc">Sort: Credits (Low → High)</option>
              <option value="cost_desc">Sort: Credits (High → Low)</option>
            </select>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                    active
                      ? 'bg-[#212121] text-[#fafaf7] dark:bg-[#f5c738] dark:text-[#212121]'
                      : 'border border-[#e7e4db] bg-white text-[#595959] hover:text-[#212121] dark:border-stone-700 dark:bg-stone-950 dark:text-stone-300'
                  }`}
                >
                  {cat !== 'All' && (
                    <span className={`h-2 w-2 rounded-full ${CATEGORY_ACCENT[cat].dot}`} />
                  )}
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 text-xs text-[#595959] dark:text-stone-400">
            <span>
              Showing <strong className="text-[#212121] dark:text-white">{filteredOffers.length}</strong> of {offers.length}
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="font-bold text-[#3478bb] hover:underline dark:text-[#6dcaee]"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Offers Grid */}
      {filteredOffers.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#e7e4db] bg-white p-12 text-center dark:border-stone-700 dark:bg-stone-900">
          <p className="font-display text-lg font-semibold text-[#212121] dark:text-white">
            No skill offers match your search
          </p>
          <p className="mt-1 text-sm text-[#595959] dark:text-stone-400">
            Try clearing your filters or searching for another mentor or topic.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-4 rounded-full bg-[#f5c738] px-5 py-2 text-xs font-bold text-[#212121] hover:brightness-95"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredOffers.map((offer, idx) => {
            const mentor = memberMap.get(offer.mentorId);
            const openSlots = getOpenSlots(offer, now);
            const fullyBooked = openSlots.length === 0;
            const isOwnOffer = offer.mentorId === activeMember.id;
            const avgRating = getOfferAverageRating(offer);
            const catStyle = CATEGORY_ACCENT[offer.category];

            return (
              <article
                key={offer.id}
                style={{ animationDelay: `${Math.min(idx * 40, 320)}ms` }}
                className={`animate-fade-up flex flex-col justify-between rounded-3xl border bg-white p-6 card-shadow transition-all duration-300 dark:bg-stone-900 ${
                  fullyBooked
                    ? 'border-[#e7e4db] opacity-80 dark:border-stone-800'
                    : 'border-[#e7e4db] hover:-translate-y-1 hover:border-[#3478bb]/50 hover:card-shadow-lg dark:border-stone-800'
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${catStyle.tint} ${catStyle.border} ${catStyle.label}`}
                      >
                        <span className={`h-2 w-2 rounded-full ${catStyle.dot}`} />
                        {offer.category}
                      </span>
                      <span className="rounded-full bg-[#f2f0e9] px-2.5 py-0.5 text-[11px] font-semibold text-[#595959] dark:bg-stone-800 dark:text-stone-300">
                        {offer.level}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 rounded-full bg-[#fafaf7] px-2.5 py-0.5 text-xs font-bold text-[#212121] ring-1 ring-[#e7e4db] dark:bg-stone-800 dark:text-amber-300 dark:ring-stone-700">
                      <Star className="h-3.5 w-3.5 fill-[#f5c738] text-[#f5c738]" />
                      <span>{avgRating > 0 ? avgRating.toFixed(1) : 'New'}</span>
                      {offer.ratings.length > 0 && (
                        <span className="font-normal text-[#595959] dark:text-stone-400">
                          ({offer.ratings.length})
                        </span>
                      )}
                    </div>
                  </div>

                  <h3 className="font-display mt-3.5 text-xl font-semibold leading-snug text-[#212121] dark:text-white">
                    {offer.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#595959] dark:text-stone-400">
                    {offer.description}
                  </p>

                  <div className="mt-4 flex items-center gap-2.5">
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${
                        mentor?.avatarColor ?? 'bg-[#212121]'
                      }`}
                    >
                      {mentor?.initials ?? 'M'}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="truncate text-xs font-bold text-[#212121] dark:text-stone-200">
                          {mentor?.name ?? 'Unknown Mentor'}
                        </p>
                        {isOwnOffer && (
                          <span className="rounded-full bg-[#e4eef9] px-2 py-0.5 text-[10px] font-bold text-[#1f4e79] dark:bg-blue-950 dark:text-blue-300">
                            Your Offer
                          </span>
                        )}
                      </div>
                      <p className="truncate text-[11px] text-[#595959] dark:text-stone-400">
                        {mentor?.major}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-5 border-t border-[#e7e4db] pt-4 dark:border-stone-800">
                  <div className="mb-3.5 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-3 text-[#595959] dark:text-stone-300">
                      <span className="inline-flex items-center gap-1 font-medium">
                        <Clock className="h-3.5 w-3.5" />
                        {offer.duration}m
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#f2f0e9] px-2.5 py-0.5 font-mono-num font-bold text-[#212121] dark:bg-stone-800 dark:text-[#f5c738]">
                        <Coins className="h-3 w-3 text-[#3478bb] dark:text-[#f5c738]" />
                        {offer.creditCost} cr
                      </span>
                    </div>

                    {fullyBooked ? (
                      <span className="rounded-full bg-[#fdebdc] px-2.5 py-0.5 text-[11px] font-bold text-[#b03a24] dark:bg-rose-950/60 dark:text-rose-300">
                        Fully Booked
                      </span>
                    ) : (
                      <span className="rounded-full bg-[#f0f1e1] px-2.5 py-0.5 font-mono-num text-[11px] font-bold text-[#3d8053] dark:bg-emerald-950/60 dark:text-emerald-300">
                        {openSlots.length} open {openSlots.length === 1 ? 'slot' : 'slots'}
                      </span>
                    )}
                  </div>

                  {fullyBooked ? (
                    <button
                      type="button"
                      disabled
                      className="w-full cursor-not-allowed rounded-full border border-[#e7e4db] bg-[#f2f0e9] py-2.5 text-xs font-bold text-[#595959]/70 dark:border-stone-800 dark:bg-stone-800 dark:text-stone-500"
                    >
                      Fully Booked
                    </button>
                  ) : isOwnOffer ? (
                    <button
                      type="button"
                      onClick={() => onSelfBookAttempt(offer)}
                      className="w-full rounded-full border border-[#e7e4db] bg-[#fafaf7] py-2.5 text-xs font-bold text-[#595959] transition hover:border-[#ef4d31] hover:text-[#d2442b] dark:border-stone-700 dark:bg-stone-800 dark:text-stone-300"
                    >
                      Your Offer (Cannot Self-Book)
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onSelectOfferForBooking(offer)}
                      className="w-full rounded-full bg-[#f5c738] py-2.5 text-xs font-bold text-[#212121] transition duration-200 hover:brightness-95 active:scale-[0.98]"
                    >
                      Choose Time Slot &amp; Book →
                    </button>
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
