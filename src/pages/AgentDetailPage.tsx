import { useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Avatar,
  Box,
  Button,
  Card,
  Chip,
  Divider,
  Rating,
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
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import { useAdminData } from "../context/AdminDataContext";
import { PageHeader } from "../components/PageHeader";
import { StatusChip } from "../components/SectionCard";
import { PartnerKycPanel } from "../components/PartnerKycPanel";
import { LoginHistoryPanel, formatLoginAt } from "../components/LoginHistoryPanel";

export function AgentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getAgentById, getPropertiesBySubmitter, getInquiriesForProperties } = useAdminData();
  const agent = getAgentById(id || "");

  const properties = useMemo(
    () => (agent ? getPropertiesBySubmitter(agent.id) : []),
    [agent, getPropertiesBySubmitter],
  );

  const inquiries = useMemo(
    () => getInquiriesForProperties(properties.map((p) => p.id)),
    [properties, getInquiriesForProperties],
  );

  if (!agent) {
    return (
      <Box>
        <Typography variant="h5">Agent not found</Typography>
        <Button sx={{ mt: 2 }} startIcon={<ArrowBackIcon />} onClick={() => navigate("/owners-agents")}>
          Back to owners & agents
        </Button>
      </Box>
    );
  }

  const liveCount = properties.filter((p) => p.availability === "Live").length;
  const pendingCount = properties.filter((p) => p.availability === "Pending Verification").length;

  return (
    <Box>
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate("/owners-agents")}
        sx={{ mb: 1.5 }}
      >
        Back to owners & agents
      </Button>

      <PageHeader
        title={agent.name}
        subtitle={`Agent · ${agent.id} · Registered ${agent.registeredDate}`}
        action={<StatusChip label={agent.accountStatus} />}
      />

      <PartnerKycPanel partnerType="agent" partner={agent} />

      <LoginHistoryPanel userId={agent.id} />

      <Card sx={{ p: 2, mb: 2 }}>
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            alignItems: { md: "center" },
            gap: 2,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, flex: 1, minWidth: 0 }}>
            <Avatar sx={{ width: 52, height: 52, bgcolor: "primary.main", color: "#fff", fontWeight: 800 }}>
              {agent.name[0]}
            </Avatar>
            <Box sx={{ minWidth: 0 }}>
              <Stack direction="row" spacing={1} sx={{ alignItems: "center", flexWrap: "wrap", gap: 0.5 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                  {agent.name}
                </Typography>
                <StatusChip label={agent.status} />
                <Chip
                  label={agent.documentsVerified ? "Docs verified" : "Docs pending"}
                  size="small"
                  color={agent.documentsVerified ? "success" : "warning"}
                  sx={{ fontWeight: 700, height: 22 }}
                />
              </Stack>
              <Stack direction="row" spacing={1.5} sx={{ flexWrap: "wrap", gap: 0.5, color: "text.secondary" }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.4 }}>
                  <EmailIcon sx={{ fontSize: 14, color: "primary.main" }} />
                  <Typography variant="caption">{agent.email}</Typography>
                </Box>
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.4 }}>
                  <PhoneIcon sx={{ fontSize: 14, color: "primary.main" }} />
                  <Typography variant="caption">{agent.phone}</Typography>
                </Box>
              </Stack>
            </Box>
          </Box>

          <Divider orientation="vertical" flexItem sx={{ display: { xs: "none", md: "block" } }} />

          <Box sx={{ display: "flex", gap: 2.5, flexWrap: "wrap", alignItems: "flex-start" }}>
            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, display: "block" }}>
                AGENCY
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 700 }}>
                {agent.agencyName}
              </Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, display: "block" }}>
                BASE CITY
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 700 }}>
                {agent.city}
              </Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, display: "block" }}>
                RATING
              </Typography>
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                <Rating value={agent.rating} precision={0.1} readOnly size="small" />
                <Typography variant="caption" sx={{ fontWeight: 800 }}>
                  {agent.rating}
                </Typography>
              </Box>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, display: "block" }}>
                DEALS CLOSED
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 800 }}>
                {agent.totalDealsClosed}
              </Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, display: "block" }}>
                LAST LOGIN
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 700 }}>
                {formatLoginAt(agent.lastLoginAt)}
              </Typography>
            </Box>
          </Box>
        </Box>

        <Divider sx={{ my: 1.75 }} />

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr 1fr" },
            gap: 1.5,
            mb: 1.75,
          }}
        >
          <Box>
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
              SPECIALIZATION
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {agent.specialization}
            </Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
              EXPERIENCE
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {agent.experienceYears} years
            </Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
              RERA ID
            </Typography>
            <Typography variant="body2" sx={{ fontFamily: "monospace", fontWeight: 600 }}>
              {agent.reraId || "—"}
            </Typography>
          </Box>
          {agent.address ? (
            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                OFFICE ADDRESS
              </Typography>
              <Typography variant="body2">{agent.address}</Typography>
            </Box>
          ) : null}
          <Box>
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
              CITIES SERVED
            </Typography>
            <Stack direction="row" spacing={0.5} sx={{ flexWrap: "wrap", gap: 0.5, mt: 0.5 }}>
              {agent.citiesServed.map((c) => (
                <Chip key={c} label={c} size="small" sx={{ fontWeight: 600, borderRadius: "8px" }} />
              ))}
            </Stack>
          </Box>
          {agent.bio ? (
            <Box sx={{ gridColumn: { sm: "1 / -1" } }}>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                BIO
              </Typography>
              <Typography variant="body2">{agent.bio}</Typography>
            </Box>
          ) : null}
        </Box>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr 1fr", sm: "repeat(4, 1fr)" },
            gap: 1.25,
          }}
        >
          {[
            { label: "Registered properties", value: properties.length },
            { label: "Live listings", value: liveCount },
            { label: "Pending verification", value: pendingCount },
            { label: "Inquiries on listings", value: inquiries.length },
          ].map((stat) => (
            <Box
              key={stat.label}
              sx={{
                px: 1.5,
                py: 1.25,
                borderRadius: "8px",
                bgcolor: "background.default",
                border: "1px solid",
                borderColor: "divider",
              }}
            >
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                {stat.label}
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 800, lineHeight: 1.2, mt: 0.25 }}>
                {stat.value}
              </Typography>
            </Box>
          ))}
        </Box>
      </Card>

      <Card sx={{ mb: 2, overflow: "hidden" }}>
        <Box sx={{ px: 2, py: 1.5, borderBottom: "1px solid", borderColor: "divider" }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
            Registered properties
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Listings this agent submitted on behalf of sellers
          </Typography>
        </Box>
        {properties.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ p: 2.5, textAlign: "center" }}>
            No properties registered by this agent yet.
          </Typography>
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Property</TableCell>
                  <TableCell>City / Type</TableCell>
                  <TableCell>Purpose</TableCell>
                  <TableCell>Price</TableCell>
                  <TableCell>Availability</TableCell>
                  <TableCell>Featured</TableCell>
                  <TableCell>Submitted</TableCell>
                  <TableCell align="right">Open</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {properties.map((p) => (
                  <TableRow
                    key={p.id}
                    hover
                    sx={{ cursor: "pointer" }}
                    onClick={() => navigate(`/properties/${p.id}`)}
                  >
                    <TableCell>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
                        <Box
                          component="img"
                          src={p.image}
                          alt=""
                          sx={{
                            width: 48,
                            height: 36,
                            borderRadius: 1,
                            objectFit: "cover",
                            border: "1px solid",
                            borderColor: "divider",
                          }}
                        />
                        <Box sx={{ minWidth: 0 }}>
                          <Typography variant="subtitle2" noWrap sx={{ maxWidth: 220, fontWeight: 700 }}>
                            {p.title}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" sx={{ fontFamily: "monospace" }}>
                            {p.id}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {p.city}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {p.category}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <StatusChip label={p.listingPurpose} />
                    </TableCell>
                    <TableCell>
                      <Typography variant="subtitle2" color="primary.dark" sx={{ fontWeight: 800 }}>
                        {p.formattedPrice}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <StatusChip label={p.availability} />
                    </TableCell>
                    <TableCell>
                      <Typography variant="caption" sx={{ fontWeight: 700 }}>
                        {p.isFeatured ? "Yes" : "—"}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="caption">{p.createdAt}</Typography>
                    </TableCell>
                    <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                      <Button
                        size="small"
                        startIcon={<VisibilityOutlinedIcon />}
                        onClick={() => navigate(`/properties/${p.id}`)}
                      >
                        Details
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Card>

      <Card sx={{ overflow: "hidden" }}>
        <Box sx={{ px: 2, py: 1.5, borderBottom: "1px solid", borderColor: "divider" }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
            Inquiries on agent listings
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Leads generated on properties this agent registered
          </Typography>
        </Box>
        {inquiries.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ p: 2.5, textAlign: "center" }}>
            No inquiries on this agent&apos;s listings yet.
          </Typography>
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>When</TableCell>
                  <TableCell>Property</TableCell>
                  <TableCell>Buyer</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell>Priority</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Staff</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {inquiries.map((inq) => (
                  <TableRow key={inq.id} hover>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>
                        {inq.createdAt}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ fontFamily: "monospace" }}>
                        {inq.id}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography
                        variant="subtitle2"
                        sx={{ fontWeight: 700, cursor: "pointer" }}
                        onClick={() => navigate(`/properties/${inq.propertyId}`)}
                      >
                        {inq.propertyTitle}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {inq.customerName}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {inq.customerPhone}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="caption" sx={{ fontWeight: 600 }}>
                        {inq.inquiryType}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <StatusChip label={inq.priority} />
                    </TableCell>
                    <TableCell>
                      <StatusChip label={inq.status} />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{inq.assignedStaffName || "—"}</Typography>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Card>
    </Box>
  );
}
