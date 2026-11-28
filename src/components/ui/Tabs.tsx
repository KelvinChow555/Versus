"use client";

import Link from "next/link";
import styled from "styled-components";

export const Tabs = styled.nav`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space(1)};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  margin-bottom: ${({ theme }) => theme.space(6)};
`;

export const Tab = styled(Link)<{ $active?: boolean }>`
  padding: ${({ theme }) => `${theme.space(2.5)} ${theme.space(3)}`};
  margin-bottom: -1px;
  border-bottom: 2px solid ${({ $active, theme }) => ($active ? theme.colors.accent : "transparent")};
  color: ${({ $active, theme }) => ($active ? theme.colors.text : theme.colors.dim)};
  font-size: 0.88rem;
  font-weight: 600;
  transition: color 0.15s ease;

  &:hover {
    color: ${({ theme }) => theme.colors.text};
  }
`;
