import bcrypt from "bcryptjs";
import mysql from "mysql2/promise";
import { seedOrder, totalRounds } from "../src/lib/bracket.ts";

const PASSWORD = "versus123";

const USERS = [
  { username: "admin", bio: "Keeps the lights on.", admin: true },
  { username: "maya", bio: "Brackets are my love language." },
  { username: "theo", bio: "Always picks the underdog." },
  { username: "priya", bio: "Spreadsheet-driven predictions." },
  { username: "jonas", bio: "Here for the comment section." },
  { username: "sofia", bio: "Undefeated in office pools (allegedly)." },
  { username: "leo", bio: null },
];

const FOLLOWS = [
  ["theo", "maya"], ["priya", "maya"], ["jonas", "maya"], ["sofia", "priya"],
  ["leo", "maya"], ["maya", "priya"], ["theo", "sofia"], ["jonas", "theo"],
];

const BRACKETS = [
  {
    host: "maya",
    title: "Best breakfast food",
    description: "The most important meal of the day deserves a champion.",
    entrants: ["Pancakes", "Eggs Benedict", "Breakfast burrito", "Bagel & lox", "Waffles", "French toast", "Shakshuka", "Avocado toast"],
    closeRounds: 3,
  },
  {
    host: "priya",
    title: "Greatest programming language",
    description: "Settle it once and for all. Voting is live.",
    entrants: ["Python", "Go", "Rust", "TypeScript", "C", "Java", "OCaml", "SQL"],
    closeRounds: 1,
  },
  {
    host: "theo",
    title: "Ultimate study snack",
    description: "Finals week fuel.",
    entrants: ["Trail mix", "Popcorn", "Gummy bears", "Apple slices"],
    closeRounds: 0,
  },
  {
    host: "sofia",
    title: "Best pizza topping",
    description: "Sixteen toppings enter. Fill out your bracket before voting starts.",
    entrants: [
      "Pepperoni", "Mushroom", "Sausage", "Basil", "Pineapple", "Jalapeño", "Onion", "Olive",
      "Bacon", "Spinach", "Ham", "Garlic", "Bell pepper", "Anchovy", "Ricotta", "Hot honey",
    ],
    closeRounds: null,
  },
  {
    host: "maya",
    title: "Best board game",
    description: "Still deciding on the field.",
    entrants: ["Catan", "Ticket to Ride", "Codenames", "Azul"],
    draft: true,
  },
];

const COMMENTS = [
  "This one is not even close.",
  "Hot take incoming: the lower seed takes it.",
  "I changed my vote three times.",
  "Respectfully, everyone voting the other way is wrong.",
  "Upset alert!",
];

let seed = 42;
function random() {
  seed = (seed * 1103515245 + 12345) % 2 ** 31;
  return seed / 2 ** 31;
}

const conn = await mysql.createConnection({
  host: process.env.DB_HOST ?? "localhost",
  port: Number(process.env.DB_PORT ?? 3306),
  user: process.env.DB_USER ?? "root",
  password: process.env.DB_PASSWORD ?? "",
  database: process.env.DB_NAME ?? "versus",
});
await conn.query("SET time_zone = '+00:00'");
const query = async (sql, params = []) => (await conn.query(sql, params))[0];

const hash = await bcrypt.hash(PASSWORD, 12);
const userIds = {};
for (const user of USERS) {
  const { insertId } = await query(
    "INSERT INTO Users (username, email, password, bio, is_admin) VALUES (?, ?, ?, ?, ?)",
    [user.username, `${user.username}@example.com`, hash, user.bio, Boolean(user.admin)],
  );
  userIds[user.username] = insertId;
}
for (const [follower, followed] of FOLLOWS) {
  await query("INSERT INTO Follows (follower_id, followed_id) VALUES (?, ?)", [userIds[follower], userIds[followed]]);
}

const players = USERS.filter((user) => !user.admin).map((user) => userIds[user.username]);

