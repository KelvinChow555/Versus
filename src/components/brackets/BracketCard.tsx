"use client";

import styled from "styled-components";
import { CardLink } from "@/components/ui/Card";
import { StatusBadge, EmptyState } from "@/components/ui/feedback";
import { Avatar } from "@/components/ui/Avatar";
import { Grid, Muted, Row } from "@/components/ui/layout";
import { LocalTime } from "@/components/ui/LocalTime";
import type { BracketSummary } from "@/lib/types";
import type { ReactNode } from "react";

const CardTitle = styled.h3`
  font-size: 1.1rem;
  font-weight: 700;
  margin: ${({ theme }) => `${theme.space(3)} 0 ${theme.space(1.5)}`};
`;

const Description = styled.p`
  color: ${({ theme }) => theme.colors.dim};
  font-size: 0.85rem;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin-bottom: ${({ theme }) => theme.space(4)};
`;

const Host = styled(Row)`
  font-size: 0.8rem;
  color: ${({ theme }) => theme.colors.dim};
`;

export function BracketCard({ bracket }: { bracket: BracketSummary }) {
  return (
    <CardLink href={`/brackets/${bracket.bracketId}`}>
      <Row $justify="space-between">
        <StatusBadge status={bracket.status} entrantCount={bracket.entrantCount} />
        <Muted>{bracket.entrantCount} entrants</Muted>
      </Row>
      <CardTitle>{bracket.title}</CardTitle>
      {bracket.description && <Description>{bracket.description}</Description>}
      <Host $gap={2}>
        <Avatar user={bracket.host} size={20} />
        {bracket.host.username} · <LocalTime date={bracket.createdAt} />
      </Host>
    </CardLink>
  );
}

type GridProps = { brackets: BracketSummary[]; empty: string; emptyAction?: ReactNode };

export function BracketGrid({ brackets, empty, emptyAction }: GridProps) {
  if (brackets.length === 0) return <EmptyState action={emptyAction}>{empty}</EmptyState>;
  return (
    <Grid>
      {brackets.map((bracket) => (
        <BracketCard key={bracket.bracketId} bracket={bracket} />
      ))}
    </Grid>
  );
}
