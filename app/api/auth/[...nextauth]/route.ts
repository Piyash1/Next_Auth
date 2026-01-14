import { handlers } from "@/lib/modules/auth/auth";

// Auth.js route handler
// This handles all /api/auth/* routes automatically:
// - /api/auth/signin
// - /api/auth/signout
// - /api/auth/callback/*
// - /api/auth/session
// etc.

export const { GET, POST } = handlers;
