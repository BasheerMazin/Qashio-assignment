export interface BackendTransaction {
  id: string;
  amount: number;
  type: "income" | "expense";
  date: string;
  status: "completed" | "pending" | "failed";
  reference?: string;
  counterparty?: string;
  narration?: string;
  category: { id: string; name: string };
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface TransactionSummary {
  totalIncome: number;
  totalExpense: number;
  net: number;
}

export interface BackendCategory {
  id: string;
  name: string;
}
