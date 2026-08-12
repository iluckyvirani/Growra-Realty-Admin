import { Navigate, Outlet, useLocation } from "react-router-dom";
import { Box, CircularProgress } from "@mui/material";
import { useAuth } from "../context/AuthContext";

/** Staff cannot open Settings / People management */
const STAFF_BLOCKED_PREFIXES = ["/settings", "/users", "/owners-agents", "/staff", "/hero-banner"];

export function RequireAuth() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
}

export function StaffRouteGuard() {
  const { isStaff } = useAuth();
  const location = useLocation();

  if (isStaff && STAFF_BLOCKED_PREFIXES.some((p) => location.pathname.startsWith(p))) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

export function AuthBootSplash() {
  return (
    <Box sx={{ minHeight: "100vh", display: "grid", placeItems: "center" }}>
      <CircularProgress />
    </Box>
  );
}