async function matchupsOf(bracketId) {
  return query(
    `SELECT matchup_id AS id, round_number AS round, slot_number AS slot, slot_a AS a, slot_b AS b
     FROM Matchups WHERE bracket_id = ? ORDER BY round_number, slot_number`,
    [bracketId],
  );
}

async function createBracket(spec) {
  const count = spec.entrants.length;
  const { insertId: bracketId } = await query(
    "INSERT INTO Brackets (host_user_id, title, description, entrant_count) VALUES (?, ?, ?, ?)",
    [userIds[spec.host], spec.title, spec.description, count],
  );
  const entrantIds = [];
  for (const [i, name] of spec.entrants.entries()) {
    const { insertId } = await query(
      "INSERT INTO Entrants (bracket_id, seed_number, name) VALUES (?, ?, ?)",
      [bracketId, i + 1, name],
    );
    entrantIds.push(insertId);
  }
  const order = seedOrder(count);
  for (let slot = 1; slot <= count / 2; slot++) {
    await query(
      "INSERT INTO Matchups (bracket_id, round_number, slot_number, slot_a, slot_b) VALUES (?, 1, ?, ?, ?)",
      [bracketId, slot, entrantIds[order[slot * 2 - 2] - 1], entrantIds[order[slot * 2 - 1] - 1]],
    );
  }
  for (let round = 2; round <= totalRounds(count); round++) {
    for (let slot = 1; slot <= count / 2 ** round; slot++) {
      await query("INSERT INTO Matchups (bracket_id, round_number, slot_number) VALUES (?, ?, ?)", [bracketId, round, slot]);
    }
  }
  return bracketId;
}

async function predict(bracketId, userId) {
  const matchups = await matchupsOf(bracketId);
  const picks = new Map();
  for (const matchup of matchups) {
    const options =
      matchup.round === 1
        ? [matchup.a, matchup.b]
        : [2 * matchup.slot - 1, 2 * matchup.slot].map(
            (slot) => picks.get(matchups.find((m) => m.round === matchup.round - 1 && m.slot === slot).id),
          );
    const pick = options[random() < 0.6 ? 0 : 1];
    picks.set(matchup.id, pick);
    await query("INSERT INTO Predictions (user_id, matchup_id, picked_entrant_id) VALUES (?, ?, ?)", [userId, matchup.id, pick]);
  }
}

async function voteRound(bracketId, round) {
  const matchups = (await matchupsOf(bracketId)).filter((matchup) => matchup.round === round);
  for (const matchup of matchups) {
    for (const userId of players) {
      const entrant = random() < 0.58 ? matchup.a : matchup.b;
      await query("INSERT INTO Votes (user_id, matchup_id, entrant_id) VALUES (?, ?, ?)", [userId, matchup.id, entrant]);
    }
    if (random() < 0.5) {
      const author = players[Math.floor(random() * players.length)];
      const body = COMMENTS[Math.floor(random() * COMMENTS.length)];
      await query("INSERT INTO Comments (user_id, matchup_id, body) VALUES (?, ?, ?)", [author, matchup.id, body]);
    }
  }
}

try {
  for (const spec of BRACKETS) {
    const bracketId = await createBracket(spec);
    if (spec.draft) continue;
    await query("UPDATE Brackets SET status = 'predictions_open' WHERE bracket_id = ?", [bracketId]);
    for (const userId of players) {
      if (random() < 0.85) await predict(bracketId, userId);
    }
    if (spec.closeRounds === null) continue;
    await query("UPDATE Brackets SET status = 'round_1' WHERE bracket_id = ?", [bracketId]);
    for (let round = 1; round <= Math.min(spec.closeRounds + 1, totalRounds(spec.entrants.length)); round++) {
      await voteRound(bracketId, round);
      if (round <= spec.closeRounds) await query("CALL close_round(?)", [bracketId]);
    }
  }
  console.log(`Seeded ${USERS.length} users and ${BRACKETS.length} brackets. Every password is "${PASSWORD}".`);
} finally {
  await conn.end();
}
