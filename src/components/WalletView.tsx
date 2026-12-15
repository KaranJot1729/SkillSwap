import React, { useMemo } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  Coins,
  Download,
  RefreshCw,
} from 'lucide-react';
import { STARTING_CREDITS } from '../data/seed';
import { LedgerEntry, LedgerEntryType, Member } from '../types';
import { exportLedgerCsv, formatSlotDateTime } from '../utils/format';

interface WalletViewProps {
  member: Member;
  balance: number;
  ledger: LedgerEntry[];
}

const TYPE_META: Record<
  LedgerEntryType,
  { label: string; badgeClass: string; icon: React.ReactNode }
> = {
  booking: {
    label: 'Booking',
    badgeClass:
      'bg-[#fdebdc] text-[#b03a24] border-[#f8d5b6] dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/60',
    icon: <ArrowUpRight className="h-3.5 w-3.5" />,
  },
  refund: {
    label: 'Refund',
    badgeClass:
      'bg-[#f5c738]/30 text-[#212121] border-[#f5c738] dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60',
    icon: <RefreshCw className="h-3.5 w-3.5" />,
  },
  earning: {
    label: 'Earning',
    badgeClass:
      'bg-[#f0f1e1] text-[#3d8053] border-[#dcdcbc] dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60',
    icon: <ArrowDownLeft className="h-3.5 w-3.5" />,
  },
};

