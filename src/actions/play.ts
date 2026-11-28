"use server";

import { rows, run, transaction } from "@/lib/db";
import { attempt, fail, id, text } from "@/lib/forms";
import { requireViewer } from "@/lib/session";
import type { ActionState } from "@/lib/types";

function readPicks(form: FormData): Map<number, number> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(String(form.get("picks") ?? "{}"));
  } catch {
    fail("Your picks could not be read. Refresh and try again.");
  }
  if (!parsed || typeof parsed !== "object") fail("Your picks could not be read.");
  const picks = new Map<number, number>();
  for (const [matchupId, entrantId] of Object.entries(parsed)) {
    if (!Number.isInteger(Number(matchupId)) || !Number.isInteger(entrantId)) fail("Invalid pick.");
    picks.set(Number(matchupId), entrantId as number);
  }
  return picks;
}

export async function savePredictions(_: ActionState, form: FormData): Promise<ActionState> {
  return attempt(async () => {
    const viewer = await requireViewer();
    const bracketId = id(form, "bracketId");
    const picks = readPicks(form);
    if (picks.size === 0) fail("Pick at least one winner.");

    await transaction(async (conn) => {
      const matchups = await rows<{ matchupId: number }>(
        "SELECT matchup_id AS matchupId FROM Matchups WHERE bracket_id = ? ORDER BY round_number, slot_number",
        [bracketId],
        conn,
      );
      const ordered = matchups.filter(({ matchupId }) => picks.has(matchupId));
      if (ordered.length !== picks.size) fail("Some picks are not part of this bracket.");

      await run(
        `DELETE p FROM Predictions p JOIN Matchups m ON m.matchup_id = p.matchup_id
         WHERE m.bracket_id = ? AND p.user_id = ?`,
        [bracketId, viewer.userId],
        conn,
      );
      for (const { matchupId } of ordered) {
        await run(
          "INSERT INTO Predictions (user_id, matchup_id, picked_entrant_id) VALUES (?, ?, ?)",
          [viewer.userId, matchupId, picks.get(matchupId)!],
          conn,
        );
      }
    });
    return `Saved ${picks.size} ${picks.size === 1 ? "pick" : "picks"}.`;
  });
}

export async function castVote(_: ActionState, form: FormData): Promise<ActionState> {
  return attempt(async () => {
    const viewer = await requireViewer();
    await run(
      `INSERT INTO Votes (user_id, matchup_id, entrant_id) VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE entrant_id = VALUES(entrant_id)`,
      [viewer.userId, id(form, "matchupId"), id(form, "entrantId")],
    );
  });
}

export async function addComment(_: ActionState, form: FormData): Promise<ActionState> {
  return attempt(async () => {
    const viewer = await requireViewer();
    await run("INSERT INTO Comments (user_id, matchup_id, body) VALUES (?, ?, ?)", [
      viewer.userId,
      id(form, "matchupId"),
      text(form, "body", { max: 1000 }),
    ]);
    return "Posted.";
  });
}

export async function deleteComment(_: ActionState, form: FormData): Promise<ActionState> {
  return attempt(async () => {
    const viewer = await requireViewer();
    const { affectedRows } = await run(
      "DELETE FROM Comments WHERE comment_id = ? AND (user_id = ? OR ?)",
      [id(form, "commentId"), viewer.userId, viewer.isAdmin],
    );
    if (affectedRows === 0) fail("You can only delete your own comments.");
  });
}

export async function toggleFollow(_: ActionState, form: FormData): Promise<ActionState> {
  return attempt(async () => {
    const viewer = await requireViewer();
    const targetId = id(form, "userId");
    if (targetId === viewer.userId) fail("You can't follow yourself.");
    const { affectedRows } = await run(
      "DELETE FROM Follows WHERE follower_id = ? AND followed_id = ?",
      [viewer.userId, targetId],
    );
    if (affectedRows === 0) {
      await run("INSERT INTO Follows (follower_id, followed_id) VALUES (?, ?)", [viewer.userId, targetId]);
    }
  });
}
