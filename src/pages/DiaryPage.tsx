import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Card,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EventAvailableOutlinedIcon from "@mui/icons-material/EventAvailableOutlined";
import NotificationsActiveOutlinedIcon from "@mui/icons-material/NotificationsActiveOutlined";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import { useAdminData } from "../context/AdminDataContext";
import { useAuth } from "../context/AuthContext";
import type { SiteVisit, SiteVisitStatus } from "../context/AdminDataContext";
import { PageHeader } from "../components/PageHeader";
import { StatusChip } from "../components/SectionCard";

type RangeFilter = "today" | "tomorrow" | "week" | "all";

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

function addDays(n: number) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

function inNextDays(date: string, days: number) {
  const start = todayStr();
  const end = addDays(days);
  return date >= start && date <= end;
}

function formatDisplayDate(date: string) {
  try {
    return new Date(`${date}T12:00:00`).toLocaleDateString([], {
      weekday: "short",
      day: "numeric",
      month: "short",
    });
  } catch {
    return date;
  }
}

export function DiaryPage() {
  const navigate = useNavigate();
  const { isStaff, session } = useAuth();
  const {
    visitsList,
    staffList,
    propertiesList,
    inquiriesList,
    scheduleVisit,
    updateVisitStatus,
    rescheduleVisit,
    getUpcomingVisitReminders,
    getVisitsForStaff,
  } = useAdminData();

  const baseVisits =
    isStaff && session?.staffId ? getVisitsForStaff(session.staffId) : visitsList;

  const [range, setRange] = useState<RangeFilter>("today");
  const [staffFilter, setStaffFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState<"Open" | "All" | SiteVisitStatus>("Open");

  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [outcomeOpen, setOutcomeOpen] = useState(false);
  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [activeVisit, setActiveVisit] = useState<SiteVisit | null>(null);

  const [title, setTitle] = useState("");
  const [type, setType] = useState<SiteVisit["type"]>("Site Visit");
  const [date, setDate] = useState(todayStr());
  const [time, setTime] = useState("11:00");
  const [durationMinutes, setDurationMinutes] = useState("60");
  const [locationType, setLocationType] = useState<SiteVisit["locationType"]>("Property");
  const [locationLabel, setLocationLabel] = useState("");
  const [propertyId, setPropertyId] = useState("");
  const [inquiryId, setInquiryId] = useState("");
  const [staffId, setStaffId] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [outcomeNote, setOutcomeNote] = useState("");
  const [outcomeStatus, setOutcomeStatus] = useState<SiteVisitStatus>("Completed");
  const [rescheduleDate, setRescheduleDate] = useState(todayStr());
  const [rescheduleTime, setRescheduleTime] = useState("11:00");
  const [rescheduleNote, setRescheduleNote] = useState("");

  const reminders = useMemo(
    () =>
      isStaff
        ? baseVisits.filter((v) => {
            const t = todayStr();
            const tm = addDays(1);
            return (
              (v.date === t || v.date === tm) &&
              (v.status === "Scheduled" || v.status === "Confirmed")
            );
          })
        : getUpcomingVisitReminders(),
    [getUpcomingVisitReminders, baseVisits, isStaff],
  );

  const filtered = useMemo(() => {
    return baseVisits
      .filter((v) => {
        if (!isStaff && staffFilter !== "All" && v.staffId !== staffFilter) return false;
        if (statusFilter === "Open") {
          if (!(v.status === "Scheduled" || v.status === "Confirmed")) return false;
        } else if (statusFilter !== "All" && v.status !== statusFilter) return false;

        if (range === "today") return v.date === todayStr();
        if (range === "tomorrow") return v.date === addDays(1);
        if (range === "week") return inNextDays(v.date, 7);
        return true;
      })
      .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
  }, [baseVisits, range, staffFilter, statusFilter, isStaff]);

  const counts = useMemo(() => {
    const open = baseVisits.filter((v) => v.status === "Scheduled" || v.status === "Confirmed");
    return {
      today: open.filter((v) => v.date === todayStr()).length,
      tomorrow: open.filter((v) => v.date === addDays(1)).length,
      week: open.filter((v) => inNextDays(v.date, 7)).length,
      reminders: reminders.length,
    };
  }, [baseVisits, reminders]);

  const resetScheduleForm = () => {
    setTitle("");
    setType("Site Visit");
    setDate(todayStr());
    setTime("11:00");
    setDurationMinutes("60");
    setLocationType("Property");
    setLocationLabel("");
    setPropertyId("");
    setInquiryId("");
    setStaffId("");
    setCustomerName("");
    setCustomerPhone("");
    setCustomerEmail("");
    setNotes("");
  };

  const handleSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    const staff = staffList.find((s) => s.id === staffId);
    if (!staff || !customerName || !date || !time) return;
    const prop = propertiesList.find((p) => p.id === propertyId);
    scheduleVisit({
      title: title || `${type} — ${customerName}`,
      type,
      date,
      time,
      durationMinutes: Number(durationMinutes) || 60,
      locationType,
      locationLabel: locationLabel || prop?.location || "TBD",
      propertyId: propertyId || undefined,
      propertyTitle: prop?.title,
      inquiryId: inquiryId || undefined,
      customerName,
      customerPhone,
      customerEmail: customerEmail || undefined,
      staffId: staff.id,
      staffName: staff.name,
      notes: notes || undefined,
      reminderHoursBefore: [24, 1],
    });
    setScheduleOpen(false);
    resetScheduleForm();
  };

  const applyInquiryPrefill = (id: string) => {
    setInquiryId(id);
    const inq = inquiriesList.find((i) => i.id === id);
    if (!inq) return;
    setCustomerName(inq.customerName);
    setCustomerPhone(inq.customerPhone);
    setCustomerEmail(inq.customerEmail);
    setPropertyId(inq.propertyId);
    setTitle(`${inq.inquiryType.includes("Visit") ? "Site Visit" : "Meeting"} — ${inq.propertyTitle}`);
    if (inq.assignedStaffId) setStaffId(inq.assignedStaffId);
    const prop = propertiesList.find((p) => p.id === inq.propertyId);
    if (prop) setLocationLabel(prop.location);
  };

  return (
    <Box>
      <PageHeader
        title="Diary"
        subtitle="Site visits, meetings, and callbacks — with reminders for today and tomorrow."
        action={
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setScheduleOpen(true)}>
            Schedule visit
          </Button>
        }
      />

      {reminders.length > 0 ? (
        <Card
          sx={{
            p: 2,
            mb: 2,
            border: "1px solid",
            borderColor: "rgba(200,155,60,0.45)",
            bgcolor: "rgba(200,155,60,0.08)",
          }}
        >
          <Stack direction="row" spacing={1} sx={{ alignItems: "center", mb: 1.25 }}>
            <NotificationsActiveOutlinedIcon sx={{ color: "primary.main" }} />
            <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
              Reminders · today & tomorrow ({reminders.length})
            </Typography>
          </Stack>
          <Stack spacing={1}>
            {reminders.map((v) => (
              <Box
                key={v.id}
                sx={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 1,
                  alignItems: "center",
                  justifyContent: "space-between",
                  p: 1.25,
                  borderRadius: "8px",
                  bgcolor: "background.paper",
                  border: "1px solid",
                  borderColor: "divider",
                }}
              >
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                    {v.time} · {formatDisplayDate(v.date)} — {v.title}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {v.customerName} · {v.staffName} · {v.locationLabel}
                  </Typography>
                </Box>
                <StatusChip label={v.status} />
              </Box>
            ))}
          </Stack>
        </Card>
      ) : null}

      <Stack direction="row" spacing={1} sx={{ mb: 2, flexWrap: "wrap", gap: 1 }}>
        {(
          [
            { id: "today" as const, label: `Today (${counts.today})` },
            { id: "tomorrow" as const, label: `Tomorrow (${counts.tomorrow})` },
            { id: "week" as const, label: `Next 7 days (${counts.week})` },
            { id: "all" as const, label: `All (${baseVisits.length})` },
          ] as const
        ).map((t) => (
          <Chip
            key={t.id}
            label={t.label}
            onClick={() => setRange(t.id)}
            sx={{
              fontWeight: 700,
              borderRadius: "8px",
              bgcolor: range === t.id ? "primary.main" : "background.paper",
              color: range === t.id ? "#fff" : "text.primary",
              border: "1px solid",
              borderColor: range === t.id ? "primary.main" : "divider",
            }}
          />
        ))}
      </Stack>

      <Card sx={{ p: 2, mb: 2 }}>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
            gap: 1.5,
          }}
        >
          <FormControl fullWidth size="small">
            <InputLabel>Staff</InputLabel>
            <Select value={staffFilter} label="Staff" onChange={(e) => setStaffFilter(e.target.value)}>
              <MenuItem value="All">All staff</MenuItem>
              {staffList.map((s) => (
                <MenuItem key={s.id} value={s.id}>
                  {s.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl fullWidth size="small">
            <InputLabel>Status</InputLabel>
            <Select
              value={statusFilter}
              label="Status"
              onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
            >
              <MenuItem value="Open">Open (Scheduled / Confirmed)</MenuItem>
              <MenuItem value="All">All statuses</MenuItem>
              <MenuItem value="Scheduled">Scheduled</MenuItem>
              <MenuItem value="Confirmed">Confirmed</MenuItem>
              <MenuItem value="Completed">Completed</MenuItem>
              <MenuItem value="No-show">No-show</MenuItem>
              <MenuItem value="Cancelled">Cancelled</MenuItem>
            </Select>
          </FormControl>
        </Box>
      </Card>

      <Stack spacing={1.5}>
        {filtered.length === 0 ? (
          <Card sx={{ p: 4, textAlign: "center" }}>
            <EventAvailableOutlinedIcon sx={{ fontSize: 40, color: "text.secondary", mb: 1 }} />
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
              No visits in this view
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Schedule a site visit or meeting from here or from an inquiry.
            </Typography>
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => setScheduleOpen(true)}>
              Schedule visit
            </Button>
          </Card>
        ) : (
          filtered.map((v) => {
            const isToday = v.date === todayStr();
            return (
              <Card
                key={v.id}
                sx={{
                  p: 2,
                  borderLeft: "4px solid",
                  borderLeftColor: isToday ? "primary.main" : "divider",
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: { xs: "column", md: "row" },
                    gap: 2,
                    justifyContent: "space-between",
                  }}
                >
                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", gap: 0.75, mb: 0.75 }}>
                      <StatusChip label={v.type} />
                      <StatusChip label={v.status} />
                      {isToday ? (
                        <Chip label="Today" size="small" color="primary" sx={{ fontWeight: 700, height: 24 }} />
                      ) : null}
                    </Stack>
                    <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                      {v.title}
                    </Typography>
                    <Stack spacing={0.4} sx={{ mt: 0.75, color: "text.secondary" }}>
                      <Typography variant="body2" sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
                        <AccessTimeIcon sx={{ fontSize: 16, color: "primary.main" }} />
                        {formatDisplayDate(v.date)} · {v.time} · {v.durationMinutes} min
                      </Typography>
                      <Typography variant="body2" sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
                        <PlaceOutlinedIcon sx={{ fontSize: 16, color: "primary.main" }} />
                        {v.locationType}: {v.locationLabel}
                      </Typography>
                      <Typography variant="body2">
                        Buyer: <strong>{v.customerName}</strong> · {v.customerPhone}
                      </Typography>
                      <Typography variant="body2">
                        Staff:{" "}
                        <Box
                          component="span"
                          sx={{ fontWeight: 700, color: "primary.dark", cursor: "pointer" }}
                          onClick={() => navigate(`/staff/${v.staffId}`)}
                        >
                          {v.staffName}
                        </Box>
                        {v.propertyId ? (
                          <>
                            {" · "}
                            <Box
                              component="span"
                              sx={{ fontWeight: 700, color: "primary.dark", cursor: "pointer" }}
                              onClick={() => navigate(`/properties/${v.propertyId}`)}
                            >
                              {v.propertyTitle || v.propertyId}
                            </Box>
                          </>
                        ) : null}
                      </Typography>
                      {v.notes ? (
                        <Typography variant="caption" color="text.secondary">
                          Note: {v.notes}
                        </Typography>
                      ) : null}
                      {v.outcomeNote ? (
                        <Typography variant="caption" sx={{ fontWeight: 600 }}>
                          Outcome: {v.outcomeNote}
                        </Typography>
                      ) : null}
                    </Stack>
                  </Box>

                  <Stack spacing={1} sx={{ flexShrink: 0, minWidth: { md: 160 } }}>
                    {(v.status === "Scheduled" || v.status === "Confirmed") && (
                      <>
                        {v.status === "Scheduled" ? (
                          <Button
                            size="small"
                            variant="outlined"
                            onClick={() => updateVisitStatus(v.id, "Confirmed")}
                          >
                            Confirm
                          </Button>
                        ) : null}
                        <Button
                          size="small"
                          variant="contained"
                          onClick={() => {
                            setActiveVisit(v);
                            setOutcomeStatus("Completed");
                            setOutcomeNote("");
                            setOutcomeOpen(true);
                          }}
                        >
                          Complete / outcome
                        </Button>
                        <Button
                          size="small"
                          onClick={() => {
                            setActiveVisit(v);
                            setRescheduleDate(v.date);
                            setRescheduleTime(v.time);
                            setRescheduleNote("");
                            setRescheduleOpen(true);
                          }}
                        >
                          Reschedule
                        </Button>
                        <Button
                          size="small"
                          color="inherit"
                          onClick={() => updateVisitStatus(v.id, "Cancelled", "Cancelled by admin/staff")}
                        >
                          Cancel
                        </Button>
                      </>
                    )}
                  </Stack>
                </Box>
              </Card>
            );
          })
        )}
      </Stack>

      {/* Schedule dialog */}
      <Dialog open={scheduleOpen} onClose={() => setScheduleOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Schedule visit / meeting</DialogTitle>
        <Box component="form" onSubmit={handleSchedule}>
          <DialogContent sx={{ display: "grid", gap: 2 }}>
            <FormControl fullWidth>
              <InputLabel>Link inquiry (optional)</InputLabel>
              <Select
                value={inquiryId}
                label="Link inquiry (optional)"
                onChange={(e) => applyInquiryPrefill(e.target.value)}
              >
                <MenuItem value="">None</MenuItem>
                {inquiriesList.map((i) => (
                  <MenuItem key={i.id} value={i.id}>
                    {i.customerName} — {i.propertyTitle}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField label="Title" fullWidth value={title} onChange={(e) => setTitle(e.target.value)} />
            <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
              <FormControl fullWidth>
                <InputLabel>Type</InputLabel>
                <Select
                  value={type}
                  label="Type"
                  onChange={(e) => setType(e.target.value as SiteVisit["type"])}
                >
                  <MenuItem value="Site Visit">Site Visit</MenuItem>
                  <MenuItem value="Office Meeting">Office Meeting</MenuItem>
                  <MenuItem value="Video Call">Video Call</MenuItem>
                  <MenuItem value="Callback">Callback</MenuItem>
                </Select>
              </FormControl>
              <FormControl fullWidth>
                <InputLabel>Location type</InputLabel>
                <Select
                  value={locationType}
                  label="Location type"
                  onChange={(e) => setLocationType(e.target.value as SiteVisit["locationType"])}
                >
                  <MenuItem value="Property">Property</MenuItem>
                  <MenuItem value="Office">Office</MenuItem>
                  <MenuItem value="Video">Video</MenuItem>
                  <MenuItem value="Phone">Phone</MenuItem>
                </Select>
              </FormControl>
            </Box>
            <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 2 }}>
              <TextField
                label="Date"
                type="date"
                fullWidth
                value={date}
                onChange={(e) => setDate(e.target.value)}
                slotProps={{ inputLabel: { shrink: true } }}
                required
              />
              <TextField
                label="Time"
                type="time"
                fullWidth
                value={time}
                onChange={(e) => setTime(e.target.value)}
                slotProps={{ inputLabel: { shrink: true } }}
                required
              />
              <TextField
                label="Duration (min)"
                fullWidth
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(e.target.value)}
              />
            </Box>
            <TextField
              label="Location / meet link"
              fullWidth
              value={locationLabel}
              onChange={(e) => setLocationLabel(e.target.value)}
            />
            <FormControl fullWidth>
              <InputLabel>Property</InputLabel>
              <Select value={propertyId} label="Property" onChange={(e) => setPropertyId(e.target.value)}>
                <MenuItem value="">None</MenuItem>
                {propertiesList.map((p) => (
                  <MenuItem key={p.id} value={p.id}>
                    {p.title}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl fullWidth required>
              <InputLabel>Assign staff</InputLabel>
              <Select value={staffId} label="Assign staff" onChange={(e) => setStaffId(e.target.value)}>
                {staffList.map((s) => (
                  <MenuItem key={s.id} value={s.id}>
                    {s.name} — {s.department}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
              <TextField
                label="Customer name"
                required
                fullWidth
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
              <TextField
                label="Customer phone"
                fullWidth
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
              />
            </Box>
            <TextField
              label="Customer email"
              fullWidth
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
            />
            <TextField
              label="Notes"
              fullWidth
              multiline
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => setScheduleOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={!staffId || !customerName}>
              Save to diary
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* Outcome dialog */}
      <Dialog open={outcomeOpen} onClose={() => setOutcomeOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Visit outcome</DialogTitle>
        <DialogContent sx={{ display: "grid", gap: 2, pt: 1 }}>
          <FormControl fullWidth sx={{ mt: 1 }}>
            <InputLabel>Result</InputLabel>
            <Select
              value={outcomeStatus}
              label="Result"
              onChange={(e) => setOutcomeStatus(e.target.value as SiteVisitStatus)}
            >
              <MenuItem value="Completed">Completed</MenuItem>
              <MenuItem value="No-show">No-show</MenuItem>
              <MenuItem value="Cancelled">Cancelled</MenuItem>
            </Select>
          </FormControl>
          <TextField
            label="Outcome note"
            fullWidth
            multiline
            rows={3}
            value={outcomeNote}
            onChange={(e) => setOutcomeNote(e.target.value)}
            placeholder="What happened? Next step?"
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOutcomeOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={() => {
              if (!activeVisit) return;
              updateVisitStatus(activeVisit.id, outcomeStatus, outcomeNote || undefined);
              setOutcomeOpen(false);
              setActiveVisit(null);
            }}
          >
            Save outcome
          </Button>
        </DialogActions>
      </Dialog>

      {/* Reschedule dialog */}
      <Dialog open={rescheduleOpen} onClose={() => setRescheduleOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Reschedule visit</DialogTitle>
        <DialogContent sx={{ display: "grid", gap: 2, pt: 1 }}>
          <TextField
            label="New date"
            type="date"
            fullWidth
            value={rescheduleDate}
            onChange={(e) => setRescheduleDate(e.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
            sx={{ mt: 1 }}
          />
          <TextField
            label="New time"
            type="time"
            fullWidth
            value={rescheduleTime}
            onChange={(e) => setRescheduleTime(e.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
          />
          <TextField
            label="Reason / note"
            fullWidth
            value={rescheduleNote}
            onChange={(e) => setRescheduleNote(e.target.value)}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setRescheduleOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={() => {
              if (!activeVisit) return;
              rescheduleVisit(activeVisit.id, rescheduleDate, rescheduleTime, rescheduleNote || undefined);
              setRescheduleOpen(false);
              setActiveVisit(null);
            }}
          >
            Update diary
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
