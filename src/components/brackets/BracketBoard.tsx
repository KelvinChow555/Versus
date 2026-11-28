"use client";

import Link from "next/link";
import { Columns, EntrantLine, MatchupBox, MatchupFooter, RoundColumn, Scroller, type LineTone } from "@/components/brackets/board";
import { VoteBar, VoteControl } from "@/components/brackets/VoteControl";
import { currentRound, totalRounds } from "@/lib/bracket";
import { groupByRound } from "@/lib/board";
import { percent, plural } from "@/lib/format";
import type { BracketDetail, Entrant, Matchup, Pick } from "@/lib/types";

type Props = {
  bracket: BracketDetail;
  picks?: Record<number, Pick>;
  votes?: Record<number, number>;
  canVote: boolean;
};

function lineTone(matchup: Matchup, entrant: Entrant | null, pick?: Pick): LineTone {
  if (!entrant) return "default";
  if (pick?.entrantId === entrant.entrantId && pick.result !== null) return pick.result ? "hit" : "miss";
  if (pick?.entrantId === entrant.entrantId) return "selected";
  if (matchup.winnerId === null) return "default";
  return matchup.winnerId === entrant.entrantId ? "winner" : "loser";
}

export function BracketBoard({ bracket, picks = {}, votes = {}, canVote }: Props) {
  const rounds = groupByRound(bracket.matchups);
  const live = currentRound(bracket.status);
  const started = live ?? (bracket.status === "completed" ? rounds.length + 1 : 0);

  return (
    <Scroller>
      <Columns $rounds={rounds.length}>
        {rounds.map((matchups, index) => {
          const round = index + 1;
          return (
            <RoundColumn key={round} round={round} rounds={totalRounds(bracket.entrantCount)} current={round === live}>
              {matchups.map((matchup) => {
                const pick = picks[matchup.matchupId];
                const total = matchup.votesA + matchup.votesB;
                const showVotes = round <= started && total > 0;
                const votable = canVote && round === live && matchup.a && matchup.b ? { a: matchup.a, b: matchup.b } : null;
                return (
                  <MatchupBox key={matchup.matchupId} $live={round === live}>
                    <EntrantLine
                      entrant={matchup.a}
                      tone={lineTone(matchup, matchup.a, pick)}
                      trailing={showVotes && `${percent(matchup.votesA, total)}%`}
                    />
                    <EntrantLine
                      entrant={matchup.b}
                      tone={lineTone(matchup, matchup.b, pick)}
                      trailing={showVotes && `${percent(matchup.votesB, total)}%`}
                    />
                    {round <= started && <VoteBar votesA={matchup.votesA} votesB={matchup.votesB} />}
                    {votable && (
                      <MatchupFooter>
                        <VoteControl
                          matchupId={matchup.matchupId}
                          a={votable.a}
                          b={votable.b}
                          votedFor={votes[matchup.matchupId]}
                        />
                      </MatchupFooter>
                    )}
                    <MatchupFooter>
                      <span>{round <= started ? plural(total, "vote") : "Not started"}</span>
                      <Link href={`/brackets/${bracket.bracketId}/matchups/${matchup.matchupId}`}>
                        {plural(matchup.commentCount, "comment")} →
                      </Link>
                    </MatchupFooter>
                  </MatchupBox>
                );
              })}
            </RoundColumn>
          );
        })}
      </Columns>
    </Scroller>
  );
}
