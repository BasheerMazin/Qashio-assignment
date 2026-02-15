import { getTransactions } from "@/lib/api";
import TransactionsView from "./TransactionsView";

export default async function TransactionsPage() {
  const initialData = await getTransactions({ page: 1, limit: 10 });

  return <TransactionsView initialData={initialData} />;
}
