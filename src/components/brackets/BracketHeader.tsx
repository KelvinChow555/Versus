"use client";

import type { ReactNode } from "react";
import styled from "styled-components";
import { UserChip } from "@/components/ui/Avatar";
import { StatusBadge } from "@/components/ui/feedback";
import { Lede, Muted, PageHeader, Row, Stack, Title } from "@/components/ui/layout";
import { LocalTime } from "@/components/ui/LocalTime";
import { plural } from "@/lib/format";
import type { BracketSummary } from "@/lib/types";

const Meta = styled(Row)`
  font-size: 0.85rem;
  color: ${({ theme }) => theme.colors.dim};
`;

type Props = {
  bracket: BracketSummary;
  predictors: number;
  actions?: ReactNode;
};

export function BracketHeader({ bracket, predictors, actions }: Props) {
  return (
    <PageHeader>
      <Stack $gap={3}>
        <Row $gap={3}>
          <StatusBadge status={bracket.status} entrantCount={bracket.entrantCount} />
          <Muted>{bracket.entrantCount} entrants</Muted>
        </Row>
        <Title>{bracket.title}</Title>
        {bracket.description && <Lede>{bracket.description}</Lede>}
        <Meta $gap={4}>
          <UserChip user={bracket.host} size={22} />
          <span>{plural(predictors, "predictor")}</span>
          {bracket.predictionDeadline && (
            <span>
              Predictions close <LocalTime date={bracket.predictionDeadline} format="datetime" />
            </span>
          )}
        </Meta>
      </Stack>
      {actions}
    </PageHeader>
  );
}
