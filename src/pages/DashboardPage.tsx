import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import HourglassEmptyIcon from "@mui/icons-material/HourglassEmpty";
import MarkEmailUnreadIcon from "@mui/icons-material/MarkEmailUnread";
import BadgeIcon from "@mui/icons-material/Badge";
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import AssignmentIndIcon from "@mui/icons-material/AssignmentInd";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import SupportAgentOutlinedIcon from "@mui/icons-material/SupportAgentOutlined";
import VpnKeyOutlinedIcon from "@mui/icons-material/VpnKeyOutlined";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import PeopleOutlinedIcon from "@mui/icons-material/PeopleOutlined";
import EventAvailableOutlinedIcon from "@mui/icons-material/EventAvailableOutlined";
import ConfirmationNumberOutlinedIcon from "@mui/icons-material/ConfirmationNumberOutlined";
import HomeWorkOutlinedIcon from "@mui/icons-material/HomeWorkOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import { useAdminData } from "../context/AdminDataContext";
import type { PropertyInquiry, PropertyItem } from "../context/AdminDataContext";
import { useAuth } from "../context/AuthContext";
import { PageHeader, EmptyState } from "../components/PageHeader";
import { StatCard } from "../components/StatCard";
import { SectionCard, StatusChip } from "../components/SectionCard";

const GOLD = "#C89B3C";
const CHARCOAL = "#1B1B1B";
const GREEN = "#15803D";
const RED = "#DC2626";
const AMBER = "#D97706";
const BLUE = "#2563EB";
const PURPLE = "#7C3AED";
const TEAL = "#0891B2";

const PIE_COLORS = ["#15803D", "#D97706", "#2563EB", "#6B7280", "#DC2626"];

