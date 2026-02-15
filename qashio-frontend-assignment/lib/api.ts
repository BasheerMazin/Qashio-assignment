import {
  BackendTransaction,
  BackendCategory,
  PaginatedResponse,
  TransactionSummary,
} from "@/app/api/types";

const BACKEND_URL = process.env.BACKEND_API_URL || "http://localhost:3000";

export interface TransactionQueryParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "ASC" | "DESC";
  category?: string;
  type?: "income" | "expense";
  startDate?: string;
  endDate?: string;
  search?: string;
}

export async function getTransactions(
  params: TransactionQueryParams = {},
): Promise<PaginatedResponse<BackendTransaction>> {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      searchParams.set(key, String(value));
    }
  });

  const query = searchParams.toString();
  const res = await fetch(
    `${BACKEND_URL}/transactions${query ? `?${query}` : ""}`,
    { cache: "no-store" },
  );

  if (!res.ok) {
    throw new Error(`Failed to fetch transactions: ${res.status}`);
  }

  return res.json() as Promise<PaginatedResponse<BackendTransaction>>;
}

export async function getTransaction(id: string): Promise<BackendTransaction> {
  const res = await fetch(`${BACKEND_URL}/transactions/${id}`, {
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch transaction: ${res.status}`);
  }

  return res.json() as Promise<BackendTransaction>;
}

export async function getTransactionSummary(
  startDate?: string,
  endDate?: string,
): Promise<TransactionSummary> {
  const searchParams = new URLSearchParams();
  if (startDate) searchParams.set("startDate", startDate);
  if (endDate) searchParams.set("endDate", endDate);

  const query = searchParams.toString();
  const res = await fetch(
    `${BACKEND_URL}/transactions/summary${query ? `?${query}` : ""}`,
    { cache: "no-store" },
  );

  if (!res.ok) {
    throw new Error(`Failed to fetch summary: ${res.status}`);
  }

  return res.json() as Promise<TransactionSummary>;
}

export async function getCategories(): Promise<BackendCategory[]> {
  const res = await fetch(`${BACKEND_URL}/categories`, {
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch categories: ${res.status}`);
  }

  return res.json() as Promise<BackendCategory[]>;
}
