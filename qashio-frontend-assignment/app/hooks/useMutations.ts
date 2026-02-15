"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { BackendTransaction } from "../api/types";

interface CreateTransactionDto {
  amount: number;
  type: "income" | "expense";
  date: string;
  status?: "completed" | "pending" | "failed";
  reference?: string;
  counterparty?: string;
  narration?: string;
  categoryId: string;
}

type UpdateTransactionDto = Partial<CreateTransactionDto>;

async function createTransaction(
  dto: CreateTransactionDto,
): Promise<BackendTransaction> {
  const res = await fetch("/api/transactions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dto),
  });

  if (!res.ok) {
    const error = (await res.json()) as { message?: string };
    throw new Error(error.message || "Failed to create transaction");
  }

  return res.json() as Promise<BackendTransaction>;
}

async function updateTransaction({
  id,
  dto,
}: {
  id: string;
  dto: UpdateTransactionDto;
}): Promise<BackendTransaction> {
  const res = await fetch(`/api/transactions/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dto),
  });

  if (!res.ok) {
    const error = (await res.json()) as { message?: string };
    throw new Error(error.message || "Failed to update transaction");
  }

  return res.json() as Promise<BackendTransaction>;
}

async function deleteTransaction(id: string): Promise<void> {
  const res = await fetch(`/api/transactions/${id}`, {
    method: "DELETE",
  });

  if (!res.ok && res.status !== 204) {
    throw new Error("Failed to delete transaction");
  }
}

export function useCreateTransaction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createTransaction,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["transactions"] });
    },
  });
}

export function useUpdateTransaction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateTransaction,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["transactions"] });
    },
  });
}

export function useDeleteTransaction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteTransaction,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["transactions"] });
    },
  });
}
