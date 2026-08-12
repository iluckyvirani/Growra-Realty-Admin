import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Card,
  Checkbox,
  CircularProgress,
  Divider,
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import StarIcon from "@mui/icons-material/Star";
import StarBorderIcon from "@mui/icons-material/StarBorder";
import { PageHeader } from "../components/PageHeader";
import { AdminLocationMapPicker } from "../components/AdminLocationMapPicker";
import { useAuth } from "../context/AuthContext";
import { useAdminData } from "../context/AdminDataContext";
import { adminPropertiesApi } from "../lib/admin-properties-api";
import { ApiError, uploadFile } from "../lib/api";

const PURPOSES = ["Buy", "Rent", "Commercial", "Plot"] as const;
const CATEGORIES = [
  "Apartment",
  "Villa",
  "Penthouse",
  "Plot",
  "Office",
  "Shop",
  "Studio",
  "Farmhouse",
  "PG",
];
const FURNISHED = ["Furnished", "Semi-furnished", "Unfurnished"] as const;
const POSSESSION = [
  "Ready to Move",
  "Within 3 months",
  "Within 6 months",
  "Within 1 year",
  "After 1 year",
];
const CONSTRUCTION = ["Ready to Move", "Under Construction", "New Launch"] as const;
const FACING = [
  "North",
  "South",
  "East",
  "West",
  "North-East",
  "North-West",
  "South-East",
  "South-West",
];
const AMENITIES = [
  "Parking",
  "Security",
  "Lift",
  "Power Backup",
  "Gym",
  "Pool",
  "Garden",
  "Clubhouse",
  "Playground",
  "CCTV",
  "Water Supply",
  "Gas Pipeline",
];

const DEFAULT_IMAGE =
  "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80";

function formatInrLabel(amount: number, purpose: string) {
  if (!amount || Number.isNaN(amount)) return "";
  if (purpose === "Rent") return `₹${amount.toLocaleString("en-IN")}/mo`;
  if (amount >= 10_000_000) return `₹${(amount / 10_000_000).toFixed(2)} Cr`;
  if (amount >= 100_000) return `₹${(amount / 100_000).toFixed(2)} Lakh`;
  return `₹${amount.toLocaleString("en-IN")}`;
}

function FieldRow({ children }: { children: React.ReactNode }) {
  return (
    <Box
      sx={{
        display: "grid",
        gap: 2,
        gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", md: "repeat(3, 1fr)" },
      }}
    >
      {children}
    </Box>
  );
}

