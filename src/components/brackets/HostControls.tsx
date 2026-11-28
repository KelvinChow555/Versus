"use client";

import { advanceBracket, deleteDraft } from "@/actions/brackets";
import { ActionForm } from "@/components/forms/ActionForm";
import { Row } from "@/components/ui/layout";
import { currentRound, roundName, totalRounds, type BracketStatus } from "@/lib/bracket";

function advanceCopy(status: BracketStatus, entrantCount: number) {
  const round = currentRound(status);
  if (status === "draft") {
    return { label: "Publish for predictions", confirm: "Entrants can't be edited after publishing. Publish now?" };
  }
  if (status === "predictions_open") {
    return { label: "Lock predictions & start voting", confirm: "This locks every prediction. Start round 1 voting?" };
  }
  if (round !== null) {
    const name = roundName(round, totalRounds(entrantCount));
    return { label: `Close ${name}`, confirm: `Close the ${name}? Winners are decided by the current votes.` };
  }
  return null;
}

export function HostControls({ bracketId, status, entrantCount }: { bracketId: number; status: BracketStatus; entrantCount: number }) {
  const advance = advanceCopy(status, entrantCount);
  return (
    <Row $gap={2} $align="flex-start">
      {status === "draft" && (
        <ActionForm
          action={deleteDraft}
          hidden={{ bracketId }}
          submit="Delete draft"
          submitProps={{ $variant: "danger", $size: "sm" }}
          confirm="Delete this draft permanently?"
        />
      )}
      {advance && (
        <ActionForm
          action={advanceBracket}
          hidden={{ bracketId }}
          submit={advance.label}
          submitProps={{ $size: "sm", pendingLabel: "Working…" }}
          confirm={advance.confirm}
          quiet
        />
      )}
    </Row>
  );
}
