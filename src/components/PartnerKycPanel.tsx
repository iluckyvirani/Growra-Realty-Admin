import { useState } from "react";
import {
  Box,
  Button,
  Card,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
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
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import HighlightOffIcon from "@mui/icons-material/HighlightOff";
import BlockIcon from "@mui/icons-material/Block";
import LockOpenIcon from "@mui/icons-material/LockOpen";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import InsertDriveFileOutlinedIcon from "@mui/icons-material/InsertDriveFileOutlined";
import { StatusChip } from "./SectionCard";
import { useAdminData } from "../context/AdminDataContext";
import type { AgentProfile, PartnerDocument, PropertyOwner } from "../data/mockData";

type Partner = PropertyOwner | AgentProfile;

interface PartnerKycPanelProps {
  partnerType: "owner" | "agent";
  partner: Partner;
  /** When false, Block/Unblock is handled by the parent page header */
  showAccountControls?: boolean;
}

function isImageUrl(url?: string, fileName?: string) {
  const src = `${url || ""} ${fileName || ""}`.toLowerCase();
  return /\.(jpg|jpeg|png|gif|webp|bmp)(\?|$)/i.test(src) || src.includes("/uploads/");
}

export function PartnerKycPanel({
  partnerType,
  partner,
  showAccountControls = true,
}: PartnerKycPanelProps) {
  const { reviewPartnerDocument, setPartnerAccountStatus } = useAdminData();
  const [rejectDocId, setRejectDocId] = useState<string | null>(null);
  const [rejectNote, setRejectNote] = useState("");
  const [blockOpen, setBlockOpen] = useState(false);
  const [blockReason, setBlockReason] = useState("");
  const [previewDoc, setPreviewDoc] = useState<PartnerDocument | null>(null);

  const blocked = partner.accountStatus === "Blocked";

  return (
    <Card sx={{ p: 2.5, mb: 2, border: "1px solid", borderColor: "divider", boxShadow: "none" }}>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ sm: "center" }}
        spacing={1.5}
        sx={{ mb: 2 }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h6" sx={{ fontWeight: 800 }}>
            KYC & documents
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Review uploaded ID / proof documents
          </Typography>
        </Box>
        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
          <StatusChip label={partner.idVerificationStatus} />
          {showAccountControls ? (
            <>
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
                  onClick={() => setPartnerAccountStatus(partnerType, partner.id, "Active")}
                >
                  Unblock
                </Button>
              ) : (
                <Button
                  size="small"
                  color="error"
                  variant="outlined"
                  startIcon={<BlockIcon />}
                  onClick={() => setBlockOpen(true)}
                >
                  Block
                </Button>
              )}
            </>
          ) : null}
        </Stack>
      </Stack>

      {blocked && partner.blockReason ? (
        <Typography variant="body2" color="error" sx={{ mb: 2 }}>
          Block reason: {partner.blockReason}
        </Typography>
      ) : null}

      {partner.documents.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          No documents uploaded yet.
        </Typography>
      ) : (
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Type</TableCell>
                <TableCell>File</TableCell>
                <TableCell>Uploaded</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {partner.documents.map((doc) => {
                const canPreview = Boolean(doc.previewUrl);
                const imageLike = isImageUrl(doc.previewUrl, doc.fileName);
                return (
                  <TableRow key={doc.id} hover>
                    <TableCell>
                      <Typography variant="body2" fontWeight={700}>
                        {doc.type}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Stack direction="row" spacing={1.25} alignItems="center">
                        {canPreview && imageLike ? (
                          <Box
                            component="button"
                            type="button"
                            onClick={() => setPreviewDoc(doc)}
                            sx={{
                              p: 0,
                              border: "1px solid",
                              borderColor: "divider",
                              borderRadius: 1,
                              overflow: "hidden",
                              cursor: "pointer",
                              bgcolor: "transparent",
                              flexShrink: 0,
                              width: 48,
                              height: 36,
                            }}
                          >
                            <Box
                              component="img"
                              src={doc.previewUrl}
                              alt={doc.fileName}
                              sx={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                            />
                          </Box>
                        ) : (
                          <Box
                            sx={{
                              width: 48,
                              height: 36,
                              borderRadius: 1,
                              border: "1px solid",
                              borderColor: "divider",
                              bgcolor: "background.default",
                              display: "grid",
                              placeItems: "center",
                              flexShrink: 0,
                            }}
                          >
                            <InsertDriveFileOutlinedIcon sx={{ fontSize: 18, color: "text.secondary" }} />
                          </Box>
                        )}
                        <Box sx={{ minWidth: 0 }}>
                          <Typography variant="body2" noWrap sx={{ maxWidth: 220, fontWeight: 600 }}>
                            {doc.fileName}
                          </Typography>
                          {doc.note ? (
                            <Typography variant="caption" color="text.secondary" display="block">
                              {doc.note}
                            </Typography>
                          ) : null}
                        </Box>
                      </Stack>
                    </TableCell>
                    <TableCell>{doc.uploadedAt}</TableCell>
                    <TableCell>
                      <StatusChip label={doc.status} />
                    </TableCell>
                    <TableCell align="right">
                      <Stack direction="row" spacing={0.5} justifyContent="flex-end" flexWrap="wrap" useFlexGap>
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<VisibilityOutlinedIcon />}
                          disabled={!canPreview}
                          onClick={() => setPreviewDoc(doc)}
                        >
                          Preview
                        </Button>
                        <Button
                          size="small"
                          color="success"
                          startIcon={<CheckCircleOutlinedIcon />}
                          disabled={doc.status === "Verified"}
                          onClick={() =>
                            reviewPartnerDocument(partnerType, partner.id, doc.id, "Verified")
                          }
                        >
                          Verify
                        </Button>
                        <Button
                          size="small"
                          color="error"
                          startIcon={<HighlightOffIcon />}
                          disabled={doc.status === "Rejected"}
                          onClick={() => {
                            setRejectDocId(doc.id);
                            setRejectNote("");
                          }}
                        >
                          Reject
                        </Button>
                      </Stack>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Dialog
        open={!!previewDoc}
        onClose={() => setPreviewDoc(null)}
        fullWidth
        maxWidth="md"
        PaperProps={{ sx: { borderRadius: 2 } }}
      >
        <DialogTitle sx={{ display: "flex", justifyContent: "space-between", gap: 2, alignItems: "center" }}>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="h6" sx={{ fontWeight: 800 }} noWrap>
              {previewDoc?.type || "Document"}
            </Typography>
            <Typography variant="caption" color="text.secondary" noWrap>
              {previewDoc?.fileName}
            </Typography>
          </Box>
          {previewDoc ? <StatusChip label={previewDoc.status} /> : null}
        </DialogTitle>
        <DialogContent dividers sx={{ bgcolor: "background.default", p: 2 }}>
          {previewDoc?.previewUrl && isImageUrl(previewDoc.previewUrl, previewDoc.fileName) ? (
            <Box
              component="img"
              src={previewDoc.previewUrl}
              alt={previewDoc.fileName}
              sx={{
                display: "block",
                width: "100%",
                maxHeight: "70vh",
                objectFit: "contain",
                borderRadius: 1,
                bgcolor: "#fff",
                border: "1px solid",
                borderColor: "divider",
              }}
            />
          ) : previewDoc?.previewUrl ? (
            <Box sx={{ textAlign: "center", py: 4 }}>
              <InsertDriveFileOutlinedIcon sx={{ fontSize: 48, color: "text.secondary", mb: 1 }} />
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Preview not available for this file type.
              </Typography>
              <Button
                variant="contained"
                href={previewDoc.previewUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open file
              </Button>
            </Box>
          ) : (
            <Typography color="text.secondary">No file URL available.</Typography>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 2.5, py: 1.5 }}>
          {previewDoc?.previewUrl ? (
            <Button href={previewDoc.previewUrl} target="_blank" rel="noopener noreferrer">
              Open in new tab
            </Button>
          ) : null}
          <Button variant="contained" onClick={() => setPreviewDoc(null)}>
            Close
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={!!rejectDocId} onClose={() => setRejectDocId(null)} fullWidth maxWidth="xs">
        <DialogTitle>Reject document</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            size="small"
            multiline
            minRows={2}
            label="Reason for partner"
            value={rejectNote}
            onChange={(e) => setRejectNote(e.target.value)}
            sx={{ mt: 1 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRejectDocId(null)}>Cancel</Button>
          <Button
            color="error"
            variant="contained"
            onClick={() => {
              if (rejectDocId) {
                reviewPartnerDocument(
                  partnerType,
                  partner.id,
                  rejectDocId,
                  "Rejected",
                  rejectNote || "Rejected by admin",
                );
              }
              setRejectDocId(null);
            }}
          >
            Reject
          </Button>
        </DialogActions>
      </Dialog>

      {showAccountControls ? (
        <Dialog open={blockOpen} onClose={() => setBlockOpen(false)} fullWidth maxWidth="xs">
          <DialogTitle>Block {partnerType}</DialogTitle>
          <DialogContent>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
              Blocked partners cannot use the portal until unblocked.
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
                setPartnerAccountStatus(
                  partnerType,
                  partner.id,
                  "Blocked",
                  blockReason || "Blocked by admin",
                );
                setBlockOpen(false);
                setBlockReason("");
              }}
            >
              Block account
            </Button>
          </DialogActions>
        </Dialog>
      ) : null}
    </Card>
  );
}
