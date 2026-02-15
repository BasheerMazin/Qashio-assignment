"use client";

import { Typography, Box } from "@mui/material";
import { BackendCategory } from "../../api/types";
import CreateTransactionForm from "../../components/CreateTransactionForm";

interface NewTransactionViewProps {
  categories: BackendCategory[];
}

export default function NewTransactionView({
  categories,
}: NewTransactionViewProps) {
  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        New Transaction
      </Typography>
      <CreateTransactionForm categories={categories} />
    </Box>
  );
}