function StaffDashboard() {
  const navigate = useNavigate();
  const { session } = useAuth();
  const {
    getStaffScopedProperties,
    getStaffScopedInquiries,
    getStaffScopedTickets,
    getVisitsForStaff,
  } = useAdminData();

  const staffId = session?.staffId || "";
  const myProperties = useMemo(
    () => (staffId ? getStaffScopedProperties(staffId) : []),
    [staffId, getStaffScopedProperties],
  );
  const myInquiries = useMemo(
    () => (staffId ? getStaffScopedInquiries(staffId) : []),
    [staffId, getStaffScopedInquiries],
  );
  const myTickets = useMemo(
    () => (staffId ? getStaffScopedTickets(staffId) : []),
    [staffId, getStaffScopedTickets],
  );
  const myVisits = useMemo(
    () => (staffId ? getVisitsForStaff(staffId) : []),
    [staffId, getVisitsForStaff],
  );

  const pendingVerify = myProperties.filter((p) => p.availability === "Pending Verification");
  const openInquiries = myInquiries.filter(
    (i) => i.status !== "Closed Won" && i.status !== "Closed Lost",
  );
  const today = new Date().toISOString().slice(0, 10);
  const upcomingVisits = myVisits.filter(
    (v) => v.date >= today && (v.status === "Scheduled" || v.status === "Confirmed"),
  );
  const openTickets = myTickets.filter((t) => t.status === "Open" || t.status === "In Progress");

  return (
    <Box>
      <PageHeader
        title="My work"
        subtitle={`Hi ${session?.name?.split(" ")[0] || "there"} — only your assigned properties, leads, visits, and tickets.`}
        action={
          <Button variant="contained" endIcon={<ArrowForwardIcon />} onClick={() => navigate("/properties")}>
            My properties
          </Button>
        }
      />

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", md: "repeat(4, 1fr)" },
          gap: 2,
          mb: 2.5,
        }}
      >
        <StatCard
          label="To verify"
          value={pendingVerify.length}
          hint="Assigned pending listings"
          icon={<HourglassEmptyIcon />}
          color={AMBER}
          onClick={() => navigate("/properties")}
        />
        <StatCard
          label="Open leads"
          value={openInquiries.length}
          hint="Assigned to you"
          icon={<MarkEmailUnreadIcon />}
          color={BLUE}
          onClick={() => navigate("/inquiries")}
        />
        <StatCard
          label="Upcoming visits"
          value={upcomingVisits.length}
          hint="Scheduled / confirmed"
          icon={<EventAvailableOutlinedIcon />}
          color={TEAL}
          onClick={() => navigate("/diary")}
        />
        <StatCard
          label="Open tickets"
          value={openTickets.length}
          hint="Support work"
          icon={<ConfirmationNumberOutlinedIcon />}
          color={PURPLE}
          onClick={() => navigate("/tickets")}
        />
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr 1fr", md: "repeat(4, 1fr)" },
          gap: 1.5,
          mb: 2.5,
        }}
      >
        {[
          { label: "Properties", path: "/properties", icon: <HomeWorkOutlinedIcon /> },
          { label: "Inquiries", path: "/inquiries", icon: <MarkEmailUnreadIcon /> },
          { label: "Diary", path: "/diary", icon: <EventAvailableOutlinedIcon /> },
          { label: "Tickets", path: "/tickets", icon: <ConfirmationNumberOutlinedIcon /> },
        ].map((item) => (
          <Button
            key={item.path}
            variant="outlined"
            startIcon={item.icon}
            onClick={() => navigate(item.path)}
            sx={{ justifyContent: "flex-start", py: 1.5, px: 2, fontWeight: 700 }}
          >
            {item.label}
          </Button>
        ))}
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "1.2fr 1fr" },
          gap: 2,
          mb: 2,
        }}
      >
        <SectionCard
          title="Properties to verify"
          subtitle="Listings assigned to you awaiting verification"
          action={
            <Button size="small" onClick={() => navigate("/properties")}>
              View all
            </Button>
          }
        >
          {pendingVerify.length === 0 ? (
            <EmptyState
              title="Nothing pending"
              description="No assigned listings waiting for verification."
            />
          ) : (
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Property</TableCell>
                    <TableCell>Submitter</TableCell>
                    <TableCell>Price</TableCell>
                    <TableCell align="right">Open</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {pendingVerify.slice(0, 6).map((prop) => (
                    <TableRow key={prop.id} hover>
                      <TableCell>
                        <Typography variant="subtitle2">{prop.title}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {prop.category} · {prop.city}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {prop.submitterName}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {prop.submitterType}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="subtitle2" color="primary.dark">
                          {prop.formattedPrice}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Button
                          size="small"
                          startIcon={<VisibilityOutlinedIcon />}
                          onClick={() => navigate(`/properties/${prop.id}`)}
                        >
                          Details
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </SectionCard>

        <SectionCard
          title="My leads"
          subtitle="Inquiries assigned to you"
          action={
            <Button size="small" onClick={() => navigate("/inquiries")}>
              View all
            </Button>
          }
        >
          {openInquiries.length === 0 ? (
            <EmptyState title="No open leads" description="Assigned inquiries will show here." />
          ) : (
            <Stack spacing={1.25}>
              {openInquiries.slice(0, 5).map((inq) => (
                <Box
                  key={inq.id}
                  sx={{
                    p: 1.5,
                    borderRadius: 1,
                    border: "1px solid",
                    borderColor: "divider",
                    bgcolor: "background.default",
                    cursor: "pointer",
                    "&:hover": { borderColor: "primary.light" },
                  }}
                  onClick={() => navigate("/inquiries")}
                >
                  <Box sx={{ display: "flex", justifyContent: "space-between", gap: 1, mb: 0.5 }}>
                    <Typography variant="subtitle2" noWrap>
                      {inq.customerName}
                    </Typography>
                    <StatusChip label={inq.status} />
                  </Box>
                  <Typography variant="caption" color="text.secondary" noWrap sx={{ display: "block" }}>
                    {inq.propertyTitle}
                  </Typography>
                </Box>
              ))}
            </Stack>
          )}
        </SectionCard>
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "1fr 1fr" },
          gap: 2,
        }}
      >
        <SectionCard
          title="Upcoming visits"
          subtitle="Your diary schedule"
          action={
            <Button size="small" onClick={() => navigate("/diary")}>
              Diary
            </Button>
          }
        >
          {upcomingVisits.length === 0 ? (
            <EmptyState title="No upcoming visits" description="Scheduled visits will appear here." />
          ) : (
            <Stack spacing={1.25}>
              {upcomingVisits.slice(0, 5).map((v) => (
                <Box
                  key={v.id}
                  sx={{
                    p: 1.5,
                    borderRadius: 1,
                    border: "1px solid",
                    borderColor: "divider",
                    bgcolor: "background.default",
                  }}
                >
                  <Box sx={{ display: "flex", justifyContent: "space-between", gap: 1 }}>
                    <Typography variant="subtitle2">{v.customerName || v.propertyTitle}</Typography>
                    <StatusChip label={v.status} />
                  </Box>
                  <Typography variant="caption" color="text.secondary">
                    {v.date} · {v.time || "—"} · {v.propertyTitle}
                  </Typography>
                </Box>
              ))}
            </Stack>
          )}
        </SectionCard>

        <SectionCard
          title="My tickets"
          subtitle="Support tickets assigned to you"
          action={
            <Button size="small" onClick={() => navigate("/tickets")}>
              Tickets
            </Button>
          }
        >
          {openTickets.length === 0 ? (
            <EmptyState title="No open tickets" description="Assigned tickets will appear here." />
          ) : (
            <Stack spacing={1.25}>
              {openTickets.slice(0, 5).map((t) => (
                <Box
                  key={t.id}
                  sx={{
                    p: 1.5,
                    borderRadius: 1,
                    border: "1px solid",
                    borderColor: "divider",
                    bgcolor: "background.default",
                    cursor: "pointer",
                    "&:hover": { borderColor: "primary.light" },
                  }}
                  onClick={() => navigate("/tickets")}
                >
                  <Box sx={{ display: "flex", justifyContent: "space-between", gap: 1 }}>
                    <Typography variant="subtitle2" noWrap>
                      {t.subject}
                    </Typography>
                    <StatusChip label={t.status} />
                  </Box>
                  <Typography variant="caption" color="text.secondary">
                    {t.submitterName} · {t.priority}
                  </Typography>
                </Box>
              ))}
            </Stack>
          )}
        </SectionCard>
      </Box>
    </Box>
  );
}

