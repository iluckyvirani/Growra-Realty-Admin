import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link as RouterLink, useNavigate, useParams } from "react-router-dom";
import {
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
import StarIcon from "@mui/icons-material/Star";
import StarBorderIcon from "@mui/icons-material/StarBorder";
import AssignmentIndIcon from "@mui/icons-material/AssignmentInd";
import TaskAltIcon from "@mui/icons-material/TaskAlt";
import HomeWorkOutlinedIcon from "@mui/icons-material/HomeWorkOutlined";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import TuneOutlinedIcon from "@mui/icons-material/TuneOutlined";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import ChecklistOutlinedIcon from "@mui/icons-material/ChecklistOutlined";
import VideocamOutlinedIcon from "@mui/icons-material/VideocamOutlined";
import { useAdminData } from "../context/AdminDataContext";
import type { PropertyAvailability } from "../context/AdminDataContext";
import { useAuth } from "../context/AuthContext";
import { PageHeader } from "../components/PageHeader";
import { StatusChip } from "../components/SectionCard";
import { LiveLocationCard } from "../components/LiveLocationCard";
import { adminPropertiesApi } from "../lib/admin-properties-api";
import type { PropertyItem } from "../data/mockData";

const AVAILABILITY_OPTIONS: PropertyAvailability[] = [
  "Pending Verification",
  "Live",
  "Reserved",
  "Sold",
  "Rejected",
];

function DetailCard({
  title,
  icon,
  children,
  action,
}: {
  title: string;
  icon?: ReactNode;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <Card
      sx={{
        p: 2.25,
        height: "100%",
        display: "flex",
        flexDirection: "column",
        border: "1px solid",
        borderColor: "divider",
        boxShadow: "none",
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1.5,
          mb: 1.75,
          pb: 1.25,
          borderBottom: "1px solid",
          borderColor: "divider",
        }}
      >
        <Stack direction="row" spacing={1} alignItems="center" sx={{ minWidth: 0 }}>
          {icon ? (
            <Box sx={{ color: "primary.main", display: "flex", alignItems: "center" }}>{icon}</Box>
          ) : null}
          <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
            {title}
          </Typography>
        </Stack>
        {action}
      </Box>
      <Box sx={{ flex: 1 }}>{children}</Box>
    </Card>
  );
}

function SpecTile({ label, value }: { label: string; value: string }) {
  return (
    <Box
      sx={{
        p: 1.5,
        borderRadius: 1,
        bgcolor: "background.default",
        border: "1px solid",
        borderColor: "divider",
        minHeight: 72,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
      }}
    >
      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.4, mb: 0.35 }}
      >
        {label}
      </Typography>
      <Typography variant="body1" sx={{ fontWeight: 700 }}>
        {value}
      </Typography>
    </Box>
  );
}

function KvRow({ label, value }: { label: string; value?: string | number | null }) {
  if (value === undefined || value === null || value === "") return null;
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: "120px 1fr",
        gap: 1,
        py: 0.9,
        borderBottom: "1px solid",
        borderColor: "divider",
        "&:last-child": { borderBottom: "none" },
      }}
    >
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="body2" sx={{ fontWeight: 600 }}>
        {value}
      </Typography>
    </Box>
  );
}

