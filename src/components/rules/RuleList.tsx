"use client";

import Link from "next/link";
import { useFilterRules, useDeleteFilterRule } from "@/hooks/useFilterRules";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { toast } from "sonner";

export function RuleList() {
  const { data: rules, isLoading, error } = useFilterRules();
  const deleteRule = useDeleteFilterRule();

  function handleDelete(id: string, name: string) {
    if (!confirm(`Delete rule "${name}"?`)) return;

    deleteRule.mutate(id, {
      onSuccess: () => toast.success("Rule deleted"),
      onError: (err) => toast.error(`Failed to delete: ${err.message}`),
    });
  }

  if (isLoading) {
    return <p className="text-muted-foreground">Loading rules...</p>;
  }

  if (error) {
    return (
      <p className="text-destructive">
        Error loading rules: {error.message}
      </p>
    );
  }

  if (!rules || rules.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <p className="text-muted-foreground">No filter rules yet.</p>
          <Button asChild className="mt-4">
            <Link href="/dashboard/rules/new">Create your first rule</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {rules.map((rule) => (
        <Card key={rule.id}>
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-base">{rule.name}</CardTitle>
                <CardDescription className="mt-1">
                  {buildRuleSummary(rule)}
                </CardDescription>
              </div>
              <Badge variant={rule.is_active ? "default" : "secondary"}>
                {rule.is_active ? "Active" : "Inactive"}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="flex gap-2 pt-0">
            <Button asChild size="sm" variant="outline">
              <Link href={`/dashboard/rules/${rule.id}/edit`}>Edit</Link>
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="text-destructive hover:text-destructive"
              onClick={() => handleDelete(rule.id, rule.name)}
              disabled={deleteRule.isPending}
            >
              Delete
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function buildRuleSummary(rule: {
  sender_filter: string | null;
  subject_keywords: string[] | null;
  has_attachment: boolean | null;
  gmail_query_override: string | null;
}): string {
  if (rule.gmail_query_override) {
    return `Query: ${rule.gmail_query_override}`;
  }

  const parts: string[] = [];
  if (rule.sender_filter) parts.push(`From: ${rule.sender_filter}`);
  if (rule.subject_keywords && rule.subject_keywords.length > 0) {
    parts.push(`Keywords: ${rule.subject_keywords.join(", ")}`);
  }
  if (rule.has_attachment) parts.push("Has attachment");

  return parts.length > 0 ? parts.join(" | ") : "No filters configured";
}
