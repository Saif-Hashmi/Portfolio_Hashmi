/**
 * CONTACT EMAIL #1 — the message YOU receive when someone submits the
 * CONTACT form. Sent to CONTACT_TO_EMAIL. Hitting "Reply" in your inbox
 * replies straight to the visitor (reply-to is set to their address).
 *
 * HOW TO CHANGE: edit the wording/layout below. Colors: ./theme.ts.
 */
import { Link, Section, Text } from "@react-email/components";
import { EmailLayout, bodyStyle, headingStyle, labelStyle } from "./EmailLayout";
import { emailColors as c } from "./theme";

export type ContactNotificationProps = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

/**
 * ContactNotification — "New message from {name}" email.
 * @param props - the validated form fields
 */
export function ContactNotification({ name, email, subject, message }: ContactNotificationProps) {
  return (
    <EmailLayout preview={`${subject} — ${name}: ${message.slice(0, 80)}`}>
      {/* Headline */}
      <Text style={labelStyle}>New message · {subject}</Text>
      <Text style={headingStyle}>
        From <em>{name}</em>
      </Text>

      {/* Sender details */}
      <Section style={{ marginBottom: "24px" }}>
        <Text style={labelStyle}>Email</Text>
        <Text style={bodyStyle}>
          <Link href={`mailto:${email}`} style={{ color: c.accent, textDecoration: "underline" }}>
            {email}
          </Link>
        </Text>
      </Section>

      {/* The message itself — line breaks are kept */}
      <Section style={{ borderLeft: `2px solid ${c.accent}`, paddingLeft: "16px" }}>
        <Text style={labelStyle}>Message</Text>
        <Text style={{ ...bodyStyle, whiteSpace: "pre-wrap", margin: 0 }}>{message}</Text>
      </Section>
    </EmailLayout>
  );
}

export default ContactNotification;
