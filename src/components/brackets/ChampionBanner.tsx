"use client";

import styled from "styled-components";
import { Card } from "@/components/ui/Card";
import { Eyebrow, Muted } from "@/components/ui/layout";
import { roundName } from "@/lib/bracket";
import type { BracketDetail, Entrant } from "@/lib/types";

const Name = styled.p`
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: clamp(1.6rem, 4vw, 2.4rem);
  font-weight: 800;
`;

const Path = styled.ol`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space(2)};
  margin: ${({ theme }) => `${theme.space(4)} 0 0`};
  padding: 0;
  list-style: none;

  li {
    padding: ${({ theme }) => `${theme.space(1.5)} ${theme.space(3)}`};
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: ${({ theme }) => theme.radius.pill};
    font-size: 0.8rem;
    background: ${({ theme }) => theme.colors.bg};
  }
`;

export function ChampionBanner({ bracket }: { bracket: BracketDetail }) {
  const final = bracket.matchups.at(-1);
  const champion = bracket.entrants.find((entrant) => entrant.entrantId === final?.winnerId);
  if (!champion) return null;

  const rounds = Math.log2(bracket.entrantCount);
  const wins = bracket.matchups.filter((matchup) => matchup.winnerId === champion.entrantId);
  const opponent = (a: Entrant | null, b: Entrant | null) => (a?.entrantId === champion.entrantId ? b : a);

  return (
    <Card $highlight>
      <Eyebrow>Champion</Eyebrow>
      <Name>{champion.name}</Name>
      <Muted>Seed {champion.seed} · path to the title</Muted>
      <Path>
        {wins.map((matchup) => {
          const total = matchup.votesA + matchup.votesB;
          const won = matchup.a?.entrantId === champion.entrantId ? matchup.votesA : matchup.votesB;
          return (
            <li key={matchup.matchupId}>
              {roundName(matchup.round, rounds)}: beat {opponent(matchup.a, matchup.b)?.name} ({won}–{total - won})
            </li>
          );
        })}
      </Path>
    </Card>
  );
}
