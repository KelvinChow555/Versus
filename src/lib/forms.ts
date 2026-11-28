import "server-only";
import { refresh } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { errorMessage, UserFacingError } from "@/lib/db";
import type { ActionState } from "@/lib/types";

export async function attempt(work: () => Promise<string | void>): Promise<ActionState> {
  try {
    const success = await work();
    refresh();
    return success ? { success } : {};
  } catch (error) {
    unstable_rethrow(error);
    return { error: errorMessage(error) };
  }
}

export function fail(message: string): never {
  throw new UserFacingError(message);
}

export function text(form: FormData, name: string, { max = 200, required = true } = {}): string {
  const value = String(form.get(name) ?? "").trim();
  if (required && !value) fail(`${label(name)} is required.`);
  if (value.length > max) fail(`${label(name)} must be at most ${max} characters.`);
  return value;
}

export function optionalText(form: FormData, name: string, max = 2000): string | null {
  return text(form, name, { max, required: false }) || null;
}

export function id(form: FormData, name: string): number {
  const value = Number(form.get(name));
  if (!Number.isInteger(value) || value <= 0) fail(`Invalid ${label(name)}.`);
  return value;
}

export function futureDate(form: FormData, name: string): Date | null {
  const raw = String(form.get(name) ?? "");
  if (!raw) return null;
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) fail(`Invalid ${label(name)}.`);
  if (date.getTime() <= Date.now()) fail(`${label(name)} must be in the future.`);
  return date;
}

export function httpUrl(value: string): string | null {
  if (!value) return null;
  const url = URL.canParse(value) ? new URL(value) : null;
  if (!url || (url.protocol !== "http:" && url.protocol !== "https:")) {
    fail(`"${value}" is not a valid image URL.`);
  }
  return url.toString();
}

function label(name: string) {
  const words = name.replace(/([A-Z])/g, " $1").toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}
