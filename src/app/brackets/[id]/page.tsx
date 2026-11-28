import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { updateDraft } from "@/actions/brackets";
import { AutoRefresh } from "@/components/brackets/AutoRefresh";
import { BracketBoard } from "@/components/brackets/BracketBoard";
import { BracketForm } from "@/components/brackets/BracketForm";
import { BracketHeader } from "@/components/brackets/BracketHeader";
import { ChampionBanner } from "@/components/brackets/ChampionBanner";
import { HostControls } from "@/components/brackets/HostControls";
import { PredictionPicker } from "@/components/brackets/PredictionPicker";
import { RankTable } from "@/components/RankTable";
import { Card } from "@/components/ui/Card";
import { Lede, Muted, Page, Section, SectionTitle, Stack, TextLink } from "@/components/ui/layout";
import { Tab, Tabs } from "@/components/ui/Tabs";
import { currentRound } from "@/lib/bracket";
import { countPredictors, getActivity, getBracket, getBracketSummary, getStandings } from "@/lib/data/brackets";
import { getViewer } from "@/lib/session";
import type { BracketDetail, Viewer } from "@/lib/types";

type Params = Promise<{ id: string }>;
type SearchParams = Promise<{ view?: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const bracket = await getBracketSummary(Number((await params).id));
  return { title: bracket?.title ?? "Bracket" };
}

async function BracketBody({ bracket, viewer }: { bracket: BracketDetail; viewer: Viewer | null }) {
  const isHost = viewer?.userId === bracket.host.userId;

  if (bracket.status === "draft") {
    return (
      <>
        <Card>
          <SectionTitle>Edit draft</SectionTitle>
          <BracketForm action={updateDraft} bracket={bracket} />
        </Card>
        <Section>
          <SectionTitle>Preview</SectionTitle>
          <BracketBoard bracket={bracket} canVote={false} />
        </Section>
      </>
    );
  }

  const { picks, votes } = await getActivity(bracket.bracketId, viewer?.userId);

  if (bracket.status === "predictions_open") {
    if (!viewer) {
      return (
        <>
          <Lede>
            <TextLink href="/login">Log in</TextLink> to fill out your bracket before voting starts.
          </Lede>
          <Section>
            <BracketBoard bracket={bracket} canVote={false} />
          </Section>
        </>
      );
    }
    const initialPicks = Object.fromEntries(Object.entries(picks).map(([matchupId, pick]) => [matchupId, pick.entrantId]));
    return (
      <>
        <Lede>
          Click an entrant to send them through. Each later round can only use winners you picked earlier, and you can
          change your picks until {isHost ? "you start" : "the host starts"} voting.
        </Lede>
        <Section>
          <PredictionPicker bracket={bracket} initialPicks={initialPicks} />
        </Section>
      </>
    );
  }

  return (
    <>
      {currentRound(bracket.status) !== null && <AutoRefresh seconds={8} />}
      {bracket.status === "completed" && <ChampionBanner bracket={bracket} />}
      <Section>
        <Stack $gap={4}>
          {viewer ? (
            <Muted>Your picks are highlighted: green hit, red miss. Vote counts refresh live.</Muted>
          ) : (
            <Muted>
              <TextLink href="/login">Log in</TextLink> to vote.
            </Muted>
          )}
          <BracketBoard bracket={bracket} picks={picks} votes={votes} canVote={Boolean(viewer)} />
        </Stack>
      </Section>
    </>
  );
}

export default async function BracketPage({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
  const bracketId = Number((await params).id);
  const { view } = await searchParams;
  const [bracket, viewer] = await Promise.all([Number.isInteger(bracketId) ? getBracket(bracketId) : null, getViewer()]);
  if (!bracket) notFound();

  const isHost = viewer?.userId === bracket.host.userId;
  if (bracket.status === "draft" && !isHost) notFound();

  const showStandings = view === "standings" && bracket.status !== "draft";
  const predictors = await countPredictors(bracket.bracketId);

  return (
    <Page $width="wide">
      <BracketHeader
        bracket={bracket}
        predictors={predictors}
        actions={isHost && <HostControls bracketId={bracket.bracketId} status={bracket.status} entrantCount={bracket.entrantCount} />}
      />
      {bracket.status !== "draft" && (
        <Tabs>
          <Tab href={`/brackets/${bracket.bracketId}`} $active={!showStandings}>
            Bracket
          </Tab>
          <Tab href={`/brackets/${bracket.bracketId}?view=standings`} $active={showStandings}>
            Standings
          </Tab>
        </Tabs>
      )}
      {showStandings ? (
        <RankTable
          rows={await getStandings(bracket.bracketId)}
          viewerId={viewer?.userId}
          empty="No predictions yet. Standings appear once someone fills out a bracket."
        />
      ) : (
        <BracketBody bracket={bracket} viewer={viewer} />
      )}
    </Page>
  );
}
