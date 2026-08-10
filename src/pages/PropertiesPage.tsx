import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Card,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  IconButton,
  InputAdornment,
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
  Tooltip,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import ClearIcon from "@mui/icons-material/Clear";
import FilterListOffIcon from "@mui/icons-material/FilterListOff";
import SearchIcon from "@mui/icons-material/Search";
import StarIcon from "@mui/icons-material/Star";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import { useAdminData } from "../context/AdminDataContext";
import { useAuth } from "../context/AuthContext";
import type {
  PropertyAvailability,
  PropertyCategory,
  PropertyListingPurpose,
} from "../context/AdminDataContext";
import { PageHeader } from "../components/PageHeader";
import { StatusChip } from "../components/SectionCard";

const CITIES = ["All", "Noida", "Agra", "Mumbai", "Delhi NCR", "Bengaluru"] as const;
const PURPOSES: Array<"All" | PropertyListingPurpose> = ["All", "Buy", "Rent", "Commercial", "Plot"];
const PURPOSE_TABS: { value: "All" | PropertyListingPurpose; label: string }[] = [
  { value: "All", label: "All" },
  { value: "Buy", label: "Buy" },
  { value: "Rent", label: "Rent" },
  { value: "Commercial", label: "Commercial" },
  { value: "Plot", label: "Plots / Land" },
];
const CATEGORIES: Array<"All" | PropertyCategory> = [
  "All",
  "Apartment",
  "Villa",
  "Penthouse",
  "Plot",
  "Commercial",
  "Office",
  "Shop",
  "PG",
];
const AVAILABILITIES: Array<"All" | PropertyAvailability> = [
  "All",
  "Pending Verification",
  "Live",
  "Reserved",
  "Sold",
  "Rejected",
];
const SIZE_PRESETS = [
  { label: "Any size", min: 0, max: Infinity },
  { label: "Under 1,000 sqft", min: 0, max: 1000 },
  { label: "1,000 – 2,500 sqft", min: 1000, max: 2500 },
  { label: "2,500 – 5,000 sqft", min: 2500, max: 5000 },
  { label: "Above 5,000 sqft", min: 5000, max: Infinity },
] as const;

const selectSx = {
  bgcolor: "background.paper",
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "divider" },
  "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "primary.light" },
  "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "primary.main", borderWidth: 1.5 },
} as const;

