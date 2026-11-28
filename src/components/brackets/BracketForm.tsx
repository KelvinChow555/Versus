"use client";

import { useState } from "react";
import styled from "styled-components";
import { ActionForm } from "@/components/forms/ActionForm";
import { Field, Input, Select, TextArea } from "@/components/ui/Field";
import { Muted, Row, SectionTitle, Stack } from "@/components/ui/layout";
import { ENTRANT_COUNTS } from "@/lib/bracket";
import type { ActionState, BracketDetail } from "@/lib/types";

const EntrantRow = styled.div`
  display: grid;
  grid-template-columns: 2.5rem 1fr 1fr;
  align-items: center;
  gap: ${({ theme }) => theme.space(2)};

  ${({ theme }) => theme.breakpoints.sm} {
    grid-template-columns: 2rem 1fr;

    input:last-child {
      grid-column: 2;
    }
  }
`;

const Seed = styled.span`
  font-family: ${({ theme }) => theme.fonts.display};
  font-weight: 700;
  color: ${({ theme }) => theme.colors.dim};
  text-align: right;
`;

function toLocalInput(date: Date | null) {
  if (!date) return "";
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}

function DeadlineField({ initial }: { initial: Date | null }) {
  const [value, setValue] = useState(() => toLocalInput(initial));
  const iso = value ? new Date(value).toISOString() : "";
  return (
    <Field label="Prediction deadline" hint="Optional. Predictions also close when you start round 1.">
      <Input type="datetime-local" value={value} onChange={(event) => setValue(event.target.value)} />
      <input type="hidden" name="predictionDeadline" value={iso} />
    </Field>
  );
}

type Props = {
  action: (state: ActionState, form: FormData) => Promise<ActionState>;
  bracket?: BracketDetail;
};

export function BracketForm({ action, bracket }: Props) {
  const [count, setCount] = useState<number>(bracket?.entrantCount ?? 8);
  const seeds = Array.from({ length: count }, (_, i) => i + 1);

  return (
    <ActionForm
      action={action}
      hidden={bracket ? { bracketId: bracket.bracketId } : {}}
      submit={bracket ? "Save draft" : "Create draft"}
      submitProps={{ pendingLabel: "Saving…" }}
    >
      <Field label="Title">
        <Input name="title" defaultValue={bracket?.title} maxLength={200} required />
      </Field>
      <Field label="Description">
        <TextArea name="description" defaultValue={bracket?.description ?? ""} maxLength={2000} />
      </Field>
      <Row $align="flex-start" $gap={4}>
        <Field label="Entrants" hint={bracket ? "Fixed once the bracket exists." : undefined}>
          <Select
            name="entrantCount"
            value={count}
            disabled={Boolean(bracket)}
            onChange={(event) => setCount(Number(event.target.value))}
          >
            {ENTRANT_COUNTS.map((option) => (
              <option key={option} value={option}>
                {option} entrants
              </option>
            ))}
          </Select>
        </Field>
        <DeadlineField initial={bracket?.predictionDeadline ?? null} />
      </Row>

      <Stack $gap={2}>
        <SectionTitle>Entrants by seed</SectionTitle>
        <Muted>Seed 1 is the favourite. Round 1 pairs seeds the standard way (1 v {count}, 2 v {count - 1}, …) and ties go to the higher seed.</Muted>
      </Stack>
      <Stack $gap={2}>
        {seeds.map((seed) => {
          const entrant = bracket?.entrants[seed - 1];
          return (
            <EntrantRow key={seed}>
              <Seed>{seed}</Seed>
              <Input name="entrantName" placeholder={`Entrant ${seed}`} defaultValue={entrant?.name} maxLength={200} required />
              <Input name="entrantImage" type="url" placeholder="Image URL (optional)" defaultValue={entrant?.imageUrl ?? ""} />
            </EntrantRow>
          );
        })}
      </Stack>
    </ActionForm>
  );
}
