import { SignJWT, jwtVerify } from "jose";

// ============================================
// JWT UTILITIES
// Generate and verify JWT tokens manually
// ============================================

const secret = new TextEncoder().encode(process.env.AUTH_SECRET);

// Token expiry (7 days)
const TOKEN_EXPIRY = "7d";

/**
 * Generate a JWT token for a user
 */
export async function generateJwtToken(payload: {
  id: string;
  email: string;
  name?: string | null;
  roles?: string[];
  permissions?: string[];
}): Promise<string> {
  const token = await new SignJWT({
    sub: payload.id,
    email: payload.email,
    name: payload.name,
    roles: payload.roles || [],
    permissions: payload.permissions || [],
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(TOKEN_EXPIRY)
    .sign(secret);

  return token;
}

/**
 * Verify a JWT token
 */
export async function verifyJwtToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, secret);
    return payload;
  } catch (error) {
    return null;
  }
}
