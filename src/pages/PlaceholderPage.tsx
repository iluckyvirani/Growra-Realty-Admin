import { Typography } from "@mui/material";

export function PlaceholderPage({ title }: { title: string }) {
  return (
    <>
      <Typography variant="h5" gutterBottom>
        {title}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        This section is ready for your next instructions.
      </Typography>
    </>
  );
}
