"use client";

import { useParams, useRouter } from "next/navigation";
import { RuleForm } from "@/components/rules/RuleForm";
import { useFilterRule, useUpdateFilterRule } from "@/hooks/useFilterRules";
import type { FilterRuleFormValues } from "@/lib/validations/filter-rule";
import { toast } from "sonner";

export default function EditRulePage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const { data: rule, isLoading, error } = useFilterRule(id);
  const updateRule = useUpdateFilterRule();

  async function handleSubmit(values: FilterRuleFormValues) {
    try {
      await updateRule.mutateAsync({ id, values });
      toast.success("Rule updated");
      router.push("/dashboard/rules");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to update rule";
      toast.error(message);
    }
  }

  if (isLoading) {
    return <p className="text-muted-foreground">Loading rule...</p>;
  }

  if (error || !rule) {
    return <p className="text-destructive">Rule not found.</p>;
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Edit Filter Rule</h1>
        <p className="mt-1 text-muted-foreground">
          Update your email filter configuration.
        </p>
      </div>
      <RuleForm
        defaultValues={{
          name: rule.name,
          sender_filter: rule.sender_filter,
          subject_keywords: rule.subject_keywords ?? [],
          label_ids: rule.label_ids ?? [],
          date_from: rule.date_from,
          date_to: rule.date_to,
          has_attachment: rule.has_attachment ?? false,
          gmail_query_override: rule.gmail_query_override,
          is_active: rule.is_active,
        }}
        onSubmit={handleSubmit}
        submitLabel="Update Rule"
      />
    </div>
  );
}
