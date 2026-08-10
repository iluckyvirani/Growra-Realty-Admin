import { useMemo } from "react";
import { Box, Button, Card, Stack, Typography } from "@mui/material";
import MapOutlinedIcon from "@mui/icons-material/MapOutlined";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import DirectionsIcon from "@mui/icons-material/Directions";

interface LiveLocationCardProps {
  lat: number;
  lng: number;
  label?: string;
  zoom?: number;
  /** Compact embed for dense admin layouts */
  compact?: boolean;
}

/** Prefer OSM embed so invalid Google keys never show a black error panel. */
function osmEmbedUrl(lat: number, lng: number) {
  const delta = 0.012;
  return `https://www.openstreetmap.org/export/embed.html?bbox=${lng - delta}%2C${lat - delta}%2C${lng + delta}%2C${lat + delta}&layer=mapnik&marker=${lat}%2C${lng}`;
}

export function LiveLocationCard({ lat, lng, label, compact = false }: LiveLocationCardProps) {
  const openUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
  const embedUrl = useMemo(() => osmEmbedUrl(lat, lng), [lat, lng]);

  return (
    <Card
      sx={{
        overflow: "hidden",
        border: "1px solid",
        borderColor: "divider",
        boxShadow: "none",
        height: "100%",
      }}
    >
      <Box
        sx={{
          px: compact ? 2 : 2.5,
          pt: compact ? 1.75 : 2,
          pb: compact ? 1.25 : 1.5,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1.5,
          flexWrap: "wrap",
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.25 }}>
            <MapOutlinedIcon color="primary" fontSize="small" />
            <Typography variant={compact ? "subtitle1" : "h6"} sx={{ fontWeight: 700 }}>
              Live location
            </Typography>
          </Stack>
          <Typography variant="body2" color="text.secondary" noWrap>
            {label || "Property pin on map"}
          </Typography>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ fontFamily: "monospace", display: "block", mt: 0.25 }}
          >
            {lat.toFixed(5)}, {lng.toFixed(5)}
          </Typography>
        </Box>
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          <Button
            size="small"
            variant="outlined"
            startIcon={<DirectionsIcon />}
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Directions
          </Button>
          <Button
            size="small"
            variant="contained"
            startIcon={<OpenInNewIcon />}
            href={openUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Open in Maps
          </Button>
        </Stack>
      </Box>
      <Box
        component="iframe"
        title={label ? `Map — ${label}` : "Property location"}
        src={embedUrl}
        sx={{
          display: "block",
          width: "100%",
          height: compact ? { xs: 180, md: 200 } : { xs: 220, md: 260 },
          border: 0,
          borderTop: "1px solid",
          borderColor: "divider",
          bgcolor: "action.hover",
        }}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />
    </Card>
  );
}
