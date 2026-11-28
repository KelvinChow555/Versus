"use server";

import { redirect } from "next/navigation";
import type { PoolConnection } from "mysql2/promise";
import { row, run, transaction } from "@/lib/db";
import { attempt, fail, futureDate, httpUrl, id, optionalText, text } from "@/lib/forms";
import { requireViewer } from "@/lib/session";
import { ENTRANT_COUNTS, seedOrder, totalRounds, type BracketStatus } from "@/lib/bracket";
import type { ActionState } from "@/lib/types";

type EntrantInput = { name: string; imageUrl: string | null };

function readEntrants(form: FormData, count: number): EntrantInput[] {
  const names = form.getAll("entrantName").map((value) => String(value).trim());
  const images = form.getAll("entrantImage").map((value) => String(value).trim());
  if (names.length !== count) fail(`Enter exactly ${count} entrants.`);
  if (names.some((name) => !name)) fail("Every entrant needs a name.");
  if (names.some((name) => name.length > 200)) fail("Entrant names must be at most 200 characters.");
  if (new Set(names.map((name) => name.toLowerCase())).size !== names.length) {
    fail("Entrant names must be unique.");
  }
  return names.map((name, i) => ({ name, imageUrl: httpUrl(images[i] ?? "") }));
}

function readDetails(form: FormData) {
  return {
    title: text(form, "title", { max: 200 }),
    description: optionalText(form, "description", 2000),
    deadline: futureDate(form, "predictionDeadline"),
  };
}

async function insertMatchups(conn: PoolConnection, bracketId: number, entrantIds: number[]) {
  const order = seedOrder(entrantIds.length);
  for (let slot = 1; slot <= entrantIds.length / 2; slot++) {
    const seedA = order[slot * 2 - 2];
    const seedB = order[slot * 2 - 1];
    await run(
      "INSERT INTO Matchups (bracket_id, round_number, slot_number, slot_a, slot_b) VALUES (?, 1, ?, ?, ?)",
      [bracketId, slot, entrantIds[seedA - 1], entrantIds[seedB - 1]],
      conn,
    );
  }
  for (let round = 2; round <= totalRounds(entrantIds.length); round++) {
    for (let slot = 1; slot <= entrantIds.length / 2 ** round; slot++) {
      await run(
        "INSERT INTO Matchups (bracket_id, round_number, slot_number) VALUES (?, ?, ?)",
        [bracketId, round, slot],
        conn,
      );
    }
  }
}

export async function createBracket(_: ActionState, form: FormData): Promise<ActionState> {
  return attempt(async () => {
    const viewer = await requireViewer();
    const { title, description, deadline } = readDetails(form);
    const count = Number(form.get("entrantCount"));
    if (!ENTRANT_COUNTS.includes(count as (typeof ENTRANT_COUNTS)[number])) {
      fail("Pick 4, 8, 16 or 32 entrants.");
    }
    const entrants = readEntrants(form, count);

    const bracketId = await transaction(async (conn) => {
      const { insertId } = await run(
        `INSERT INTO Brackets (host_user_id, title, description, entrant_count, prediction_deadline)
         VALUES (?, ?, ?, ?, ?)`,
        [viewer.userId, title, description, count, deadline],
        conn,
      );
      const entrantIds: number[] = [];
      for (const [i, entrant] of entrants.entries()) {
        const result = await run(
          "INSERT INTO Entrants (bracket_id, seed_number, name, image_url) VALUES (?, ?, ?, ?)",
          [insertId, i + 1, entrant.name, entrant.imageUrl],
          conn,
        );
        entrantIds.push(result.insertId);
      }
      await insertMatchups(conn, insertId, entrantIds);
      return insertId;
    });

    redirect(`/brackets/${bracketId}`);
  });
}

async function requireHostedBracket(bracketId: number) {
  const viewer = await requireViewer();
  const bracket = await row<{ hostId: number; status: BracketStatus; entrantCount: number; deadline: Date | null }>(
    `SELECT host_user_id AS hostId, status, entrant_count AS entrantCount, prediction_deadline AS deadline
     FROM Brackets WHERE bracket_id = ?`,
    [bracketId],
  );
  if (!bracket) fail("Bracket not found.");
  if (bracket.hostId !== viewer.userId) fail("Only the host can do that.");
  return { ...bracket, viewerId: viewer.userId };
}

export async function updateDraft(_: ActionState, form: FormData): Promise<ActionState> {
  return attempt(async () => {
    const bracketId = id(form, "bracketId");
    const bracket = await requireHostedBracket(bracketId);
    if (bracket.status !== "draft") fail("Only drafts can be edited.");
    const { title, description, deadline } = readDetails(form);
    const entrants = readEntrants(form, bracket.entrantCount);

    await transaction(async (conn) => {
      await run(
        "UPDATE Brackets SET title = ?, description = ?, prediction_deadline = ? WHERE bracket_id = ?",
        [title, description, deadline, bracketId],
        conn,
      );
      for (const [i, entrant] of entrants.entries()) {
        await run(
          "UPDATE Entrants SET name = ?, image_url = ? WHERE bracket_id = ? AND seed_number = ?",
          [entrant.name, entrant.imageUrl, bracketId, i + 1],
          conn,
        );
      }
    });
    return "Draft saved.";
  });
}

export async function deleteDraft(_: ActionState, form: FormData): Promise<ActionState> {
  return attempt(async () => {
    const bracketId = id(form, "bracketId");
    const { viewerId } = await requireHostedBracket(bracketId);
    await run("DELETE FROM Brackets WHERE bracket_id = ?", [bracketId]);
    redirect(`/users/${viewerId}`);
  });
}

const NEXT_STATUS: Partial<Record<BracketStatus, BracketStatus>> = {
  draft: "predictions_open",
  predictions_open: "round_1",
};

export async function advanceBracket(_: ActionState, form: FormData): Promise<ActionState> {
  return attempt(async () => {
    const bracketId = id(form, "bracketId");
    const bracket = await requireHostedBracket(bracketId);
    const next = NEXT_STATUS[bracket.status];

    if (bracket.status === "draft" && bracket.deadline && bracket.deadline.getTime() <= Date.now()) {
      fail("Move the prediction deadline into the future before publishing.");
    }
    if (next) {
      const { affectedRows } = await run(
        "UPDATE Brackets SET status = ? WHERE bracket_id = ? AND status = ?",
        [next, bracketId, bracket.status],
      );
      if (affectedRows === 0) fail("This bracket already moved on. Refresh to see its current state.");
      return;
    }
    await run("CALL close_round(?)", [bracketId]);
  });
}
