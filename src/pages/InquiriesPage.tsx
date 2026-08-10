import { useState } from "react";
import {
  Avatar,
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
  Paper,
  Select,
  Tab,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import AssignmentIndIcon from "@mui/icons-material/AssignmentInd";
import MarkEmailReadIcon from "@mui/icons-material/MarkEmailRead";
import PhoneIcon from "@mui/icons-material/Phone";
import EmailIcon from "@mui/icons-material/Email";
import HistoryIcon from "@mui/icons-material/History";
import AddCommentIcon from "@mui/icons-material/AddComment";
import EventAvailableOutlinedIcon from "@mui/icons-material/EventAvailableOutlined";
import { useAdminData } from "../context/AdminDataContext";
import { useAuth } from "../context/AuthContext";
import type { PropertyInquiry, SiteVisit } from "../context/AdminDataContext";
import { PageHeader } from "../components/PageHeader";

export function InquiriesPage() {
  const {
    inquiriesList,
    staffList,
    propertiesList,
    assignInquiryToStaff,
    updateInquiryStatus,
    addInquiryLog,
    scheduleVisit,
    getStaffScopedInquiries,
  } = useAdminData();
  const { isStaff, session } = useAuth();
  const scopedList =
    isStaff && session?.staffId ? getStaffScopedInquiries(session.staffId) : inquiriesList;

  const [tabValue, setTabValue] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");

  const [selectedInquiry, setSelectedInquiry] = useState<PropertyInquiry | null>(null);

  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [selectedStaffId, setSelectedStaffId] = useState("");

  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [newStatus, setNewStatus] = useState<PropertyInquiry["status"]>("In Discussion");
  const [logNoteText, setLogNoteText] = useState("");

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [newLogInput, setNewLogInput] = useState("");

  const [visitDialogOpen, setVisitDialogOpen] = useState(false);
  const [visitDate, setVisitDate] = useState(new Date().toISOString().slice(0, 10));
  const [visitTime, setVisitTime] = useState("11:00");
  const [visitType, setVisitType] = useState<SiteVisit["type"]>("Site Visit");
  const [visitLocation, setVisitLocation] = useState("");
  const [visitStaffId, setVisitStaffId] = useState("");
  const [visitNotes, setVisitNotes] = useState("");

  const filteredInquiries = scopedList.filter((inq) => {
    const matchesTab = tabValue === "All" || inq.status === tabValue;
    const matchesSearch =
      inq.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inq.propertyTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inq.customerEmail.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  const handleAssignSubmit = () => {
    if (selectedInquiry && selectedStaffId) {
      assignInquiryToStaff(selectedInquiry.id, selectedStaffId);
      setAssignDialogOpen(false);
      setSelectedStaffId("");
      setSelectedInquiry(null);
    }
  };

  const handleStatusSubmit = () => {
    if (selectedInquiry) {
      updateInquiryStatus(selectedInquiry.id, newStatus, logNoteText);
      setStatusDialogOpen(false);
      setLogNoteText("");
      setSelectedInquiry(null);
    }
  };

  const handleAddLogSubmit = () => {
    if (selectedInquiry && newLogInput.trim()) {
      addInquiryLog(selectedInquiry.id, "Staff/Admin", newLogInput);
      setNewLogInput("");
    }
  };

  const openVisitDialog = (inq: PropertyInquiry) => {
    setSelectedInquiry(inq);
    setVisitDate(new Date().toISOString().slice(0, 10));
    setVisitTime("11:00");
    setVisitType(inq.inquiryType === "Site Visit Request" ? "Site Visit" : "Office Meeting");
    const prop = propertiesList.find((p) => p.id === inq.propertyId);
    setVisitLocation(prop?.location || inq.propertyLocation);
    setVisitStaffId(inq.assignedStaffId || staffList[0]?.id || "");
    setVisitNotes("");
    setVisitDialogOpen(true);
  };

  const handleScheduleVisit = () => {
    if (!selectedInquiry || !visitStaffId) return;
    const staff = staffList.find((s) => s.id === visitStaffId);
    if (!staff) return;
    const prop = propertiesList.find((p) => p.id === selectedInquiry.propertyId);
    scheduleVisit({
      title: `${visitType} — ${selectedInquiry.propertyTitle}`,
      type: visitType,
      date: visitDate,
      time: visitTime,
      durationMinutes: visitType === "Callback" ? 15 : 45,
      locationType:
        visitType === "Video Call" ? "Video" : visitType === "Callback" ? "Phone" : visitType === "Office Meeting" ? "Office" : "Property",
      locationLabel: visitLocation || prop?.location || "TBD",
      propertyId: selectedInquiry.propertyId,
      propertyTitle: selectedInquiry.propertyTitle,
      inquiryId: selectedInquiry.id,
      customerName: selectedInquiry.customerName,
      customerPhone: selectedInquiry.customerPhone,
      customerEmail: selectedInquiry.customerEmail,
      staffId: staff.id,
      staffName: staff.name,
      notes: visitNotes || undefined,
      reminderHoursBefore: [24, 1],
    });
    setVisitDialogOpen(false);
    setSelectedInquiry(null);
  };

  return (
    <Box>
      <PageHeader
        title="Inquiries"
        subtitle="Every website inquiry lands here first — not with dealers, agents, or owners. Assign staff, update status, and keep a full activity log."
      />

      {/* Tabs & Search Filter */}
      <Card sx={{ p: 2, mb: 3 }}>
        <Box sx={{ display: "flex", flexDirection: { xs: "column", md: "row" }, justifyContent: "space-between", alignItems: { md: "center" }, gap: 2 }}>
          <Tabs
            value={tabValue}
            onChange={(_, val) => setTabValue(val)}
            variant="scrollable"
            scrollButtons="auto"
          >
            <Tab label={`All (${scopedList.length})`} value="All" />
            <Tab label="New Lead" value="New Lead" />
            <Tab label="Assigned to Staff" value="Assigned to Staff" />
            <Tab label="In Discussion" value="In Discussion" />
            <Tab label="Site Visit Scheduled" value="Site Visit Scheduled" />
            <Tab label="Closed Won" value="Closed Won" />
            <Tab label="Closed Lost" value="Closed Lost" />
          </Tabs>

          <TextField
            placeholder="Search by lead name, property..."
            size="small"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: "#C89B3C" }} />
                  </InputAdornment>
                ),
              },
            }}
            sx={{ width: { xs: "100%", md: 280 }, "& .MuiOutlinedInput-root": { borderRadius: 2.5 } }}
          />
        </Box>
      </Card>

      {/* Inquiries Cards Grid */}
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "repeat(2, 1fr)" }, gap: 3 }}>
        {filteredInquiries.map((inq) => {
          const isNew = inq.status === "New Lead";
          const isAssigned = Boolean(inq.assignedStaffName);

          return (
            <Card
              key={inq.id}
              elevation={0}
              sx={{
                p: 3,
                borderRadius: 3.5,
                border: isNew ? "2px solid #DC2626" : "1px solid #E8E2D8",
                bgcolor: "#FFFFFF",
                boxShadow: "0 4px 20px rgba(0,0,0,0.03)",
              }}
            >
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 2 }}>
                <Box>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.5 }}>
                    <Chip
                      label={inq.inquiryType}
                      size="small"
                      sx={{ bgcolor: "rgba(200, 155, 60, 0.15)", color: "#C89B3C", fontWeight: 800, fontSize: "0.7rem" }}
                    />
                    <Chip
                      label={inq.priority + " Priority"}
                      size="small"
                      color={inq.priority === "High" ? "error" : "default"}
                      sx={{ fontWeight: 800, fontSize: "0.65rem", height: 20 }}
                    />
                  </Box>
                  <Typography variant="h6" sx={{ fontWeight: 800, color: "#1B1B1B" }}>
                    {inq.customerName}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Ref Property: <strong>{inq.propertyTitle}</strong> ({inq.propertyLocation})
                  </Typography>
                </Box>

                <Chip
                  label={inq.status}
                  size="small"
                  sx={{
                    bgcolor:
                      inq.status === "New Lead"
                        ? "#DC2626"
                        : inq.status === "Closed Won"
                        ? "#16A34A"
                        : "#C89B3C",
                    color: "#FFFFFF",
                    fontWeight: 800,
                    fontSize: "0.7rem",
                  }}
                />
              </Box>

              {/* Contact info & Message */}
              <Paper elevation={0} sx={{ p: 2, bgcolor: "#FAF8F3", borderRadius: 2.5, border: "1px solid #E8E2D8", mb: 2 }}>
                <Box sx={{ display: "flex", gap: 2, mb: 1, color: "text.secondary" }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                    <EmailIcon fontSize="small" sx={{ color: "#C89B3C" }} />
                    <Typography variant="caption" sx={{ fontWeight: 600 }}>{inq.customerEmail}</Typography>
                  </Box>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                    <PhoneIcon fontSize="small" sx={{ color: "#C89B3C" }} />
                    <Typography variant="caption" sx={{ fontWeight: 600 }}>{inq.customerPhone}</Typography>
                  </Box>
                </Box>
                <Typography variant="body2" sx={{ fontStyle: "italic", color: "#1B1B1B", lineHeight: 1.4 }}>
                  "{inq.customerMessage}"
                </Typography>
              </Paper>

              {/* Assigned Staff Info */}
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                <Box>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, display: "block" }}>
                    Assigned Staff Handler:
                  </Typography>
                  {isAssigned ? (
                    <Chip
                      avatar={<Avatar sx={{ bgcolor: "#C89B3C", color: "#FFFFFF" }}>{inq.assignedStaffName![0]}</Avatar>}
                      label={inq.assignedStaffName}
                      size="small"
                      sx={{ mt: 0.5, fontWeight: 700 }}
                    />
                  ) : (
                    <Typography variant="caption" sx={{ color: "#DC2626", fontWeight: 700 }}>
                      ⚠️ Direct Admin Queue (Unassigned)
                    </Typography>
                  )}
                </Box>

                <Button
                  size="small"
                  startIcon={<HistoryIcon />}
                  onClick={() => {
                    setSelectedInquiry(inq);
                    setDrawerOpen(true);
                  }}
                  sx={{ color: "#C89B3C", fontWeight: 700 }}
                >
                  View Logs ({inq.logs.length})
                </Button>
              </Box>

              <Divider sx={{ mb: 2 }} />

              {/* Actions */}
              <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                {!isStaff ? (
                  <Button
                    fullWidth
                    size="small"
                    variant="outlined"
                    startIcon={<AssignmentIndIcon />}
                    onClick={() => {
                      setSelectedInquiry(inq);
                      setSelectedStaffId(inq.assignedStaffId || "");
                      setAssignDialogOpen(true);
                    }}
                    sx={{ borderRadius: 2, fontWeight: 700, borderColor: "#C89B3C", color: "#C89B3C", flex: "1 1 140px" }}
                  >
                    {isAssigned ? "Re-assign Staff" : "Assign to Staff"}
                  </Button>
                ) : null}

                <Button
                  fullWidth
                  size="small"
                  variant="outlined"
                  startIcon={<EventAvailableOutlinedIcon />}
                  onClick={() => openVisitDialog(inq)}
                  sx={{ borderRadius: 2, fontWeight: 700, borderColor: "#1B1B1B", color: "#1B1B1B", flex: "1 1 140px" }}
                >
                  Schedule visit
                </Button>

                <Button
                  fullWidth
                  size="small"
                  variant="contained"
                  startIcon={<MarkEmailReadIcon />}
                  onClick={() => {
                    setSelectedInquiry(inq);
                    setNewStatus(inq.status);
                    setStatusDialogOpen(true);
                  }}
                  sx={{ borderRadius: 2, fontWeight: 700, bgcolor: "#C89B3C", flex: "1 1 100%" }}
                >
                  Update Status & Note
                </Button>
              </Box>
            </Card>
          );
        })}
      </Box>

      {/* ASSIGN INQUIRY TO STAFF DIALOG */}
      <Dialog open={assignDialogOpen} onClose={() => setAssignDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 800, color: "#1B1B1B" }}>
          Assign Customer Inquiry to Staff
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 2 }}>
            Assign lead for customer <strong>{selectedInquiry?.customerName}</strong> to an internal staff member.
          </Typography>
          <FormControl fullWidth sx={{ mt: 1 }}>
            <InputLabel>Select Staff Member</InputLabel>
            <Select
              value={selectedStaffId}
              label="Select Staff Member"
              onChange={(e) => setSelectedStaffId(e.target.value)}
            >
              {staffList.map((staff) => (
                <MenuItem key={staff.id} value={staff.id}>
                  {staff.name} — {staff.department} ({staff.activeInquiriesAssigned} active inquiries)
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setAssignDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" disabled={!selectedStaffId} onClick={handleAssignSubmit} sx={{ bgcolor: "#C89B3C", fontWeight: 700 }}>
            Confirm Assignment
          </Button>
        </DialogActions>
      </Dialog>

      {/* UPDATE STATUS & LOG NOTE DIALOG */}
      <Dialog open={statusDialogOpen} onClose={() => setStatusDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 800, color: "#C89B3C" }}>
          Manage Inquiry Pipeline & Notes
        </DialogTitle>
        <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 1 }}>
          <FormControl fullWidth sx={{ mt: 1 }}>
            <InputLabel>Inquiry Pipeline Status</InputLabel>
            <Select
              value={newStatus}
              label="Inquiry Pipeline Status"
              onChange={(e) => setNewStatus(e.target.value as any)}
            >
              <MenuItem value="New Lead">New Lead</MenuItem>
              <MenuItem value="Assigned to Staff">Assigned to Staff</MenuItem>
              <MenuItem value="In Discussion">In Discussion</MenuItem>
              <MenuItem value="Site Visit Scheduled">Site Visit Scheduled</MenuItem>
              <MenuItem value="Closed Won">Closed Won</MenuItem>
              <MenuItem value="Closed Lost">Closed Lost</MenuItem>
            </Select>
          </FormControl>

          <TextField
            label="Staff Activity Note / Conversation Log"
            multiline
            rows={3}
            fullWidth
            value={logNoteText}
            onChange={(e) => setLogNoteText(e.target.value)}
            placeholder="e.g. Called client at 2 PM. Client requested yacht tour for Friday."
          />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setStatusDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleStatusSubmit} sx={{ bgcolor: "#C89B3C", fontWeight: 700 }}>
            Save Status & Log
          </Button>
        </DialogActions>
      </Dialog>

      {/* SCHEDULE VISIT DIALOG */}
      <Dialog open={visitDialogOpen} onClose={() => setVisitDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>Schedule visit / meeting</DialogTitle>
        <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 1 }}>
          <Typography variant="body2" color="text.secondary">
            {selectedInquiry?.customerName} · {selectedInquiry?.propertyTitle}
          </Typography>
          <FormControl fullWidth sx={{ mt: 1 }}>
            <InputLabel>Type</InputLabel>
            <Select
              value={visitType}
              label="Type"
              onChange={(e) => setVisitType(e.target.value as SiteVisit["type"])}
            >
              <MenuItem value="Site Visit">Site Visit</MenuItem>
              <MenuItem value="Office Meeting">Office Meeting</MenuItem>
              <MenuItem value="Video Call">Video Call</MenuItem>
              <MenuItem value="Callback">Callback</MenuItem>
            </Select>
          </FormControl>
          <TextField
            label="Date"
            type="date"
            fullWidth
            value={visitDate}
            onChange={(e) => setVisitDate(e.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
          />
          <TextField
            label="Time"
            type="time"
            fullWidth
            value={visitTime}
            onChange={(e) => setVisitTime(e.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
          />
          <TextField
            label="Location / meet link"
            fullWidth
            value={visitLocation}
            onChange={(e) => setVisitLocation(e.target.value)}
          />
          <FormControl fullWidth>
            <InputLabel>Staff</InputLabel>
            <Select value={visitStaffId} label="Staff" onChange={(e) => setVisitStaffId(e.target.value)}>
              {staffList.map((staff) => (
                <MenuItem key={staff.id} value={staff.id}>
                  {staff.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <TextField
            label="Notes"
            fullWidth
            multiline
            rows={2}
            value={visitNotes}
            onChange={(e) => setVisitNotes(e.target.value)}
          />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setVisitDialogOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            disabled={!visitStaffId}
            onClick={handleScheduleVisit}
            sx={{ bgcolor: "#C89B3C", fontWeight: 700 }}
          >
            Save to diary
          </Button>
        </DialogActions>
      </Dialog>

      {/* ACTIVITY TIMELINE DRAWER */}
      <Drawer anchor="right" open={drawerOpen} onClose={() => setDrawerOpen(false)}>
        <Box sx={{ width: { xs: 320, sm: 440 }, p: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: 800, color: "#1B1B1B", mb: 0.5 }}>
            Inquiry Activity History
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ mb: 3, display: "block" }}>
            Customer: {selectedInquiry?.customerName} ({selectedInquiry?.customerEmail})
          </Typography>

          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mb: 3 }}>
            {selectedInquiry?.logs.map((log, index) => (
              <Paper key={index} elevation={0} sx={{ p: 2, border: "1px solid #E8E2D8", borderRadius: 2.5, bgcolor: "#FAF8F3" }}>
                <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
                  <Typography variant="caption" sx={{ fontWeight: 800, color: "#C89B3C" }}>{log.author}</Typography>
                  <Typography variant="caption" color="text.secondary">{log.date}</Typography>
                </Box>
                <Typography variant="body2" sx={{ color: "#1B1B1B" }}>{log.text}</Typography>
              </Paper>
            ))}
          </Box>

          <Divider sx={{ mb: 2 }} />

          <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 1 }}>
            Add Follow-up Note:
          </Typography>
          <TextField
            multiline
            rows={3}
            fullWidth
            placeholder="Type staff call note, client preference..."
            value={newLogInput}
            onChange={(e) => setNewLogInput(e.target.value)}
            sx={{ mb: 2 }}
          />
          <Button
            fullWidth
            variant="contained"
            disabled={!newLogInput.trim()}
            onClick={handleAddLogSubmit}
            startIcon={<AddCommentIcon />}
            sx={{ bgcolor: "#C89B3C", fontWeight: 700 }}
          >
            Add Note to Timeline
          </Button>
        </Box>
      </Drawer>
    </Box>
  );
}
