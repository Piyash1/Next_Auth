export * from "./next-auth";

// Common types used across the application
export type ActionResult<T = void> = {
  success: boolean;
  data?: T;
  error?: string;
};
