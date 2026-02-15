"use client";

import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { BackendTransaction, PaginatedResponse } from "../api/types";

export type UseTransactionsParams = Record<string, string | number>;

async function fetchTransactions(
  params: UseTransactionsParams,
): Promise<PaginatedResponse<BackendTransaction>> {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      searchParams.set(key, String(value));
    }
  });

  const res = await fetch(`/api/transactions?${searchParams.toString()}`);

  if (!res.ok) {
    throw new Error("Failed to fetch transactions");
  }

  return res.json() as Promise<PaginatedResponse<BackendTransaction>>;
}

export function useTransactions(
  params: UseTransactionsParams = {},
  initialData?: PaginatedResponse<BackendTransaction>,
) {
  return useQuery({
    queryKey: ["transactions", params],
    queryFn: () => fetchTransactions(params),
    placeholderData: initialData ?? keepPreviousData,
  });
}
