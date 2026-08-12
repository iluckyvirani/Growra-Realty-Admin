import { useEffect, useMemo, useState } from "react";
import { Link as RouterLink, useNavigate, useParams } from "react-router-dom";
import {
  Avatar,
  Box,
  Button,
  Card,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";
import { useAdminData } from "../context/AdminDataContext";
import type { StaffMember } from "../context/AdminDataContext";
import { useAuth } from "../context/AuthContext";
import { PageHeader } from "../components/PageHeader";
import { StatusChip } from "../components/SectionCard";
import { LoginHistoryPanel, formatLoginAt } from "../components/LoginHistoryPanel";
import { adminPropertiesApi } from "../lib/admin-properties-api";

export function StaffDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { session } = useAuth();
  const { getStaffById, getStaffPropertyAssignments, inquiriesList, getVisitsForStaff, getTicketsForStaff } =
    useAdminData();
  const fromList = getStaffById(id || "");
  const [fetched, setFetched] = useState<StaffMember | null>(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    if (!id || !session?.token) return;
    let cancelled = false;
    setLoadError(false);
    adminPropertiesApi
      .staff(session.token)
      .then((res) => {
        if (cancelled) return;
        const match = res.data.find((s) => s.id === id);
        if (match) setFetched(match);
        else if (!fromList) setLoadError(true);
      })
      .catch(() => {
        if (!cancelled && !fromList) setLoadError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [id, session?.token, fromList]);

  const staff = fetched ?? fromList;

  const assignments = useMemo(
    () => (staff ? getStaffPropertyAssignments(staff.id) : []),
    [staff, getStaffPropertyAssignments],
  );

  const visits = useMemo(
    () => (staff ? getVisitsForStaff(staff.id) : []),
    [staff, getVisitsForStaff],
  );

  const tickets = useMemo(
    () => (staff ? getTicketsForStaff(staff.id) : []),
    [staff, getTicketsForStaff],
  );

  const upcomingVisits = visits.filter(
    (v) => (v.status === "Scheduled" || v.status === "Confirmed") && v.date >= new Date().toISOString().slice(0, 10),
  );

  const inquiryLogs = useMemo(() => {
    if (!staff) return [];
    return inquiriesList
      .filter(
        (i) =>
          i.assignedStaffId === staff.id ||
          (i.logs ?? []).some((l) => l.text.includes(staff.name)),
      )
      .flatMap((inq) =>
        (inq.logs ?? [])
          .filter((l) => l.author.includes(staff.name) || l.text.includes(staff.name))
          .map((l) => ({ inquiry: inq, log: l })),
      );
  }, [staff, inquiriesList]);

  if (!staff) {
    return (
      <Box>
        <Typography variant="h5">{loadError ? "Staff not found" : "Loading staff…"}</Typography>
        <Button sx={{ mt: 2 }} startIcon={<ArrowBackIcon />} onClick={() => navigate("/staff")}>
          Back to staff
        </Button>
      </Box>
    );
  }

  const inProgress = assignments.filter((a) => a.log.status === "In Progress").length;
  const completed = assignments.filter((a) => a.log.status === "Completed").length;

  return (
    <Box>
      <Button startIcon={<ArrowBackIcon />} onClick={() => navigate("/staff")} sx={{ mb: 1.5 }}>
        Back to staff
      </Button>

      <PageHeader
        title={staff.name}
        subtitle={`${staff.role} · ${staff.department}`}
        action={<StatusChip label={staff.status} />}
      />

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "280px 1fr" },
          gap: 2,
          mb: 2,
        }}
      >
        <Card sx={{ p: 2.5 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 2 }}>
            <Avatar sx={{ width: 56, height: 56, bgcolor: "primary.main", fontWeight: 700 }}>
              {staff.name
                .split(" ")
                .map((n) => n[0])
                .join("")
                .slice(0, 2)}
            </Avatar>
            <Box>
              <Typography variant="subtitle1">{staff.name}</Typography>
              <Typography variant="caption" color="text.secondary">
                {staff.id}
              </Typography>
            </Box>
          </Box>
          <Stack spacing={1}>
            <Typography variant="body2" sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <EmailIcon fontSize="small" /> {staff.email}
            </Typography>
            <Typography variant="body2" sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <PhoneIcon fontSize="small" /> {staff.phone}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Last login: <strong>{formatLoginAt(staff.lastLoginAt)}</strong>
            </Typography>
          </Stack>
          <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1.5, mt: 2.5 }}>
            <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: "background.default", border: "1px solid", borderColor: "divider" }}>
              <Typography variant="caption" color="text.secondary">
                In progress
              </Typography>
              <Typography variant="h5">{inProgress}</Typography>
            </Box>
            <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: "background.default", border: "1px solid", borderColor: "divider" }}>
              <Typography variant="caption" color="text.secondary">
                Completed
              </Typography>
              <Typography variant="h5">{completed}</Typography>
            </Box>
          </Box>
        </Card>

        <Card sx={{ p: 2.5 }}>
          <Typography variant="h6" gutterBottom>
            Property assignment log
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Every property assigned to this staff — when assigned, status, and when work was completed.
          </Typography>
          {assignments.length === 0 ? (
            <Typography variant="body2" color="text.secondary">
              No property assignments yet.
            </Typography>
          ) : (
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Property</TableCell>
                    <TableCell>Assigned at</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Completed</TableCell>
                    <TableCell>Note</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {assignments.map(({ property, log }) => (
                    <TableRow key={log.id} hover>
                      <TableCell>
                        <Typography
                          variant="body2"
                          component={RouterLink}
                          to={`/properties/${property.id}`}
                          sx={{ color: "primary.dark", fontWeight: 600, textDecoration: "none" }}
                        >
                          {property.title}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                          {property.city} · {property.availability}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="caption">{log.assignedAt}</Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                          by {log.assignedBy}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <StatusChip label={log.status} />
                      </TableCell>
                      <TableCell>
                        <Typography variant="caption">{log.completedAt || "—"}</Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="caption" color="text.secondary">
                          {log.note || "—"}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Card>
      </Box>

      <LoginHistoryPanel userId={staff.id} />

      <Card sx={{ p: 2.5, mb: 2 }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1 }}>
          <Typography variant="h6">Diary — visits & meetings</Typography>
          <Button size="small" onClick={() => navigate("/diary")}>
            Open diary
          </Button>
        </Box>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Upcoming: {upcomingVisits.length} · Total logged: {visits.length}
        </Typography>
        {visits.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            No visits assigned to this staff yet.
          </Typography>
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>When</TableCell>
                  <TableCell>Title</TableCell>
                  <TableCell>Customer</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {visits.slice(0, 12).map((v) => (
                  <TableRow key={v.id} hover>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>
                        {v.date} · {v.time}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {v.title}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {v.propertyTitle || v.locationLabel}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{v.customerName}</Typography>
                    </TableCell>
                    <TableCell>
                      <StatusChip label={v.type} />
                    </TableCell>
                    <TableCell>
                      <StatusChip label={v.status} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Card>

      <Card sx={{ p: 2.5, mb: 2 }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1 }}>
          <Typography variant="h6">Assigned tickets</Typography>
          <Button size="small" component={RouterLink} to="/tickets">
            View all tickets
          </Button>
        </Box>
        {tickets.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            No tickets assigned to this staff yet.
          </Typography>
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Ticket</TableCell>
                  <TableCell>From</TableCell>
                  <TableCell>Priority</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {tickets.map((t) => (
                  <TableRow key={t.id} hover>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>
                        {t.subject}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {t.id} · {t.category}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{t.submitterName}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {t.submitterRole}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <StatusChip label={t.priority} />
                    </TableCell>
                    <TableCell>
                      <StatusChip label={t.status} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Card>

      <Card sx={{ p: 2.5 }}>
        <Typography variant="h6" gutterBottom>
          Inquiry activity involving this staff
        </Typography>
        {inquiryLogs.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            No inquiry log entries for this staff yet.
          </Typography>
        ) : (
          <Stack spacing={1.25}>
            {inquiryLogs.slice(0, 20).map(({ inquiry, log }, idx) => (
              <Box
                key={`${inquiry.id}-${idx}`}
                sx={{
                  p: 1.5,
                  borderRadius: 2,
                  border: "1px solid",
                  borderColor: "divider",
                  bgcolor: "background.default",
                }}
              >
                <Box sx={{ display: "flex", justifyContent: "space-between", gap: 1 }}>
                  <Typography variant="subtitle2">{inquiry.customerName}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {log.date}
                  </Typography>
                </Box>
                <Typography variant="caption" color="text.secondary">
                  {inquiry.propertyTitle} · {inquiry.status}
                </Typography>
                <Typography variant="body2" sx={{ mt: 0.5 }}>
                  {log.text}
                </Typography>
              </Box>
            ))}
          </Stack>
        )}
      </Card>
    </Box>
  );
}
