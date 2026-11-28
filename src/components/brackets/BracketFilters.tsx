"use client";

import styled from "styled-components";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { Tab, Tabs } from "@/components/ui/Tabs";
import { STATUS_FILTERS } from "@/lib/bracket";

const Search = styled.form`
  display: flex;
  gap: ${({ theme }) => theme.space(2)};
  margin-bottom: ${({ theme }) => theme.space(4)};
  max-width: 480px;
`;

function href(query: string, status: string) {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (status) params.set("status", status);
  const search = params.toString();
  return search ? `/brackets?${search}` : "/brackets";
}

export function BracketFilters({ query, status }: { query: string; status: string }) {
  return (
    <>
      <Search action="/brackets">
        <Input name="q" type="search" placeholder="Search brackets" defaultValue={query} aria-label="Search brackets" />
        {status && <input type="hidden" name="status" value={status} />}
        <Button type="submit" $variant="secondary">
          Search
        </Button>
      </Search>
      <Tabs>
        {STATUS_FILTERS.map((filter) => (
          <Tab key={filter.value} href={href(query, filter.value)} $active={status === filter.value}>
            {filter.label}
          </Tab>
        ))}
      </Tabs>
    </>
  );
}