export function GrowraPropertyNewPage() {
  const navigate = useNavigate();
  const { session, isSuperAdmin } = useAuth();
  const token = session?.token;
  const { upsertProperty, refreshProperties } = useAdminData();

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    title: "",
    description: "",
    city: "Agra",
    locality: "",
    address: "",
    state: "Uttar Pradesh",
    pincode: "",
    price: "",
    category: "Apartment",
    purpose: "Buy" as (typeof PURPOSES)[number],
    areaSqft: "1200",
    carpetArea: "1000",
    bedrooms: "3",
    bathrooms: "2",
    balconies: "1",
    facing: "East",
    floors: "1",
    parking: "1",
    furnished: "Semi-furnished" as (typeof FURNISHED)[number],
    possession: "Ready to Move",
    constructionStatus: "Ready to Move" as (typeof CONSTRUCTION)[number],
    tags: "",
    notes: "",
    lat: null as number | null,
    lng: null as number | null,
    featured: true,
  });
  const [amenities, setAmenities] = useState<string[]>(["Parking", "Security"]);
  const [images, setImages] = useState<string[]>([]);
  const [coverUrl, setCoverUrl] = useState(DEFAULT_IMAGE);
  const [videoUrl, setVideoUrl] = useState("");
  const [uploadingImages, setUploadingImages] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);

  const set = (key: keyof typeof form, value: string | number | boolean | null) =>
    setForm((f) => ({ ...f, [key]: value }));

  const priceNum = Number(form.price) || 0;
  const areaNum = Number(form.areaSqft) || 0;
  const pricePerSqft = priceNum > 0 && areaNum > 0 ? Math.round(priceNum / areaNum) : 0;
  const autoPriceLabel = useMemo(
    () => formatInrLabel(priceNum, form.purpose),
    [priceNum, form.purpose],
  );

  const onImagesSelected = async (files: FileList | null) => {
    if (!files?.length || !token) return;
    const list = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (!list.length) {
      setError("Choose image files (jpg, png, webp)");
      return;
    }
    if (images.length + list.length > 12) {
      setError("You can upload up to 12 photos");
      return;
    }
    setUploadingImages(true);
    setError("");
    try {
      const uploaded: string[] = [];
      for (const file of list) {
        const res = await uploadFile(file, "property", token);
        uploaded.push(res.url);
      }
      const wasEmpty = images.length === 0;
      setImages((prev) => [...prev, ...uploaded]);
      if (wasEmpty && uploaded[0]) setCoverUrl(uploaded[0]);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Image upload failed");
    } finally {
      setUploadingImages(false);
    }
  };

  const removeImage = (url: string) => {
    setImages((prev) => {
      const next = prev.filter((u) => u !== url);
      if (coverUrl === url) setCoverUrl(next[0] || DEFAULT_IMAGE);
      return next;
    });
  };

  const onVideoSelected = async (file: File | null) => {
    if (!file || !token) return;
    if (file.type !== "video/mp4") {
      setError("Only MP4 video is supported");
      return;
    }
    setUploadingVideo(true);
    setError("");
    try {
      const res = await uploadFile(file, "video", token);
      setVideoUrl(res.url);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Video upload failed");
    } finally {
      setUploadingVideo(false);
    }
  };

  const toggleAmenity = (name: string) => {
    setAmenities((prev) =>
      prev.includes(name) ? prev.filter((a) => a !== name) : [...prev, name],
    );
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSuperAdmin || !token) {
      setError("Only Super Admin can add Growra properties");
      return;
    }
    if (!form.title.trim()) {
      setError("Title is required");
      return;
    }
    if (!form.locality.trim() || !form.city.trim()) {
      setError("City and locality are required");
      return;
    }
    if (!priceNum) {
      setError("Enter a numeric price");
      return;
    }
    if (form.lat == null || form.lng == null) {
      setError("Pin the property location on the map");
      return;
    }

    const tags = form.tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    setSubmitting(true);
    setError("");
    setSuccess("");
    try {
      const res = await adminPropertiesApi.create(
        {
          title: form.title.trim(),
          description: form.description.trim() || undefined,
          city: form.city.trim(),
          locality: form.locality.trim(),
          address: form.address.trim() || undefined,
          state: form.state.trim() || undefined,
          pincode: form.pincode.trim() || undefined,
          price: priceNum,
          pricePerSqft: pricePerSqft || undefined,
          category: form.category,
          purpose: form.purpose,
          listingPurpose: form.purpose,
          areaSqft: areaNum || 0,
          carpetArea: Number(form.carpetArea) || undefined,
          bedrooms: Number(form.bedrooms) || 0,
          bathrooms: Number(form.bathrooms) || 0,
          balconies: Number(form.balconies) || undefined,
          facing: form.facing || undefined,
          floors: Number(form.floors) || undefined,
          parking: Number(form.parking) || undefined,
          furnished: form.furnished,
          possession: form.possession,
          constructionStatus: form.constructionStatus,
          amenities,
          tags,
          lat: form.lat,
          lng: form.lng,
          image: coverUrl || images[0] || DEFAULT_IMAGE,
          images:
            images.length > 0
              ? [coverUrl, ...images.filter((u) => u !== coverUrl)].filter(Boolean)
              : [coverUrl || DEFAULT_IMAGE],
          videoUrl: videoUrl || undefined,
          notes: form.notes.trim() || undefined,
          isFeatured: form.featured,
          availability: "Live",
        },
        token,
      );
      upsertProperty(res.data);
      void refreshProperties();
      setSuccess("Growra property published live");
      setTimeout(() => navigate(`/properties/${res.data.id}`), 500);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not create property");
      setSubmitting(false);
    }
  };

  if (!isSuperAdmin) {
    return (
      <Box>
        <Alert severity="warning">Only Super Admin can add Growra properties.</Alert>
        <Button sx={{ mt: 2 }} onClick={() => navigate("/growra-properties")}>
          Back
        </Button>
      </Box>
    );
  }

  return (
    <Box component="form" onSubmit={onSubmit}>
      <PageHeader
        title="Add Growra property"
        subtitle="Same fields as owner/agent post-property — published as Growra Realty listing."
        action={
          <Button startIcon={<ArrowBackIcon />} onClick={() => navigate("/growra-properties")}>
            Back
          </Button>
        }
      />

      {error ? (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>
          {error}
        </Alert>
      ) : null}
      {success ? (
        <Alert severity="success" sx={{ mb: 2 }}>
          {success}
        </Alert>
      ) : null}

      <Stack spacing={2.5}>
        <Card sx={{ p: 2.5, boxShadow: "none", border: "1px solid", borderColor: "divider" }}>
          <Typography variant="h6" fontWeight={700} gutterBottom>
            Basic details
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Title, type, and description for the property card.
          </Typography>
          <Stack spacing={2}>
            <TextField
              label="Title *"
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
              placeholder="e.g. 3BHK Builder Floor — Kamla Nagar"
              fullWidth
            />
            <TextField
              label="Description"
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              multiline
              minRows={3}
              fullWidth
            />
            <FieldRow>
              <FormControl fullWidth>
                <InputLabel>Purpose *</InputLabel>
                <Select
                  label="Purpose *"
                  value={form.purpose}
                  onChange={(e) => set("purpose", e.target.value)}
                >
                  {PURPOSES.map((p) => (
                    <MenuItem key={p} value={p}>
                      {p}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl fullWidth>
                <InputLabel>Property type *</InputLabel>
                <Select
                  label="Property type *"
                  value={form.category}
                  onChange={(e) => set("category", e.target.value)}
                >
                  {CATEGORIES.map((c) => (
                    <MenuItem key={c} value={c}>
                      {c}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </FieldRow>
          </Stack>
        </Card>

        <Card sx={{ p: 2.5, boxShadow: "none", border: "1px solid", borderColor: "divider" }}>
          <Typography variant="h6" fontWeight={700} gutterBottom>
            Price & size
          </Typography>
          <Stack spacing={2}>
            <FieldRow>
              <TextField
                label="Price amount (₹) *"
                type="number"
                value={form.price}
                onChange={(e) => set("price", e.target.value)}
                fullWidth
                helperText={autoPriceLabel ? `Auto label: ${autoPriceLabel}` : undefined}
              />
              <TextField
                label="Super built-up (sqft) *"
                type="number"
                value={form.areaSqft}
                onChange={(e) => set("areaSqft", e.target.value)}
                fullWidth
              />
              <TextField
                label="Carpet (sqft)"
                type="number"
                value={form.carpetArea}
                onChange={(e) => set("carpetArea", e.target.value)}
                fullWidth
              />
            </FieldRow>
            <FieldRow>
              <TextField
                label="₹ / sqft"
                value={pricePerSqft ? pricePerSqft.toLocaleString("en-IN") : "—"}
                disabled
                fullWidth
              />
              <TextField
                label="Bedrooms / BHK"
                type="number"
                value={form.bedrooms}
                onChange={(e) => set("bedrooms", e.target.value)}
                fullWidth
              />
              <TextField
                label="Bathrooms"
                type="number"
                value={form.bathrooms}
                onChange={(e) => set("bathrooms", e.target.value)}
                fullWidth
              />
              <TextField
                label="Balconies"
                type="number"
                value={form.balconies}
                onChange={(e) => set("balconies", e.target.value)}
                fullWidth
              />
            </FieldRow>
          </Stack>
        </Card>

        <Card sx={{ p: 2.5, boxShadow: "none", border: "1px solid", borderColor: "divider" }}>
          <Typography variant="h6" fontWeight={700} gutterBottom>
            Location & map *
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Pin live location — city / locality auto-fill when possible.
          </Typography>
          <AdminLocationMapPicker
            value={form.lat != null && form.lng != null ? { lat: form.lat, lng: form.lng } : null}
            onChange={(loc) => {
              setForm((f) => ({
                ...f,
                lat: loc.lat,
                lng: loc.lng,
                address: loc.address || f.address,
                locality: loc.locality || f.locality,
                city: loc.city || f.city,
                state: loc.state || f.state,
                pincode: loc.pincode || f.pincode,
              }));
            }}
          />
          <Stack spacing={2} sx={{ mt: 2 }}>
            <FieldRow>
              <TextField
                label="City *"
                value={form.city}
                onChange={(e) => set("city", e.target.value)}
                fullWidth
              />
              <TextField
                label="Locality *"
                value={form.locality}
                onChange={(e) => set("locality", e.target.value)}
                fullWidth
              />
              <TextField
                label="Pincode"
                value={form.pincode}
                onChange={(e) => set("pincode", e.target.value)}
                fullWidth
              />
            </FieldRow>
            <FieldRow>
              <TextField
                label="Address"
                value={form.address}
                onChange={(e) => set("address", e.target.value)}
                fullWidth
                sx={{ gridColumn: { md: "span 2" } }}
              />
              <TextField
                label="State"
                value={form.state}
                onChange={(e) => set("state", e.target.value)}
                fullWidth
              />
            </FieldRow>
          </Stack>
        </Card>

        <Card sx={{ p: 2.5, boxShadow: "none", border: "1px solid", borderColor: "divider" }}>
          <Typography variant="h6" fontWeight={700} gutterBottom>
            Specs & amenities
          </Typography>
          <Stack spacing={2}>
            <FieldRow>
              <FormControl fullWidth>
                <InputLabel>Facing</InputLabel>
                <Select
                  label="Facing"
                  value={form.facing}
                  onChange={(e) => set("facing", e.target.value)}
                >
                  {FACING.map((f) => (
                    <MenuItem key={f} value={f}>
                      {f}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl fullWidth>
                <InputLabel>Furnished</InputLabel>
                <Select
                  label="Furnished"
                  value={form.furnished}
                  onChange={(e) => set("furnished", e.target.value)}
                >
                  {FURNISHED.map((f) => (
                    <MenuItem key={f} value={f}>
                      {f}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl fullWidth>
                <InputLabel>Construction</InputLabel>
                <Select
                  label="Construction"
                  value={form.constructionStatus}
                  onChange={(e) => set("constructionStatus", e.target.value)}
                >
                  {CONSTRUCTION.map((c) => (
                    <MenuItem key={c} value={c}>
                      {c}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </FieldRow>
            <FieldRow>
              <FormControl fullWidth>
                <InputLabel>Possession</InputLabel>
                <Select
                  label="Possession"
                  value={form.possession}
                  onChange={(e) => set("possession", e.target.value)}
                >
                  {POSSESSION.map((p) => (
                    <MenuItem key={p} value={p}>
                      {p}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <TextField
                label="Floors"
                type="number"
                value={form.floors}
                onChange={(e) => set("floors", e.target.value)}
                fullWidth
              />
              <TextField
                label="Parking"
                type="number"
                value={form.parking}
                onChange={(e) => set("parking", e.target.value)}
                fullWidth
              />
            </FieldRow>
          </Stack>
          <Typography variant="subtitle2" sx={{ mt: 2, mb: 1 }}>
            Amenities
          </Typography>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
            {AMENITIES.map((a) => (
              <FormControlLabel
                key={a}
                control={
                  <Checkbox
                    size="small"
                    checked={amenities.includes(a)}
                    onChange={() => toggleAmenity(a)}
                  />
                }
                label={a}
              />
            ))}
          </Box>
          <TextField
            sx={{ mt: 2 }}
            label="Tags (comma separated)"
            value={form.tags}
            onChange={(e) => set("tags", e.target.value)}
            fullWidth
            placeholder="Verified, Sea View"
          />
          <FormControlLabel
            sx={{ mt: 1 }}
            control={
              <Checkbox
                checked={form.featured}
                onChange={(e) => set("featured", e.target.checked)}
                icon={<StarBorderIcon />}
                checkedIcon={<StarIcon color="warning" />}
              />
            }
            label="Featured on website"
          />
        </Card>

        <Card sx={{ p: 2.5, boxShadow: "none", border: "1px solid", borderColor: "divider" }}>
          <Typography variant="h6" fontWeight={700} gutterBottom>
            Photos & video
          </Typography>
          <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
            <Button
              component="label"
              variant="outlined"
              startIcon={uploadingImages ? <CircularProgress size={16} /> : <CloudUploadIcon />}
              disabled={uploadingImages}
            >
              Upload photos
              <input
                hidden
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => void onImagesSelected(e.target.files)}
              />
            </Button>
            <Button
              component="label"
              variant="outlined"
              startIcon={uploadingVideo ? <CircularProgress size={16} /> : <CloudUploadIcon />}
              disabled={uploadingVideo}
            >
              Upload MP4
              <input
                hidden
                type="file"
                accept="video/mp4"
                onChange={(e) => void onVideoSelected(e.target.files?.[0] || null)}
              />
            </Button>
          </Stack>
          <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
            {(images.length ? images : [coverUrl]).map((url) => (
              <Box key={url} sx={{ position: "relative", width: 96, height: 72 }}>
                <Box
                  component="img"
                  src={url}
                  alt=""
                  onClick={() => setCoverUrl(url)}
                  sx={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    borderRadius: 1,
                    border: "2px solid",
                    borderColor: coverUrl === url ? "primary.main" : "divider",
                    cursor: "pointer",
                  }}
                />
                {images.includes(url) ? (
                  <Button
                    size="small"
                    color="error"
                    sx={{
                      position: "absolute",
                      top: 0,
                      right: 0,
                      minWidth: 0,
                      p: 0.25,
                      bgcolor: "rgba(255,255,255,0.85)",
                    }}
                    onClick={() => removeImage(url)}
                  >
                    <DeleteOutlineOutlinedIcon fontSize="small" />
                  </Button>
                ) : null}
              </Box>
            ))}
          </Stack>
          {videoUrl ? (
            <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: "block" }}>
              Video uploaded
            </Typography>
          ) : null}
          <TextField
            sx={{ mt: 2 }}
            label="Internal notes"
            value={form.notes}
            onChange={(e) => set("notes", e.target.value)}
            fullWidth
            multiline
            minRows={2}
          />
        </Card>

        <Divider />
        <Stack direction="row" spacing={1.5} justifyContent="flex-end">
          <Button onClick={() => navigate("/growra-properties")} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={submitting}>
            {submitting ? <CircularProgress size={20} color="inherit" /> : "Publish Growra property"}
          </Button>
        </Stack>
      </Stack>
    </Box>
  );
}
