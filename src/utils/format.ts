import { LedgerEntry } from '../types';

export function formatSlotDateTime(iso: string): string {
  const date = new Date(iso);
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

export function formatRelativeTimeHint(iso: string, now = Date.now()): string {
  const diffMs = new Date(iso).getTime() - now;
  const absMins = Math.round(Math.abs(diffMs) / 60_000);
  if (absMins < 60) {
    return diffMs >= 0 ? `in ${absMins}m` : `${absMins}m ago`;
  }
  const hours = Math.floor(absMins / 60);
  const mins = absMins % 60;
  if (hours < 24) {
    const label = mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
    return diffMs >= 0 ? `in ${label}` : `${label} ago`;
  }
  const days = Math.round(hours / 24);
  return diffMs >= 0 ? `in ${days}d` : `${days}d ago`;
}

export function exportLedgerCsv(memberName: string, entries: LedgerEntry[]): void {
  const header = ['Transaction ID', 'Timestamp', 'Type', 'Booking ID', 'Skill Offer', 'Note', 'Amount (Credits)'];
  const rows = entries.map((e) => [
    e.id,
    new Date(e.createdAt).toISOString(),
    e.type,
    e.bookingId,
    `"${e.offerTitle.replaceAll('"', '""')}"`,
    `"${e.note.replaceAll('"', '""')}"`,
    String(e.amount),
  ]);
  const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `skillswap-ledger-${memberName.toLowerCase().replace(/\s+/g, '-')}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
