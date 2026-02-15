"use client";

import { useState, useEffect } from "react";
import {
  Box,
  TextField,
  Button,
  MenuItem,
  Alert,
  CircularProgress,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { BackendCategory } from "../api/types";
import { useCreateTransaction } from "../hooks/useMutations";

const transactionSchema = z.object({
  amount: z
    .number({ error: "Amount must be a number" })
    .positive("Amount must be positive"),
  type: z.enum(["income", "expense"]),
  date: z.date({ error: "Date is required" }),
  status: z.enum(["completed", "pending", "failed"]),
  reference: z.string().optional(),
  counterparty: z.string().optional(),
  narration: z.string().optional(),
  categoryId: z.string().min(1, "Category is required"),
});

type TransactionFormData = z.infer<typeof transactionSchema>;

interface CreateTransactionFormProps {
  categories: BackendCategory[];
}

export default function CreateTransactionForm({
  categories,
}: CreateTransactionFormProps) {
  const router = useRouter();
  const createTransaction = useCreateTransaction();
  const [fetchedCategories, setFetchedCategories] =
    useState<BackendCategory[]>(categories);

  useEffect(() => {
    if (categories.length === 0) {
      fetch("/api/categories")
        .then((res) => res.json() as Promise<BackendCategory[]>)
        .then(setFetchedCategories)
        .catch(() => {});
    }
  }, [categories]);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<TransactionFormData>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      type: "expense",
      status: "completed",
      date: new Date(),
    },
  });

  const onSubmit = (data: TransactionFormData) => {
    createTransaction.mutate(
      {
        ...data,
        date: data.date.toISOString(),
      },
      {
        onSuccess: () => {
          router.push("/transactions");
        },
      },
    );
  };

  const allCategories = fetchedCategories;

  return (
    <Box
      component="form"
      onSubmit={handleSubmit(onSubmit)}
      sx={{ display: "flex", flexDirection: "column", gap: 3, maxWidth: 600 }}
    >
      {createTransaction.isError && (
        <Alert severity="error">
          {createTransaction.error instanceof Error
            ? createTransaction.error.message
            : "Failed to create transaction"}
        </Alert>
      )}

      <TextField
        label="Amount"
        type="number"
        inputProps={{ step: "0.01", min: "0" }}
        {...register("amount", { valueAsNumber: true })}
        error={!!errors.amount}
        helperText={errors.amount?.message}
        required
      />

      <TextField
        label="Type"
        select
        defaultValue="expense"
        {...register("type")}
        error={!!errors.type}
        helperText={errors.type?.message}
        required
      >
        <MenuItem value="expense">Expense</MenuItem>
        <MenuItem value="income">Income</MenuItem>
      </TextField>

      <Controller
        name="date"
        control={control}
        render={({ field }) => (
          <DatePicker
            label="Date"
            value={field.value}
            onChange={field.onChange}
            slotProps={{
              textField: {
                error: !!errors.date,
                helperText: errors.date?.message,
                required: true,
              },
            }}
          />
        )}
      />

      <TextField
        label="Status"
        select
        defaultValue="completed"
        {...register("status")}
        error={!!errors.status}
        helperText={errors.status?.message}
        required
      >
        <MenuItem value="completed">Completed</MenuItem>
        <MenuItem value="pending">Pending</MenuItem>
        <MenuItem value="failed">Failed</MenuItem>
      </TextField>

      <TextField
        label="Category"
        select
        defaultValue=""
        {...register("categoryId")}
        error={!!errors.categoryId}
        helperText={errors.categoryId?.message}
        required
      >
        {allCategories.map((cat) => (
          <MenuItem key={cat.id} value={cat.id}>
            {cat.name}
          </MenuItem>
        ))}
      </TextField>

      <TextField
        label="Counterparty"
        {...register("counterparty")}
        error={!!errors.counterparty}
        helperText={errors.counterparty?.message}
      />

      <TextField
        label="Reference"
        {...register("reference")}
        error={!!errors.reference}
        helperText={errors.reference?.message}
      />

      <TextField
        label="Narration"
        multiline
        rows={3}
        {...register("narration")}
        error={!!errors.narration}
        helperText={errors.narration?.message}
      />

      <Box sx={{ display: "flex", gap: 2 }}>
        <Button
          type="submit"
          variant="contained"
          disabled={isSubmitting || createTransaction.isPending}
          startIcon={
            createTransaction.isPending ? (
              <CircularProgress size={20} />
            ) : undefined
          }
        >
          {createTransaction.isPending ? "Creating..." : "Create Transaction"}
        </Button>
        <Button variant="outlined" onClick={() => router.push("/transactions")}>
          Cancel
        </Button>
      </Box>
    </Box>
  );
}
