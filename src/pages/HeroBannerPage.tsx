import { useEffect, useState } from "react";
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
  FormControlLabel,
  IconButton,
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
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import { PageHeader } from "../components/PageHeader";
import { useAuth } from "../context/AuthContext";
import { adminHeroBannersApi, type AdminHeroBanner } from "../lib/admin-hero-banners-api";
import { ApiError, uploadFile } from "../lib/api";

/** Recommended upload size for homepage hero (full-bleed cover). */
export const HERO_BANNER_SIZE = {
  width: 1920,
  height: 600,
  label: "1920 × 600 px",
  ratio: "16:5",
  formats: "JPG, PNG, or WebP",
  maxHint: "Keep file under ~2 MB for fast load",
};

const emptyForm = {
  title: "",
  note: "",
  linkUrl: "",
  imageUrl: "",
  published: true,
  sortOrder: "0",
};

export function HeroBannerPage() {
  const { session, isSuperAdmin } = useAuth();
  const token = session?.token;
  const [rows, setRows] = useState<AdminHeroBanner[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<AdminHeroBanner | null>(null);
  const [editForm, setEditForm] = useState(emptyForm);
  const [editUploading, setEditUploading] = useState(false);

  const load = async () => {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const res = await adminHeroBannersApi.list(token);
      setRows(res.data);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to load banners");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, [token]);

  const onUpload = async (file: File | null, forEdit: boolean) => {
    if (!file || !token) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Use JPG, PNG, or WebP");
      return;
    }
    if (forEdit) setEditUploading(true);
    else setUploading(true);
    setError("");
    try {
      const res = await uploadFile(file, "branding", token);
      if (forEdit) setEditForm((f) => ({ ...f, imageUrl: res.url }));
      else setForm((f) => ({ ...f, imageUrl: res.url }));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Image upload failed");
    } finally {
      if (forEdit) setEditUploading(false);
      else setUploading(false);
    }
  };

  const onCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !isSuperAdmin) {
      setError("Only Super Admin can manage hero banners");
      return;
    }
    if (!form.imageUrl) {
      setError("Upload a banner image first");
      return;
    }
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      await adminHeroBannersApi.create(
        {
          title: form.title.trim() || null,
          note: form.note.trim() || null,
          linkUrl: form.linkUrl.trim() || null,
          imageUrl: form.imageUrl,
          published: form.published,
          sortOrder: Number(form.sortOrder) || 0,
        },
        token,
      );
      setForm(emptyForm);
      setSuccess("Hero banner saved — it will show on the website when published");
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not save banner");
    } finally {
      setSaving(false);
    }
  };

  const openEdit = (row: AdminHeroBanner) => {
    setEditing(row);
    setEditForm({
      title: row.title,
      note: row.note,
      linkUrl: row.linkUrl,
      imageUrl: row.imageUrl,
      published: row.published,
      sortOrder: String(row.sortOrder ?? 0),
    });
  };

  const onSaveEdit = async () => {
    if (!token || !isSuperAdmin || !editing) return;
    if (!editForm.imageUrl) {
      setError("Banner image is required");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await adminHeroBannersApi.update(
        editing.id,
        {
          title: editForm.title.trim() || null,
          note: editForm.note.trim() || null,
          linkUrl: editForm.linkUrl.trim() || null,
          imageUrl: editForm.imageUrl,
          published: editForm.published,
          sortOrder: Number(editForm.sortOrder) || 0,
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

  const onDelete = async (row: AdminHeroBanner) => {
    if (!token || !isSuperAdmin) return;
    if (!window.confirm(`Delete banner “${row.title || "Untitled"}”?`)) return;
    try {
      await adminHeroBannersApi.remove(row.id, token);
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Delete failed");
    }
  };

  if (!isSuperAdmin) {
    return (
      <Box>
        <PageHeader title="Hero banner" subtitle="Homepage website banner" />
        <Alert severity="warning">Only Super Admin can upload and manage the hero banner.</Alert>
      </Box>
    );
  }

  return (
    <Box>
      <PageHeader
        title="Hero banner"
        subtitle="Upload the homepage banner image. Clicking the banner opens your link."
      />

      <Alert severity="info" sx={{ mb: 2 }}>
        <Typography sx={{ fontWeight: 700, mb: 0.5 }}>Preferred banner size</Typography>
        <Typography variant="body2">
          Upload <strong>{HERO_BANNER_SIZE.label}</strong> ({HERO_BANNER_SIZE.ratio} landscape).{" "}
          {HERO_BANNER_SIZE.formats}. {HERO_BANNER_SIZE.maxHint}. The site crops with cover, so keep
          important text/logo in the center safe area.
        </Typography>
      </Alert>

      {error ? (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>
          {error}
        </Alert>
      ) : null}
      {success ? (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess("")}>
          {success}
        </Alert>
      ) : null}

      <Card
        component="form"
        onSubmit={onCreate}
        sx={{ p: 2.5, mb: 3, boxShadow: "none", border: "1px solid", borderColor: "divider" }}
      >
        <Typography sx={{ fontWeight: 700, mb: 2 }}>Upload new banner</Typography>
        <Stack spacing={2}>
          <Box>
            <Button
              variant="outlined"
              component="label"
              startIcon={uploading ? <CircularProgress size={16} /> : <CloudUploadIcon />}
              disabled={uploading}
            >
              {form.imageUrl ? "Replace image" : "Upload banner image"}
              <input
                hidden
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => void onUpload(e.target.files?.[0] ?? null, false)}
              />
            </Button>
            <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.75 }}>
              Ideal: {HERO_BANNER_SIZE.label}
            </Typography>
            {form.imageUrl ? (
              <Box
                component="img"
                src={form.imageUrl}
                alt="Preview"
                sx={{
                  mt: 1.5,
                  width: "100%",
                  maxWidth: 640,
                  height: 200,
                  objectFit: "cover",
                  borderRadius: 1,
                  border: "1px solid",
                  borderColor: "divider",
                }}
              />
            ) : null}
          </Box>

          <TextField
            label="Title"
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            fullWidth
            placeholder="Shown on the banner (optional)"
          />
          <TextField
            label="Note"
            value={form.note}
            onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
            fullWidth
            multiline
            minRows={2}
            placeholder="Short supporting line under the title (optional)"
          />
          <TextField
            label="Link (click redirect)"
            value={form.linkUrl}
            onChange={(e) => setForm((f) => ({ ...f, linkUrl: e.target.value }))}
            fullWidth
            placeholder="https://… or /property/some-slug"
            helperText="When someone clicks the banner, they go to this URL"
          />
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2} alignItems="center">
            <TextField
              label="Sort order"
              value={form.sortOrder}
              onChange={(e) => setForm((f) => ({ ...f, sortOrder: e.target.value }))}
              sx={{ width: 140 }}
              helperText="Lower = shown first"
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
          <Box>
            <Button type="submit" variant="contained" disabled={saving || uploading}>
              {saving ? "Saving…" : "Save banner"}
            </Button>
          </Box>
        </Stack>
      </Card>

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
                  <TableCell>Preview</TableCell>
                  <TableCell>Title / note</TableCell>
                  <TableCell>Link</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5}>
                      <Typography color="text.secondary" sx={{ py: 3, textAlign: "center" }}>
                        No banners yet. Upload one above.
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  rows.map((row) => (
                    <TableRow key={row.id} hover>
                      <TableCell>
                        <Box
                          component="img"
                          src={row.imageUrl}
                          alt={row.title || "Banner"}
                          sx={{
                            width: 120,
                            height: 40,
                            objectFit: "cover",
                            borderRadius: 0.5,
                            display: "block",
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        <Typography sx={{ fontWeight: 600 }}>{row.title || "Untitled"}</Typography>
                        {row.note ? (
                          <Typography variant="caption" color="text.secondary" display="block">
                            {row.note}
                          </Typography>
                        ) : null}
                      </TableCell>
                      <TableCell>
                        <Typography
                          variant="body2"
                          sx={{ maxWidth: 220, overflow: "hidden", textOverflow: "ellipsis" }}
                        >
                          {row.linkUrl || "—"}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={row.published ? "Published" : "Draft"}
                          color={row.published ? "success" : "default"}
                        />
                      </TableCell>
                      <TableCell align="right">
                        <IconButton size="small" onClick={() => openEdit(row)} aria-label="Edit">
                          <EditOutlinedIcon fontSize="small" />
                        </IconButton>
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => void onDelete(row)}
                          aria-label="Delete"
                        >
                          <DeleteOutlineOutlinedIcon fontSize="small" />
                        </IconButton>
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
        <DialogTitle>Edit hero banner</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Button
              variant="outlined"
              component="label"
              startIcon={editUploading ? <CircularProgress size={16} /> : <CloudUploadIcon />}
              disabled={editUploading}
            >
              Replace image
              <input
                hidden
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => void onUpload(e.target.files?.[0] ?? null, true)}
              />
            </Button>
            {editForm.imageUrl ? (
              <Box
                component="img"
                src={editForm.imageUrl}
                alt="Preview"
                sx={{
                  width: "100%",
                  height: 160,
                  objectFit: "cover",
                  borderRadius: 1,
                }}
              />
            ) : null}
            <TextField
              label="Title"
              value={editForm.title}
              onChange={(e) => setEditForm((f) => ({ ...f, title: e.target.value }))}
              fullWidth
            />
            <TextField
              label="Note"
              value={editForm.note}
              onChange={(e) => setEditForm((f) => ({ ...f, note: e.target.value }))}
              fullWidth
              multiline
              minRows={2}
            />
            <TextField
              label="Link (click redirect)"
              value={editForm.linkUrl}
              onChange={(e) => setEditForm((f) => ({ ...f, linkUrl: e.target.value }))}
              fullWidth
            />
            <TextField
              label="Sort order"
              value={editForm.sortOrder}
              onChange={(e) => setEditForm((f) => ({ ...f, sortOrder: e.target.value }))}
            />
            <FormControlLabel
              control={
                <Switch
                  checked={editForm.published}
                  onChange={(e) => setEditForm((f) => ({ ...f, published: e.target.checked }))}
                />
              }
              label="Published on website"
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditing(null)}>Cancel</Button>
          <Button variant="contained" onClick={() => void onSaveEdit()} disabled={saving}>
            {saving ? "Saving…" : "Save"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
