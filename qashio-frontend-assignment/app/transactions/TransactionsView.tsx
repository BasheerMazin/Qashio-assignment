"use client";

import { useState, useCallback } from "react";
import { Box, Alert, Button, LinearProgress } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import Link from "next/link";
import { GridSortModel } from "@mui/x-data-grid";
import { format } from "date-fns";
import { BackendTransaction, PaginatedResponse } from "../api/types";
import { useTransactions } from "../hooks/useTransactions";
import { useDeleteTransaction } from "../hooks/useMutations";
import TransactionFilters from "../components/TransactionFilters";
import TransactionTable from "../components/TransactionTable";
import TransactionDetailModal from "../components/TransactionDetailModal";
import LoadingSkeleton from "../components/LoadingSkeleton";

interface TransactionsViewProps {
  initialData: PaginatedResponse<BackendTransaction>;
}

export default function TransactionsView({
  initialData,
}: TransactionsViewProps) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortModel, setSortModel] = useState<GridSortModel>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [statusFilter, setStatusFilter] = useState("");
  const [referenceFilter, setReferenceFilter] = useState("");
  const [minAmount, setMinAmount] = useState("");
  const [maxAmount, setMaxAmount] = useState("");
  const [selectedTransaction, setSelectedTransaction] =
    useState<BackendTransaction | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const sortBy = sortModel[0]?.field;
  const sortOrder = sortModel[0]?.sort?.toUpperCase() as
    | "ASC"
    | "DESC"
    | undefined;

  const queryParams: Record<string, string | number> = {
    page,
    limit: pageSize,
  };
  if (sortBy) queryParams.sortBy = sortBy;
  if (sortOrder) queryParams.sortOrder = sortOrder;
  if (searchTerm) queryParams.search = searchTerm;
  if (startDate) queryParams.startDate = format(startDate, "yyyy-MM-dd");
  if (endDate) queryParams.endDate = format(endDate, "yyyy-MM-dd");
  if (statusFilter) queryParams.status = statusFilter;
  if (referenceFilter) queryParams.reference = referenceFilter;
  if (minAmount) queryParams.minAmount = Number(minAmount);
  if (maxAmount) queryParams.maxAmount = Number(maxAmount);

  const { data, isLoading, isFetching, isError, error } = useTransactions(
    queryParams,
    initialData,
  );

  const deleteTransaction = useDeleteTransaction();

  const handleRowClick = useCallback((transaction: BackendTransaction) => {
    setSelectedTransaction(transaction);
    setModalOpen(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setModalOpen(false);
    setSelectedTransaction(null);
  }, []);

  const handleDelete = useCallback(
    (id: string) => {
      deleteTransaction.mutate(id, {
        onSuccess: () => {
          handleCloseModal();
        },
      });
    },
    [deleteTransaction, handleCloseModal],
  );

  const handleSearchChange = useCallback((value: string) => {
    setSearchTerm(value);
    setPage(1);
  }, []);

  const handleStartDateChange = useCallback((date: Date | null) => {
    setStartDate(date);
    setPage(1);
  }, []);

  const handleEndDateChange = useCallback((date: Date | null) => {
    setEndDate(date);
    setPage(1);
  }, []);

  const handleStatusFilterChange = useCallback((status: string) => {
    setStatusFilter(status);
    setPage(1);
  }, []);

  const handleReferenceFilterChange = useCallback((value: string) => {
    setReferenceFilter(value);
    setPage(1);
  }, []);

  const handleMinAmountChange = useCallback((value: string) => {
    setMinAmount(value);
    setPage(1);
  }, []);

  const handleMaxAmountChange = useCallback((value: string) => {
    setMaxAmount(value);
    setPage(1);
  }, []);

  const handleSortModelChange = useCallback((model: GridSortModel) => {
    setSortModel(model);
    setPage(1);
  }, []);

  if (isError) {
    return (
      <Alert severity="error" sx={{ mb: 2 }}>
        {error instanceof Error ? error.message : "Failed to load transactions"}
      </Alert>
    );
  }

  const transactions = data?.data ?? [];
  const total = data?.meta?.total ?? 0;

  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          justifyContent: "flex-end",
          mb: 2,
        }}
      >
        <Button
          component={Link}
          href="/transactions/new"
          variant="outlined"
          startIcon={<AddIcon />}
          sx={{
            textTransform: "none",
            borderColor: "divider",
            color: "text.primary",
            fontWeight: 500,
            "&:hover": {
              borderColor: "text.secondary",
              bgcolor: "action.hover",
            },
          }}
        >
          New Transaction
        </Button>
      </Box>

      {isLoading ? (
        <LoadingSkeleton rows={pageSize} />
      ) : (
        <Box
          sx={{
            bgcolor: "background.paper",
            borderRadius: 1,
            border: "1px solid",
            borderColor: "divider",
            position: "relative",
          }}
        >
          {isFetching && (
            <LinearProgress
              sx={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                zIndex: 1,
                borderRadius: "4px 4px 0 0",
              }}
            />
          )}

          <TransactionFilters
            searchTerm={searchTerm}
            startDate={startDate}
            endDate={endDate}
            statusFilter={statusFilter}
            referenceFilter={referenceFilter}
            minAmount={minAmount}
            maxAmount={maxAmount}
            onSearchChange={handleSearchChange}
            onStartDateChange={handleStartDateChange}
            onEndDateChange={handleEndDateChange}
            onStatusFilterChange={handleStatusFilterChange}
            onReferenceFilterChange={handleReferenceFilterChange}
            onMinAmountChange={handleMinAmountChange}
            onMaxAmountChange={handleMaxAmountChange}
          />

          {transactions.length === 0 ? (
            <Alert severity="info" sx={{ m: 2 }}>
              No transactions found. Try adjusting your filters or create a new
              transaction.
            </Alert>
          ) : (
            <TransactionTable
              transactions={transactions}
              total={total}
              page={page}
              pageSize={pageSize}
              loading={false}
              sortModel={sortModel}
              onPageChange={setPage}
              onPageSizeChange={(size) => {
                setPageSize(size);
                setPage(1);
              }}
              onSortModelChange={handleSortModelChange}
              onRowClick={handleRowClick}
            />
          )}
        </Box>
      )}

      <TransactionDetailModal
        transaction={selectedTransaction}
        open={modalOpen}
        onClose={handleCloseModal}
        onDelete={handleDelete}
      />
    </Box>
  );
}
