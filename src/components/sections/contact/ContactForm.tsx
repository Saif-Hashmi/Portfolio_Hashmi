/**
 * CONTACT — THE FORM (name, email, subject, message).
 *
 *  • Validated in the browser with the same zod rules the server uses
 *    (src/lib/contact-schema.ts); errors appear under each field and are
 *    linked to it for screen readers (aria-describedby).
 *  • Sent with a Server Action (src/app/actions/contact.ts).
 *  • States: idle → loading (spinner + "Sending…") → success (animated
 *    checkmark) or error (message, "Try again", and a mailto fallback).
 *  • Spam protection fields (honeypot + time-to-submit) are included and
 *    checked on the server.
 */
"use client";

import { useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import { AnimatePresence, m, useReducedMotion } from "motion/react";
import { ArrowRight, ChevronDown, LoaderCircle, RotateCcw } from "lucide-react";
import { isSet, site } from "@/config/site";
import { sendContact } from "@/app/actions/contact";
import { contactSchema, toFieldErrors, type ContactFieldErrors, type ContactInput } from "@/lib/contact-schema";
import { cn } from "@/lib/utils";

type Status = "idle" | "loading" | "success" | "error";
const EASE_OUT = [0.22, 1, 0.36, 1] as const;

/* Shared input styling: clean underline fields, accent on focus. */
const FIELD =
  "w-full border-0 border-b border-line-strong bg-transparent px-0 py-3 text-[17px] text-fg outline-none transition-colors duration-(--dur-base) placeholder:text-fg-muted focus:border-accent aria-[invalid=true]:border-danger rounded-none";

/* Field order on screen — used to find the FIRST invalid field. */
const FIELD_ORDER: (keyof ContactInput)[] = ["name", "email", "subject", "message"];

/**
 * Moves keyboard focus to the first field that has an error.
 * Looks the field up by name (not by aria-invalid), because React hasn't
 * re-rendered the error state yet at the moment this runs.
 * @param form - the contact form
 * @param errors - field → error message
 */
function focusFirstInvalid(form: HTMLFormElement, errors: ContactFieldErrors) {
  const first = FIELD_ORDER.find((name) => errors[name]);
  if (!first) return;
  const field = form.elements.namedItem(first);
  if (field instanceof HTMLElement) field.focus();
}

/** Reads the form into a plain object for validation. */
function readForm(form: HTMLFormElement): Record<keyof ContactInput, FormDataEntryValue | null> {
  const data = new FormData(form);
  return { name: data.get("name"), email: data.get("email"), subject: data.get("subject"), message: data.get("message") };
}

/** ContactForm */
export function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<ContactFieldErrors>({});
  const [serverMessage, setServerMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [isPending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);
  const reduce = useReducedMotion();
  // When the form appeared — the server rejects submissions faster than 3s (bots).
  // Set after mount (not during render) so server and browser HTML match.
  const [startedAt, setStartedAt] = useState(0);
  useEffect(() => setStartedAt(Date.now()), []);

  /** Validates the whole form; returns the errors ({} when valid). */
  const validate = (form: HTMLFormElement): ContactFieldErrors => {
    const result = contactSchema.safeParse(readForm(form));
    const found = result.success ? {} : toFieldErrors(result.error);
    setErrors(found);
    return found;
  };

  /* ===================== CONTACT FORM — SUBMIT ===================== */
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    setSubmitted(true);
    const clientErrors = validate(form);
    if (Object.keys(clientErrors).length > 0) {
      // Keyboard / screen-reader users land right on the problem.
      focusFirstInvalid(form, clientErrors);
      return;
    }
    setStatus("loading");
    const formData = new FormData(form);
    startTransition(async () => {
      try {
        const result = await sendContact(formData);
        if (result.status === "success") {
          setStatus("success");
          form.reset();
          setSubmitted(false);
        } else {
          setErrors(result.fieldErrors ?? {});
          setServerMessage(result.message);
          setStatus("error");
          // The server found a field problem → focus that field too.
          if (result.fieldErrors) focusFirstInvalid(form, result.fieldErrors);
        }
      } catch {
        setServerMessage("Something went wrong while sending.");
        setStatus("error");
      }
    });
  };

  // After the first submit attempt, re-validate as the visitor fixes fields.
  const onChange = () => {
    if (submitted && formRef.current) validate(formRef.current);
  };

  const loading = status === "loading" || isPending;
  const mailto = isSet(site.links.email) ? `mailto:${site.links.email}` : null;

  /** Accessible error text under a field. */
  const ErrorText = ({ name }: { name: keyof ContactInput }) =>
    errors[name] ? (
      <p id={`${name}-error`} className="text-danger mt-2 text-sm" role="alert">
        {errors[name]}
      </p>
    ) : null;

  return (
    <div className="border-line bg-surface/70 rounded-card relative border p-6 backdrop-blur-sm sm:p-10">
      <AnimatePresence mode="wait" initial={false}>
        {status === "success" ? (
          /* ===================== CONTACT FORM — SUCCESS STATE ===================== */
          <m.div
            key="success"
            initial={{ opacity: 0, y: reduce ? 0 : 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: EASE_OUT }}
            className="flex min-h-[420px] flex-col items-start justify-center gap-6"
            role="status"
          >
            {/* Animated checkmark: circle then tick draw themselves */}
            <svg viewBox="0 0 52 52" width="64" height="64" aria-hidden="true" className="text-accent">
              <m.circle cx="26" cy="26" r="24" fill="none" stroke="currentColor" strokeWidth="1.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: reduce ? 0 : 0.7, ease: EASE_OUT }} />
              <m.path d="M15 27l7 7 15-16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: reduce ? 0 : 0.5, delay: reduce ? 0 : 0.5, ease: EASE_OUT }} />
            </svg>
            <div>
              <p className="font-serif text-4xl">Message sent.</p>
              <p className="text-fg-secondary mt-3">Thanks for reaching out — I&apos;ll reply within 24 hours. A copy is on its way to your inbox.</p>
            </div>
            <button type="button" onClick={() => setStatus("idle")} className="label-mono text-fg-secondary hover:text-fg underline underline-offset-4">
              Send another message
            </button>
          </m.div>
        ) : (
          /* ===================== CONTACT FORM — FIELDS ===================== */
          <m.form
            key="form"
            ref={formRef}
            onSubmit={onSubmit}
            onChange={onChange}
            noValidate
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="grid gap-8 sm:grid-cols-2"
            aria-describedby={status === "error" ? "form-status" : undefined}
          >
            {/* Name */}
            <div>
              <label htmlFor="name" className="label-mono text-fg-secondary">Name</label>
              <input id="name" name="name" type="text" autoComplete="name" placeholder="Your name" className={FIELD} aria-invalid={!!errors.name} aria-describedby={errors.name ? "name-error" : undefined} />
              <ErrorText name="name" />
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className="label-mono text-fg-secondary">Email</label>
              <input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" className={FIELD} aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-error" : undefined} />
              <ErrorText name="email" />
            </div>

            {/* Subject (select) */}
            <div className="sm:col-span-2">
              <label htmlFor="subject" className="label-mono text-fg-secondary">Subject</label>
              <div className="relative">
                <select id="subject" name="subject" defaultValue="" className={cn(FIELD, "appearance-none pr-8")} aria-invalid={!!errors.subject} aria-describedby={errors.subject ? "subject-error" : undefined}>
                  <option value="" disabled>
                    What&apos;s this about?
                  </option>
                  {site.contact.subjects.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <ChevronDown size={16} aria-hidden="true" className="text-fg-secondary pointer-events-none absolute top-1/2 right-0 -translate-y-1/2" />
              </div>
              <ErrorText name="subject" />
            </div>

            {/* Message */}
            <div className="sm:col-span-2">
              <label htmlFor="message" className="label-mono text-fg-secondary">Message</label>
              <textarea id="message" name="message" rows={5} placeholder="Tell me about your project, role or idea…" className={cn(FIELD, "resize-y")} aria-invalid={!!errors.message} aria-describedby={errors.message ? "message-error" : undefined} />
              <ErrorText name="message" />
            </div>

            {/* Spam protection (hidden from humans): honeypot + start time */}
            <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
              <label htmlFor="company">Company (leave empty)</label>
              <input id="company" name="company" type="text" tabIndex={-1} autoComplete="off" />
            </div>
            <input type="hidden" name="startedAt" value={startedAt} />

            {/* Error banner with retry + mailto fallback */}
            {status === "error" && (
              <div id="form-status" role="alert" className="border-danger/40 text-fg rounded-sm border px-4 py-3 text-sm sm:col-span-2">
                <p>{serverMessage}</p>
                <p className="text-fg-secondary mt-1 flex flex-wrap gap-x-4">
                  <button type="submit" className="text-fg inline-flex items-center gap-1.5 underline underline-offset-4">
                    <RotateCcw size={13} aria-hidden="true" /> Try again
                  </button>
                  {mailto && (
                    <a href={mailto} className="underline underline-offset-4">
                      Or email me directly
                    </a>
                  )}
                </p>
              </div>
            )}

            {/* Submit */}
            <div className="flex items-center justify-between gap-4 sm:col-span-2">
              <p className="text-fg-secondary text-sm">{site.contact.replyTime}</p>
              <button type="submit" disabled={loading} className="bg-btn text-btn-fg hover:bg-btn-hover group inline-flex h-12 items-center gap-2 rounded-full px-7 text-sm font-medium transition-colors disabled:opacity-70">
                {loading ? (
                  <>
                    <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />
                    Sending…
                  </>
                ) : (
                  <>
                    Send message
                    <ArrowRight size={16} aria-hidden="true" className="transition-transform duration-(--dur-base) group-hover:translate-x-1" />
                  </>
                )}
              </button>
            </div>
          </m.form>
        )}
      </AnimatePresence>
    </div>
  );
}
