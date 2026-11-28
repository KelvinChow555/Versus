"use client";

import styled from "styled-components";
import { runReadOnlyQuery, type QueryState } from "@/actions/account";
import { ActionForm } from "@/components/forms/ActionForm";
import { TextArea } from "@/components/ui/Field";
import { Muted } from "@/components/ui/layout";
import { Table, TableWrap } from "@/components/ui/Table";

const Editor = styled(TextArea)`
  min-height: 160px;
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 0.85rem;
`;

const Cell = styled.td`
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 0.8rem;
`;

function Results({ columns = [], rows = [], truncated }: QueryState) {
  if (columns.length === 0) return null;
  return (
    <>
      {truncated && <Muted>Showing the first {rows.length} rows.</Muted>}
      <TableWrap>
        <Table>
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column}>{column}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((record, i) => (
              <tr key={i}>
                {columns.map((column) => (
                  <Cell key={column}>{record[column] === null ? "NULL" : String(record[column])}</Cell>
                ))}
              </tr>
            ))}
          </tbody>
        </Table>
      </TableWrap>
    </>
  );
}

export function QueryConsole() {
  return (
    <ActionForm<QueryState>
      action={runReadOnlyQuery}
      submit="Run query"
      submitProps={{ pendingLabel: "Running…" }}
      renderResult={(state) => <Results {...state} />}
    >
      <Editor name="query" defaultValue="SELECT * FROM Leaderboard ORDER BY rank_position LIMIT 10" spellCheck={false} required />
    </ActionForm>
  );
}