export const WalletView: React.FC<WalletViewProps> = ({
  member,
  balance,
  ledger,
}) => {
  const { totalEarned, totalSpent, totalRefunded, rowsWithRunningBalance } = useMemo(() => {
    const chronological = ledger
      .slice()
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

    let running = STARTING_CREDITS;
    let earned = 0;
    let spent = 0;
    let refunded = 0;

    const withBalance = chronological.map((entry) => {
      running += entry.amount;
      if (entry.type === 'earning') earned += entry.amount;
      if (entry.type === 'booking') spent += Math.abs(entry.amount);
      if (entry.type === 'refund') refunded += entry.amount;
      return { ...entry, runningBalance: running };
    });

    return {
      totalEarned: earned,
      totalSpent: spent,
      totalRefunded: refunded,
      rowsWithRunningBalance: withBalance.reverse(),
    };
  }, [ledger]);

  const ledgerSum = ledger.reduce((s, e) => s + e.amount, 0);
  const reconciled = STARTING_CREDITS + ledgerSum === balance;

  return (
    <div className="animate-fade-up space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold tracking-widest text-[#3478bb] uppercase dark:text-[#6dcaee]">
            YOUR CREDITS AT A GLANCE
          </p>
          <h1 className="font-display mt-1 text-3xl font-semibold text-[#212121] dark:text-white">
            Credit Wallet
          </h1>
          <p className="mt-1 text-sm text-[#595959] dark:text-stone-400">
            Complete time-credit ledger for <strong className="text-[#212121] dark:text-white">{member.name}</strong>.
          </p>
        </div>

        <button
          type="button"
          onClick={() => exportLedgerCsv(member.name, ledger)}
          disabled={ledger.length === 0}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#f5c738] px-4 py-2 text-xs font-bold text-[#212121] shadow-2xs transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Download className="h-3.5 w-3.5" />
          Export Ledger CSV
        </button>
      </div>

      {/* Summary Cards matching Skillxswap palette */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-3xl bg-[#212121] p-5 text-[#fafaf7] card-shadow dark:border dark:border-stone-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-stone-300">Current Balance</span>
            <Coins className="h-4 w-4 text-[#f5c738]" />
          </div>
          <p className="mt-2 font-mono-num text-3xl font-extrabold text-[#f5c738]">
            {balance} cr
          </p>
          <div className="mt-2 flex items-center gap-1.5 text-[11px] font-medium text-[#5cbf7a]">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            <span>
              {reconciled
                ? `Reconciled: ${STARTING_CREDITS} + (${ledgerSum >= 0 ? `+${ledgerSum}` : ledgerSum}) = ${balance}`
                : 'Reconciliation mismatch'}
            </span>
          </div>
        </div>

        <div className="rounded-3xl border border-[#dcdcbc] bg-[#f0f1e1] p-5 card-shadow dark:border-emerald-900/50 dark:bg-emerald-950/30">
          <p className="text-xs font-bold text-[#3d8053] dark:text-emerald-300">
            Total Earned (Mentoring)
          </p>
          <p className="mt-2 font-mono-num text-2xl font-extrabold text-[#212121] dark:text-white">
            +{totalEarned} cr
          </p>
          <p className="mt-1 text-[11px] text-[#595959] dark:text-stone-400">
            Credited when sessions are completed
          </p>
        </div>

        <div className="rounded-3xl border border-[#f8d5b6] bg-[#fdebdc] p-5 card-shadow dark:border-rose-900/50 dark:bg-rose-950/30">
          <p className="text-xs font-bold text-[#b03a24] dark:text-rose-300">
            Total Spent (Bookings)
          </p>
          <p className="mt-2 font-mono-num text-2xl font-extrabold text-[#212121] dark:text-white">
            -{totalSpent} cr
          </p>
          <p className="mt-1 text-[11px] text-[#595959] dark:text-stone-400">
            Deducted immediately on booking
          </p>
        </div>

        <div className="rounded-3xl border border-[#c9e2f5] bg-[#e4f1fb] p-5 card-shadow dark:border-sky-900/50 dark:bg-sky-950/30">
          <p className="text-xs font-bold text-[#1f4e79] dark:text-sky-300">
            Total Refunded
          </p>
          <p className="mt-2 font-mono-num text-2xl font-extrabold text-[#212121] dark:text-white">
            +{totalRefunded} cr
          </p>
          <p className="mt-1 text-[11px] text-[#595959] dark:text-stone-400">
            100% ≥ 2h · 50% rounded down &lt; 2h
          </p>
        </div>
      </div>

      {/* Ledger Table */}
      <section className="overflow-hidden rounded-3xl border border-[#e7e4db] bg-white card-shadow dark:border-stone-800 dark:bg-stone-900">
        <div className="flex items-center justify-between border-b border-[#e7e4db] px-6 py-4 dark:border-stone-800">
          <h2 className="font-display text-base font-semibold text-[#212121] dark:text-white">
            Transaction Ledger ({ledger.length} entries)
          </h2>
          <span className="rounded-full bg-[#f2f0e9] px-3 py-1 font-mono-num text-xs font-semibold text-[#212121] dark:bg-stone-800 dark:text-stone-300">
            Starting Bonus: +{STARTING_CREDITS} cr
          </span>
        </div>

        {rowsWithRunningBalance.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-display text-base font-semibold text-[#212121] dark:text-stone-200">
              No transactions yet
            </p>
            <p className="mt-1 text-xs text-[#595959] dark:text-stone-400">
              {member.name} starts with {STARTING_CREDITS} credits. Book a session or complete a mentoring session to record ledger entries.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#e7e4db] bg-[#fafaf7] text-[11px] font-bold tracking-wider text-[#595959] uppercase dark:border-stone-800 dark:bg-stone-950 dark:text-stone-400">
                <tr>
                  <th className="px-6 py-3.5">Date & Time</th>
                  <th className="px-6 py-3.5">Type</th>
                  <th className="px-6 py-3.5">Session / Reference</th>
                  <th className="px-6 py-3.5">Details</th>
                  <th className="px-6 py-3.5 text-right">Amount</th>
                  <th className="px-6 py-3.5 text-right">Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e7e4db] dark:divide-stone-800">
                {rowsWithRunningBalance.map((entry) => {
                  const meta = TYPE_META[entry.type];
                  const isPositive = entry.amount > 0;
                  return (
                    <tr
                      key={entry.id}
                      className="transition hover:bg-[#fafaf7] dark:hover:bg-stone-800/40"
                    >
                      <td className="whitespace-nowrap px-6 py-4 text-[#595959] dark:text-stone-300">
                        {formatSlotDateTime(entry.createdAt)}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${meta.badgeClass}`}
                        >
                          {meta.icon}
                          {meta.label}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-bold text-[#212121] dark:text-white">
                          {entry.offerTitle}
                        </p>
                        <p className="font-mono-num text-[11px] text-[#595959] dark:text-stone-400">
                          {entry.bookingId} · {entry.id}
                        </p>
                      </td>
                      <td className="px-6 py-4 text-[#595959] dark:text-stone-400">
                        {entry.note}
                      </td>
                      <td
                        className={`whitespace-nowrap px-6 py-4 text-right font-mono-num font-bold ${
                          entry.amount < 0
                            ? 'text-[#d2442b] dark:text-rose-400'
                            : isPositive
                              ? 'text-[#3d8053] dark:text-emerald-400'
                              : 'text-[#595959]'
                        }`}
                      >
                        {entry.amount > 0 ? `+${entry.amount}` : entry.amount} cr
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-right font-mono-num font-bold text-[#212121] dark:text-white">
                        {entry.runningBalance} cr
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
