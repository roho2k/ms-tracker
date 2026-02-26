import { createClient } from "@/lib/supabase/server";
import { hasGmailTokens } from "@/lib/gmail/client";
import { GmailConnectionCard } from "@/components/settings/GmailConnectionCard";

export default async function SettingsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const gmailStatus = user ? await hasGmailTokens(user.id) : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="mt-1 text-muted-foreground">
          Manage your Gmail connection and account settings.
        </p>
      </div>

      <GmailConnectionCard
        connected={!!gmailStatus?.connected}
        expiresAt={gmailStatus?.expiresAt ?? null}
        scopes={gmailStatus?.scopes ?? null}
      />
    </div>
  );
}
