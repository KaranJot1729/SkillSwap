import { Member, SkillOffer, SkillSwapState } from '../types';

export const ROLL_NUMBER = '2601030151';
export const STARTING_CREDITS = 10;
export const MAX_ACTIVE_BOOKINGS = 3;
export const TWO_HOURS_MS = 2 * 60 * 60 * 1000;
export const STORAGE_KEY = 'skillswap_state_v1';

const DAY_MS = 24 * 60 * 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;
const MIN_MS = 60 * 1000;

function roundToQuarterHour(ms: number): number {
  const step = 15 * MIN_MS;
  return Math.ceil(ms / step) * step;
}

function futureSlotIso(baseNow: number, dayOffset: number, hourOfDay: number, minute = 0): string {
  const d = new Date(baseNow + dayOffset * DAY_MS);
  d.setHours(hourOfDay, minute, 0, 0);
  // Ensure slots on dayOffset 0 that happened earlier today shift smoothly if needed
  if (d.getTime() <= baseNow && dayOffset >= 1) {
    return new Date(baseNow + dayOffset * DAY_MS).toISOString();
  }
  return d.toISOString();
}

export function createSeedState(now = Date.now()): SkillSwapState {
  const members: Member[] = [
    {
      id: 'm-aarav',
      name: 'Aarav Mehta',
      major: 'Computer Science · Year 3',
      avatarColor: 'bg-indigo-600',
      initials: 'AM',
    },
    {
      id: 'm-maya',
      name: 'Maya Lin',
      major: 'Product Design · Year 2',
      avatarColor: 'bg-emerald-600',
      initials: 'ML',
    },
    {
      id: 'm-rohan',
      name: 'Rohan Kulkarni',
      major: 'Mathematics & Audio · Year 4',
      avatarColor: 'bg-amber-600',
      initials: 'RK',
    },
    {
      id: 'm-sneha',
      name: 'Sneha Kapoor',
      major: 'Economics & Languages · Year 3',
      avatarColor: 'bg-rose-600',
      initials: 'SK',
    },
  ];

  // Key test-ready timestamps relative to real `now`:
  // 1) Past-start booked session (started 35 mins ago) -> mentor Rohan can mark Completed immediately
  const pastStartIso = new Date(now - 35 * MIN_MS).toISOString();
  // 2) Within-2-hours booked session (starts in 65 mins) -> learner Maya can cancel for 50% rounded-down refund
  const withinTwoHoursIso = new Date(roundToQuarterHour(now + 65 * MIN_MS)).toISOString();
  // 3) Tomorrow slot taken by Sneha on Rohan's Fully Booked offer
  const takenTomorrowIso = futureSlotIso(now, 1, 16, 0);

  // Shared overlapping time tomorrow at 11:00 to easily verify overlap blocking
  const overlapDay1At11 = futureSlotIso(now, 1, 11, 0);
  const day1At14 = futureSlotIso(now, 1, 14, 0);
  const day2At10 = futureSlotIso(now, 2, 10, 0);
  const day2At15 = futureSlotIso(now, 2, 15, 0);
  const day3At11 = futureSlotIso(now, 3, 11, 0);
  const day3At17 = futureSlotIso(now, 3, 17, 0);
  const day4At13 = futureSlotIso(now, 4, 13, 0);
  const day5At16 = futureSlotIso(now, 5, 16, 0);
  const day6At11 = futureSlotIso(now, 6, 11, 0);
  // Also an open slot 4 hours from now for testing >= 2h full refund cancellation
  const fourHoursFromNowIso = new Date(roundToQuarterHour(now + 4 * HOUR_MS)).toISOString();

  const offers: SkillOffer[] = [
    {
      id: 'off-1',
      title: 'TypeScript & React State Architecture',
      description: 'Learn strict TypeScript patterns, custom hooks, and clean state reducers without boilerplate.',
      mentorId: 'm-aarav',
      category: 'Programming',
      level: 'Intermediate',
      duration: 60,
      creditCost: 3,
      slots: [
        { id: 'slot-101', startTime: fourHoursFromNowIso, bookedByBookingId: null },
        { id: 'slot-102', startTime: overlapDay1At11, bookedByBookingId: null },
        { id: 'slot-103', startTime: day2At10, bookedByBookingId: null },
      ],
      ratings: [
        { bookingId: 'seed-r1', learnerId: 'm-maya', score: 5, createdAt: new Date(now - 3 * DAY_MS).toISOString() },
        { bookingId: 'seed-r2', learnerId: 'm-sneha', score: 4, createdAt: new Date(now - 2 * DAY_MS).toISOString() },
      ],
      createdAt: new Date(now - 5 * DAY_MS).toISOString(),
    },
    {
      id: 'off-2',
      title: 'Figma Auto-Layout & Component Systems',
      description: 'Build responsive UI kits with variants, tokens, and clean developer handoff.',
      mentorId: 'm-maya',
      category: 'Design',
      level: 'Beginner',
      duration: 60,
      creditCost: 3,
      slots: [
        { id: 'slot-104', startTime: fourHoursFromNowIso, bookedByBookingId: null },
        { id: 'slot-105', startTime: overlapDay1At11, bookedByBookingId: null },
        { id: 'slot-106', startTime: day3At11, bookedByBookingId: null },
      ],
      ratings: [
        { bookingId: 'seed-r3', learnerId: 'm-aarav', score: 5, createdAt: new Date(now - 4 * DAY_MS).toISOString() },
      ],
      createdAt: new Date(now - 6 * DAY_MS).toISOString(),
    },
    {
      id: 'off-3',
      title: 'Linear Algebra Exam Sprint',
      description: 'Eigenvalues, orthogonality, and matrix decomposition explained visually with practice problems.',
      mentorId: 'm-rohan',
      category: 'Academics',
      level: 'Intermediate',
      duration: 60,
      creditCost: 3,
      slots: [
        { id: 'slot-107', startTime: pastStartIso, bookedByBookingId: 'BK-1002' },
        { id: 'slot-108', startTime: day1At14, bookedByBookingId: null },
        { id: 'slot-109', startTime: day4At13, bookedByBookingId: null },
      ],
      ratings: [
        { bookingId: 'seed-r4', learnerId: 'm-sneha', score: 5, createdAt: new Date(now - 3 * DAY_MS).toISOString() },
        { bookingId: 'seed-r5', learnerId: 'm-aarav', score: 5, createdAt: new Date(now - 2 * DAY_MS).toISOString() },
      ],
      createdAt: new Date(now - 7 * DAY_MS).toISOString(),
    },
    {
      id: 'off-4',
      title: 'Fingerstyle Acoustic Guitar Basics',
      description: 'Master Travis picking, clean chord transitions, and rhythm independence in 30 minutes.',
      mentorId: 'm-rohan',
      category: 'Music',
      level: 'Beginner',
      duration: 30,
      creditCost: 2,
      // Fully booked offer (single slot taken by Sneha)
      slots: [
        { id: 'slot-110', startTime: takenTomorrowIso, bookedByBookingId: 'BK-1003' },
      ],
      ratings: [
        { bookingId: 'seed-r6', learnerId: 'm-maya', score: 4, createdAt: new Date(now - 2 * DAY_MS).toISOString() },
      ],
      createdAt: new Date(now - 4 * DAY_MS).toISOString(),
    },
    {
      id: 'off-5',
      title: 'Conversational Spanish for Travel',
      description: 'Practical everyday phrases, pronunciation drills, and live roleplay dialogues.',
      mentorId: 'm-sneha',
      category: 'Languages',
      level: 'Beginner',
      duration: 30,
      creditCost: 3,
      slots: [
        { id: 'slot-111', startTime: withinTwoHoursIso, bookedByBookingId: 'BK-1001' },
        { id: 'slot-112', startTime: day2At15, bookedByBookingId: null },
        { id: 'slot-113', startTime: day5At16, bookedByBookingId: null },
      ],
      ratings: [
        { bookingId: 'seed-r7', learnerId: 'm-rohan', score: 5, createdAt: new Date(now - 2 * DAY_MS).toISOString() },
      ],
      createdAt: new Date(now - 5 * DAY_MS).toISOString(),
    },
    {
      id: 'off-6',
      title: 'Data Structures & Graph Algorithms',
      description: 'BFS, DFS, Dijkstra, and dynamic programming patterns for coding interviews.',
      mentorId: 'm-aarav',
      category: 'Programming',
      level: 'Advanced',
      duration: 60,
      creditCost: 5,
      slots: [
        { id: 'slot-114', startTime: day1At14, bookedByBookingId: null },
        { id: 'slot-115', startTime: day3At17, bookedByBookingId: null },
        { id: 'slot-116', startTime: day6At11, bookedByBookingId: null },
      ],
      ratings: [
        { bookingId: 'seed-r8', learnerId: 'm-rohan', score: 5, createdAt: new Date(now - 3 * DAY_MS).toISOString() },
      ],
      createdAt: new Date(now - 5 * DAY_MS).toISOString(),
    },
    {
      id: 'off-7',
      title: 'SQL & Relational Database Modeling',
      description: 'Normalization, indexing, joins, and query tuning on real campus datasets.',
      mentorId: 'm-aarav',
      category: 'Programming',
      level: 'Beginner',
      duration: 30,
      creditCost: 2,
      slots: [
        { id: 'slot-117', startTime: day2At15, bookedByBookingId: null },
        { id: 'slot-118', startTime: day4At13, bookedByBookingId: null },
      ],
      ratings: [
        { bookingId: 'seed-r9', learnerId: 'm-maya', score: 4, createdAt: new Date(now - 1 * DAY_MS).toISOString() },
      ],
      createdAt: new Date(now - 4 * DAY_MS).toISOString(),
    },
    {
      id: 'off-8',
      title: 'Motion Prototyping & Micro-interactions',
      description: 'Turn static screens into tactile interactive prototypes with timing curves.',
      mentorId: 'm-maya',
      category: 'Design',
      level: 'Intermediate',
      duration: 60,
      creditCost: 4,
      slots: [
        { id: 'slot-119', startTime: day2At10, bookedByBookingId: null },
        { id: 'slot-120', startTime: day5At16, bookedByBookingId: null },
      ],
      ratings: [
        { bookingId: 'seed-r10', learnerId: 'm-sneha', score: 5, createdAt: new Date(now - 2 * DAY_MS).toISOString() },
      ],
      createdAt: new Date(now - 4 * DAY_MS).toISOString(),
    },
    {
      id: 'off-9',
      title: 'Portfolio Critique & Case Study Storytelling',
      description: 'Structure design decisions, metrics, and visuals for internship reviews.',
      mentorId: 'm-maya',
      category: 'Design',
      level: 'Advanced',
      duration: 60,
      creditCost: 5,
      slots: [
        { id: 'slot-121', startTime: day3At17, bookedByBookingId: null },
        { id: 'slot-122', startTime: day6At11, bookedByBookingId: null },
      ],
      ratings: [],
      createdAt: new Date(now - 3 * DAY_MS).toISOString(),
    },
    {
      id: 'off-10',
      title: 'Music Theory & Chord Progressions',
      description: 'Understand circle of fifths, modal interchange, and songwriting voicings.',
      mentorId: 'm-rohan',
      category: 'Music',
      level: 'Intermediate',
      duration: 60,
      creditCost: 3,
      slots: [
        { id: 'slot-123', startTime: overlapDay1At11, bookedByBookingId: null },
        { id: 'slot-124', startTime: day3At11, bookedByBookingId: null },
      ],
      ratings: [
        { bookingId: 'seed-r11', learnerId: 'm-aarav', score: 4, createdAt: new Date(now - 2 * DAY_MS).toISOString() },
      ],
      createdAt: new Date(now - 4 * DAY_MS).toISOString(),
    },
    {
      id: 'off-11',
      title: 'Ableton Live Beat Production Workshop',
      description: 'Drum grooves, sidechain compression, and mixing fundamentals for beginners.',
      mentorId: 'm-rohan',
      category: 'Music',
      level: 'Advanced',
      duration: 60,
      creditCost: 4,
      slots: [
        { id: 'slot-125', startTime: day2At10, bookedByBookingId: null },
        { id: 'slot-126', startTime: day5At16, bookedByBookingId: null },
      ],
      ratings: [
        { bookingId: 'seed-r12', learnerId: 'm-maya', score: 5, createdAt: new Date(now - 1 * DAY_MS).toISOString() },
      ],
      createdAt: new Date(now - 3 * DAY_MS).toISOString(),
    },
    {
      id: 'off-12',
      title: 'Japanese Hiragana & Everyday Intro',
      description: 'Read basic kana, self-introductions, and polite expressions with memory hooks.',
      mentorId: 'm-sneha',
      category: 'Languages',
      level: 'Beginner',
      duration: 30,
      creditCost: 1,
      slots: [
        { id: 'slot-127', startTime: fourHoursFromNowIso, bookedByBookingId: null },
        { id: 'slot-128', startTime: day1At14, bookedByBookingId: null },
        { id: 'slot-129', startTime: day4At13, bookedByBookingId: null },
      ],
      ratings: [
        { bookingId: 'seed-r13', learnerId: 'm-aarav', score: 5, createdAt: new Date(now - 1 * DAY_MS).toISOString() },
      ],
      createdAt: new Date(now - 3 * DAY_MS).toISOString(),
    },
    {
      id: 'off-13',
      title: 'French Pronunciation & Listening Lab',
      description: 'Tackle nasal vowels, liaison rules, and natural conversational pacing.',
      mentorId: 'm-sneha',
      category: 'Languages',
      level: 'Intermediate',
      duration: 60,
      creditCost: 3,
      slots: [
        { id: 'slot-130', startTime: day2At15, bookedByBookingId: null },
        { id: 'slot-131', startTime: day6At11, bookedByBookingId: null },
      ],
      ratings: [
        { bookingId: 'seed-r14', learnerId: 'm-maya', score: 4, createdAt: new Date(now - 2 * DAY_MS).toISOString() },
      ],
      createdAt: new Date(now - 4 * DAY_MS).toISOString(),
    },
    {
      id: 'off-14',
      title: 'Microeconomics & Game Theory Problems',
      description: 'Nash equilibrium, dominant strategies, and utility maximization step by step.',
      mentorId: 'm-sneha',
      category: 'Academics',
      level: 'Advanced',
      duration: 60,
      creditCost: 4,
      slots: [
        { id: 'slot-132', startTime: day3At11, bookedByBookingId: null },
        { id: 'slot-133', startTime: day4At13, bookedByBookingId: null },
      ],
      ratings: [
        { bookingId: 'seed-r15', learnerId: 'm-rohan', score: 5, createdAt: new Date(now - 3 * DAY_MS).toISOString() },
      ],
      createdAt: new Date(now - 5 * DAY_MS).toISOString(),
    },
  ];

  const bookings = [
    {
      id: 'BK-1001',
      offerId: 'off-5',
      slotId: 'slot-111',
      learnerId: 'm-maya',
      mentorId: 'm-sneha',
      skillTitle: 'Conversational Spanish for Travel',
      startTime: withinTwoHoursIso,
      duration: 30 as const,
      creditCost: 3,
      status: 'Booked' as const,
      createdAt: new Date(now - 5 * HOUR_MS).toISOString(),
      rating: null,
    },
    {
      id: 'BK-1002',
      offerId: 'off-3',
      slotId: 'slot-107',
      learnerId: 'm-maya',
      mentorId: 'm-rohan',
      skillTitle: 'Linear Algebra Exam Sprint',
      startTime: pastStartIso,
      duration: 60 as const,
      creditCost: 3,
      status: 'Booked' as const,
      createdAt: new Date(now - 6 * HOUR_MS).toISOString(),
      rating: null,
    },
    {
      id: 'BK-1003',
      offerId: 'off-4',
      slotId: 'slot-110',
      learnerId: 'm-sneha',
      mentorId: 'm-rohan',
      skillTitle: 'Fingerstyle Acoustic Guitar Basics',
      startTime: takenTomorrowIso,
      duration: 30 as const,
      creditCost: 2,
      status: 'Booked' as const,
      createdAt: new Date(now - 3 * HOUR_MS).toISOString(),
      rating: null,
    },
  ];

  const ledger = [
    {
      id: 'TX-1001',
      memberId: 'm-maya',
      type: 'booking' as const,
      amount: -3,
      createdAt: new Date(now - 6 * HOUR_MS).toISOString(),
      bookingId: 'BK-1002',
      offerId: 'off-3',
      offerTitle: 'Linear Algebra Exam Sprint',
      note: 'Booked session with Rohan Kulkarni',
    },
    {
      id: 'TX-1002',
      memberId: 'm-maya',
      type: 'booking' as const,
      amount: -3,
      createdAt: new Date(now - 5 * HOUR_MS).toISOString(),
      bookingId: 'BK-1001',
      offerId: 'off-5',
      offerTitle: 'Conversational Spanish for Travel',
      note: 'Booked session with Sneha Kapoor',
    },
    {
      id: 'TX-1003',
      memberId: 'm-sneha',
      type: 'booking' as const,
      amount: -2,
      createdAt: new Date(now - 3 * HOUR_MS).toISOString(),
      bookingId: 'BK-1003',
      offerId: 'off-4',
      offerTitle: 'Fingerstyle Acoustic Guitar Basics',
      note: 'Booked session with Rohan Kulkarni',
    },
  ];

  return {
    version: 1,
    activeMemberId: 'm-aarav',
    nextBookingSeq: 1004,
    nextOfferSeq: 15,
    nextSlotSeq: 134,
    nextLedgerSeq: 1004,
    members,
    offers,
    bookings,
    ledger,
  };
}
