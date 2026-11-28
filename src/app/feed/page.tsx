import type { Metadata } from "next";
import { BracketGrid } from "@/components/brackets/BracketCard";
import { ButtonLink } from "@/components/ui/Button";
import { Lede, Page, PageHeader, Stack, Title } from "@/components/ui/layout";
import { listBrackets } from "@/lib/data/brackets";
import { requireViewer } from "@/lib/session";

export const metadata: Metadata = { title: "Following" };

export default async function FeedPage() {
  const viewer = await requireViewer();
  const brackets = await listBrackets({ followedBy: viewer.userId });
  return (
    <Page>
      <PageHeader>
        <Stack $gap={1}>
          <Title>Following</Title>
          <Lede>Brackets hosted by people you follow.</Lede>
        </Stack>
      </PageHeader>
      <BracketGrid
        brackets={brackets}
        empty="Nothing here yet. Follow a few hosts or top predictors to fill your feed."
        emptyAction={<ButtonLink href="/leaderboard" $variant="secondary">Find people</ButtonLink>}
      />
    </Page>
  );
}
