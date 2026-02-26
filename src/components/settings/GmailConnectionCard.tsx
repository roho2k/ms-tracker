"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useSupabase } from "@/components/providers/SupabaseProvider";
import { useState } from "react";

interface GmailConnectionCardProps {
  connected: boolean;
  expiresAt: string | null;
  scopes: string | null;
}

export function GmailConnectionCard({
  connected,
  expiresAt,
  scopes,
}: GmailConnectionCardProps) {
  const supabase = useSupabase();
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  async function handleReconnect() {
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=/dashboard/settings`,
        scopes: "https://www.googleapis.com/auth/gmail.readonly",
        queryParams: {
          access_type: "offline",
          prompt: "consent",
        },
      },
    });
  }

  async function handleTestConnection() {
    setTesting(true);
    setTestResult(null);

    try {
      const res = await fetch("/api/gmail/labels");
      const data = await res.json();

      if (res.ok) {
        setTestResult({
          ok: true,
          message: `Connected. Found ${data.labels.length} labels.`,
        });
      } else {
        setTestResult({ ok: false, message: data.error });
      }
    } catch {
      setTestResult({ ok: false, message: "Network error" });
    } finally {
      setTesting(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Gmail Connection</CardTitle>
            <CardDescription>
              Connect your Google account to scrape emails.
            </CardDescription>
          </div>
          <Badge variant={connected ? "default" : "secondary"}>
            {connected ? "Connected" : "Not connected"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {connected && expiresAt && (
          <div className="text-sm text-muted-foreground">
            <p>
              Token expires:{" "}
              {new Date(expiresAt).toLocaleString()}
            </p>
            {scopes && <p className="mt-1">Scopes: {scopes}</p>}
          </div>
        )}

        {connected && expiresAt && new Date(expiresAt) < new Date() && (
          <div className="rounded-md bg-yellow-50 p-3 text-sm text-yellow-800 dark:bg-yellow-950 dark:text-yellow-200">
            Your Gmail access token has expired. Tokens are automatically refreshed during scraping,
            but you can reconnect below if you encounter issues.
          </div>
        )}

        {testResult && (
          <div
            className={`rounded-md p-3 text-sm ${
              testResult.ok
                ? "bg-green-50 text-green-800 dark:bg-green-950 dark:text-green-200"
                : "bg-red-50 text-red-800 dark:bg-red-950 dark:text-red-200"
            }`}
          >
            {testResult.message}
          </div>
        )}

        <div className="flex gap-3">
          <Button onClick={handleReconnect} variant="outline">
            {connected ? "Reconnect Gmail" : "Connect Gmail"}
          </Button>
          {connected && (
            <Button
              onClick={handleTestConnection}
              variant="secondary"
              disabled={testing}
            >
              {testing ? "Testing..." : "Test Connection"}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
