"use client";

import { UserChip } from "@/components/ui/Avatar";
import { EmptyState } from "@/components/ui/feedback";
import { HighlightRow, NumberCell, Table, TableWrap } from "@/components/ui/Table";
import { percent } from "@/lib/format";
import type { LeaderboardRow, Standing } from "@/lib/types";

type Props = {
  rows: (Standing | LeaderboardRow)[];
  viewerId?: number;
  empty: string;
};

export function RankTable({ rows, viewerId, empty }: Props) {
  if (rows.length === 0) return <EmptyState>{empty}</EmptyState>;
  const global = "percentile" in rows[0];
  return (
    <TableWrap>
      <Table>
        <thead>
          <tr>
            <th>Rank</th>
            <th>Player</th>
            <th>Points</th>
            <th>Correct</th>
            <th>Accuracy</th>
            {global && <th>Dense rank</th>}
            {global && <th>Percentile</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((entry) => (
            <HighlightRow key={entry.userId} $active={entry.userId === viewerId}>
              <NumberCell>#{entry.rank}</NumberCell>
              <td>
                <UserChip user={entry} size={24} />
              </td>
              <NumberCell>{entry.points}</NumberCell>
              <NumberCell>
                {entry.correct}/{entry.scored}
              </NumberCell>
              <NumberCell>{entry.scored ? `${percent(entry.correct, entry.scored)}%` : "–"}</NumberCell>
              {"percentile" in entry && <NumberCell>{entry.denseRank}</NumberCell>}
              {"percentile" in entry && <NumberCell>{Math.round((1 - entry.percentile) * 100)}</NumberCell>}
            </HighlightRow>
          ))}
        </tbody>
      </Table>
    </TableWrap>
  );
}
