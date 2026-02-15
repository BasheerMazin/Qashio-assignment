"use client";

import { Box, Skeleton } from "@mui/material";

export default function LoadingSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <Box
      sx={{
        bgcolor: "background.paper",
        borderRadius: 1,
        border: "1px solid",
        borderColor: "divider",
        overflow: "hidden",
      }}
    >
      {/* Filter bar skeleton */}
      <Box
        sx={{
          display: "flex",
          gap: 1,
          p: 1,
          borderBottom: "1px solid",
          borderColor: "divider",
        }}
      >
        <Skeleton variant="rounded" width={240} height={40} />
        <Skeleton variant="rounded" width={80} height={36} />
        <Skeleton variant="rounded" width={100} height={36} />
        <Skeleton variant="rounded" width={90} height={36} />
        <Skeleton variant="rounded" width={80} height={36} />
      </Box>

      {/* Column header skeleton */}
      <Box
        sx={{
          display: "flex",
          gap: 2,
          px: 2,
          py: 1.5,
          bgcolor: "#fafafa",
          borderBottom: "1px solid",
          borderColor: "divider",
        }}
      >
        <Skeleton variant="rounded" width={24} height={24} />
        <Skeleton variant="text" width={80} />
        <Skeleton variant="text" width={100} />
        <Skeleton variant="text" width={140} sx={{ flex: 1 }} />
        <Skeleton variant="text" width={100} />
        <Skeleton variant="text" width={80} />
      </Box>

      {/* Row skeletons */}
      {Array.from({ length: rows }).map((_, i) => (
        <Box
          key={i}
          sx={{
            display: "flex",
            gap: 2,
            px: 2,
            py: 1.5,
            borderBottom: "1px solid",
            borderColor: "divider",
          }}
        >
          <Skeleton variant="rounded" width={24} height={24} />
          <Skeleton variant="text" width={100} />
          <Skeleton variant="text" width={120} />
          <Skeleton variant="text" width={160} sx={{ flex: 1 }} />
          <Skeleton variant="text" width={90} />
          <Skeleton variant="rounded" width={70} height={24} />
        </Box>
      ))}
    </Box>
  );
}
