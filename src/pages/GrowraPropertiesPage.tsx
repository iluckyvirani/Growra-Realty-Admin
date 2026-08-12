import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Card,
  Chip,
  IconButton,
  InputAdornment,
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
import SearchIcon from "@mui/icons-material/Search";
import StarIcon from "@mui/icons-material/Star";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import { useAdminData } from "../context/AdminDataContext";
import { useAuth } from "../context/AuthContext";
import { PageHeader } from "../components/PageHeader";
import { StatusChip } from "../components/SectionCard";

export function GrowraPropertiesPage() {
  const navigate = useNavigate();
  const { isSuperAdmin } = useAuth();
  const { propertiesList } = useAdminData();
  const [q, setQ] = useState("");

  const rows = useMemo(() => {
    const growra = propertiesList.filter((p) => p.submitterType === "Admin");
    const query = q.trim().toLowerCase();
    if (!query) return growra;
    return growra.filter(
      (p) =>
        p.title.toLowerCase().includes(query) ||
        p.city.toLowerCase().includes(query) ||
        p.location.toLowerCase().includes(query) ||
        p.id.toLowerCase().includes(query),
    );
  }, [propertiesList, q]);

  return (
    <Box>
      <PageHeader
        title="Growra properties"
        subtitle="Official listings added by Growra Realty (not owner/agent submissions)."
        action={
          isSuperAdmin ? (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => navigate("/growra-properties/new")}
            >
              Add Growra property
            </Button>
          ) : undefined
        }
      />

      <Card sx={{ p: 2, mb: 2, boxShadow: "none", border: "1px solid", borderColor: "divider" }}>
        <TextField
          size="small"
          fullWidth
          placeholder="Search title, city, locality…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
          }}
        />
      </Card>

      <Card sx={{ boxShadow: "none", border: "1px solid", borderColor: "divider" }}>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Property</TableCell>
                <TableCell>Purpose</TableCell>
                <TableCell>Price</TableCell>
                <TableCell>City</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6}>
                    <Box sx={{ py: 6, textAlign: "center" }}>
                      <Typography color="text.secondary">
                        No Growra properties yet.
                        {isSuperAdmin ? " Click “Add Growra property” to create one." : ""}
                      </Typography>
                    </Box>
                  </TableCell>
                </TableRow>
              ) : (
                rows.map((p) => (
                  <TableRow
                    key={p.id}
                    hover
                    sx={{ cursor: "pointer" }}
                    onClick={() => navigate(`/properties/${p.id}`)}
                  >
                    <TableCell>
                      <Stack direction="row" spacing={1.5} alignItems="center">
                        <Box
                          component="img"
                          src={p.image}
                          alt=""
                          sx={{
                            width: 52,
                            height: 40,
                            objectFit: "cover",
                            borderRadius: 1,
                            bgcolor: "grey.100",
                          }}
                        />
                        <Box>
                          <Stack direction="row" spacing={0.75} alignItems="center">
                            <Typography fontWeight={600} variant="body2">
                              {p.title}
                            </Typography>
                            {p.isFeatured ? (
                              <StarIcon sx={{ fontSize: 16, color: "warning.main" }} />
                            ) : null}
                          </Stack>
                          <Typography variant="caption" color="text.secondary">
                            {p.bedrooms} BHK · {p.category} · {p.location}
                          </Typography>
                        </Box>
                      </Stack>
                    </TableCell>
                    <TableCell>
                      <Chip size="small" label={p.listingPurpose} />
                    </TableCell>
                    <TableCell>{p.formattedPrice}</TableCell>
                    <TableCell>{p.city}</TableCell>
                    <TableCell>
                      <StatusChip status={p.availability} />
                    </TableCell>
                    <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                      <Tooltip title="View">
                        <IconButton size="small" onClick={() => navigate(`/properties/${p.id}`)}>
                          <VisibilityOutlinedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </Box>
  );
}
