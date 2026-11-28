import "server-only";
import { row, rows } from "@/lib/db";
import type { BracketDetail, BracketSummary, Comment, Entrant, Matchup, Pick, Standing } from "@/lib/types";

type SummaryRow = Omit<BracketSummary, "host"> & {
  hostId: number;
  hostUsername: string;
  hostImage: string | null;
};

const SUMMARY_SELECT = `
  SELECT b.bracket_id AS bracketId, b.title, b.description, b.entrant_count AS entrantCount,
         b.status, b.prediction_deadline AS predictionDeadline, b.created_at AS createdAt,
         u.user_id AS hostId, u.username AS hostUsername, u.profile_image AS hostImage
  FROM Brackets b
  JOIN Users u ON u.user_id = b.host_user_id`;

function toSummary({ hostId, hostUsername, hostImage, ...bracket }: SummaryRow): BracketSummary {
  return { ...bracket, host: { userId: hostId, username: hostUsername, profileImage: hostImage } };
}

export type BracketFilter = {
  query?: string;
  status?: string;
  hostId?: number;
  followedBy?: number;
  includeDrafts?: boolean;
  limit?: number;
};

export async function listBrackets(filter: BracketFilter = {}): Promise<BracketSummary[]> {
  const where: string[] = [];
  const params: (string | number)[] = [];

  if (!filter.includeDrafts) where.push("b.status <> 'draft'");
  if (filter.query) {
    where.push("(b.title LIKE ? OR b.description LIKE ?)");
    params.push(`%${filter.query}%`, `%${filter.query}%`);
  }
  if (filter.status === "live") {
    where.push("b.status LIKE 'round\\_%'");
  } else if (filter.status) {
    where.push("b.status = ?");
    params.push(filter.status);
  }
  if (filter.hostId) {
    where.push("b.host_user_id = ?");
    params.push(filter.hostId);
  }
  if (filter.followedBy) {
    where.push("b.host_user_id IN (SELECT followed_id FROM Follows WHERE follower_id = ?)");
    params.push(filter.followedBy);
  }
  params.push(filter.limit ?? 60);

  const result = await rows<SummaryRow>(
    `${SUMMARY_SELECT}
     ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
     ORDER BY b.created_at DESC, b.bracket_id DESC
     LIMIT ?`,
    params,
  );
  return result.map(toSummary);
}

export async function getBracketSummary(bracketId: number): Promise<BracketSummary | null> {
  const result = await row<SummaryRow>(`${SUMMARY_SELECT} WHERE b.bracket_id = ?`, [bracketId]);
  return result && toSummary(result);
}

type MatchupRow = {
  matchupId: number;
  round: number;
  slot: number;
  slotA: number | null;
  slotB: number | null;
  votesA: number;
  votesB: number;
  winnerId: number | null;
  commentCount: number;
};

export async function getBracket(bracketId: number): Promise<BracketDetail | null> {
  const summary = await getBracketSummary(bracketId);
  if (!summary) return null;

  const [entrants, matchupRows] = await Promise.all([
    rows<Entrant>(
      `SELECT entrant_id AS entrantId, seed_number AS seed, name, image_url AS imageUrl
       FROM Entrants WHERE bracket_id = ? ORDER BY seed_number`,
      [bracketId],
    ),
    rows<MatchupRow>(
      `SELECT m.matchup_id AS matchupId, m.round_number AS round, m.slot_number AS slot,
              m.slot_a AS slotA, m.slot_b AS slotB, m.vote_count_a AS votesA, m.vote_count_b AS votesB,
              m.winner_id AS winnerId,
              (SELECT COUNT(*) FROM Comments c WHERE c.matchup_id = m.matchup_id) AS commentCount
       FROM Matchups m WHERE m.bracket_id = ? ORDER BY m.round_number, m.slot_number`,
      [bracketId],
    ),
  ]);

  const byId = new Map(entrants.map((entrant) => [entrant.entrantId, entrant]));
  const entrantFor = (id: number | null) => (id === null ? null : (byId.get(id) ?? null));
  const matchups: Matchup[] = matchupRows.map(({ slotA, slotB, ...matchup }) => ({
    ...matchup,
    a: entrantFor(slotA),
    b: entrantFor(slotB),
  }));

  return { ...summary, entrants, matchups };
}

export async function getPicks(bracketId: number, userId: number): Promise<Record<number, Pick>> {
  const result = await rows<Pick & { matchupId: number }>(
    `SELECT p.matchup_id AS matchupId, p.picked_entrant_id AS entrantId,
            p.prediction_result AS result, p.points_earned AS points
     FROM Predictions p JOIN Matchups m ON m.matchup_id = p.matchup_id
     WHERE m.bracket_id = ? AND p.user_id = ?`,
    [bracketId, userId],
  );
  return Object.fromEntries(
    result.map(({ matchupId, result: outcome, ...pick }) => [
      matchupId,
      { ...pick, result: outcome === null ? null : Boolean(outcome) },
    ]),
  );
}

export async function getVotes(bracketId: number, userId: number): Promise<Record<number, number>> {
  const result = await rows<{ matchupId: number; entrantId: number }>(
    `SELECT v.matchup_id AS matchupId, v.entrant_id AS entrantId
     FROM Votes v JOIN Matchups m ON m.matchup_id = v.matchup_id
     WHERE m.bracket_id = ? AND v.user_id = ?`,
    [bracketId, userId],
  );
  return Object.fromEntries(result.map(({ matchupId, entrantId }) => [matchupId, entrantId]));
}

export async function getStandings(bracketId: number): Promise<Standing[]> {
  return rows<Standing>(
    `SELECT u.user_id AS userId, u.username, u.profile_image AS profileImage,
            SUM(p.points_earned) AS points,
            COALESCE(SUM(p.prediction_result), 0) AS correct,
            COUNT(p.prediction_result) AS scored,
            RANK() OVER (ORDER BY SUM(p.points_earned) DESC) AS \`rank\`
     FROM Predictions p
     JOIN Matchups m ON m.matchup_id = p.matchup_id
     JOIN Users u ON u.user_id = p.user_id
     WHERE m.bracket_id = ?
     GROUP BY u.user_id, u.username, u.profile_image
     ORDER BY \`rank\`, u.username`,
    [bracketId],
  );
}

export async function getComments(matchupId: number): Promise<Comment[]> {
  const result = await rows<Omit<Comment, "author"> & { userId: number; username: string; profileImage: string | null }>(
    `SELECT c.comment_id AS commentId, c.body, c.created_at AS createdAt,
            u.user_id AS userId, u.username, u.profile_image AS profileImage
     FROM Comments c JOIN Users u ON u.user_id = c.user_id
     WHERE c.matchup_id = ?
     ORDER BY c.created_at, c.comment_id`,
    [matchupId],
  );
  return result.map(({ userId, username, profileImage, ...comment }) => ({
    ...comment,
    author: { userId, username, profileImage },
  }));
}

export async function countPredictors(bracketId: number): Promise<number> {
  const result = await row<{ total: number }>(
    `SELECT COUNT(DISTINCT p.user_id) AS total
     FROM Predictions p JOIN Matchups m ON m.matchup_id = p.matchup_id
     WHERE m.bracket_id = ?`,
    [bracketId],
  );
  return result?.total ?? 0;
}

export async function getActivity(bracketId: number, userId?: number) {
  if (!userId) return { picks: {} as Record<number, Pick>, votes: {} as Record<number, number> };
  const [picks, votes] = await Promise.all([getPicks(bracketId, userId), getVotes(bracketId, userId)]);
  return { picks, votes };
}
