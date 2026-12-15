# SkillSwap — Peer Skill Exchange & Time-Credit Platform

**Roll Number:** `2601030151`

A responsive multi-page React + TypeScript + Tailwind CSS web application where students teach what they know, learn what they need, and pay each other in time credits instead of money.

## Implemented Features

1. **Multi-Page Navigation & Demo Member Switcher**
   - Pages: `Home` (`#/`), `How It Works` (`#/how-it-works`), `Explore Skills` (`#/explore`), `My Sessions` (`#/sessions`), `Credit Wallet` (`#/wallet`), `Mentor Desk` (`#/mentor-desk`), and `About` (`#/about`).
   - Switch between 4 pre-seeded demo members (`Aarav Mehta`, `Maya Lin`, `Rohan Kulkarni`, `Sneha Kapoor`) with a **Reset Demo** control and Dark Mode toggle.
2. **Skill Marketplace (`Explore Skills`)**
   - 14 pre-seeded peer skill offers across 5 categories (`Programming`, `Design`, `Music`, `Languages`, `Academics`) and 3 levels (`Beginner`, `Intermediate`, `Advanced`).
   - Search by title or mentor, simultaneous Category + Level filters, Sorting (Highest Rated, Credit Cost Low→High / High→Low), `Fully Booked` handling, and self-booking prevention.
   - Category-based **Picked for You** recommendations.
3. **Session Booking & Strict Validation**
   - Enforces all 5 booking blocks with clear messages: insufficient credits, taken/past slot, max 3 active bookings, overlapping time conflict, and self-booking.
   - Deducts credits immediately, generates unique Booking IDs (`BK-XXXX`), and records ledger entries.
4. **Credit Wallet**
   - 10 starting credits per member, live reconciled balance (`10 + sum(ledger)`), summary cards, running-balance transaction ledger, and CSV export.
5. **My Sessions**
   - Status tracking (`Booked`, `Completed`, `Cancelled`), upcoming schedule strip, 2-hour cancellation refund rule (`>= 2h`: 100%, `< 2h`: 50% rounded down) with slot release, and single-submission 1–5 star ratings.
6. **Mentor Desk**
   - Create offers with future time-slot validation, view bookings sorted by start time, mark sessions `Completed` only after start time to credit the mentor wallet, and view the Top Mentors Leaderboard.
7. **Persistence**
   - All offers, bookings, ratings, and ledger entries persist in `localStorage` across page refreshes.

## Running Locally & Testing

```bash
npm install
npm test      # Runs 11 unit & self-test scenario checks
npm run build # Typechecks and builds dist/
npm run dev   # Starts local Vite dev server
```
