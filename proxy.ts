import { auth } from "@/lib/modules/auth/auth";
import {
  PUBLIC_ROUTES,
  AUTH_ROUTES,
  API_AUTH_PREFIX,
  DEFAULT_LOGIN_REDIRECT,
} from "@/lib/config/constants";

// ============================================
// NEXT.JS MIDDLEWARE
// Runs on every request to protect routes
// ============================================

export default auth((req) => {
  const { nextUrl } = req;
  const isLoggedIn = !!req.auth;
  const pathname = nextUrl.pathname;

  // Allow API auth routes (handled by Auth.js)
  if (pathname.startsWith(API_AUTH_PREFIX)) {
    return;
  }

  // Allow public routes
  if (PUBLIC_ROUTES.includes(pathname)) {
    return;
  }

  // Redirect logged-in users away from auth pages (login, register)
  if (AUTH_ROUTES.includes(pathname)) {
    if (isLoggedIn) {
      return Response.redirect(new URL(DEFAULT_LOGIN_REDIRECT, nextUrl));
    }
    return;
  }

  // Protect all other routes - redirect to login if not authenticated
  if (!isLoggedIn) {
    // Save the original URL to redirect back after login
    const callbackUrl = encodeURIComponent(pathname + nextUrl.search);
    return Response.redirect(
      new URL(`/login?callbackUrl=${callbackUrl}`, nextUrl)
    );
  }

  // User is authenticated, allow access
  return;
});

// ============================================
// MIDDLEWARE CONFIG
// Specify which routes the middleware runs on
// ============================================

export const config = {
  matcher: [
    // Skip static files and images
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for API routes
    "/(api|trpc)(.*)",
  ],
};
