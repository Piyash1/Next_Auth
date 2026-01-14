import { NextRequest } from "next/server";
import { forgotPasswordSchema } from "@/lib/modules/auth/auth.schema";
import { requestPasswordReset } from "@/lib/modules/auth/auth.service";
import {
  successResponse,
  errorResponse,
  validationError,
} from "@/lib/utils/response";
import { checkRateLimit, getAuthRateLimitId } from "@/lib/utils/rate-limit";
import {
  logAuditEvent,
  AUDIT_ACTIONS,
} from "@/lib/modules/audit/audit.service";

// ============================================
// POST /api/auth/forgot-password
// Request a password reset email
// ============================================

export async function POST(request: NextRequest) {
  try {
    // Check rate limit
    const rateLimitResponse = await checkRateLimit(getAuthRateLimitId(request));
    if (rateLimitResponse) {
      return rateLimitResponse;
    }

    // Parse request body
    const body = await request.json();

    // Validate input
    const validationResult = forgotPasswordSchema.safeParse(body);
    if (!validationResult.success) {
      const errors = validationResult.error.flatten().fieldErrors;
      return validationError(errors as Record<string, string[]>);
    }

    const { email } = validationResult.data;

    // Request password reset (returns null if user not found - security)
    await requestPasswordReset(email);

    // Log audit event
    await logAuditEvent({
      action: AUDIT_ACTIONS.PASSWORD_RESET_REQUEST,
      details: { email },
      ipAddress: request.headers.get("x-forwarded-for") || undefined,
      userAgent: request.headers.get("user-agent") || undefined,
    });

    // Always return success (don't reveal if email exists)
    return successResponse(
      null,
      "If an account with that email exists, we sent a password reset link."
    );
  } catch (error) {
    console.error("Forgot password error:", error);
    return errorResponse("Failed to process request", 500);
  }
}
