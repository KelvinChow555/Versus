export const ENTRANT_COUNTS = [4, 8, 16, 32] as const;
export type EntrantCount = (typeof ENTRANT_COUNTS)[number];

export type BracketStatus =
  | "draft"
  | "predictions_open"
  | "round_1"
  | "round_2"
  | "round_3"
  | "round_4"
  | "round_5"
  | "completed";

export const STATUS_FILTERS = [
  { value: "", label: "All" },
  { value: "predictions_open", label: "Predicting" },
  { value: "live", label: "Live" },
  { value: "completed", label: "Completed" },
] as const;

export function totalRounds(entrantCount: number) {
  return Math.log2(entrantCount);
}

export function currentRound(status: BracketStatus): number | null {
  return status.startsWith("round_") ? Number(status.slice("round_".length)) : null;
}

export function roundName(round: number, rounds: number) {
  const remaining = rounds - round;
  if (remaining === 0) return "Final";
  if (remaining === 1) return "Semifinals";
  if (remaining === 2) return "Quarterfinals";
  return `Round of ${2 ** (remaining + 1)}`;
}

export function statusLabel(status: BracketStatus, entrantCount: number) {
  const round = currentRound(status);
  if (round !== null) return `${roundName(round, totalRounds(entrantCount))} voting`;
  if (status === "predictions_open") return "Predictions open";
  if (status === "completed") return "Completed";
  return "Draft";
}

export function pointsForRound(round: number) {
  return 2 ** (round - 1);
}

export function seedOrder(entrantCount: number): number[] {
  let order = [1];
  while (order.length < entrantCount) {
    const size = order.length * 2;
    order = order.flatMap((seed) => [seed, size + 1 - seed]);
  }
  return order;
}

export function feederSlots(slot: number): [number, number] {
  return [slot * 2 - 1, slot * 2];
}
