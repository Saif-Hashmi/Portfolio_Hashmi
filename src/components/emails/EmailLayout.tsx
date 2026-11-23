/**
 * CONTACT EMAILS — shared frame used by both emails (ContactNotification and
 * AutoReply): dark editorial card, "SH" wordmark on top, small mono footer.
 *
 * Built with React Email (https://react.email). Styles are inline objects
 * because email apps ignore <style> tags and CSS classes in many cases.
 * Colors/fonts come from ./theme.ts.
 */
import type { ReactNode } from "react";
import { Body, Container, Head, Hr, Html, Preview, Section, Text } from "@react-email/components";
import { site } from "@/config/site";
import { emailColors as c, emailFonts as f } from "./theme";

/* ===================== EMAIL — SHARED STYLES ===================== */
/** Small uppercase mono label, like the site's "01 — ABOUT". */
export const labelStyle = {
  margin: "0 0 6px",
  fontFamily: f.mono,
  fontSize: "11px",
  letterSpacing: "0.14em",
  textTransform: "uppercase" as const,
  color: c.fgSecondary,
};

/** Regular paragraph text. */
export const bodyStyle = {
  margin: "0 0 16px",
  fontFamily: f.sans,
  fontSize: "16px",
  lineHeight: "1.6",
  color: c.fg,
};

/** Big serif headline. */
export const headingStyle = {
  margin: "0 0 24px",
  fontFamily: f.serif,
  fontSize: "36px",
  fontWeight: 400,
  lineHeight: "1.1",
  letterSpacing: "-0.01em",
  color: c.fg,
};

type EmailLayoutProps = {
  /** Short text email apps show next to the subject in the inbox. */
  preview: string;
  children: ReactNode;
};

/**
 * EmailLayout — wraps an email's content in the branded frame.
 * @param preview - inbox preview text
 * @param children - the email body
 */
export function EmailLayout({ preview, children }: EmailLayoutProps) {
  return (
    <Html lang="en">
      <Head />
      <Preview>{preview}</Preview>
      <Body style={{ margin: 0, padding: "32px 0", backgroundColor: c.bg }}>
        <Container
          style={{
            maxWidth: "560px",
            margin: "0 auto",
            padding: "40px",
            backgroundColor: c.surface,
            border: `1px solid ${c.line}`,
            borderRadius: "14px",
          }}
        >
          {/* Wordmark: "SH" monogram + name in mono */}
          <Section style={{ marginBottom: "32px" }}>
            <Text style={{ margin: 0, fontFamily: f.serif, fontSize: "22px", color: c.fg }}>
              SH<span style={{ color: c.accent }}>.</span>
              <span style={{ ...labelStyle, margin: "0 0 0 12px", fontSize: "11px" }}>{site.name}</span>
            </Text>
          </Section>

          {children}

          {/* Footer: thin rule + location in mono */}
          <Hr style={{ borderColor: c.line, margin: "32px 0 16px" }} />
          <Text style={{ ...labelStyle, margin: 0 }}>
            {site.name} · {site.location.short}
          </Text>
        </Container>
      </Body>
    </Html>
  );
}
