/**
 * Application-wide constants
 */

export const APP_NAME = "Next Auth";

// Token expiry times (in hours)
export const TOKEN_EXPIRY = {
  EMAIL_VERIFICATION: 24, // 24 hours
  PASSWORD_RESET: 1, // 1 hour
} as const;

// Rate limiting
export const RATE_LIMIT = {
  AUTH_WINDOW: "10 s", // 10 seconds
  AUTH_MAX_REQUESTS: 5, // 5 requests per window
  API_WINDOW: "60 s", // 60 seconds
  API_MAX_REQUESTS: 100, // 100 requests per window
} as const;

// Route groups
export const PUBLIC_ROUTES: string[] = [
  "/",
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/verify-email",
  "/auth/error",
];

export const AUTH_ROUTES: string[] = [
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
];

export const PROTECTED_ROUTES: string[] = [
  "/dashboard",
  "/settings",
  "/profile",
];

export const ADMIN_ROUTES: string[] = ["/admin"];

export const API_AUTH_PREFIX = "/api/auth";

// Default redirect paths
export const DEFAULT_LOGIN_REDIRECT = "/dashboard";
export const DEFAULT_LOGOUT_REDIRECT = "/";