function AdminDashboard() {
  const navigate = useNavigate();
  const {
    propertiesList,
    inquiriesList,
    staffList,
    agentsList,
    ownersList,
    usersList,
    approveProperty,
    assignPropertyToStaff,
    assignInquiryToStaff,
  } = useAdminData();

  const pendingProperties = propertiesList.filter((p) => p.availability === "Pending Verification");
  const liveCount = propertiesList.filter((p) => p.availability === "Live").length;
  const rejectedCount = propertiesList.filter((p) => p.availability === "Rejected").length;
  const reservedCount = propertiesList.filter((p) => p.availability === "Reserved").length;
  const soldCount = propertiesList.filter((p) => p.availability === "Sold").length;
  const unassignedInquiries = inquiriesList.filter((i) => !i.assignedStaffId);
  const openInquiries = inquiriesList.filter(
    (i) => i.status !== "Closed Won" && i.status !== "Closed Lost",
  ).length;
  const wonInquiries = inquiriesList.filter((i) => i.status === "Closed Won").length;
  const activeStaffCount = staffList.filter((s) => s.status === "Active").length;
  const activeAgents = agentsList.filter((a) => a.status === "Active Agent").length;

  const propertyStatusChart = useMemo(
    () => [
      { name: "Live", value: liveCount },
      { name: "Pending", value: pendingProperties.length },
      { name: "Reserved", value: reservedCount },
      { name: "Sold", value: soldCount },
      { name: "Rejected", value: rejectedCount },
    ],
    [liveCount, pendingProperties.length, reservedCount, soldCount, rejectedCount],
  );

  const inquiryPipelineChart = useMemo(() => {
    const statuses: PropertyInquiry["status"][] = [
      "New Lead",
      "Assigned to Staff",
      "In Discussion",
      "Site Visit Scheduled",
      "Closed Won",
      "Closed Lost",
    ];
    return statuses.map((status) => ({
      name: status.replace("Assigned to Staff", "Assigned").replace("Site Visit Scheduled", "Site Visit"),
      count: inquiriesList.filter((i) => i.status === status).length,
    }));
  }, [inquiriesList]);

  const weeklyActivityChart = useMemo(() => {
    const baseListings = Math.max(liveCount, 1);
    const baseLeads = Math.max(inquiriesList.length, 1);
    return [
      { day: "Mon", listings: baseListings + 1, inquiries: baseLeads + 2, approvals: 1 },
      { day: "Tue", listings: baseListings + 2, inquiries: baseLeads + 1, approvals: 2 },
      { day: "Wed", listings: baseListings + 1, inquiries: baseLeads + 4, approvals: 1 },
      { day: "Thu", listings: baseListings + 3, inquiries: baseLeads + 3, approvals: 3 },
      { day: "Fri", listings: baseListings + 2, inquiries: baseLeads + 5, approvals: 2 },
      { day: "Sat", listings: baseListings, inquiries: baseLeads + 2, approvals: 1 },
      { day: "Sun", listings: baseListings + 1, inquiries: baseLeads + 1, approvals: pendingProperties.length },
    ];
  }, [liveCount, inquiriesList.length, pendingProperties.length]);

  const staffWorkloadChart = useMemo(
    () =>
      staffList
        .filter((s) => s.status === "Active")
        .map((s) => ({
          name: s.name.split(" ")[0],
          properties: s.activePropertiesAssigned,
          inquiries: s.activeInquiriesAssigned,
        })),
    [staffList],
  );

  const submitterBreakdown = useMemo(() => {
    const types = ["Dealer", "Agent", "Owner", "Admin"] as const;
    return types.map((type) => ({
      name: type,
      count: propertiesList.filter((p) => p.submitterType === type).length,
    }));
  }, [propertiesList]);

  const [selectedProperty, setSelectedProperty] = useState<PropertyItem | null>(null);
  const [propertyStaffId, setPropertyStaffId] = useState("");
  const [propAssignOpen, setPropAssignOpen] = useState(false);
  const [selectedInquiry, setSelectedInquiry] = useState<PropertyInquiry | null>(null);
  const [inquiryStaffId, setInquiryStaffId] = useState("");
  const [inqAssignOpen, setInqAssignOpen] = useState(false);

  const chartTooltip = {
    contentStyle: {
      borderRadius: 10,
      border: "1px solid #E6E1D8",
      boxShadow: "0 8px 24px rgba(27,27,27,0.08)",
      fontSize: 12,
    },
  };

  return (
    <Box>
      <PageHeader
        title="Dashboard"
        subtitle="Approve listings before they go live, and route every website inquiry to your team — never directly to agents or owners."
        action={
          <Button variant="contained" endIcon={<ArrowForwardIcon />} onClick={() => navigate("/properties")}>
            Review properties
          </Button>
        }
      />

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", md: "repeat(4, 1fr)" },
          gap: 2,
          mb: 2.5,
        }}
      >
        <StatCard
          label="Pending approvals"
          value={pendingProperties.length}
          hint="Must verify before live"
          icon={<HourglassEmptyIcon />}
          color={AMBER}
          onClick={() => navigate("/properties")}
        />
        <StatCard
          label="Unassigned inquiries"
          value={unassignedInquiries.length}
          hint="Admin inbox first"
          icon={<MarkEmailUnreadIcon />}
          color={RED}
          onClick={() => navigate("/inquiries")}
        />
        <StatCard
          label="Live listings"
          value={liveCount}
          hint="Published on website"
          icon={<CheckCircleOutlinedIcon />}
          color={GREEN}
          onClick={() => navigate("/properties")}
        />
        <StatCard
          label="Open inquiries"
          value={openInquiries}
          hint={`${wonInquiries} closed won`}
          icon={<TrendingUpIcon />}
          color={BLUE}
          onClick={() => navigate("/inquiries")}
        />
        <StatCard
          label="Active staff"
          value={activeStaffCount}
          hint="Ready for assign"
          icon={<BadgeIcon />}
          color={GREEN}
          onClick={() => navigate("/staff")}
        />
        <StatCard
          label="Users"
          value={usersList.length}
          hint="Website buyers / end users"
          icon={<PeopleOutlinedIcon />}
          color={BLUE}
          onClick={() => navigate("/users")}
        />
        <StatCard
          label="Owners & agents"
          value={ownersList.length + agentsList.length}
          hint={`${ownersList.length} owners · ${activeAgents} active agents`}
          icon={<SupportAgentOutlinedIcon />}
          color={PURPLE}
          onClick={() => navigate("/owners-agents")}
        />
        <StatCard
          label="Rejected listings"
          value={rejectedCount}
          hint="Needs resubmit / changes"
          icon={<CancelOutlinedIcon />}
          color={RED}
          onClick={() => navigate("/properties")}
        />
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "1.4fr 1fr 1fr" },
          gap: 2,
          mb: 2.5,
        }}
      >
        <SectionCard title="Weekly activity" subtitle="Listings, inquiries & approvals this week">
          <Box sx={{ width: "100%", height: 260 }}>
            <ResponsiveContainer>
              <AreaChart data={weeklyActivityChart} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="fillListings" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={GOLD} stopOpacity={0.35} />
                    <stop offset="95%" stopColor={GOLD} stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="fillInquiries" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={BLUE} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={BLUE} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6E1D8" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: "#6B7280" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: "#6B7280" }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip {...chartTooltip} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Area
                  type="monotone"
                  dataKey="listings"
                  name="Listings"
                  stroke={GOLD}
                  fill="url(#fillListings)"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="inquiries"
                  name="Inquiries"
                  stroke={BLUE}
                  fill="url(#fillInquiries)"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="approvals"
                  name="Approvals"
                  stroke={GREEN}
                  fill="transparent"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </Box>
        </SectionCard>

        <SectionCard title="Property status" subtitle="Live vs pending vs rejected">
          <Box sx={{ width: "100%", height: 260, position: "relative" }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={propertyStatusChart}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="48%"
                  innerRadius={58}
                  outerRadius={88}
                  paddingAngle={3}
                  stroke="#fff"
                  strokeWidth={2}
                >
                  {propertyStatusChart.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip {...chartTooltip} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
            <Box
              sx={{
                position: "absolute",
                inset: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                pointerEvents: "none",
                pb: 3,
              }}
            >
              <Box sx={{ textAlign: "center" }}>
                <Typography variant="h5" sx={{ fontWeight: 800, lineHeight: 1 }}>
                  {propertiesList.length}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Total
                </Typography>
              </Box>
            </Box>
          </Box>
        </SectionCard>

        <SectionCard title="Inquiry pipeline" subtitle="Leads by current status">
          <Box sx={{ width: "100%", height: 260 }}>
            <ResponsiveContainer>
              <BarChart data={inquiryPipelineChart} margin={{ top: 8, right: 4, left: -20, bottom: 40 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6E1D8" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 10, fill: "#6B7280" }}
                  axisLine={false}
                  tickLine={false}
                  interval={0}
                  angle={-25}
                  textAnchor="end"
                  height={50}
                />
                <YAxis tick={{ fontSize: 12, fill: "#6B7280" }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip {...chartTooltip} />
                <Bar dataKey="count" name="Leads" radius={[6, 6, 0, 0]} barSize={22}>
                  {inquiryPipelineChart.map((_, i) => (
                    <Cell key={i} fill={[BLUE, GOLD, PURPLE, TEAL, GREEN, "#9CA3AF"][i % 6]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Box>
        </SectionCard>
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
          gap: 2,
          mb: 2.5,
        }}
      >
        <SectionCard title="Staff workload" subtitle="Assigned properties vs inquiries per active staff">
          <Box sx={{ width: "100%", height: 240 }}>
            <ResponsiveContainer>
              <BarChart data={staffWorkloadChart} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6E1D8" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#6B7280" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: "#6B7280" }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip {...chartTooltip} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="properties" name="Properties" fill={GOLD} radius={[4, 4, 0, 0]} barSize={16} />
                <Bar dataKey="inquiries" name="Inquiries" fill={CHARCOAL} radius={[4, 4, 0, 0]} barSize={16} />
              </BarChart>
            </ResponsiveContainer>
          </Box>
        </SectionCard>

        <SectionCard title="Listings by submitter" subtitle="Who is sending properties into the queue">
          <Box sx={{ width: "100%", height: 240 }}>
            <ResponsiveContainer>
              <BarChart layout="vertical" data={submitterBreakdown} margin={{ top: 8, right: 16, left: 8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6E1D8" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 12, fill: "#6B7280" }} axisLine={false} tickLine={false} allowDecimals={false} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={64}
                  tick={{ fontSize: 12, fill: "#6B7280" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip {...chartTooltip} />
                <Bar dataKey="count" name="Listings" radius={[0, 6, 6, 0]} barSize={18}>
                  {submitterBreakdown.map((_, i) => (
                    <Cell key={i} fill={[GOLD, PURPLE, TEAL, GREEN][i % 4]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Box>
        </SectionCard>
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr 1fr", md: "repeat(4, 1fr)" },
          gap: 2,
          mb: 2.5,
        }}
      >
        {[
          { label: "Users", value: usersList.length, path: "/users", icon: <PeopleOutlinedIcon />, color: BLUE },
          { label: "Owners", value: ownersList.length, path: "/owners-agents", icon: <VpnKeyOutlinedIcon />, color: TEAL },
          { label: "Agents", value: agentsList.length, path: "/owners-agents", icon: <SupportAgentOutlinedIcon />, color: PURPLE },
          { label: "Staff", value: activeStaffCount, path: "/staff", icon: <BadgeIcon />, color: GOLD },
        ].map((item) => (
          <Box
            key={item.label}
            onClick={() => navigate(item.path)}
            sx={{
              p: 2,
              borderRadius: 3,
              border: "1px solid",
              borderColor: "divider",
              bgcolor: "background.paper",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              transition: "border-color 0.2s, box-shadow 0.2s",
              "&:hover": { borderColor: item.color, boxShadow: 2 },
            }}
          >
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: 2,
                display: "grid",
                placeItems: "center",
                bgcolor: `${item.color}18`,
                color: item.color,
              }}
            >
              {item.icon}
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                {item.label}
              </Typography>
              <Typography variant="h6" sx={{ lineHeight: 1.2 }}>
                {item.value}
              </Typography>
            </Box>
          </Box>
        ))}
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "1.4fr 1fr" },
          gap: 2,
          alignItems: "stretch",
        }}
      >
        <SectionCard
          title="Property approval queue"
          subtitle="Agent and owner submissions wait here until you approve, reject, or assign a staff verifier."
          action={
            <Button size="small" onClick={() => navigate("/properties")}>
              View all
            </Button>
          }
        >
          {pendingProperties.length === 0 ? (
            <EmptyState
              title="Queue is clear"
              description="No properties waiting for approval. New agent or owner submissions will appear here."
            />
          ) : (
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Property</TableCell>
                    <TableCell>Submitted by</TableCell>
                    <TableCell>Price</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {pendingProperties.slice(0, 6).map((prop) => (
                    <TableRow key={prop.id} hover>
                      <TableCell>
                        <Typography variant="subtitle2">{prop.title}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {prop.type} · {prop.city}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <StatusChip label={prop.submitterType} />
                        <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.5 }}>
                          {prop.submitterName}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="subtitle2" color="primary.dark">
                          {prop.formattedPrice}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Stack direction="row" spacing={1} sx={{ justifyContent: "flex-end" }}>
                          <Button
                            size="small"
                            variant="contained"
                            color="success"
                            startIcon={<CheckCircleOutlinedIcon />}
                            onClick={() => approveProperty(prop.id, "Quick approved from dashboard")}
                          >
                            Approve
                          </Button>
                          <Button
                            size="small"
                            variant="outlined"
                            startIcon={<AssignmentIndIcon />}
                            onClick={() => {
                              setSelectedProperty(prop);
                              setPropertyStaffId(prop.assignedStaffId || "");
                              setPropAssignOpen(true);
                            }}
                          >
                            Assign
                          </Button>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </SectionCard>

        <SectionCard
          title="Inquiry inbox"
          subtitle="All website inquiries land with admin first. Assign staff to follow up."
          action={
            <Button size="small" onClick={() => navigate("/inquiries")}>
              View all
            </Button>
          }
        >
          {unassignedInquiries.length === 0 ? (
            <EmptyState title="No unassigned leads" description="Every inquiry is routed to a staff member." />
          ) : (
            <Stack spacing={1.5}>
              {unassignedInquiries.slice(0, 5).map((inq) => (
                <Box
                  key={inq.id}
                  sx={{
                    p: 1.75,
                    borderRadius: 2,
                    bgcolor: "background.default",
                    border: "1px solid",
                    borderColor: "divider",
                  }}
                >
                  <Box sx={{ display: "flex", justifyContent: "space-between", gap: 1, mb: 0.75 }}>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography variant="subtitle2" noWrap>
                        {inq.customerName}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" noWrap sx={{ display: "block" }}>
                        {inq.propertyTitle}
                      </Typography>
                    </Box>
                    <StatusChip label={inq.priority} />
                  </Box>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{
                      mb: 1.25,
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                    }}
                  >
                    {inq.customerMessage}
                  </Typography>
                  <Button
                    fullWidth
                    size="small"
                    variant="contained"
                    startIcon={<AssignmentIndIcon />}
                    onClick={() => {
                      setSelectedInquiry(inq);
                      setInquiryStaffId("");
                      setInqAssignOpen(true);
                    }}
                  >
                    Assign to staff
                  </Button>
                </Box>
              ))}
            </Stack>
          )}
        </SectionCard>
      </Box>

      <Dialog open={propAssignOpen} onClose={() => setPropAssignOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Assign property verifier</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Assign <strong>{selectedProperty?.title}</strong> to a staff member for verification.
          </Typography>
          <FormControl fullWidth>
            <InputLabel>Staff member</InputLabel>
            <Select value={propertyStaffId} label="Staff member" onChange={(e) => setPropertyStaffId(e.target.value)}>
              {staffList
                .filter((s) => s.status === "Active")
                .map((staff) => (
                  <MenuItem key={staff.id} value={staff.id}>
                    {staff.name} · {staff.role}
                  </MenuItem>
                ))}
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setPropAssignOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            disabled={!propertyStaffId}
            onClick={() => {
              if (selectedProperty && propertyStaffId) {
                assignPropertyToStaff(selectedProperty.id, propertyStaffId);
                setPropAssignOpen(false);
                setSelectedProperty(null);
                setPropertyStaffId("");
              }
            }}
          >
            Assign
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={inqAssignOpen} onClose={() => setInqAssignOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Assign inquiry</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Route lead from <strong>{selectedInquiry?.customerName}</strong> to staff.
          </Typography>
          <FormControl fullWidth>
            <InputLabel>Staff member</InputLabel>
            <Select value={inquiryStaffId} label="Staff member" onChange={(e) => setInquiryStaffId(e.target.value)}>
              {staffList
                .filter((s) => s.status === "Active")
                .map((staff) => (
                  <MenuItem key={staff.id} value={staff.id}>
                    {staff.name} · {staff.department}
                  </MenuItem>
                ))}
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setInqAssignOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            disabled={!inquiryStaffId}
            onClick={() => {
              if (selectedInquiry && inquiryStaffId) {
                assignInquiryToStaff(selectedInquiry.id, inquiryStaffId);
                setInqAssignOpen(false);
                setSelectedInquiry(null);
                setInquiryStaffId("");
              }
            }}
          >
            Assign lead
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export function DashboardPage() {
  const { isStaff } = useAuth();
  return isStaff ? <StaffDashboard /> : <AdminDashboard />;
}