export function PropertiesPage() {
  const navigate = useNavigate();
  const { isStaff, session } = useAuth();
  const { propertiesList, staffList, addProperty, getStaffScopedProperties } = useAdminData();
  const sourceList =
    isStaff && session?.staffId ? getStaffScopedProperties(session.staffId) : propertiesList;

  const [search, setSearch] = useState("");
  const [city, setCity] = useState<(typeof CITIES)[number]>("All");
  const [purpose, setPurpose] = useState<(typeof PURPOSES)[number]>("All");
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");
  const [availability, setAvailability] = useState<(typeof AVAILABILITIES)[number]>("All");
  const [sizeIdx, setSizeIdx] = useState(0);
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [staffFilter, setStaffFilter] = useState<"All" | "Unassigned" | string>("All");

  const [addOpen, setAddOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [loc, setLoc] = useState("");
  const [newCity, setNewCity] = useState("Noida");
  const [newCategory, setNewCategory] = useState<PropertyCategory>("Apartment");
  const [newPurpose, setNewPurpose] = useState<PropertyListingPurpose>("Buy");
  const [beds, setBeds] = useState("3");
  const [baths, setBaths] = useState("2");
  const [sqft, setSqft] = useState("1500");

  const filtered = useMemo(() => {
    const size = SIZE_PRESETS[sizeIdx];
    return sourceList.filter((p) => {
      const q = search.trim().toLowerCase();
      const matchQ =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q) ||
        p.submitterName.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q);
      const matchCity = city === "All" || p.city === city;
      const matchPurpose = purpose === "All" || p.listingPurpose === purpose;
      const matchCat = category === "All" || p.category === category;
      const matchAvail = availability === "All" || p.availability === availability;
      const matchSize = p.areaSqft >= size.min && p.areaSqft < size.max;
      const matchFeat = !featuredOnly || p.isFeatured;
      const matchStaff =
        isStaff ||
        staffFilter === "All" ||
        (staffFilter === "Unassigned" && !p.assignedStaffId) ||
        p.assignedStaffId === staffFilter;
      return (
        matchQ &&
        matchCity &&
        matchPurpose &&
        matchCat &&
        matchAvail &&
        matchSize &&
        matchFeat &&
        matchStaff
      );
    });
  }, [
    sourceList,
    search,
    city,
    purpose,
    category,
    availability,
    sizeIdx,
    featuredOnly,
    staffFilter,
    isStaff,
  ]);

  const counts = useMemo(
    () => ({
      all: sourceList.length,
      pending: sourceList.filter((p) => p.availability === "Pending Verification").length,
      live: sourceList.filter((p) => p.availability === "Live").length,
      reserved: sourceList.filter((p) => p.availability === "Reserved").length,
      sold: sourceList.filter((p) => p.availability === "Sold").length,
      rejected: sourceList.filter((p) => p.availability === "Rejected").length,
    }),
    [sourceList],
  );

  const hasActiveFilters =
    search.trim() !== "" ||
    city !== "All" ||
    purpose !== "All" ||
    category !== "All" ||
    availability !== "All" ||
    sizeIdx !== 0 ||
    featuredOnly ||
    staffFilter !== "All";

  const clearFilters = () => {
    setSearch("");
    setCity("All");
    setPurpose("All");
    setCategory("All");
    setAvailability("All");
    setSizeIdx(0);
    setFeaturedOnly(false);
    setStaffFilter("All");
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !price || !loc) return;
    const priceNum = Number(price);
    addProperty({
      title,
      price: priceNum,
      formattedPrice: newPurpose === "Rent" ? `₹${priceNum.toLocaleString("en-IN")}/mo` : `₹${priceNum.toLocaleString("en-IN")}`,
      location: loc,
      city: newCity,
      type: newCategory,
      category: newCategory,
      listingPurpose: newPurpose,
      bedrooms: Number(beds) || 0,
      bathrooms: Number(baths) || 0,
      areaSqft: Number(sqft) || 0,
      submitterType: "Admin",
      submitterName: "System Super Admin",
      availability: "Live",
      image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80",
      isFeatured: false,
    });
    setAddOpen(false);
    setTitle("");
    setPrice("");
    setLoc("");
  };

  return (
    <Box>
      <PageHeader
        title="Properties"
        subtitle="Filter by city, size, type & purpose. Open a row for availability, featured flag, staff assign and full history."
        action={
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setAddOpen(true)}>
            Add property (live)
          </Button>
        }
      />

      <Card
        sx={{
          mb: 2,
          overflow: "hidden",
          border: "1px solid",
          borderColor: "divider",
          boxShadow: "0 8px 28px rgba(27,27,27,0.06)",
        }}
      >
        {/* Purpose tabs — website-style */}
        <Box
          sx={{
            px: { xs: 1.5, md: 2 },
            pt: 1.5,
            display: "flex",
            alignItems: "flex-end",
            gap: 0.5,
            overflowX: "auto",
            borderBottom: "1px solid",
            borderColor: "divider",
            bgcolor: "rgba(200,155,60,0.04)",
          }}
        >
          {PURPOSE_TABS.map((t) => {
            const active = purpose === t.value;
            return (
              <Box
                key={t.value}
                component="button"
                type="button"
                onClick={() => setPurpose(t.value)}
                sx={{
                  appearance: "none",
                  border: 0,
                  bgcolor: "transparent",
                  cursor: "pointer",
                  px: 2,
                  py: 1.25,
                  fontFamily: "inherit",
                  fontSize: 13,
                  fontWeight: active ? 800 : 600,
                  color: active ? "text.primary" : "text.secondary",
                  position: "relative",
                  whiteSpace: "nowrap",
                  "&::after": {
                    content: '""',
                    position: "absolute",
                    left: 8,
                    right: 8,
                    bottom: 0,
                    height: 2.5,
                    borderRadius: "2px 2px 0 0",
                    bgcolor: active ? "primary.main" : "transparent",
                  },
                  "&:hover": { color: "text.primary" },
                }}
              >
                {t.label}
              </Box>
            );
          })}
        </Box>

        {/* Main search + filters row */}
        <Box sx={{ p: { xs: 1.5, md: 2 } }}>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                md: "minmax(220px, 1.6fr) repeat(4, minmax(120px, 1fr))",
              },
              gap: 1.25,
              alignItems: "stretch",
            }}
          >
            <TextField
              placeholder="Search title, city, locality, submitter…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              size="small"
              sx={{
                "& .MuiOutlinedInput-root": {
                  ...selectSx,
                  bgcolor: "background.default",
                },
              }}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" sx={{ color: "primary.main" }} />
                    </InputAdornment>
                  ),
                  endAdornment: search ? (
                    <InputAdornment position="end">
                      <IconButton size="small" onClick={() => setSearch("")} edge="end">
                        <ClearIcon fontSize="small" />
                      </IconButton>
                    </InputAdornment>
                  ) : undefined,
                },
              }}
            />

            <FormControl fullWidth size="small">
              <InputLabel>City</InputLabel>
              <Select
                value={city}
                label="City"
                onChange={(e) => setCity(e.target.value as typeof city)}
                sx={selectSx}
              >
                {CITIES.map((c) => (
                  <MenuItem key={c} value={c}>
                    {c === "All" ? "All cities" : c}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth size="small">
              <InputLabel>Type</InputLabel>
              <Select
                value={category}
                label="Type"
                onChange={(e) => setCategory(e.target.value as typeof category)}
                sx={selectSx}
              >
                {CATEGORIES.map((c) => (
                  <MenuItem key={c} value={c}>
                    {c === "All" ? "All types" : c}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth size="small">
              <InputLabel>Size</InputLabel>
              <Select
                value={sizeIdx}
                label="Size"
                onChange={(e) => setSizeIdx(Number(e.target.value))}
                sx={selectSx}
              >
                {SIZE_PRESETS.map((s, i) => (
                  <MenuItem key={s.label} value={i}>
                    {s.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth size="small">
              <InputLabel>Staff</InputLabel>
              <Select
                value={staffFilter}
                label="Staff"
                onChange={(e) => setStaffFilter(e.target.value)}
                sx={selectSx}
              >
                <MenuItem value="All">All staff</MenuItem>
                <MenuItem value="Unassigned">Unassigned</MenuItem>
                <Divider />
                {staffList.map((s) => (
                  <MenuItem key={s.id} value={s.id}>
                    {s.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>

          <Divider sx={{ my: 1.75 }} />

          {/* Availability + featured + clear */}
          <Stack
            direction="row"
            spacing={1}
            sx={{ flexWrap: "wrap", gap: 1, alignItems: "center", justifyContent: "space-between" }}
          >
            <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", gap: 1, alignItems: "center" }}>
              <Typography
                variant="caption"
                sx={{ fontWeight: 700, letterSpacing: 0.6, color: "text.secondary", mr: 0.5 }}
              >
                AVAILABILITY
              </Typography>
              {[
                { label: `All (${counts.all})`, value: "All" as const },
                { label: `Pending (${counts.pending})`, value: "Pending Verification" as const },
                { label: `Live (${counts.live})`, value: "Live" as const },
                { label: `Reserved (${counts.reserved})`, value: "Reserved" as const },
                { label: `Sold (${counts.sold})`, value: "Sold" as const },
                { label: `Rejected (${counts.rejected})`, value: "Rejected" as const },
              ].map((t) => {
                const active = availability === t.value;
                return (
                  <Chip
                    key={t.value}
                    label={t.label}
                    size="small"
                    onClick={() => setAvailability(t.value)}
                    sx={{
                      fontWeight: 700,
                      borderRadius: 2,
                      bgcolor: active ? "primary.main" : "background.default",
                      color: active ? "#fff" : "text.primary",
                      border: "1px solid",
                      borderColor: active ? "primary.main" : "divider",
                      "&:hover": {
                        bgcolor: active ? "primary.dark" : "rgba(200,155,60,0.12)",
                      },
                    }}
                  />
                );
              })}
              <Chip
                icon={<StarIcon sx={{ fontSize: "16px !important" }} />}
                label="Featured"
                size="small"
                onClick={() => setFeaturedOnly((v) => !v)}
                sx={{
                  fontWeight: 700,
                  borderRadius: 2,
                  bgcolor: featuredOnly ? "rgba(200,155,60,0.18)" : "background.default",
                  color: featuredOnly ? "primary.dark" : "text.primary",
                  border: "1px solid",
                  borderColor: featuredOnly ? "primary.main" : "divider",
                  "& .MuiChip-icon": { color: featuredOnly ? "primary.main" : "text.secondary" },
                }}
              />
            </Stack>

            <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
              <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
                {filtered.length} result{filtered.length === 1 ? "" : "s"}
              </Typography>
              {hasActiveFilters ? (
                <Tooltip title="Reset all filters">
                  <Button
                    size="small"
                    color="inherit"
                    startIcon={<FilterListOffIcon />}
                    onClick={clearFilters}
                    sx={{ fontWeight: 700, color: "text.secondary" }}
                  >
                    Clear
                  </Button>
                </Tooltip>
              ) : null}
            </Stack>
          </Stack>

          {/* Active filter pills */}
          {hasActiveFilters ? (
            <Stack direction="row" spacing={0.75} sx={{ mt: 1.5, flexWrap: "wrap", gap: 0.75 }}>
              {search.trim() ? (
                <Chip size="small" label={`Search: “${search.trim()}”`} onDelete={() => setSearch("")} />
              ) : null}
              {city !== "All" ? (
                <Chip size="small" label={`City: ${city}`} onDelete={() => setCity("All")} />
              ) : null}
              {purpose !== "All" ? (
                <Chip size="small" label={`Purpose: ${purpose}`} onDelete={() => setPurpose("All")} />
              ) : null}
              {category !== "All" ? (
                <Chip size="small" label={`Type: ${category}`} onDelete={() => setCategory("All")} />
              ) : null}
              {sizeIdx !== 0 ? (
                <Chip
                  size="small"
                  label={`Size: ${SIZE_PRESETS[sizeIdx].label}`}
                  onDelete={() => setSizeIdx(0)}
                />
              ) : null}
              {staffFilter !== "All" ? (
                <Chip
                  size="small"
                  label={
                    staffFilter === "Unassigned"
                      ? "Staff: Unassigned"
                      : `Staff: ${staffList.find((s) => s.id === staffFilter)?.name ?? staffFilter}`
                  }
                  onDelete={() => setStaffFilter("All")}
                />
              ) : null}
              {availability !== "All" ? (
                <Chip
                  size="small"
                  label={availability}
                  onDelete={() => setAvailability("All")}
                />
              ) : null}
              {featuredOnly ? (
                <Chip size="small" icon={<StarIcon />} label="Featured" onDelete={() => setFeaturedOnly(false)} />
              ) : null}
            </Stack>
          ) : null}
        </Box>
      </Card>

      <Card sx={{ overflow: "hidden" }}>
        <TableContainer sx={{ maxWidth: "100%" }}>
          <Table size="medium" sx={{ minWidth: 1080 }}>
            <TableHead>
              <TableRow
                sx={{
                  bgcolor: "rgba(200,155,60,0.06)",
                  "& th": {
                    fontSize: 11,
                    fontWeight: 800,
                    letterSpacing: 0.7,
                    textTransform: "uppercase",
                    color: "text.secondary",
                    borderBottom: "1px solid",
                    borderColor: "divider",
                    whiteSpace: "nowrap",
                    py: 1.5,
                  },
                }}
              >
                <TableCell>Property</TableCell>
                <TableCell>City / Type</TableCell>
                <TableCell>Purpose</TableCell>
                <TableCell>Size</TableCell>
                <TableCell>Price</TableCell>
                <TableCell>Availability</TableCell>
                <TableCell>Assigned staff</TableCell>
                <TableCell>Submitted by</TableCell>
                <TableCell align="right" width={88}>
                  Open
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.map((p) => (
                <TableRow
                  key={p.id}
                  hover
                  sx={{
                    cursor: "pointer",
                    transition: "background-color 0.15s ease",
                    "&:hover": { bgcolor: "rgba(200,155,60,0.05)" },
                    "& td": { borderColor: "divider", py: 1.5, verticalAlign: "middle" },
                  }}
                  onClick={() => navigate(`/properties/${p.id}`)}
                >
                  <TableCell sx={{ minWidth: 280 }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                      <Box
                        component="img"
                        src={p.image}
                        alt=""
                        sx={{
                          width: 64,
                          height: 48,
                          borderRadius: 1.5,
                          objectFit: "cover",
                          flexShrink: 0,
                          border: "1px solid",
                          borderColor: "divider",
                        }}
                      />
                      <Box sx={{ minWidth: 0, flex: 1 }}>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
                          <Tooltip title={p.title}>
                            <Typography
                              variant="subtitle2"
                              noWrap
                              sx={{ fontWeight: 700, maxWidth: 200, lineHeight: 1.3 }}
                            >
                              {p.title}
                            </Typography>
                          </Tooltip>
                          {p.isFeatured ? (
                            <Chip
                              icon={<StarIcon sx={{ fontSize: "14px !important" }} />}
                              label="Featured"
                              size="small"
                              sx={{
                                height: 22,
                                fontWeight: 700,
                                fontSize: 10,
                                bgcolor: "rgba(200,155,60,0.16)",
                                color: "primary.dark",
                                "& .MuiChip-icon": { color: "primary.main", ml: 0.5 },
                              }}
                            />
                          ) : null}
                        </Box>
                        <Typography variant="caption" color="text.secondary" sx={{ fontFamily: "monospace" }}>
                          {p.id}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell sx={{ minWidth: 110 }}>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>
                      {p.city}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {p.category}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <StatusChip label={p.listingPurpose} />
                  </TableCell>
                  <TableCell sx={{ minWidth: 110, whiteSpace: "nowrap" }}>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {p.areaSqft.toLocaleString("en-IN")} sqft
                    </Typography>
                    {p.bedrooms > 0 ? (
                      <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                        {p.bedrooms} BHK · {p.bathrooms} Bath
                      </Typography>
                    ) : (
                      <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                        Land / commercial
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell sx={{ whiteSpace: "nowrap" }}>
                    <Typography variant="subtitle2" color="primary.dark" sx={{ fontWeight: 800 }}>
                      {p.formattedPrice}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <StatusChip label={p.availability} />
                  </TableCell>
                  <TableCell sx={{ minWidth: 140 }}>
                    {p.assignedStaffName ? (
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {p.assignedStaffName}
                      </Typography>
                    ) : (
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, color: "#B45309" }}>
                        <WarningAmberIcon sx={{ fontSize: 16 }} />
                        <Typography variant="caption" sx={{ fontWeight: 700, color: "inherit" }}>
                          Unassigned
                        </Typography>
                      </Box>
                    )}
                  </TableCell>
                  <TableCell sx={{ minWidth: 150 }}>
                    <Typography variant="caption" sx={{ fontWeight: 700, display: "block", color: "text.primary" }}>
                      {p.submitterType}
                    </Typography>
                    <Tooltip title={p.submitterName}>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        noWrap
                        sx={{ maxWidth: 148, display: "block" }}
                      >
                        {p.submitterName}
                      </Typography>
                    </Tooltip>
                  </TableCell>
                  <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                    <Tooltip title="Open details">
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() => navigate(`/properties/${p.id}`)}
                        sx={{
                          border: "1px solid",
                          borderColor: "rgba(200,155,60,0.35)",
                          borderRadius: 1.5,
                          "&:hover": { bgcolor: "rgba(200,155,60,0.12)" },
                        }}
                      >
                        <VisibilityOutlinedIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9}>
                    <Typography variant="body2" color="text.secondary" sx={{ py: 4, textAlign: "center" }}>
                      No properties match these filters.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : null}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      <Dialog open={addOpen} onClose={() => setAddOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add property (goes live immediately)</DialogTitle>
        <Box component="form" onSubmit={handleAdd}>
          <DialogContent sx={{ display: "grid", gap: 2 }}>
            <TextField label="Title" required fullWidth value={title} onChange={(e) => setTitle(e.target.value)} />
            <TextField label="Price (number)" required fullWidth value={price} onChange={(e) => setPrice(e.target.value)} />
            <TextField label="Location / address" required fullWidth value={loc} onChange={(e) => setLoc(e.target.value)} />
            <FormControl fullWidth>
              <InputLabel>City</InputLabel>
              <Select value={newCity} label="City" onChange={(e) => setNewCity(e.target.value)}>
                {CITIES.filter((c) => c !== "All").map((c) => (
                  <MenuItem key={c} value={c}>
                    {c}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
              <FormControl fullWidth>
                <InputLabel>Purpose</InputLabel>
                <Select
                  value={newPurpose}
                  label="Purpose"
                  onChange={(e) => setNewPurpose(e.target.value as PropertyListingPurpose)}
                >
                  {PURPOSES.filter((p) => p !== "All").map((p) => (
                    <MenuItem key={p} value={p}>
                      {p}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl fullWidth>
                <InputLabel>Type</InputLabel>
                <Select
                  value={newCategory}
                  label="Type"
                  onChange={(e) => setNewCategory(e.target.value as PropertyCategory)}
                >
                  {CATEGORIES.filter((c) => c !== "All").map((c) => (
                    <MenuItem key={c} value={c}>
                      {c}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>
            <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 2 }}>
              <TextField label="Beds" value={beds} onChange={(e) => setBeds(e.target.value)} />
              <TextField label="Baths" value={baths} onChange={(e) => setBaths(e.target.value)} />
              <TextField label="Sqft" value={sqft} onChange={(e) => setSqft(e.target.value)} />
            </Box>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained">
              Create & publish
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Box>
  );
}
