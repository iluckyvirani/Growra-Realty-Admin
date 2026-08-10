import type { ReactNode } from "react";
import { Avatar, Box, Paper, Typography } from "@mui/material";

interface StatCardProps {
  label: string;
  value: string | number;
  hint?: string;
  icon: ReactNode;
  color?: string;
  onClick?: () => void;
}

export function StatCard({
  label,
  value,
  hint,
  icon,
  color = "#C89B3C",
  onClick,
}: StatCardProps) {
  return (
    <Paper
      onClick={onClick}
      sx={{
        p: 2.5,
        height: "100%",
        cursor: onClick ? "pointer" : "default",
        transition: "box-shadow 0.2s, border-color 0.2s",
        "&:hover": onClick
          ? {
              borderColor: color,
              boxShadow: 3,
            }
          : undefined,
      }}
    >
      <Box sx={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 1.5 }}>
        <Box sx={{ minWidth: 0 }}>
          <Typography
            variant="overline"
            color="text.secondary"
            sx={{ display: "block", lineHeight: 1.4 }}
          >
            {label}
          </Typography>
          <Typography variant="h3" sx={{ mt: 0.5, fontSize: { xs: "1.75rem", md: "2rem" } }}>
            {value}
          </Typography>
          {hint ? (
            <Typography variant="caption" sx={{ color, fontWeight: 600, display: "block", mt: 0.75 }}>
              {hint}
            </Typography>
          ) : null}
        </Box>
        <Avatar
          sx={{
            width: 44,
            height: 44,
            bgcolor: `${color}18`,
            color,
            borderRadius: 2.5,
          }}
          variant="rounded"
        >
          {icon}
        </Avatar>
      </Box>
    </Paper>
  );
}
