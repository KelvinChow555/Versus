"use client";

import styled from "styled-components";
import { castVote } from "@/actions/play";
import { ActionForm, SubmitButton } from "@/components/forms/ActionForm";
import { percent } from "@/lib/format";
import type { Entrant } from "@/lib/types";

const Buttons = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: ${({ theme }) => theme.space(2)};
  width: 100%;

  button {
    min-width: 0;
  }
`;

const Label = styled.span`
  overflow: hidden;
  text-overflow: ellipsis;
`;

type Props = {
  matchupId: number;
  a: Entrant;
  b: Entrant;
  votedFor?: number;
  size?: "sm" | "md";
};

export function VoteControl({ matchupId, a, b, votedFor, size = "sm" }: Props) {
  return (
    <ActionForm action={castVote} hidden={{ matchupId }} quiet>
      <Buttons>
        {[a, b].map((entrant) => (
          <SubmitButton
            key={entrant.entrantId}
            name="entrantId"
            value={entrant.entrantId}
            $variant="secondary"
            $size={size}
            $active={votedFor === entrant.entrantId}
            aria-pressed={votedFor === entrant.entrantId}
          >
            <Label>
              {votedFor === entrant.entrantId ? "✓ " : ""}
              {entrant.name}
            </Label>
          </SubmitButton>
        ))}
      </Buttons>
    </ActionForm>
  );
}

const Track = styled.div`
  display: flex;
  height: 6px;
  border-radius: 3px;
  overflow: hidden;
  background: ${({ theme }) => theme.colors.raised};
`;

const Fill = styled.div<{ $share: number; $leading: boolean }>`
  width: ${({ $share }) => $share}%;
  background: ${({ $leading, theme }) => ($leading ? theme.colors.accent : theme.colors.dim)};
  transition: width 0.4s ease;
`;

export function VoteBar({ votesA, votesB }: { votesA: number; votesB: number }) {
  const share = percent(votesA, votesA + votesB);
  if (votesA + votesB === 0) return <Track />;
  return (
    <Track role="img" aria-label={`${share}% to ${100 - share}%`}>
      <Fill $share={share} $leading={votesA >= votesB} />
      <Fill $share={100 - share} $leading={votesB > votesA} />
    </Track>
  );
}