function pickDetails(base: PropertyItem, overlay: PropertyItem): PropertyItem {
  const prefer = <T,>(a: T | undefined | null, b: T | undefined | null, fallback: T): T => {
    if (a !== undefined && a !== null && a !== "") return a as T;
    if (b !== undefined && b !== null && b !== "") return b as T;
    return fallback;
  };
  return {
    ...base,
    ...overlay,
    description: prefer(overlay.description, base.description, ""),
    images:
      overlay.images && overlay.images.length > 0
        ? overlay.images
        : base.images && base.images.length > 0
          ? base.images
          : undefined,
    videoUrl: prefer(overlay.videoUrl, base.videoUrl, undefined as unknown as string) || undefined,
    address: prefer(overlay.address, base.address, undefined as unknown as string) || undefined,
    state: prefer(overlay.state, base.state, undefined as unknown as string) || undefined,
    pincode: prefer(overlay.pincode, base.pincode, undefined as unknown as string) || undefined,
    facing: prefer(overlay.facing, base.facing, undefined as unknown as string) || undefined,
    furnished: prefer(overlay.furnished, base.furnished, undefined as unknown as string) || undefined,
    possession: prefer(overlay.possession, base.possession, undefined as unknown as string) || undefined,
    constructionStatus:
      prefer(overlay.constructionStatus, base.constructionStatus, undefined as unknown as string) ||
      undefined,
    floors: overlay.floors ?? base.floors,
    parking: overlay.parking ?? base.parking,
    balconies: overlay.balconies ?? base.balconies,
    carpetArea: overlay.carpetArea ?? base.carpetArea,
    pricePerSqft: overlay.pricePerSqft ?? base.pricePerSqft,
    amenities:
      overlay.amenities && overlay.amenities.length > 0
        ? overlay.amenities
        : base.amenities && base.amenities.length > 0
          ? base.amenities
          : [],
    tags:
      overlay.tags && overlay.tags.length > 0
        ? overlay.tags
        : base.tags && base.tags.length > 0
          ? base.tags
          : [],
    staffNote: prefer(overlay.staffNote, base.staffNote, undefined as unknown as string) || undefined,
  };
}

