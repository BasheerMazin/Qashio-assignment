"use client";

import {
  Box,
  Typography,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
} from "@mui/material";
import AccountBalanceIcon from "@mui/icons-material/AccountBalance";
import Link from "next/link";
import { usePathname } from "next/navigation";

const SIDEBAR_WIDTH = 200;

export { SIDEBAR_WIDTH };

export default function NavBar() {
  const pathname = usePathname();
  const isTransactions = pathname.startsWith("/transactions");

  return (
    <Box
      component="nav"
      sx={{
        width: SIDEBAR_WIDTH,
        minHeight: "100vh",
        borderRight: "1px solid",
        borderColor: "divider",
        bgcolor: "background.paper",
        display: "flex",
        flexDirection: "column",
        flexShrink: 0,
      }}
    >
      <Typography
        variant="h5"
        sx={{
          px: 2,
          py: 3,
          fontWeight: 400,
          color: "text.primary",
        }}
      >
        Company
      </Typography>

      <List disablePadding>
        <ListItem disablePadding>
          <ListItemButton
            component={Link}
            href="/transactions"
            selected={isTransactions}
            sx={{
              mx: 1,
              borderRadius: 1,
              "&.Mui-selected": {
                bgcolor: "#b8a88a",
                color: "white",
                "&:hover": {
                  bgcolor: "#a89878",
                },
                "& .MuiListItemIcon-root": {
                  color: "white",
                },
              },
            }}
          >
            <ListItemIcon sx={{ minWidth: 36 }}>
              <AccountBalanceIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText
              primary="Transactions"
              primaryTypographyProps={{ fontSize: 14 }}
            />
          </ListItemButton>
        </ListItem>
      </List>
    </Box>
  );
}
