import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { encrypt } from "@/lib/crypto/tokens";
import { createServiceRoleClient } from "@/lib/supabase/service-role";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/dashboard";

  if (code) {
    const cookieStore = await cookies();

    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          },
        },
      }
    );

    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error && data.session) {
      // Capture and encrypt Gmail OAuth tokens
      const { provider_token, provider_refresh_token, user } = data.session;

      if (provider_token) {
        try {
          const serviceClient = createServiceRoleClient();

          const encryptedAccess = encrypt(provider_token);
          const encryptedRefresh = provider_refresh_token
            ? encrypt(provider_refresh_token)
            : null;

          // Token expires in ~1 hour from now
          const tokenExpiresAt = new Date(
            Date.now() + 3600 * 1000
          ).toISOString();

          await serviceClient.from("gmail_tokens").upsert(
            {
              user_id: user.id,
              access_token: encryptedAccess,
              refresh_token: encryptedRefresh,
              token_expires_at: tokenExpiresAt,
              scopes: "https://www.googleapis.com/auth/gmail.readonly",
            },
            { onConflict: "user_id" }
          );
        } catch (err) {
          console.error("Failed to store Gmail tokens:", err);
        }
      }

      const forwardedHost = request.headers.get("x-forwarded-host");
      const isLocalEnv = process.env.NODE_ENV === "development";

      if (isLocalEnv) {
        return NextResponse.redirect(`${origin}${next}`);
      } else if (forwardedHost) {
        return NextResponse.redirect(`https://${forwardedHost}${next}`);
      } else {
        return NextResponse.redirect(`${origin}${next}`);
      }
    }
  }

  // Auth code exchange failed — redirect to error page
  return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`);
}
