"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ScrapeButton } from "./ScrapeButton";
import { useFilterRules } from "@/hooks/useFilterRules";
import type { GridApi } from "ag-grid-community";

interface DataToolbarProps {
  gridApi: GridApi | null;
}

export function DataToolbar({ gridApi }: DataToolbarProps) {
  const { data: rules } = useFilterRules();
  const [selectedRuleId, setSelectedRuleId] = useState<string>("");

  const selectedRule = rules?.find((r) => r.id === selectedRuleId);

  function handleExportCsv() {
    if (!gridApi) return;
    gridApi.exportDataAsCsv({
      fileName: `ms-tracker-export-${new Date().toISOString().split("T")[0]}.csv`,
    });
  }

  function handleAutoSizeColumns() {
    if (!gridApi) return;
    gridApi.autoSizeAllColumns();
  }

  return (
    <div className="flex flex-wrap items-end gap-4">
      <div className="space-y-1">
        <label className="text-sm font-medium">Filter Rule</label>
        <Select value={selectedRuleId} onValueChange={setSelectedRuleId}>
          <SelectTrigger className="w-[250px]">
            <SelectValue placeholder="Select a rule to scrape" />
          </SelectTrigger>
          <SelectContent>
            {rules?.map((rule) => (
              <SelectItem key={rule.id} value={rule.id}>
                {rule.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {selectedRule && (
        <ScrapeButton
          filterRuleId={selectedRule.id}
          filterRuleName={selectedRule.name}
        />
      )}

      <div className="flex gap-2 ml-auto">
        <Button variant="outline" size="sm" onClick={handleAutoSizeColumns}>
          Auto-size
        </Button>
        <Button variant="outline" size="sm" onClick={handleExportCsv}>
          Export CSV
        </Button>
      </div>
    </div>
  );
}
