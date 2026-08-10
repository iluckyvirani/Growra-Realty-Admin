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
  Rating,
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
import SupportAgentIcon from "@mui/icons-material/SupportAgent";
import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";
import { useAdminData } from "../context/AdminDataContext";

export function AgentsPage() {
  const { agentsList, addAgent } = useAdminData();
  const [modalOpen, setModalOpen] = useState(false);

  const [name, setName] = useState("");
  const [agencyName, setAgencyName] = useState("Apex Luxury Real Estate");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [specialization, setSpecialization] = useState("High-Rise Luxury Suites");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) return;

    addAgent({
      name,
      agencyName,
      email,
      phone,
      specialization,
      status: "Active Agent",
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
            Real Estate Agents
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage individual real estate agent profiles, agency affiliations, and property specializations.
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
          Create Agent Profile
        </Button>
      </Box>

      <TableContainer component={Card} elevation={0} sx={{ borderRadius: 3.5, border: "1px solid #E8E2D8", bgcolor: "#FFFFFF" }}>
        <Table>
          <TableHead sx={{ bgcolor: "#FAF8F3" }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 800 }}>Agent Name</TableCell>
              <TableCell sx={{ fontWeight: 800 }}>Agency Affiliation</TableCell>
              <TableCell sx={{ fontWeight: 800 }}>Contact Info</TableCell>
              <TableCell sx={{ fontWeight: 800 }}>Specialization</TableCell>
              <TableCell sx={{ fontWeight: 800 }}>Rating</TableCell>
              <TableCell sx={{ fontWeight: 800 }}>Status</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {agentsList.map((agent) => (
              <TableRow key={agent.id} hover>
                <TableCell>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                    <Avatar sx={{ bgcolor: "#C89B3C", color: "#FFFFFF", fontWeight: 800 }}>
                      {agent.name[0]}
                    </Avatar>
                    <Box>
                      <Typography variant="subtitle2" sx={{ fontWeight: 800, color: "#1B1B1B" }}>
                        {agent.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        ID: {agent.id}
                      </Typography>
                    </Box>
                  </Box>
                </TableCell>

                <TableCell>
                  <Chip
                    icon={<SupportAgentIcon fontSize="small" sx={{ color: "#C89B3C !important" }} />}
                    label={agent.agencyName}
                    size="small"
                    variant="outlined"
                    sx={{ fontWeight: 700, borderColor: "#E8E2D8" }}
                  />
                </TableCell>

                <TableCell>
                  <Box sx={{ display: "flex", flexDirection: "column", gap: 0.3, color: "text.secondary" }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                      <EmailIcon fontSize="inherit" sx={{ color: "#C89B3C" }} />
                      <Typography variant="caption">{agent.email}</Typography>
                    </Box>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                      <PhoneIcon fontSize="inherit" sx={{ color: "#C89B3C" }} />
                      <Typography variant="caption">{agent.phone}</Typography>
                    </Box>
                  </Box>
                </TableCell>

                <TableCell>
                  <Typography variant="body2" sx={{ fontWeight: 600, color: "#1B1B1B" }}>
                    {agent.specialization}
                  </Typography>
                </TableCell>

                <TableCell>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                    <Rating value={agent.rating} precision={0.1} readOnly size="small" />
                    <Typography variant="caption" sx={{ fontWeight: 800 }}>
                      ({agent.rating})
                    </Typography>
                  </Box>
                </TableCell>

                <TableCell>
                  <Chip label={agent.status} size="small" color="success" sx={{ fontWeight: 800, fontSize: "0.7rem" }} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* CREATE AGENT MODAL */}
      <Dialog open={modalOpen} onClose={() => setModalOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 800, color: "#C89B3C" }}>
          Create Agent Profile
        </DialogTitle>
        <Box component="form" onSubmit={handleSubmit}>
          <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <TextField label="Agent Full Name" fullWidth required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Christian Bale" />
            <TextField label="Agency Affiliation" fullWidth value={agencyName} onChange={(e) => setAgencyName(e.target.value)} />
            <TextField label="Email Address" type="email" fullWidth required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="agent@growra.com" />
            <TextField label="Phone Number" fullWidth value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+1 (555) 432-1098" />
            <TextField label="Specialization / Area" fullWidth value={specialization} onChange={(e) => setSpecialization(e.target.value)} placeholder="Villas & Estates" />
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained" sx={{ bgcolor: "#C89B3C", fontWeight: 700 }}>
              Save Agent Profile
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Box>
  );
}
