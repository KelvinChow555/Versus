"use client";

import { useMemo, useState } from "react";
import styled from "styled-components";
import { savePredictions } from "@/actions/play";
import { ActionForm, SubmitButton } from "@/components/forms/ActionForm";
import { Columns, EntrantLine, MatchupBox, RoundColumn, Scroller } from "@/components/brackets/board";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Muted, Row, Strong } from "@/components/ui/layout";
import { totalRounds } from "@/lib/bracket";
import { groupByRound, pickOptions, prunePicks, type Picks } from "@/lib/board";
import type { BracketDetail } from "@/lib/types";

const Summary = styled(Row)`
  position: sticky;
  bottom: ${({ theme }) => theme.space(4)};
  z-index: 1;
  padding: ${({ theme }) => theme.space(4)};
  border: 1px solid ${({ theme }) => theme.colors.accent};
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.45);
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.surface};
`;

const Champion = styled(Strong)`
  color: ${({ theme }) => theme.colors.accent};
`;

type Props = {
  bracket: BracketDetail;
  initialPicks: Picks;
};

export function PredictionPicker({ bracket, initialPicks }: Props) {
  const rounds = useMemo(() => groupByRound(bracket.matchups), [bracket.matchups]);
  const entrants = useMemo(() => new Map(bracket.entrants.map((e) => [e.entrantId, e])), [bracket.entrants]);
  const [picks, setPicks] = useState<Picks>(initialPicks);

  const made = Object.keys(picks).length;
  const final = rounds.at(-1)?.[0];
  const champion = final && picks[final.matchupId] ? entrants.get(picks[final.matchupId]) : undefined;

  function choose(matchupId: number, entrantId: number) {
    setPicks((current) => prunePicks(rounds, { ...current, [matchupId]: entrantId }, entrants));
  }

  return (
    <ActionForm
      action={savePredictions}
      hidden={{ bracketId: bracket.bracketId, picks: JSON.stringify(picks) }}
    >
      <Card>
        <Scroller>
          <Columns $rounds={rounds.length}>
            {rounds.map((matchups, index) => (
              <RoundColumn key={index} round={index + 1} rounds={totalRounds(bracket.entrantCount)} current={false}>
                {matchups.map((matchup) => (
                  <MatchupBox key={matchup.matchupId}>
                    {pickOptions(matchup, rounds, picks, entrants).map((option, side) => (
                      <EntrantLine
                        key={side}
                        entrant={option}
                        placeholder="Pick the previous round first"
                        tone={option && picks[matchup.matchupId] === option.entrantId ? "selected" : "default"}
                        onSelect={option ? () => choose(matchup.matchupId, option.entrantId) : undefined}
                      />
                    ))}
                  </MatchupBox>
                ))}
              </RoundColumn>
            ))}
          </Columns>
        </Scroller>
      </Card>
      <Summary $justify="space-between">
        <Row $gap={4}>
          <Muted>
            <Strong>{made}</Strong> of {bracket.matchups.length} picks
          </Muted>
          <Muted>Champion: {champion ? <Champion>{champion.name}</Champion> : "not picked yet"}</Muted>
        </Row>
        <Row $gap={2}>
          <Button type="button" $variant="ghost" $size="sm" onClick={() => setPicks({})} disabled={made === 0}>
            Clear
          </Button>
          <SubmitButton $size="sm" disabled={made === 0} pendingLabel="Saving…">
            Save picks
          </SubmitButton>
        </Row>
      </Summary>
    </ActionForm>
  );
}
