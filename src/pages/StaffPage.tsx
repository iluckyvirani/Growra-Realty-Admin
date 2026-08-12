import { useMemo, useState } from "react";
import {
  Alert,
  Avatar,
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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";
import HomeWorkIcon from "@mui/icons-material/HomeWork";
import MarkEmailUnreadIcon from "@mui/icons-material/MarkEmailUnread";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import { useAdminData } from "../context/AdminDataContext";
import type { StaffMember } from "../context/AdminDataContext";
import { PageHeader } from "../components/PageHeader";
import { StatusChip } from "../components/SectionCard";
import { formatLoginAt } from "../components/LoginHistoryPanel";
import { useNavigate } from "react-router-dom";
import { ApiError } from "../lib/api";

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function StaffPage() {
  const navigate = useNavigate();
  const { staffList, addStaff } = useAdminData();
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState<StaffMember["role"]>("Verification Specialist");
  const [department, setDepartment] = useState<StaffMember["department"]>("Properties Verification");

  const sorted = useMemo(
    () =>
      [...staffList].sort((a, b) => {
        if (a.role === "Super Admin" && b.role !== "Super Admin") return -1;
        if (b.role === "Super Admin" && a.role !== "Super Admin") return 1;
        return a.name.localeCompare(b.name);
      }),
    [staffList],
  );

  const resetForm = () => {
    setName("");
    setEmail("");
    setPhone("");
    setPassword("");
    setConfirmPassword("");
    setRole("Verification Specialist");
    setDepartment("Properties Verification");
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!name.trim() || !email.trim()) {
      setError("Name and email are required.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSaving(true);
    try {
      await addStaff({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
        role,
        department,
        status: "Active",
      });
      setModalOpen(false);
      resetForm();
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Could not create staff. Try a different email.";
      setError(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Box>
      <PageHeader
        title="Staff"
        subtitle={`${sorted.length} internal account${sorted.length === 1 ? "" : "s"} — verify properties and manage inquiries assigned by admin.`}
        action={
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => {
              resetForm();
              setModalOpen(true);
            }}
          >
            Add staff
          </Button>
        }
      />

      <Card sx={{ border: "1px solid", borderColor: "divider", boxShadow: "none", overflow: "hidden" }}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Staff</TableCell>
                <TableCell>Role / Dept</TableCell>
                <TableCell>Workload</TableCell>
                <TableCell>Contact</TableCell>
                <TableCell>Last login</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Open</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {sorted.map((staff) => (
                <TableRow
                  key={staff.id}
                  hover
                  sx={{ cursor: "pointer" }}
                  onClick={() => navigate(`/staff/${staff.id}`)}
                >
                  <TableCell>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, py: 0.5 }}>
                      <Avatar sx={{ bgcolor: "primary.main", width: 40, height: 40, fontWeight: 700 }}>
                        {initials(staff.name || "?")}
                      </Avatar>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                          {staff.name}
                        </Typography>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{ fontFamily: "monospace", display: "block" }}
                          noWrap
                        >
                          {staff.id}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {staff.role}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {staff.department}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                      <Chip
                        size="small"
                        icon={<HomeWorkIcon />}
                        label={`${staff.activePropertiesAssigned ?? 0} props`}
                        variant="outlined"
                        sx={{ fontWeight: 700 }}
                      />
                      <Chip
                        size="small"
                        icon={<MarkEmailUnreadIcon />}
                        label={`${staff.activeInquiriesAssigned ?? 0} leads`}
                        variant="outlined"
                        sx={{ fontWeight: 700 }}
                      />
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                      <EmailIcon sx={{ fontSize: 14, color: "primary.main" }} />
                      <Typography variant="caption">{staff.email || "—"}</Typography>
                    </Box>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, color: "text.secondary" }}>
                      <PhoneIcon sx={{ fontSize: 14, color: "primary.main" }} />
                      <Typography variant="caption">{staff.phone || "—"}</Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {formatLoginAt(staff.lastLoginAt)}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <StatusChip label={staff.status} />
                  </TableCell>
                  <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                    <Button
                      size="small"
                      startIcon={<VisibilityOutlinedIcon />}
                      onClick={() => navigate(`/staff/${staff.id}`)}
                    >
                      Details
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {sorted.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                    <Typography color="text.secondary" variant="body2">
                      No staff accounts yet. Add staff to assign property verification and inquiry work.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : null}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      <Dialog
        open={modalOpen}
        onClose={() => {
          if (!saving) {
            setModalOpen(false);
            resetForm();
          }
        }}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Create staff member</DialogTitle>
        <Box component="form" onSubmit={handleSubmit}>
          <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {error ? <Alert severity="error">{error}</Alert> : null}
            <TextField
              label="Full name"
              fullWidth
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <TextField
              label="Work email"
              type="email"
              fullWidth
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              helperText="Must be unique — not already used by another account"
            />
            <TextField
              label="Phone"
              fullWidth
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <TextField
              label="Password"
              type="password"
              fullWidth
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              helperText="Min 6 characters — staff uses this to sign in to admin"
            />
            <TextField
              label="Confirm password"
              type="password"
              fullWidth
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            <FormControl fullWidth>
              <InputLabel>Role</InputLabel>
              <Select
                value={role}
                label="Role"
                onChange={(e) => setRole(e.target.value as StaffMember["role"])}
              >
                <MenuItem value="Verification Specialist">Verification Specialist</MenuItem>
                <MenuItem value="Lead Coordinator">Lead Coordinator</MenuItem>
                <MenuItem value="Senior Manager">Senior Manager</MenuItem>
                <MenuItem value="Sales Associate">Sales Associate</MenuItem>
                <MenuItem value="Staff">Staff</MenuItem>
              </Select>
            </FormControl>
            <FormControl fullWidth>
              <InputLabel>Department</InputLabel>
              <Select
                value={department}
                label="Department"
                onChange={(e) => setDepartment(e.target.value as StaffMember["department"])}
              >
                <MenuItem value="Properties Verification">Properties Verification</MenuItem>
                <MenuItem value="Inquiry Operations">Inquiry Operations</MenuItem>
                <MenuItem value="Client Relations">Client Relations</MenuItem>
                <MenuItem value="Legal & Compliance">Legal & Compliance</MenuItem>
              </Select>
            </FormControl>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button
              onClick={() => {
                setModalOpen(false);
                resetForm();
              }}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={saving}>
              {saving ? "Saving…" : "Save staff"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Box>
  );
}
