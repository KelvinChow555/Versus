"use client";

import Image from "next/image";
import styled from "styled-components";
import { VoteBar, VoteControl } from "@/components/brackets/VoteControl";
import { Badge } from "@/components/ui/feedback";
import { Muted, Stack } from "@/components/ui/layout";
import { percent, plural } from "@/lib/format";
import type { Entrant, Matchup, Pick } from "@/lib/types";

const Arena = styled.div`
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: ${({ theme }) => theme.space(6)};

  ${({ theme }) => theme.breakpoints.sm} {
    grid-template-columns: 1fr;
    text-align: center;
  }
`;

const Side = styled.div<{ $winner: boolean; $align: "left" | "right" }>`
  display: flex;
  flex-direction: column;
  align-items: ${({ $align }) => ($align === "left" ? "flex-start" : "flex-end")};
  gap: ${({ theme }) => theme.space(2)};
  text-align: ${({ $align }) => $align};
  color: ${({ $winner, theme }) => ($winner ? theme.colors.accent : theme.colors.text)};

  ${({ theme }) => theme.breakpoints.sm} {
    align-items: center;
    text-align: center;
  }
`;

const Name = styled.h2`
  font-size: clamp(1.4rem, 3.5vw, 2.2rem);
  font-weight: 800;
`;

const Picture = styled(Image)`
  border-radius: ${({ theme }) => theme.radius.md};
  object-fit: cover;
  border: 1px solid ${({ theme }) => theme.colors.border};
`;

const Versus = styled.span`
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 1.1rem;
  font-weight: 800;
  color: ${({ theme }) => theme.colors.dim};
`;

const Count = styled.p`
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 1.4rem;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
`;

type Props = {
  matchup: Matchup;
  live: boolean;
  started: boolean;
  votedFor?: number;
  pick?: Pick;
  canVote: boolean;
};

function Contender({ entrant, votes, total, matchup, started, align }: {
  entrant: Entrant | null;
  votes: number;
  total: number;
  matchup: Matchup;
  started: boolean;
  align: "left" | "right";
}) {
  return (
    <Side $winner={Boolean(entrant && matchup.winnerId === entrant.entrantId)} $align={align}>
      {entrant?.imageUrl && <Picture src={entrant.imageUrl} alt="" width={120} height={120} unoptimized />}
      <Muted>{entrant ? `Seed ${entrant.seed}` : "Waiting on the previous round"}</Muted>
      <Name>{entrant?.name ?? "TBD"}</Name>
      {started && (
        <Count>
          {votes} <Muted>({percent(votes, total)}%)</Muted>
        </Count>
      )}
    </Side>
  );
}

export function Showdown({ matchup, live, started, votedFor, pick, canVote }: Props) {
  const total = matchup.votesA + matchup.votesB;
  const picked = [matchup.a, matchup.b].find((entrant) => entrant?.entrantId === pick?.entrantId);
  return (
    <Stack $gap={6}>
      <Arena>
        <Contender entrant={matchup.a} votes={matchup.votesA} total={total} matchup={matchup} started={started} align="left" />
        <Versus>VS</Versus>
        <Contender entrant={matchup.b} votes={matchup.votesB} total={total} matchup={matchup} started={started} align="right" />
      </Arena>
      {started && <VoteBar votesA={matchup.votesA} votesB={matchup.votesB} />}
      <Stack $gap={3}>
        {started && <Muted>{plural(total, "vote")} cast</Muted>}
        {pick && (
          <Muted>
            You predicted {picked?.name ?? "an entrant who didn't make it here"}{" "}
            {pick.result !== null && <Badge $tone={pick.result ? "success" : "error"}>{pick.result ? `+${pick.points} pts` : "missed"}</Badge>}
          </Muted>
        )}
        {live && canVote && matchup.a && matchup.b && (
          <VoteControl matchupId={matchup.matchupId} a={matchup.a} b={matchup.b} votedFor={votedFor} size="md" />
        )}
      </Stack>
    </Stack>
  );
}
