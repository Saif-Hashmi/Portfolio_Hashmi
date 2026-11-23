/**
 * CONTACT EMAIL #2 — the automatic "thanks, I got your message" email sent
 * to the VISITOR after they submit the CONTACT form. Includes a copy of
 * their message so they have a record.
 *
 * HOW TO CHANGE: edit the wording below. Colors: ./theme.ts.
 * The reply time ("within 24 h") comes from src/config/site.ts → contact.replyTime.
 */
import { Link, Section, Text } from "@react-email/components";
import { site } from "@/config/site";
import { EmailLayout, bodyStyle, headingStyle, labelStyle } from "./EmailLayout";
import { emailColors as c } from "./theme";

export type AutoReplyProps = {
  name: string;
  subject: string;
  message: string;
};

/**
 * AutoReply — confirmation email for the person who wrote in.
 * @param props - their first name is taken from `name`
 */
export function AutoReply({ name, subject, message }: AutoReplyProps) {
  const firstName = name.split(/\s+/)[0] || name;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

  return (
    <EmailLayout preview={`Thanks, ${firstName} — your message reached me.`}>
      {/* Headline — accent on one word, like the site */}
      <Text style={headingStyle}>
        Thanks, {firstName}. Your message <em style={{ color: c.accent }}>arrived</em>.
      </Text>

      {/* Body */}
      <Text style={bodyStyle}>
        I&apos;ve received your note and will get back to you personally. {site.contact.replyTime}.
      </Text>
      <Text style={{ ...bodyStyle, color: c.fgSecondary }}>
        In the meantime, you can browse my latest projects on{" "}
        <Link href={site.links.github} style={{ color: c.accent, textDecoration: "underline" }}>
          GitHub
        </Link>
        {siteUrl ? (
          <>
            {" "}
            or my{" "}
            <Link href={siteUrl} style={{ color: c.accent, textDecoration: "underline" }}>
              portfolio
            </Link>
          </>
        ) : null}
        .
      </Text>

      {/* Copy of what they sent */}
      <Section style={{ marginTop: "24px", borderLeft: `2px solid ${c.line}`, paddingLeft: "16px" }}>
        <Text style={labelStyle}>Your message · {subject}</Text>
        <Text style={{ ...bodyStyle, color: c.fgSecondary, whiteSpace: "pre-wrap", margin: 0 }}>{message}</Text>
      </Section>

      <Text style={{ ...bodyStyle, marginTop: "32px", marginBottom: 0 }}>— {site.name}</Text>
    </EmailLayout>
  );
}

export default AutoReply;
