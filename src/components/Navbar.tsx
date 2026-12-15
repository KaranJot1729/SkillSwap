import React from 'react';
import {
  BookOpen,
  Briefcase,
  CalendarCheck2,
  Coins,
  Compass,
  Home,
  Info,
  Moon,
  RotateCcw,
  Sun,
  UserCheck,
} from 'lucide-react';
import { ROLL_NUMBER } from '../data/seed';
import { Member } from '../types';

export type ActiveTab =
  | 'home'
  | 'how-it-works'
  | 'marketplace'
  | 'sessions'
  | 'wallet'
  | 'mentor'
  | 'about';

interface NavbarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  members: Member[];
  activeMember: Member;
  getBalance: (memberId: string) => number;
  onSelectMember: (memberId: string) => void;
  activeBookingsCount: number;
  mentorPendingCount: number;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onResetDemo: () => void;
}

const BrandSparkleEmblem: React.FC = () => (
  <svg
    viewBox="0 0 36 36"
    className="h-8 w-8 shrink-0 transition-transform duration-500 hover:rotate-45"
    aria-hidden="true"
  >
    <circle cx="18" cy="5" r="2.6" fill="#3478bb" />
    <circle cx="27.5" cy="9" r="2.4" fill="#ef8f45" />
    <circle cx="31" cy="18" r="2.6" fill="#5cbf7a" />
    <circle cx="27" cy="27" r="2.4" fill="#a354d1" />
    <circle cx="18" cy="31" r="2.6" fill="#eda1cf" />
    <circle cx="8.5" cy="27" r="2.4" fill="#6dcaee" />
    <circle cx="5" cy="18" r="2.6" fill="#f5c738" />
    <circle cx="9" cy="9" r="2.4" fill="#ef4d31" />
    <path
      d="M18 10.5L19.9 16.1L25.5 18L19.9 19.9L18 25.5L16.1 19.9L10.5 18L16.1 16.1Z"
      fill="#f5c738"
    />
  </svg>
);

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onTabChange,
  members,
  activeMember,
  getBalance,
  onSelectMember,
  activeBookingsCount,
  mentorPendingCount,
  darkMode,
  onToggleDarkMode,
  onResetDemo,
}) => {
  const balance = getBalance(activeMember.id);

  const navLinks: Array<{ id: ActiveTab; label: string; badge?: string | number }> = [
    { id: 'home', label: 'Home' },
    { id: 'how-it-works', label: 'How It Works' },
    { id: 'marketplace', label: 'Marketplace' },
    {
      id: 'sessions',
      label: 'My Sessions',
      badge: activeBookingsCount > 0 ? `${activeBookingsCount}/3` : undefined,
    },
    { id: 'wallet', label: 'Wallet' },
    {
      id: 'mentor',
      label: 'Mentor Desk',
      badge: mentorPendingCount > 0 ? mentorPendingCount : undefined,
    },
    { id: 'about', label: 'About' },
  ];

  const mobileTabs: Array<{
    id: ActiveTab;
    label: string;
    icon: React.ReactNode;
    badge?: string | number;
  }> = [
    { id: 'home', label: 'Home', icon: <Home className="h-4 w-4" /> },
    { id: 'marketplace', label: 'Marketplace', icon: <Compass className="h-4 w-4" /> },
    {
      id: 'sessions',
      label: 'My Sessions',
      icon: <CalendarCheck2 className="h-4 w-4" />,
      badge: activeBookingsCount > 0 ? `${activeBookingsCount}/3` : undefined,
    },
    { id: 'wallet', label: 'Wallet', icon: <Coins className="h-4 w-4" /> },
    {
      id: 'mentor',
      label: 'Mentor Desk',
      icon: <Briefcase className="h-4 w-4" />,
      badge: mentorPendingCount > 0 ? mentorPendingCount : undefined,
    },
  ];

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-[#e7e4db] bg-[#fafaf7]/90 backdrop-blur-md transition-colors dark:border-stone-800 dark:bg-[#161614]/90">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          {/* Left: Sparkle Logo + SkillSwap + Roll Pill */}
          <button
            type="button"
            onClick={() => onTabChange('home')}
            className="flex items-center gap-2 text-left focus:outline-none"
          >
            <BrandSparkleEmblem />
            <span className="text-[17px] font-bold tracking-tight text-[#212121] dark:text-[#fafaf7]">
              SkillSwap
            </span>
            <span className="hidden rounded-full border border-[#e7e4db] bg-[#f2f0e9] px-2 py-0.5 font-mono-num text-[10px] font-bold text-[#212121] xl:inline-block dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200">
              #{ROLL_NUMBER}
            </span>
          </button>

          {/* Center: Clean Horizontal Text Links (like Skill x Swap) */}
          <nav className="hidden items-center gap-4 lg:flex" aria-label="Primary">
            {navLinks.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  className={`relative flex items-center gap-1 py-1 text-[13px] transition-colors ${
                    isActive
                      ? 'font-bold text-[#212121] dark:text-[#f5c738]'
                      : 'font-medium text-[#595959] hover:text-[#212121] dark:text-stone-300 dark:hover:text-white'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.badge !== undefined && (
                    <span className="rounded-full bg-[#f5c738] px-1.5 py-0.2 font-mono-num text-[10px] font-bold text-[#212121]">
                      {item.badge}
                    </span>
                  )}
                  {isActive && (
                    <span className="absolute right-0 -bottom-0.5 left-0 h-0.5 rounded-full bg-[#3478bb] dark:bg-[#f5c738]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right: Member Switcher Pill + Live Yellow Balance Pill + Theme + Reset */}
          <div className="flex items-center gap-2">
            {/* Demo Member Switcher (white outlined pill like "Sign In") */}
            <div className="relative flex items-center">
              <UserCheck className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#595959] dark:text-stone-400" />
              <select
                aria-label="Switch Demo Member"
                value={activeMember.id}
                onChange={(e) => onSelectMember(e.target.value)}
                className="max-w-[132px] appearance-none rounded-full border border-[#e7e4db] bg-white py-1.5 pr-6 pl-8 text-xs font-semibold text-[#212121] shadow-2xs transition hover:border-[#3478bb] focus:border-[#3478bb] focus:outline-none sm:max-w-none dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
              >
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({getBalance(m.id)} cr)
                  </option>
                ))}
              </select>
            </div>

            {/* Live Balance Yellow Pill (like "Join Free") */}
            <button
              type="button"
              onClick={() => onTabChange('wallet')}
              title="Open Credit Wallet"
              className="flex items-center gap-1.5 rounded-full bg-[#f5c738] px-3.5 py-1.5 font-mono-num text-xs font-bold text-[#212121] shadow-2xs transition duration-200 hover:brightness-95 active:scale-95"
            >
              <span>{balance} cr</span>
            </button>

            {/* Dark Mode Toggle */}
            <button
              type="button"
              onClick={onToggleDarkMode}
              aria-label="Toggle dark mode"
              title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="rounded-full border border-[#e7e4db] bg-white p-1.5 text-[#595959] transition hover:bg-[#f2f0e9] hover:text-[#212121] dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300 dark:hover:bg-stone-800"
            >
              {darkMode ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>

            {/* Reset Demo */}
            <button
              type="button"
              onClick={onResetDemo}
              title="Reset demo data to starting state"
              className="flex items-center gap-1 rounded-full border border-[#e7e4db] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#595959] transition hover:border-[#ef4d31] hover:text-[#d2442b] dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">Reset</span>
            </button>
          </div>
        </div>

        {/* Tablet secondary nav strip (md..lg) so How It Works & About stay reachable */}
        <div className="flex items-center gap-2 overflow-x-auto border-t border-[#e7e4db]/70 px-4 py-1.5 lg:hidden dark:border-stone-800">
          {navLinks.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition ${
                  isActive
                    ? 'bg-[#212121] text-[#fafaf7] dark:bg-[#f5c738] dark:text-[#212121]'
                    : 'text-[#595959] hover:bg-[#f2f0e9] dark:text-stone-300'
                }`}
              >
                {item.label}
                {item.badge !== undefined ? ` (${item.badge})` : ''}
              </button>
            );
          })}
          <span className="ml-auto inline-flex shrink-0 items-center gap-1 font-mono-num text-[10px] font-bold text-[#595959] sm:hidden">
            <BookOpen className="h-3 w-3" /> #{ROLL_NUMBER}
          </span>
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed right-0 bottom-0 left-0 z-30 flex items-center justify-around border-t border-[#e7e4db] bg-[#fafaf7]/95 px-2 py-1.5 backdrop-blur-md md:hidden dark:border-stone-800 dark:bg-[#161614]/95">
        {mobileTabs.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange(item.id)}
              className={`relative flex flex-col items-center gap-0.5 rounded-xl px-2.5 py-1 text-[10px] font-semibold transition ${
                isActive
                  ? 'text-[#3478bb] dark:text-[#f5c738]'
                  : 'text-[#595959] dark:text-stone-400'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
              {item.badge !== undefined && (
                <span className="absolute -top-0.5 right-0.5 rounded-full bg-[#f5c738] px-1 text-[9px] font-bold text-[#212121]">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => onTabChange('about')}
          className={`flex flex-col items-center gap-0.5 rounded-xl px-2.5 py-1 text-[10px] font-semibold ${
            activeTab === 'about'
              ? 'text-[#3478bb] dark:text-[#f5c738]'
              : 'text-[#595959] dark:text-stone-400'
          }`}
        >
          <Info className="h-4 w-4" />
          <span>About</span>
        </button>
      </nav>
    </>
  );
};
