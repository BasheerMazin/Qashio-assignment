"use client";

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Chip,
  Divider,
  IconButton,
  Grid,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { BackendTransaction } from "../api/types";
import { format } from "date-fns";

interface TransactionDetailModalProps {
  transaction: BackendTransaction | null;
  open: boolean;
  onClose: () => void;
  onDelete: (id: string) => void;
}

function getStatusColor(
  status: string,
): "success" | "warning" | "error" | "default" {
  switch (status) {
    case "completed":
      return "success";
    case "pending":
      return "warning";
    case "failed":
      return "error";
    default:
      return "default";
  }
}

function DetailRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <Grid container spacing={2} sx={{ py: 1 }}>
      <Grid size={{ xs: 4 }}>
        <Typography variant="body2" color="text.secondary" fontWeight={500}>
          {label}
        </Typography>
      </Grid>
      <Grid size={{ xs: 8 }}>
        <Typography variant="body2">{children}</Typography>
      </Grid>
    </Grid>
  );
}

export default function TransactionDetailModal({
  transaction,
  open,
  onClose,
  onDelete,
}: TransactionDetailModalProps) {
  if (!transaction) return null;

  const formattedAmount = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(transaction.amount);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <Box sx={{ flex: 1 }}>Transaction Details</Box>
        <IconButton onClick={onClose} size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <Divider />
      <DialogContent sx={{ pt: 3 }}>
        <Box sx={{ mb: 3, textAlign: "center" }}>
          <Typography
            variant="h4"
            color={
              transaction.type === "income" ? "success.main" : "error.main"
            }
            fontWeight={700}
          >
            {transaction.type === "income" ? "+" : "-"}
            {formattedAmount}
          </Typography>
          <Box
            sx={{ mt: 1, display: "flex", gap: 1, justifyContent: "center" }}
          >
            <Chip
              label={transaction.type}
              size="small"
              color={transaction.type === "income" ? "success" : "error"}
              variant="outlined"
            />
            <Chip
              label={transaction.status}
              size="small"
              color={getStatusColor(transaction.status)}
            />
          </Box>
        </Box>

        <Divider sx={{ my: 2 }} />

        <DetailRow label="Date">
          {format(new Date(transaction.date), "MMMM dd, yyyy")}
        </DetailRow>
        <DetailRow label="Category">
          {transaction.category?.name || "—"}
        </DetailRow>
        {transaction.counterparty && (
          <DetailRow label="Counterparty">{transaction.counterparty}</DetailRow>
        )}
        {transaction.narration && (
          <DetailRow label="Narration">{transaction.narration}</DetailRow>
        )}
        {transaction.reference && (
          <DetailRow label="Reference">{transaction.reference}</DetailRow>
        )}
        <DetailRow label="Created">
          {format(new Date(transaction.createdAt), "MMM dd, yyyy HH:mm")}
        </DetailRow>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button
          onClick={() => onDelete(transaction.id)}
          color="error"
          variant="outlined"
        >
          Delete
        </Button>
        <Button onClick={onClose} variant="contained">
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}
