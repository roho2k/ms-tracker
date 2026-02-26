import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createServiceRoleClient } from "@/lib/supabase/service-role";
import { getGmailClient } from "@/lib/gmail/client";
import { buildGmailQuery } from "@/lib/gmail/query-builder";
import { fetchAllMessageIds, fetchMessagesBatched } from "@/lib/gmail/message-fetcher";
import { decodeMessage } from "@/lib/gmail/message-decoder";
import { parseMessage } from "@/lib/parsers";
import type { Database } from "@/types/database";

type FilterRule = Database["public"]["Tables"]["filter_rules"]["Row"];

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { filter_rule_id } = body;

  if (!filter_rule_id) {
    return NextResponse.json(
      { error: "filter_rule_id is required" },
      { status: 400 }
    );
  }

  // Fetch the filter rule
  const { data: ruleData, error: ruleError } = await supabase
    .from("filter_rules")
    .select("*")
    .eq("id", filter_rule_id)
    .single();

  if (ruleError || !ruleData) {
    return NextResponse.json(
      { error: "Filter rule not found" },
      { status: 404 }
    );
  }

  const rule = ruleData as unknown as FilterRule;

  // Use service role for job updates so Realtime broadcasts work
  const serviceClient = createServiceRoleClient();

  // Rate limit: one active scrape job per user
  const { data: activeJobs } = await serviceClient
    .from("scrape_jobs")
    .select("id")
    .eq("user_id", user.id)
    .in("status", ["pending", "running"])
    .limit(1);

  if (activeJobs && activeJobs.length > 0) {
    return NextResponse.json(
      { error: "A scrape job is already running. Please wait for it to finish." },
      { status: 429 }
    );
  }

  // Create the scrape job
  const { data: job, error: jobError } = await serviceClient
    .from("scrape_jobs")
    .insert({
      user_id: user.id,
      filter_rule_id,
      status: "pending",
    })
    .select("id")
    .single();

  if (jobError || !job) {
    return NextResponse.json(
      { error: "Failed to create scrape job" },
      { status: 500 }
    );
  }

  const jobId = (job as { id: string }).id;

  // Return immediately with job ID — processing continues async
  const response = NextResponse.json({ job_id: jobId }, { status: 202 });

  // Run the scraping pipeline asynchronously (non-blocking)
  runScrapePipeline(user.id, jobId, rule, serviceClient).catch((err) => {
    console.error("Scrape pipeline error:", err);
  });

  return response;
}

async function runScrapePipeline(
  userId: string,
  jobId: string,
  rule: FilterRule,
  serviceClient: ReturnType<typeof createServiceRoleClient>
) {
  try {
    // Get authenticated Gmail client
    const gmail = await getGmailClient(userId);

    // Build search query
    const query = buildGmailQuery({
      sender_filter: rule.sender_filter,
      subject_keywords: rule.subject_keywords ?? [],
      label_ids: rule.label_ids ?? [],
      date_from: rule.date_from,
      date_to: rule.date_to,
      has_attachment: rule.has_attachment ?? false,
      gmail_query_override: rule.gmail_query_override,
    });

    if (!query) {
      await serviceClient
        .from("scrape_jobs")
        .update({
          status: "failed",
          error_message: "No search query could be built from this rule",
          completed_at: new Date().toISOString(),
        })
        .eq("id", jobId);
      return;
    }

    // Fetch all matching message IDs
    const messageIds = await fetchAllMessageIds(gmail, query);

    // Update job with total count and status
    await serviceClient
      .from("scrape_jobs")
      .update({
        status: "running",
        total_messages: messageIds.length,
        started_at: new Date().toISOString(),
      })
      .eq("id", jobId);

    if (messageIds.length === 0) {
      await serviceClient
        .from("scrape_jobs")
        .update({
          status: "completed",
          completed_at: new Date().toISOString(),
        })
        .eq("id", jobId);
      return;
    }

    // Fetch and process messages in batches
    let processedCount = 0;

    await fetchMessagesBatched(gmail, messageIds, 10, async (messages) => {
      for (const msg of messages) {
        try {
          const decoded = decodeMessage(msg);

          // Insert scraped email (skip duplicates)
          const { data: emailRow, error: emailError } = await serviceClient
            .from("scraped_emails")
            .upsert(
              {
                user_id: userId,
                scrape_job_id: jobId,
                gmail_message_id: decoded.gmail_message_id,
                thread_id: decoded.thread_id,
                subject: decoded.subject,
                sender: decoded.sender,
                recipient: decoded.recipient,
                date: decoded.date,
                body_text: decoded.body_text,
                body_html: decoded.body_html,
                labels: decoded.labels,
                raw_headers: decoded.raw_headers,
              },
              { onConflict: "user_id,gmail_message_id" }
            )
            .select("id")
            .single();

          if (emailError || !emailRow) {
            console.error("Failed to insert email:", emailError);
            processedCount++;
            continue;
          }

          const emailId = (emailRow as { id: string }).id;

          // Parse and insert record
          const parsed = parseMessage(decoded);

          await serviceClient.from("parsed_records").insert({
            user_id: userId,
            scraped_email_id: emailId,
            scrape_job_id: jobId,
            order_id: parsed.order_id,
            order_date: parsed.order_date,
            amount: parsed.amount,
            currency: parsed.currency,
            status: parsed.status,
            vendor: parsed.vendor,
            tracking_number: parsed.tracking_number,
            description: parsed.description,
            custom_fields: parsed.custom_fields,
            confidence_score: parsed.confidence_score,
          });
        } catch (err) {
          console.error("Failed to process message:", err);
        }

        processedCount++;
      }

      // Update progress
      await serviceClient
        .from("scrape_jobs")
        .update({ processed_messages: processedCount })
        .eq("id", jobId);
    });

    // Mark completed
    await serviceClient
      .from("scrape_jobs")
      .update({
        status: "completed",
        processed_messages: processedCount,
        completed_at: new Date().toISOString(),
      })
      .eq("id", jobId);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("Scrape pipeline failed:", message);

    await serviceClient
      .from("scrape_jobs")
      .update({
        status: "failed",
        error_message: message,
        completed_at: new Date().toISOString(),
      })
      .eq("id", jobId);
  }
}
