import { useEffect, useMemo, useState } from "react";
import {
  Avatar,
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  Divider,
  FormControl,
  FormControlLabel,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Switch,
  Tab,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";
import BusinessOutlinedIcon from "@mui/icons-material/BusinessOutlined";
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import HomeWorkOutlinedIcon from "@mui/icons-material/HomeWorkOutlined";
import LinkOutlinedIcon from "@mui/icons-material/LinkOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import MapOutlinedIcon from "@mui/icons-material/MapOutlined";
import NotificationsOutlinedIcon from "@mui/icons-material/NotificationsOutlined";
import PaletteOutlinedIcon from "@mui/icons-material/PaletteOutlined";
import PersonOutlinedIcon from "@mui/icons-material/PersonOutlined";
import PublicOutlinedIcon from "@mui/icons-material/PublicOutlined";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import { PageHeader } from "../components/PageHeader";
import {
  checkGoogleMapsApiKey,
  type GoogleMapsKeyStatus,
} from "../utils/checkGoogleMapsKey";
import { useAdminData } from "../context/AdminDataContext";
import { useAuth } from "../context/AuthContext";
import { adminSettingsApi } from "../lib/admin-settings-api";
import { ApiError } from "../lib/api";

const SECTIONS = [
  { id: "profile", label: "Admin profile", icon: <PersonOutlinedIcon fontSize="small" /> },
  { id: "company", label: "Company & address", icon: <BusinessOutlinedIcon fontSize="small" /> },
  { id: "branding", label: "Branding", icon: <PaletteOutlinedIcon fontSize="small" /> },
  { id: "locale", label: "Localization", icon: <PublicOutlinedIcon fontSize="small" /> },
  { id: "maps", label: "Google Maps", icon: <MapOutlinedIcon fontSize="small" /> },
  { id: "listings", label: "Listing defaults", icon: <HomeWorkOutlinedIcon fontSize="small" /> },
  { id: "notifications", label: "Notifications", icon: <NotificationsOutlinedIcon fontSize="small" /> },
  { id: "social", label: "Social links", icon: <LinkOutlinedIcon fontSize="small" /> },
  { id: "security", label: "Security", icon: <LockOutlinedIcon fontSize="small" /> },
] as const;

type SectionId = (typeof SECTIONS)[number]["id"];

function SectionTitle({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <Box sx={{ mb: 2.5 }}>
      <Typography variant="h6">{title}</Typography>
      <Typography variant="body2" color="text.secondary">
        {subtitle}
      </Typography>
    </Box>
  );
}

function ColorSwatch({
  value,
  active,
  onClick,
}: {
  value: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <Box
      component="button"
      type="button"
      onClick={onClick}
      aria-label={`Brand color ${value}`}
      sx={{
        width: 36,
        height: 36,
        borderRadius: "50%",
        bgcolor: value,
        border: "3px solid",
        borderColor: active ? "#1B1B1B" : "transparent",
        outline: active ? `2px solid ${value}` : "none",
        outlineOffset: 2,
        cursor: "pointer",
        p: 0,
        appearance: "none",
      }}
    />
  );
}

export function SettingsPage() {
  const { session } = useAuth();
  const token = session?.token;
  const [section, setSection] = useState<SectionId>("profile");
  const [saved, setSaved] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsLoaded, setSettingsLoaded] = useState(false);

  // Profile
  const [adminName, setAdminName] = useState("System Super Admin");
  const [adminEmail, setAdminEmail] = useState("admin@growra.com");
  const [adminPhone, setAdminPhone] = useState("+91 98765 00000");
  const [adminRole, setAdminRole] = useState("Super Admin");

  // Company
  const [companyName, setCompanyName] = useState("Growra Realty");
  const [supportEmail, setSupportEmail] = useState("hello@growra.com");
  const [supportPhone, setSupportPhone] = useState("+91 98765 00000");
  const [gstin, setGstin] = useState("09AABCG1234A1Z5");
  const [website, setWebsite] = useState("https://growra.com");
  const [addressLine1, setAddressLine1] = useState("12th Floor, Growra Tower");
  const [addressLine2, setAddressLine2] = useState("Sector 62");
  const [city, setCity] = useState("Noida");
  const [state, setState] = useState("Uttar Pradesh");
  const [pincode, setPincode] = useState("201301");

  // Branding
  const [tagline, setTagline] = useState("Find Better Places to Live, Work & Wonder");
  const [brandColor, setBrandColor] = useState("#C89B3C");
  const [logoName, setLogoName] = useState("growra-logo.png");

  // Locale
  const [currency, setCurrency] = useState("INR");
  const [timezone, setTimezone] = useState("Asia/Kolkata");
  const [dateFormat, setDateFormat] = useState("DD MMM YYYY");
  const [language, setLanguage] = useState("en-IN");
  const [unitSystem, setUnitSystem] = useState("sqft");

  // Google Maps — seed from Vite env / demo key if empty or placeholder
  const [googleMapsKey, setGoogleMapsKey] = useState(() => {
    const envKey =
      (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined)?.trim() ||
      "AIzaSyBEIm9GE0iJQETlvOnEZ2lluTsXcvqJaaU";
    const stored = (localStorage.getItem("growra_gmaps_key") || "").trim();
    if (!stored || stored === "test-key-phase10" || stored.startsWith("test-key")) {
      return envKey;
    }
    return stored;
  });
  const [showMapsKey, setShowMapsKey] = useState(false);
  const [mapsKeyStatus, setMapsKeyStatus] = useState<GoogleMapsKeyStatus>("idle");
  const [mapsKeyMessage, setMapsKeyMessage] = useState("Not tested yet. Paste your key and click Check status.");
  const [defaultMapCenter, setDefaultMapCenter] = useState("Noida, India");
  const [mapZoom, setMapZoom] = useState("12");
  const [enablePropertyMap, setEnablePropertyMap] = useState(true);
  const [enableSitePicker, setEnableSitePicker] = useState(true);

  // Listings
  const [defaultCity, setDefaultCity] = useState("Noida");
  const [autoApproveAdmin, setAutoApproveAdmin] = useState(true);
  const [requireStaffVerify, setRequireStaffVerify] = useState(true);
  const [featuredLimit, setFeaturedLimit] = useState("12");
  const [inquiryRoute, setInquiryRoute] = useState("admin-first");

  // Notifications — synced with notificationPrefs store
  const { notificationPrefs, updateNotificationPrefs } = useAdminData();
  const [notifyPending, setNotifyPending] = useState(notificationPrefs.events.pendingVerification);
  const [notifyInquiry, setNotifyInquiry] = useState(notificationPrefs.events.newInquiries);
  const [notifyAssign, setNotifyAssign] = useState(notificationPrefs.events.staffAssignments);
  const [notifySold, setNotifySold] = useState(true);
  const [notifyTicket, setNotifyTicket] = useState(notificationPrefs.events.ticketUpdates);
  const [notifyChat, setNotifyChat] = useState(notificationPrefs.events.chatMessages);
  const [notifyKyc, setNotifyKyc] = useState(notificationPrefs.events.kycUpdates);
  const [notifyDailyDigest, setNotifyDailyDigest] = useState(notificationPrefs.events.dailyDigest);
  const [emailAlerts, setEmailAlerts] = useState(notificationPrefs.emailEnabled);
  const [smsAlerts, setSmsAlerts] = useState(notificationPrefs.smsEnabled);
  const [notifyEmail, setNotifyEmail] = useState(notificationPrefs.emailAddress);
  const [notifyMobile, setNotifyMobile] = useState(notificationPrefs.mobileNumber);

  // Social
  const [facebook, setFacebook] = useState("https://facebook.com/growrarealty");
  const [instagram, setInstagram] = useState("https://instagram.com/growrarealty");
  const [linkedin, setLinkedin] = useState("https://linkedin.com/company/growra");
  const [youtube, setYoutube] = useState("");
  const [whatsapp, setWhatsapp] = useState("+919876500000");

  // Security
  const [twoFactor, setTwoFactor] = useState(false);
  const [sessionTimeout, setSessionTimeout] = useState("60");

  const initials = useMemo(
    () =>
      adminName
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase() ?? "")
        .join(""),
    [adminName],
  );

  useEffect(() => {
    if (!token || settingsLoaded) return;
    let cancelled = false;
    void adminSettingsApi
      .get(token)
      .then((res) => {
        if (cancelled) return;
        const d = res.data;
        setCompanyName(d.company.name || "Growra Realty");
        setSupportEmail(d.company.supportEmail || "");
        setSupportPhone(d.company.supportPhone || "");
        setGstin(d.company.gstin || "");
        setWebsite(d.company.website || "");
        setAddressLine1(d.company.addressLine1 || "");
        setAddressLine2(d.company.addressLine2 || "");
        setCity(d.company.city || "");
        setState(d.company.state || "");
        setPincode(d.company.pincode || "");
        setTagline(d.branding.tagline || "");
        setBrandColor(d.branding.brandColor || "#C89B3C");
        setLogoName(d.branding.logoName || "growra-logo.png");
        setCurrency(d.locale.currency || "INR");
        setTimezone(d.locale.timezone || "Asia/Kolkata");
        setDateFormat(d.locale.dateFormat || "DD MMM YYYY");
        setLanguage(d.locale.language || "en-IN");
        setUnitSystem(d.locale.unitSystem || "sqft");
        const envMapsKey =
          (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined)?.trim() ||
          "AIzaSyBEIm9GE0iJQETlvOnEZ2lluTsXcvqJaaU";
        const rawKey = String(d.maps.googleMapsKey || localStorage.getItem("growra_gmaps_key") || "").trim();
        const key =
          !rawKey || rawKey === "test-key-phase10" || rawKey.startsWith("test-key")
            ? envMapsKey
            : rawKey;
        setGoogleMapsKey(key);
        if (key) localStorage.setItem("growra_gmaps_key", key);
        setDefaultMapCenter(d.maps.defaultMapCenter || "Noida, India");
        setMapZoom(String(d.maps.mapZoom || "12"));
        setEnablePropertyMap(Boolean(d.maps.enablePropertyMap));
        setEnableSitePicker(Boolean(d.maps.enableSitePicker));
        setDefaultCity(d.listingDefaults.defaultCity || "Noida");
        setFeaturedLimit(String(d.listingDefaults.featuredLimit || "12"));
        setInquiryRoute(d.listingDefaults.inquiryRoute || "admin-first");
        setAutoApproveAdmin(Boolean(d.listingDefaults.autoApproveAdmin));
        setRequireStaffVerify(Boolean(d.listingDefaults.requireStaffVerify));
        setFacebook(d.social.facebook || "");
        setInstagram(d.social.instagram || "");
        setLinkedin(d.social.linkedin || "");
        setYoutube(d.social.youtube || "");
        setWhatsapp(d.social.whatsapp || "");
        setSettingsLoaded(true);
      })
      .catch(() => {
        if (!cancelled) setSettingsLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, [token, settingsLoaded]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem("growra_gmaps_key", googleMapsKey.trim());
    updateNotificationPrefs({
      emailEnabled: emailAlerts,
      emailAddress: notifyEmail,
      smsEnabled: smsAlerts,
      mobileNumber: notifyMobile,
      events: {
        pendingVerification: notifyPending,
        newInquiries: notifyInquiry,
        staffAssignments: notifyAssign,
        ticketUpdates: notifyTicket,
        chatMessages: notifyChat,
        kycUpdates: notifyKyc,
        dailyDigest: notifyDailyDigest,
      },
    });
    if (!token) {
      setSaved(true);
      window.setTimeout(() => setSaved(false), 2500);
      return;
    }
    setSavingSettings(true);
    try {
      await adminSettingsApi.save(
        {
          company: {
            name: companyName,
            supportEmail,
            supportPhone,
            gstin,
            website,
            addressLine1,
            addressLine2,
            city,
            state,
            pincode,
          },
          branding: {
            tagline,
            brandColor,
            logoName,
            logoUrl: "",
          },
          locale: {
            currency,
            timezone,
            dateFormat,
            language,
            unitSystem,
          },
          maps: {
            googleMapsKey: googleMapsKey.trim(),
            defaultMapCenter,
            mapZoom,
            enablePropertyMap,
            enableSitePicker,
          },
          listingDefaults: {
            defaultCity,
            featuredLimit,
            inquiryRoute,
            autoApproveAdmin,
            requireStaffVerify,
          },
          social: {
            facebook,
            instagram,
            linkedin,
            youtube,
            whatsapp,
          },
        },
        token,
      );
      setSaved(true);
      window.setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      console.error(err instanceof ApiError ? err.message : err);
    } finally {
      setSavingSettings(false);
    }
  };

  const handleCheckMapsKey = async () => {
    setMapsKeyStatus("checking");
    setMapsKeyMessage("Contacting Google Maps…");
    const result = await checkGoogleMapsApiKey(googleMapsKey);
    setMapsKeyStatus(result.status);
    setMapsKeyMessage(result.message);
    if (result.status === "valid") {
      localStorage.setItem("growra_gmaps_key", googleMapsKey.trim());
    }
  };

  const mapsStatusChip = useMemo(() => {
    switch (mapsKeyStatus) {
      case "checking":
        return <Chip icon={<CircularProgress size={14} color="inherit" />} label="Checking…" size="small" sx={{ fontWeight: 700 }} />;
      case "valid":
        return (
          <Chip
            icon={<CheckCircleOutlinedIcon />}
            label="Working"
            size="small"
            color="success"
            sx={{ fontWeight: 700 }}
          />
        );
      case "restricted":
        return (
          <Chip
            icon={<WarningAmberIcon />}
            label="Restricted"
            size="small"
            color="warning"
            sx={{ fontWeight: 700 }}
          />
        );
      case "invalid":
        return (
          <Chip
            icon={<WarningAmberIcon />}
            label="Not working"
            size="small"
            color="error"
            sx={{ fontWeight: 700 }}
          />
        );
      default:
        return <Chip label="Not tested" size="small" variant="outlined" sx={{ fontWeight: 700 }} />;
    }
  }, [mapsKeyStatus]);

  const brandColors = ["#C89B3C", "#1B1B1B", "#15803D", "#0F766E", "#B45309", "#1D4ED8"];

  return (
    <Box>
      <PageHeader
        title="Settings"
        subtitle="Profile, company, branding, listing rules, notifications, and security for the Growra admin panel."
        action={
          <Button
            form="settings-form"
            type="submit"
            variant="contained"
            startIcon={<SaveOutlinedIcon />}
          >
            Save all
          </Button>
        }
        secondaryAction={
          saved ? (
            <Chip label="Saved" color="success" size="small" sx={{ fontWeight: 700 }} />
          ) : undefined
        }
      />

      <Box
        component="form"
        id="settings-form"
        onSubmit={handleSave}
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "220px 1fr" },
          gap: 2,
          alignItems: "start",
        }}
      >
        <Card
          sx={{
            p: 1,
            position: { md: "sticky" },
            top: { md: 88 },
            border: "1px solid",
            borderColor: "divider",
          }}
        >
          <Tabs
            orientation="vertical"
            value={section}
            onChange={(_, v: SectionId) => setSection(v)}
            variant="scrollable"
            sx={{
              minHeight: 0,
              "& .MuiTabs-indicator": {
                left: 0,
                right: "auto",
                width: 3,
                borderRadius: 2,
                bgcolor: "primary.main",
              },
              "& .MuiTab-root": {
                alignItems: "center",
                justifyContent: "flex-start",
                textAlign: "left",
                minHeight: 44,
                px: 1.5,
                gap: 1,
                color: "text.secondary",
                "&.Mui-selected": {
                  color: "text.primary",
                  bgcolor: "rgba(200,155,60,0.1)",
                  fontWeight: 800,
                },
              },
              "& .MuiTabs-flexContainer": { gap: 0.25 },
            }}
          >
            {SECTIONS.map((s) => (
              <Tab
                key={s.id}
                value={s.id}
                icon={s.icon}
                iconPosition="start"
                label={s.label}
              />
            ))}
          </Tabs>
        </Card>

        <Card sx={{ p: { xs: 2, md: 3 }, border: "1px solid", borderColor: "divider", minHeight: 420 }}>
          {section === "profile" ? (
            <Box>
              <SectionTitle
                title="Admin profile"
                subtitle="Your identity on assignment logs, approvals, and the top bar."
              />
              <Stack direction={{ xs: "column", sm: "row" }} spacing={2.5} sx={{ mb: 3, alignItems: { sm: "center" } }}>
                <Avatar
                  sx={{
                    width: 72,
                    height: 72,
                    bgcolor: brandColor,
                    fontWeight: 800,
                    fontSize: 24,
                  }}
                >
                  {initials || "SA"}
                </Avatar>
                <Box>
                  <Typography variant="subtitle1">{adminName}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {adminRole} · {adminEmail}
                  </Typography>
                  <Button size="small" sx={{ mt: 1, fontWeight: 700 }} disabled>
                    Upload photo (soon)
                  </Button>
                </Box>
              </Stack>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                  gap: 2,
                }}
              >
                <TextField label="Full name" fullWidth value={adminName} onChange={(e) => setAdminName(e.target.value)} />
                <FormControl fullWidth>
                  <InputLabel>Role</InputLabel>
                  <Select value={adminRole} label="Role" onChange={(e) => setAdminRole(e.target.value)}>
                    <MenuItem value="Super Admin">Super Admin</MenuItem>
                    <MenuItem value="Operations Manager">Operations Manager</MenuItem>
                    <MenuItem value="Verification Lead">Verification Lead</MenuItem>
                  </Select>
                </FormControl>
                <TextField
                  label="Email"
                  type="email"
                  fullWidth
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                />
                <TextField label="Phone" fullWidth value={adminPhone} onChange={(e) => setAdminPhone(e.target.value)} />
              </Box>
            </Box>
          ) : null}

          {section === "company" ? (
            <Box>
              <SectionTitle
                title="Company & address"
                subtitle="Used on emails, invoices footers, and the public website contact block."
              />
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                  gap: 2,
                }}
              >
                <TextField
                  label="Company name"
                  fullWidth
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  sx={{ gridColumn: { sm: "1 / -1" } }}
                />
                <TextField
                  label="Support email"
                  type="email"
                  fullWidth
                  value={supportEmail}
                  onChange={(e) => setSupportEmail(e.target.value)}
                />
                <TextField
                  label="Support phone"
                  fullWidth
                  value={supportPhone}
                  onChange={(e) => setSupportPhone(e.target.value)}
                />
                <TextField label="Website" fullWidth value={website} onChange={(e) => setWebsite(e.target.value)} />
                <TextField label="GSTIN" fullWidth value={gstin} onChange={(e) => setGstin(e.target.value)} />
                <TextField
                  label="Address line 1"
                  fullWidth
                  value={addressLine1}
                  onChange={(e) => setAddressLine1(e.target.value)}
                  sx={{ gridColumn: { sm: "1 / -1" } }}
                />
                <TextField
                  label="Address line 2"
                  fullWidth
                  value={addressLine2}
                  onChange={(e) => setAddressLine2(e.target.value)}
                  sx={{ gridColumn: { sm: "1 / -1" } }}
                />
                <TextField label="City" fullWidth value={city} onChange={(e) => setCity(e.target.value)} />
                <TextField label="State" fullWidth value={state} onChange={(e) => setState(e.target.value)} />
                <TextField label="PIN code" fullWidth value={pincode} onChange={(e) => setPincode(e.target.value)} />
              </Box>
            </Box>
          ) : null}

          {section === "branding" ? (
            <Box>
              <SectionTitle
                title="Branding"
                subtitle="Logo, tagline, and accent color for admin chrome and email templates."
              />
              <Stack spacing={2.5}>
                <TextField
                  label="Tagline"
                  fullWidth
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                />
                <Box>
                  <Typography variant="subtitle2" sx={{ mb: 1 }}>
                    Accent color
                  </Typography>
                  <Stack direction="row" spacing={1.5} sx={{ flexWrap: "wrap", gap: 1.5 }}>
                    {brandColors.map((c) => (
                      <ColorSwatch
                        key={c}
                        value={c}
                        active={brandColor === c}
                        onClick={() => setBrandColor(c)}
                      />
                    ))}
                    <TextField
                      label="Custom hex"
                      size="small"
                      value={brandColor}
                      onChange={(e) => setBrandColor(e.target.value)}
                      sx={{ width: 140 }}
                    />
                  </Stack>
                </Box>
                <Box
                  sx={{
                    p: 2,
                    borderRadius: 2,
                    border: "1px dashed",
                    borderColor: "divider",
                    bgcolor: "background.default",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 2,
                    flexWrap: "wrap",
                  }}
                >
                  <Box>
                    <Typography variant="subtitle2">Logo file</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {logoName} · PNG or SVG, max 1 MB
                    </Typography>
                  </Box>
                  <Button
                    variant="outlined"
                    onClick={() => setLogoName("growra-logo-updated.png")}
                  >
                    Replace logo
                  </Button>
                </Box>
                <Box
                  sx={{
                    p: 2.5,
                    borderRadius: 2,
                    bgcolor: "#FAF8F3",
                    border: "1px solid",
                    borderColor: "divider",
                  }}
                >
                  <Typography variant="overline" color="text.secondary">
                    Preview
                  </Typography>
                  <Typography variant="h5" sx={{ color: brandColor, fontWeight: 800, mt: 0.5 }}>
                    {companyName}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {tagline}
                  </Typography>
                </Box>
              </Stack>
            </Box>
          ) : null}

          {section === "locale" ? (
            <Box>
              <SectionTitle
                title="Localization"
                subtitle="Currency, units, and formats for prices and dates across admin and website."
              />
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                  gap: 2,
                }}
              >
                <FormControl fullWidth>
                  <InputLabel>Currency</InputLabel>
                  <Select value={currency} label="Currency" onChange={(e) => setCurrency(e.target.value)}>
                    <MenuItem value="INR">INR — Indian Rupee (₹)</MenuItem>
                    <MenuItem value="USD">USD — US Dollar ($)</MenuItem>
                    <MenuItem value="AED">AED — UAE Dirham</MenuItem>
                  </Select>
                </FormControl>
                <FormControl fullWidth>
                  <InputLabel>Timezone</InputLabel>
                  <Select value={timezone} label="Timezone" onChange={(e) => setTimezone(e.target.value)}>
                    <MenuItem value="Asia/Kolkata">Asia/Kolkata (IST)</MenuItem>
                    <MenuItem value="Asia/Dubai">Asia/Dubai (GST)</MenuItem>
                    <MenuItem value="America/New_York">America/New York (ET)</MenuItem>
                  </Select>
                </FormControl>
                <FormControl fullWidth>
                  <InputLabel>Date format</InputLabel>
                  <Select value={dateFormat} label="Date format" onChange={(e) => setDateFormat(e.target.value)}>
                    <MenuItem value="DD MMM YYYY">05 Aug 2026</MenuItem>
                    <MenuItem value="DD/MM/YYYY">05/08/2026</MenuItem>
                    <MenuItem value="MM/DD/YYYY">08/05/2026</MenuItem>
                  </Select>
                </FormControl>
                <FormControl fullWidth>
                  <InputLabel>Language</InputLabel>
                  <Select value={language} label="Language" onChange={(e) => setLanguage(e.target.value)}>
                    <MenuItem value="en-IN">English (India)</MenuItem>
                    <MenuItem value="hi-IN">Hindi</MenuItem>
                    <MenuItem value="en-US">English (US)</MenuItem>
                  </Select>
                </FormControl>
                <FormControl fullWidth>
                  <InputLabel>Area unit</InputLabel>
                  <Select value={unitSystem} label="Area unit" onChange={(e) => setUnitSystem(e.target.value)}>
                    <MenuItem value="sqft">Square feet (sqft)</MenuItem>
                    <MenuItem value="sqm">Square metres (sqm)</MenuItem>
                    <MenuItem value="yard">Square yards</MenuItem>
                  </Select>
                </FormControl>
              </Box>
            </Box>
          ) : null}

          {section === "maps" ? (
            <Box>
              <SectionTitle
                title="Google Maps"
                subtitle="API key for property location maps, site visit pins, and address search on the website."
              />

              <Stack direction="row" spacing={1} sx={{ mb: 2, alignItems: "center", flexWrap: "wrap", gap: 1 }}>
                <Typography variant="subtitle2">Key status</Typography>
                {mapsStatusChip}
              </Stack>

              <Stack spacing={2} sx={{ maxWidth: 640 }}>
                <TextField
                  label="Google Maps API key"
                  fullWidth
                  value={googleMapsKey}
                  onChange={(e) => {
                    setGoogleMapsKey(e.target.value);
                    setMapsKeyStatus("idle");
                    setMapsKeyMessage("Key changed — run Check status again.");
                  }}
                  type={showMapsKey ? "text" : "password"}
                  placeholder="AIza…"
                  autoComplete="off"
                  helperText="Create a key in Google Cloud Console with Maps JavaScript API enabled. Restrict by HTTP referrer in production."
                  slotProps={{
                    input: {
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            aria-label={showMapsKey ? "Hide key" : "Show key"}
                            onClick={() => setShowMapsKey((v) => !v)}
                            edge="end"
                            size="small"
                          >
                            {showMapsKey ? <VisibilityOffIcon /> : <VisibilityIcon />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    },
                  }}
                />

                <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap", alignItems: "center" }}>
                  <Button
                    type="button"
                    variant="contained"
                    startIcon={
                      mapsKeyStatus === "checking" ? (
                        <CircularProgress size={16} color="inherit" />
                      ) : (
                        <MapOutlinedIcon />
                      )
                    }
                    onClick={handleCheckMapsKey}
                    disabled={mapsKeyStatus === "checking" || !googleMapsKey.trim()}
                  >
                    Check status
                  </Button>
                  <Button
                    type="button"
                    variant="outlined"
                    color="inherit"
                    onClick={() => {
                      setGoogleMapsKey("");
                      setMapsKeyStatus("idle");
                      setMapsKeyMessage("Key cleared. Paste a new key to test.");
                      localStorage.removeItem("growra_gmaps_key");
                    }}
                  >
                    Clear key
                  </Button>
                </Box>

                <Box
                  sx={{
                    p: 1.75,
                    borderRadius: "8px",
                    border: "1px solid",
                    borderColor:
                      mapsKeyStatus === "valid"
                        ? "success.main"
                        : mapsKeyStatus === "invalid"
                          ? "error.light"
                          : mapsKeyStatus === "restricted"
                            ? "warning.main"
                            : "divider",
                    bgcolor:
                      mapsKeyStatus === "valid"
                        ? "rgba(21,128,61,0.06)"
                        : mapsKeyStatus === "invalid"
                          ? "rgba(220,38,38,0.06)"
                          : mapsKeyStatus === "restricted"
                            ? "rgba(217,119,6,0.08)"
                            : "background.default",
                  }}
                >
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {mapsKeyMessage}
                  </Typography>
                </Box>

                <Divider />

                <Typography variant="subtitle2">Map defaults</Typography>
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                    gap: 2,
                  }}
                >
                  <TextField
                    label="Default map center"
                    fullWidth
                    value={defaultMapCenter}
                    onChange={(e) => setDefaultMapCenter(e.target.value)}
                    helperText="City or lat,lng used when a property has no coordinates"
                  />
                  <FormControl fullWidth>
                    <InputLabel>Default zoom</InputLabel>
                    <Select value={mapZoom} label="Default zoom" onChange={(e) => setMapZoom(e.target.value)}>
                      <MenuItem value="10">10 — City</MenuItem>
                      <MenuItem value="12">12 — Locality</MenuItem>
                      <MenuItem value="14">14 — Neighborhood</MenuItem>
                      <MenuItem value="16">16 — Street</MenuItem>
                    </Select>
                  </FormControl>
                </Box>

                <Stack>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={enablePropertyMap}
                        onChange={(e) => setEnablePropertyMap(e.target.checked)}
                      />
                    }
                    label="Show map on property detail pages"
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={enableSitePicker}
                        onChange={(e) => setEnableSitePicker(e.target.checked)}
                      />
                    }
                    label="Allow admin / staff to pick location on map when adding properties"
                  />
                </Stack>
              </Stack>
            </Box>
          ) : null}

          {section === "listings" ? (
            <Box>
              <SectionTitle
                title="Listing defaults"
                subtitle="How new properties behave when submitted from admin, agents, or owners."
              />
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                  gap: 2,
                  mb: 2,
                }}
              >
                <FormControl fullWidth>
                  <InputLabel>Default city</InputLabel>
                  <Select value={defaultCity} label="Default city" onChange={(e) => setDefaultCity(e.target.value)}>
                    {["Noida", "Agra", "Mumbai", "Delhi NCR", "Bengaluru"].map((c) => (
                      <MenuItem key={c} value={c}>
                        {c}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <TextField
                  label="Max featured listings"
                  type="number"
                  fullWidth
                  value={featuredLimit}
                  onChange={(e) => setFeaturedLimit(e.target.value)}
                />
                <FormControl fullWidth sx={{ gridColumn: { sm: "1 / -1" } }}>
                  <InputLabel>Inquiry routing</InputLabel>
                  <Select
                    value={inquiryRoute}
                    label="Inquiry routing"
                    onChange={(e) => setInquiryRoute(e.target.value)}
                  >
                    <MenuItem value="admin-first">Admin first, then assign staff</MenuItem>
                    <MenuItem value="auto-staff">Auto-assign least loaded staff</MenuItem>
                  </Select>
                </FormControl>
              </Box>
              <Divider sx={{ my: 1 }} />
              <Stack>
                <FormControlLabel
                  control={
                    <Switch
                      checked={autoApproveAdmin}
                      onChange={(e) => setAutoApproveAdmin(e.target.checked)}
                    />
                  }
                  label="Admin-created properties go live immediately"
                />
                <FormControlLabel
                  control={
                    <Switch
                      checked={requireStaffVerify}
                      onChange={(e) => setRequireStaffVerify(e.target.checked)}
                    />
                  }
                  label="Agent / owner listings require staff verification before Live"
                />
              </Stack>
            </Box>
          ) : null}

          {section === "notifications" ? (
            <Box>
              <SectionTitle
                title="Notifications"
                subtitle="Open email & mobile channels, then choose which events notify you."
              />
              <Typography variant="subtitle2" sx={{ mb: 1 }}>
                Channels (email & mobile open)
              </Typography>
              <Stack spacing={2} sx={{ mb: 2.5 }}>
                <FormControlLabel
                  control={<Switch checked={emailAlerts} onChange={(e) => setEmailAlerts(e.target.checked)} />}
                  label="Email alerts open"
                />
                <TextField
                  label="Notification email"
                  fullWidth
                  size="small"
                  disabled={!emailAlerts}
                  value={notifyEmail}
                  onChange={(e) => setNotifyEmail(e.target.value)}
                  helperText="Alerts are sent to this address (mock)"
                />
                <FormControlLabel
                  control={<Switch checked={smsAlerts} onChange={(e) => setSmsAlerts(e.target.checked)} />}
                  label="Mobile / SMS alerts open"
                />
                <TextField
                  label="Mobile number"
                  fullWidth
                  size="small"
                  disabled={!smsAlerts}
                  value={notifyMobile}
                  onChange={(e) => setNotifyMobile(e.target.value)}
                  helperText="SMS / WhatsApp alerts to this number (mock)"
                />
              </Stack>
              <Divider sx={{ my: 1.5 }} />
              <Typography variant="subtitle2" sx={{ mb: 1 }}>
                Events
              </Typography>
              <Stack>
                <FormControlLabel
                  control={<Switch checked={notifyPending} onChange={(e) => setNotifyPending(e.target.checked)} />}
                  label="Pending property verification"
                />
                <FormControlLabel
                  control={<Switch checked={notifyInquiry} onChange={(e) => setNotifyInquiry(e.target.checked)} />}
                  label="New website inquiries"
                />
                <FormControlLabel
                  control={<Switch checked={notifyAssign} onChange={(e) => setNotifyAssign(e.target.checked)} />}
                  label="Staff assignment updates"
                />
                <FormControlLabel
                  control={<Switch checked={notifyTicket} onChange={(e) => setNotifyTicket(e.target.checked)} />}
                  label="Ticket updates"
                />
                <FormControlLabel
                  control={<Switch checked={notifyChat} onChange={(e) => setNotifyChat(e.target.checked)} />}
                  label="Live chat messages"
                />
                <FormControlLabel
                  control={<Switch checked={notifyKyc} onChange={(e) => setNotifyKyc(e.target.checked)} />}
                  label="KYC / document updates"
                />
                <FormControlLabel
                  control={<Switch checked={notifySold} onChange={(e) => setNotifySold(e.target.checked)} />}
                  label="Property marked Reserved or Sold"
                />
                <FormControlLabel
                  control={
                    <Switch checked={notifyDailyDigest} onChange={(e) => setNotifyDailyDigest(e.target.checked)} />
                  }
                  label="Daily digest at 9:00 AM IST"
                />
              </Stack>
            </Box>
          ) : null}

          {section === "social" ? (
            <Box>
              <SectionTitle
                title="Social links"
                subtitle="Shown on the website footer and share sheets."
              />
              <Stack spacing={2}>
                <TextField
                  label="Facebook"
                  fullWidth
                  value={facebook}
                  onChange={(e) => setFacebook(e.target.value)}
                  slotProps={{
                    input: {
                      startAdornment: <InputAdornment position="start">fb</InputAdornment>,
                    },
                  }}
                />
                <TextField
                  label="Instagram"
                  fullWidth
                  value={instagram}
                  onChange={(e) => setInstagram(e.target.value)}
                />
                <TextField
                  label="LinkedIn"
                  fullWidth
                  value={linkedin}
                  onChange={(e) => setLinkedin(e.target.value)}
                />
                <TextField
                  label="YouTube"
                  fullWidth
                  value={youtube}
                  onChange={(e) => setYoutube(e.target.value)}
                  placeholder="https://youtube.com/@growra"
                />
                <TextField
                  label="WhatsApp business"
                  fullWidth
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                />
              </Stack>
            </Box>
          ) : null}

          {section === "security" ? (
            <Box>
              <SectionTitle
                title="Security"
                subtitle="Password and session controls for this admin account (demo — not persisted)."
              />
              <Stack spacing={2} sx={{ mb: 3, maxWidth: 480 }}>
                <TextField label="Current password" type="password" fullWidth autoComplete="current-password" />
                <TextField label="New password" type="password" fullWidth autoComplete="new-password" />
                <TextField label="Confirm new password" type="password" fullWidth autoComplete="new-password" />
              </Stack>
              <Divider sx={{ my: 2 }} />
              <FormControlLabel
                control={<Switch checked={twoFactor} onChange={(e) => setTwoFactor(e.target.checked)} />}
                label="Enable two-factor authentication (OTP)"
              />
              <FormControl fullWidth sx={{ mt: 2, maxWidth: 320 }}>
                <InputLabel>Session timeout</InputLabel>
                <Select
                  value={sessionTimeout}
                  label="Session timeout"
                  onChange={(e) => setSessionTimeout(e.target.value)}
                >
                  <MenuItem value="30">30 minutes</MenuItem>
                  <MenuItem value="60">1 hour</MenuItem>
                  <MenuItem value="240">4 hours</MenuItem>
                  <MenuItem value="480">8 hours</MenuItem>
                </Select>
              </FormControl>
            </Box>
          ) : null}

          <Box
            sx={{
              mt: 3,
              pt: 2,
              borderTop: "1px solid",
              borderColor: "divider",
              display: "flex",
              alignItems: "center",
              gap: 2,
              flexWrap: "wrap",
            }}
          >
            <Button type="submit" variant="contained" startIcon={<SaveOutlinedIcon />} disabled={savingSettings}>
              {savingSettings ? "Saving…" : "Save settings"}
            </Button>
            <Typography variant="caption" color="text.secondary">
              Company, maps, branding, and listing defaults save to the API. Notification prefs sync separately.
            </Typography>
          </Box>
        </Card>
      </Box>
    </Box>
  );
}
