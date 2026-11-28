import type { Metadata } from "next";
import { createBracket } from "@/actions/brackets";
import { BracketForm } from "@/components/brackets/BracketForm";
import { Eyebrow, Lede, Page, PageHeader, Stack, Title } from "@/components/ui/layout";
import { requireViewer } from "@/lib/session";

export const metadata: Metadata = { title: "New bracket" };

export default async function NewBracketPage() {
  await requireViewer();
  return (
    <Page $width="narrow">
      <PageHeader>
        <Stack $gap={1}>
          <Eyebrow>Host</Eyebrow>
          <Title>New bracket</Title>
          <Lede>Brackets start as drafts. You can edit everything until you publish it for predictions.</Lede>
        </Stack>
      </PageHeader>
      <BracketForm action={createBracket} />
    </Page>
  );
}
