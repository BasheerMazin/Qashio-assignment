import { getCategories } from "@/lib/api";
import NewTransactionView from "./NewTransactionView";

export default async function NewTransactionPage() {
  let categories: Awaited<ReturnType<typeof getCategories>> = [];
  try {
    categories = await getCategories();
  } catch {
    categories = [];
  }

  return <NewTransactionView categories={categories} />;
}
