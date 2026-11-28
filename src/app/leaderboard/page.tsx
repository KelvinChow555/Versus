import type { Metadata } from "next";
import { RankTable } from "@/components/RankTable";
import { Lede, Page, PageHeader, Stack, Title } from "@/components/ui/layout";
import { getLeaderboard } from "@/lib/data/users";
import { getViewer } from "@/lib/session";

export const metadata: Metadata = { title: "Leaderboard" };

export default async function LeaderboardPage() {
  const [rows, viewer] = await Promise.all([getLeaderboard(), getViewer()]);
  return (
    <Page>
      <PageHeader>
        <Stack $gap={1}>
          <Title>Leaderboard</Title>
          <Lede>Points across every bracket. A correct pick is worth 1 in the first round and doubles each round after.</Lede>
        </Stack>
      </PageHeader>
      <RankTable rows={rows} viewerId={viewer?.userId} empty="No one has made a prediction yet." />
    </Page>
  );
}
