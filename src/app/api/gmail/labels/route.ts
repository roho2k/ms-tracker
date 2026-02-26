import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getGmailClient } from "@/lib/gmail/client";

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const gmail = await getGmailClient(user.id);
    const res = await gmail.users.labels.list({ userId: "me" });

    const labels = (res.data.labels ?? []).map((label) => ({
      id: label.id,
      name: label.name,
      type: label.type,
    }));

    return NextResponse.json({ labels });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to fetch labels";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
