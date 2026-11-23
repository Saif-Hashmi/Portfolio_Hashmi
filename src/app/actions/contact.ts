/**
 * CONTACT — SERVER ACTION that receives the contact form.
 *
 * Phase 4 (now): validates the submission on the server with zod and reports
 * that email delivery isn't configured yet.
 * Phase 6 adds: sending via Resend to CONTACT_TO_EMAIL, an auto-reply to the
 * sender, a honeypot field, minimum time-to-submit (3s) and an IP rate limit.
 */
"use server";

import { contactSchema, toFieldErrors, type ContactResult } from "@/lib/contact-schema";

/**
 * sendContact
 * @param formData - the submitted form
 * @returns success, or an error with optional per-field messages
 */
export async function sendContact(formData: FormData): Promise<ContactResult> {
  const parsed = contactSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    subject: formData.get("subject"),
    message: formData.get("message"),
  });

  if (!parsed.success) {
    return { status: "error", message: "Please fix the highlighted fields.", fieldErrors: toFieldErrors(parsed.error) };
  }

  // TODO (Phase 6): send with Resend + auto-reply + spam protection.
  return {
    status: "error",
    message: "Email delivery isn't set up yet — please use the email link instead.",
  };
}
