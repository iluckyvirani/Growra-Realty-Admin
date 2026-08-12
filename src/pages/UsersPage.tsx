import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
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
import FavoriteIcon from "@mui/icons-material/Favorite";
import MarkEmailReadIcon from "@mui/icons-material/MarkEmailRead";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import { useAdminData } from "../context/AdminDataContext";
import { PageHeader } from "../components/PageHeader";
import { formatLoginAt } from "../components/LoginHistoryPanel";
import { ApiError } from "../lib/api";

export function UsersPage() {
  const navigate = useNavigate();
  const { usersList, addUser, getUserInquiries } = useAdminData();
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [preferredLocation, setPreferredLocation] = useState("");
  const [budgetRange, setBudgetRange] = useState("");

  const sortedUsers = useMemo(
    () => [...usersList].sort((a, b) => (a.registeredDate < b.registeredDate ? 1 : -1)),
    [usersList],
  );

  const resetForm = () => {
    setName("");
    setEmail("");
    setPhone("");
    setPassword("");
    setConfirmPassword("");
    setPreferredLocation("");
    setBudgetRange("");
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
      await addUser({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
        preferredLocation: preferredLocation.trim() || "—",
        budgetRange: budgetRange.trim() || "—",
      });
      setModalOpen(false);
      resetForm();
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Could not create user. Try a different email.";
      setError(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Box>
      <PageHeader
        title="Users"
        subtitle={`${sortedUsers.length} website buyer${sortedUsers.length === 1 ? "" : "s"} — open a row for wishlist and inquiry history.`}
        action={
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => {
              resetForm();
              setModalOpen(true);
            }}
          >
            Add user
          </Button>
        }
      />

      <TableContainer component={Card} elevation={0}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>User</TableCell>
              <TableCell>Contact</TableCell>
              <TableCell>Preferred location</TableCell>
              <TableCell>Budget</TableCell>
              <TableCell>Wishlist & inquiries</TableCell>
              <TableCell>Registered</TableCell>
              <TableCell>Last login</TableCell>
              <TableCell align="right">Open</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {sortedUsers.map((user) => {
              const inquiryCount =
                getUserInquiries(user.id).length || user.totalInquiriesSubmitted || 0;
              const savedCount = user.savedPropertyIds?.length ?? user.savedWishlistCount ?? 0;
              return (
                <TableRow
                  key={user.id}
                  hover
                  sx={{ cursor: "pointer" }}
                  onClick={() => navigate(`/users/${user.id}`)}
                >
                  <TableCell>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                      <Avatar sx={{ bgcolor: "primary.main", color: "#fff", fontWeight: 800 }}>
                        {(user.name || "?").charAt(0).toUpperCase()}
                      </Avatar>
                      <Box>
                        <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                          {user.name}
                        </Typography>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{ fontFamily: "monospace" }}
                        >
                          {user.id}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>

                  <TableCell>
                    <Box sx={{ display: "flex", flexDirection: "column", gap: 0.3 }}>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                        <EmailIcon sx={{ fontSize: 14, color: "primary.main" }} />
                        <Typography variant="caption">{user.email || "—"}</Typography>
                      </Box>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                        <PhoneIcon sx={{ fontSize: 14, color: "primary.main" }} />
                        <Typography variant="caption">{user.phone || "—"}</Typography>
                      </Box>
                    </Box>
                  </TableCell>

                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {user.preferredLocation?.trim() && user.preferredLocation !== ""
                        ? user.preferredLocation
                        : "—"}
                    </Typography>
                  </TableCell>

                  <TableCell>
                    <Chip
                      label={
                        user.budgetRange?.trim() && user.budgetRange !== ""
                          ? user.budgetRange
                          : "—"
                      }
                      size="small"
                      sx={{ fontWeight: 700 }}
                    />
                  </TableCell>

                  <TableCell>
                    <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                      <Chip
                        icon={<FavoriteIcon fontSize="small" sx={{ color: "#DC2626 !important" }} />}
                        label={`${savedCount} saved`}
                        size="small"
                        variant="outlined"
                        sx={{ fontWeight: 700 }}
                      />
                      <Chip
                        icon={<MarkEmailReadIcon fontSize="small" />}
                        label={`${inquiryCount} inquiries`}
                        size="small"
                        variant="outlined"
                        sx={{ fontWeight: 700 }}
                      />
                    </Box>
                  </TableCell>

                  <TableCell>
                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                      {user.registeredDate}
                    </Typography>
                  </TableCell>

                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {formatLoginAt(user.lastLoginAt || user.lastActiveAt)}
                    </Typography>
                  </TableCell>

                  <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                    <Button
                      size="small"
                      startIcon={<VisibilityOutlinedIcon />}
                      onClick={() => navigate(`/users/${user.id}`)}
                    >
                      Details
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
            {sortedUsers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} align="center" sx={{ py: 6 }}>
                  <Typography color="text.secondary" variant="body2">
                    No website buyers yet. Buyers appear here when they register on the site, or add one
                    manually.
                  </Typography>
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
      </TableContainer>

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
        <DialogTitle>Add user</DialogTitle>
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
              label="Email"
              type="email"
              fullWidth
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              helperText="Must be unique — used for website login"
            />
            <TextField label="Phone" fullWidth value={phone} onChange={(e) => setPhone(e.target.value)} />
            <TextField
              label="Password"
              type="password"
              fullWidth
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              helperText="Min 6 characters"
            />
            <TextField
              label="Confirm password"
              type="password"
              fullWidth
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            <TextField
              label="Preferred city / region"
              fullWidth
              value={preferredLocation}
              onChange={(e) => setPreferredLocation(e.target.value)}
              placeholder="Optional"
            />
            <TextField
              label="Budget range"
              fullWidth
              value={budgetRange}
              onChange={(e) => setBudgetRange(e.target.value)}
              placeholder="Optional"
            />
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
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
              {saving ? "Saving…" : "Save user"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Box>
  );
}
