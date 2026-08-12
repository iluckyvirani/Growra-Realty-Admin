import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Switch,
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
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import { PageHeader } from "../components/PageHeader";
import { useAuth } from "../context/AuthContext";
import { useAdminData } from "../context/AdminDataContext";
import { adminShortsApi, type AdminShort } from "../lib/admin-shorts-api";
import { ApiError, uploadFile } from "../lib/api";

export function ShortsPage() {
  const navigate = useNavigate();
  const { session, isSuperAdmin } = useAuth();
  const token = session?.token;
  const { propertiesList } = useAdminData();
  const [rows, setRows] = useState<AdminShort[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<AdminShort | null>(null);
  const [form, setForm] = useState({
    title: "",
    description: "",
    videoUrl: "",
    thumbnailUrl: "",
    propertyId: "",
    published: true,
    sortOrder: "0",
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadingThumb, setUploadingThumb] = useState(false);

  const load = async () => {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const res = await adminShortsApi.list(token);
      setRows(res.data);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to load shorts");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, [token]);

  const openEdit = (row: AdminShort) => {
    setEditing(row);
    setForm({
      title: row.title,
      description: row.description,
      videoUrl: row.videoUrl,
      thumbnailUrl: row.thumbnailUrl || "",
      propertyId: row.propertyId || "",
      published: row.published,
      sortOrder: String(row.sortOrder ?? 0),
    });
  };

  const onUploadVideo = async (file: File | null) => {
    if (!file || !token) return;
    if (file.type !== "video/mp4") {
      setError("Only MP4 video is supported");
      return;
    }
    setUploading(true);
    setError("");
    try {
      const res = await uploadFile(file, "video", token);
      setForm((f) => ({ ...f, videoUrl: res.url }));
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
      setForm((f) => ({ ...f, thumbnailUrl: res.url }));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Thumbnail upload failed");
    } finally {
      setUploadingThumb(false);
    }
  };

  const onSaveEdit = async () => {
    if (!token || !isSuperAdmin || !editing) return;
    if (!form.title.trim() || !form.videoUrl.trim()) {
      setError("Title and video are required");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await adminShortsApi.update(
        editing.id,
        {
          title: form.title.trim(),
          description: form.description.trim() || null,
          videoUrl: form.videoUrl.trim(),
          thumbnailUrl: form.thumbnailUrl.trim() || null,
          propertyId: form.propertyId || null,
          published: form.published,
          sortOrder: Number(form.sortOrder) || 0,
        },
        token,
      );
      setEditing(null);
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async (row: AdminShort) => {
    if (!token || !isSuperAdmin) return;
    if (!window.confirm(`Delete short “${row.title}”?`)) return;
    try {
      await adminShortsApi.remove(row.id, token);
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Delete failed");
    }
  };

  return (
    <Box>
      <PageHeader
        title="Property Shorts"
        subtitle="Upload vertical videos and link them to property detail pages."
        action={
          isSuperAdmin ? (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => navigate("/shorts/new")}
            >
              Upload short
            </Button>
          ) : undefined
        }
      />

      {error ? (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>
          {error}
        </Alert>
      ) : null}

      <Card sx={{ boxShadow: "none", border: "1px solid", borderColor: "divider" }}>
        {loading ? (
          <Box sx={{ py: 6, textAlign: "center" }}>
            <CircularProgress size={28} />
          </Box>
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Short</TableCell>
                  <TableCell>Property link</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Views</TableCell>
                  <TableCell>Order</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6}>
                      <Box sx={{ py: 6, textAlign: "center" }}>
                        <Typography color="text.secondary" sx={{ mb: 2 }}>
                          No shorts yet.
                        </Typography>
                        {isSuperAdmin ? (
                          <Button
                            variant="contained"
                            startIcon={<AddIcon />}
                            onClick={() => navigate("/shorts/new")}
                          >
                            Upload your first short
                          </Button>
                        ) : null}
                      </Box>
                    </TableCell>
                  </TableRow>
                ) : (
                  rows.map((row) => (
                    <TableRow key={row.id} hover>
                      <TableCell>
                        <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                          <Box
                            sx={{
                              width: 44,
                              height: 72,
                              borderRadius: 1,
                              overflow: "hidden",
                              bgcolor: "grey.900",
                              flexShrink: 0,
                            }}
                          >
                            {row.thumbnailUrl ? (
                              <Box
                                component="img"
                                src={row.thumbnailUrl}
                                alt=""
                                sx={{ width: "100%", height: "100%", objectFit: "cover" }}
                              />
                            ) : (
                              <Box
                                component="video"
                                src={row.videoUrl}
                                muted
                                sx={{ width: "100%", height: "100%", objectFit: "cover" }}
                              />
                            )}
                          </Box>
                          <Box>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                              {row.title}
                            </Typography>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                              noWrap
                              sx={{ maxWidth: 280, display: "block" }}
                            >
                              {row.description || "—"}
                            </Typography>
                          </Box>
                        </Stack>
                      </TableCell>
                      <TableCell>
                        {row.propertyTitle ? (
                          <Typography variant="body2">{row.propertyTitle}</Typography>
                        ) : (
                          <Typography variant="caption" color="text.secondary">
                            No property linked
                          </Typography>
                        )}
                        {row.propertySlug ? (
                          <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                            /property/{row.propertySlug}
                          </Typography>
                        ) : null}
                      </TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={row.published ? "Published" : "Hidden"}
                          color={row.published ? "success" : "default"}
                        />
                      </TableCell>
                      <TableCell>{row.views}</TableCell>
                      <TableCell>{row.sortOrder}</TableCell>
                      <TableCell align="right">
                        {isSuperAdmin ? (
                          <>
                            <IconButton size="small" onClick={() => openEdit(row)}>
                              <EditOutlinedIcon fontSize="small" />
                            </IconButton>
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => void onDelete(row)}
                            >
                              <DeleteOutlineOutlinedIcon fontSize="small" />
                            </IconButton>
                          </>
                        ) : null}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Card>

      <Dialog open={!!editing} onClose={() => setEditing(null)} fullWidth maxWidth="sm">
        <DialogTitle>Edit short</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Title *"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              fullWidth
            />
            <TextField
              label="Description"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              fullWidth
              multiline
              minRows={2}
            />
            <Button
              component="label"
              variant="outlined"
              startIcon={uploading ? <CircularProgress size={16} /> : <CloudUploadIcon />}
              disabled={uploading}
            >
              Replace MP4
              <input
                hidden
                type="file"
                accept="video/mp4"
                onChange={(e) => void onUploadVideo(e.target.files?.[0] || null)}
              />
            </Button>
            {form.videoUrl ? (
              <Box
                component="video"
                src={form.videoUrl}
                poster={form.thumbnailUrl || undefined}
                controls
                sx={{ width: "100%", maxHeight: 280, borderRadius: 2, bgcolor: "black" }}
              />
            ) : null}
            <Button
              component="label"
              variant="outlined"
              startIcon={uploadingThumb ? <CircularProgress size={16} /> : <CloudUploadIcon />}
              disabled={uploadingThumb}
            >
              {form.thumbnailUrl ? "Replace thumbnail" : "Upload thumbnail"}
              <input
                hidden
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => void onUploadThumbnail(e.target.files?.[0] || null)}
              />
            </Button>
            {form.thumbnailUrl ? (
              <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                <Box
                  component="img"
                  src={form.thumbnailUrl}
                  alt="Thumbnail"
                  sx={{
                    width: 72,
                    height: 128,
                    objectFit: "cover",
                    borderRadius: 1,
                    border: "1px solid",
                    borderColor: "divider",
                  }}
                />
                <Button size="small" onClick={() => setForm((f) => ({ ...f, thumbnailUrl: "" }))}>
                  Remove thumbnail
                </Button>
              </Stack>
            ) : (
              <Typography variant="caption" color="text.secondary">
                Optional cover image (JPG / PNG / WebP), vertical 9:16 preferred.
              </Typography>
            )}
            <FormControl fullWidth>
              <InputLabel>Property link (optional)</InputLabel>
              <Select
                label="Property link (optional)"
                value={form.propertyId}
                onChange={(e) => setForm((f) => ({ ...f, propertyId: e.target.value }))}
              >
                <MenuItem value="">
                  <em>No property</em>
                </MenuItem>
                {propertiesList.map((p) => (
                  <MenuItem key={p.id} value={p.id}>
                    {p.title} — {p.location}, {p.city}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              label="Sort order"
              type="number"
              value={form.sortOrder}
              onChange={(e) => setForm((f) => ({ ...f, sortOrder: e.target.value }))}
              fullWidth
            />
            <FormControlLabel
              control={
                <Switch
                  checked={form.published}
                  onChange={(e) => setForm((f) => ({ ...f, published: e.target.checked }))}
                />
              }
              label="Published on website"
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditing(null)} disabled={saving}>
            Cancel
          </Button>
          <Button variant="contained" onClick={() => void onSaveEdit()} disabled={saving || uploading || uploadingThumb}>
            {saving ? <CircularProgress size={18} color="inherit" /> : "Save"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
