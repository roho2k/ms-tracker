"use client";

import { useCallback, useRef } from "react";
import { AgGridReact } from "ag-grid-react";
import {
  AllCommunityModule,
  ModuleRegistry,
  type ColDef,
  type GridApi,
  type CellValueChangedEvent,
  type ICellRendererParams,
} from "ag-grid-community";
import { useSupabase } from "@/components/providers/SupabaseProvider";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { Database } from "@/types/database";

ModuleRegistry.registerModules([AllCommunityModule]);

type ParsedRecord = Database["public"]["Tables"]["parsed_records"]["Row"];

interface DataGridProps {
  rows: ParsedRecord[];
  onGridReady?: (api: GridApi) => void;
}

function DeleteCellRenderer(params: ICellRendererParams<ParsedRecord>) {
  return (
    <button
      onClick={() => {
        if (params.context?.onDelete && params.data) {
          params.context.onDelete(params.data.id);
        }
      }}
      className="text-muted-foreground hover:text-destructive transition-colors px-1"
      title="Delete row"
    >
      &times;
    </button>
  );
}

const columnDefs: ColDef<ParsedRecord>[] = [
  {
    field: "vendor",
    headerName: "Vendor",
    editable: true,
    filter: true,
    minWidth: 130,
  },
  {
    field: "description",
    headerName: "Description",
    editable: true,
    filter: true,
    flex: 2,
    minWidth: 200,
  },
  {
    field: "order_id",
    headerName: "Order ID",
    editable: true,
    filter: true,
    minWidth: 140,
  },
  {
    field: "order_date",
    headerName: "Date",
    editable: true,
    filter: true,
    minWidth: 110,
  },
  {
    field: "amount",
    headerName: "Amount",
    editable: true,
    filter: "agNumberColumnFilter",
    minWidth: 100,
    valueFormatter: (params) => {
      if (params.value == null) return "";
      const currency = params.data?.currency ?? "USD";
      return `${currency} ${Number(params.value).toFixed(2)}`;
    },
  },
  {
    field: "status",
    headerName: "Status",
    editable: true,
    filter: true,
    minWidth: 110,
    cellClassRules: {
      "text-green-600": (params) =>
        params.value === "delivered" || params.value === "completed",
      "text-yellow-600": (params) =>
        params.value === "shipped" || params.value === "pending",
      "text-red-600": (params) =>
        params.value === "cancelled" || params.value === "failed",
    },
  },
  {
    field: "tracking_number",
    headerName: "Tracking #",
    editable: true,
    filter: true,
    minWidth: 160,
  },
  {
    field: "confidence_score",
    headerName: "Confidence",
    editable: false,
    filter: "agNumberColumnFilter",
    minWidth: 110,
    valueFormatter: (params) => {
      if (params.value == null) return "";
      return `${Math.round(Number(params.value) * 100)}%`;
    },
  },
  {
    headerName: "",
    cellRenderer: DeleteCellRenderer,
    width: 50,
    maxWidth: 50,
    sortable: false,
    filter: false,
    resizable: false,
    editable: false,
    flex: 0,
  },
];

export function DataGrid({ rows, onGridReady }: DataGridProps) {
  const supabase = useSupabase();
  const queryClient = useQueryClient();
  const gridRef = useRef<AgGridReact<ParsedRecord>>(null);

  const handleDelete = useCallback(
    async (id: string) => {
      if (!confirm("Delete this record?")) return;

      const { error } = await supabase
        .from("parsed_records")
        .delete()
        .eq("id", id);

      if (error) {
        toast.error("Failed to delete record");
        return;
      }

      queryClient.setQueryData<ParsedRecord[]>(
        ["parsed-records"],
        (old) => old?.filter((r) => r.id !== id) ?? []
      );
      toast.success("Record deleted");
    },
    [supabase, queryClient]
  );

  const handleCellValueChanged = useCallback(
    async (event: CellValueChangedEvent<ParsedRecord>) => {
      const { data, colDef, newValue } = event;
      if (!data || !colDef.field) return;

      const { error } = await supabase
        .from("parsed_records")
        .update({
          [colDef.field]: newValue,
          is_manually_edited: true,
        })
        .eq("id", data.id);

      if (error) {
        toast.error("Failed to save edit");
        event.api.undoCellEditing();
      }
    },
    [supabase]
  );

  const handleGridReady = useCallback(() => {
    if (gridRef.current?.api && onGridReady) {
      onGridReady(gridRef.current.api);
    }
  }, [onGridReady]);

  return (
    <div className="h-full w-full">
      <AgGridReact<ParsedRecord>
        ref={gridRef}
        rowData={rows}
        columnDefs={columnDefs}
        defaultColDef={{
          sortable: true,
          resizable: true,
          flex: 1,
        }}
        context={{ onDelete: handleDelete }}
        onCellValueChanged={handleCellValueChanged}
        onGridReady={handleGridReady}
        animateRows={true}
        rowSelection="multiple"
        getRowId={(params) => params.data.id}
        undoRedoCellEditing={true}
        undoRedoCellEditingLimit={20}
      />
    </div>
  );
}
