# VERSUS

A bracket prediction platform. Hosts build 4–32 entrant single-elimination brackets, players fill out a full bracket of predictions, then the crowd votes each matchup round by round until a champion is crowned. Correct picks score 1 point in the first round and double every round after.

Built with Next.js (App Router, Server Actions), React 19, styled-components and MySQL.

## Features

- **Bracket lifecycle** – each bracket moves `draft → predictions_open → round_1 … round_n → completed`. Hosts edit entrants and seeding while it is a draft, publish it for predictions, start voting and close each round.
- **Full-bracket predictions** – pick winners all the way to the champion. Later rounds only offer entrants you advanced, changing an early pick clears the picks that depended on it, and picks can be revised until voting starts or the deadline passes.
- **Live voting** – vote on any matchup in the current round and change your vote while the round is open. Vote counts refresh automatically.
- **Matchup pages** – head-to-head view with the vote split, your prediction and a comment thread.
- **Standings** – per-bracket standings plus a global leaderboard with `RANK`, `DENSE_RANK` and percentile.
- **Profiles** – stats, achievements, hosted brackets, followers, bio and profile photo.
- **Following feed** – brackets hosted by people you follow.
- **Achievements** – awarded by the database: first bracket, 10 predictions, first vote, a perfect round, calling the champion, following 5 people.
- **Admin console** – read-only SQL console for accounts with `is_admin`.

## Data integrity

The rules live in MySQL, so they hold even if the API is bypassed:

- A `BEFORE UPDATE` trigger only allows the legal next status for each bracket, and entrant count can never change.
- Entrants can only change while a bracket is a draft; only drafts can be deleted.
- Predictions are rejected unless predictions are open and the deadline has not passed. A first-round pick must be in that matchup, and every later pick must advance one of the same user's picks from the two feeder matchups.
- Votes are rejected unless the matchup is in the bracket's current round and the entrant is in it. `UNIQUE (user_id, matchup_id)` blocks duplicates, and vote counts are kept by `AFTER INSERT/UPDATE` triggers with atomic increments.
- `close_round` runs as one transaction with the bracket row locked: it resolves winners (ties go to the higher seed), fills the next round, scores every prediction for the round, awards achievements and advances the status. Any failure rolls the whole round back.
- Leaderboards are views computed on read.

Application code adds bcrypt password hashing, encrypted cookie sessions, ownership checks on every host action and parameterized queries throughout.

## Getting started

Requires Node.js 22+ and MySQL 8.

```sh
npm install
cp .env.example .env.local   # fill in your database credentials and a 32+ character SESSION_SECRET
npm run db:setup             # creates the database, tables, triggers and procedures
npm run db:demo              # optional: demo users and brackets in every state
npm run dev
```

Open http://localhost:3000. Demo accounts (`maya`, `theo`, `priya`, `jonas`, `sofia`, `leo`, and `admin`) all use the password `versus123`.

`npm run db:reset` drops and recreates the database.

## Project layout

```
db/            schema, procedures, triggers and seed data
scripts/       database setup and demo data
src/app/       routes
src/actions/   server actions (auth, brackets, predictions, votes, comments, follows, profile, admin)
src/lib/       database access, sessions, validation and bracket logic
src/components styled-components UI
```

## Scripts

| Command | |
|---|---|
| `npm run dev` | development server |
| `npm run build` / `npm start` | production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript |
| `npm run db:setup` | create the database |
| `npm run db:reset` | drop and recreate the database |
| `npm run db:demo` | load demo data |
