import type { ReactNode } from "react";
import { Box, Chip, Paper, Typography } from "@mui/material";

interface SectionCardProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  sx?: object;
}

export function SectionCard({ title, subtitle, action, children, sx }: SectionCardProps) {
  return (
    <Paper sx={{ p: { xs: 2, md: 2.5 }, height: "100%", ...sx }}>
      <Box
        sx={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: 2,
          mb: 2,
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h6" color="text.primary">
            {title}
          </Typography>
          {subtitle ? (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
              {subtitle}
            </Typography>
          ) : null}
        </Box>
        {action}
      </Box>
      {children}
    </Paper>
  );
}

const STATUS_COLORS: Record<string, { bg: string; color: string }> = {
  "Approved & Live": { bg: "rgba(21,128,61,0.12)", color: "#15803D" },
  "Pending Approval": { bg: "rgba(217,119,6,0.12)", color: "#D97706" },
  "Rejected / Requires Changes": { bg: "rgba(220,38,38,0.12)", color: "#DC2626" },
  "Pending Verification": { bg: "rgba(217,119,6,0.12)", color: "#D97706" },
  Live: { bg: "rgba(21,128,61,0.12)", color: "#15803D" },
  Reserved: { bg: "rgba(37,99,235,0.12)", color: "#2563EB" },
  Sold: { bg: "rgba(107,114,128,0.18)", color: "#4B5563" },
  Rejected: { bg: "rgba(220,38,38,0.12)", color: "#DC2626" },
  Featured: { bg: "rgba(200,155,60,0.18)", color: "#A67C2D" },
  "In Progress": { bg: "rgba(217,119,6,0.12)", color: "#D97706" },
  Completed: { bg: "rgba(21,128,61,0.12)", color: "#15803D" },
  Reassigned: { bg: "rgba(124,58,237,0.12)", color: "#7C3AED" },
  "New Lead": { bg: "rgba(37,99,235,0.12)", color: "#2563EB" },
  "Assigned to Staff": { bg: "rgba(200,155,60,0.15)", color: "#A67C2D" },
  "In Discussion": { bg: "rgba(124,58,237,0.12)", color: "#7C3AED" },
  "Site Visit Scheduled": { bg: "rgba(8,145,178,0.12)", color: "#0891B2" },
  "Closed Won": { bg: "rgba(21,128,61,0.12)", color: "#15803D" },
  "Closed Lost": { bg: "rgba(107,114,128,0.15)", color: "#4B5563" },
  Active: { bg: "rgba(21,128,61,0.12)", color: "#15803D" },
  "On Leave": { bg: "rgba(217,119,6,0.12)", color: "#D97706" },
  Inactive: { bg: "rgba(107,114,128,0.15)", color: "#4B5563" },
  "Verified Dealer": { bg: "rgba(21,128,61,0.12)", color: "#15803D" },
  "Pending Review": { bg: "rgba(217,119,6,0.12)", color: "#D97706" },
  Suspended: { bg: "rgba(220,38,38,0.12)", color: "#DC2626" },
  "Active Agent": { bg: "rgba(21,128,61,0.12)", color: "#15803D" },
  Verified: { bg: "rgba(21,128,61,0.12)", color: "#15803D" },
  "Pending Doc Verification": { bg: "rgba(217,119,6,0.12)", color: "#D97706" },
  High: { bg: "rgba(220,38,38,0.12)", color: "#DC2626" },
  Medium: { bg: "rgba(217,119,6,0.12)", color: "#D97706" },
  Low: { bg: "rgba(107,114,128,0.15)", color: "#4B5563" },
  Buy: { bg: "rgba(200,155,60,0.15)", color: "#A67C2D" },
  Rent: { bg: "rgba(8,145,178,0.12)", color: "#0891B2" },
  Commercial: { bg: "rgba(124,58,237,0.12)", color: "#7C3AED" },
  Plot: { bg: "rgba(21,128,61,0.12)", color: "#15803D" },
  Scheduled: { bg: "rgba(37,99,235,0.12)", color: "#2563EB" },
  Confirmed: { bg: "rgba(21,128,61,0.12)", color: "#15803D" },
  "No-show": { bg: "rgba(220,38,38,0.12)", color: "#DC2626" },
  Cancelled: { bg: "rgba(107,114,128,0.15)", color: "#4B5563" },
  Rescheduled: { bg: "rgba(217,119,6,0.12)", color: "#D97706" },
  "Site Visit": { bg: "rgba(200,155,60,0.15)", color: "#A67C2D" },
  "Office Meeting": { bg: "rgba(8,145,178,0.12)", color: "#0891B2" },
  "Video Call": { bg: "rgba(124,58,237,0.12)", color: "#7C3AED" },
  Callback: { bg: "rgba(107,114,128,0.15)", color: "#4B5563" },
};

export function StatusChip({ label }: { label: string }) {
  const colors = STATUS_COLORS[label] ?? { bg: "rgba(200,155,60,0.12)", color: "#C89B3C" };
  return (
    <Chip
      label={label}
      size="small"
      sx={{
        bgcolor: colors.bg,
        color: colors.color,
        fontWeight: 700,
        fontSize: "0.7rem",
      }}
    />
  );
}
