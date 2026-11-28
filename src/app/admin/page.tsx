import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { QueryConsole } from "@/components/QueryConsole";
import { Eyebrow, Lede, Page, PageHeader, Stack, Title } from "@/components/ui/layout";
import { requireViewer } from "@/lib/session";

export const metadata: Metadata = { title: "Admin" };

export default async function AdminPage() {
  const viewer = await requireViewer();
  if (!viewer.isAdmin) notFound();
  return (
    <Page $width="wide">
      <PageHeader>
        <Stack $gap={1}>
          <Eyebrow>Admin</Eyebrow>
          <Title>SQL console</Title>
          <Lede>Runs one read-only statement inside a READ ONLY transaction and shows up to 200 rows.</Lede>
        </Stack>
      </PageHeader>
      <QueryConsole />
    </Page>
  );
}
