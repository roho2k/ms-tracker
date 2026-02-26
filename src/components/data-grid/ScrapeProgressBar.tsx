"use client";

import type { Database } from "@/types/database";

type ScrapeJob = Database["public"]["Tables"]["scrape_jobs"]["Row"];

interface ScrapeProgressBarProps {
  job: ScrapeJob;
}

export function ScrapeProgressBar({ job }: ScrapeProgressBarProps) {
  const progress =
    job.total_messages > 0
      ? Math.round((job.processed_messages / job.total_messages) * 100)
      : 0;

  const statusColors: Record<string, string> = {
    pending: "bg-yellow-500",
    running: "bg-blue-500",
    completed: "bg-green-500",
    failed: "bg-red-500",
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="capitalize font-medium">{job.status}</span>
        <span className="text-muted-foreground">
          {job.processed_messages} / {job.total_messages} messages
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
        <div
          className={`h-full transition-all duration-300 ${statusColors[job.status] ?? "bg-primary"}`}
          style={{
            width: `${job.status === "pending" ? 0 : job.status === "completed" ? 100 : progress}%`,
          }}
        />
      </div>
      {job.error_message && (
        <p className="text-sm text-destructive">{job.error_message}</p>
      )}
    </div>
  );
}
