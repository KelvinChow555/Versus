"use client";

import type { ReactNode } from "react";
import styled, { css } from "styled-components";
import type { BracketStatus } from "@/lib/bracket";
import { statusLabel } from "@/lib/bracket";

type Tone = "neutral" | "accent" | "success" | "error";

const tones = {
  neutral: css`
    color: ${({ theme }) => theme.colors.dim};
    border-color: ${({ theme }) => theme.colors.border};
    background: ${({ theme }) => theme.colors.raised};
  `,
  accent: css`
    color: ${({ theme }) => theme.colors.accent};
    border-color: ${({ theme }) => theme.colors.accent};
    background: ${({ theme }) => theme.colors.accentWash};
  `,
  success: css`
    color: ${({ theme }) => theme.colors.success};
    border-color: ${({ theme }) => theme.colors.success};
    background: ${({ theme }) => theme.colors.successWash};
  `,
  error: css`
    color: ${({ theme }) => theme.colors.error};
    border-color: ${({ theme }) => theme.colors.error};
    background: ${({ theme }) => theme.colors.errorWash};
  `,
};

export const Badge = styled.span<{ $tone?: Tone }>`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.space(1.5)};
  padding: 0.2rem 0.65rem;
  border: 1px solid;
  border-radius: ${({ theme }) => theme.radius.pill};
  font-size: 0.7rem;
  font-weight: 600;
  white-space: nowrap;
  ${({ $tone = "neutral" }) => tones[$tone]}
`;

const LiveDot = styled.span`
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
  animation: pulse 1.4s ease-in-out infinite;

  @keyframes pulse {
    50% {
      opacity: 0.3;
    }
  }
`;

export function StatusBadge({ status, entrantCount }: { status: BracketStatus; entrantCount: number }) {
  const live = status.startsWith("round_");
  const tone: Tone = live ? "accent" : status === "completed" ? "success" : "neutral";
  return (
    <Badge $tone={tone}>
      {live && <LiveDot />}
      {statusLabel(status, entrantCount)}
    </Badge>
  );
}

export const Alert = styled.p<{ $tone: "success" | "error" }>`
  padding: 0.65rem 0.9rem;
  border: 1px solid;
  border-radius: ${({ theme }) => theme.radius.sm};
  font-size: 0.85rem;
  ${({ $tone }) => tones[$tone]}
`;

const Empty = styled.div`
  padding: ${({ theme }) => `${theme.space(12)} ${theme.space(6)}`};
  border: 1px dashed ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radius.md};
  text-align: center;
  color: ${({ theme }) => theme.colors.dim};
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: ${({ theme }) => theme.space(3)};
`;

export function EmptyState({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <Empty>
      <p>{children}</p>
      {action}
    </Empty>
  );
}
