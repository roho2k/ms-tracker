import { google } from "googleapis";
import { createServiceRoleClient } from "@/lib/supabase/service-role";
import { encrypt, decrypt } from "@/lib/crypto/tokens";

const GOOGLE_TOKEN_ENDPOINT = "https://oauth2.googleapis.com/token";

interface TokenRow {
  access_token: string;
  refresh_token: string | null;
  token_expires_at: string | null;
}

/**
 * Refresh the Google access token using the refresh token.
 * Returns the new access token and expiry.
 */
async function refreshAccessToken(refreshToken: string) {
  const res = await fetch(GOOGLE_TOKEN_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      refresh_token: refreshToken,
      grant_type: "refresh_token",
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Token refresh failed: ${res.status} ${body}`);
  }

  const data = await res.json();
  return {
    accessToken: data.access_token as string,
    expiresIn: data.expires_in as number,
  };
}

/**
 * Get an authenticated Gmail API client for a user.
 * Handles token decryption and automatic refresh.
 */
export async function getGmailClient(userId: string) {
  const supabase = createServiceRoleClient();

  const { data: tokenRow, error } = await supabase
    .from("gmail_tokens")
    .select("access_token, refresh_token, token_expires_at")
    .eq("user_id", userId)
    .single();

  if (error || !tokenRow) {
    throw new Error("No Gmail tokens found. Please reconnect your Google account.");
  }

  const row = tokenRow as TokenRow;
  let accessToken = decrypt(row.access_token);

  // Check if token is expired or about to expire (5 min buffer)
  const expiresAt = row.token_expires_at
    ? new Date(row.token_expires_at).getTime()
    : 0;
  const isExpired = Date.now() > expiresAt - 5 * 60 * 1000;

  if (isExpired && row.refresh_token) {
    const refreshToken = decrypt(row.refresh_token);
    const { accessToken: newToken, expiresIn } =
      await refreshAccessToken(refreshToken);

    accessToken = newToken;

    // Store the refreshed token
    const newExpiresAt = new Date(
      Date.now() + expiresIn * 1000
    ).toISOString();

    await supabase
      .from("gmail_tokens")
      .update({
        access_token: encrypt(newToken),
        token_expires_at: newExpiresAt,
      })
      .eq("user_id", userId);
  }

  const auth = new google.auth.OAuth2();
  auth.setCredentials({ access_token: accessToken });

  return google.gmail({ version: "v1", auth });
}

/**
 * Check whether a user has Gmail tokens stored.
 */
export async function hasGmailTokens(userId: string) {
  const supabase = createServiceRoleClient();

  const { data, error } = await supabase
    .from("gmail_tokens")
    .select("id, token_expires_at, scopes")
    .eq("user_id", userId)
    .single();

  if (error || !data) return null;

  return {
    connected: true,
    expiresAt: data.token_expires_at,
    scopes: data.scopes,
  };
}
