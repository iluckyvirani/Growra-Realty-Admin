import { useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  AppBar,
  Avatar,
  Box,
  Chip,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Toolbar,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import DashboardOutlinedIcon from "@mui/icons-material/DashboardOutlined";
import HomeWorkOutlinedIcon from "@mui/icons-material/HomeWorkOutlined";
import ApartmentOutlinedIcon from "@mui/icons-material/ApartmentOutlined";
import VideoLibraryOutlinedIcon from "@mui/icons-material/VideoLibraryOutlined";
import WallpaperOutlinedIcon from "@mui/icons-material/WallpaperOutlined";
import MarkEmailUnreadOutlinedIcon from "@mui/icons-material/MarkEmailUnreadOutlined";
import EventAvailableOutlinedIcon from "@mui/icons-material/EventAvailableOutlined";
import ChatBubbleOutlineOutlinedIcon from "@mui/icons-material/ChatBubbleOutlineOutlined";
import ConfirmationNumberOutlinedIcon from "@mui/icons-material/ConfirmationNumberOutlined";
import BadgeOutlinedIcon from "@mui/icons-material/BadgeOutlined";
import SupportAgentOutlinedIcon from "@mui/icons-material/SupportAgentOutlined";
import PeopleOutlinedIcon from "@mui/icons-material/PeopleOutlined";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
import LogoutIcon from "@mui/icons-material/Logout";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import { useAdminData } from "../context/AdminDataContext";
import { useAuth } from "../context/AuthContext";
import { NotificationsBell } from "../components/NotificationsBell";

const DRAWER_WIDTH = 256;

type NavItem = {
  label: string;
  path: string;
  icon: React.ReactNode;
  badge?: number;
};

export function AdminLayout() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { isStaff, session, logout } = useAuth();
  const staffId = session?.staffId;

  const {
    propertiesList,
    inquiriesList,
    getUpcomingVisitReminders,
    getUnreadChatCount,
    getOpenTicketCount,
    getStaffScopedProperties,
    getStaffScopedInquiries,
    getStaffScopedTickets,
    getVisitsForStaff,
  } = useAdminData();

  const scopedProperties = isStaff && staffId ? getStaffScopedProperties(staffId) : propertiesList;
  const scopedInquiries = isStaff && staffId ? getStaffScopedInquiries(staffId) : inquiriesList;
  const scopedTickets = isStaff && staffId ? getStaffScopedTickets(staffId) : null;

  const pendingCount = scopedProperties.filter((p) => p.availability === "Pending Verification").length;
  const newLeadCount = scopedInquiries.filter(
    (i) => i.status === "New Lead" || (isStaff ? false : !i.assignedStaffId),
  ).length;
  const diaryReminderCount =
    isStaff && staffId
      ? getVisitsForStaff(staffId).filter((v) => {
          const today = new Date().toISOString().slice(0, 10);
          const tm = new Date();
          tm.setDate(tm.getDate() + 1);
          return (
            (v.date === today || v.date === tm.toISOString().slice(0, 10)) &&
            (v.status === "Scheduled" || v.status === "Confirmed")
          );
        }).length
      : getUpcomingVisitReminders().length;
  const unreadChatCount = isStaff ? 0 : getUnreadChatCount();
  const openTicketCount = scopedTickets
    ? scopedTickets.filter((t) => t.status === "Open" || t.status === "In Progress").length
    : getOpenTicketCount();

  const operations: NavItem[] = [
    { label: "Dashboard", path: "/", icon: <DashboardOutlinedIcon fontSize="small" /> },
    {
      label: "Properties",
      path: "/properties",
      icon: <HomeWorkOutlinedIcon fontSize="small" />,
      badge: pendingCount || undefined,
    },
    {
      label: "Growra properties",
      path: "/growra-properties",
      icon: <ApartmentOutlinedIcon fontSize="small" />,
    },
    {
      label: "Shorts",
      path: "/shorts",
      icon: <VideoLibraryOutlinedIcon fontSize="small" />,
    },
    ...(!isStaff
      ? [
          {
            label: "Hero banner",
            path: "/hero-banner",
            icon: <WallpaperOutlinedIcon fontSize="small" />,
          } as NavItem,
        ]
      : []),
    {
      label: "Inquiries",
      path: "/inquiries",
      icon: <MarkEmailUnreadOutlinedIcon fontSize="small" />,
      badge: newLeadCount || undefined,
    },
    {
      label: "Diary",
      path: "/diary",
      icon: <EventAvailableOutlinedIcon fontSize="small" />,
      badge: diaryReminderCount || undefined,
    },
    ...(!isStaff
      ? [
          {
            label: "Live Chat",
            path: "/live-chat",
            icon: <ChatBubbleOutlineOutlinedIcon fontSize="small" />,
            badge: unreadChatCount || undefined,
          } as NavItem,
        ]
      : []),
    {
      label: "Tickets",
      path: "/tickets",
      icon: <ConfirmationNumberOutlinedIcon fontSize="small" />,
      badge: openTicketCount || undefined,
    },
  ];

  const people: NavItem[] = isStaff
    ? []
    : [
        { label: "Users", path: "/users", icon: <PeopleOutlinedIcon fontSize="small" /> },
        {
          label: "Owner / Agent",
          path: "/owners-agents",
          icon: <SupportAgentOutlinedIcon fontSize="small" />,
        },
        { label: "Staff", path: "/staff", icon: <BadgeOutlinedIcon fontSize="small" /> },
      ];

  const system: NavItem[] = isStaff
    ? []
    : [{ label: "Settings", path: "/settings", icon: <SettingsOutlinedIcon fontSize="small" /> }];

  const allNav = [...operations, ...people, ...system];

  const currentLabel =
    allNav.find((i) =>
      i.path === "/" ? location.pathname === "/" : location.pathname.startsWith(i.path),
    )?.label ?? (isStaff ? "Staff" : "Admin");

  const displayName = session?.name ?? "Admin";
  const roleLabel = isStaff ? "Staff" : "Super Admin";
  const initials = displayName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const renderNav = (items: NavItem[]) =>
    items.map((item) => {
      const selected =
        item.path === "/"
          ? location.pathname === "/"
          : location.pathname.startsWith(item.path);
      return (
        <ListItemButton
          key={item.path}
          selected={selected}
          onClick={() => {
            if (location.pathname !== item.path) {
              navigate(item.path);
            }
            if (isMobile) setMobileOpen(false);
          }}
          sx={{
            mb: 0.5,
            py: 1,
            px: 1.5,
            borderRadius: 1,
            "&.Mui-selected": {
              bgcolor: "primary.main",
              color: "primary.contrastText",
              "& .MuiListItemIcon-root": { color: "inherit" },
              "&:hover": { bgcolor: "primary.dark" },
            },
          }}
        >
          <ListItemIcon sx={{ minWidth: 36, color: selected ? "inherit" : "text.secondary" }}>
            {item.icon}
          </ListItemIcon>
          <ListItemText
            primary={item.label}
            sx={{
              "& .MuiListItemText-primary": {
                fontSize: "0.875rem",
                fontWeight: selected ? 700 : 500,
              },
            }}
          />
          {item.badge ? (
            <Chip
              label={item.badge}
              size="small"
              sx={{
                height: 20,
                minWidth: 22,
                fontSize: "0.65rem",
                fontWeight: 700,
                bgcolor: selected ? "rgba(255,255,255,0.25)" : "rgba(200,155,60,0.15)",
                color: selected ? "#fff" : "primary.dark",
              }}
            />
          ) : null}
        </ListItemButton>
      );
    });

  const drawer = (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100%", bgcolor: "background.paper" }}>
      <Box sx={{ px: 2.5, py: 2, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Box
          component="img"
          src="/logo-transparent.png"
          alt="Growra Realty"
          sx={{ height: 44, maxWidth: "100%", objectFit: "contain" }}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = "none";
          }}
        />
      </Box>
      <Divider />

      <Box sx={{ flex: 1, overflow: "auto", px: 1.5, py: 2 }}>
        <Typography variant="overline" color="text.secondary" sx={{ px: 1.5, mb: 0.5, display: "block" }}>
          Operations
        </Typography>
        <List disablePadding>{renderNav(operations)}</List>

        {people.length > 0 ? (
          <>
            <Typography
              variant="overline"
              color="text.secondary"
              sx={{ px: 1.5, mt: 2.5, mb: 0.5, display: "block" }}
            >
              People
            </Typography>
            <List disablePadding>{renderNav(people)}</List>
          </>
        ) : null}

        {system.length > 0 ? (
          <>
            <Typography
              variant="overline"
              color="text.secondary"
              sx={{ px: 1.5, mt: 2.5, mb: 0.5, display: "block" }}
            >
              System
            </Typography>
            <List disablePadding>{renderNav(system)}</List>
          </>
        ) : null}
      </Box>

      <Divider />
      <Box sx={{ p: 2 }}>
        <ListItemButton
          onClick={() => {
            logout();
            navigate("/login");
          }}
          sx={{ color: "error.main", py: 1, borderRadius: 2 }}
        >
          <ListItemIcon sx={{ minWidth: 36, color: "inherit" }}>
            <LogoutIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText
            primary="Sign out"
            sx={{ "& .MuiListItemText-primary": { fontSize: "0.875rem", fontWeight: 600 } }}
          />
        </ListItemButton>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "background.default" }}>
      <AppBar
        position="fixed"
        color="inherit"
        elevation={0}
        sx={{
          width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
          ml: { md: `${DRAWER_WIDTH}px` },
          borderBottom: 1,
          borderColor: "divider",
          bgcolor: "background.paper",
        }}
      >
        <Toolbar sx={{ gap: 1.5, minHeight: { xs: 56, sm: 64 } }}>
          {isMobile ? (
            <IconButton edge="start" onClick={() => setMobileOpen(true)}>
              <MenuIcon />
            </IconButton>
          ) : null}
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="h6" noWrap>
              {currentLabel}
            </Typography>
          </Box>
          <NotificationsBell />
          <Chip
            avatar={<Avatar sx={{ bgcolor: "primary.main !important", width: 24, height: 24, fontSize: 11 }}>{initials}</Avatar>}
            label={roleLabel}
            onClick={(e) => setAnchorEl(e.currentTarget)}
            onDelete={(e) => setAnchorEl(e.currentTarget)}
            deleteIcon={<KeyboardArrowDownIcon />}
            variant="outlined"
            sx={{ display: { xs: "none", sm: "inline-flex" }, fontWeight: 600, cursor: "pointer" }}
          />
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={() => setAnchorEl(null)}
            anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
            transformOrigin={{ horizontal: "right", vertical: "top" }}
          >
            <MenuItem disabled>
              <Typography variant="body2" fontWeight={700}>
                {displayName}
              </Typography>
            </MenuItem>
            <Divider />
            <MenuItem
              onClick={() => {
                setAnchorEl(null);
                navigate("/properties");
              }}
            >
              My properties ({pendingCount} pending)
            </MenuItem>
            <MenuItem
              onClick={() => {
                setAnchorEl(null);
                navigate("/inquiries");
              }}
            >
              Inquiries ({newLeadCount})
            </MenuItem>
            <MenuItem
              onClick={() => {
                setAnchorEl(null);
                navigate("/tickets");
              }}
            >
              Tickets ({openTicketCount})
            </MenuItem>
            <Divider />
            <MenuItem
              onClick={() => {
                setAnchorEl(null);
                logout();
                navigate("/login");
              }}
              sx={{ color: "error.main" }}
            >
              Sign out
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      <Box component="nav" sx={{ width: { md: DRAWER_WIDTH }, flexShrink: { md: 0 } }}>
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: "block", md: "none" },
            "& .MuiDrawer-paper": { width: DRAWER_WIDTH },
          }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          open
          sx={{
            display: { xs: "none", md: "block" },
            "& .MuiDrawer-paper": { width: DRAWER_WIDTH, boxSizing: "border-box" },
          }}
        >
          {drawer}
        </Drawer>
      </Box>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
          minHeight: "100vh",
        }}
      >
        <Toolbar />
        <Box sx={{ p: { xs: 2, md: 3 }, maxWidth: 1400, mx: "auto" }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}
