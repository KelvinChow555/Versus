"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import styled, { css } from "styled-components";
import { pointsForRound, roundName } from "@/lib/bracket";
import type { Entrant } from "@/lib/types";

export const Scroller = styled.div`
  overflow-x: auto;
  padding-bottom: ${({ theme }) => theme.space(4)};
  margin: 0 -${({ theme }) => theme.space(2)};
`;

export const Columns = styled.div<{ $rounds: number }>`
  display: grid;
  grid-template-columns: repeat(${({ $rounds }) => $rounds}, minmax(220px, 1fr));
  gap: ${({ theme }) => theme.space(6)};
  padding: 0 ${({ theme }) => theme.space(2)};
  min-width: ${({ $rounds }) => $rounds * 236}px;
`;

const Column = styled.div`
  display: flex;
  flex-direction: column;
`;

const ColumnBody = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-around;
  gap: ${({ theme }) => theme.space(3)};
`;

const ColumnHeading = styled.div<{ $current: boolean }>`
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  padding-bottom: ${({ theme }) => theme.space(2)};
  margin-bottom: ${({ theme }) => theme.space(3)};
  border-bottom: 2px solid ${({ $current, theme }) => ($current ? theme.colors.accent : theme.colors.border)};
  font-family: ${({ theme }) => theme.fonts.display};
  font-weight: 700;
  font-size: 0.85rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: ${({ $current, theme }) => ($current ? theme.colors.text : theme.colors.dim)};

  small {
    font-family: ${({ theme }) => theme.fonts.body};
    font-size: 0.7rem;
    font-weight: 500;
    letter-spacing: 0;
    text-transform: none;
    color: ${({ theme }) => theme.colors.dim};
  }
`;

export function RoundColumn({
  round,
  rounds,
  current,
  children,
}: {
  round: number;
  rounds: number;
  current: boolean;
  children: ReactNode;
}) {
  const points = pointsForRound(round);
  return (
    <Column>
      <ColumnHeading $current={current}>
        {roundName(round, rounds)}
        <small>
          {points} {points === 1 ? "pt" : "pts"} per pick
        </small>
      </ColumnHeading>
      <ColumnBody>{children}</ColumnBody>
    </Column>
  );
}

export const MatchupBox = styled.div<{ $live?: boolean }>`
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ $live, theme }) => ($live ? theme.colors.accent : theme.colors.border)};
  border-radius: ${({ theme }) => theme.radius.md};
  overflow: hidden;
`;

export type LineTone = "default" | "winner" | "loser" | "selected" | "hit" | "miss";

const lineTones = {
  default: css``,
  winner: css`
    color: ${({ theme }) => theme.colors.accent};
    font-weight: 600;
  `,
  loser: css`
    color: ${({ theme }) => theme.colors.dim};
  `,
  selected: css`
    background: ${({ theme }) => theme.colors.accentWash};
    color: ${({ theme }) => theme.colors.accent};
    font-weight: 600;
  `,
  hit: css`
    background: ${({ theme }) => theme.colors.successWash};
  `,
  miss: css`
    background: ${({ theme }) => theme.colors.errorWash};
  `,
};

const lineStyles = css<{ $tone: LineTone }>`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space(2)};
  width: 100%;
  min-height: 40px;
  padding: ${({ theme }) => `${theme.space(2)} ${theme.space(3)}`};
  border: none;
  background: transparent;
  text-align: left;
  font-size: 0.88rem;

  & + & {
    border-top: 1px solid ${({ theme }) => theme.colors.border};
  }

  ${({ $tone }) => lineTones[$tone]}
`;

const LineDiv = styled.div<{ $tone: LineTone }>`
  ${lineStyles}
`;

const LineButton = styled.button<{ $tone: LineTone }>`
  ${lineStyles}
  cursor: pointer;
  transition: background 0.12s ease;

  &:hover:not(:disabled) {
    background: ${({ theme }) => theme.colors.raised};
  }

  &:disabled {
    cursor: default;
  }
`;

const Seed = styled.span`
  min-width: 1.4rem;
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 0.72rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.dim};
`;

const Name = styled.span<{ $empty: boolean }>`
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-style: ${({ $empty }) => ($empty ? "italic" : "normal")};
  color: ${({ $empty, theme }) => ($empty ? theme.colors.dim : "inherit")};
`;

const Thumb = styled(Image)`
  border-radius: 4px;
  object-fit: cover;
  flex-shrink: 0;
`;

const Trailing = styled.span`
  font-size: 0.75rem;
  color: ${({ theme }) => theme.colors.dim};
  font-variant-numeric: tabular-nums;
`;

type LineProps = {
  entrant: Entrant | null;
  tone?: LineTone;
  trailing?: ReactNode;
  onSelect?: () => void;
  placeholder?: string;
};

export function EntrantLine({ entrant, tone = "default", trailing, onSelect, placeholder = "TBD" }: LineProps) {
  const content = (
    <>
      <Seed>{entrant?.seed ?? ""}</Seed>
      {entrant?.imageUrl && <Thumb src={entrant.imageUrl} alt="" width={22} height={22} unoptimized />}
      <Name $empty={!entrant}>{entrant?.name ?? placeholder}</Name>
      {trailing && <Trailing>{trailing}</Trailing>}
    </>
  );
  if (onSelect) {
    return (
      <LineButton type="button" $tone={tone} onClick={onSelect} disabled={!entrant} aria-pressed={tone === "selected"}>
        {content}
      </LineButton>
    );
  }
  return <LineDiv $tone={tone}>{content}</LineDiv>;
}

export const MatchupFooter = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space(2)};
  padding: ${({ theme }) => `${theme.space(2)} ${theme.space(3)}`};
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.bg};
  font-size: 0.75rem;
  color: ${({ theme }) => theme.colors.dim};

  a:hover {
    color: ${({ theme }) => theme.colors.accent};
  }

  form {
    flex: 1;
  }
`;
