"use client";

import { useSupabase } from "@/components/providers/SupabaseProvider";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { FilterRuleFormValues } from "@/lib/validations/filter-rule";
import type { Database } from "@/types/database";

type FilterRule = Database["public"]["Tables"]["filter_rules"]["Row"];

const RULES_KEY = ["filter-rules"];

export function useFilterRules() {
  const supabase = useSupabase();

  return useQuery({
    queryKey: RULES_KEY,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("filter_rules")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as FilterRule[];
    },
  });
}

export function useFilterRule(id: string) {
  const supabase = useSupabase();

  return useQuery({
    queryKey: [...RULES_KEY, id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("filter_rules")
        .select("*")
        .eq("id", id)
        .single();

      if (error) throw error;
      return data as FilterRule;
    },
    enabled: !!id,
  });
}

export function useCreateFilterRule() {
  const supabase = useSupabase();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (values: FilterRuleFormValues) => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const { data, error } = await supabase
        .from("filter_rules")
        .insert({ ...values, user_id: user.id })
        .select()
        .single();

      if (error) throw error;
      return data as FilterRule;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: RULES_KEY });
    },
  });
}

export function useUpdateFilterRule() {
  const supabase = useSupabase();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      values,
    }: {
      id: string;
      values: Partial<FilterRuleFormValues>;
    }) => {
      const { data, error } = await supabase
        .from("filter_rules")
        .update(values)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data as FilterRule;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: RULES_KEY });
      queryClient.invalidateQueries({ queryKey: [...RULES_KEY, data.id] });
    },
  });
}

export function useDeleteFilterRule() {
  const supabase = useSupabase();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("filter_rules")
        .delete()
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: RULES_KEY });
    },
  });
}
