import { EmptyState } from "@/components/ui/feedback";
import { ButtonLink } from "@/components/ui/Button";
import { Page, PageHeader, Title } from "@/components/ui/layout";

export default function NotFound() {
  return (
    <Page $width="narrow">
      <PageHeader>
        <Title>Eliminated</Title>
      </PageHeader>
      <EmptyState action={<ButtonLink href="/brackets">Back to brackets</ButtonLink>}>
        That page didn&apos;t make it out of the first round.
      </EmptyState>
    </Page>
  );
}
