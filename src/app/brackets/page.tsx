import type { Metadata } from "next";
import { BracketGrid } from "@/components/brackets/BracketCard";
import { BracketFilters } from "@/components/brackets/BracketFilters";
import { ButtonLink } from "@/components/ui/Button";
import { Page, PageHeader, Title } from "@/components/ui/layout";
import { STATUS_FILTERS } from "@/lib/bracket";
import { listBrackets } from "@/lib/data/brackets";

export const metadata: Metadata = { title: "Brackets" };

type SearchParams = Promise<{ q?: string; status?: string }>;

export default async function BracketsPage({ searchParams }: { searchParams: SearchParams }) {
  const { q = "", status = "" } = await searchParams;
  const filter = STATUS_FILTERS.some((option) => option.value === status) ? status : "";
  const brackets = await listBrackets({ query: q.trim(), status: filter });

  return (
    <Page>
      <PageHeader>
        <Title>Brackets</Title>
        <ButtonLink href="/brackets/new">Host a bracket</ButtonLink>
      </PageHeader>
      <BracketFilters query={q} status={filter} />
      <BracketGrid
        brackets={brackets}
        empty={q ? `No brackets match “${q}”.` : "No brackets here yet."}
        emptyAction={<ButtonLink href="/brackets/new" $variant="secondary">Start one</ButtonLink>}
      />
    </Page>
  );
}
