import "server-only";
import { row, rows } from "@/lib/db";
import { listBrackets } from "@/lib/data/brackets";
import type { Achievement, LeaderboardRow, Profile, UserRef } from "@/lib/types";

const USER_REF = "u.user_id AS userId, u.username, u.profile_image AS profileImage";

export async function getProfile(userId: number, viewerId: number | null): Promise<Profile | null> {
  const user = await row<UserRef & { bio: string | null; joinDate: Date }>(
    `SELECT ${USER_REF}, u.bio, u.join_date AS joinDate FROM Users u WHERE u.user_id = ?`,
    [userId],
  );
  if (!user) return null;

  const [stats, achievements, hosted, followers, following] = await Promise.all([
    row<{ points: number; predictions: number; correct: number }>(
      `SELECT COALESCE(SUM(points_earned), 0) AS points, COUNT(*) AS predictions,
              COALESCE(SUM(prediction_result), 0) AS correct
       FROM Predictions WHERE user_id = ?`,
      [userId],
    ),
    rows<Achievement>(
      `SELECT a.code, a.name, a.description, ac.earned_at AS earnedAt
       FROM Achievements a
       LEFT JOIN Achieved ac ON ac.achievement_code = a.code AND ac.user_id = ?
       ORDER BY ac.earned_at IS NULL, ac.earned_at, a.name`,
      [userId],
    ),
    listBrackets({ hostId: userId, includeDrafts: viewerId === userId }),
    rows<UserRef>(
      `SELECT ${USER_REF} FROM Follows f JOIN Users u ON u.user_id = f.follower_id
       WHERE f.followed_id = ? ORDER BY f.followed_at DESC`,
      [userId],
    ),
    rows<UserRef>(
      `SELECT ${USER_REF} FROM Follows f JOIN Users u ON u.user_id = f.followed_id
       WHERE f.follower_id = ? ORDER BY f.followed_at DESC`,
      [userId],
    ),
  ]);

  return {
    ...user,
    points: stats?.points ?? 0,
    predictions: stats?.predictions ?? 0,
    correct: stats?.correct ?? 0,
    achievements,
    hosted,
    followers,
    following,
  };
}

export async function getLeaderboard(limit = 100): Promise<LeaderboardRow[]> {
  return rows<LeaderboardRow>(
    `SELECT user_id AS userId, username, profile_image AS profileImage,
            total_points AS points, correct_picks AS correct, scored_picks AS scored,
            rank_position AS \`rank\`, dense_rank_position AS denseRank, percentile
     FROM Leaderboard
     ORDER BY rank_position, username
     LIMIT ?`,
    [limit],
  );
}
