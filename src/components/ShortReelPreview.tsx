import { useRef, useState } from "react";
import { Box, Button, Typography } from "@mui/material";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import PauseIcon from "@mui/icons-material/Pause";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import VolumeOffIcon from "@mui/icons-material/VolumeOff";
import VolumeUpIcon from "@mui/icons-material/VolumeUp";

export type ShortReelPreviewProps = {
  videoUrl: string;
  thumbnailUrl?: string | null;
  title: string;
  description: string;
  propertyTitle?: string | null;
  propertySlug?: string | null;
};

/** Matches website ShortCard look for admin live preview. */
export function ShortReelPreview({
  videoUrl,
  thumbnailUrl,
  title,
  description,
  propertyTitle,
  propertySlug,
}: ShortReelPreviewProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      void v.play();
      setPlaying(true);
    } else {
      v.pause();
      setPlaying(false);
    }
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  };

  return (
    <Box
      sx={{
        position: "relative",
        width: "100%",
        maxWidth: 280,
        mx: "auto",
        aspectRatio: "9 / 16",
        borderRadius: "16px",
        overflow: "hidden",
        bgcolor: "#1B1B1B",
        boxShadow: "0 12px 40px rgba(27,27,27,0.25)",
        "&:hover .play-btn": { opacity: 1 },
      }}
    >
      {videoUrl ? (
        <Box
          component="video"
          ref={videoRef}
          src={videoUrl}
          poster={thumbnailUrl || undefined}
          playsInline
          loop
          muted={muted}
          preload="metadata"
          onClick={togglePlay}
          sx={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
        />
      ) : thumbnailUrl ? (
        <Box
          component="img"
          src={thumbnailUrl}
          alt=""
          sx={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
        />
      ) : (
        <Box
          sx={{
            width: "100%",
            height: "100%",
            display: "grid",
            placeItems: "center",
            bgcolor: "#2a2a2a",
            px: 2,
            textAlign: "center",
          }}
        >
          <Typography variant="body2" sx={{ color: "rgba(255,255,255,0.55)" }}>
            Upload an MP4 to preview the reel
          </Typography>
        </Box>
      )}

      <Box
        sx={{
          pointerEvents: "none",
          position: "absolute",
          inset: 0,
          background: "linear-gradient(to top, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.1) 45%, transparent 70%)",
        }}
      />

      {videoUrl ? (
        <>
          <Box
            className="play-btn"
            component="button"
            type="button"
            onClick={togglePlay}
            aria-label={playing ? "Pause" : "Play"}
            sx={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              zIndex: 2,
              width: 44,
              height: 44,
              border: 0,
              borderRadius: "999px",
              bgcolor: "rgba(255,255,255,0.2)",
              color: "#fff",
              backdropFilter: "blur(6px)",
              display: "grid",
              placeItems: "center",
              cursor: "pointer",
              opacity: 0,
              transition: "opacity 0.2s",
            }}
          >
            {playing ? <PauseIcon fontSize="small" /> : <PlayArrowIcon fontSize="small" />}
          </Box>

          <Box
            component="button"
            type="button"
            onClick={toggleMute}
            aria-label={muted ? "Unmute" : "Mute"}
            sx={{
              position: "absolute",
              top: 12,
              right: 12,
              zIndex: 2,
              width: 32,
              height: 32,
              border: 0,
              borderRadius: "999px",
              bgcolor: "rgba(0,0,0,0.4)",
              color: "#fff",
              display: "grid",
              placeItems: "center",
              cursor: "pointer",
            }}
          >
            {muted ? <VolumeOffIcon sx={{ fontSize: 18 }} /> : <VolumeUpIcon sx={{ fontSize: 18 }} />}
          </Box>
        </>
      ) : null}

      <Box sx={{ position: "absolute", insetInline: 0, bottom: 0, zIndex: 2, p: 1.5 }}>
        <Typography
          sx={{
            color: "#fff",
            fontWeight: 600,
            fontSize: 14,
            lineHeight: 1.35,
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
            mb: description.trim() ? 0.75 : 1,
          }}
        >
          {title.trim() || "Short title"}
        </Typography>
        {description.trim() ? (
          <Typography
            sx={{
              color: "rgba(255,255,255,0.75)",
              fontSize: 11,
              lineHeight: 1.4,
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
              mb: 1,
            }}
          >
            {description.trim()}
          </Typography>
        ) : null}
        {propertySlug ? (
          <Button
            fullWidth
            size="small"
            variant="contained"
            endIcon={<OpenInNewIcon sx={{ fontSize: "14px !important" }} />}
            sx={{
              height: 32,
              fontSize: 12,
              fontWeight: 600,
              textTransform: "none",
              bgcolor: "#C89B3C",
              "&:hover": { bgcolor: "#A67C2D" },
            }}
          >
            View property
          </Button>
        ) : null}
        {propertyTitle && !propertySlug ? (
          <Typography sx={{ color: "rgba(255,255,255,0.65)", fontSize: 11 }}>
            {propertyTitle}
          </Typography>
        ) : null}
      </Box>
    </Box>
  );
}
