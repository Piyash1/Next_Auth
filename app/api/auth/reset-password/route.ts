import { NextRequest } from "next/server";
import { resetPasswordSchema } from "@/lib/modules/auth/auth.schema";
import { resetPasswordWithToken } from "@/lib/modules/auth/auth.service";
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
// POST /api/auth/reset-password
// Reset password using token from email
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
    const validationResult = resetPasswordSchema.safeParse(body);
    if (!validationResult.success) {
      const errors = validationResult.error.flatten().fieldErrors;
      return validationError(errors as Record<string, string[]>);
    }

    const { token, password } = validationResult.data;

    // Reset password
    const user = await resetPasswordWithToken(token, password);

    // Log audit event
    await logAuditEvent({
      userId: user.id,
      action: AUDIT_ACTIONS.PASSWORD_RESET,
      details: { email: user.email },
      ipAddress: request.headers.get("x-forwarded-for") || undefined,
      userAgent: request.headers.get("user-agent") || undefined,
    });

    return successResponse(
      null,
      "Password reset successful! You can now log in."
    );
  } catch (error) {
    console.error("Reset password error:", error);

    if (error instanceof Error) {
      return errorResponse(error.message, 400);
    }

    return errorResponse("Failed to reset password", 500);
  }
}
