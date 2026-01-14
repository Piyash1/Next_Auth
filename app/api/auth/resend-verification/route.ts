import { NextRequest } from "next/server";
import { resendVerificationEmail } from "@/lib/modules/auth/auth.service";
import { successResponse, errorResponse } from "@/lib/utils/response";
import { checkRateLimit, getAuthRateLimitId } from "@/lib/utils/rate-limit";
import { getCurrentUser } from "@/lib/modules/authorization/guards";

// ============================================
// POST /api/auth/resend-verification
// Resend email verification link
// ============================================

export async function POST(request: NextRequest) {
  try {
    // Check rate limit
    const rateLimitResponse = await checkRateLimit(getAuthRateLimitId(request));
    if (rateLimitResponse) {
      return rateLimitResponse;
    }

    // Get current user or email from body
    const user = await getCurrentUser();
    let email: string;

    if (user) {
      email = user.email!;
    } else {
      // Allow unauthenticated users to request via email
      const body = await request.json();
      email = body.email;

      if (!email) {
        return errorResponse("Email is required", 400);
      }
    }

    // Resend verification email
    await resendVerificationEmail(email);

    return successResponse(
      null,
      "Verification email sent! Please check your inbox."
    );
  } catch (error) {
    console.error("Resend verification error:", error);

    if (error instanceof Error) {
      if (error.message === "Email is already verified") {
        return errorResponse("Email is already verified", 400);
      }
      return errorResponse(error.message, 400);
    }

    return errorResponse("Failed to resend verification email", 500);
  }
}
