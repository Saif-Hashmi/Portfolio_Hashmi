/**
 * CONTACT FORM — validation rules (shared by the browser AND the server).
 *
 * The same zod schema checks the form when you submit (client) and again on
 * the server (never trust the browser). Error messages here are the ones
 * shown under each field.
 *
 * Uses `zod/mini` — the same validation as regular zod, but much smaller in
 * the browser (keeps the page within its performance budget).
 *
 * HOW TO CHANGE: message length limits, required fields, or error wording below.
 * Subject options come from src/config/site.ts → contact.subjects.
 */
import * as z from "zod/mini";
import { site } from "@/config/site";

export const contactSchema = z.object({
  name: z
    .string()
    .check(z.trim(), z.minLength(2, "Please enter your name."), z.maxLength(80, "That name is a bit long.")),
  email: z
    .string()
    .check(z.trim(), z.email("Please enter a valid email address."), z.maxLength(160, "That email is too long.")),
  subject: z.enum(site.contact.subjects as [string, ...string[]], "Please choose a subject."),
  message: z
    .string()
    .check(
      z.trim(),
      z.minLength(10, "Tell me a little more (at least 10 characters)."),
      z.maxLength(4000, "Please keep it under 4000 characters."),
    ),
});

export type ContactInput = z.infer<typeof contactSchema>;

/** Field-level errors, e.g. { email: "Please enter a valid email address." } */
export type ContactFieldErrors = Partial<Record<keyof ContactInput, string>>;

/** What the server action sends back to the form. */
export type ContactResult =
  | { status: "success" }
  | { status: "error"; message: string; fieldErrors?: ContactFieldErrors };

/** The part of a zod error we use. */
type ValidationError = { issues: ReadonlyArray<{ path: ReadonlyArray<PropertyKey>; message: string }> };

/**
 * Turns a zod error into { field: firstMessage }.
 * @param error - result.error from contactSchema.safeParse
 */
export function toFieldErrors(error: ValidationError): ContactFieldErrors {
  const out: ContactFieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path[0] as keyof ContactInput | undefined;
    if (key && !out[key]) out[key] = issue.message;
  }
  return out;
}
