import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Avatar,
  Box,
  Button,
  Chip,
  Divider,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import SendRoundedIcon from "@mui/icons-material/SendRounded";
import SearchOutlinedIcon from "@mui/icons-material/SearchOutlined";
import CircleIcon from "@mui/icons-material/Circle";
import OpenInNewOutlinedIcon from "@mui/icons-material/OpenInNewOutlined";
import { PageHeader } from "../components/PageHeader";
import { useAdminData } from "../context/AdminDataContext";
import type { LiveChatThread } from "../data/mockData";

function dayKey(iso: string) {
  const d = new Date(iso);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

function formatChatClock(iso: string) {
  return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

/** WhatsApp-style day label: Today / Yesterday / weekday or full date */
function formatChatDayLabel(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startMsg = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const diffDays = Math.round((startToday.getTime() - startMsg.getTime()) / 86_400_000);

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays > 1 && diffDays < 7) {
    return d.toLocaleDateString([], { weekday: "long" });
  }
  return d.toLocaleDateString([], {
    day: "numeric",
    month: "short",
    year: d.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
  });
}

function formatListTime(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  if (sameDay) return formatChatClock(iso);
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
  return d.toLocaleDateString([], { day: "numeric", month: "short" });
}

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export function LiveChatPage() {
  const navigate = useNavigate();
  const {
    chatThreads,
    sendAdminChatReply,
    markChatRead,
    updateChatStatus,
    getUnreadChatCount,
  } = useAdminData();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState("");
  const messagesRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = [...chatThreads].sort(
      (a, b) => new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime(),
    );
    if (!q) return list;
    return list.filter(
      (t) =>
        t.partnerName.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q) ||
        t.partnerRole.toLowerCase().includes(q),
    );
  }, [chatThreads, query]);

  const active: LiveChatThread | undefined =
    chatThreads.find((t) => t.id === selectedId) ?? filtered[0];

  useEffect(() => {
    if (!selectedId && filtered[0]) setSelectedId(filtered[0].id);
  }, [filtered, selectedId]);

  useEffect(() => {
    if (active?.id && active.unreadCount > 0) {
      markChatRead(active.id);
    }
  }, [active?.id, active?.unreadCount, markChatRead]);

  useEffect(() => {
    const el = messagesRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [active?.id, active?.messages.length]);

  const onSend = () => {
    if (!active || !draft.trim()) return;
    sendAdminChatReply(active.id, draft);
    setDraft("");
  };

  const openPartner = (thread: LiveChatThread) => {
    if (thread.partnerRole === "Owner") {
      navigate(`/owners-agents/owner/${thread.partnerId}`);
    } else {
      navigate(`/owners-agents/agent/${thread.partnerId}`);
    }
  };

  const unreadTotal = getUnreadChatCount();

  return (
    <Box>
      <PageHeader
        title="Live Chat"
        subtitle="Conversations from Owner & Agent portals. Reply in real time and open partner profiles."
        action={
          unreadTotal ? (
            <Chip label={`${unreadTotal} unread`} color="primary" size="small" sx={{ fontWeight: 700 }} />
          ) : (
            <Chip label="All caught up" size="small" variant="outlined" />
          )
        }
      />

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "300px minmax(0, 1fr)" },
          gridTemplateRows: { xs: "240px minmax(0, 1fr)", md: "1fr" },
          gap: 0,
          border: 1,
          borderColor: "divider",
          borderRadius: 1.5,
          overflow: "hidden",
          bgcolor: "background.paper",
          height: { xs: "auto", md: "calc(100vh - 180px)" },
          minHeight: { xs: 560, md: "calc(100vh - 180px)" },
        }}
      >
        {/* Inbox */}
        <Box
          sx={{
            borderRight: { md: 1 },
            borderBottom: { xs: 1, md: 0 },
            borderColor: "divider",
            display: "flex",
            flexDirection: "column",
            minHeight: 0,
            minWidth: 0,
            overflow: "hidden",
          }}
        >
          <Box sx={{ p: 1.5, flexShrink: 0 }}>
            <TextField
              size="small"
              fullWidth
              placeholder="Search partners…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchOutlinedIcon fontSize="small" color="action" />
                  </InputAdornment>
                ),
              }}
            />
          </Box>
          <Divider />
          <Box sx={{ flex: 1, minHeight: 0, overflowY: "auto", overflowX: "hidden" }}>
            {filtered.map((thread) => {
              const selected = active?.id === thread.id;
              const last = thread.messages[thread.messages.length - 1];
              return (
                <Box
                  key={thread.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedId(thread.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedId(thread.id);
                    }
                  }}
                  sx={{
                    display: "flex",
                    gap: 1.25,
                    py: 1.25,
                    px: 1.5,
                    cursor: "pointer",
                    borderLeft: 3,
                    borderColor: selected ? "primary.main" : "transparent",
                    bgcolor: selected ? "rgba(200,155,60,0.08)" : "transparent",
                    "&:hover": { bgcolor: selected ? "rgba(200,155,60,0.12)" : "action.hover" },
                    minWidth: 0,
                  }}
                >
                  <Avatar
                    sx={{
                      width: 40,
                      height: 40,
                      flexShrink: 0,
                      bgcolor: thread.partnerRole === "Agent" ? "primary.main" : "grey.800",
                      fontSize: 13,
                      fontWeight: 700,
                    }}
                  >
                    {initials(thread.partnerName)}
                  </Avatar>
                  <Box sx={{ minWidth: 0, flex: 1, overflow: "hidden" }}>
                    <Stack direction="row" alignItems="center" spacing={0.75} sx={{ minWidth: 0 }}>
                      <Typography
                        variant="body2"
                        noWrap
                        sx={{
                          fontWeight: thread.unreadCount ? 800 : 600,
                          flex: 1,
                          minWidth: 0,
                        }}
                      >
                        {thread.partnerName}
                      </Typography>
                      {thread.unreadCount > 0 ? (
                        <CircleIcon sx={{ fontSize: 8, color: "primary.main", flexShrink: 0 }} />
                      ) : null}
                    </Stack>
                    <Typography variant="caption" color="text.secondary" noWrap display="block">
                      {thread.subject}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" noWrap display="block">
                      {last?.text ?? "—"}
                    </Typography>
                    <Stack direction="row" spacing={0.75} sx={{ mt: 0.5 }} alignItems="center" useFlexGap>
                      <Chip
                        label={thread.partnerRole}
                        size="small"
                        sx={{ height: 18, fontSize: "0.65rem", fontWeight: 700 }}
                      />
                      <Typography variant="caption" color="text.disabled" noWrap>
                        {formatListTime(thread.lastMessageAt)}
                      </Typography>
                      {thread.unreadCount > 0 ? (
                        <Chip
                          label={thread.unreadCount}
                          size="small"
                          color="primary"
                          sx={{ height: 18, minWidth: 18, fontSize: "0.65rem", fontWeight: 800 }}
                        />
                      ) : null}
                    </Stack>
                  </Box>
                </Box>
              );
            })}
            {filtered.length === 0 ? (
              <Box sx={{ p: 3, textAlign: "center" }}>
                <Typography variant="body2" color="text.secondary">
                  No conversations match your search.
                </Typography>
              </Box>
            ) : null}
          </Box>
        </Box>

        {/* Thread */}
        <Box sx={{ display: "flex", flexDirection: "column", minHeight: 0, minWidth: 0, overflow: "hidden" }}>
          {active ? (
            <>
              <Box
                sx={{
                  px: 2,
                  py: 1.5,
                  borderBottom: 1,
                  borderColor: "divider",
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,
                  flexWrap: "wrap",
                  flexShrink: 0,
                }}
              >
                <Avatar sx={{ bgcolor: "primary.main", width: 40, height: 40, fontWeight: 700 }}>
                  {initials(active.partnerName)}
                </Avatar>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="subtitle1" fontWeight={700} noWrap>
                    {active.partnerName}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" noWrap display="block">
                    {active.partnerRole} · {active.partnerEmail} · {active.partnerPhone}
                  </Typography>
                </Box>
                <Chip
                  label={active.status}
                  size="small"
                  color={
                    active.status === "Open" ? "primary" : active.status === "Waiting" ? "warning" : "default"
                  }
                  variant={active.status === "Resolved" ? "outlined" : "filled"}
                />
                <Button
                  size="small"
                  variant="outlined"
                  endIcon={<OpenInNewOutlinedIcon fontSize="small" />}
                  onClick={() => openPartner(active)}
                >
                  Profile
                </Button>
                <TextField
                  select
                  size="small"
                  value={active.status}
                  onChange={(e) =>
                    updateChatStatus(active.id, e.target.value as LiveChatThread["status"])
                  }
                  SelectProps={{ native: true }}
                  sx={{ width: 120 }}
                >
                  <option value="Open">Open</option>
                  <option value="Waiting">Waiting</option>
                  <option value="Resolved">Resolved</option>
                </TextField>
              </Box>

              <Box
                ref={messagesRef}
                sx={{
                  flex: 1,
                  minHeight: 0,
                  overflowY: "auto",
                  overflowX: "hidden",
                  px: 2,
                  py: 2.5,
                  bgcolor: "#F7F5F0",
                  display: "flex",
                  flexDirection: "column",
                  gap: 1.25,
                }}
              >
                <Typography variant="caption" color="text.secondary" textAlign="center" sx={{ mb: 1 }}>
                  {active.subject} · {active.id}
                </Typography>
                {active.messages.map((m, index) => {
                  const mine = m.from === "admin";
                  const prev = active.messages[index - 1];
                  const showDay = !prev || dayKey(prev.at) !== dayKey(m.at);
                  return (
                    <Box key={m.id} sx={{ display: "flex", flexDirection: "column", gap: 1.25 }}>
                      {showDay ? (
                        <Box sx={{ display: "flex", justifyContent: "center", my: 0.5 }}>
                          <Box
                            sx={{
                              px: 1.5,
                              py: 0.4,
                              borderRadius: 1,
                              bgcolor: "rgba(255,255,255,0.92)",
                              border: 1,
                              borderColor: "divider",
                              boxShadow: "0 1px 2px rgba(27,27,27,0.06)",
                            }}
                          >
                            <Typography
                              variant="caption"
                              sx={{
                                fontWeight: 700,
                                letterSpacing: 0.02,
                                color: "text.secondary",
                                textTransform: "none",
                              }}
                            >
                              {formatChatDayLabel(m.at)}
                            </Typography>
                          </Box>
                        </Box>
                      ) : null}
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: mine ? "flex-end" : "flex-start",
                        }}
                      >
                        <Box
                          sx={{
                            maxWidth: "78%",
                            px: 1.75,
                            py: 1.1,
                            borderRadius: 1.5,
                            bgcolor: mine ? "primary.main" : "background.paper",
                            color: mine ? "primary.contrastText" : "text.primary",
                            border: mine ? "none" : 1,
                            borderColor: "divider",
                            boxShadow: 1,
                          }}
                        >
                          <Typography variant="body2" sx={{ whiteSpace: "pre-wrap" }}>
                            {m.text}
                          </Typography>
                          <Typography
                            variant="caption"
                            sx={{
                              display: "block",
                              mt: 0.5,
                              opacity: mine ? 0.85 : 0.65,
                              textAlign: "right",
                            }}
                          >
                            {mine ? "Admin · " : ""}
                            {formatChatClock(m.at)}
                          </Typography>
                        </Box>
                      </Box>
                    </Box>
                  );
                })}
              </Box>

              <Box
                component="form"
                onSubmit={(e) => {
                  e.preventDefault();
                  onSend();
                }}
                sx={{
                  p: 1.5,
                  borderTop: 1,
                  borderColor: "divider",
                  display: "flex",
                  gap: 1,
                  bgcolor: "background.paper",
                  flexShrink: 0,
                }}
              >
                <TextField
                  fullWidth
                  size="small"
                  placeholder={`Reply to ${active.partnerName.split(" ")[0]}…`}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      onSend();
                    }
                  }}
                />
                <IconButton
                  type="submit"
                  color="primary"
                  disabled={!draft.trim()}
                  sx={{
                    bgcolor: "primary.main",
                    color: "primary.contrastText",
                    borderRadius: 1.5,
                    "&:hover": { bgcolor: "primary.dark" },
                    "&.Mui-disabled": { bgcolor: "action.disabledBackground" },
                  }}
                  aria-label="Send reply"
                >
                  <SendRoundedIcon />
                </IconButton>
              </Box>
            </>
          ) : (
            <Box sx={{ flex: 1, display: "grid", placeItems: "center", p: 4 }}>
              <Typography color="text.secondary">Select a conversation to reply.</Typography>
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
}
