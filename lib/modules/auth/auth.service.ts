import { db } from "@/lib/db/prisma";
import {
  generateToken,
  getTokenExpiry,
  isTokenExpired,
} from "@/lib/utils/tokens";
import { hashPassword } from "@/lib/utils/password";
import {
  findUserByEmail,
  createUser,
  verifyUserEmail,
} from "@/lib/modules/user/user.service";
import {
  sendVerificationEmail,
  sendPasswordResetEmail,
} from "@/lib/modules/email/email.service";
import { TOKEN_EXPIRY } from "@/lib/config/constants";

// ============================================
// AUTH SERVICE - Simple Functions
// ============================================

/**
 * Register a new user
 * - Creates user with hashed password
 * - Generates email verification token
 * - Sends verification email
 */
export async function registerUser(data: {
  name: string;
  email: string;
  password: string;
}) {
  // Check if email is already taken
  const existingUser = await findUserByEmail(data.email);
  if (existingUser) {
    throw new Error("Email already in use");
  }

  // Create the user
  const user = await createUser({
    name: data.name,
    email: data.email,
    password: data.password,
  });

  // Generate verification token and send email
  const token = await createEmailVerificationToken(user.email);
  await sendVerificationEmail(user.email, token.token);

  return { user, verificationToken: token };
}

/**
 * Create an email verification token
 */
export async function createEmailVerificationToken(email: string) {
  const token = generateToken();
  const expires = getTokenExpiry(TOKEN_EXPIRY.EMAIL_VERIFICATION);

  // Delete any existing tokens for this email
  await db.emailVerificationToken.deleteMany({
    where: { email: email.toLowerCase() },
  });

  // Create new token
  const verificationToken = await db.emailVerificationToken.create({
    data: {
      email: email.toLowerCase(),
      token,
      expires,
    },
  });

  return verificationToken;
}

/**
 * Verify email using token
 */
export async function verifyEmailWithToken(token: string) {
  // Find the token
  const verificationToken = await db.emailVerificationToken.findUnique({
    where: { token },
  });

  if (!verificationToken) {
    throw new Error("Invalid verification token");
  }

  // Check if token is expired
  if (isTokenExpired(verificationToken.expires)) {
    await db.emailVerificationToken.delete({
      where: { id: verificationToken.id },
    });
    throw new Error("Verification token has expired");
  }

  // Find the user
  const user = await db.user.findUnique({
    where: { email: verificationToken.email },
  });

  if (!user) {
    throw new Error("User not found");
  }

  // Mark email as verified
  await verifyUserEmail(user.id);

  // Delete the used token
  await db.emailVerificationToken.delete({
    where: { id: verificationToken.id },
  });

  return user;
}

/**
 * Create a password reset token and send email
 */
export async function requestPasswordReset(email: string) {
  // Find user (don't reveal if user exists for security)
  const user = await findUserByEmail(email);
  if (!user) {
    return null; // Silently fail to prevent email enumeration
  }

  const token = generateToken();
  const expires = getTokenExpiry(TOKEN_EXPIRY.PASSWORD_RESET);

  // Delete any existing reset tokens
  await db.passwordResetToken.deleteMany({
    where: { email: email.toLowerCase() },
  });

  // Create new token
  const resetToken = await db.passwordResetToken.create({
    data: {
      email: email.toLowerCase(),
      token,
      expires,
    },
  });

  // Send reset email
  await sendPasswordResetEmail(email, token);

  return resetToken;
}

/**
 * Reset password using token
 */
export async function resetPasswordWithToken(
  token: string,
  newPassword: string
) {
  // Find the token
  const resetToken = await db.passwordResetToken.findUnique({
    where: { token },
  });

  if (!resetToken) {
    throw new Error("Invalid reset token");
  }

  // Check if token is expired
  if (isTokenExpired(resetToken.expires)) {
    await db.passwordResetToken.delete({
      where: { id: resetToken.id },
    });
    throw new Error("Reset token has expired");
  }

  // Find the user
  const user = await db.user.findUnique({
    where: { email: resetToken.email },
  });

  if (!user) {
    throw new Error("User not found");
  }

  // Update password
  const hashedPassword = await hashPassword(newPassword);
  await db.user.update({
    where: { id: user.id },
    data: { password: hashedPassword },
  });

  // Delete the used token
  await db.passwordResetToken.delete({
    where: { id: resetToken.id },
  });

  return user;
}

/**
 * Resend verification email
 */
export async function resendVerificationEmail(email: string) {
  const user = await findUserByEmail(email);

  if (!user) {
    throw new Error("User not found");
  }

  if (user.emailVerified) {
    throw new Error("Email is already verified");
  }

  // Create new token and send email
  const token = await createEmailVerificationToken(email);
  await sendVerificationEmail(email, token.token);

  return token;
}
