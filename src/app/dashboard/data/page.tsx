"use client";

import { useState } from "react";
import { DataGrid } from "@/components/data-grid/DataGrid";
import { DataToolbar } from "@/components/data-grid/DataToolbar";
import { useParsedRecords } from "@/hooks/useParsedRecords";
import type { GridApi } from "ag-grid-community";

export default function DataPage() {
  const { data: records, isLoading, error } = useParsedRecords();
  const [gridApi, setGridApi] = useState<GridApi | null>(null);

  return (
    <div className="flex h-full flex-col gap-4">
      <div>
        <h1 className="text-2xl font-bold">Data Grid</h1>
        <p className="mt-1 text-muted-foreground">
          View, edit, and export your scraped email data.
        </p>
      </div>

      <DataToolbar gridApi={gridApi} />

      {isLoading && (
        <p className="text-muted-foreground">Loading records...</p>
      )}

      {error && (
        <p className="text-destructive">
          Error loading records: {error.message}
        </p>
      )}

      {!isLoading && !error && (
        <div className="flex-1 min-h-[400px]">
          <DataGrid rows={records ?? []} onGridReady={setGridApi} />
        </div>
      )}

      {!isLoading && !error && records?.length === 0 && (
        <p className="text-center text-muted-foreground py-8">
          No records yet. Select a filter rule above and click Scrape to get
          started.
        </p>
      )}
    </div>
  );
}
