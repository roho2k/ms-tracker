"use client";

import { useSearchParams } from "next/navigation";

const errorMessages: Record<string, string> = {
  auth_callback_failed: "Authentication failed. Please try signing in again.",
  token_expired: "Your session has expired. Please sign in again.",
};

export function LoginError() {
  const searchParams = useSearchParams();
  const error = searchParams.get("error");

  if (!error) return null;

  const message = errorMessages[error] ?? "An unexpected error occurred.";

  return (
    <div className="rounded-md bg-red-50 p-3 text-sm text-red-800 dark:bg-red-950 dark:text-red-200">
      {message}
    </div>
  );
}
