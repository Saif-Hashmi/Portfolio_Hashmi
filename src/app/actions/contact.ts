/**
 * CONTACT — SERVER ACTION that receives the contact form and sends the emails.
 *
 * Runs only on the server. Order of checks for each submission:
 *  1. Honeypot  — the hidden "company" field must be empty. Bots fill it in;
 *                 they get a fake "success" so they don't learn they were caught.
 *  2. Timing    — the form must have been open for at least 3 seconds.
 *  3. Validation — the same zod rules as the browser (src/lib/contact-schema.ts).
 *  4. Rate limit — 5 messages per IP per hour (src/lib/rate-limit.ts).
 *  5. Send       — Resend delivers ContactNotification to CONTACT_TO_EMAIL
 *                  (reply-to = visitor), then AutoReply to the visitor.
 *
 * ENV VARS (see .env.example):
 *  RESEND_API_KEY      your Resend API key (https://resend.com/api-keys)
 *  CONTACT_TO_EMAIL    the inbox that receives messages
 *  CONTACT_FROM_EMAIL  sender, e.g. "Saif Hashmi <hello@yourdomain.com>"
 *                      (domain must be verified in Resend; defaults to
 *                      Resend's test sender, which can only email YOU)
 *
 * HOW TO CHANGE: the 3-second minimum is MIN_FILL_MS; error wording is in
 * the return statements below; email designs are in src/components/emails/.
 */
"use server";

import { headers } from "next/headers";
import { Resend } from "resend";
import { isSet, site } from "@/config/site";
import { contactSchema, toFieldErrors, type ContactResult } from "@/lib/contact-schema";
import { rateLimit } from "@/lib/rate-limit";
import { ContactNotification } from "@/components/emails/ContactNotification";
import { AutoReply } from "@/components/emails/AutoReply";

/* ===================== CONTACT — SETTINGS ===================== */
/** Submissions faster than this (milliseconds) are treated as bots. */
const MIN_FILL_MS = 3000;
/** Used when CONTACT_FROM_EMAIL isn't set. Resend's sandbox sender. */
const DEFAULT_FROM = `${site.name} <onboarding@resend.dev>`;

/** Generic failure text — the form also shows a "Try again" + mailto link. */
const SEND_FAILED = "Sorry — the message couldn't be sent right now.";

/**
 * Gets the visitor's IP address from the request headers (set by Vercel).
 * @returns the IP, or "unknown" when it can't be determined (e.g. locally)
 */
async function getClientIp(): Promise<string> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || h.get("x-real-ip") || "unknown";
}

/** Removes line breaks so user text can't break the email subject header. */
function oneLine(text: string): string {
  return text.replace(/[\r\n]+/g, " ").trim();
}

/**
 * sendContact — handles one contact form submission.
 * @param formData - the submitted form (name, email, subject, message, company, startedAt)
 * @returns success, or an error with an optional per-field message map
 */
export async function sendContact(formData: FormData): Promise<ContactResult> {
  /* ===================== CONTACT — 1. HONEYPOT ===================== */
  const honeypot = formData.get("company");
  if (typeof honeypot === "string" && honeypot.trim() !== "") {
    // Pretend it worked so bots don't adapt.
    return { status: "success" };
  }

  /* ===================== CONTACT — 2. TIME-TO-SUBMIT ===================== */
  const startedAt = Number(formData.get("startedAt"));
  if (!Number.isFinite(startedAt) || startedAt <= 0 || Date.now() - startedAt < MIN_FILL_MS) {
    return { status: "error", message: "That was quick! Please wait a moment and send again." };
  }

  /* ===================== CONTACT — 3. VALIDATION ===================== */
  const parsed = contactSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    subject: formData.get("subject"),
    message: formData.get("message"),
  });
  if (!parsed.success) {
    return { status: "error", message: "Please fix the highlighted fields.", fieldErrors: toFieldErrors(parsed.error) };
  }
  const { name, email, subject, message } = parsed.data;

  /* ===================== CONTACT — 4. RATE LIMIT ===================== */
  const limit = await rateLimit(await getClientIp());
  if (!limit.ok) {
    const minutes = Math.max(1, Math.ceil(limit.retryAfter / 60));
    return {
      status: "error",
      message: `You've sent a few messages already — please try again in about ${minutes} minute${minutes === 1 ? "" : "s"}.`,
    };
  }

  /* ===================== CONTACT — 5. SEND WITH RESEND ===================== */
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  if (!apiKey || !to) {
    console.error("[contact] RESEND_API_KEY or CONTACT_TO_EMAIL is not set — cannot send.");
    return { status: "error", message: SEND_FAILED };
  }
  const from = process.env.CONTACT_FROM_EMAIL || DEFAULT_FROM;
  const resend = new Resend(apiKey);

  try {
    // 5a. Notification to you. This one MUST succeed.
    const notify = await resend.emails.send({
      from,
      to,
      replyTo: email,
      subject: oneLine(`[Portfolio] ${subject} — ${name}`),
      react: ContactNotification({ name, email, subject, message }),
    });
    if (notify.error) {
      console.error("[contact] Notification failed:", notify.error);
      return { status: "error", message: SEND_FAILED };
    }

    // 5b. Auto-reply to the visitor. Best effort: if it fails (e.g. you're
    // still on Resend's sandbox sender), your copy already arrived, so the
    // visitor still sees success.
    const reply = await resend.emails.send({
      from,
      to: email,
      ...(isSet(site.links.email) ? { replyTo: site.links.email } : {}),
      subject: `Thanks for your message — ${site.name}`,
      react: AutoReply({ name, subject, message }),
    });
    if (reply.error) console.warn("[contact] Auto-reply failed:", reply.error);

    return { status: "success" };
  } catch (err) {
    console.error("[contact] Unexpected error while sending:", err);
    return { status: "error", message: SEND_FAILED };
  }
}
