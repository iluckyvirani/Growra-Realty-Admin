import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Avatar,
  Box,
  Button,
  Card,
  Divider,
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
import { useAuth } from "../context/AuthContext";
import { PageHeader } from "../components/PageHeader";
import { StatusChip } from "../components/SectionCard";
import { adminSupportApi } from "../lib/admin-support-api";
import { LoginHistoryPanel, formatLoginAt } from "../components/LoginHistoryPanel";
import type { EndUserBuyer } from "../data/mockData";

export function UserDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { session } = useAuth();
  const { getUserById, getUserSavedProperties, getUserInquiries, getPropertyById } = useAdminData();
  const fromList = getUserById(id || "");
  const [fetched, setFetched] = useState<EndUserBuyer | null>(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    if (!id || !session?.token) return;
    let cancelled = false;
    setLoadError(false);
    adminSupportApi
      .getUser(id, session.token)
      .then((res) => {
        if (!cancelled) setFetched(res.data as unknown as EndUserBuyer);
      })
      .catch(() => {
        if (!cancelled) setLoadError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [id, session?.token]);

  const user = useMemo(() => {
    if (fetched && fromList) {
      return {
        ...fetched,
        ...fromList,
        savedPropertyIds:
          fromList.savedPropertyIds?.length
            ? fromList.savedPropertyIds
            : fetched.savedPropertyIds ?? [],
        savedWishlistCount:
          fromList.savedWishlistCount ||
          fetched.savedWishlistCount ||
          fromList.savedPropertyIds?.length ||
          fetched.savedPropertyIds?.length ||
          0,
        totalInquiriesSubmitted:
          fromList.totalInquiriesSubmitted || fetched.totalInquiriesSubmitted || 0,
        preferredLocation: fromList.preferredLocation || fetched.preferredLocation || "—",
        budgetRange: fromList.budgetRange || fetched.budgetRange || "—",
      };
    }
    return fetched ?? fromList;
  }, [fetched, fromList]);

  const saved = useMemo(
    () => (user ? getUserSavedProperties(user.id) : []),
    [user, getUserSavedProperties],
  );

  const inquiries = useMemo(
    () => (user ? getUserInquiries(user.id) : []),
    [user, getUserInquiries],
  );

  if (!user) {
    return (
      <Box>
        <Typography variant="h5">{loadError ? "User not found" : "Loading user…"}</Typography>
        <Button sx={{ mt: 2 }} startIcon={<ArrowBackIcon />} onClick={() => navigate("/users")}>
          Back to users
        </Button>
      </Box>
    );
  }

  const openCount = inquiries.filter(
    (i) => i.status !== "Closed Won" && i.status !== "Closed Lost",
  ).length;
  const wonCount = inquiries.filter((i) => i.status === "Closed Won").length;
  const inquiryTotal = inquiries.length || user.totalInquiriesSubmitted || 0;
  const wishlistTotal = saved.length || user.savedWishlistCount || user.savedPropertyIds?.length || 0;

  return (
    <Box>
      <Button startIcon={<ArrowBackIcon />} onClick={() => navigate("/users")} sx={{ mb: 1.5 }}>
        Back to users
      </Button>

      <PageHeader
        title={user.name}
        subtitle={`Website buyer · ${user.id} · Registered ${user.registeredDate}`}
      />

      {/* Compact profile + stats — single card, no tall sidebar gap */}
      <Card sx={{ p: 2, mb: 2 }}>
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            alignItems: { md: "center" },
            gap: 2,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, minWidth: 0, flex: 1 }}>
            <Avatar sx={{ width: 52, height: 52, bgcolor: "primary.main", fontWeight: 800, fontSize: 20 }}>
              {user.name[0]}
            </Avatar>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 800 }} noWrap>
                {user.name}
              </Typography>
              <Stack
                direction="row"
                spacing={1.5}
                sx={{ flexWrap: "wrap", gap: 0.5, color: "text.secondary", alignItems: "center" }}
              >
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.4 }}>
                  <EmailIcon sx={{ fontSize: 14, color: "primary.main" }} />
                  <Typography variant="caption">{user.email}</Typography>
                </Box>
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.4 }}>
                  <PhoneIcon sx={{ fontSize: 14, color: "primary.main" }} />
                  <Typography variant="caption">{user.phone}</Typography>
                </Box>
              </Stack>
            </Box>
          </Box>

          <Divider orientation="vertical" flexItem sx={{ display: { xs: "none", md: "block" } }} />

          <Box sx={{ display: "flex", gap: 2.5, flexWrap: "wrap", flexShrink: 0 }}>
            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, display: "block" }}>
                LOCATION
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 700 }}>
                {user.preferredLocation?.trim() ? user.preferredLocation : "—"}
              </Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, display: "block" }}>
                BUDGET
              </Typography>
              <Typography variant="body2" color="primary.dark" sx={{ fontWeight: 800 }}>
                {user.budgetRange?.trim() && user.budgetRange !== "—" ? user.budgetRange : "—"}
              </Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, display: "block" }}>
                LAST LOGIN
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {formatLoginAt(user.lastLoginAt || user.lastActiveAt)}
              </Typography>
            </Box>
          </Box>
        </Box>

        <Divider sx={{ my: 1.75 }} />

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr 1fr", sm: "repeat(4, 1fr)" },
            gap: 1.25,
          }}
        >
          {[
            { label: "Saved properties", value: wishlistTotal },
            { label: "Total inquiries", value: inquiryTotal },
            { label: "Open inquiries", value: openCount },
            { label: "Closed won", value: wonCount },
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

      <LoginHistoryPanel userId={user.id} />

      <Card sx={{ mb: 2, overflow: "hidden" }}>
        <Box sx={{ px: 2, py: 1.5, borderBottom: "1px solid", borderColor: "divider" }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
            Saved properties
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Wishlist from the website
          </Typography>
        </Box>
        {saved.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ p: 2.5, textAlign: "center" }}>
            No saved properties yet.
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
                  <TableCell align="right">Open</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {saved.map((p) => (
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
            Inquiry history
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Which property, when, and current status
          </Typography>
        </Box>
        {inquiries.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ p: 2.5, textAlign: "center" }}>
            No inquiries from this user yet.
          </Typography>
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>When</TableCell>
                  <TableCell>Property inquired</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell>Priority</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Staff</TableCell>
                  <TableCell>Message</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {inquiries.map((inq) => {
                  const prop = getPropertyById(inq.propertyId);
                  return (
                    <TableRow key={inq.id} hover>
                      <TableCell sx={{ whiteSpace: "nowrap" }}>
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>
                          {inq.createdAt}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ fontFamily: "monospace" }}>
                          {inq.id}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Box
                          sx={{ display: "flex", alignItems: "center", gap: 1.25, cursor: "pointer" }}
                          onClick={() => navigate(`/properties/${inq.propertyId}`)}
                        >
                          {prop ? (
                            <Box
                              component="img"
                              src={prop.image}
                              alt=""
                              sx={{
                                width: 44,
                                height: 32,
                                borderRadius: 1,
                                objectFit: "cover",
                                flexShrink: 0,
                              }}
                            />
                          ) : null}
                          <Box sx={{ minWidth: 0 }}>
                            <Typography variant="subtitle2" noWrap sx={{ maxWidth: 200, fontWeight: 700 }}>
                              {prop?.title ?? inq.propertyTitle}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {prop?.city ?? inq.propertyLocation} · {inq.propertyId}
                            </Typography>
                          </Box>
                        </Box>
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
                      <TableCell sx={{ maxWidth: 220 }}>
                        <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                          {inq.customerMessage.length > 90
                            ? `${inq.customerMessage.slice(0, 90)}…`
                            : inq.customerMessage}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Card>
    </Box>
  );
}
