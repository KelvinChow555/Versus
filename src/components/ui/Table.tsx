"use client";

import styled from "styled-components";

export const TableWrap = styled.div`
  overflow-x: auto;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radius.md};
`;

export const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 0.88rem;

  th,
  td {
    padding: ${({ theme }) => `${theme.space(3)} ${theme.space(4)}`};
    text-align: left;
    border-bottom: 1px solid ${({ theme }) => theme.colors.border};
    white-space: nowrap;
  }

  th {
    font-size: 0.72rem;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: ${({ theme }) => theme.colors.dim};
    background: ${({ theme }) => theme.colors.surface};
  }

  tbody tr:last-child td {
    border-bottom: none;
  }
`;

export const HighlightRow = styled.tr<{ $active?: boolean }>`
  background: ${({ $active, theme }) => ($active ? theme.colors.accentWash : "transparent")};
`;

export const NumberCell = styled.td`
  font-variant-numeric: tabular-nums;
`;
