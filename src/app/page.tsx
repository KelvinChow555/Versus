import { BracketGrid } from "@/components/brackets/BracketCard";
import { Hero } from "@/components/Hero";
import { RankTable } from "@/components/RankTable";
import { ButtonLink } from "@/components/ui/Button";
import { Page, Row, Section, SectionTitle } from "@/components/ui/layout";
import { listBrackets } from "@/lib/data/brackets";
import { getLeaderboard } from "@/lib/data/users";
import { getViewer } from "@/lib/session";

export default async function HomePage() {
  const [viewer, live, predicting, leaders] = await Promise.all([
    getViewer(),
    listBrackets({ status: "live", limit: 6 }),
    listBrackets({ status: "predictions_open", limit: 6 }),
    getLeaderboard(5),
  ]);

  return (
    <Page>
      <Hero signedIn={Boolean(viewer)} />
      <Section>
        <Row $justify="space-between">
          <SectionTitle>Voting now</SectionTitle>
          <ButtonLink href="/brackets?status=live" $variant="ghost" $size="sm">
            See all →
          </ButtonLink>
        </Row>
        <BracketGrid brackets={live} empty="No brackets are voting right now." />
      </Section>
      <Section>
        <Row $justify="space-between">
          <SectionTitle>Open for predictions</SectionTitle>
          <ButtonLink href="/brackets?status=predictions_open" $variant="ghost" $size="sm">
            See all →
          </ButtonLink>
        </Row>
        <BracketGrid brackets={predicting} empty="Nothing is open for predictions yet." />
      </Section>
      <Section>
        <SectionTitle>Top predictors</SectionTitle>
        <RankTable rows={leaders} viewerId={viewer?.userId} empty="No one has scored yet." />
      </Section>
    </Page>
  );
}
