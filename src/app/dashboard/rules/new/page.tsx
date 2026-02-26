"use client";

import { useRouter } from "next/navigation";
import { RuleForm } from "@/components/rules/RuleForm";
import { useCreateFilterRule } from "@/hooks/useFilterRules";
import type { FilterRuleFormValues } from "@/lib/validations/filter-rule";
import { toast } from "sonner";

export default function NewRulePage() {
  const router = useRouter();
  const createRule = useCreateFilterRule();

  async function handleSubmit(values: FilterRuleFormValues) {
    try {
      await createRule.mutateAsync(values);
      toast.success("Rule created");
      router.push("/dashboard/rules");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to create rule";
      toast.error(message);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Create Filter Rule</h1>
        <p className="mt-1 text-muted-foreground">
          Define how to search and filter your Gmail emails.
        </p>
      </div>
      <RuleForm onSubmit={handleSubmit} submitLabel="Create Rule" />
    </div>
  );
}
