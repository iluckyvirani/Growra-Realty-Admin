import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Badge,
  Box,
  Button,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemText,
  Stack,
  Typography,
} from "@mui/material";
import NotificationsOutlinedIcon from "@mui/icons-material/NotificationsOutlined";
import DoneAllIcon from "@mui/icons-material/DoneAll";
import { useAdminData } from "../context/AdminDataContext";
import { useAuth } from "../context/AuthContext";

function timeAgo(iso: string) {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.round(hrs / 24)}d ago`;
}

export function NotificationsBell() {
  const navigate = useNavigate();
  const { isStaff, session } = useAuth();
  const {
    notifications,
    getStaffScopedNotifications,
    getUnreadNotificationCount,
    markNotificationRead,
    markAllNotificationsRead,
  } = useAdminData();

  const [open, setOpen] = useState(false);
  const staffId = isStaff ? session?.staffId : undefined;
  const list = useMemo(
    () => (staffId ? getStaffScopedNotifications(staffId) : notifications),
    [staffId, getStaffScopedNotifications, notifications],
  );
  const unread = getUnreadNotificationCount(staffId);

  return (
    <>
      <IconButton onClick={() => setOpen(true)} aria-label="Notifications">
        <Badge badgeContent={unread} color="error" max={99}>
          <NotificationsOutlinedIcon />
        </Badge>
      </IconButton>

      <Drawer anchor="right" open={open} onClose={() => setOpen(false)} PaperProps={{ sx: { width: { xs: "100%", sm: 380 } } }}>
        <Box sx={{ p: 2, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Box>
            <Typography variant="h6" fontWeight={800}>
              Notifications
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {unread ? `${unread} unread` : "All caught up"}
            </Typography>
          </Box>
          <Button
            size="small"
            startIcon={<DoneAllIcon />}
            disabled={!unread}
            onClick={() => markAllNotificationsRead(staffId)}
          >
            Mark all read
          </Button>
        </Box>
        <Divider />
        <List disablePadding sx={{ flex: 1, overflow: "auto", px: 1.5, py: 1.5 }}>
          <Stack spacing={1}>
            {list.map((n) => (
              <ListItemButton
                key={n.id}
                alignItems="flex-start"
                sx={{
                  borderRadius: 1.5,
                  px: 1.75,
                  py: 1.5,
                  bgcolor: n.read ? "background.paper" : "rgba(200,155,60,0.1)",
                  border: "1px solid",
                  borderColor: n.read ? "divider" : "rgba(200,155,60,0.35)",
                  borderLeft: 3,
                  borderLeftColor: n.read ? "divider" : "primary.main",
                  "&:hover": {
                    bgcolor: n.read ? "action.hover" : "rgba(200,155,60,0.16)",
                  },
                }}
                onClick={() => {
                  markNotificationRead(n.id);
                  setOpen(false);
                  if (n.href) navigate(n.href);
                }}
              >
                <ListItemText
                  sx={{ m: 0 }}
                  primary={
                    <Stack direction="row" justifyContent="space-between" spacing={1.5} sx={{ mb: 0.75 }}>
                      <Typography variant="body2" fontWeight={n.read ? 600 : 800} sx={{ lineHeight: 1.35 }}>
                        {n.title}
                      </Typography>
                      <Typography variant="caption" color="text.disabled" noWrap sx={{ flexShrink: 0, pt: 0.15 }}>
                        {timeAgo(n.createdAt)}
                      </Typography>
                    </Stack>
                  }
                  secondary={
                    <Box sx={{ display: "flex", flexDirection: "column", gap: 0.85 }}>
                      <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.45 }}>
                        {n.body}
                      </Typography>
                      <Typography
                        variant="caption"
                        color="primary.main"
                        sx={{
                          alignSelf: "flex-start",
                          textTransform: "uppercase",
                          fontWeight: 700,
                          letterSpacing: 0.4,
                          px: 0.85,
                          py: 0.25,
                          borderRadius: 1,
                          bgcolor: "rgba(200,155,60,0.12)",
                        }}
                      >
                        {n.type}
                      </Typography>
                    </Box>
                  }
                  secondaryTypographyProps={{ component: "div" }}
                />
              </ListItemButton>
            ))}
          </Stack>
          {list.length === 0 ? (
            <Box sx={{ p: 4, textAlign: "center" }}>
              <Typography color="text.secondary" variant="body2">
                No notifications yet.
              </Typography>
            </Box>
          ) : null}
        </List>
      </Drawer>
    </>
  );
}
