import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Card,
  Checkbox,
  Chip,
  CircularProgress,
  Container,
  Divider,
  FormControlLabel,
  IconButton,
  InputAdornment,
  Link,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import LoginIcon from "@mui/icons-material/Login";
import AdminPanelSettingsOutlinedIcon from "@mui/icons-material/AdminPanelSettingsOutlined";
import HeadphonesOutlinedIcon from "@mui/icons-material/HeadphonesOutlined";
import BadgeOutlinedIcon from "@mui/icons-material/BadgeOutlined";
import { useAuth } from "../context/AuthContext";
import { INITIAL_STAFF } from "../data/mockData";

export function LoginPage() {
  const navigate = useNavigate();
  const { loginWithEmail, isAuthenticated } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successToast, setSuccessToast] = useState(false);

  useEffect(() => {
    if (isAuthenticated) navigate("/", { replace: true });
  }, [isAuthenticated, navigate]);

  const finishLogin = () => {
    setLoading(false);
    setSuccessToast(true);
    setTimeout(() => navigate("/"), 400);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);
    const result = await loginWithEmail(email, password);
    if (!result.ok) {
      setLoading(false);
      setErrorMsg(result.error || "Login failed");
      return;
    }
    finishLogin();
  };

  const quickStaff = INITIAL_STAFF.filter((s) => s.status === "Active");

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", width: "100%", bgcolor: "#FAF8F3" }}>
      <Box
        sx={{
          display: { xs: "none", md: "flex" },
          flex: "0 0 50%",
          flexDirection: "column",
          justifyContent: "space-between",
          alignItems: "center",
          p: 6,
          bgcolor: "#F7F3E9",
          borderRight: "1px solid #E8E2D8",
        }}
      >
        <Box />
        <Box sx={{ textAlign: "center", maxWidth: 420 }}>
          <Box
            component="img"
            src="/logo-transparent.png"
            alt="Growra"
            sx={{ maxHeight: 140, mb: 3, objectFit: "contain" }}
          />
          <Typography variant="h4" sx={{ fontWeight: 800, color: "#C89B3C", mb: 1.5 }}>
            Welcome Back!
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Super Admin sees everything. Staff only sees assigned work + diary.
          </Typography>
        </Box>
        <Typography variant="caption" color="text.disabled">
          © 2026 Growra Realty
        </Typography>
      </Box>

      <Box sx={{ flex: 1, display: "grid", placeItems: "center", p: 3 }}>
        <Container maxWidth="xs" disableGutters>
          <Card sx={{ p: 4, borderRadius: 4, border: "1px solid", borderColor: "divider" }}>
            <Box component="form" onSubmit={handleSubmit} sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <Box sx={{ textAlign: "center" }}>
                <AdminPanelSettingsOutlinedIcon sx={{ fontSize: 40, color: "primary.main", mb: 1 }} />
                <Typography variant="h5" fontWeight={800}>
                  Admin / Staff Login
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Any password works. Staff emails open staff mode.
                </Typography>
              </Box>

              {errorMsg ? (
                <Alert severity="error" onClose={() => setErrorMsg("")}>
                  {errorMsg}
                </Alert>
              ) : null}

              <TextField
                fullWidth
                label="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <EmailOutlinedIcon color="primary" fontSize="small" />
                      </InputAdornment>
                    ),
                  },
                }}
              />
              <TextField
                fullWidth
                type={showPassword ? "text" : "password"}
                label="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockOutlinedIcon color="primary" fontSize="small" />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton size="small" onClick={() => setShowPassword((s) => !s)}>
                          {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  },
                }}
              />

              <FormControlLabel
                control={<Checkbox checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} />}
                label="Remember me"
              />

              <Button type="submit" variant="contained" disabled={loading} startIcon={!loading ? <LoginIcon /> : undefined}>
                {loading ? <CircularProgress size={22} color="inherit" /> : "Login"}
              </Button>

              <Divider>Quick demo</Divider>

              <Button
                variant="outlined"
                onClick={async () => {
                  setLoading(true);
                  setEmail("admin@growra.com");
                  setPassword("admin123");
                  const result = await loginWithEmail("admin@growra.com", "admin123");
                  if (!result.ok) {
                    setLoading(false);
                    setErrorMsg(result.error || "Login failed");
                    return;
                  }
                  finishLogin();
                }}
              >
                Super Admin
              </Button>
              <Stack direction="row" useFlexGap spacing={1} sx={{ flexWrap: "wrap" }}>
                {quickStaff.map((s) => (
                  <Chip
                    key={s.id}
                    icon={<BadgeOutlinedIcon />}
                    label={s.name.split(" ")[0]}
                    clickable
                    onClick={async () => {
                      setLoading(true);
                      setEmail(s.email);
                      setPassword("staff123");
                      const result = await loginWithEmail("staff@growra.com", "staff123");
                      if (!result.ok) {
                        setLoading(false);
                        setErrorMsg(result.error || "Login failed");
                        return;
                      }
                      finishLogin();
                    }}
                  />
                ))}
              </Stack>
              <Typography variant="caption" color="text.secondary">
                Admin: admin@growra.com / admin123 · Staff: staff@growra.com / staff123
              </Typography>

              <Box sx={{ textAlign: "center" }}>
                <HeadphonesOutlinedIcon sx={{ fontSize: 16, verticalAlign: "middle", mr: 0.5 }} color="primary" />
                <Link underline="hover" variant="body2" sx={{ cursor: "pointer" }}>
                  Contact Support
                </Link>
              </Box>
            </Box>
          </Card>
        </Container>
      </Box>

      <Snackbar open={successToast} autoHideDuration={1200} anchorOrigin={{ vertical: "top", horizontal: "center" }}>
        <Alert severity="success" variant="filled">
          Authenticated
        </Alert>
      </Snackbar>
    </Box>
  );
}
