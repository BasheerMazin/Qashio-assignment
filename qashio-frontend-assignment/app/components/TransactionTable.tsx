"use client";

import { DataGrid, GridColDef, GridSortModel } from "@mui/x-data-grid";
import { Chip } from "@mui/material";
import { BackendTransaction } from "../api/types";
import { format } from "date-fns";

interface TransactionTableProps {
  transactions: BackendTransaction[];
  total: number;
  page: number;
  pageSize: number;
  loading: boolean;
  sortModel: GridSortModel;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  onSortModelChange: (model: GridSortModel) => void;
  onRowClick: (transaction: BackendTransaction) => void;
}

const columns: GridColDef<BackendTransaction>[] = [
  {
    field: "date",
    headerName: "Date",
    width: 140,
    valueFormatter: (value: string) => {
      return format(new Date(value), "MMM dd, yyyy");
    },
  },
  {
    field: "reference",
    headerName: "Reference",
    width: 160,
    valueFormatter: (value: string | null) => value || "—",
  },
  {
    field: "counterparty",
    headerName: "Counterparty",
    flex: 1,
    minWidth: 160,
    valueFormatter: (value: string | null) => value || "—",
  },
  {
    field: "amount",
    headerName: "Amount",
    width: 160,
    align: "right",
    headerAlign: "right",
    valueFormatter: (value: number) => {
      return `${new Intl.NumberFormat("en-AE", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(value)} AED`;
    },
  },
  {
    field: "status",
    headerName: "Status",
    width: 120,
    sortable: false,
    renderCell: (params) => {
      const isActive = params.value === "completed";
      return (
        <Chip
          label={isActive ? "Active" : "Inactive"}
          size="small"
          sx={{
            bgcolor: isActive ? "#e8f5e9" : "#f5f5f5",
            color: isActive ? "#2e7d32" : "#757575",
            border: isActive ? "1px solid #c8e6c9" : "1px solid #e0e0e0",
            fontWeight: 500,
            fontSize: 12,
          }}
        />
      );
    },
  },
];

export default function TransactionTable({
  transactions,
  total,
  page,
  pageSize,
  loading,
  sortModel,
  onPageChange,
  onPageSizeChange,
  onSortModelChange,
  onRowClick,
}: TransactionTableProps) {
  return (
    <DataGrid
      rows={transactions}
      columns={columns}
      rowCount={total}
      loading={loading}
      paginationMode="server"
      sortingMode="server"
      paginationModel={{ page: page - 1, pageSize }}
      onPaginationModelChange={(model) => {
        if (model.pageSize !== pageSize) {
          onPageSizeChange(model.pageSize);
        }
        if (model.page !== page - 1) {
          onPageChange(model.page + 1);
        }
      }}
      sortModel={sortModel}
      onSortModelChange={onSortModelChange}
      sortingOrder={["asc", "desc"]}
      pageSizeOptions={[5, 10, 25]}
      onRowClick={(params) => onRowClick(params.row as BackendTransaction)}
      checkboxSelection
      disableRowSelectionOnClick
      sx={{
        border: 0,
        cursor: "pointer",
        "& .MuiDataGrid-columnHeaders": {
          bgcolor: "#fafafa",
          borderBottom: "1px solid",
          borderColor: "divider",
        },
        "& .MuiDataGrid-columnHeaderTitle": {
          fontWeight: 500,
          fontSize: 13,
          color: "text.secondary",
        },
        "& .MuiDataGrid-cell": {
          fontSize: 14,
          borderBottom: "1px solid",
          borderColor: "divider",
        },
        "& .MuiDataGrid-row:hover": {
          backgroundColor: "action.hover",
        },
      }}
      autoHeight
    />
  );
}
