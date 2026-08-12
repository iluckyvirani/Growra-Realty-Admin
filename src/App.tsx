import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { CssBaseline, ThemeProvider } from "@mui/material";
import { theme } from "./theme";
import { AdminDataProvider } from "./context/AdminDataContext";
import { AuthProvider } from "./context/AuthContext";
import { RequireAuth, StaffRouteGuard } from "./components/RequireAuth";
import { AdminLayout } from "./layouts/AdminLayout";
import { DashboardPage } from "./pages/DashboardPage";
import { PropertiesPage } from "./pages/PropertiesPage";
import { PropertyDetailPage } from "./pages/PropertyDetailPage";
import { InquiriesPage } from "./pages/InquiriesPage";
import { DiaryPage } from "./pages/DiaryPage";
import { LiveChatPage } from "./pages/LiveChatPage";
import { TicketsPage } from "./pages/TicketsPage";
import { StaffPage } from "./pages/StaffPage";
import { StaffDetailPage } from "./pages/StaffDetailPage";
import { OwnersAgentsPage } from "./pages/OwnersAgentsPage";
import { OwnerDetailPage } from "./pages/OwnerDetailPage";
import { AgentDetailPage } from "./pages/AgentDetailPage";
import { UsersPage } from "./pages/UsersPage";
import { UserDetailPage } from "./pages/UserDetailPage";
import { SettingsPage } from "./pages/SettingsPage";
import { LoginPage } from "./pages/LoginPage";
import { GrowraPropertiesPage } from "./pages/GrowraPropertiesPage";
import { GrowraPropertyNewPage } from "./pages/GrowraPropertyNewPage";
import { ShortsPage } from "./pages/ShortsPage";
import { ShortNewPage } from "./pages/ShortNewPage";
import { HeroBannerPage } from "./pages/HeroBannerPage";

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <AdminDataProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route element={<RequireAuth />}>
                <Route element={<StaffRouteGuard />}>
                  <Route element={<AdminLayout />}>
                    <Route index element={<DashboardPage />} />
                    <Route path="properties" element={<PropertiesPage />} />
                    <Route path="properties/:id" element={<PropertyDetailPage />} />
                    <Route path="growra-properties" element={<GrowraPropertiesPage />} />
                    <Route path="growra-properties/new" element={<GrowraPropertyNewPage />} />
                    <Route path="shorts" element={<ShortsPage />} />
                    <Route path="shorts/new" element={<ShortNewPage />} />
                    <Route path="hero-banner" element={<HeroBannerPage />} />
                    <Route path="inquiries" element={<InquiriesPage />} />
                    <Route path="diary" element={<DiaryPage />} />
                    <Route path="live-chat" element={<LiveChatPage />} />
                    <Route path="tickets" element={<TicketsPage />} />
                    <Route path="users" element={<UsersPage />} />
                    <Route path="users/:id" element={<UserDetailPage />} />
                    <Route path="owners-agents" element={<OwnersAgentsPage />} />
                    <Route path="owners-agents/owner/:id" element={<OwnerDetailPage />} />
                    <Route path="owners-agents/agent/:id" element={<AgentDetailPage />} />
                    <Route path="staff" element={<StaffPage />} />
                    <Route path="staff/:id" element={<StaffDetailPage />} />
                    <Route path="settings" element={<SettingsPage />} />
                    <Route path="dealers" element={<Navigate to="/users" replace />} />
                    <Route path="agents" element={<Navigate to="/owners-agents" replace />} />
                    <Route path="owners" element={<Navigate to="/owners-agents" replace />} />
                  </Route>
                </Route>
              </Route>
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </AdminDataProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
