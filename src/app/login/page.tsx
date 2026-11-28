import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { login } from "@/actions/auth";
import { AuthCard } from "@/components/AuthCard";
import { ActionForm } from "@/components/forms/ActionForm";
import { Field, Input } from "@/components/ui/Field";
import { TextLink } from "@/components/ui/layout";
import { getViewer } from "@/lib/session";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  if (await getViewer()) redirect("/");
  const { next = "/" } = await searchParams;
  return (
    <AuthCard
      eyebrow="Welcome back"
      title="Log in"
      footer={
        <>
          New here? <TextLink href="/register">Create an account</TextLink>
        </>
      }
    >
      <ActionForm action={login} hidden={{ next }} submit="Log in" submitProps={{ $block: true, pendingLabel: "Logging in…" }}>
        <Field label="Username">
          <Input name="username" autoComplete="username" required />
        </Field>
        <Field label="Password">
          <Input name="password" type="password" autoComplete="current-password" required />
        </Field>
      </ActionForm>
    </AuthCard>
  );
}
