import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AutoRefresh } from "@/components/brackets/AutoRefresh";
import { Showdown } from "@/components/brackets/Showdown";
import { CommentThread } from "@/components/CommentThread";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Eyebrow, Page, Section, SectionTitle } from "@/components/ui/layout";
import { currentRound, roundName, totalRounds } from "@/lib/bracket";
import { getActivity, getBracket, getComments } from "@/lib/data/brackets";
import { getViewer } from "@/lib/session";

type Params = Promise<{ id: string; matchupId: string }>;

export const metadata: Metadata = { title: "Matchup" };

export default async function MatchupPage({ params }: { params: Params }) {
  const { id, matchupId } = await params;
  const [bracket, viewer] = await Promise.all([getBracket(Number(id)), getViewer()]);
  const matchup = bracket?.matchups.find((candidate) => candidate.matchupId === Number(matchupId));
  if (!bracket || !matchup || (bracket.status === "draft" && viewer?.userId !== bracket.host.userId)) notFound();

  const [comments, { picks, votes }] = await Promise.all([
    getComments(matchup.matchupId),
    getActivity(bracket.bracketId, viewer?.userId),
  ]);
  const live = currentRound(bracket.status);
  const started = bracket.status === "completed" || (live !== null && matchup.round <= live);

  return (
    <Page>
      {live === matchup.round && <AutoRefresh seconds={8} />}
      <ButtonLink href={`/brackets/${bracket.bracketId}`} $variant="ghost" $size="sm">
        ← {bracket.title}
      </ButtonLink>
      <Section>
        <Eyebrow>
          {roundName(matchup.round, totalRounds(bracket.entrantCount))} · Matchup {matchup.slot}
        </Eyebrow>
        <Card>
          <Showdown
            matchup={matchup}
            live={live === matchup.round}
            started={started}
            votedFor={votes[matchup.matchupId]}
            pick={picks[matchup.matchupId]}
            canVote={Boolean(viewer)}
          />
        </Card>
      </Section>
      <Section>
        <SectionTitle>Discussion</SectionTitle>
        <CommentThread matchupId={matchup.matchupId} comments={comments} viewer={viewer} />
      </Section>
    </Page>
  );
}
