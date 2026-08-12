import { useEffect, useState } from "react";
import {
  Box,
  Card,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { useAuth } from "../context/AuthContext";
import { adminSupportApi } from "../lib/admin-support-api";

export type LoginHistoryRow = {
  id: string;
  loggedAt: string;
  source: string;
  ip: string | null;
  userAgent: string | null;
};

export function formatLoginAt(iso?: string | null): string {
  if (!iso) return "Never";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function sourceLabel(source: string) {
  if (source === "PORTAL") return "Portal";
  if (source === "ADMIN") return "Admin";
  if (source === "WEBSITE") return "Website";
  return source;
}

export function LoginHistoryPanel({ userId }: { userId: string }) {
  const { session } = useAuth();
  const token = session?.token;
  const [rows, setRows] = useState<LoginHistoryRow[]>([]);
  const [lastLoginAt, setLastLoginAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token || !userId) return;
    let cancelled = false;
    setLoading(true);
    adminSupportApi
      .loginHistory(userId, token)
      .then((res) => {
        if (cancelled) return;
        setLastLoginAt(res.data.lastLoginAt);
        setRows(res.data.history);
      })
      .catch(() => {
        if (!cancelled) {
          setRows([]);
          setLastLoginAt(null);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [token, userId]);

  return (
    <Card sx={{ p: 2, mb: 2, border: "1px solid", borderColor: "divider", boxShadow: "none" }}>
      <Box
        sx={{
          display: "flex",
          alignItems: "baseline",
          justifyContent: "space-between",
          gap: 1,
          flexWrap: "wrap",
          mb: 1.5,
        }}
      >
        <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
          Login history
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Last login: <strong>{formatLoginAt(lastLoginAt)}</strong>
        </Typography>
      </Box>

      {loading ? (
        <Box sx={{ py: 3, textAlign: "center" }}>
          <CircularProgress size={24} />
        </Box>
      ) : (
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 800 }}>Date & time</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Source</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>IP</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Device / browser</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} align="center" sx={{ py: 3 }}>
                    <Typography color="text.secondary" variant="body2">
                      No logins recorded yet.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                rows.map((row) => (
                  <TableRow key={row.id} hover>
                    <TableCell>{formatLoginAt(row.loggedAt)}</TableCell>
                    <TableCell>{sourceLabel(row.source)}</TableCell>
                    <TableCell>{row.ip || "—"}</TableCell>
                    <TableCell>
                      <Typography
                        variant="body2"
                        sx={{
                          maxWidth: 320,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                        title={row.userAgent || undefined}
                      >
                        {row.userAgent || "—"}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Card>
  );
}
