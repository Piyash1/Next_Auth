import { NextRequest } from "next/server";
import { verifyEmailSchema } from "@/lib/modules/auth/auth.schema";
import { verifyEmailWithToken } from "@/lib/modules/auth/auth.service";
import {
  successResponse,
  errorResponse,
  validationError,
} from "@/lib/utils/response";
import {
  logAuditEvent,
  AUDIT_ACTIONS,
} from "@/lib/modules/audit/audit.service";

// ============================================
// POST /api/auth/verify-email
// Verify email using token from email
// ============================================

export async function POST(request: NextRequest) {
  try {
    // Parse request body
    const body = await request.json();

    // Validate input
    const validationResult = verifyEmailSchema.safeParse(body);
    if (!validationResult.success) {
      const errors = validationResult.error.flatten().fieldErrors;
      return validationError(errors as Record<string, string[]>);
    }

    const { token } = validationResult.data;

    // Verify email
    const user = await verifyEmailWithToken(token);

    // Log audit event
    await logAuditEvent({
      userId: user.id,
      action: AUDIT_ACTIONS.EMAIL_VERIFICATION,
      details: { email: user.email },
      ipAddress: request.headers.get("x-forwarded-for") || undefined,
      userAgent: request.headers.get("user-agent") || undefined,
    });

    return successResponse(
      { email: user.email },
      "Email verified successfully! You can now log in."
    );
  } catch (error) {
    console.error("Verify email error:", error);

    if (error instanceof Error) {
      return errorResponse(error.message, 400);
    }

    return errorResponse("Failed to verify email", 500);
  }
}
