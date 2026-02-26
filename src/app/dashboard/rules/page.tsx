"use client";

import Link from "next/link";
import { RuleList } from "@/components/rules/RuleList";
import { Button } from "@/components/ui/button";

export default function RulesPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Filter Rules</h1>
          <p className="mt-1 text-muted-foreground">
            Configure rules for scraping your Gmail inbox.
          </p>
        </div>
        <Button asChild>
          <Link href="/dashboard/rules/new">New Rule</Link>
        </Button>
      </div>
      <RuleList />
    </div>
  );
}
