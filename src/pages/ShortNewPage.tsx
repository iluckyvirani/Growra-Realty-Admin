import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Card,
  CircularProgress,
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Switch,
  TextField,
  Typography,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import { PageHeader } from "../components/PageHeader";
import { ShortReelPreview } from "../components/ShortReelPreview";
import { useAuth } from "../context/AuthContext";
import { useAdminData } from "../context/AdminDataContext";
import { adminShortsApi } from "../lib/admin-shorts-api";
import { ApiError, uploadFile } from "../lib/api";

export function ShortNewPage() {
  const navigate = useNavigate();
  const { session, isSuperAdmin } = useAuth();
  const token = session?.token;
  const { propertiesList } = useAdminData();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [propertyId, setPropertyId] = useState("");
  const [published, setPublished] = useState(true);
  const [sortOrder, setSortOrder] = useState("0");
  const [uploading, setUploading] = useState(false);
  const [uploadingThumb, setUploadingThumb] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const propertyOptions = useMemo(
    () =>
      [...propertiesList]
        .sort((a, b) => a.title.localeCompare(b.title))
        .map((p) => ({
          id: p.id,
          label: `${p.title} — ${p.location}, ${p.city}`,
          title: p.title,
          slug: undefined as string | undefined,
        })),
    [propertiesList],
  );

  const selectedProperty = useMemo(
    () => propertiesList.find((p) => p.id === propertyId),
    [propertiesList, propertyId],
  );

  const onUploadVideo = async (file: File | null) => {
    if (!file || !token) return;
    if (file.type !== "video/mp4") {
      setError("Only MP4 video is supported (vertical 9:16 recommended)");
      return;
    }
    setUploading(true);
    setError("");
    try {
      const res = await uploadFile(file, "video", token);
      setVideoUrl(res.url);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Video upload failed");
    } finally {
      setUploading(false);
    }
  };

  const onUploadThumbnail = async (file: File | null) => {
    if (!file || !token) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Thumbnail must be JPG, PNG, or WebP");
      return;
    }
    setUploadingThumb(true);
    setError("");
    try {
      const res = await uploadFile(file, "branding", token);
      setThumbnailUrl(res.url);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Thumbnail upload failed");
    } finally {
      setUploadingThumb(false);
    }
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !isSuperAdmin) {
      setError("Only Super Admin can upload shorts");
      return;
    }
    if (!title.trim()) {
      setError("Title is required");
      return;
    }
    if (!videoUrl) {
      setError("Upload an MP4 video first");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");
    try {
      await adminShortsApi.create(
        {
          title: title.trim(),
          description: description.trim() || undefined,
          videoUrl,
          thumbnailUrl: thumbnailUrl.trim() || null,
          propertyId: propertyId || null,
          published,
          sortOrder: Number(sortOrder) || 0,
        },
        token,
      );
      setSuccess("Short published");
      setTimeout(() => navigate("/shorts"), 500);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not save short");
      setSaving(false);
    }
  };

  if (!isSuperAdmin) {
    return (
      <Box>
        <Alert severity="warning">Only Super Admin can upload shorts.</Alert>
        <Button sx={{ mt: 2 }} onClick={() => navigate("/shorts")}>
          Back to Shorts
        </Button>
      </Box>
    );
  }

  return (
    <Box component="form" onSubmit={onSubmit}>
      <PageHeader
        title="Upload Short"
        subtitle="Add a vertical MP4, title, description, and optional property link."
        action={
          <Button startIcon={<ArrowBackIcon />} onClick={() => navigate("/shorts")}>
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

      <Box
        sx={{
          display: "grid",
          gap: 3,
          alignItems: "start",
          gridTemplateColumns: { xs: "1fr", lg: "minmax(0, 1fr) 320px" },
        }}
      >
        <Stack spacing={2.5}>
          <Card sx={{ p: 2.5, boxShadow: "none", border: "1px solid", borderColor: "divider" }}>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 700 }}>
              Video
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Upload a vertical MP4 (YouTube Shorts style). Preview updates live on the right.
            </Typography>
            <Button
              component="label"
              variant="contained"
              startIcon={uploading ? <CircularProgress size={16} color="inherit" /> : <CloudUploadIcon />}
              disabled={uploading}
            >
              {videoUrl ? "Replace MP4" : "Upload MP4"}
              <input
                hidden
                type="file"
                accept="video/mp4"
                onChange={(e) => void onUploadVideo(e.target.files?.[0] || null)}
              />
            </Button>
          </Card>

          <Card sx={{ p: 2.5, boxShadow: "none", border: "1px solid", borderColor: "divider" }}>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 700 }}>
              Thumbnail
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Optional cover image shown before play (vertical 9:16 recommended — JPG, PNG, or WebP).
            </Typography>
            <Stack direction="row" spacing={2} sx={{ alignItems: "center", flexWrap: "wrap" }}>
              <Button
                component="label"
                variant="outlined"
                startIcon={
                  uploadingThumb ? <CircularProgress size={16} /> : <CloudUploadIcon />
                }
                disabled={uploadingThumb}
              >
                {thumbnailUrl ? "Replace thumbnail" : "Upload thumbnail"}
                <input
                  hidden
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => void onUploadThumbnail(e.target.files?.[0] || null)}
                />
              </Button>
              {thumbnailUrl ? (
                <Button size="small" color="inherit" onClick={() => setThumbnailUrl("")}>
                  Remove
                </Button>
              ) : null}
            </Stack>
            {thumbnailUrl ? (
              <Box
                component="img"
                src={thumbnailUrl}
                alt="Thumbnail preview"
                sx={{
                  mt: 2,
                  width: 120,
                  height: 213,
                  objectFit: "cover",
                  borderRadius: 2,
                  border: "1px solid",
                  borderColor: "divider",
                  display: "block",
                }}
              />
            ) : null}
          </Card>

          <Card sx={{ p: 2.5, boxShadow: "none", border: "1px solid", borderColor: "divider" }}>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 700 }}>
              Details
            </Typography>
            <Stack spacing={2}>
              <TextField
                label="Title *"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                fullWidth
                placeholder="e.g. 3BHK walkthrough — Kamla Nagar"
              />
              <TextField
                label="Description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                fullWidth
                multiline
                minRows={3}
                placeholder="Short caption shown under the video"
              />
              <FormControl fullWidth>
                <InputLabel>Property link (optional)</InputLabel>
                <Select
                  label="Property link (optional)"
                  value={propertyId}
                  onChange={(e) => setPropertyId(e.target.value)}
                >
                  <MenuItem value="">
                    <em>No property — video only</em>
                  </MenuItem>
                  {propertyOptions.map((p) => (
                    <MenuItem key={p.id} value={p.id}>
                      {p.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <Typography variant="caption" color="text.secondary">
                If linked, website users can open that property’s detail page from the short.
              </Typography>
              <TextField
                label="Sort order"
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                fullWidth
                helperText="Lower numbers appear first on the website"
              />
              <FormControlLabel
                control={
                  <Switch checked={published} onChange={(e) => setPublished(e.target.checked)} />
                }
                label="Publish on website now"
              />
            </Stack>
          </Card>

          <Stack direction="row" spacing={1.5} sx={{ justifyContent: "flex-end" }}>
            <Button onClick={() => navigate("/shorts")} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={saving || uploading || uploadingThumb || !videoUrl}>
              {saving ? <CircularProgress size={20} color="inherit" /> : "Publish short"}
            </Button>
          </Stack>
        </Stack>

        <Box
          sx={{
            position: { lg: "sticky" },
            top: { lg: 88 },
          }}
        >
          <Card
            sx={{
              p: 2.5,
              boxShadow: "none",
              border: "1px solid",
              borderColor: "divider",
              bgcolor: "#F7F5F0",
            }}
          >
            <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5 }}>
              Website preview
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 2 }}>
              Same reel card visitors see on the homepage and /shorts.
            </Typography>
            <ShortReelPreview
              videoUrl={videoUrl}
              thumbnailUrl={thumbnailUrl || null}
              title={title}
              description={description}
              propertyTitle={selectedProperty?.title}
              propertySlug={propertyId ? "linked" : null}
            />
          </Card>
        </Box>
      </Box>
    </Box>
  );
}
