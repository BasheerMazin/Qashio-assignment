"use client";

import {
  Box,
  TextField,
  InputAdornment,
  Button,
  Menu,
  MenuItem,
  Chip,
  Popover,
  Stack,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import { useState, MouseEvent } from "react";
import { startOfDay, startOfWeek, startOfMonth, endOfDay } from "date-fns";

interface TransactionFiltersProps {
  searchTerm: string;
  startDate: Date | null;
  endDate: Date | null;
  statusFilter: string;
  referenceFilter: string;
  minAmount: string;
  maxAmount: string;
  onSearchChange: (value: string) => void;
  onStartDateChange: (date: Date | null) => void;
  onEndDateChange: (date: Date | null) => void;
  onStatusFilterChange: (status: string) => void;
  onReferenceFilterChange: (reference: string) => void;
  onMinAmountChange: (value: string) => void;
  onMaxAmountChange: (value: string) => void;
}

const DATE_OPTIONS = [
  { label: "All Time", value: "all" },
  { label: "Today", value: "today" },
  { label: "This Week", value: "week" },
  { label: "This Month", value: "month" },
] as const;

const STATUS_OPTIONS = [
  { label: "All", value: "" },
  { label: "Active", value: "completed" },
  { label: "Pending", value: "pending" },
  { label: "Inactive", value: "failed" },
] as const;

export default function TransactionFilters({
  searchTerm,
  statusFilter,
  referenceFilter,
  minAmount,
  maxAmount,
  onSearchChange,
  onStartDateChange,
  onEndDateChange,
  onStatusFilterChange,
  onReferenceFilterChange,
  onMinAmountChange,
  onMaxAmountChange,
}: TransactionFiltersProps) {
  const [statusAnchor, setStatusAnchor] = useState<null | HTMLElement>(null);
  const [dateAnchor, setDateAnchor] = useState<null | HTMLElement>(null);
  const [refAnchor, setRefAnchor] = useState<null | HTMLElement>(null);
  const [amountAnchor, setAmountAnchor] = useState<null | HTMLElement>(null);
  const [dateLabel, setDateLabel] = useState("");

  const statusLabel =
    STATUS_OPTIONS.find((o) => o.value === statusFilter)?.label || "";

  const handleDateSelect = (value: string) => {
    const now = new Date();
    switch (value) {
      case "today":
        onStartDateChange(startOfDay(now));
        onEndDateChange(endOfDay(now));
        setDateLabel("Today");
        break;
      case "week":
        onStartDateChange(startOfWeek(now, { weekStartsOn: 1 }));
        onEndDateChange(endOfDay(now));
        setDateLabel("This Week");
        break;
      case "month":
        onStartDateChange(startOfMonth(now));
        onEndDateChange(endOfDay(now));
        setDateLabel("This Month");
        break;
      default:
        onStartDateChange(null);
        onEndDateChange(null);
        setDateLabel("");
        break;
    }
    setDateAnchor(null);
  };

  const filterButtonSx = {
    color: "text.secondary",
    textTransform: "none" as const,
    fontWeight: 400,
    fontSize: 14,
  };
  const activeFilterSx = { color: "primary.main", fontWeight: 500 };

  const hasActiveFilters =
    dateLabel || statusFilter || referenceFilter || minAmount || maxAmount;

  const clearAll = () => {
    onStartDateChange(null);
    onEndDateChange(null);
    onStatusFilterChange("");
    onReferenceFilterChange("");
    onMinAmountChange("");
    onMaxAmountChange("");
    setDateLabel("");
  };

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 1,
        mb: 0,
        py: 1,
        px: 1,
        borderBottom: "1px solid",
        borderColor: "divider",
        flexWrap: "wrap",
      }}
    >
      <TextField
        placeholder="Search..."
        value={searchTerm}
        onChange={(e) => onSearchChange(e.target.value)}
        size="small"
        variant="outlined"
        sx={{
          width: 240,
          "& .MuiOutlinedInput-root": {
            borderRadius: 2,
            bgcolor: "background.paper",
          },
        }}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" sx={{ color: "text.disabled" }} />
              </InputAdornment>
            ),
          },
        }}
      />

      {/* Date filter */}
      <Button
        endIcon={<KeyboardArrowDownIcon />}
        sx={{ ...filterButtonSx, ...(dateLabel ? activeFilterSx : {}) }}
        onClick={(e) => setDateAnchor(e.currentTarget)}
      >
        {dateLabel || "Date"}
      </Button>
      <Menu
        anchorEl={dateAnchor}
        open={Boolean(dateAnchor)}
        onClose={() => setDateAnchor(null)}
      >
        {DATE_OPTIONS.map((opt) => (
          <MenuItem key={opt.value} onClick={() => handleDateSelect(opt.value)}>
            {opt.label}
          </MenuItem>
        ))}
      </Menu>

      {/* Reference filter */}
      <Button
        endIcon={<KeyboardArrowDownIcon />}
        sx={{ ...filterButtonSx, ...(referenceFilter ? activeFilterSx : {}) }}
        onClick={(e: MouseEvent<HTMLElement>) => setRefAnchor(e.currentTarget)}
      >
        {referenceFilter || "Reference"}
      </Button>
      <Popover
        open={Boolean(refAnchor)}
        anchorEl={refAnchor}
        onClose={() => setRefAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
      >
        <Box sx={{ p: 2, width: 220 }}>
          <TextField
            placeholder="Filter by reference..."
            value={referenceFilter}
            onChange={(e) => onReferenceFilterChange(e.target.value)}
            size="small"
            fullWidth
            autoFocus
          />
        </Box>
      </Popover>

      {/* Amount filter */}
      <Button
        endIcon={<KeyboardArrowDownIcon />}
        sx={{
          ...filterButtonSx,
          ...(minAmount || maxAmount ? activeFilterSx : {}),
        }}
        onClick={(e: MouseEvent<HTMLElement>) =>
          setAmountAnchor(e.currentTarget)
        }
      >
        {minAmount || maxAmount
          ? `${minAmount || "0"} – ${maxAmount || "∞"}`
          : "Amount"}
      </Button>
      <Popover
        open={Boolean(amountAnchor)}
        anchorEl={amountAnchor}
        onClose={() => setAmountAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
      >
        <Stack spacing={1.5} sx={{ p: 2, width: 220 }}>
          <TextField
            label="Min"
            type="number"
            value={minAmount}
            onChange={(e) => onMinAmountChange(e.target.value)}
            size="small"
            inputProps={{ min: 0, step: "0.01" }}
          />
          <TextField
            label="Max"
            type="number"
            value={maxAmount}
            onChange={(e) => onMaxAmountChange(e.target.value)}
            size="small"
            inputProps={{ min: 0, step: "0.01" }}
          />
        </Stack>
      </Popover>

      {/* Status filter */}
      <Button
        endIcon={<KeyboardArrowDownIcon />}
        sx={{ ...filterButtonSx, ...(statusFilter ? activeFilterSx : {}) }}
        onClick={(e) => setStatusAnchor(e.currentTarget)}
      >
        {statusFilter ? statusLabel : "Status"}
      </Button>
      <Menu
        anchorEl={statusAnchor}
        open={Boolean(statusAnchor)}
        onClose={() => setStatusAnchor(null)}
      >
        {STATUS_OPTIONS.map((opt) => (
          <MenuItem
            key={opt.value}
            onClick={() => {
              onStatusFilterChange(opt.value);
              setStatusAnchor(null);
            }}
          >
            {opt.label}
          </MenuItem>
        ))}
      </Menu>

      {hasActiveFilters && (
        <Chip
          label="Clear filters"
          size="small"
          onDelete={clearAll}
          sx={{ ml: "auto" }}
        />
      )}
    </Box>
  );
}
