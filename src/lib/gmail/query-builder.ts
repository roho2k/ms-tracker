import type { FilterRuleFormValues } from "@/lib/validations/filter-rule";

/**
 * Convert a filter rule into a Gmail search query string.
 * If gmail_query_override is set, it takes precedence.
 */
export function buildGmailQuery(
  rule: Pick<
    FilterRuleFormValues,
    | "sender_filter"
    | "subject_keywords"
    | "label_ids"
    | "date_from"
    | "date_to"
    | "has_attachment"
    | "gmail_query_override"
  >
): string {
  if (rule.gmail_query_override) {
    return rule.gmail_query_override;
  }

  const parts: string[] = [];

  if (rule.sender_filter) {
    parts.push(`from:(${rule.sender_filter})`);
  }

  if (rule.subject_keywords && rule.subject_keywords.length > 0) {
    const keywords = rule.subject_keywords
      .map((kw) => `"${kw}"`)
      .join(" OR ");
    parts.push(`subject:(${keywords})`);
  }

  if (rule.label_ids && rule.label_ids.length > 0) {
    for (const labelId of rule.label_ids) {
      parts.push(`label:${labelId}`);
    }
  }

  if (rule.date_from) {
    parts.push(`after:${rule.date_from}`);
  }

  if (rule.date_to) {
    parts.push(`before:${rule.date_to}`);
  }

  if (rule.has_attachment) {
    parts.push("has:attachment");
  }

  return parts.join(" ");
}
