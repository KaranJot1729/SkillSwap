import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { AboutPage } from './components/AboutPage';
import { BookingModal } from './components/BookingModal';
import { HomePage } from './components/HomePage';
import { HowItWorksPage } from './components/HowItWorksPage';
import { MarketplaceView } from './components/MarketplaceView';
import { MentorDeskView } from './components/MentorDeskView';
import { MySessionsView } from './components/MySessionsView';
import { ActiveTab, Navbar } from './components/Navbar';
import { WalletView } from './components/WalletView';
import { ROLL_NUMBER } from './data/seed';
import {
  bookSlot,
  cancelBooking,
  completeBooking,
  createOffer,
  getActiveLearnerBookings,
  getMemberBalance,
  getMemberLedger,
  rateBooking,
} from './engine/skillSwapEngine';
import { CreateOfferInput, SkillCategory, SkillOffer, SkillSwapState } from './types';
import { loadState, resetState, saveState } from './utils/storage';

interface ToastBanner {
  id: number;
  type: 'success' | 'error';
  message: string;
}

const HASH_TO_TAB: Record<string, ActiveTab> = {
  '': 'home',
  '#/': 'home',
  '#/home': 'home',
  '#/how-it-works': 'how-it-works',
  '#/explore': 'marketplace',
  '#/sessions': 'sessions',
  '#/wallet': 'wallet',
  '#/mentor-desk': 'mentor',
  '#/about': 'about',
};

const TAB_TO_HASH: Record<ActiveTab, string> = {
  home: '#/',
  'how-it-works': '#/how-it-works',
  marketplace: '#/explore',
  sessions: '#/sessions',
  wallet: '#/wallet',
  mentor: '#/mentor-desk',
  about: '#/about',
};

function readTabFromHash(): ActiveTab {
  const hash = window.location.hash || '#/';
  return HASH_TO_TAB[hash] ?? 'home';
}

