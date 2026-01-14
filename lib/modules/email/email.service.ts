import { transporter } from "./smtp";
import {
  getVerificationEmailTemplate,
  getPasswordResetEmailTemplate,
} from "./email.templates";

// ============================================
// EMAIL SERVICE - Using SMTP (Gmail)
// Free: ~500 emails/day with Gmail
// ============================================

const EMAIL_FROM = process.env.SMTP_USER || process.env.EMAIL_FROM;

/**
 * Send email verification link to user
 */
export async function sendVerificationEmail(email: string, token: string) {
  const template = getVerificationEmailTemplate(token);

  try {
    const info = await transporter.sendMail({
      from: `"Next Auth" <${EMAIL_FROM}>`,
      to: email,
      subject: template.subject,
      html: template.html,
      text: template.text,
    });

    console.log("Verification email sent:", info.messageId);
    return info;
  } catch (error) {
    console.error("Failed to send verification email:", error);
    throw new Error("Failed to send verification email");
  }
}

/**
 * Send password reset link to user
 */
export async function sendPasswordResetEmail(email: string, token: string) {
  const template = getPasswordResetEmailTemplate(token);

  try {
    const info = await transporter.sendMail({
      from: `"Next Auth" <${EMAIL_FROM}>`,
      to: email,
      subject: template.subject,
      html: template.html,
      text: template.text,
    });

    console.log("Password reset email sent:", info.messageId);
    return info;
  } catch (error) {
    console.error("Failed to send password reset email:", error);
    throw new Error("Failed to send password reset email");
  }
}
