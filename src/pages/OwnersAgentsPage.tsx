import { useState } from "react";
import { useNavigate } from "react-router-dom";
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
  Tab,
  Tabs,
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
import KeyIcon from "@mui/icons-material/Key";
import PhoneIcon from "@mui/icons-material/Phone";
import SupportAgentIcon from "@mui/icons-material/SupportAgent";
import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import { useAdminData } from "../context/AdminDataContext";
import { PageHeader } from "../components/PageHeader";
import { formatLoginAt } from "../components/LoginHistoryPanel";

export function OwnersAgentsPage() {
  const navigate = useNavigate();
  const { ownersList, agentsList, addOwner, addAgent, getPropertiesBySubmitter } = useAdminData();
  const [tab, setTab] = useState(0);
  const [ownerOpen, setOwnerOpen] = useState(false);
  const [agentOpen, setAgentOpen] = useState(false);

  const [ownerName, setOwnerName] = useState("");
  const [ownerEmail, setOwnerEmail] = useState("");
  const [ownerPhone, setOwnerPhone] = useState("");
  const [ownerCity, setOwnerCity] = useState("Noida");

  const [agentName, setAgentName] = useState("");
  const [agencyName, setAgencyName] = useState("Apex Luxury Real Estate");
  const [agentEmail, setAgentEmail] = useState("");
  const [agentPhone, setAgentPhone] = useState("");
  const [specialization, setSpecialization] = useState("Residential sales");

  const submitOwner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ownerName || !ownerEmail) return;
    addOwner({
      name: ownerName,
      email: ownerEmail,
      phone: ownerPhone,
      city: ownerCity,
      idVerificationStatus: "Verified",
      portfolioValue: "₹0",
    });
    setOwnerOpen(false);
    setOwnerName("");
    setOwnerEmail("");
    setOwnerPhone("");
  };

  const submitAgent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!agentName || !agentEmail) return;
    addAgent({
      name: agentName,
      agencyName,
      email: agentEmail,
      phone: agentPhone,
      specialization,
      status: "Active Agent",
    });
    setAgentOpen(false);
    setAgentName("");
    setAgentEmail("");
    setAgentPhone("");
  };

  return (
    <Box>
      <PageHeader
        title="Owners & Agents"
        subtitle="Open a profile for registered properties, verification docs, and inquiries on their listings."
        action={
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => (tab === 0 ? setOwnerOpen(true) : setAgentOpen(true))}
          >
            {tab === 0 ? "Add owner" : "Add agent"}
          </Button>
        }
      />

      <Tabs
        value={tab}
        onChange={(_, v) => setTab(v)}
        sx={{
          mb: 2,
          minHeight: 42,
          "& .MuiTab-root": { fontWeight: 700, textTransform: "none", minHeight: 42 },
          "& .Mui-selected": { color: "primary.dark" },
          "& .MuiTabs-indicator": { bgcolor: "primary.main", height: 3, borderRadius: 2 },
        }}
      >
        <Tab label={`Owners (${ownersList.length})`} />
        <Tab label={`Agents (${agentsList.length})`} />
      </Tabs>

      {tab === 0 ? (
        <TableContainer component={Card} elevation={0} sx={{ border: "1px solid", borderColor: "divider" }}>
          <Table size="medium">
            <TableHead>
              <TableRow sx={{ bgcolor: "rgba(200,155,60,0.06)" }}>
                <TableCell sx={{ fontWeight: 800 }}>Owner</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Contact</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>City</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Portfolio</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Listings</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Verification</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Last login</TableCell>
                <TableCell align="right" sx={{ fontWeight: 800 }}>
                  Open
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {ownersList.map((owner) => {
                const listingCount = getPropertiesBySubmitter(owner.id).length;
                return (
                  <TableRow
                    key={owner.id}
                    hover
                    sx={{ cursor: "pointer" }}
                    onClick={() => navigate(`/owners-agents/owner/${owner.id}`)}
                  >
                    <TableCell>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                        <Avatar sx={{ bgcolor: "rgba(200,155,60,0.15)", color: "primary.main" }}>
                          <KeyIcon fontSize="small" />
                        </Avatar>
                        <Box>
                          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                            {owner.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" sx={{ fontFamily: "monospace" }}>
                            {owner.id} · since {owner.registeredDate}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: "flex", flexDirection: "column", gap: 0.25 }}>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                          <EmailIcon sx={{ fontSize: 14, color: "primary.main" }} />
                          <Typography variant="caption">{owner.email}</Typography>
                        </Box>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                          <PhoneIcon sx={{ fontSize: 14, color: "primary.main" }} />
                          <Typography variant="caption">{owner.phone}</Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {owner.city}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip label={owner.portfolioValue} size="small" sx={{ fontWeight: 700 }} />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>
                        {listingCount}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        icon={<VerifiedUserIcon sx={{ fontSize: 16 }} />}
                        label={owner.idVerificationStatus}
                        size="small"
                        color={owner.idVerificationStatus === "Verified" ? "success" : "warning"}
                        sx={{ fontWeight: 700 }}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {formatLoginAt(owner.lastLoginAt)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                      <Button
                        size="small"
                        startIcon={<VisibilityOutlinedIcon />}
                        onClick={() => navigate(`/owners-agents/owner/${owner.id}`)}
                      >
                        Details
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      ) : (
        <TableContainer component={Card} elevation={0} sx={{ border: "1px solid", borderColor: "divider" }}>
          <Table size="medium">
            <TableHead>
              <TableRow sx={{ bgcolor: "rgba(200,155,60,0.06)" }}>
                <TableCell sx={{ fontWeight: 800 }}>Agent</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Agency</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Contact</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Specialization</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Listings</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Rating</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Status</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Last login</TableCell>
                <TableCell align="right" sx={{ fontWeight: 800 }}>
                  Open
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {agentsList.map((agent) => {
                const listingCount = getPropertiesBySubmitter(agent.id).length;
                return (
                  <TableRow
                    key={agent.id}
                    hover
                    sx={{ cursor: "pointer" }}
                    onClick={() => navigate(`/owners-agents/agent/${agent.id}`)}
                  >
                    <TableCell>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                        <Avatar sx={{ bgcolor: "primary.main", color: "#fff", fontWeight: 700 }}>
                          {agent.name[0]}
                        </Avatar>
                        <Box>
                          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                            {agent.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" sx={{ fontFamily: "monospace" }}>
                            {agent.id} · {agent.city}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip
                        icon={<SupportAgentIcon fontSize="small" />}
                        label={agent.agencyName}
                        size="small"
                        variant="outlined"
                        sx={{ fontWeight: 600 }}
                      />
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: "flex", flexDirection: "column", gap: 0.25 }}>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                          <EmailIcon sx={{ fontSize: 14, color: "primary.main" }} />
                          <Typography variant="caption">{agent.email}</Typography>
                        </Box>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                          <PhoneIcon sx={{ fontSize: 14, color: "primary.main" }} />
                          <Typography variant="caption">{agent.phone}</Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {agent.specialization}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>
                        {listingCount}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                        <Rating value={agent.rating} precision={0.1} readOnly size="small" />
                        <Typography variant="caption" sx={{ fontWeight: 700 }}>
                          ({agent.rating})
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip label={agent.status} size="small" color="success" sx={{ fontWeight: 700 }} />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {formatLoginAt(agent.lastLoginAt)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                      <Button
                        size="small"
                        startIcon={<VisibilityOutlinedIcon />}
                        onClick={() => navigate(`/owners-agents/agent/${agent.id}`)}
                      >
                        Details
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Dialog open={ownerOpen} onClose={() => setOwnerOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Add owner</DialogTitle>
        <Box component="form" onSubmit={submitOwner}>
          <DialogContent sx={{ display: "grid", gap: 2 }}>
            <TextField label="Full name" required fullWidth value={ownerName} onChange={(e) => setOwnerName(e.target.value)} />
            <TextField label="Email" type="email" required fullWidth value={ownerEmail} onChange={(e) => setOwnerEmail(e.target.value)} />
            <TextField label="Phone" fullWidth value={ownerPhone} onChange={(e) => setOwnerPhone(e.target.value)} />
            <TextField label="City" fullWidth value={ownerCity} onChange={(e) => setOwnerCity(e.target.value)} />
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => setOwnerOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained">
              Save owner
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <Dialog open={agentOpen} onClose={() => setAgentOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Add agent</DialogTitle>
        <Box component="form" onSubmit={submitAgent}>
          <DialogContent sx={{ display: "grid", gap: 2 }}>
            <TextField label="Full name" required fullWidth value={agentName} onChange={(e) => setAgentName(e.target.value)} />
            <TextField label="Agency" fullWidth value={agencyName} onChange={(e) => setAgencyName(e.target.value)} />
            <TextField label="Email" type="email" required fullWidth value={agentEmail} onChange={(e) => setAgentEmail(e.target.value)} />
            <TextField label="Phone" fullWidth value={agentPhone} onChange={(e) => setAgentPhone(e.target.value)} />
            <TextField label="Specialization" fullWidth value={specialization} onChange={(e) => setSpecialization(e.target.value)} />
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => setAgentOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained">
              Save agent
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Box>
  );
}
