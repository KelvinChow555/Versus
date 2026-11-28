import { feederSlots } from "@/lib/bracket";
import type { Entrant, Matchup } from "@/lib/types";

export type Picks = Record<number, number>;

export function groupByRound(matchups: Matchup[]): Matchup[][] {
  const rounds: Matchup[][] = [];
  for (const matchup of matchups) {
    (rounds[matchup.round - 1] ??= []).push(matchup);
  }
  return rounds;
}

function matchupAt(rounds: Matchup[][], round: number, slot: number) {
  return rounds[round - 1]?.find((matchup) => matchup.slot === slot);
}

export function pickOptions(
  matchup: Matchup,
  rounds: Matchup[][],
  picks: Picks,
  entrants: Map<number, Entrant>,
): [Entrant | null, Entrant | null] {
  if (matchup.round === 1) return [matchup.a, matchup.b];
  const [top, bottom] = feederSlots(matchup.slot).map((slot) => {
    const feeder = matchupAt(rounds, matchup.round - 1, slot);
    const picked = feeder ? picks[feeder.matchupId] : undefined;
    return picked === undefined ? null : (entrants.get(picked) ?? null);
  });
  return [top, bottom];
}

export function prunePicks(rounds: Matchup[][], picks: Picks, entrants: Map<number, Entrant>): Picks {
  const valid: Picks = {};
  for (const round of rounds) {
    for (const matchup of round) {
      const picked = picks[matchup.matchupId];
      const options = pickOptions(matchup, rounds, valid, entrants);
      if (picked !== undefined && options.some((option) => option?.entrantId === picked)) {
        valid[matchup.matchupId] = picked;
      }
    }
  }
  return valid;
}