export function App() {
  const [state, setState] = useState<SkillSwapState>(() => loadState());
  const [activeTab, setActiveTab] = useState<ActiveTab>(() => readTabFromHash());
  const [marketplaceCategory, setMarketplaceCategory] = useState<'All' | SkillCategory>('All');
  const [bookingOfferId, setBookingOfferId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastBanner | null>(null);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('skillswap_dark_mode') === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    const onHashChange = () => {
      setActiveTab(readTabFromHash());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem('skillswap_dark_mode', String(darkMode));
    } catch {
      // Ignore storage errors
    }
  }, [darkMode]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 5000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const navigateTo = (page: ActiveTab, categoryFilter?: 'All' | SkillCategory) => {
    if (categoryFilter !== undefined) {
      setMarketplaceCategory(categoryFilter);
    } else if (page !== 'marketplace') {
      setMarketplaceCategory('All');
    }
    const nextHash = TAB_TO_HASH[page];
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    setActiveTab(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ id: Date.now(), type, message });
  };

  const activeMember = useMemo(
    () =>
      state.members.find((m) => m.id === state.activeMemberId) ?? state.members[0],
    [state.members, state.activeMemberId],
  );

  const activeBalance = getMemberBalance(state, activeMember.id);
  const activeBookings = getActiveLearnerBookings(state, activeMember.id);
  const activeLedger = getMemberLedger(state, activeMember.id);
  const completedCount = state.bookings.filter(
    (b) => b.learnerId === activeMember.id && b.status === 'Completed',
  ).length;
  const mentorPendingCount = state.bookings.filter(
    (b) => b.mentorId === activeMember.id && b.status === 'Booked',
  ).length;

  const selectedBookingOffer = useMemo(
    () => state.offers.find((o) => o.id === bookingOfferId) ?? null,
    [state.offers, bookingOfferId],
  );

  const handleSelectMember = (memberId: string) => {
    setState((prev) => ({ ...prev, activeMemberId: memberId }));
    setBookingOfferId(null);
    const chosen = state.members.find((m) => m.id === memberId);
    if (chosen) {
      showToast('success', `Switched active member to ${chosen.name}.`);
    }
  };

  const handleResetDemo = () => {
    const fresh = resetState();
    setState(fresh);
    setBookingOfferId(null);
    showToast('success', 'Demo data restored to starting state.');
  };

  const handleConfirmBooking = (offerId: string, slotId: string) => {
    const res = bookSlot(state, activeMember.id, offerId, slotId);
    if (res.ok) {
      setState(res.state);
      showToast('success', res.message);
    } else {
      showToast('error', res.message);
    }
    return res;
  };

  const handleSelfBookAttempt = (_offer: SkillOffer) => {
    showToast('error', 'You cannot book your own skill offer.');
  };

  const handleCancelBooking = (bookingId: string) => {
    const res = cancelBooking(state, bookingId, activeMember.id);
    if (res.ok) {
      setState(res.state);
      showToast('success', res.message);
    } else {
      showToast('error', res.message);
    }
  };

  const handleRateBooking = (bookingId: string, score: number) => {
    const res = rateBooking(state, bookingId, activeMember.id, score);
    if (res.ok) {
      setState(res.state);
      showToast('success', res.message);
    } else {
      showToast('error', res.message);
    }
  };

  const handleCreateOffer = (input: CreateOfferInput) => {
    const res = createOffer(state, activeMember.id, input);
    if (res.ok) {
      setState(res.state);
      showToast('success', res.message);
    } else {
      showToast('error', res.message);
    }
    return res;
  };

  const handleCompleteBooking = (bookingId: string) => {
    const res = completeBooking(state, bookingId, activeMember.id);
    if (res.ok) {
      setState(res.state);
      showToast('success', res.message);
    } else {
      showToast('error', res.message);
    }
    return res;
  };

  return (
    <div className="min-h-screen bg-[#fafaf7] pb-20 text-[#212121] transition-colors md:pb-8 dark:bg-[#161614] dark:text-[#fafaf7]">
      <Navbar
        activeTab={activeTab}
        onTabChange={(tab) => navigateTo(tab)}
        members={state.members}
        activeMember={activeMember}
        getBalance={(id) => getMemberBalance(state, id)}
        onSelectMember={handleSelectMember}
        activeBookingsCount={activeBookings.length}
        mentorPendingCount={mentorPendingCount}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
        onResetDemo={handleResetDemo}
      />

      {toast && (
        <div className="animate-toast-slide fixed right-4 bottom-20 z-50 max-w-md sm:bottom-6">
          <div
            role="status"
            className={`flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-xs font-semibold shadow-xl ${
              toast.type === 'success'
                ? 'border-[#dcdcbc] bg-[#f0f1e1] text-[#212121] dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-100'
                : 'border-[#f8d5b6] bg-[#fdebdc] text-[#b03a24] dark:border-rose-800 dark:bg-rose-950 dark:text-rose-100'
            }`}
          >
            {toast.type === 'success' ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#3d8053] dark:text-emerald-400" />
            ) : (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#d2442b] dark:text-rose-400" />
            )}
            <span className="leading-relaxed">{toast.message}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss message"
              className="ml-1 rounded-full p-0.5 opacity-60 hover:opacity-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      <main key={activeTab} className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {activeTab === 'home' && (
          <HomePage
            activeMember={activeMember}
            balance={activeBalance}
            activeBookingsCount={activeBookings.length}
            completedCount={completedCount}
            offers={state.offers}
            bookings={state.bookings}
            onNavigate={navigateTo}
          />
        )}

        {activeTab === 'how-it-works' && (
          <HowItWorksPage onNavigate={(tab) => navigateTo(tab)} />
        )}

        {activeTab === 'marketplace' && (
          <MarketplaceView
            offers={state.offers}
            members={state.members}
            bookings={state.bookings}
            activeMember={activeMember}
            balance={activeBalance}
            activeBookingsCount={activeBookings.length}
            initialCategory={marketplaceCategory}
            onSelectOfferForBooking={(offer) => setBookingOfferId(offer.id)}
            onSelfBookAttempt={handleSelfBookAttempt}
          />
        )}

        {activeTab === 'sessions' && (
          <MySessionsView
            activeMember={activeMember}
            bookings={state.bookings}
            members={state.members}
            onCancelBooking={handleCancelBooking}
            onRateBooking={handleRateBooking}
            onGoToMarketplace={() => navigateTo('marketplace')}
          />
        )}

        {activeTab === 'wallet' && (
          <WalletView
            member={activeMember}
            balance={activeBalance}
            ledger={activeLedger}
          />
        )}

        {activeTab === 'mentor' && (
          <MentorDeskView
            activeMember={activeMember}
            offers={state.offers}
            bookings={state.bookings}
            members={state.members}
            onCreateOffer={handleCreateOffer}
            onCompleteBooking={handleCompleteBooking}
          />
        )}

        {activeTab === 'about' && (
          <AboutPage onNavigate={(tab) => navigateTo(tab)} />
        )}
      </main>

      {/* Editorial Footer */}
      <footer className="mt-10 border-t border-[#e7e4db] py-10 dark:border-stone-800">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 text-xs text-[#595959] sm:grid-cols-2 sm:px-6 lg:grid-cols-3 dark:text-stone-400">
          <div>
            <p className="font-display text-base font-semibold text-[#212121] dark:text-white">
              SkillSwap
            </p>
            <p className="mt-1 leading-relaxed">
              Peer Skill Exchange &amp; Time-Credit Platform. Teach one hour. Learn one hour. Keep every credit honest.
            </p>
            <p className="mt-2 font-mono-num font-bold text-[#212121] dark:text-[#f5c738]">
              Roll Number: {ROLL_NUMBER}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 font-semibold">
            <button type="button" onClick={() => navigateTo('home')} className="text-left hover:text-[#212121] dark:hover:text-white">
              Home
            </button>
            <button type="button" onClick={() => navigateTo('how-it-works')} className="text-left hover:text-[#212121] dark:hover:text-white">
              How It Works
            </button>
            <button type="button" onClick={() => navigateTo('marketplace')} className="text-left hover:text-[#212121] dark:hover:text-white">
              Explore Skills
            </button>
            <button type="button" onClick={() => navigateTo('sessions')} className="text-left hover:text-[#212121] dark:hover:text-white">
              My Sessions
            </button>
            <button type="button" onClick={() => navigateTo('wallet')} className="text-left hover:text-[#212121] dark:hover:text-white">
              Credit Wallet
            </button>
            <button type="button" onClick={() => navigateTo('mentor')} className="text-left hover:text-[#212121] dark:hover:text-white">
              Mentor Desk
            </button>
            <button type="button" onClick={() => navigateTo('about')} className="text-left hover:text-[#212121] dark:hover:text-white">
              About
            </button>
          </div>

          <div className="flex flex-col justify-between gap-2 lg:items-end lg:text-right">
            <span className="rounded-full border border-[#e7e4db] bg-white px-3 py-1 font-mono-num text-[11px] font-semibold text-[#212121] dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200">
              Active Member: {activeMember.name} ({activeBalance} cr)
            </span>
            <p className="text-[11px]">Data persists in localStorage across refreshes.</p>
          </div>
        </div>
      </footer>

      {selectedBookingOffer && (
        <BookingModal
          offer={selectedBookingOffer}
          mentor={state.members.find((m) => m.id === selectedBookingOffer.mentorId)}
          state={state}
          activeMember={activeMember}
          balance={activeBalance}
          activeBookingsCount={activeBookings.length}
          onClose={() => setBookingOfferId(null)}
          onConfirmBooking={handleConfirmBooking}
          onGoToSessions={() => navigateTo('sessions')}
        />
      )}
    </div>
  );
}

export default App;
