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
  Divider,
  Drawer,
  FormControl,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import AssignmentIndIcon from "@mui/icons-material/AssignmentInd";
import ConfirmationNumberOutlinedIcon from "@mui/icons-material/ConfirmationNumberOutlined";
import OpenInNewOutlinedIcon from "@mui/icons-material/OpenInNewOutlined";
import AddCommentIcon from "@mui/icons-material/AddComment";
import { PageHeader } from "../components/PageHeader";
import { useAdminData } from "../context/AdminDataContext";
import { useAuth } from "../context/AuthContext";
import type { SupportTicket, TicketPriority, TicketStatus } from "../data/mockData";

const STATUS_TABS = ["All", "Open", "In Progress", "Resolved", "Closed", "Unassigned"] as const;

const PRIORITY_COLOR: Record<TicketPriority, "default" | "warning" | "error" | "success" | "info"> = {
  Low: "default",
  Medium: "warning",
  High: "error",
};

const STATUS_COLOR: Record<TicketStatus, "default" | "warning" | "error" | "success" | "info" | "primary"> =
  {
    Open: "error",
    "In Progress": "warning",
    Resolved: "success",
    Closed: "default",
  };

export function TicketsPage() {
  const navigate = useNavigate();
  const { isStaff, session } = useAuth();
  const {
    ticketsList,
    staffList,
    assignTicketToStaff,
    updateTicketStatus,
    addTicketReply,
    addTicketInternalNote,
    getStaffScopedTickets,
  } = useAdminData();

  const baseTickets =
    isStaff && session?.staffId ? getStaffScopedTickets(session.staffId) : ticketsList;

  const [tab, setTab] = useState<(typeof STATUS_TABS)[number]>("All");
  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState<string>("All");
  const [staffFilter, setStaffFilter] = useState<string>("All");

  const [selected, setSelected] = useState<SupportTicket | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [assignOpen, setAssignOpen] = useState(false);
  const [assignStaffId, setAssignStaffId] = useState("");

  const [statusOpen, setStatusOpen] = useState(false);
  const [newStatus, setNewStatus] = useState<TicketStatus>("In Progress");
  const [statusNote, setStatusNote] = useState("");

  const [replyText, setReplyText] = useState("");
  const [noteText, setNoteText] = useState("");

  const filtered = useMemo(() => {
    return baseTickets.filter((t) => {
      const matchesTab =
        tab === "All"
          ? true
          : tab === "Unassigned"
            ? !t.assignedStaffId
            : t.status === tab;
      const matchesPriority = priorityFilter === "All" || t.priority === priorityFilter;
      const matchesStaff =
        isStaff ||
        staffFilter === "All" ||
        (staffFilter === "none" ? !t.assignedStaffId : t.assignedStaffId === staffFilter);
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        t.subject.toLowerCase().includes(q) ||
        t.submitterName.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q) ||
        (t.propertyTitle?.toLowerCase().includes(q) ?? false);
      return matchesTab && matchesPriority && matchesStaff && matchesSearch;
    });
  }, [baseTickets, tab, priorityFilter, staffFilter, search, isStaff]);

  const openCounts = useMemo(
    () => ({
      open: baseTickets.filter((t) => t.status === "Open").length,
      unassigned: baseTickets.filter((t) => !t.assignedStaffId && t.status !== "Closed").length,
    }),
    [baseTickets],
  );

  const openDetail = (ticket: SupportTicket) => {
    setSelected(ticket);
    setDrawerOpen(true);
    setReplyText("");
  };

  const handleAssign = () => {
    if (!selected || !assignStaffId) return;
    assignTicketToStaff(selected.id, assignStaffId);
    setAssignOpen(false);
    setAssignStaffId("");
  };

  const handleStatus = () => {
    if (!selected) return;
    updateTicketStatus(selected.id, newStatus, statusNote.trim() || undefined);
    setStatusOpen(false);
    setStatusNote("");
  };

  const handleReply = () => {
    if (!selected || !replyText.trim()) return;
    const staffName = session?.name || selected.assignedStaffName || "Admin";
    addTicketReply(selected.id, staffName, replyText.trim(), isStaff ? "Staff" : "Admin");
    setReplyText("");
  };

  const handleNote = () => {
    if (!selected || !noteText.trim()) return;
    addTicketInternalNote(selected.id, session?.name || "Admin", noteText.trim());
    setNoteText("");
  };

  const openPartner = (ticket: SupportTicket) => {
    if (ticket.submitterRole === "Owner") {
      navigate(`/owners-agents/owner/${ticket.submitterId}`);
    } else {
      navigate(`/owners-agents/agent/${ticket.submitterId}`);
    }
  };

  // Keep drawer ticket in sync with list
  const active =
    selected && baseTickets.find((t) => t.id === selected.id)
      ? baseTickets.find((t) => t.id === selected.id)!
      : selected && ticketsList.find((t) => t.id === selected.id)
        ? ticketsList.find((t) => t.id === selected.id)!
        : selected;

  return (
    <Box>
      <PageHeader
        title={isStaff ? "My Tickets" : "Tickets"}
        subtitle={
          isStaff
            ? "Tickets assigned to you — reply, notes, and status updates."
            : "Support tickets from Owner & Agent portals. Assign staff and track resolution."
        }
        action={
          <Stack direction="row" spacing={1}>
            <Chip
              icon={<ConfirmationNumberOutlinedIcon />}
              label={`${openCounts.open} open`}
              color="error"
              size="small"
              sx={{ fontWeight: 700 }}
            />
            <Chip
              label={`${openCounts.unassigned} unassigned`}
              color="warning"
              size="small"
              variant="outlined"
              sx={{ fontWeight: 700 }}
            />
          </Stack>
        }
      />

      <Card sx={{ mb: 2, p: 2 }}>
        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={1.5}
          alignItems={{ md: "center" }}
        >
          <TextField
            size="small"
            placeholder="Search subject, partner, ticket ID…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{ flex: 1, minWidth: 200 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              ),
            }}
          />
          <FormControl size="small" sx={{ minWidth: 140 }}>
            <InputLabel>Priority</InputLabel>
            <Select
              label="Priority"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
            >
              <MenuItem value="All">All priorities</MenuItem>
              <MenuItem value="High">High</MenuItem>
              <MenuItem value="Medium">Medium</MenuItem>
              <MenuItem value="Low">Low</MenuItem>
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 180 }}>
            <InputLabel>Assigned staff</InputLabel>
            <Select
              label="Assigned staff"
              value={staffFilter}
              onChange={(e) => setStaffFilter(e.target.value)}
            >
              <MenuItem value="All">All staff</MenuItem>
              <MenuItem value="none">Unassigned</MenuItem>
              {staffList
                .filter((s) => s.status === "Active")
                .map((s) => (
                  <MenuItem key={s.id} value={s.id}>
                    {s.name}
                  </MenuItem>
                ))}
            </Select>
          </FormControl>
        </Stack>

        <Tabs
          value={tab}
          onChange={(_, v) => setTab(v)}
          variant="scrollable"
          allowScrollButtonsMobile
          sx={{ mt: 1.5, minHeight: 40 }}
        >
          {STATUS_TABS.map((s) => (
            <Tab key={s} value={s} label={s} sx={{ minHeight: 40, textTransform: "none" }} />
          ))}
        </Tabs>
      </Card>

      <Stack spacing={1.5}>
        {filtered.map((ticket) => (
          <Card
            key={ticket.id}
            sx={{
              p: 2,
              cursor: "pointer",
              border: 1,
              borderColor: "divider",
              "&:hover": { borderColor: "primary.light", boxShadow: 1 },
            }}
            onClick={() => openDetail(ticket)}
          >
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={1.5}
              alignItems={{ xs: "stretch", sm: "center" }}
              justifyContent="space-between"
            >
              <Box sx={{ minWidth: 0, flex: 1 }}>
                <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap sx={{ mb: 0.5 }}>
                  <Typography variant="subtitle1" fontWeight={700} noWrap>
                    {ticket.subject}
                  </Typography>
                  <Chip label={ticket.status} size="small" color={STATUS_COLOR[ticket.status]} />
                  <Chip
                    label={ticket.priority}
                    size="small"
                    color={PRIORITY_COLOR[ticket.priority]}
                    variant="outlined"
                  />
                  <Chip label={ticket.category} size="small" variant="outlined" />
                </Stack>
                <Typography variant="body2" color="text.secondary" noWrap>
                  {ticket.submitterName} · {ticket.submitterRole}
                  {ticket.propertyTitle ? ` · ${ticket.propertyTitle}` : ""}
                </Typography>
                <Typography variant="caption" color="text.disabled">
                  {ticket.id} · Created {ticket.createdAt} · Updated {ticket.updatedAt}
                </Typography>
              </Box>

              <Stack direction="row" spacing={1} alignItems="center" flexShrink={0}>
                {ticket.assignedStaffName ? (
                  <Chip
                    label={ticket.assignedStaffName}
                    size="small"
                    icon={<AssignmentIndIcon />}
                    sx={{ fontWeight: 600 }}
                  />
                ) : (
                  <Chip label="Unassigned" size="small" color="warning" variant="outlined" />
                )}
                {!isStaff ? (
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<AssignmentIndIcon fontSize="small" />}
                    sx={{
                      alignSelf: "center",
                      flexShrink: 0,
                      height: 32,
                      minHeight: 32,
                      py: 0,
                      px: 1.5,
                      whiteSpace: "nowrap",
                      flexDirection: "row",
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelected(ticket);
                      setAssignStaffId(ticket.assignedStaffId || "");
                      setAssignOpen(true);
                    }}
                  >
                    Assign
                  </Button>
                ) : null}
              </Stack>
            </Stack>
          </Card>
        ))}

        {filtered.length === 0 ? (
          <Card sx={{ p: 5, textAlign: "center", border: "1px dashed", borderColor: "divider" }}>
            <Typography color="text.secondary">No tickets match your filters.</Typography>
          </Card>
        ) : null}
      </Stack>

      {/* Detail drawer */}
      <Drawer
        anchor="right"
        open={drawerOpen && !!active}
        onClose={() => setDrawerOpen(false)}
        PaperProps={{ sx: { width: { xs: "100%", sm: 440 } } }}
      >
        {active ? (
          <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
            <Box sx={{ p: 2.5, borderBottom: 1, borderColor: "divider" }}>
              <Typography variant="overline" color="text.secondary">
                {active.id}
              </Typography>
              <Typography variant="h6" fontWeight={800} sx={{ mt: 0.5 }}>
                {active.subject}
              </Typography>
              <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap sx={{ mt: 1 }}>
                <Chip label={active.status} size="small" color={STATUS_COLOR[active.status]} />
                <Chip label={active.priority} size="small" color={PRIORITY_COLOR[active.priority]} />
                <Chip label={active.category} size="small" variant="outlined" />
              </Stack>
            </Box>

            <Box sx={{ flex: 1, overflow: "auto", p: 2.5 }}>
              <Typography variant="subtitle2" gutterBottom>
                Raised by
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                {active.submitterName} ({active.submitterRole})
              </Typography>
              <Typography variant="caption" color="text.disabled" display="block">
                {active.submitterEmail} · {active.submitterPhone}
              </Typography>
              <Button
                size="small"
                sx={{ mt: 1, mb: 2 }}
                endIcon={<OpenInNewOutlinedIcon fontSize="small" />}
                onClick={() => openPartner(active)}
              >
                Open partner profile
              </Button>

              {active.propertyTitle ? (
                <>
                  <Typography variant="subtitle2">Related property</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {active.propertyTitle}
                    {active.propertyId ? ` (${active.propertyId})` : ""}
                  </Typography>
                </>
              ) : null}

              <Typography variant="subtitle2">Assigned staff</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {active.assignedStaffName
                  ? `${active.assignedStaffName}${active.assignedAt ? ` · since ${active.assignedAt}` : ""}`
                  : "Not assigned yet"}
              </Typography>

              <Divider sx={{ my: 2 }} />
              <Typography variant="subtitle2" gutterBottom>
                Thread
              </Typography>
              <Stack spacing={1.25} sx={{ mb: 2 }}>
                {active.replies.map((r) => (
                  <Box
                    key={r.id}
                    sx={{
                      p: 1.5,
                      borderRadius: 2,
                      bgcolor:
                        r.authorType === "Partner" ? "rgba(200,155,60,0.08)" : "background.default",
                      border: 1,
                      borderColor: "divider",
                    }}
                  >
                    <Stack direction="row" justifyContent="space-between" spacing={1}>
                      <Typography variant="caption" fontWeight={700}>
                        {r.author} · {r.authorType}
                      </Typography>
                      <Typography variant="caption" color="text.disabled">
                        {r.at}
                      </Typography>
                    </Stack>
                    <Typography variant="body2" sx={{ mt: 0.5, whiteSpace: "pre-wrap" }}>
                      {r.text}
                    </Typography>
                  </Box>
                ))}
              </Stack>

              <TextField
                fullWidth
                multiline
                minRows={2}
                size="small"
                placeholder="Add an internal / partner-facing reply…"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
              />
              <Button
                sx={{ mt: 1 }}
                variant="contained"
                startIcon={<AddCommentIcon />}
                disabled={!replyText.trim()}
                onClick={handleReply}
              >
                Post reply
              </Button>

              <Divider sx={{ my: 2.5 }} />
              <Typography variant="subtitle2" gutterBottom>
                Internal notes
              </Typography>
              <Stack spacing={1} sx={{ mb: 1.5 }}>
                {(active.internalNotes ?? []).map((n) => (
                  <Box
                    key={n.id}
                    sx={{ p: 1.25, borderRadius: 2, bgcolor: "warning.light", border: 1, borderColor: "divider" }}
                  >
                    <Typography variant="caption" fontWeight={700}>
                      {n.author} · {n.at}
                    </Typography>
                    <Typography variant="body2">{n.text}</Typography>
                  </Box>
                ))}
                {(active.internalNotes ?? []).length === 0 ? (
                  <Typography variant="caption" color="text.secondary">
                    No internal notes yet.
                  </Typography>
                ) : null}
              </Stack>
              <TextField
                fullWidth
                size="small"
                multiline
                minRows={2}
                placeholder="Add internal note (staff only)…"
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
              />
              <Button sx={{ mt: 1 }} variant="outlined" disabled={!noteText.trim()} onClick={handleNote}>
                Save note
              </Button>

              <Divider sx={{ my: 2.5 }} />
              <Typography variant="subtitle2" gutterBottom>
                Activity log
              </Typography>
              <Stack spacing={1}>
                {[...(active.logs ?? [])].reverse().map((log) => (
                  <Box key={log.id} sx={{ display: "flex", gap: 1 }}>
                    <Chip label={log.action} size="small" sx={{ height: 20, fontSize: "0.65rem" }} />
                    <Box>
                      <Typography variant="caption" color="text.secondary" display="block">
                        {log.at} · {log.author}
                      </Typography>
                      <Typography variant="body2">{log.detail}</Typography>
                    </Box>
                  </Box>
                ))}
              </Stack>
            </Box>

            <Box
              sx={{
                p: 2,
                borderTop: 1,
                borderColor: "divider",
                display: "flex",
                gap: 1,
                flexWrap: "wrap",
              }}
            >
              {!isStaff ? (
              <Button
                variant="outlined"
                startIcon={<AssignmentIndIcon />}
                onClick={() => {
                  setAssignStaffId(active.assignedStaffId || "");
                  setAssignOpen(true);
                }}
              >
                Assign staff
              </Button>
              ) : null}
              <Button
                variant="contained"
                onClick={() => {
                  setNewStatus(
                    active.status === "Open"
                      ? "In Progress"
                      : active.status === "In Progress"
                        ? "Resolved"
                        : "Closed",
                  );
                  setStatusOpen(true);
                }}
              >
                Update status
              </Button>
            </Box>
          </Box>
        ) : null}
      </Drawer>

      {/* Assign dialog */}
      <Dialog open={assignOpen} onClose={() => setAssignOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle>Assign ticket to staff</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {active?.subject ?? selected?.subject}
          </Typography>
          <FormControl fullWidth size="small">
            <InputLabel>Staff member</InputLabel>
            <Select
              label="Staff member"
              value={assignStaffId}
              onChange={(e) => setAssignStaffId(e.target.value)}
            >
              {staffList
                .filter((s) => s.status === "Active")
                .map((s) => (
                  <MenuItem key={s.id} value={s.id}>
                    {s.name} · {s.department}
                  </MenuItem>
                ))}
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAssignOpen(false)}>Cancel</Button>
          <Button variant="contained" disabled={!assignStaffId} onClick={handleAssign}>
            Assign
          </Button>
        </DialogActions>
      </Dialog>

      {/* Status dialog */}
      <Dialog open={statusOpen} onClose={() => setStatusOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle>Update ticket status</DialogTitle>
        <DialogContent>
          <FormControl fullWidth size="small" sx={{ mt: 1, mb: 2 }}>
            <InputLabel>Status</InputLabel>
            <Select
              label="Status"
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value as TicketStatus)}
            >
              <MenuItem value="Open">Open</MenuItem>
              <MenuItem value="In Progress">In Progress</MenuItem>
              <MenuItem value="Resolved">Resolved</MenuItem>
              <MenuItem value="Closed">Closed</MenuItem>
            </Select>
          </FormControl>
          <TextField
            fullWidth
            size="small"
            multiline
            minRows={2}
            label="Optional note"
            value={statusNote}
            onChange={(e) => setStatusNote(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setStatusOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleStatus}>
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
