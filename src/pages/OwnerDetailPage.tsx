import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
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
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import BlockIcon from "@mui/icons-material/Block";
import LockOpenIcon from "@mui/icons-material/LockOpen";
import { useAdminData } from "../context/AdminDataContext";
import { PageHeader } from "../components/PageHeader";
import { StatusChip } from "../components/SectionCard";
import { PartnerKycPanel } from "../components/PartnerKycPanel";
import { LoginHistoryPanel, formatLoginAt } from "../components/LoginHistoryPanel";

function MetaCell({ label, value, emphasize }: { label: string; value?: string; emphasize?: "ok" | "warn" }) {
  return (
    <Box>
      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ fontWeight: 700, display: "block", letterSpacing: 0.4 }}
      >
        {label}
      </Typography>
      <Typography
        variant="body2"
        sx={{
          fontWeight: 700,
          color:
            emphasize === "ok" ? "success.main" : emphasize === "warn" ? "warning.main" : "text.primary",
        }}
      >
        {value?.trim() ? value : "—"}
      </Typography>
    </Box>
  );
}

export function OwnerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    getOwnerById,
    getPropertiesBySubmitter,
    getInquiriesForProperties,
    setPartnerAccountStatus,
  } = useAdminData();
  const owner = getOwnerById(id || "");

  const [blockOpen, setBlockOpen] = useState(false);
  const [blockReason, setBlockReason] = useState("");

  const properties = useMemo(
    () => (owner ? getPropertiesBySubmitter(owner.id) : []),
    [owner, getPropertiesBySubmitter],
  );

  const inquiries = useMemo(
    () => getInquiriesForProperties(properties.map((p) => p.id)),
    [properties, getInquiriesForProperties],
  );

  if (!owner) {
    return (
      <Box>
        <Typography variant="h5">Owner not found</Typography>
        <Button sx={{ mt: 2 }} startIcon={<ArrowBackIcon />} onClick={() => navigate("/owners-agents")}>
          Back to owners & agents
        </Button>
      </Box>
    );
  }

  const blocked = owner.accountStatus === "Blocked";
  const liveCount = properties.filter((p) => p.availability === "Live").length;
  const pendingCount = properties.filter((p) => p.availability === "Pending Verification").length;
  const soldCount = properties.filter((p) => p.availability === "Sold" || p.availability === "Reserved").length;

  return (
    <Box sx={{ pb: 3 }}>
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate("/owners-agents")}
        sx={{ mb: 1.5 }}
      >
        Back to owners & agents
      </Button>

      <PageHeader
        title={owner.name}
        subtitle={`Property owner · ${owner.id} · Registered ${owner.registeredDate}`}
        action={
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
            <StatusChip label={owner.idVerificationStatus} />
            <Chip
              label={blocked ? "Blocked" : "Active"}
              color={blocked ? "error" : "success"}
              size="small"
              sx={{ fontWeight: 700 }}
            />
            {blocked ? (
              <Button
                size="small"
                variant="outlined"
                startIcon={<LockOpenIcon />}
                onClick={() => setPartnerAccountStatus("owner", owner.id, "Active")}
              >
                Unblock
              </Button>
            ) : (
              <Button
                size="small"
                color="error"
                variant="outlined"
                startIcon={<BlockIcon />}
                onClick={() => {
                  setBlockReason("");
                  setBlockOpen(true);
                }}
              >
                Block
              </Button>
            )}
          </Stack>
        }
      />

      {/* Profile summary */}
      <Card sx={{ p: 2.5, mb: 2, border: "1px solid", borderColor: "divider", boxShadow: "none" }}>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "minmax(240px, 1.1fr) auto minmax(0, 1.4fr)" },
            gap: 2.5,
            alignItems: "center",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.75, minWidth: 0 }}>
            <Avatar
              sx={{
                width: 64,
                height: 64,
                bgcolor: "rgba(200,155,60,0.18)",
                color: "primary.main",
                fontWeight: 800,
                fontSize: "1.4rem",
              }}
            >
              {owner.name[0]}
            </Avatar>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="h6" sx={{ fontWeight: 800, lineHeight: 1.2 }}>
                {owner.name}
              </Typography>
              <Stack spacing={0.35} sx={{ mt: 0.75, color: "text.secondary" }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.6, minWidth: 0 }}>
                  <EmailIcon sx={{ fontSize: 15, color: "primary.main", flexShrink: 0 }} />
                  <Typography variant="body2" noWrap>
                    {owner.email || "—"}
                  </Typography>
                </Box>
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.6 }}>
                  <PhoneIcon sx={{ fontSize: 15, color: "primary.main", flexShrink: 0 }} />
                  <Typography variant="body2">{owner.phone || "—"}</Typography>
                </Box>
              </Stack>
            </Box>
          </Box>

          <Divider orientation="vertical" flexItem sx={{ display: { xs: "none", md: "block" } }} />

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr 1fr", sm: "repeat(3, minmax(0, 1fr))", md: "repeat(5, minmax(0, 1fr))" },
              gap: 2,
            }}
          >
            <MetaCell label="CITY" value={owner.city} />
            <MetaCell label="PORTFOLIO" value={owner.portfolioValue} />
            <MetaCell label="PREFERRED CONTACT" value={owner.preferredContact} />
            <MetaCell label="LAST LOGIN" value={formatLoginAt(owner.lastLoginAt)} />
            <MetaCell
              label="BANK"
              value={owner.bankVerified ? "Verified" : "Pending"}
              emphasize={owner.bankVerified ? "ok" : "warn"}
            />
          </Box>
        </Box>

        {(owner.address || owner.panLast4 || owner.aadhaarLast4 || owner.notes || blocked) && (
          <>
            <Divider sx={{ my: 2 }} />
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr 1fr" },
                gap: 1.75,
              }}
            >
              {owner.address ? (
                <Box>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                    ADDRESS
                  </Typography>
                  <Typography variant="body2">{owner.address}</Typography>
                </Box>
              ) : null}
              {owner.panLast4 ? (
                <Box>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                    PAN (last 4)
                  </Typography>
                  <Typography variant="body2" sx={{ fontFamily: "monospace" }}>
                    ****{owner.panLast4}
                  </Typography>
                </Box>
              ) : null}
              {owner.aadhaarLast4 ? (
                <Box>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                    AADHAAR (last 4)
                  </Typography>
                  <Typography variant="body2" sx={{ fontFamily: "monospace" }}>
                    ****{owner.aadhaarLast4}
                  </Typography>
                </Box>
              ) : (
                <Box>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                    AADHAAR
                  </Typography>
                  <Typography variant="body2" color="warning.main" sx={{ fontWeight: 700 }}>
                    Not on profile
                  </Typography>
                </Box>
              )}
              {owner.notes ? (
                <Box sx={{ gridColumn: { sm: "1 / -1" } }}>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                    INTERNAL NOTES
                  </Typography>
                  <Typography variant="body2">{owner.notes}</Typography>
                </Box>
              ) : null}
              {blocked && owner.blockReason ? (
                <Box sx={{ gridColumn: { sm: "1 / -1" } }}>
                  <Typography variant="caption" color="error.main" sx={{ fontWeight: 700 }}>
                    BLOCK REASON
                  </Typography>
                  <Typography variant="body2" color="error.main">
                    {owner.blockReason}
                  </Typography>
                </Box>
              ) : null}
            </Box>
          </>
        )}

        <Divider sx={{ my: 2 }} />

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr 1fr", sm: "repeat(4, 1fr)" },
            gap: 1.25,
          }}
        >
          {[
            { label: "Registered properties", value: properties.length },
            { label: "Live", value: liveCount },
            { label: "Pending verification", value: pendingCount },
            { label: "Inquiries on listings", value: inquiries.length },
          ].map((stat) => (
            <Box
              key={stat.label}
              sx={{
                px: 1.5,
                py: 1.25,
                borderRadius: 1,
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

      <PartnerKycPanel partnerType="owner" partner={owner} showAccountControls={false} />

      <LoginHistoryPanel userId={owner.id} />

      <Card sx={{ mb: 2, overflow: "hidden", border: "1px solid", borderColor: "divider", boxShadow: "none" }}>
        <Box sx={{ px: 2.25, py: 1.75, borderBottom: "1px solid", borderColor: "divider" }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
            Registered properties
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Listings this owner submitted for approval / publish
          </Typography>
        </Box>
        {properties.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ p: 2.5, textAlign: "center" }}>
            No properties registered yet.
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

      <Card sx={{ overflow: "hidden", border: "1px solid", borderColor: "divider", boxShadow: "none" }}>
        <Box sx={{ px: 2.25, py: 1.75, borderBottom: "1px solid", borderColor: "divider" }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
            Inquiries on owner listings
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Buyer interest on properties registered by this owner ({soldCount} reserved/sold)
          </Typography>
        </Box>
        {inquiries.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ p: 2.5, textAlign: "center" }}>
            No inquiries on this owner&apos;s listings yet.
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
                      <Typography variant="caption" color="text.secondary">
                        {inq.propertyId}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {inq.customerName}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {inq.customerEmail}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="caption" sx={{ fontWeight: 600 }}>
                        {inq.inquiryType}
                      </Typography>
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

      <Dialog open={blockOpen} onClose={() => setBlockOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle>Block owner</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
            Blocked owners cannot use the portal until unblocked.
          </Typography>
          <TextField
            fullWidth
            size="small"
            multiline
            minRows={2}
            label="Block reason"
            value={blockReason}
            onChange={(e) => setBlockReason(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setBlockOpen(false)}>Cancel</Button>
          <Button
            color="error"
            variant="contained"
            onClick={() => {
              setPartnerAccountStatus("owner", owner.id, "Blocked", blockReason || "Blocked by admin");
              setBlockOpen(false);
              setBlockReason("");
            }}
          >
            Block account
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
