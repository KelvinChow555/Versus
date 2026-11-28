"use client";

import Link from "next/link";
import styled, { css } from "styled-components";

const cardStyles = css`
  display: block;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radius.md};
  padding: ${({ theme }) => theme.space(5)};
`;

export const Card = styled.div<{ $highlight?: boolean }>`
  ${cardStyles}
  ${({ $highlight, theme }) =>
    $highlight &&
    css`
      border-color: ${theme.colors.accent};
      background: linear-gradient(135deg, ${theme.colors.accentWash}, transparent 60%), ${theme.colors.surface};
    `}
`;

export const CardLink = styled(Link)`
  ${cardStyles}
  transition: border-color 0.15s ease, transform 0.15s ease;

  &:hover {
    border-color: ${({ theme }) => theme.colors.accent};
    transform: translateY(-1px);
  }
`;
