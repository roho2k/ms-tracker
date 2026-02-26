"use client";

import { useSupabase } from "@/components/providers/SupabaseProvider";
import { useEffect, useState } from "react";
import type { Database } from "@/types/database";

type ScrapeJob = Database["public"]["Tables"]["scrape_jobs"]["Row"];

export function useScrapeJobStatus(jobId: string | null) {
  const supabase = useSupabase();
  const [job, setJob] = useState<ScrapeJob | null>(null);

  useEffect(() => {
    if (!jobId) {
      setJob(null);
      return;
    }

    // Fetch initial state
    supabase
      .from("scrape_jobs")
      .select("*")
      .eq("id", jobId)
      .single()
      .then(({ data }) => {
        if (data) setJob(data as ScrapeJob);
      });

    // Subscribe to realtime updates
    const channel = supabase
      .channel(`scrape-job-${jobId}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "scrape_jobs",
          filter: `id=eq.${jobId}`,
        },
        (payload) => {
          setJob(payload.new as ScrapeJob);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [jobId, supabase]);

  return job;
}
