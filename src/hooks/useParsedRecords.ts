"use client";

import { useSupabase } from "@/components/providers/SupabaseProvider";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import type { Database } from "@/types/database";

type ParsedRecord = Database["public"]["Tables"]["parsed_records"]["Row"];

const RECORDS_KEY = ["parsed-records"];

export function useParsedRecords() {
  const supabase = useSupabase();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: RECORDS_KEY,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("parsed_records")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as ParsedRecord[];
    },
  });

  // Subscribe to Realtime INSERTs for live row append
  useEffect(() => {
    const channel = supabase
      .channel("parsed-records-realtime")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "parsed_records",
        },
        (payload) => {
          const newRecord = payload.new as ParsedRecord;
          queryClient.setQueryData<ParsedRecord[]>(RECORDS_KEY, (old) => {
            if (!old) return [newRecord];
            // Avoid duplicates
            if (old.some((r) => r.id === newRecord.id)) return old;
            return [newRecord, ...old];
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase, queryClient]);

  return query;
}