export function PropertyDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { session, isStaff } = useAuth();
  const {
    getPropertyById,
    staffList,
    updatePropertyAvailability,
    togglePropertyFeatured,
    assignPropertyToStaff,
    completePropertyAssignment,
    addPropertyActivity,
  } = useAdminData();

  const fromList = getPropertyById(id || "");
  const [fetched, setFetched] = useState<PropertyItem | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [activeImage, setActiveImage] = useState(0);
  const [assignOpen, setAssignOpen] = useState(false);
  const [staffId, setStaffId] = useState("");
  const [assignNote, setAssignNote] = useState("");
  const [completeOpen, setCompleteOpen] = useState(false);
  const [completeNote, setCompleteNote] = useState("");
  const [noteText, setNoteText] = useState("");

  useEffect(() => {
    if (!id || !session?.token) return;
    let cancelled = false;
    setLoadError(false);
    adminPropertiesApi
      .get(id, session.token)
      .then((res) => {
        if (!cancelled && res.data) setFetched(res.data);
      })
      .catch(() => {
        if (!cancelled) setLoadError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [id, session?.token]);

  const property = useMemo(() => {
    if (fetched && fromList) return pickDetails(fetched, fromList);
    return fetched ?? fromList;
  }, [fetched, fromList]);

  const activeAssignment = useMemo(
    () => property?.assignmentHistory?.find((h) => h.status === "In Progress"),
    [property],
  );

  const gallery = useMemo(() => {
    if (!property) return [] as string[];
    const imgs = property.images?.filter(Boolean) ?? [];
    if (imgs.length > 0) return imgs;
    return property.image ? [property.image] : [];
  }, [property]);

  useEffect(() => {
    setActiveImage(0);
  }, [property?.id]);

  if (!property) {
    return (
      <Box>
        <Typography variant="h5">{loadError ? "Property not found" : "Loading property…"}</Typography>
        <Button sx={{ mt: 2 }} startIcon={<ArrowBackIcon />} onClick={() => navigate("/properties")}>
          Back to properties
        </Button>
      </Box>
    );
  }

  const assignmentHistory = property.assignmentHistory ?? [];
  const activityLogs = property.activityLogs ?? [];
  const amenities = property.amenities ?? [];
  const tags = property.tags ?? [];
  const addressLine = [property.address, property.location, property.city, property.state, property.pincode]
    .filter(Boolean)
    .join(", ");

  const areaLabel = `${(property.areaSqft ?? 0).toLocaleString("en-IN")} sqft`;

  return (
    <Box sx={{ pb: 3 }}>
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate("/properties")}
        sx={{ mb: 1.5 }}
      >
        Back to properties
      </Button>

      <PageHeader
        title={property.title}
        subtitle={`${property.id} · ${property.location}, ${property.city}`}
        action={
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            {!isStaff ? (
              <Button
                variant={property.isFeatured ? "contained" : "outlined"}
                startIcon={property.isFeatured ? <StarIcon /> : <StarBorderIcon />}
                onClick={() => togglePropertyFeatured(property.id)}
              >
                {property.isFeatured ? "Featured" : "Make featured"}
              </Button>
            ) : null}
            {!isStaff ? (
              <Button
                variant="outlined"
                startIcon={<AssignmentIndIcon />}
                onClick={() => {
                  setStaffId(property.assignedStaffId || "");
                  setAssignOpen(true);
                }}
              >
                Assign staff
              </Button>
            ) : null}
            {activeAssignment ? (
              <Button
                variant="contained"
                color="success"
                startIcon={<TaskAltIcon />}
                onClick={() => setCompleteOpen(true)}
              >
                Mark work done
              </Button>
            ) : null}
          </Stack>
        }
      />

      {/* Hero: media + summary */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "1.35fr 1fr" },
          gap: 2,
          mb: 2,
          alignItems: "stretch",
        }}
      >
        <Card
          sx={{
            overflow: "hidden",
            border: "1px solid",
            borderColor: "divider",
            boxShadow: "none",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {gallery.length > 0 ? (
            <Box
              component="img"
              src={gallery[activeImage] ?? gallery[0]}
              alt={property.title}
              sx={{ width: "100%", height: { xs: 220, md: 300 }, objectFit: "cover", display: "block" }}
            />
          ) : (
            <Box
              sx={{
                height: { xs: 180, md: 240 },
                bgcolor: "background.default",
                display: "grid",
                placeItems: "center",
              }}
            >
              <Typography color="text.secondary">No photos uploaded</Typography>
            </Box>
          )}
          {gallery.length > 1 ? (
            <Stack direction="row" spacing={1} sx={{ p: 1.5, overflowX: "auto" }}>
              {gallery.map((url, i) => (
                <Box
                  key={`${url}-${i}`}
                  component="button"
                  type="button"
                  onClick={() => setActiveImage(i)}
                  sx={{
                    p: 0,
                    border: "2px solid",
                    borderColor: i === activeImage ? "primary.main" : "divider",
                    borderRadius: 1,
                    overflow: "hidden",
                    cursor: "pointer",
                    bgcolor: "transparent",
                    flexShrink: 0,
                  }}
                >
                  <Box
                    component="img"
                    src={url}
                    alt=""
                    sx={{ width: 76, height: 54, objectFit: "cover", display: "block" }}
                  />
                </Box>
              ))}
            </Stack>
          ) : null}
        </Card>

        <Card
          sx={{
            p: 2.5,
            border: "1px solid",
            borderColor: "divider",
            boxShadow: "none",
            display: "flex",
            flexDirection: "column",
            gap: 2,
          }}
        >
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <StatusChip label={property.availability} />
            <StatusChip label={property.listingPurpose} />
            <Chip label={property.category} size="small" variant="outlined" />
            {property.isFeatured ? <StatusChip label="Featured" /> : null}
          </Stack>

          <Box>
            <Typography variant="h3" color="primary.dark" sx={{ fontWeight: 800, lineHeight: 1.1 }}>
              {property.formattedPrice}
            </Typography>
            {property.pricePerSqft ? (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                ₹{property.pricePerSqft.toLocaleString("en-IN")} / sqft
              </Typography>
            ) : null}
          </Box>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
              gap: 1.25,
            }}
          >
            <SpecTile label="Area" value={areaLabel} />
            <SpecTile
              label="Layout"
              value={
                property.bedrooms > 0
                  ? `${property.bedrooms} BHK · ${property.bathrooms} Bath`
                  : property.category
              }
            />
            <SpecTile label="City" value={property.city || "—"} />
            <SpecTile label="Locality" value={property.location || "—"} />
          </Box>

          <Box
            sx={{
              mt: "auto",
              p: 1.75,
              borderRadius: 1,
              bgcolor: "background.default",
              border: "1px solid",
              borderColor: "divider",
            }}
          >
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.4 }}
            >
              Submitted by
            </Typography>
            <Typography variant="body1" sx={{ fontWeight: 700, mt: 0.35 }}>
              {property.submitterType}: {property.submitterName}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Created {property.createdAt}
            </Typography>
          </Box>
        </Card>
      </Box>

      {/* Listing details cards */}
      <Typography variant="overline" color="text.secondary" sx={{ display: "block", mb: 1, fontWeight: 700 }}>
        Listing details
      </Typography>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "1fr 1fr", xl: "1fr 1fr 1fr" },
          gap: 2,
          mb: 2,
          alignItems: "stretch",
        }}
      >
        <DetailCard title="Description" icon={<DescriptionOutlinedIcon fontSize="small" />}>
          {property.description ? (
            <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: "pre-wrap", lineHeight: 1.7 }}>
              {property.description}
            </Typography>
          ) : (
            <Typography variant="body2" color="text.secondary">
              No description provided by the submitter.
            </Typography>
          )}
        </DetailCard>

        <DetailCard title="Property specs" icon={<HomeWorkOutlinedIcon fontSize="small" />}>
          <KvRow label="Purpose" value={property.listingPurpose} />
          <KvRow label="Type" value={property.category} />
          <KvRow label="BHK" value={property.bedrooms > 0 ? `${property.bedrooms} BHK` : null} />
          <KvRow label="Bathrooms" value={property.bathrooms || null} />
          <KvRow label="Balconies" value={property.balconies} />
          <KvRow label="Built-up" value={areaLabel} />
          <KvRow
            label="Carpet"
            value={
              property.carpetArea ? `${property.carpetArea.toLocaleString("en-IN")} sqft` : null
            }
          />
        </DetailCard>

        <DetailCard title="Features" icon={<TuneOutlinedIcon fontSize="small" />}>
          <KvRow label="Facing" value={property.facing} />
          <KvRow label="Furnished" value={property.furnished} />
          <KvRow label="Possession" value={property.possession} />
          <KvRow label="Construction" value={property.constructionStatus} />
          <KvRow label="Floors" value={property.floors} />
          <KvRow label="Parking" value={property.parking} />
          <KvRow label="Listing ID" value={property.id} />
        </DetailCard>

        <DetailCard title="Address & location" icon={<PlaceOutlinedIcon fontSize="small" />}>
          {addressLine ? (
            <Typography variant="body2" sx={{ mb: 1.5, lineHeight: 1.65, fontWeight: 500 }}>
              {addressLine}
            </Typography>
          ) : (
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
              No full address saved.
            </Typography>
          )}
          <KvRow label="Locality" value={property.location} />
          <KvRow label="City" value={property.city} />
          <KvRow label="State" value={property.state} />
          <KvRow label="Pincode" value={property.pincode} />
          {property.coordinates ? (
            <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1.25, fontFamily: "monospace" }}>
              Pin: {property.coordinates.lat.toFixed(5)}, {property.coordinates.lng.toFixed(5)}
            </Typography>
          ) : null}
        </DetailCard>

        <DetailCard title="Amenities & tags" icon={<ChecklistOutlinedIcon fontSize="small" />}>
          {amenities.length > 0 ? (
            <Box sx={{ mb: tags.length > 0 ? 2 : 0 }}>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, display: "block", mb: 1 }}>
                Amenities
              </Typography>
              <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                {amenities.map((a) => (
                  <Chip key={a} label={a} size="small" />
                ))}
              </Stack>
            </Box>
          ) : (
            <Typography variant="body2" color="text.secondary" sx={{ mb: tags.length > 0 ? 2 : 0 }}>
              No amenities listed.
            </Typography>
          )}
          {tags.length > 0 ? (
            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, display: "block", mb: 1 }}>
                Tags
              </Typography>
              <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                {tags.map((t) => (
                  <Chip key={t} label={t} size="small" variant="outlined" />
                ))}
              </Stack>
            </Box>
          ) : null}
          {property.staffNote ? (
            <Box
              sx={{
                mt: 2,
                p: 1.5,
                borderRadius: 1,
                bgcolor: "rgba(217,119,6,0.08)",
                border: "1px solid",
                borderColor: "rgba(217,119,6,0.25)",
              }}
            >
              <Typography variant="caption" sx={{ fontWeight: 700, color: "#D97706" }}>
                Staff note
              </Typography>
              <Typography variant="body2" sx={{ mt: 0.35 }}>
                {property.staffNote}
              </Typography>
            </Box>
          ) : null}
        </DetailCard>

        {property.videoUrl ? (
          <DetailCard title="Property video" icon={<VideocamOutlinedIcon fontSize="small" />}>
            <Box sx={{ borderRadius: 1, overflow: "hidden", bgcolor: "common.black" }}>
              <Box
                component="video"
                src={property.videoUrl}
                controls
                sx={{ width: "100%", display: "block", maxHeight: 260 }}
              />
            </Box>
          </DetailCard>
        ) : null}
      </Box>

      {/* Admin workflow — one compact panel + map */}
      <Typography variant="overline" color="text.secondary" sx={{ display: "block", mb: 1, fontWeight: 700 }}>
        Verification & workflow
      </Typography>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "1fr 1fr" },
          gap: 2,
          mb: 2,
          alignItems: "stretch",
        }}
      >
        <Card
          sx={{
            p: 2.25,
            border: "1px solid",
            borderColor: "divider",
            boxShadow: "none",
            display: "flex",
            flexDirection: "column",
            gap: 2,
          }}
        >
          <Box>
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, display: "block", mb: 0.75 }}>
              Availability
            </Typography>
            <FormControl fullWidth size="small">
              <InputLabel>Status</InputLabel>
              <Select
                value={property.availability}
                label="Status"
                onChange={(e) =>
                  updatePropertyAvailability(
                    property.id,
                    e.target.value as PropertyAvailability,
                    `Availability set to ${e.target.value}`,
                  )
                }
              >
                {AVAILABILITY_OPTIONS.map((opt) => (
                  <MenuItem key={opt} value={opt}>
                    {opt}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>

          <Box>
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, display: "block", mb: 0.75 }}>
              Internal note
            </Typography>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1} alignItems={{ sm: "flex-start" }}>
              <TextField
                fullWidth
                size="small"
                placeholder="Add a note to activity history…"
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
              />
              <Button
                variant="contained"
                size="medium"
                disabled={!noteText.trim()}
                sx={{ flexShrink: 0, whiteSpace: "nowrap" }}
                onClick={() => {
                  addPropertyActivity(property.id, "System Admin", "Note", noteText.trim());
                  setNoteText("");
                }}
              >
                Save note
              </Button>
            </Stack>
          </Box>
        </Card>

        {property.coordinates ? (
          <LiveLocationCard
            compact
            lat={property.coordinates.lat}
            lng={property.coordinates.lng}
            label={`${property.location}, ${property.city}`}
          />
        ) : (
          <Card sx={{ p: 2.25, border: "1px solid", borderColor: "divider", boxShadow: "none" }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>
              Live location
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
              No map pin saved. {property.location}, {property.city}
            </Typography>
            <Button
              size="small"
              variant="outlined"
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${property.location}, ${property.city}`)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Search on Maps
            </Button>
          </Card>
        )}
      </Box>

      {/* History */}
      <Typography variant="overline" color="text.secondary" sx={{ display: "block", mb: 1, fontWeight: 700 }}>
        History
      </Typography>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "1fr 1fr" },
          gap: 2,
          alignItems: "start",
        }}
      >
        <DetailCard title="Assignment history">
          {assignmentHistory.length === 0 ? (
            <Typography variant="body2" color="text.secondary">
              No staff assignments yet.
            </Typography>
          ) : (
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Staff</TableCell>
                    <TableCell>Assigned</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Completed</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {[...assignmentHistory].reverse().map((h) => (
                    <TableRow key={h.id} hover>
                      <TableCell>
                        <Typography
                          variant="body2"
                          component={RouterLink}
                          to={`/staff/${h.staffId}`}
                          sx={{ color: "primary.dark", textDecoration: "none", fontWeight: 600 }}
                        >
                          {h.staffName}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                          by {h.assignedBy}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="caption">{h.assignedAt}</Typography>
                      </TableCell>
                      <TableCell>
                        <StatusChip label={h.status} />
                      </TableCell>
                      <TableCell>
                        <Typography variant="caption">{h.completedAt || "—"}</Typography>
                        {h.note ? (
                          <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                            {h.note}
                          </Typography>
                        ) : null}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </DetailCard>

        <DetailCard title="Activity timeline">
          <Stack spacing={1.25} sx={{ maxHeight: 360, overflow: "auto" }}>
            {activityLogs.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                No activity yet.
              </Typography>
            ) : (
              [...activityLogs].reverse().map((log) => (
                <Box
                  key={log.id}
                  sx={{
                    p: 1.5,
                    borderRadius: 1,
                    bgcolor: "background.default",
                    border: "1px solid",
                    borderColor: "divider",
                  }}
                >
                  <Box sx={{ display: "flex", justifyContent: "space-between", gap: 1, mb: 0.5 }}>
                    <Chip label={log.action} size="small" sx={{ fontWeight: 700 }} />
                    <Typography variant="caption" color="text.secondary">
                      {log.date}
                    </Typography>
                  </Box>
                  <Typography variant="body2">{log.detail}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {log.author}
                  </Typography>
                </Box>
              ))
            )}
          </Stack>
        </DetailCard>
      </Box>

      <Dialog open={assignOpen} onClose={() => setAssignOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Assign staff to property</DialogTitle>
        <DialogContent sx={{ display: "grid", gap: 2, pt: 1 }}>
          <FormControl fullWidth sx={{ mt: 1 }}>
            <InputLabel>Staff</InputLabel>
            <Select value={staffId} label="Staff" onChange={(e) => setStaffId(e.target.value)}>
              {staffList
                .filter((s) => s.status === "Active")
                .map((s) => (
                  <MenuItem key={s.id} value={s.id}>
                    {s.name} · {s.role}
                  </MenuItem>
                ))}
            </Select>
          </FormControl>
          <TextField
            label="Assignment note"
            fullWidth
            value={assignNote}
            onChange={(e) => setAssignNote(e.target.value)}
            placeholder="e.g. Verify RERA + site photos"
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setAssignOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            disabled={!staffId}
            onClick={() => {
              assignPropertyToStaff(property.id, staffId, assignNote || undefined);
              setAssignOpen(false);
              setAssignNote("");
            }}
          >
            Assign
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={completeOpen} onClose={() => setCompleteOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Mark assignment completed</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            multiline
            minRows={2}
            label="Completion note"
            value={completeNote}
            onChange={(e) => setCompleteNote(e.target.value)}
            sx={{ mt: 1 }}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setCompleteOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            color="success"
            onClick={() => {
              completePropertyAssignment(property.id, completeNote || undefined);
              setCompleteOpen(false);
              setCompleteNote("");
            }}
          >
            Complete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
