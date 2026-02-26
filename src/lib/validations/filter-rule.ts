import { z } from "zod";

export const filterRuleSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  sender_filter: z.string().max(255).nullable(),
  subject_keywords: z.array(z.string()),
  label_ids: z.array(z.string()),
  date_from: z.string().nullable(),
  date_to: z.string().nullable(),
  has_attachment: z.boolean(),
  gmail_query_override: z.string().max(500).nullable(),
  is_active: z.boolean(),
});

export type FilterRuleFormValues = z.infer<typeof filterRuleSchema>;
