import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { register } from "@/actions/auth";
import { AuthCard } from "@/components/AuthCard";
import { ActionForm } from "@/components/forms/ActionForm";
import { Field, Input, TextArea } from "@/components/ui/Field";
import { TextLink } from "@/components/ui/layout";
import { getViewer } from "@/lib/session";

export const metadata: Metadata = { title: "Sign up" };

export default async function RegisterPage() {
  if (await getViewer()) redirect("/");
  return (
    <AuthCard
      eyebrow="Join the bracket"
      title="Create your account"
      footer={
        <>
          Already have an account? <TextLink href="/login">Log in</TextLink>
        </>
      }
    >
      <ActionForm action={register} submit="Create account" submitProps={{ $block: true, pendingLabel: "Creating…" }}>
        <Field label="Username" hint="3–30 letters, numbers or underscores.">
          <Input name="username" autoComplete="username" pattern="[A-Za-z0-9_]{3,30}" required />
        </Field>
        <Field label="Email">
          <Input name="email" type="email" autoComplete="email" required />
        </Field>
        <Field label="Password" hint="At least 8 characters.">
          <Input name="password" type="password" autoComplete="new-password" minLength={8} required />
        </Field>
        <Field label="Bio">
          <TextArea name="bio" maxLength={500} placeholder="Optional" />
        </Field>
      </ActionForm>
    </AuthCard>
  );
}
