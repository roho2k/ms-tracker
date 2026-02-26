"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useScrapeJobStatus } from "@/hooks/useScrapeJobStatus";
import { ScrapeProgressBar } from "./ScrapeProgressBar";
import { toast } from "sonner";

interface ScrapeButtonProps {
  filterRuleId: string;
  filterRuleName: string;
}

export function ScrapeButton({
  filterRuleId,
  filterRuleName,
}: ScrapeButtonProps) {
  const [jobId, setJobId] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  const job = useScrapeJobStatus(jobId);

  const isRunning = job?.status === "pending" || job?.status === "running";

  async function handleScrape() {
    setStarting(true);
    try {
      const res = await fetch("/api/scrape", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filter_rule_id: filterRuleId }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error ?? "Failed to start scrape");
        return;
      }

      setJobId(data.job_id);
      toast.success(`Scraping started for "${filterRuleName}"`);
    } catch {
      toast.error("Failed to start scrape");
    } finally {
      setStarting(false);
    }
  }

  return (
    <div className="space-y-3">
      <Button
        onClick={handleScrape}
        disabled={starting || isRunning}
        size="sm"
      >
        {starting ? "Starting..." : isRunning ? "Scraping..." : "Scrape"}
      </Button>

      {job && <ScrapeProgressBar job={job} />}
    </div>
  );
}
