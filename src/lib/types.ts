import type { BracketStatus } from "@/lib/bracket";

export type ActionState = { error?: string; success?: string };

export type UserRef = {
  userId: number;
  username: string;
  profileImage: string | null;
};

export type Viewer = UserRef & { isAdmin: boolean };

export type BracketSummary = {
  bracketId: number;
  title: string;
  description: string | null;
  entrantCount: number;
  status: BracketStatus;
  predictionDeadline: Date | null;
  createdAt: Date;
  host: UserRef;
};

export type Entrant = {
  entrantId: number;
  seed: number;
  name: string;
  imageUrl: string | null;
};

export type Matchup = {
  matchupId: number;
  round: number;
  slot: number;
  a: Entrant | null;
  b: Entrant | null;
  votesA: number;
  votesB: number;
  winnerId: number | null;
  commentCount: number;
};

export type BracketDetail = BracketSummary & {
  entrants: Entrant[];
  matchups: Matchup[];
};

export type Pick = {
  entrantId: number;
  result: boolean | null;
  points: number;
};

export type Standing = UserRef & {
  points: number;
  correct: number;
  scored: number;
  rank: number;
};

export type LeaderboardRow = Standing & {
  denseRank: number;
  percentile: number;
};

export type Comment = {
  commentId: number;
  body: string;
  createdAt: Date;
  author: UserRef;
};

export type Achievement = {
  code: string;
  name: string;
  description: string;
  earnedAt: Date | null;
};

export type Profile = UserRef & {
  bio: string | null;
  joinDate: Date;
  points: number;
  predictions: number;
  correct: number;
  achievements: Achievement[];
  hosted: BracketSummary[];
  followers: UserRef[];
  following: UserRef[];
};
