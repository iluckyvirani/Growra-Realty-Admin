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
import StorefrontIcon from "@mui/icons-material/Storefront";
import VerifiedIcon from "@mui/icons-material/Verified";
import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";
import { useAdminData } from "../context/AdminDataContext";

export function DealersPage() {
  const { dealersList, addDealer } = useAdminData();
  const [modalOpen, setModalOpen] = useState(false);

  const [agencyName, setAgencyName] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [commissionRate, setCommissionRate] = useState("2.5%");
  const [city, setCity] = useState("New York");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!agencyName || !email) return;

    addDealer({
      agencyName,
      contactPerson,
      email,
      phone,
      commissionRate,
      city,
      totalListingsSubmitted: 0,
      status: "Verified Dealer",
    });

    setModalOpen(false);
    setAgencyName("");
    setContactPerson("");
    setEmail("");
  };

  return (
    <Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: "#1B1B1B" }}>
            Dealers & Broker Agencies
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage real estate dealer agencies, commission rates, and track property submissions.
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
          Create Dealer Agency
        </Button>
      </Box>

      <TableContainer component={Card} elevation={0} sx={{ borderRadius: 3.5, border: "1px solid #E8E2D8", bgcolor: "#FFFFFF" }}>
        <Table>
          <TableHead sx={{ bgcolor: "#FAF8F3" }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 800 }}>Agency & Representative</TableCell>
              <TableCell sx={{ fontWeight: 800 }}>Contact Info</TableCell>
              <TableCell sx={{ fontWeight: 800 }}>City</TableCell>
              <TableCell sx={{ fontWeight: 800 }}>Commission Rate</TableCell>
              <TableCell sx={{ fontWeight: 800 }}>Submissions</TableCell>
              <TableCell sx={{ fontWeight: 800 }}>Status</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {dealersList.map((dealer) => (
              <TableRow key={dealer.id} hover>
                <TableCell>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                    <Avatar sx={{ bgcolor: "rgba(200, 155, 60, 0.15)", color: "#C89B3C", fontWeight: 800 }}>
                      <StorefrontIcon />
                    </Avatar>
                    <Box>
                      <Typography variant="subtitle2" sx={{ fontWeight: 800, color: "#1B1B1B" }}>
                        {dealer.agencyName}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Contact: <strong>{dealer.contactPerson}</strong>
                      </Typography>
                    </Box>
                  </Box>
                </TableCell>

                <TableCell>
                  <Box sx={{ display: "flex", flexDirection: "column", gap: 0.3, color: "text.secondary" }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                      <EmailIcon fontSize="inherit" sx={{ color: "#C89B3C" }} />
                      <Typography variant="caption">{dealer.email}</Typography>
                    </Box>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                      <PhoneIcon fontSize="inherit" sx={{ color: "#C89B3C" }} />
                      <Typography variant="caption">{dealer.phone}</Typography>
                    </Box>
                  </Box>
                </TableCell>

                <TableCell>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{dealer.city}</Typography>
                </TableCell>

                <TableCell>
                  <Chip label={dealer.commissionRate} size="small" sx={{ bgcolor: "#FAF8F3", fontWeight: 800, color: "#C89B3C" }} />
                </TableCell>

                <TableCell>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>
                    {dealer.totalListingsSubmitted} submitted ({dealer.approvedListings} approved)
                  </Typography>
                </TableCell>

                <TableCell>
                  <Chip
                    icon={<VerifiedIcon sx={{ fontSize: 16 }} />}
                    label={dealer.status}
                    size="small"
                    color={dealer.status === "Verified Dealer" ? "success" : "warning"}
                    sx={{ fontWeight: 800, fontSize: "0.7rem" }}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* CREATE DEALER MODAL */}
      <Dialog open={modalOpen} onClose={() => setModalOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 800, color: "#C89B3C" }}>
          Create Dealer Agency Profile
        </DialogTitle>
        <Box component="form" onSubmit={handleSubmit}>
          <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <TextField label="Agency Name" fullWidth required value={agencyName} onChange={(e) => setAgencyName(e.target.value)} placeholder="e.g. Sovereign Realty Group" />
            <TextField label="Primary Contact Person" fullWidth required value={contactPerson} onChange={(e) => setContactPerson(e.target.value)} placeholder="e.g. Michael Vance" />
            <TextField label="Work Email" type="email" fullWidth required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="contact@sovereignrealty.com" />
            <TextField label="Phone Number" fullWidth value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+1 (555) 789-0123" />
            <TextField label="City" fullWidth value={city} onChange={(e) => setCity(e.target.value)} />
            <TextField label="Agreed Commission Rate" fullWidth value={commissionRate} onChange={(e) => setCommissionRate(e.target.value)} placeholder="2.5%" />
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained" sx={{ bgcolor: "#C89B3C", fontWeight: 700 }}>
              Create Dealer Profile
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Box>
  );
}
