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
import KeyIcon from "@mui/icons-material/Key";
import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";
import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";
import { useAdminData } from "../context/AdminDataContext";

export function OwnersPage() {
  const { ownersList, addOwner } = useAdminData();
  const [modalOpen, setModalOpen] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("Beverly Hills");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) return;

    addOwner({
      name,
      email,
      phone,
      city,
      idVerificationStatus: "Verified",
      portfolioValue: "$0.0M",
    });

    setModalOpen(false);
    setName("");
    setEmail("");
    setPhone("");
  };

  return (
    <Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: "#1B1B1B" }}>
            Property Owners & Sellers
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage verified property owner profiles, document verification status, and portfolio values.
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setModalOpen(true)}
          sx={{
            bgcolor: "#C89B3C",
            color: "#FFFFFF",
            fontWeight: 700,
            borderRadius: 2.5,
            px: 3,
            py: 1.2,
            boxShadow: "0 6px 20px rgba(200, 155, 60, 0.3)",
            "&:hover": { bgcolor: "#B8860B" },
          }}
        >
          Create Owner Profile
        </Button>
      </Box>

      <TableContainer component={Card} elevation={0} sx={{ borderRadius: 3.5, border: "1px solid #E8E2D8", bgcolor: "#FFFFFF" }}>
        <Table>
          <TableHead sx={{ bgcolor: "#FAF8F3" }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 800 }}>Owner Name</TableCell>
              <TableCell sx={{ fontWeight: 800 }}>Contact Info</TableCell>
              <TableCell sx={{ fontWeight: 800 }}>City</TableCell>
              <TableCell sx={{ fontWeight: 800 }}>Portfolio Value</TableCell>
              <TableCell sx={{ fontWeight: 800 }}>Verification Status</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {ownersList.map((owner) => (
              <TableRow key={owner.id} hover>
                <TableCell>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                    <Avatar sx={{ bgcolor: "rgba(200, 155, 60, 0.15)", color: "#C89B3C", fontWeight: 800 }}>
                      <KeyIcon />
                    </Avatar>
                    <Box>
                      <Typography variant="subtitle2" sx={{ fontWeight: 800, color: "#1B1B1B" }}>
                        {owner.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {owner.propertiesCount} Properties Owned
                      </Typography>
                    </Box>
                  </Box>
                </TableCell>

                <TableCell>
                  <Box sx={{ display: "flex", flexDirection: "column", gap: 0.3, color: "text.secondary" }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                      <EmailIcon fontSize="inherit" sx={{ color: "#C89B3C" }} />
                      <Typography variant="caption">{owner.email}</Typography>
                    </Box>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                      <PhoneIcon fontSize="inherit" sx={{ color: "#C89B3C" }} />
                      <Typography variant="caption">{owner.phone}</Typography>
                    </Box>
                  </Box>
                </TableCell>

                <TableCell>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{owner.city}</Typography>
                </TableCell>

                <TableCell>
                  <Chip label={owner.portfolioValue} size="small" sx={{ bgcolor: "#FAF8F3", fontWeight: 800, color: "#C89B3C" }} />
                </TableCell>

                <TableCell>
                  <Chip
                    icon={<VerifiedUserIcon sx={{ fontSize: 16 }} />}
                    label={owner.idVerificationStatus}
                    size="small"
                    color={owner.idVerificationStatus === "Verified" ? "success" : "warning"}
                    sx={{ fontWeight: 800, fontSize: "0.7rem" }}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* CREATE OWNER MODAL */}
      <Dialog open={modalOpen} onClose={() => setModalOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 800, color: "#C89B3C" }}>
          Create Owner Profile
        </DialogTitle>
        <Box component="form" onSubmit={handleSubmit}>
          <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <TextField label="Owner Full Name" fullWidth required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Sir Richard Sterling" />
            <TextField label="Email Address" type="email" fullWidth required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="richard@sterling.com" />
            <TextField label="Phone Number" fullWidth value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+1 (555) 999-0011" />
            <TextField label="City / Region" fullWidth value={city} onChange={(e) => setCity(e.target.value)} />
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained" sx={{ bgcolor: "#C89B3C", fontWeight: 700 }}>
              Create Owner Profile
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Box>
  );
}
